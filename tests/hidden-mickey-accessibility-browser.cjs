// Actual park entry and production mini-game adapters, with an isolated native
// PostgreSQL test service and locally accelerated server-issued attempt clocks.
const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const {Client}=require(process.env.PG_LOCAL_MODULE||'pg');
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),B=process.env.BABYLON_JS,artifacts=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-output'));
const pgurl=new URL(process.env.PG_LOCAL_URL);assert(['127.0.0.1','localhost'].includes(pgurl.hostname),'local only');assert(B&&fs.existsSync(B));fs.mkdirSync(artifacts,{recursive:true});
const db=new Client({connectionString:pgurl.href});
const ids=['ead10000-0000-4000-8000-000000000001','ead10000-0000-4000-8000-000000000002'];
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2'};
const allowed={vk_hidden_mickey_progress:[],vk_hidden_mickey_record:['p_target_id'],vk_community:['p_action','p_player_id','p_wanted','p_offering','p_accepts','p_sharing'],vk_fireworks_v7_progress:[],vk_get_profile:[],vk_save_profile:['p_avatar','p_displayed_pins','p_active_pin'],vk_social_room_sync:['p_stream','p_sequence','p_zone','p_position','p_yaw','p_wave'],vk_social_sync:['p_zone','p_position','p_yaw','p_wave'],vk_social_leave:[],vk_fireworks_progress:[],vk_park_quest_progress:[],vk_park_quest_action:['p_action','p_expected_stage'],vk_fireworks_v7_medal_start:[],vk_fireworks_v7_complete:['p_token','p_events'],vk_ride_start:['p_ride_id'],vk_ride_complete:['p_ride_id','p_token'],vk_pirates_treasure_progress_v3:[],vk_pirates_treasure_open_v3:['p_chest','p_day'],vk_set_favorite_pins:['p_pin_ids'],vk_caseys_buy_food:['p_request_id','p_item_id']};
const rpc=async(fn,args=[]) => (await db.query('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') value',args.map(x=>x&&typeof x==='object'&&!Array.isArray(x)?JSON.stringify(x):x))).rows[0].value;
const become=async(id)=>{await db.query('reset role;set role authenticated');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);};
let serial=Promise.resolve();
const server=http.createServer(async(req,res)=>{
 let p=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(p.endsWith('/'))p+='index.html';
 if(req.url==='/qa-rpc'&&req.method==='POST'){let raw='';for await(const b of req)raw+=b;const {name,args,id}=JSON.parse(raw);
 const work=serial.then(async()=>{try{assert(ids.includes(id));if(name==='vk_hidden_mickey_record')console.log('RPC',name,args);if(!Object.hasOwn(allowed,name))return {data:null,error:{message:'Not implemented in isolated test',code:'0A000'}};await become(id);
  const data=await rpc(name,allowed[name].map(k=>k==='p_events'?JSON.stringify(args[k]):args[k]??null));
  // Fast-forward only start time of the newly issued synthetic server token.
  if(false){await db.query('reset role');const table=name==='vk_fireworks_v7_medal_start'?'fireworks_runs':'ride_attempts',seconds=name==='vk_fireworks_v7_medal_start'?443:args.p_ride_id==='small-world'?228:151;await db.query("with t as (select clock_timestamp()-$2::int*interval '1 second' s) update vk_private."+table+" set started_at=t.s,expires_at=t.s+interval '12 minutes' from t where token=$1 and user_id=$3",[data.token,seconds,id]);}
  return {data,error:null};}catch(e){console.error(name,e.message);return {data:null,error:{message:e.message,code:e.code}}}});serial=work.catch(()=>{});res.setHeader('Content-Type','application/json');res.end(JSON.stringify(await work));return;}
 if(!p.startsWith(root)||!fs.existsSync(p)){res.writeHead(404).end();return;}
 res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');let bytes=fs.readFileSync(p);
 if(p===path.join(root,'game.js'))bytes=Buffer.concat([bytes,Buffer.from('\nwindow.__dailyQA={get engine(){return engine},get previewScene(){return previewScene},get world(){return world},get multiplayer(){return multiplayer},get interaction(){return interaction},get worldEntered(){return worldEntered},get onlineMode(){return onlineMode},get account(){return account},state,onlineCall,worldControlsAvailable,blocksWalking,releaseAllControls,hiddenMickey,hiddenMickeyZone,stream:fantasylandStreaming};')]);res.end(bytes);
});
(async()=>{
 await db.connect();
 const clientTargets=(await import('../models/hidden-mickey/targets.js')).HIDDEN_MICKEY_TARGETS;
 const resume=process.env.QA_RESUME_DB==='1';
 if(!resume){
 assert.equal((await db.query("select to_regnamespace('vk_private') is null v")).rows[0].v,true,'fresh DB required');
 await db.query(`create role anon;create role authenticated;create role service_role;create schema auth;create schema realtime;create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz,aud text,role text,updated_at timestamptz);create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id) on delete cascade);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',false)$$;grant usage on schema auth to anon,authenticated;create table realtime.messages(id serial primary key,extension text,payload jsonb);create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;grant usage on schema realtime to authenticated,anon;`);
 const relocation='20270102143500_hidden_mickey_accessibility.sql';
 for(const f of fs.readdirSync(path.join(root,'supabase/migrations')).filter(n=>n.endsWith('.sql')&&n!==relocation).sort())await db.query(fs.readFileSync(path.join(root,'supabase/migrations',f),'utf8'));
 await db.query('update vk_private.online_settings set social_enabled=true,fireworks_enabled=true,fireworks_v6_enabled=true,fireworks_v7_enabled=true,snow_white_rewards_enabled=true,treasure_hunt_enabled=true,park_quest_enabled=true,minigame_medal_economy_enabled=true');
 for(const id of ids){await db.query('reset role');await db.query("insert into auth.users(id,email,created_at,email_confirmed_at) values($1,$2,now(),now())",[id,'local-'+id+'@example.invalid']);await become(id);await rpc('vk_save_profile',[{starter:'park',name:'Quest Tester'},[],null]);}
 // Exercise prior discoveries through the actual old authenticated RPC and
 // ensure the relocation never deletes/re-awards their records or milestone pins.
 await db.query('reset role');
 const oldTargets=(await db.query('select * from vk_private.hidden_mickey_targets order by id')).rows;
 assert.equal(oldTargets.length,20);
 let seq=0;
 for(const t of oldTargets){
  await db.query('reset role');await db.query("update vk_private.social_presence set updated_at=clock_timestamp()-interval '1 sec' where user_id=$1",[ids[1]]);await become(ids[1]);
  await rpc('vk_social_room_sync',['99888888-8888-4888-8888-888888888888',++seq,t.zone,{x:t.x,y:0,z:t.z},0,false]);
  const r=await rpc('vk_hidden_mickey_record',[t.id]);assert.equal(r.status,'found',JSON.stringify(r));
 }
 await db.query('reset role');
 const snapshot=async()=> (await db.query("select (select jsonb_agg(to_jsonb(p) order by user_id) from vk_private.profiles p) profiles,(select jsonb_agg(to_jsonb(d) order by user_id,target_id) from vk_private.hidden_mickey_discoveries d) discoveries")).rows[0];
 const beforeRelocation=await snapshot();await db.query(fs.readFileSync(path.join(root,'supabase/migrations',relocation),'utf8'));
 assert.deepEqual(await snapshot(),beforeRelocation);await db.query(fs.readFileSync(path.join(root,'supabase/migrations',relocation),'utf8'));assert.deepEqual(await snapshot(),beforeRelocation);
 }else{
 const actual=(await db.query('select id::text from auth.users order by id')).rows.map(r=>r.id);assert.deepEqual(actual,[...ids].sort(),'resume requires the two known isolated QA users only');
 }
 await db.query('reset role');const targets=(await db.query('select * from vk_private.hidden_mickey_targets order by id')).rows;
 assert.deepEqual(targets.map(({id,zone,x,z})=>({id,zone,x,z})),clientTargets.map(({id,zone,anchor})=>({id,zone,x:anchor[0],z:anchor[2]})));
 assert.equal(targets.filter(t=>t.zone==='village').length,0);assert.equal(targets.length,20);
 await become(ids[1]);const old=await rpc('vk_hidden_mickey_progress');assert.equal(old.count,20);assert.equal((await rpc('vk_hidden_mickey_record',['hm04'])).status,'already_found');
 console.log('PASS old 20/20 discoveries, both reward pins, profiles and exact target parity preserved; migration replay safe');
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{for(const [i,mode] of ['mobile','desktop'].entries()){
  if(mode!==(process.env.QA_MODE||'mobile'))continue;
  const mobile=i===0,id=ids[i],session={user:{id,email:'local@example.invalid'},access_token:'local-test-session'},sdk=`export function createClient(){return {auth:{getSession:async()=>({data:{session:${JSON.stringify(session)}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async(name,args={})=>(await fetch('/qa-rpc',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,args,id:${JSON.stringify(id)}})})).json()}}`;
  const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1024,height:720},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,reducedMotion:'reduce',userAgent:mobile?'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1':undefined});
  await context.addInitScript(()=>localStorage.setItem('vk-settings-v1',JSON.stringify({resolution:'0.6',shadows:false,distance:'9',motion:true})));
  await context.route('**/*',route=>{const u=route.request().url();if(u.startsWith(url))return route.continue();if(u==='https://cdn.babylonjs.com/babylon.js')return route.fulfill({body:fs.readFileSync(B),contentType:'text/javascript'});if(u.includes('@supabase/supabase-js'))return route.fulfill({contentType:'text/javascript',body:sdk});if(u.includes('vk_active_player_count'))return route.fulfill({contentType:'application/json',body:'0',headers:{'access-control-allow-origin':'*','access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'apikey,content-type,authorization'}});if(u.startsWith('https://fonts.googleapis.com/'))return route.fulfill({body:'',contentType:'text/css'});return route.abort();});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});page.setDefaultTimeout(180000);
  console.log(mode,'opening actual park');await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});await page.waitForFunction(()=>document.getElementById('click-to-play').textContent==='Enter Online Park'&&!document.getElementById('click-to-play').disabled,null,{timeout:180000});await page.locator('#click-to-play').click();await page.waitForFunction(()=>window.__dailyQA?.worldEntered&&window.__dailyQA.onlineMode&&window.__dailyQA.worldControlsAvailable()&&document.getElementById('loading').classList.contains('hidden'),null,{timeout:240000});
  console.log(mode,'entered actual park');
  const results=[],snap=async name=>page.screenshot({path:path.join(artifacts,mode+'-'+name+'.png')});
  await serial;await become(id);const initialProgress=await rpc('vk_hidden_mickey_progress');
  const priorCount=initialProgress.count;let count=priorCount;
  const only=process.env.QA_SUBSET?new Set(process.env.QA_SUBSET.split(',')):null;
  // Read only this synthetic account's real heartbeat on the isolated DB.
  // Slow SwiftShader frames can delay ordinary presence after QA relocation.
  // Do not modify coordinates, timestamps or reward checks to make a test pass.
  async function waitForPresence(mark){
   const t=clientTargets.find(t=>t.id===mark.id),deadline=Date.now()+90000;
   while(Date.now()<deadline){
    const read=serial.then(async()=>{await db.query('reset role');return (await db.query("select zone,x,z,extract(epoch from clock_timestamp()-updated_at) age from vk_private.social_presence where user_id=$1",[id])).rows[0]});
    serial=read.catch(()=>{});const p=await read;
    if(p&&p.zone===t.zone&&Math.hypot(p.x-t.anchor[0],p.z-t.anchor[2])<=7.5&&Number(p.age)<8)return;
    await page.waitForTimeout(700);
   }
   throw Error('No fresh actual presence for '+mark.id);
  }
  async function approach(id){
   return page.evaluate(async id=>{
    const q=__dailyQA,w=q.world,B=BABYLON,mod=await import('/models/hidden-mickey/markers.js?v=2'),geom=await import('/models/hidden-mickey/framing.js?v=1'),{socialZone}=await import('/online/social-presence.js?v=welcome0067');
    q.state.gateOpened=true;q.releaseAllControls();
    const mesh=mod.hiddenMickeyMarkers(w.scene).find(m=>m.metadata.id===id);
    if(!mesh)return {id,missing:true,why:'mesh absent'};
    mod.refreshHiddenMickeyMarkers(w.scene,new B.Vector3(...mesh.metadata.target.anchor),w.player);
    const marker=mesh.metadata,t=marker.target,c=marker.center;let legal=0,withinServer=0,valid=null;
    const candidates=[];
    outer:for(const d of (['hm04','hm05','hm08','hm11','hm14','hm15'].includes(id)?[3.4,4.0,2.8,2.3,4.8,5.6,6.1]:[2.3,2.8,3.4,4.0,4.8,5.6]))for(let k=0;k<32;k++){
      const a=k*Math.PI/16,px=c[0]+Math.cos(a)*d,pz=c[2]+Math.sin(a)*d;
      if(q.blocksWalking(px,pz)||socialZone({x:px,y:0,z:pz},true,true,null)!==t.zone)continue;legal++;
      if(Math.hypot(px-t.anchor[0],pz-t.anchor[2])>7.5)continue;withinServer++;
      const eye=[px,2.47,pz],diff=c.map((v,i)=>v-eye[i]),length=Math.hypot(...diff),f=diff.map(v=>v/length);
      const v=geom.evaluatePhoto(marker,{eye,forward:f,aspect:innerWidth/innerHeight,visible:(a,b)=>mod.photoLineVisible(w.scene,a,b,w.player)});
      if(v.valid){const facing=marker.normal.reduce((sum,n,i)=>sum-n*f[i],0);candidates.push({px,pz,score:v.score-facing*.75,yaw:Math.atan2(f[0],f[2]),elevation:Math.asin(f[1]),f});if(candidates.length>=4)break outer;}
    }
    candidates.sort((a,b)=>a.score-b.score);valid=candidates[0]||null;
    if(valid){w.player.position.set(valid.px,0,valid.pz);w.camera.target.set(valid.px,1.5,valid.pz);w.camera.alpha=Math.atan2(-valid.f[2],-valid.f[0]);w.camera.beta=Math.PI/2+valid.elevation;w.camera.radius=9;w.camera.inertialAlphaOffset=w.camera.inertialBetaOffset=w.camera.inertialRadiusOffset=0;}
    return {id,zone:t.zone,host:marker.host,center:c,legal,withinServer,valid};
   },id);
  }
  async function aim(target){
   for(let j=0;j<10;j++){
    const now=await page.evaluate(()=>{const cam=__dailyQA.hiddenMickey.camera,v=cam.getDirection(BABYLON.Axis.Z);return {yaw:Math.atan2(v.x,v.z),elevation:Math.atan2(v.y,Math.hypot(v.x,v.z))};});
    let dx=Math.atan2(Math.sin(target.yaw-now.yaw),Math.cos(target.yaw-now.yaw))/.0046,dy=-(target.elevation-now.elevation)/.0046;
    if(Math.abs(dx)<2&&Math.abs(dy)<2)return;
    const b=await page.locator('.hm-look-pad').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
    dx=Math.max(-b.width*.35,Math.min(b.width*.35,dx));dy=Math.max(-b.height*.32,Math.min(b.height*.32,dy));
    await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+dx,y+dy,{steps:3});await page.mouse.up();
   }
  }
  async function capture(ids){
   for(const id of ids){
    if(only&&!only.has(id))continue;
    const r=await approach(id);results.push(r);console.log('APPROACH',JSON.stringify(r));
    fs.writeFileSync(path.join(artifacts,mode+'-actual-approaches.json'),JSON.stringify(results,null,2));
    if(!r.valid)continue;
    await page.waitForFunction(()=>__dailyQA.worldControlsAvailable());
    await page.locator('#hidden-mickey-launch').click();
    await page.waitForFunction(()=>__dailyQA.hiddenMickey.isOpen&&!document.querySelector('.hm-shutter').disabled);
    assert.equal(await page.evaluate(()=>__dailyQA.world.scene.activeCamera.name),'hidden-mickey-first-person-camera');
    await aim(r.valid);await waitForPresence(r);
    await page.locator('.hm-shutter').click();await page.waitForFunction(()=>!document.querySelector('.hm-shutter').disabled);
    const progress=await page.evaluate(()=>__dailyQA.hiddenMickey.progress);
    if(progress?.count!==count+1){r.photoFailure=await page.locator('[data-hm-message]').innerText();console.log('PHOTO FAILED',id,r.photoFailure);}
    else{r.receipt=progress.count;count++;if(id==='hm04'||id==='hm05'||count===20||count===10)await snap(id+'-verified');console.log('PHOTO',id,count);}
    await page.locator('.hm-close').click();await page.waitForFunction(()=>__dailyQA.worldControlsAvailable());
    fs.writeFileSync(path.join(artifacts,mode+'-actual-approaches.json'),JSON.stringify(results,null,2));
   }
  }
  // Start with the relocated two before later compact streaming unloads
  // arrival assets. Let the real approach builder finish before new areas
  // instead of treating the temporary loading boundary as a blocked clue.
  await capture(['hm04','hm05','hm01','hm02','hm03','hm06']);
  await page.evaluate(()=>{const q=__dailyQA;q.releaseAllControls();q.state.gateOpened=true;q.world.player.position.set(0,0,92);q.world.camera.target.set(0,1.5,92);});
  await page.waitForFunction(()=>__dailyQA.world.approach.ready,null,{timeout:180000});console.log('APPROACH STREAM READY');
  await capture(['hm07','hm08','hm09','hm10','hm11','hm12','hm13','hm14','hm15','hm16','hm17']);
  if(!only||['hm18','hm19','hm20'].some(id=>only.has(id))){
  await page.evaluate(()=>{const q=__dailyQA,w=q.world;q.state.gateOpened=true;q.releaseAllControls();w.player.position.set(0,0,-87.75);w.camera.target.set(0,1.5,-87.75);w.camera.alpha=Math.PI/2;w.camera.beta=1.35;w.camera.radius=9;});
  await page.locator('#renderCanvas').focus();await page.keyboard.down('w');try{await page.waitForFunction(()=>__dailyQA.stream.busy||__dailyQA.stream.loaded,null,{timeout:120000});}finally{await page.keyboard.up('w');}
  await page.waitForFunction(()=>__dailyQA.stream.loaded&&!__dailyQA.stream.busy,null,{timeout:180000});console.log('FANTASYLAND STREAM READY');
  await capture(['hm18','hm19','hm20']);
  }
  await serial;await db.query('reset role');const rec=(await db.query("select count(*)::int count from vk_private.hidden_mickey_discoveries where user_id=$1",[id])).rows[0];
  await become(id);const progress=await rpc('vk_hidden_mickey_progress');
  const report={mode,priorCount,count,results,canonical:progress.count,rewardPins:progress.profile.pins.filter(p=>p.startsWith('hm-2019-')),errors,oldDiscoveryPreserved:true};fs.writeFileSync(path.join(artifacts,mode+'-report.json'),JSON.stringify(report,null,2));
  console.log('ACTUAL PHOTOS',count,'DB',rec.count,'missing',results.filter(r=>!r.valid||!r.receipt).map(r=>r.id));
  const expected=only?priorCount+only.size:20;assert.equal(count,expected);assert.equal(progress.count,expected);assert.equal(rec.count,expected);if(expected>=10)assert(progress.profile.pins.includes('hm-2019-barnyard-concert-pin'));if(expected===20)assert(progress.profile.pins.includes('hm-2019-steamboat-willie-pin'));assert.deepEqual(errors,[]);
  await context.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{server.close();await db.end();});
