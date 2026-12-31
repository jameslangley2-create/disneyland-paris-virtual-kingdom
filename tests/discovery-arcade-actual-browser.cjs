// Actual guest-lab game entry with real ticket scan/controls, using only
// local assets and a synthetic offline guest. No production account access.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const after=path.resolve(__dirname,'..'),before=process.env.QA_BASELINE_DIR&&path.resolve(process.env.QA_BASELINE_DIR),bundle=process.env.BABYLON_JS,artifact=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(after,'qa-output'));
if(!bundle||!fs.existsSync(bundle))throw Error('Set BABYLON_JS');fs.mkdirSync(artifact,{recursive:true});
const mime={'.js':'text/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.mp3':'audio/mpeg','.wav':'audio/wav','.jpg':'image/jpeg','.bin':'application/octet-stream'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),kind=u.pathname.split('/')[1],root=kind==='before'?before:kind==='after'?after:null;if(!root)return res.writeHead(404).end();let p=path.resolve(root,'.'+u.pathname.slice(kind.length+1));if(u.pathname.endsWith('/'))p=path.join(p,'index.html');if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');let bytes=fs.readFileSync(p);if(p===path.join(root,'game.js')){if(process.env.QA_FAST_SOFTWARE==='1'){let js=bytes.toString('utf8');js=js.replace('prepareHotel();','console.log("Arrival QA module initialized");prepareHotel();').replace('try{world=makeScene();}','console.log("Arrival QA building world");try{world=makeScene();console.log("Arrival QA real world built",world.scene.meshes.length);}');bytes=Buffer.from(js);}bytes=Buffer.concat([bytes,Buffer.from('\nwindow.__arrivalQA={world,state,engine,station,stationPlaza,hotel,releaseAllControls,blocksWalking,worldControlsAvailable,get admissionScan(){return admissionScan;},get covered(){return coveredCamera;}};')]);}res.end(bytes);});
const wait=120000,fast=process.env.QA_FAST_SOFTWARE==='1';
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const modes=[{id:'mobile',viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1'},{id:'desktop',viewport:{width:1100,height:760},deviceScaleFactor:1}];
 const runs=process.env.QA_VARIANT?[process.env.QA_VARIANT]:before?['before','after']:['after'];
 for(const kind of runs)for(const mode of modes){
  if(process.env.QA_MODE&&process.env.QA_MODE!==mode.id)continue;
  const {id,...opts}=mode,context=await browser.newContext(opts),page=await context.newPage(),errors=[];page.setDefaultTimeout(wait);
  await context.addInitScript(fast=>{localStorage.setItem('vk-avatar',JSON.stringify({starter:'park',name:'Synthetic Arrival QA',gender:'male',face:'oval',hairStyle:'classic'}));if(fast)localStorage.setItem('vk-settings-v1',JSON.stringify({resolution:'0.6',shadows:false,motion:true,musicVolume:'0'}));},fast);
  await context.route('**/*',route=>{const u=route.request().url();if(u.startsWith(base+'/'))return route.continue();if(u==='https://cdn.babylonjs.com/babylon.js')return route.fulfill({contentType:'text/javascript',body:fs.readFileSync(bundle)});if(u.includes('@supabase/supabase-js'))return route.fulfill({contentType:'text/javascript',body:'export function createClient(){return {auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async()=>({data:0,error:null})}}'});return route.abort();});
  page.on('pageerror',e=>{errors.push(e.message);console.error('page error',e.message);});page.on('crash',()=>errors.push('page crash'));page.on('console',m=>{if(m.type()==='error'||m.type()==='warning'||/Babylon|scenery|Park initialization|loading/i.test(m.text()))console.log('console',m.type(),m.text().slice(0,600));});page.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url().slice(-160));});page.on('requestfailed',r=>{if(r.url().startsWith(base))console.log('REQ FAIL',r.url().slice(-140),r.failure());});
  const snap=()=>page.evaluate(()=>{const q=__arrivalQA,c=q.world.camera,p=q.world.player.position;return {x:p.x,z:p.z,radius:c.radius,alpha:c.alpha,beta:c.beta,camera:c.position.asArray(),target:c.target.asArray(),coins:q.state.coins,gate:q.state.gateOpened,frame:q.world.scene.getFrameId(),webgl:q.engine.webGLVersion};});
  const waitFrame=async()=>{if(fast){await page.evaluate(()=>window.__arrivalForceRender?.());return;}const f=await page.evaluate(()=>__arrivalQA.world.scene.getFrameId());await page.waitForFunction(n=>__arrivalQA.world.scene.getFrameId()>n+1,f);};
  const screenshot=async(label)=>{const s=await snap();console.log(kind,id,label,s);await page.screenshot({path:path.join(artifact,kind+'-'+id+'-'+label+'.png'),timeout:300000});return s;};
  // Actual keyboard input on desktop and actual virtual joystick pointer
  // handlers on mobile. No character teleports after the initial test start.
  const walk=async(dir,pred,arg,run=false)=>{
   const keys={forward:'w',left:'a',right:'d'};
   if(id==='mobile'){const b=await page.locator('#stick').boundingBox();assert(b);const x=b.x+b.width/2,y=b.y+b.height/2,d=b.width*.27;await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+(dir==='left'?-d:dir==='right'?d:0),y+(dir==='forward'?-d:0));}
   else{await page.locator('#renderCanvas').focus();if(run)await page.keyboard.down('Shift');await page.keyboard.down(keys[dir]);}
   try{await page.waitForFunction(pred,arg,{timeout:300000});}finally{if(id==='mobile')await page.mouse.up();else{await page.keyboard.up(keys[dir]);if(run)await page.keyboard.up('Shift');}}
   await waitFrame();
  };
  try{
   console.log('Opening',kind,id);await page.goto(base+'/'+kind+'/?guestLab=1'+(fast?'&avatarLab=classic':''),{waitUntil:'commit',timeout:300000});await page.waitForFunction(()=>!!window.__arrivalQA,{},{timeout:300000});
   await page.locator('#portal-play').click();await page.waitForFunction(()=>__arrivalQA.worldControlsAvailable(),{},{timeout:300000});
   assert(await page.evaluate(()=>!!__arrivalQA.world.arcades&&__arrivalQA.engine.webGLVersion>0));
   const metadata=await page.evaluate(()=>__arrivalQA.world.scene.getTransformNodeByName('discovery-arcade').metadata.discoveryMarquees);
   assert.equal(metadata.length,2);assert(metadata[0].bulbs>80);
   // Start just outside the real arcade approaches; movement is controlled
   // by the actual joystick input. No users, account changes or external calls.
   const position=async(north)=>{await page.evaluate(({north,fast})=>{const q=__arrivalQA,c=q.world.camera;q.releaseAllControls();q.state.gateOpened=true;const z=north?17.2:-54.2;q.world.player.position.set(-27.5,0,z);c.target.set(-27.5,1.8,z);c.alpha=north?Math.PI/2:-Math.PI/2;c.beta=1.42;c.radius=5.5;c.inertialAlphaOffset=c.inertialBetaOffset=c.inertialRadiusOffset=0;if(fast&&!window.__arrivalForceRender){const original=q.world.scene.render.bind(q.world.scene);window.__arrivalForceRender=()=>original();q.world.scene.render=()=>c.getViewMatrix(true);}}, {north,fast});};
   for(const north of [true,false]){await position(north);await waitFrame();const face=north?'town':'plaza';const before=await screenshot(face+'-approach');assert(before.gate);
    assert(await page.evaluate(()=>!__arrivalQA.blocksWalking(-27.5,12)&&!__arrivalQA.blocksWalking(-27.5,-49)));
    await walk('forward',n=>n?__arrivalQA.world.player.position.z<10.8:__arrivalQA.world.player.position.z>-47.8,north,true);await waitFrame();const after=await screenshot(face+'-inside');assert(north?after.z<10.8:after.z>-47.8);
    assert.equal(after.coins,before.coins);assert(Math.abs(after.x+27.5)<.45);console.log('PASS actual Discovery Arcade walk from '+face,after);
   }
   assert.deepEqual(errors,[]);
  }catch(e){console.error(kind,id,e);throw e;}finally{await context.close();}
 }
 console.log('PASS actual game Discovery Arcade both approaches using actual input');
}finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
