// Authenticated local reward-to-room integration. No hosted account access.
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),{pathToFileURL}=require('url');
const root=path.resolve(__dirname,'..'),B=process.env.BABYLON_JS,artifacts=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-output'));
if(!B||!fs.existsSync(B))throw new Error('Set BABYLON_JS to a local Babylon.js bundle');fs.mkdirSync(artifacts,{recursive:true});
const media={'.js':'text/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2'};
const A='b8c20000-0000-4000-8000-000000000044',B1='b8c20000-0000-4000-8000-000000000045',C='b8c20000-0000-4000-8000-000000000046',D='b8c20000-0000-4000-8000-000000000047',E='b8c20000-0000-4000-8000-000000000048';
let db,serial=Promise.resolve(),saves=0,ageRide=null;
const session={user:{id:A,email:'synthetic-local-only@example.test'},access_token:'local-test-session'};
const sdk=`export function createClient(){return {auth:{getSession:async()=>({data:{session:${JSON.stringify(session)}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async(name,args={})=>{const r=await fetch('/qa-rpc',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,args})});return r.json();}}}`;
const whitelist={vk_ride_start:['p_ride_id'],vk_ride_complete:['p_ride_id','p_token'],vk_ride_abort:['p_ride_id','p_token'],vk_pirates_treasure_progress_v2:[],vk_pirates_treasure_open_v2:['p_chest'],vk_pirates_treasure_progress_v3:[],vk_pirates_treasure_open_v3:['p_chest','p_day'],vk_hidden_mickey_progress:[],vk_hidden_mickey_record:['p_target_id'],vk_pin_trade:['p_action','p_trade_id','p_player_id','p_revision','p_pins'],vk_social_chat:['p_text'],vk_fireworks_v7_progress:[],vk_get_profile:[],vk_save_profile:['p_avatar','p_displayed_pins','p_active_pin'],vk_social_room_sync:['p_stream','p_sequence','p_zone','p_position','p_yaw','p_wave'],vk_social_sync:['p_zone','p_position','p_yaw','p_wave'],vk_social_leave:[],vk_fireworks_progress:[],vk_social_friend:['p_player_id','p_action'],vk_social_peer_profile:['p_player_id'],vk_economy_action:['p_kind','p_id']};
function flatten(v){return v&&typeof v==='object'&&!Array.isArray(v)?JSON.stringify(v):v;}
const first=async (sql,args=[]) =>(await db.query(sql,args)).rows[0];
async function rpc(fn,args=[]){return (await first('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args.map(flatten))).value;}

async function become(id){await db.exec('reset role;set role authenticated');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);}
let partnerRoom=['esplanade',{x:2,y:0,z:110}];
async function refreshOtherGuests(){for(const [id,z,p] of [[B1,...partnerRoom],[C,'motors',{x:801,y:0,z:4}],[D,null,null],[E,'park',{x:0,y:0,z:0}]]){await become(id);await rpc('vk_social_sync',[z,p,0,false]);}await become(A);}
const server=http.createServer(async(req,res)=>{
 let p=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(p.endsWith('/'))p+='index.html';
 if(req.url==='/qa-rpc'&&req.method==='POST'){
   let raw='';for await(const b of req)raw+=b;const {name,args}=JSON.parse(raw);let response;
   const work=serial.then(async()=>{try{if(name==='vk_social_sync'||name==='vk_social_room_sync')await refreshOtherGuests();if(!Object.hasOwn(whitelist,name))return {data:null,error:{message:'Local test RPC not implemented',code:'0A000'}};if(name==='vk_ride_complete'&&ageRide===args.p_ride_id){const n=ageRide==='small-world'?228:151;ageRide=null;await db.exec('reset role');await db.query("update vk_private.ride_attempts set started_at=started_at-($1::int*interval '1 second'),expires_at=expires_at-($1::int*interval '1 second') where token=$2 and user_id=$3 and status='active'",[n,args.p_token,A]);await become(A);}if(name==='vk_save_profile')saves++;return {data:await rpc(name,whitelist[name].map(k=>args[k])),error:null};}catch(e){return{data:null,error:{message:e.message,code:e.code}}}});serial=work.catch(()=>{});response=await work;res.setHeader('Content-Type','application/json');res.end(JSON.stringify(response));return;
 }
 if(!p.startsWith(root)||!fs.existsSync(p)){res.writeHead(404).end();return;}res.setHeader('Content-Type',media[path.extname(p)]||'application/octet-stream');let bytes=fs.readFileSync(p);
 if(p===path.join(root,'game.js'))bytes=Buffer.concat([bytes,Buffer.from('\nwindow.__qaFace={state,stream:fantasylandStreaming,hiddenMickey,blocksWalking,worldControlsAvailable,releaseAllControls,canBoardSmallWorld,updateSmallWorld,canBoardSnowWhite,updateSnowWhite,get sw(){return smallWorldSession},get snow(){return snowWhiteSession},get piratesUI(){return piratesUI},facePicker,toggleEmporium,openFireworks,get roof(){return fireworksUI?.getLobbySocialFrame()},get previewScene(){return previewScene},get previewParts(){return previewParts},get worldEntered(){return worldEntered},get studio(){return studio},get onlineMode(){return onlineMode},get onlineProfile(){return onlineProfile},get multiplayer(){return multiplayer},get world(){return world},get engine(){return engine},get interaction(){return interaction}};')]);res.end(bytes);
});
(async()=>{
 const {PGlite}=await import(process.env.PGLITE_MODULE?pathToFileURL(path.resolve(process.env.PGLITE_MODULE)).href:'@electric-sql/pglite');db=new PGlite();
 await db.exec(`create role anon;create role authenticated;create schema auth;create schema realtime;create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz,aud text,role text,updated_at timestamptz);insert into auth.users(id,email) values ('${A}','synthetic-local-only@example.test'),('${B1}','local-b@example.test'),('${C}','local-c@example.test'),('${D}','local-d@example.test'),('${E}','local-e@example.test');create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',false)$$;grant usage on schema auth to anon,authenticated;create table realtime.messages(id serial primary key,extension text,payload jsonb);create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;grant usage on schema realtime to authenticated,anon;create role service_role;`);
 for(const f of fs.readdirSync(path.join(root,'supabase/migrations')).filter(n=>n.endsWith('.sql')).sort())await db.exec(fs.readFileSync(path.join(root,'supabase/migrations',f),'utf8'));
 await db.exec('update vk_private.online_settings set social_enabled=true,fireworks_enabled=true,snow_white_rewards_enabled=true,treasure_hunt_enabled=true,trading_enabled=true');
 const people=[[A,'Local Tester'],[B1,'Garden Guest'],[C,'Motors Guest'],[D,'Ride Guest'],[E,'Blocked Guest']];
 for(const [id,name] of people){await become(id);await rpc('vk_save_profile',[{starter:'park',name,face:'angular',gender:'female',hairStyle:'taper fade',skin:'#f1c7a5',eyes:'green',earrings:'none'},[],null]);}
 if(process.env.TRADE_QA==='1'){
  await db.exec('reset role;update vk_private.online_settings set trading_enabled=true');
  await db.exec('update vk_private.profiles set coins=1500');
  await become(A);
  for(const id of ['castle-pin','arcade-pin','bakery-pin','fireworks-pin','cafe-pin','candy-palace-pin'])await rpc('vk_economy_action',['buy_pin',id]);
  await become(B1);
  for(const id of ['gifts-pin','disney-co-toy-pin'])await rpc('vk_economy_action',['buy_pin',id]);
 }
 if(process.env.PIN_RETIREMENT==='1'){await db.exec('reset role');await db.query("update vk_private.profiles set pins=array['vmk-blank-pin','vmk-ring-box-blue-pin','vmk-ring-box-red-pin','vmk-aladdin-pin'],owned_items=owned_items||array['vmk-blank-pin','vmk-ring-box-blue-pin','vmk-ring-box-red-pin','vmk-aladdin-pin'],displayed_pins=array['vmk-blank-pin','vmk-ring-box-blue-pin','vmk-ring-box-red-pin','vmk-aladdin-pin'],favorite_pins=array['vmk-blank-pin','vmk-ring-box-blue-pin','vmk-ring-box-red-pin','vmk-aladdin-pin'],active_pin='vmk-blank-pin' where user_id=$1",[A]);await become(A);}
 await refreshOtherGuests();const blocked=(await become(E),await rpc('vk_social_sync',['park',{x:0,y:0,z:0},0,false])).self;
 await become(A);await rpc('vk_social_sync',['esplanade',{x:0,y:0,z:110},0,false]);await rpc('vk_social_friend',[blocked.id,'block']);await db.exec('reset role');await db.query('update vk_private.social_players set last_friend_action=null where user_id=$1',[A]);await become(A);
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';
 let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const mobile=process.argv[2]==='mobile',device=mobile?'mobile':'desktop';
 const context=await browser.newContext(mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1'}:{viewport:{width:1160,height:800},deviceScaleFactor:1});
 if(!mobile)await context.addInitScript(()=>{sessionStorage.setItem('vk-webgl-recovered','1');localStorage.setItem('vk-settings-v1',JSON.stringify({resolution:'0.6',shadows:false,distance:'9'}));});
 await context.route('**/*',route=>{const u=route.request().url();if(u.startsWith('http://127.0.0.1'))return route.continue();if(u==='https://cdn.babylonjs.com/babylon.js')return route.fulfill({body:fs.readFileSync(B),contentType:'text/javascript'});if(u.includes('@supabase/supabase-js'))return route.fulfill({contentType:'text/javascript',body:sdk});if(u.includes('vk_active_player_count'))return route.fulfill({contentType:'application/json',body:'0'});return route.abort();});
 const page=await context.newPage(),errors=[];page.setDefaultTimeout(90000);page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.type(),m.text().slice(0,150));});page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});
 await page.waitForFunction(()=>window.__qaFace?.onlineProfile?.avatar?.face==='angular',{},{timeout:180000});
 if(process.env.COMBINED_RELEASE==='1')assert.match(await page.locator('.portal-footer').textContent(),/Build 0042/);
 if(!mobile)await page.evaluate(()=>{__qaFace.engine.setHardwareScalingLevel(2);});
 await page.locator('#portal-play').click();await page.waitForFunction(()=>window.__qaFace?.worldEntered&&window.__qaFace.onlineMode,{},{timeout:90000});
 await page.waitForFunction(()=>__qaFace.multiplayer?.getState().data?.directory?.length===3,{},{timeout:120000});

 // Local database clock acceleration is confined to the fixture and only
 // occurs upon the client requesting completion after the real ride engine.
 const place=async(x,z,alpha=Math.PI/2)=>page.evaluate(({x,z,alpha})=>{const q=__qaFace;q.releaseAllControls();q.state.gateOpened=true;q.world.player.position.set(x,0,z);q.world.camera.target.set(x,1.5,z);q.world.camera.alpha=alpha;q.world.camera.beta=1.36;q.world.camera.radius=8;},{x,z,alpha});
 const runFixture=fn=>{const work=serial.then(fn);serial=work.catch(()=>{});return work;};
 const read=()=>runFixture(()=>rpc('vk_pirates_treasure_progress_v3'));
 const wallet=()=>runFixture(()=>rpc('vk_get_profile'));
 const before=await wallet();assert.equal((await read()).keys,0);
 if(process.env.QA_SMALL_WORLD_ONLY!=='1'){
 // Real Guest Services dialogue launches the authenticated journal after
 // restoring the ordinary park camera; it must not hand out milestones.
 await place(-20.1,113);await page.locator('#guest-services').waitFor({state:'visible'});await page.locator('#guest-services').click();
 await page.locator('#guest-hidden-mickey-button').waitFor({state:'visible'});await page.locator('#guest-hidden-mickey-button').click();assert.match(await page.locator('#line').textContent(),/twenty Hidden Mickeys/i);
 await page.locator('#guest-hidden-mickey-button').click();await page.locator('.hm-journal').waitFor({state:'visible'});await page.waitForFunction(()=>document.querySelector('[data-hm-journal-count]')?.textContent?.includes('0 of 20'));
 await page.screenshot({path:path.join(artifacts,'phoebe-hidden-mickey-journal-mobile.png'),timeout:120000});
 await page.locator('.hm-raise').click();await page.getByRole('button',{name:'Lower camera and return to park'}).click();await page.waitForFunction(()=>__qaFace.worldControlsAvailable());
 assert.equal((await runFixture(()=>rpc('vk_hidden_mickey_progress'))).count,0);console.log('PASS actual Phoebe dialogue and authenticated photo journal, no false discovery');
 }
 async function prepareMark(id){
  return page.evaluate(async id=>{
   const q=window.__qaFace,mod=await import('/models/hidden-mickey/markers.js?v=1'),geom=await import('/models/hidden-mickey/framing.js?v=1'),B=BABYLON;
   const mesh=mod.hiddenMickeyMarkers(q.world.scene).find(m=>m.metadata.id===id);if(!mesh)throw Error('Missing active mark '+id);
   mod.refreshHiddenMickeyMarkers(q.world.scene,new B.Vector3(...mesh.metadata.target.anchor),q.world.player);
   q.state.gateOpened=true;q.releaseAllControls();
   const marker=mesh.metadata,t=marker.target;
   const norm=marker.normal,c=marker.center;const candidates=[];
   outer: for(const d of (['hm08','hm14'].includes(id)?[4.0,3.4,2.8,2.3,4.8,5.6]:[2.3,2.8,3.4,4.0,4.8,5.6]))for(let k=0;k<24;k++){
    const a=k*Math.PI/12,px=c[0]+Math.cos(a)*d,pz=c[2]+Math.sin(a)*d;
    if(q.blocksWalking(px,pz))continue;
    const z=px>40&&px<=124&&pz>=113&&pz<=129?'village':px>=-40&&px<=40&&pz>54&&pz<=145?'esplanade':'park';
    if(z!==t.zone)continue;
    const eye=[px,2.47,pz],diff=c.map((v,i)=>v-eye[i]),length=Math.hypot(...diff),f=diff.map(v=>v/length);
    const v=geom.evaluatePhoto(marker,{eye,forward:f,aspect:innerWidth/innerHeight,visible:(a,b)=>mod.photoLineVisible(q.world.scene,a,b,q.world.player)});
    if(v.valid){const facing=norm.reduce((sum,n,i)=>sum-n*f[i],0);candidates.push({px,pz,f,score:v.score-facing*.75});}
    if(candidates.length>=10)break outer;
   }
   candidates.sort((a,b)=>a.score-b.score);
   if(!candidates.length)return {id,missing:true,host:marker.host,center:c,normal:norm};
   const chosen=candidates[0],{px,pz,f}=chosen;
   q.world.player.position.set(px,0,pz);q.world.camera.target.set(px,1.5,pz);
   const yaw=Math.atan2(f[0],f[2]),elevation=Math.asin(f[1]);q.world.camera.alpha=Math.atan2(-f[2],-f[0]);q.world.camera.beta=Math.PI/2+elevation;q.world.camera.radius=9;q.world.camera.inertialAlphaOffset=q.world.camera.inertialBetaOffset=q.world.camera.inertialRadiusOffset=0;
   return {id,px,pz,yaw,elevation,host:marker.host,center:c,normal:norm};
  },id);
 }
 async function aim(target){
  for(let i=0;i<8;i++){
   const now=await page.evaluate(()=>{const cam=window.__qaFace.hiddenMickey.camera,v=cam.getDirection(BABYLON.Axis.Z);return {yaw:Math.atan2(v.x,v.z),elevation:Math.atan2(v.y,Math.hypot(v.x,v.z))};});
   let dx=Math.atan2(Math.sin(target.yaw-now.yaw),Math.cos(target.yaw-now.yaw))/.0046,dy=-(target.elevation-now.elevation)/.0046;
   if(Math.abs(dx)<2&&Math.abs(dy)<2)return;
   const b=await page.locator('.hm-look-pad').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
   dx=Math.max(-b.width*.35,Math.min(b.width*.35,dx));dy=Math.max(-b.height*.32,Math.min(b.height*.32,dy));
   await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+dx,y+dy,{steps:3});await page.mouse.up();
  }
 }

 if(process.env.QA_PHOTO_ONLY==='1'){
  const count=()=>runFixture(()=>rpc('vk_hidden_mickey_progress'));
  const target=await prepareMark('hm01');assert(!target.missing,JSON.stringify(target));
  await page.locator('#hidden-mickey-launch').click();
  await page.waitForFunction(()=>__qaFace.hiddenMickey.isOpen&&!document.querySelector('.hm-shutter').disabled);
  await aim(target);
  await page.locator('.hm-shutter').click();
  await page.waitForFunction(()=>!document.querySelector('.hm-shutter').disabled&&__qaFace.hiddenMickey.progress?.count===1);
  assert.equal((await count()).count,1);assert.deepEqual((await count()).foundIds,['hm01']);
  await page.screenshot({path:path.join(artifacts,'hidden-mickey-authenticated-found-mobile.png'),timeout:120000});
  await page.locator('.hm-shutter').click();await page.waitForFunction(()=>!document.querySelector('.hm-shutter').disabled);
  assert.equal((await count()).count,1);assert.match(await page.locator('[data-hm-result-title]').innerText(),/Already/);
  assert.equal((await wallet()).coins,before.coins);
  await page.locator('.hm-close').click();await page.waitForFunction(()=>__qaFace.worldControlsAvailable());
  assert.deepEqual(errors,[]);console.log('PASS authenticated real shutter, actual room heartbeat, canonical persistent discovery, duplicate and no economy change');
  await place(-27.5,10);await page.waitForFunction(()=>__qaFace.state.nearStore===null&&document.querySelector('#visit-shop').classList.contains('hidden'));
  await page.screenshot({path:path.join(artifacts,'discovery-arcade-no-prompt-mobile.png'),timeout:120000});
  console.log('PASS full Main Street arcade approach has no souvenir prompt or purchase interception');await context.close();return;
 }
 await place(0,-87.75);await page.locator('#renderCanvas').focus();await page.keyboard.down('w');await page.waitForFunction(()=>__qaFace.stream.busy||__qaFace.stream.loaded,{},{timeout:180000});await page.keyboard.up('w');await page.waitForFunction(()=>__qaFace.stream.loaded&&!__qaFace.stream.busy,{},{timeout:180000});
 const originalScenes=await page.evaluate(()=>__qaFace.engine.scenes.length);
 await place(-42.7,-132.65);await page.waitForFunction(()=>__qaFace.canBoardSmallWorld());await page.locator('#small-world-action').click();await page.waitForFunction(()=>__qaFace.sw?.phase==='riding'&&__qaFace.sw?.token,{},{timeout:120000});
 const aborted=await page.evaluate(()=>__qaFace.sw.token);assert.equal(await page.evaluate(()=>__qaFace.engine.scenes.length),originalScenes+1);await page.locator('#small-world-exit').click();await page.waitForFunction(()=>!__qaFace.sw&&__qaFace.worldControlsAvailable());
 await new Promise(r=>setTimeout(r,1500));await serial;assert.equal(await page.evaluate(()=>__qaFace.engine.scenes.length),originalScenes);assert.deepEqual(await page.evaluate(()=>[__qaFace.world.player.position.x,__qaFace.world.player.position.z]),[-65.8,-132.65]);assert.equal((await read()).keys,0);assert.equal((await wallet()).coins,before.coins);
 await runFixture(async()=>{await db.exec('reset role');try{assert.equal((await db.query('select status from vk_private.ride_attempts where token=$1',[aborted])).rows[0].status,'aborted');}finally{await become(A);}});
 console.log('PASS actual Small World abort grants no key or coins');
 await new Promise(r=>setTimeout(r,10500));
 await place(-42.7,-132.65);await page.waitForFunction(()=>__qaFace.canBoardSmallWorld());await page.locator('#small-world-action').click();await page.waitForFunction(()=>__qaFace.sw?.phase==='riding'&&__qaFace.sw?.token);const completed=await page.evaluate(()=>__qaFace.sw.token);assert.notEqual(completed,aborted);
 if(process.env.QA_SMALL_WORLD_ONLY==='1'){
  await page.evaluate(async()=>{const q=__qaFace,r=q.sw.ride;while(r.pose().elapsed<34)r.update(.12);r.lookAt(-.65);for(let i=0;i<10;i++)r.update(.02);q.updateSmallWorld(0);await r.ready();r.render();});
  assert(await page.evaluate(()=>__qaFace.sw.ride.chapterMetrics.heroTableaux.length===6));
  await page.screenshot({path:path.join(artifacts,'small-world-authenticated-hero-europe-mobile.png'),timeout:120000});
  await page.evaluate(async()=>{const q=__qaFace,r=q.sw.ride;while(r.pose().elapsed<197)r.update(.12);r.lookAt(.9);for(let i=0;i<10;i++)r.update(.02);q.updateSmallWorld(0);await r.ready();r.render();});
  await page.screenshot({path:path.join(artifacts,'small-world-authenticated-hero-finale-mobile.png'),timeout:120000});
 }
 ageRide='small-world';await page.evaluate(()=>{const q=__qaFace,r=q.sw.ride;while(!r.pose().finished)r.update(.12);q.updateSmallWorld(0);});await page.waitForFunction(()=>!__qaFace.sw);
 for(let i=0;i<30;i++){if((await read()).keys===1)break;await new Promise(r=>setTimeout(r,400));}
 assert.equal((await read()).keys,1);assert((await read()).earnedToday['small-world']);assert.equal((await wallet()).coins,before.coins);
 assert.equal((await runFixture(()=>rpc('vk_ride_complete',['small-world',completed]))).status,'already_completed');assert.equal((await read()).keys,1);
 assert.equal(await page.evaluate(()=>__qaFace.engine.scenes.length),originalScenes);assert.deepEqual(await page.evaluate(()=>[__qaFace.world.player.position.x,__qaFace.world.player.position.z]),[-65.8,-132.65]);
 console.log('PASS actual Small World full verified receipt, 1 key, no coins, idempotent, exact return and scene disposal');
 if(process.env.QA_SMALL_WORLD_ONLY==='1'){assert.deepEqual(errors,[]);await context.close();return;}
 await new Promise(r=>setTimeout(r,10500));
 await place(14.1,-107.3);await page.waitForFunction(()=>__qaFace.canBoardSnowWhite());await page.locator('#snow-white-action').click();await page.waitForFunction(()=>__qaFace.snow?.phase==='riding'&&__qaFace.snow?.token,{},{timeout:180000});
 ageRide='snow-white';await page.evaluate(()=>{const q=__qaFace;for(let i=0;i<1700&&q.snow?.phase==='riding';i++)q.updateSnowWhite(.1);});await page.waitForFunction(()=>!__qaFace.snow,{},{timeout:90000});
 assert.equal((await read()).keys,2);assert((await read()).earnedToday['snow-white']);assert.equal((await wallet()).coins,before.coins+50);console.log('PASS actual Snow White earns existing 50 coins plus first daily key');
 await place(9.3,-92.8);await page.locator('#pirates-action').waitFor({state:'visible'});await page.locator('#pirates-action').click();await page.waitForFunction(()=>__qaFace.world.pirates.inside&&__qaFace.piratesUI?.progress?.keys===2);
 await page.screenshot({path:path.join(artifacts,'treasure-room-authenticated-mobile.png'),timeout:120000});
 await place(660,-5.45);await page.locator('#pirates-action').waitFor({state:'visible'});await page.locator('#pirates-action').click();await page.waitForFunction(()=>__qaFace.piratesUI?.isOpen);
 await page.screenshot({path:path.join(artifacts,'treasure-chest-offer-mobile.png'),timeout:120000});
 const cameraBefore=await page.evaluate(()=>({alpha:__qaFace.world.camera.alpha,beta:__qaFace.world.camera.beta}));
 await page.locator('.pirates-primary').click();
 await page.waitForFunction(()=>__qaFace.world.pirates.revealCamera&&__qaFace.piratesUI?.isBusy&&document.querySelector('.pirates-treasure-dialog').classList.contains('pirates-revealing'));
 assert.equal(await page.locator('.pirates-secondary').isDisabled(),true);
 await page.screenshot({path:path.join(artifacts,'treasure-chest-cinematic-mobile.png'),timeout:120000});
 await page.waitForFunction(()=>__qaFace.piratesUI?.progress?.openedToday&&!__qaFace.piratesUI?.isBusy);
 const cameraAfter=await page.evaluate(()=>({alpha:__qaFace.world.camera.alpha,beta:__qaFace.world.camera.beta,reveal:__qaFace.world.pirates.revealCamera}));
 assert.equal(cameraAfter.reveal,null);assert(Math.abs(cameraAfter.alpha-cameraBefore.alpha)<.02);assert(Math.abs(cameraAfter.beta-cameraBefore.beta)<.02);
 console.log('PASS confirmed opening enters cinematic and restores prior camera after canonical receipt');
 const treasure=await read();assert.equal(treasure.keys,1);assert(treasure.openedToday);assert(treasure.opening);assert.equal(treasure.available,true);assert.equal(treasure.dailyOpeningsUsed,1);assert.equal(treasure.availableOpenings,1);
 await page.screenshot({path:path.join(artifacts,'treasure-chest-reveal-mobile.png'),timeout:120000});
 const reuse=await runFixture(()=>rpc('vk_pirates_treasure_open_v3',[treasure.opening.chestNumber,treasure.day]));assert.equal(reuse.status,'already_opened');assert.deepEqual(reuse.reward,treasure.opening);assert.equal((await read()).keys,1);
 await page.locator('.pirates-secondary').click();await place(665.6,-4.15);await page.locator('#pirates-action').waitFor({state:'visible'});await page.locator('#pirates-action').click();await page.locator('.pirates-primary').click();
 await page.waitForFunction(()=>__qaFace.piratesUI?.progress?.dailyOpeningsUsed===2&&!__qaFace.piratesUI?.isBusy);
 const twice=await read();assert.equal(twice.keys,0);assert.equal(twice.available,false);assert.equal(twice.openings.length,2);assert.notEqual(twice.openings[0].chestNumber,twice.openings[1].chestNumber);
 assert.equal((await runFixture(()=>rpc('vk_pirates_treasure_open_v3',[5,twice.day]))).status,'daily_limit');
 await page.locator('.pirates-secondary').click();await place(660,12.45);await page.locator('#pirates-action').waitFor({state:'visible'});await page.locator('#pirates-action').click();await page.waitForFunction(()=>!__qaFace.world.pirates.inside);
 assert.equal(await page.evaluate(()=>__qaFace.world.pirates.model),null);assert.deepEqual(errors,[]);console.log('PASS actual chest offer and reveal, daily idempotency, two distinct openings, compact room disposed');
 await context.close();
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
