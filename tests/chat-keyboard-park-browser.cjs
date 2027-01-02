// Real authenticated park entry, production controls, and matched old/new
// composer screenshots. Only the Android keyboard overlay and its viewport
// notifications are synthetic; all chat writes are isolated local SQL.
const {chromium}=require('playwright');
const {execFileSync}=require('node:child_process');
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),{pathToFileURL}=require('url');
const root=path.resolve(__dirname,'..'),B=process.env.BABYLON_JS,artifacts=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-output'));
if(!B||!fs.existsSync(B))throw new Error('Set BABYLON_JS to a local Babylon.js bundle');fs.mkdirSync(artifacts,{recursive:true});
const media={'.js':'text/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2'};
const A='b8c20000-0000-4000-8000-000000000044',B1='b8c20000-0000-4000-8000-000000000045',C='b8c20000-0000-4000-8000-000000000046',D='b8c20000-0000-4000-8000-000000000047',E='b8c20000-0000-4000-8000-000000000048';
let db,serial=Promise.resolve(),saves=0;
const session={user:{id:A,email:'synthetic-local-only@example.test'},access_token:'local-test-session'};
const sdk=`export function createClient(){return {auth:{getSession:async()=>({data:{session:${JSON.stringify(session)}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async(name,args={})=>{const r=await fetch('/qa-rpc',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,args})});return r.json();}}}`;
const whitelist={vk_community:['p_action','p_player_id','p_wanted','p_offering','p_accepts','p_sharing'],vk_set_trade_offer_pins:['p_pin_ids'],vk_set_favorite_pins:['p_pin_ids'],vk_pin_trade:['p_action','p_trade_id','p_player_id','p_revision','p_pins'],vk_park_chat:['p_text'],vk_fireworks_v7_progress:[],vk_get_profile:[],vk_save_profile:['p_avatar','p_displayed_pins','p_active_pin'],vk_social_room_sync:['p_stream','p_sequence','p_zone','p_position','p_yaw','p_wave'],vk_social_sync:['p_zone','p_position','p_yaw','p_wave'],vk_social_leave:[],vk_fireworks_progress:[],vk_social_friend:['p_player_id','p_action'],vk_social_peer_profile:['p_player_id'],vk_economy_action:['p_kind','p_id']};
function flatten(v){return v&&typeof v==='object'&&!Array.isArray(v)?JSON.stringify(v):v;}
const first=async (sql,args=[]) =>(await db.query(sql,args)).rows[0];
async function rpc(fn,args=[]){return (await first('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args.map(flatten))).value;}

async function become(id){await db.exec('reset role;set role authenticated');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);}
let partnerRoom=['esplanade',{x:1.95,y:0,z:120.5}];
async function refreshOtherGuests(){for(const [id,z,p] of [[B1,...partnerRoom],[C,'motors',{x:801,y:0,z:4}],[D,null,null],[E,'park',{x:0,y:0,z:0}]]){await become(id);await rpc('vk_social_sync',[z,p,0,false]);}await become(A);}
const server=http.createServer(async(req,res)=>{
 let p=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(p.endsWith('/'))p+='index.html';
 if(req.url==='/qa-rpc'&&req.method==='POST'){
   let raw='';for await(const b of req)raw+=b;const {name,args}=JSON.parse(raw);let response;
   const work=serial.then(async()=>{try{if(name==='vk_social_sync'||name==='vk_social_room_sync')await refreshOtherGuests();if(!Object.hasOwn(whitelist,name))return {data:null,error:{message:'Local test RPC not implemented',code:'0A000'}};if(name==='vk_save_profile')saves++;return {data:await rpc(name,whitelist[name].map(k=>args[k]??null)),error:null};}catch(e){return{data:null,error:{message:e.message,code:e.code}}}});serial=work.catch(()=>{});response=await work;res.setHeader('Content-Type','application/json');res.end(JSON.stringify(response));return;
 }
 if(!p.startsWith(root)||!fs.existsSync(p)){res.writeHead(404).end();return;}res.setHeader('Content-Type',media[path.extname(p)]||'application/octet-stream');let bytes=fs.readFileSync(p);
 if(p===path.join(root,'game.js'))bytes=Buffer.concat([bytes,Buffer.from('\nwindow.__qaFace={state,facePicker,toggleEmporium,openFireworks,get roof(){return fireworksUI?.getLobbySocialFrame()},get previewScene(){return previewScene},get previewParts(){return previewParts},get worldEntered(){return worldEntered},get studio(){return studio},get onlineMode(){return onlineMode},get onlineProfile(){return onlineProfile},get multiplayer(){return multiplayer},get world(){return world},get engine(){return engine},get interaction(){return interaction},get socialUI(){return socialUI},worldControlsAvailable};')]);res.end(bytes);
});
(async()=>{
 const {PGlite}=await import(process.env.PGLITE_MODULE?pathToFileURL(path.resolve(process.env.PGLITE_MODULE)).href:'@electric-sql/pglite');db=new PGlite();
 await db.exec(`create role anon;create role authenticated;create schema auth;create schema realtime;create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz,aud text,role text,updated_at timestamptz);insert into auth.users(id,email) values ('${A}','synthetic-local-only@example.test'),('${B1}','local-b@example.test'),('${C}','local-c@example.test'),('${D}','local-d@example.test'),('${E}','local-e@example.test');create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',false)$$;grant usage on schema auth to anon,authenticated;create table realtime.messages(id serial primary key,extension text,payload jsonb);create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;grant usage on schema realtime to authenticated,anon;create role service_role;`);
 for(const f of fs.readdirSync(path.join(root,'supabase/migrations')).filter(n=>n.endsWith('.sql')).sort())await db.exec(fs.readFileSync(path.join(root,'supabase/migrations',f),'utf8'));
 await db.exec('update vk_private.online_settings set social_enabled=true,fireworks_enabled=true');
 const people=[[A,'Local Tester'],[B1,'Garden Guest'],[C,'Motors Guest'],[D,'Ride Guest'],[E,'Blocked Guest']];
 for(const [id,name] of people){await become(id);await rpc('vk_save_profile',[{starter:'park',name,face:'angular',gender:'female',hairStyle:'taper fade',skin:'#f1c7a5',eyes:'green',earrings:'none'},[],null]);}
 await become(A);await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';
 const baseline=process.env.BASELINE_REV||'498435b68f65cb00d45289d65e43c265552db290';
 const previous=Object.fromEntries(['online/social-ui.js','online/social.css'].map(f=>[f,execFileSync('git',['show',baseline+':'+f],{cwd:root})]));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
 for(const before of (process.env.CANDIDATE_ONLY?[false]:[true,false])){
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,userAgent:'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36'});
 await context.addInitScript(()=>{
  localStorage.setItem('vk-settings-v1',JSON.stringify({resolution:'0.6',shadows:false,distance:'9'}));
  // Fullscreen browser which does not report geometry on keyboard focus.
  const vv=new EventTarget();let v={width:innerWidth,height:innerHeight,offsetTop:0,offsetLeft:0,scale:1};
  for(const k of Object.keys(v))Object.defineProperty(vv,k,{get:()=>v[k]});Object.defineProperty(window,'visualViewport',{configurable:true,value:vv});
  window.qaViewport=next=>{v={...v,...next};vv.dispatchEvent(new Event('resize'));};
  window.addEventListener('resize',()=>{v={...v,width:innerWidth,height:innerHeight};vv.dispatchEvent(new Event('resize'));});
 });
 await context.route('**/*',route=>{const u=route.request().url();if(u.startsWith(url)){
  const f=new URL(u).pathname.slice(1);if(before&&previous[f])return route.fulfill({body:previous[f],contentType:f.endsWith('.css')?'text/css':'text/javascript'});return route.continue();
 }if(u==='https://cdn.babylonjs.com/babylon.js')return route.fulfill({body:fs.readFileSync(B),contentType:'text/javascript'});if(u.includes('@supabase/supabase-js'))return route.fulfill({contentType:'text/javascript',body:sdk});if(u.includes('vk_active_player_count'))return route.fulfill({contentType:'application/json',body:'0'});return route.abort();});
 const page=await context.newPage(),errors=[];page.setDefaultTimeout(90000);page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 console.log('Opening actual park',before?'before':'after');await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});await page.waitForFunction(()=>document.getElementById('click-to-play').textContent==='Enter Online Park'&&!document.getElementById('click-to-play').disabled,{},{timeout:180000});
 await page.locator('#portal-play').click();await page.waitForFunction(()=>window.__qaFace?.worldEntered&&window.__qaFace.onlineMode&&window.__qaFace.socialUI?.isTyping?.()===false,{},{timeout:180000});
 const input=page.locator('#vk-social-inline-message');await input.waitFor({state:'visible'});
 await page.waitForFunction(()=>__qaFace.worldControlsAvailable(),{},{timeout:120000});
 await page.evaluate(()=>{const q=__qaFace;q.world.camera.alpha=Math.PI/2;q.world.camera.beta=1.36;q.world.camera.radius=9;q.world.camera.target.copyFrom(q.world.player.position.add(new BABYLON.Vector3(0,1.6,0)));});
 const initialComposer=await page.locator('.vk-social-inline').boundingBox();await input.focus();await input.fill('Hello, Virtual Kingdom!');await page.locator('.vk-social-inline-send').waitFor({state:'visible'});await page.waitForTimeout(250);await page.waitForFunction(()=>!__qaFace.worldControlsAvailable());
 if(!before)await page.waitForFunction(()=>document.querySelector('.vk-social').dataset.chatAnchor==='fallback',null,{timeout:60000});
 await page.evaluate(()=>{
  const keyboard=document.createElement('div');keyboard.id='qa-soft-keyboard';keyboard.style.cssText='position:fixed;left:0;right:0;bottom:0;height:410px;background:#25272b;border-top:2px solid #777;z-index:2147483646;color:white;font:16px system-ui,sans-serif;padding:8px;box-sizing:border-box;display:flex;flex-direction:column;gap:8px;pointer-events:none';
  const head=document.createElement('div');head.style.cssText='font-size:11px;text-align:center;letter-spacing:1px;color:#d3d3d3';head.textContent='SIMULATED ANDROID KEYBOARD · QA';keyboard.append(head);
  for(const row of ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM',' ']){const tray=document.createElement('div');tray.style.cssText='display:flex;justify-content:center;gap:4px;flex:1;min-height:0';for(const letter of row){const key=document.createElement('span');key.style.cssText='display:grid;place-items:center;background:#44464b;border-radius:7px;flex:1;max-width:34px';key.textContent=letter===' '?'SPACE':letter;if(letter===' '){key.style.maxWidth='230px';key.style.width='60%'}tray.append(key);}keyboard.append(tray);}document.body.append(keyboard);
 });
 const keyboardTop=844-410;
 const b=await page.locator('.vk-social-inline').boundingBox();
 const canvas=await page.locator('#renderCanvas').boundingBox();
 if(before){assert(b.y+b.height>keyboardTop);await page.screenshot({path:path.join(artifacts,'chat-keyboard-before-actual-park.png'),timeout:120000});}
 else{
  console.log('Candidate actual composer',b,await page.evaluate(()=>({active:document.activeElement?.id,anchor:document.querySelector('.vk-social').dataset.chatAnchor,social:document.querySelector('.vk-social').getBoundingClientRect().toJSON(),style:getComputedStyle(document.querySelector('.vk-social-inline')).cssText,vv:visualViewport.height,w:innerWidth,h:innerHeight})));await page.screenshot({path:path.join(artifacts,'chat-keyboard-after-actual-park-fallback.png'),timeout:120000});assert(b.y+b.height<keyboardTop);assert(await input.inputValue()==='Hello, Virtual Kingdom!');
  await page.evaluate(top=>qaViewport({height:top,width:390}),keyboardTop);await page.waitForFunction(()=>document.querySelector('.vk-social').dataset.chatAnchor==='measured');
  const fit=await page.locator('.vk-social-inline').boundingBox();assert(fit.y+fit.height<=keyboardTop-5);assert.deepEqual(await page.locator('#renderCanvas').boundingBox(),canvas);
  await page.screenshot({path:path.join(artifacts,'chat-keyboard-after-actual-park-measured.png'),timeout:120000});
  // Real park keyboard events may type, but not walk while composing.
  const beforePos=await page.evaluate(()=>__qaFace.world.player.position.asArray());await input.press('w');await page.waitForTimeout(100);assert.deepEqual(await page.evaluate(()=>__qaFace.world.player.position.asArray()),beforePos);
  await page.getByRole('button',{name:'Hide keyboard and keep draft'}).tap();await page.evaluate(()=>{document.querySelector('#qa-soft-keyboard').remove();qaViewport({height:844,width:390});});await page.waitForFunction(()=>__qaFace.worldControlsAvailable());assert.match(await input.inputValue(),/Virtual Kingdom/);assert(Math.abs((await page.locator('.vk-social-inline').boundingBox()).y-initialComposer.y)<2);
 }
 assert.deepEqual(errors,[]);console.log('PASS actual park',before?'baseline hidden behind unreported keyboard':'candidate readable, measured viewport, draft and controls restored');await context.close();
 }
 }finally{await browser.close();server.close();await db.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
