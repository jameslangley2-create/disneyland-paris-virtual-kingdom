// Actual authenticated game entry + local-only PGlite Magic server test.
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),{pathToFileURL}=require('url');
const root=path.resolve(__dirname,'..'),B=process.env.BABYLON_JS,artifacts=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-output'));
if(!B||!fs.existsSync(B))throw new Error('Set BABYLON_JS to a local Babylon.js bundle');fs.mkdirSync(artifacts,{recursive:true});
const media={'.js':'text/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json'};
const A='b8c20000-0000-4000-8000-000000000004',PEER='b8c20000-0000-4000-8000-000000000005';
let db,serial=Promise.resolve(),saves=0,casts=0;
const session={user:{id:A,email:'synthetic-local-only@example.test'},access_token:'local-test-session'};
const sdk=`export function createClient(){return {auth:{getSession:async()=>({data:{session:${JSON.stringify(session)}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async(name,args={})=>{const r=await fetch('/qa-rpc',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,args})});return r.json();}}}`;
const whitelist={vk_get_profile:[],vk_save_profile:['p_avatar','p_displayed_pins','p_active_pin'],vk_social_sync:['p_zone','p_position','p_yaw','p_wave'],vk_social_leave:[],vk_fireworks_progress:[],vk_economy_action:['p_kind','p_id'],vk_social_room_sync:['p_stream','p_sequence','p_zone','p_position','p_yaw','p_wave'],vk_hidden_mickey_progress:[],vk_fireworks_magic_progress:[],vk_fireworks_magic_equip:['p_equipped'],vk_fireworks_magic_activate:[],vk_fireworks_magic_nearby:[]};
function flatten(v){return v&&typeof v==='object'&&!Array.isArray(v)?JSON.stringify(v):v;}
const first=async (sql,args=[]) =>(await db.query(sql,args)).rows[0];
async function rpc(fn,args=[]){return (await first('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args.map(flatten))).value;}
const server=http.createServer(async(req,res)=>{
 let p=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(p.endsWith('/'))p+='index.html';
 if(req.url==='/qa-rpc'&&req.method==='POST'){
   let raw='';for await(const b of req)raw+=b;const {name,args}=JSON.parse(raw);let response;
   const work=serial.then(async()=>{try{if(!Object.hasOwn(whitelist,name))return {data:null,error:{message:'Local test RPC not implemented',code:'0A000'}};if(name==='vk_save_profile')saves++;if(name==='vk_fireworks_magic_activate')casts++;return {data:await rpc(name,whitelist[name].map(k=>args[k])),error:null};}catch(e){return{data:null,error:{message:e.message,code:e.code}}}});serial=work.catch(()=>{});response=await work;res.setHeader('Content-Type','application/json');res.end(JSON.stringify(response));return;
 }
 if(!p.startsWith(root)||!fs.existsSync(p)){res.writeHead(404).end();return;}res.setHeader('Content-Type',media[path.extname(p)]||'application/octet-stream');let bytes=fs.readFileSync(p);
 if(p===path.join(root,'game.js'))bytes=Buffer.concat([bytes,Buffer.from('\nwindow.__qaMagic={state,world,engine,releaseAllControls,worldControlsAvailable,get worldEntered(){return worldEntered},get onlineMode(){return onlineMode},get onlineProfile(){return onlineProfile},get magicStatus(){return magicStatus},get safe(){return magicWorldSafe(true)},get presence(){return multiplayer?.getState()?.zone},get peers(){return multiplayer?.getState()?.peers??0},get magicCount(){return magicDirector?.activeCount??0},get cooldown(){return magicCooldownSeconds()}};')]);res.end(bytes);
});
(async()=>{
 const {PGlite}=await import(process.env.PGLITE_MODULE?pathToFileURL(path.resolve(process.env.PGLITE_MODULE)).href:'@electric-sql/pglite');db=new PGlite();
 await db.exec(`create role anon;create role authenticated;create schema auth;create schema realtime;create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz,aud text,role text,updated_at timestamptz);insert into auth.users(id,email) values ('${A}','synthetic-local-only@example.test');create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',false)$$;grant usage on schema auth to anon,authenticated;create table realtime.messages(id serial primary key,extension text,payload jsonb);create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;grant usage on schema realtime to authenticated,anon;create role service_role;`);
 for(const f of fs.readdirSync(path.join(root,'supabase/migrations')).filter(n=>n.endsWith('.sql')).sort())await db.exec(fs.readFileSync(path.join(root,'supabase/migrations',f),'utf8'));
 await db.exec('update vk_private.online_settings set social_enabled=true,fireworks_enabled=true,fireworks_magic_enabled=true');
 await db.exec('set role authenticated');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[A]);
 const old=await rpc('vk_save_profile',[{starter:'park',name:'Local Magic QA',face:'angular',gender:'female',hairStyle:'taper fade',skin:'#f1c7a5',eyes:'green',earrings:'none'},[],null]);
 await db.exec('reset role');await db.query("update vk_private.profiles set coins=1500,pins=array_append(pins,'fireworks-magic-pin'),owned_items=array_append(owned_items,'fireworks-magic-pin') where user_id=$1",[A]);await db.exec('set role authenticated');
 // Optional nearby actor uses the real local RPC backend, not a second
 // browser or production player. Browser A must consume ordinary presence.
 if(process.env.QA_PEER==='1'){
  await db.exec('reset role');await db.query('insert into auth.users(id,email) values($1,$2)',[PEER,'synthetic-peer@example.invalid']);await db.exec('set role authenticated');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[PEER]);await rpc('vk_save_profile',[{starter:'park',name:'Local Magic Peer',face:'oval',gender:'male',hairStyle:'classic'},[],null]);await db.exec('reset role');await db.query("update vk_private.profiles set pins=array_append(pins,'fireworks-magic-pin'),owned_items=array_append(owned_items,'fireworks-magic-pin') where user_id=$1",[PEER]);await db.exec('set role authenticated');await rpc('vk_fireworks_magic_equip',[true]);await db.query("select set_config('request.jwt.claim.sub',$1,false)",[A]);
 }
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const mobile=process.argv[2]==='mobile',device=mobile?'mobile':'desktop';
 const context=await browser.newContext(mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'no-preference',userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1'}:{viewport:{width:1280,height:860},deviceScaleFactor:1,reducedMotion:'no-preference'});
 if(!mobile)await context.addInitScript(()=>{sessionStorage.setItem('vk-webgl-recovered','1');localStorage.setItem('vk-settings-v1',JSON.stringify({resolution:'0.6',shadows:false,distance:'9'}));});
 await context.route('**/*',route=>{const u=route.request().url();if(u.startsWith('http://127.0.0.1'))return route.continue();if(u==='https://cdn.babylonjs.com/babylon.js')return route.fulfill({body:fs.readFileSync(B),contentType:'text/javascript'});if(u.includes('@supabase/supabase-js'))return route.fulfill({contentType:'text/javascript',body:sdk});if(u.includes('vk_active_player_count'))return route.fulfill({contentType:'application/json',body:'0'});return route.abort();});
 const page=await context.newPage(),errors=[];page.setDefaultTimeout(90000);page.on('pageerror',e=>{console.error(e);errors.push(e.message)});page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.type(),m.text().slice(0,150))});
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});await page.waitForFunction(()=>{const b=document.querySelector('#click-to-play');return b&&!b.hidden&&!b.disabled;},{},{timeout:180000});
 await page.locator('#portal-play').click();await page.waitForFunction(()=>window.__qaMagic?.worldEntered&&window.__qaMagic.onlineMode&&window.__qaMagic.onlineProfile?.avatar?.face==='angular',{},{timeout:90000});console.log('Park authenticated and entered');
 // Local test fixture seeds earned item; canonical achievement is verified
 // independently by fireworks-magic-db.mjs, no production account used.
 await page.waitForFunction(()=>__qaMagic.magicStatus?.enabled&&__qaMagic.state.pins.includes('fireworks-magic-pin'),{},{timeout:90000});
 await page.evaluate(()=>{const q=__qaMagic;q.releaseAllControls();q.state.gateOpened=true;q.world.player.position.set(4,0,-38);q.world.camera.target.set(4,1.5,-38);q.world.camera.alpha=Math.PI;q.world.camera.beta=1.28;q.world.camera.radius=8;});
 await page.waitForFunction(()=>__qaMagic.presence==='park'&&__qaMagic.safe,{},{timeout:90000});console.log('Outdoor location ready');
 const before=await serial.then(()=>rpc('vk_get_profile'));const open=()=>page.locator('[data-panel="lanyard"]').click();
 await open();const section=page.locator('[data-magic-section]');await section.waitFor({state:'visible'});assert.equal(await section.locator('[data-magic-equip]').innerText(),'Equip magic');assert(await section.locator('[data-magic-equip]').isEnabled());
 await section.scrollIntoViewIfNeeded();await page.screenshot({path:path.join(artifacts,'magic-auth-'+device+'-owned.png'),timeout:120000});await section.locator('[data-magic-equip]').click();
 await page.waitForFunction(()=>__qaMagic.magicStatus?.equipped===true&&document.querySelector('[data-magic-activate]')?.textContent.includes('Cast Magic')&&!document.querySelector('[data-magic-activate]')?.disabled,{},{timeout:60000});
 const equipped=await serial.then(()=>rpc('vk_get_profile'));assert.deepEqual(equipped,before);assert.equal(equipped.coins,before.coins);console.log('PASS actual equip and saved profile, unchanged wallet',equipped.coins);
 await section.scrollIntoViewIfNeeded();await page.screenshot({path:path.join(artifacts,'magic-auth-'+device+'-equipped.png'),timeout:120000});
 // Actual UI, real migrated PGlite security-definer activation.
 await section.locator('[data-magic-activate]').click();await page.waitForFunction(()=>__qaMagic.cooldown>0,{},{timeout:60000});assert.equal(casts,1);console.log('PASS activated via actual UI/server',await page.evaluate(()=>({cooldown:__qaMagic.cooldown,active:__qaMagic.magicCount})));
 if(await page.evaluate(()=>__qaMagic.magicCount>0))await page.screenshot({path:path.join(artifacts,'magic-auth-'+device+'-world-cast.png'),timeout:120000});
 await open();await section.waitFor({state:'visible'});assert(await section.locator('[data-magic-activate]').isDisabled());assert.match(await section.locator('[data-magic-activate]').innerText(),/^Ready in /);await page.screenshot({path:path.join(artifacts,'magic-auth-'+device+'-cooldown.png'),timeout:120000});
 const after=await serial.then(()=>rpc('vk_get_profile'));assert.equal(after.coins,equipped.coins);assert.equal(after.version,equipped.version);assert.deepEqual(after.pins,equipped.pins);assert.deepEqual(after.ownedItems,equipped.ownedItems);assert.equal(casts,1);
 if(process.env.QA_PEER==='1'){
  await page.locator('#close-panel').click();await page.waitForFunction(()=>__qaMagic.magicCount===0,{},{timeout:25000});
  const peerRpc=(name,args=[])=>{const work=serial.then(async()=>{await db.query("select set_config('request.jwt.claim.sub',$1,false)",[PEER]);try{return await rpc(name,args);}finally{await db.query("select set_config('request.jwt.claim.sub',$1,false)",[A]);}});serial=work.catch(()=>{});return work;};
  const peerSync=()=>peerRpc('vk_social_sync',['park',{x:6.8,y:0,z:-38},-Math.PI/2,false]);
  for(let i=0;i<6;i++){await peerSync();if(await page.evaluate(()=>__qaMagic.peers>0))break;await page.waitForTimeout(1500);}
  await page.waitForFunction(()=>__qaMagic.peers>0,{},{timeout:15000});await peerSync();const peerCast=await peerRpc('vk_fireworks_magic_activate');assert.equal(peerCast.status,'cast');
  await page.waitForFunction(()=>__qaMagic.magicCount>0,{},{timeout:15000});console.log('PASS actual game received local server peer cast through ordinary nearby presence');await page.screenshot({path:path.join(artifacts,'magic-auth-'+device+'-nearby-peer.png'),timeout:120000});
 }
 assert.deepEqual(errors,[]);console.log('PASS real authenticated '+device+' game entry, Magic Lanyard equip, server activation, cooldown, unchanged coins/inventory/version');await context.close();
 }finally{await browser?.close();server.close();await db.close();}
})().catch(e=>{console.error(e);process.exit(1);});
