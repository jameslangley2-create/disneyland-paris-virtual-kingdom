/* Local-only browser QA: actual title form, simulated isolated auth and read-only
   profile responses. No requests go to the production service. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),artifact=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-output')),bundle=process.env.BABYLON_JS;
if(!bundle||!fs.existsSync(bundle))throw Error('Set BABYLON_JS');fs.mkdirSync(artifact,{recursive:true});
const MIME={'.js':'text/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.mp3':'audio/mpeg'};
const profile={avatar:{name:'Synthetic Entry QA',starter:'park',gender:'male',face:'oval',hairStyle:'classic'},coins:765,pins:[],displayedPins:[],favoritePins:[],ownedItems:[],discoveries:[],meetGreetings:[],version:1,activePin:null};
const SDK=`const sleep=ms=>new Promise(r=>setTimeout(r,ms));let session=null,profileReads=0;const result=data=>({data,error:null});export function createClient(){return {auth:{getSession:async()=>result({session}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),signInWithPassword:async({password})=>{await sleep(2400);if(password==='wrong')return {data:null,error:{code:'invalid_credentials'}};session={user:{id:'b8c20000-0000-4000-8000-000000000009',email:'qa@example.test'},access_token:'local-qa'};return result({session});}},rpc:async(name,args)=>{if(name==='vk_get_profile'){await sleep(1700);if(++profileReads===1)return {data:null,error:{code:'temporary_failure'}};return result(${JSON.stringify(profile)});}if(name==='vk_social_sync'||name==='vk_social_room_sync')return result({self:{id:session?.user?.id,nickname:'Synthetic Entry QA'},peers:[],messages:[],friends:[],directory:[],profileVersion:1});return result([]);}}}`;
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root)||!fs.existsSync(p))return res.writeHead(404).end();res.setHeader('Content-Type',MIME[path.extname(p)]||'application/octet-stream');if(p===path.join(root,'game.js'))return res.end(fs.readFileSync(p,'utf8')+'\nwindow.__entryQA={world,state,engine,blocksWalking,get entered(){return worldEntered},get onlineProfile(){return onlineProfile},get sceneRecoveryError(){return sceneRecoveryError}};');res.end(fs.readFileSync(p));});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;let browser;
try{browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const [id,options] of Object.entries({mobile:{viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1'},desktop:{viewport:{width:1280,height:800},deviceScaleFactor:1}})){
 if(process.env.QA_MODE&&id!==process.env.QA_MODE)continue;
 const ctx=await browser.newContext(options),errors=[],requests=[];
 await ctx.route('**/*',r=>{const u=r.request().url();requests.push(u);if(u.startsWith(base))return r.continue();if(u==='https://cdn.babylonjs.com/babylon.js')return r.fulfill({body:fs.readFileSync(bundle),contentType:'text/javascript'});if(u.includes('@supabase/supabase-js'))return r.fulfill({body:SDK,contentType:'text/javascript'});if(u.includes('/rest/v1/rpc/vk_active_player_count'))return r.fulfill({body:'0',contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'apikey,content-type,authorization'}});if(u.startsWith('https://fonts.googleapis.com/'))return r.fulfill({body:'',contentType:'text/css'});return r.abort();});
 await ctx.addInitScript(()=>{window.__loadingStages=[];const start=()=>{const el=document.getElementById('loading');if(!el)return false;new MutationObserver(()=>{const stage=el.dataset.phase;if(!window.__loadingStages.some(x=>x.phase===stage&&x.detail===el.querySelector('small').textContent)){const item={phase:stage,detail:el.querySelector('small').textContent,value:el.querySelector('progress').value};window.__loadingStages.push(item);console.log('[vk-entry-qa]',JSON.stringify(item));}}).observe(el,{subtree:true,attributes:true,childList:true,characterData:true});return true;};if(!start())document.addEventListener('DOMContentLoaded',start);});
 const page=await ctx.newPage();page.setDefaultTimeout(180000);page.on('pageerror',e=>errors.push(e.message));page.on('crash',()=>errors.push('page crash'));page.on('console',m=>{if(m.type()==='warning'||m.type()==='error'||m.text().includes('[vk-entry-qa]'))console.log(id,m.type(),m.text().slice(0,180));});
 const shot=async name=>page.screenshot({path:path.join(artifact,id+'-'+name+'.png'),timeout:180000});
 try{
  console.log(id,'opening local title');await page.goto(base+'/',{waitUntil:'commit',timeout:90000});
  const boot=await page.waitForFunction(()=>window.__entryQA?'world':document.getElementById('splash-note')?.textContent.includes('3D park')?'fallback':false,{},{timeout:90000});
  assert.equal(await boot.jsonValue(),'world',await page.locator('#splash-note').textContent());
  console.log(id,'world module ready');await page.waitForFunction(()=>window.__entryQA&&document.getElementById('loading').classList.contains('done')&&!document.getElementById('portal-sign-in').disabled,{},{timeout:180000});
  assert.equal(await page.evaluate(()=>!!__entryQA.sceneRecoveryError),false);
  console.log(id,'portal auth ready');for(const pw of ['wrong','correct']){
   await page.locator('#portal-email').fill('qa@example.test');await page.locator('#portal-password').fill(pw);await page.locator('#portal-sign-in').click();
   await page.waitForFunction(()=>window.__loadingStages.some(s=>s.phase==='auth'),{},{timeout:12000});
   if(pw==='correct'){await page.waitForFunction(()=>getComputedStyle(document.getElementById('loading')).opacity==='1');await shot('sign-in-loading');}
   if(pw==='wrong'){await page.waitForFunction(()=>document.getElementById('loading').classList.contains('done')&&!document.getElementById('portal-sign-in').disabled);assert.match(await page.locator('#portal-auth-message').textContent(),/sign|password|email/i);}
  }
  console.log(id,'checking profile retry');await page.waitForFunction(()=>document.getElementById('loading').dataset.phase==='idle'&&document.getElementById('click-to-play').textContent==='Retry Profile');
  assert.equal(await page.evaluate(()=>__entryQA.onlineProfile),null);
  await page.locator('#click-to-play').click();
  await page.waitForFunction(()=>window.__entryQA.onlineProfile?.coins===765&&document.getElementById('loading').classList.contains('done')&&!document.getElementById('click-to-play').disabled);
  console.log(id,'profile retry restored, entering');await page.locator('#portal-play').click();await page.waitForFunction(()=>__entryQA.entered&&document.getElementById('loading').classList.contains('done'),{},{timeout:180000});
  await page.evaluate(()=>{const {world}=__entryQA;world.camera.inertialAlphaOffset=0;world.camera.inertialBetaOffset=0;});
  assert.equal(await page.evaluate(()=>__entryQA.state.avatar.name),'Synthetic Entry QA');
  const info=await page.evaluate(()=>{const {world,state,blocksWalking}=__entryQA;return {coins:state.coins,position:world.player.position.asArray(),closed:!world.village,wall:!!world.scene.getTransformNodeByName('disney-village-closed-entrance'),old:world.scene.transformNodes.filter(m=>/disney-village-(architecture|route)|rock-cafe|resort-village-landmark/.test(m.name)).map(m=>m.name),gate:!!world.admission,hotel:!!world.hasHotel,blocked:blocksWalking(40,122),approach:blocksWalking(37.5,122),stages:window.__loadingStages};});
  assert(info.closed&&info.wall&&info.gate&&info.hotel&&info.blocked&&!info.approach);assert.equal(info.coins,765);assert.deepEqual(info.old,[]);assert(info.position[0]===0&&info.position[2]===123);
  assert(info.stages.some(x=>x.phase==='auth'));assert(info.stages.some(x=>x.phase==='profile'));assert(info.stages.some(x=>x.phase==='entry'));assert(info.stages.filter(x=>x.phase==='boot').length>=3);
  await shot('esplanade-entry');
  // Position the test camera on the approach, then exercise the real movement boundary.
  const wallFrame=await page.evaluate(()=>{const {world}=__entryQA,c=world.camera;const prior=world.scene.getFrameId();world.player.position.set(33.5,0,122);c.target.set(36,1.5,122);c.alpha=Math.PI-.12;c.beta=1.35;c.radius=11;c.inertialAlphaOffset=c.inertialBetaOffset=c.inertialRadiusOffset=0;return prior;});
  await page.waitForFunction(n=>__entryQA.world.scene.getFrameId()>n+3,wallFrame,{timeout:90000});
  await shot('disney-village-closure');
  assert(!requests.some(u=>/\/models\/rock-cafe\/|\/models\/disney-village\/(route|village)\.js|landmarks\.glb/.test(u)),'closed Village asset downloaded');
  // Actual keyboard/virtual joystick input cannot cross the boundary, and
  // the same path remains available for returning to the Esplanade.
  await page.evaluate(()=>{const {world}=__entryQA;world.player.position.set(37,0,122);world.camera.alpha=Math.PI;world.camera.inertialAlphaOffset=0;});
  const drive=async(forward,predicate)=>{
   if(id==='mobile'){
    const b=await page.locator('#stick').boundingBox();assert(b);const x=b.x+b.width/2,y=b.y+b.height/2;
    await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x,y+(forward?-1:1)*b.width*.4);
   }else{await page.locator('#renderCanvas').focus();await page.keyboard.down(forward?'w':'s');}
   try{await page.waitForFunction(predicate,{},{timeout:90000});if(forward){const f=await page.evaluate(()=>__entryQA.world.scene.getFrameId());await page.waitForFunction(n=>__entryQA.world.scene.getFrameId()>n+12,f,{timeout:90000});}}
   finally{if(id==='mobile')await page.mouse.up();else await page.keyboard.up(forward?'w':'s');}
  };
  await drive(true,()=>__entryQA.world.player.position.x>39.05);
  const near=await page.evaluate(()=>__entryQA.world.player.position.x);assert(near<=39.45);
  await drive(false,()=>__entryQA.world.player.position.x<37.6);
  assert.deepEqual(errors,[]);
  console.log('PASS',id,JSON.stringify(info));fs.writeFileSync(path.join(artifact,id+'-report.json'),JSON.stringify(info,null,2));
 }catch(error){console.error(id,'diagnostic',await page.evaluate(()=>({note:document.getElementById('splash-note')?.textContent,stage:document.getElementById('loading')?.dataset.phase,accountState:document.getElementById('account-state')?.textContent,stages:window.__loadingStages,hasWorld:!!window.__entryQA})).catch(()=>null));await shot('diagnostic').catch(()=>{});throw error;}finally{await ctx.close();}
}
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1});
