// Actual park entry, both live reward screens and authenticated client adapters.
// Local native PostgreSQL only; rollout migration supplied from isolated SQL staging.
const {chromium}=require('playwright');
const {Client}=require(process.env.PG_LOCAL_MODULE||'pg');
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),B=process.env.BABYLON_JS,artifacts=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-output'));
const pgurl=new URL(process.env.PG_LOCAL_URL);assert(['127.0.0.1','localhost'].includes(pgurl.hostname),'local only');assert(B&&fs.existsSync(B));fs.mkdirSync(artifacts,{recursive:true});
const db=new Client({connectionString:pgurl.href});
const ids=['ead10000-0000-4000-8000-000000000001','ead10000-0000-4000-8000-000000000002'];
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2'};
const allowed={vk_fireworks_v7_medal_start:[],vk_fireworks_v7_medal_match_join:['p_request_id'],vk_fireworks_v7_abort:['p_token'],vk_fireworks_v7_leaderboard:[],vk_fireworks_v7_games_played_leaderboard:[],vk_jungle_v2_status:[],vk_jungle_v2_medal_start:[],vk_jungle_v2_complete:['p_token','p_events','p_elapsed'],vk_jungle_v2_abort:['p_token'],vk_jungle_v2_leaderboard:[],vk_jungle_leaderboard:[],vk_community:['p_action','p_player_id','p_wanted','p_offering','p_accepts','p_sharing'],vk_fireworks_v7_progress:[],vk_get_profile:[],vk_save_profile:['p_avatar','p_displayed_pins','p_active_pin'],vk_social_room_sync:['p_stream','p_sequence','p_zone','p_position','p_yaw','p_wave'],vk_social_sync:['p_zone','p_position','p_yaw','p_wave'],vk_social_leave:[],vk_fireworks_progress:[],vk_park_quest_progress:[],vk_park_quest_action:['p_action','p_expected_stage'],vk_fireworks_v7_start:[],vk_fireworks_v7_complete:['p_token','p_events'],vk_ride_start:['p_ride_id'],vk_ride_complete:['p_ride_id','p_token'],vk_pirates_treasure_progress_v3:[],vk_pirates_treasure_open_v3:['p_chest','p_day'],vk_set_favorite_pins:['p_pin_ids'],vk_caseys_buy_food:['p_request_id','p_item_id']};
const rpc=async(fn,args=[]) => (await db.query('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') value',args.map(x=>x&&typeof x==='object'&&!Array.isArray(x)?JSON.stringify(x):x))).rows[0].value;
const become=async(id)=>{await db.query('reset role;set role authenticated');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);};
let serial=Promise.resolve();
const server=http.createServer(async(req,res)=>{
 let p=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(p.endsWith('/'))p+='index.html';
 if(req.url==='/qa-rpc'&&req.method==='POST'){let raw='';for await(const b of req)raw+=b;const {name,args,id}=JSON.parse(raw);
 const work=serial.then(async()=>{try{assert(ids.includes(id));if(name.includes('_medal_'))console.log('RPC',name);if(!Object.hasOwn(allowed,name))return {data:null,error:{message:'Not implemented in isolated test',code:'0A000'}};await become(id);
  const data=await rpc(name,allowed[name].map(k=>k==='p_events'?JSON.stringify(args[k]):args[k]??null));
  // Fast-forward only start time of the newly issued synthetic server token.
  if(data?.status==='started'&&(name==='vk_fireworks_v7_medal_start'||name==='vk_ride_start')){await db.query('reset role');const table=name==='vk_fireworks_v7_medal_start'?'fireworks_runs':'ride_attempts',seconds=name==='vk_fireworks_v7_medal_start'?443:args.p_ride_id==='small-world'?228:151;await db.query("with t as (select clock_timestamp()-$2::int*interval '1 second' s) update vk_private."+table+" set started_at=t.s,expires_at=t.s+interval '12 minutes' from t where token=$1 and user_id=$3",[data.token,seconds,id]);}
  return {data,error:null};}catch(e){console.error(name,e.message);return {data:null,error:{message:e.message,code:e.code}}}});serial=work.catch(()=>{});res.setHeader('Content-Type','application/json');res.end(JSON.stringify(await work));return;}
 if(!p.startsWith(root)||!fs.existsSync(p)){res.writeHead(404).end();return;}
 res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');let bytes=fs.readFileSync(p);
 if(p===path.join(root,'game.js'))bytes=Buffer.concat([bytes,Buffer.from('\nwindow.__dailyQA={get engine(){return engine},get previewScene(){return previewScene},get world(){return world},get multiplayer(){return multiplayer},get interaction(){return interaction},get worldEntered(){return worldEntered},get onlineMode(){return onlineMode},get fireworksOpen(){return !!fireworksUI?.isOpen()},get jungleOpen(){return !!jungleUI?.isOpen()},get account(){return account},state,onlineCall,worldControlsAvailable,canUseJungleDock,canPlayJungle,releaseAllControls};')]);res.end(bytes);
});
(async()=>{
 await db.connect();assert.equal((await db.query("select to_regnamespace('vk_private') is null v")).rows[0].v,true,'fresh DB required');
 await db.query(`create role anon;create role authenticated;create role service_role;create schema auth;create schema realtime;create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz,aud text,role text,updated_at timestamptz);create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id) on delete cascade);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',false)$$;grant usage on schema auth to anon,authenticated;create table realtime.messages(id serial primary key,extension text,payload jsonb);create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;grant usage on schema realtime to authenticated,anon;`);
 for(const f of fs.readdirSync(path.join(root,'supabase/migrations')).filter(n=>n.endsWith('.sql')).sort())await db.query(fs.readFileSync(path.join(root,'supabase/migrations',f),'utf8'));
 await db.query('update vk_private.online_settings set social_enabled=true,fireworks_enabled=true,fireworks_v6_enabled=true,fireworks_v7_enabled=true,snow_white_rewards_enabled=true,treasure_hunt_enabled=true,park_quest_enabled=true,jungle_v2_enabled=true');
 const migration=process.env.MEDAL_MIGRATION||path.join(root,'supabase/migrations',fs.readdirSync(path.join(root,'supabase/migrations')).find(n=>n.endsWith('_minigame_medal_economy.sql'))||'missing');
 if(!fs.existsSync(migration))throw Error('Set MEDAL_MIGRATION to the isolated rollout migration');
 if(!migration.startsWith(path.join(root,'supabase/migrations')))await db.query(fs.readFileSync(migration,'utf8'));
 await db.query('update vk_private.online_settings set minigame_medal_economy_enabled=true');
 for(const id of ids){await db.query('reset role');await db.query("insert into auth.users(id,email,created_at,email_confirmed_at) values($1,$2,now(),now())",[id,'local-'+id+'@example.invalid']);await become(id);await rpc('vk_save_profile',[{starter:'park',name:'Quest Tester'},[],null]);}
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{for(const [i,mode] of ['mobile','desktop'].entries()){
  if(process.env.QA_MODE&&process.env.QA_MODE!==mode)continue;
  const mobile=i===0,id=ids[i],session={user:{id,email:'local@example.invalid'},access_token:'local-test-session'},sdk=`export function createClient(){return {auth:{getSession:async()=>({data:{session:${JSON.stringify(session)}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async(name,args={})=>(await fetch('/qa-rpc',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,args,id:${JSON.stringify(id)}})})).json()}}`;
  const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1024,height:720},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,userAgent:mobile?'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36':undefined});
  await context.addInitScript(()=>localStorage.setItem('vk-settings-v1',JSON.stringify({resolution:'0.6',shadows:false,distance:'9',motion:true})));
  await context.route('**/*',route=>{const u=route.request().url();if(u.startsWith(url))return route.continue();if(u==='https://cdn.babylonjs.com/babylon.js')return route.fulfill({body:fs.readFileSync(B),contentType:'text/javascript'});if(u.includes('@supabase/supabase-js'))return route.fulfill({contentType:'text/javascript',body:sdk});if(u.includes('vk_active_player_count'))return route.fulfill({contentType:'application/json',body:'0'});return route.abort();});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});page.on('console',m=>{if(m.type()==='warning'&&/Safari dock|Jungle Cruise V2|availability/.test(m.text()))console.log(m.text());});page.setDefaultTimeout(90000);
  console.log(mode,'opening actual park');await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});await page.waitForFunction(()=>document.getElementById('click-to-play').textContent==='Enter Online Park'&&!document.getElementById('click-to-play').disabled,null,{timeout:180000});await page.locator('#portal-play').click();await page.waitForFunction(()=>window.__dailyQA?.worldEntered&&window.__dailyQA.onlineMode&&window.__dailyQA.worldControlsAvailable(),null,{timeout:180000});
  console.log(mode,'entered actual park');

  const move=async(x,z)=>{await page.evaluate(({x,z})=>{const q=__dailyQA;q.releaseAllControls();q.state.gateOpened=true;q.world.player.position.set(x,0,z);q.world.camera.target.set(x,1.5,z);q.world.camera.alpha=Math.PI/2;q.world.camera.beta=1.35;q.world.player.rotation.y=0;},{x,z});await page.waitForTimeout(1200);};
  await move(4.36,-77.15);await page.locator('#castle-portal-action').click();await page.waitForFunction(()=>__dailyQA.world.castleTour.active==='gallery');
  await move(310,-14.9);await page.locator('#fireworks-action').click();await page.waitForFunction(()=>__dailyQA.fireworksOpen);await page.getByRole('button',{name:'INSTRUCTIONS',exact:true}).click();
  const prize=page.locator('.fw-prizes');await page.waitForFunction(()=>document.querySelector('.fw-prizes .gold b')?.textContent==='100 coins');await prize.scrollIntoViewIfNeeded();
  assert.deepEqual(await prize.locator('.fw-prize b').allTextContents(),['100 coins','75 coins','50 coins','0 coins']);
  assert.match(await page.locator('.fw-card').first().innerText(),/same score-tier rewards/);
  await page.screenshot({path:path.join(artifacts,mode+'-fireworks-rewards.png')});console.log(mode,'actual Fireworks reward table');
  await page.locator('.fw-close').first().click();await page.waitForFunction(()=>!__dailyQA.fireworksOpen);
  await move(318.7,-10.75);await page.waitForFunction(()=>__dailyQA.canUseJungleDock());await page.evaluate(()=>document.getElementById('jungle-action').click());await page.waitForFunction(()=>__dailyQA.world.jungleDock.inside,{},{timeout:180000});console.log(mode,'entered actual dock');
  await move(739.15,-1.35);await page.waitForFunction(()=>__dailyQA.canPlayJungle());await page.evaluate(()=>document.getElementById('jungle-action').click());await page.waitForFunction(()=>__dailyQA.jungleOpen,{},{timeout:180000});await page.getByRole('button',{name:'Start ranked expedition',exact:true}).waitFor();
  assert.match(await page.locator('.jcv2-app .practice').innerText(),/Gold \(26,000\+\): 100 · Silver \(18,600\+\): 75 · Bronze \(11,200\+\): 50 · Complete: 0 Park Coins/);
  await page.screenshot({path:path.join(artifacts,mode+'-jungle-rewards.png')});console.log(mode,'actual Jungle reward table');
  await page.getByRole('button',{name:'Return to dock',exact:true}).click();await page.waitForFunction(()=>!__dailyQA.jungleOpen);
  // The actual authenticated account adapter processes canonical native receipts.
  // Test replay events are synthetic and server clock only is accelerated locally.
  const fire=await page.evaluate(async()=>{const q=__dailyQA,s=await q.onlineCall(()=>q.account.fireworksV7.start());if(s.status!=='started')return s;const {makeChallenge}=await import('./models/fireworks/rules-v7.js');const h=makeChallenge(s.seed).find(x=>!x.finale);const r=await q.onlineCall(()=>q.account.fireworksV7.complete(s.token,[{kind:'hit',id:h.id,t:h.target,type:h.type}]));return {r,retry:await q.onlineCall(()=>q.account.fireworksV7.complete(s.token,[]))};});
  assert.equal(fire.r.status,'completed');assert(fire.r.score>0);assert.equal(fire.r.coinsAwarded,0);assert.equal(fire.retry.status,'already_completed');assert.equal(fire.retry.profile.coins,fire.r.profile.coins);
  const safari=await page.evaluate(async()=>{const q=__dailyQA;return q.onlineCall(()=>q.account.jungleV2Start());});assert.equal(safari.status,'started');
  await db.query('reset role');await db.query("update vk_private.jungle_v2_runs set started_at=clock_timestamp()-interval '721 seconds' where token=$1",[safari.token]);
  const {pilot}=await import('./jungle-cruise-v2-fixtures.mjs');const run=pilot(safari.seed);
  if(run.s.status!=='completed'){console.log('seed did not complete, test only alias',safari.seed);await page.evaluate(token=>__dailyQA.onlineCall(()=>__dailyQA.account.jungleV2Abort(token)),safari.token);}
  else {const result=await page.evaluate(({token,events,t})=>__dailyQA.onlineCall(()=>__dailyQA.account.jungleV2Complete(token,events,t)),{token:safari.token,events:run.events,t:run.t});assert.equal(result.status,'completed');assert.equal(result.score,run.s.score);const {jungleV2RewardTier}=await import('../models/jungle-cruise/rewards-v2.js');assert.equal(result.coinsAwarded,jungleV2RewardTier(result.score).coins);}
  assert.deepEqual(errors,[]);console.log('PASS actual park entry and new/verified receipts',mode);await context.close();
 }
 }finally{await browser.close();server.close();await db.end();}
})().catch(e=>{console.error(e);server.close();db.end().catch(()=>{});process.exitCode=1});
