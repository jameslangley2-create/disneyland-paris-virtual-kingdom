// Optional game-entry regression. Requires Playwright; not used in production.
import {chromium} from "playwright";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import {fileURLToPath} from "node:url";
const root=fileURLToPath(new URL("../../",import.meta.url)),mode=process.argv[2]||"opt",prefix="anatomy-game-"+mode;
if(!["opt","mobile","normal","fail"].includes(mode))throw Error("Use opt, mobile, normal or fail");
const localBabylon=process.env.BABYLON_LOCAL_JS;
const mime={".js":"text/javascript",".glb":"model/gltf-binary",".html":"text/html",".webp":"image/webp",".css":"text/css",".json":"application/json"};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,"http://localhost"),p=path.resolve(root,"."+(u.pathname==="/"?"/index.html":u.pathname));
 if(!p.startsWith(root)){res.writeHead(403);res.end();return;}
 try{
  if(mode==="fail"&&u.pathname.endsWith("/head.json")){res.writeHead(404);res.end();return;}
  res.writeHead(200,{"Content-Type":mime[path.extname(p)]||"application/octet-stream"});res.end(fs.readFileSync(p));
 }catch{res.writeHead(404);res.end();}
});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
const url="http://127.0.0.1:"+server.address().port+"/";
let browser;
try{
 browser=await chromium.launch({headless:true,args:JSON.parse(process.env.CHROMIUM_ARGS_JSON||"[]"),...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{})});
 const mobile=mode==='mobile',page=await browser.newPage(mobile?{viewport:{width:412,height:915},isMobile:true,hasTouch:true,deviceScaleFactor:1}:{viewport:{width:960,height:640}});
 const errors=[],requests=[];page.on('pageerror',e=>{errors.push(e.message);console.error('PAGEERROR',e.message)});page.on('console',m=>{if(['error','warning','info','log'].includes(m.type()))console.log('CONSOLE',m.text().slice(0,200))});page.on('request',r=>{if(r.url().includes('/experiments/anatomical-avatar/'))requests.push(r.url())});
 await page.addInitScript(()=>localStorage.setItem('vk-settings-v1',JSON.stringify({shadows:false,resolution:'0.6'})));
 console.log('navigating');if(localBabylon)await page.route('https://cdn.babylonjs.com/babylon.js',route=>route.fulfill({path:localBabylon,contentType:'text/javascript'}));
 await page.goto(url+(mode==='normal'?'':'?avatarLab=1'),{timeout:90000,waitUntil:'domcontentloaded'});
 console.log('loaded title',await page.title());await page.waitForFunction(()=>!!document.getElementById('click-to-play').onclick&&!document.getElementById('click-to-play').disabled,{timeout:90000});await page.locator('#click-to-play').evaluate(e=>e.click(),{timeout:90000});
 console.log('clicked enter');await page.locator('#character-creator').waitFor({state:'visible',timeout:90000});
 const expected=mode==='normal'?'':mode==='fail'?'fallback':'active';
 const actual=await page.evaluate(()=>document.documentElement.dataset.avatarLab||'');
 if(actual!==expected)throw Error('Unexpected experiment status: '+actual+' expected '+expected);
 await page.locator('#create-character').evaluate(e=>e.click());
 await page.locator('#kit-list button').nth(mobile?2:0).evaluate(e=>e.click());
 await page.locator('#create-character').evaluate(e=>e.click());
 const check=async name=>page.evaluate(name=>{
  const scenes=BABYLON.EngineStore.Instances.flatMap(e=>e.scenes);
  const root=scenes.map(s=>s.getTransformNodeByName(name)).find(Boolean);
  if(!root)return {found:false};
  const face=root.getChildMeshes().filter(m=>m.name==='anatomical-face'&&m.isEnabled());
  const old=root.getChildMeshes().filter(m=>m.name==='avatar-head'&&m.isEnabled());
  return {found:true,anatomical:face.length,normal:old.length,position:root.position.asArray(),meshCount:root.getChildMeshes().filter(m=>m.isEnabled()).length};
 },name);
 await page.waitForFunction(()=>BABYLON.EngineStore.Instances.flatMap(e=>e.scenes).some(s=>s.getTransformNodeByName('preview-avatar-root')?.getChildMeshes().length>0),{timeout:90000});const preview=await check('preview-avatar-root'),world=await check('player');
 const gfx=await page.evaluate(()=>{const s=BABYLON.EngineStore.Instances.flatMap(e=>e.scenes).find(s=>s.getTransformNodeByName('preview-avatar-root'));return {shadows:s.shadowsEnabled,scale:s.getEngine().getHardwareScalingLevel(),shadowGenerators:s.lights.filter(l=>!!l.getShadowGenerator()).length}});
 if(gfx.shadows||Math.abs(gfx.scale-1/.6)>.01||gfx.shadowGenerators!==0)throw Error('Preview graphics preferences ignored');console.log('preview',JSON.stringify(preview),'world',JSON.stringify(world));
 const enabled=mode==='opt'||mode==='mobile';
 if(preview.anatomical!==(enabled?1:0)||world.anatomical!==(enabled?1:0)||preview.normal!==(enabled?0:1)||world.normal!==(enabled?0:1))throw Error('Wrong avatar implementation');
 if(process.env.QA_SCREENSHOTS&&!mobile)await page.screenshot({path:prefix+'-creator.png',timeout:90000});
 await page.locator('#creator-name').evaluate(e=>{e.value='Lab Test Guest';e.dispatchEvent(new Event('input',{bubbles:true}));});
 await page.locator('#create-character').evaluate(e=>e.click());
 await page.locator('#character-creator').waitFor({state:'hidden',timeout:90000});
 await page.waitForFunction(()=>document.getElementById('loading').classList.contains('done'),{timeout:90000});
 const before=await check('player'),saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('vk-avatar')));
 if(saved.name!=='Lab Test Guest'||saved.starter!==(mobile?'classic':'park')||'hairModel' in saved||'eyeModel' in saved||'skinMaterial' in saved||'expression' in saved)throw Error('Save data changed');
 const cam=await page.evaluate(()=>{const sc=BABYLON.EngineStore.Instances.flatMap(e=>e.scenes).find(s=>s.getTransformNodeByName('player'));const c=sc.activeCamera;return {position:c.position.asArray(),target:c.target.asArray()}});console.log('entered Esplanade',JSON.stringify({saved,before,cam,requests:requests.length}));if(cam.position[2]<=before.position[2]||cam.position[2]>=142.3)throw Error('Arrival camera not between avatar and welcome board');
 if(process.env.QA_SCREENSHOTS&&!mobile)await page.screenshot({path:prefix+'-world.png',timeout:90000});
 if(mobile){
  // A fast browser may land before a delayed screenshot. Sample rendered
  // positions from before the touch event rather than one transient frame.
  await page.evaluate(()=>{
   window.__qaJumpMax=0;
   const scene=BABYLON.EngineStore.Instances.flatMap(e=>e.scenes).find(s=>s.getTransformNodeByName('player'));
   scene.onAfterRenderObservable.add(()=>{window.__qaJumpMax=Math.max(window.__qaJumpMax,scene.getTransformNodeByName('player').position.y);});
  });
  const jump=page.locator('#jump-button');await jump.evaluate(e=>e.dispatchEvent(new PointerEvent('pointerdown',{pointerId:1,pointerType:'touch',bubbles:true})));await jump.evaluate(e=>e.dispatchEvent(new PointerEvent('pointerup',{pointerId:1,pointerType:'touch',bubbles:true})));
 }else{
  await page.locator('#renderCanvas').evaluate(e=>e.focus());await page.keyboard.down('d');await page.waitForTimeout(1500);await page.keyboard.up('d');await page.keyboard.press('Space');
 }
 await page.waitForTimeout(500);const after=await check('player');console.log('after movement',JSON.stringify(after));if(process.env.QA_SCREENSHOTS&&!mobile)await page.screenshot({path:prefix+'-movement.png',timeout:90000});
 if(mobile){await page.waitForFunction(()=>window.__qaJumpMax>.001,{timeout:20000});console.log('observed touch jump height',await page.evaluate(()=>window.__qaJumpMax));}
 if(!mobile&&Math.hypot(after.position[0]-before.position[0],after.position[2]-before.position[2])<.02)throw Error('Movement not observed');
 if(mode==='normal'){
  await page.locator('#renderCanvas').evaluate(e=>e.focus());await page.keyboard.down('w');
  try{await page.waitForFunction(()=>{const s=BABYLON.EngineStore.Instances.flatMap(e=>e.scenes).find(s=>s.getTransformNodeByName('player'));return s.getTransformNodeByName('player').position.z<119.85},{timeout:90000});await page.waitForTimeout(2000);}
  finally{await page.keyboard.up('w')}
  const p=await check('player'),distance=Math.hypot(p.position[0],p.position[2]-112);console.log('fountain distance',distance);
  if(distance<7.349||distance>7.9)throw Error('Fountain collision failed');
 }
 if(mode==='normal'&&requests.length!==0)throw Error('Normal game loaded experimental assets');
 if(errors.length)throw Error(errors.join(';'));
}catch(e){console.error(e);process.exitCode=1}finally{await browser?.close();server.close()}
