// Run against the actual private game renderer, with only clock freeze/inspect
// hooks injected by a loopback HTTP fixture. No live account/network calls.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(process.env.QA_ROOT||path.join(__dirname,'..'));
const folder=process.env.QA_SAFARI_FOLDER||'jungle-cruise-skipper-v4';
const enhanced=fs.existsSync(path.join(root,'models',folder,'safari-album.js'));
const dir=path.join(root,'models',folder);
const v4=folder.endsWith('-v4'),hostId=v4?'skipper-v4-root':'skipper-root',canvasId=v4?'skipper-v4-canvas':'skipper-canvas';
const artifacts=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-v4-input'));
const B=process.env.BABYLON_JS,L=process.env.BABYLON_LOADERS;assert(fs.existsSync(B)&&fs.existsSync(L));fs.mkdirSync(artifacts,{recursive:true});
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2'};
const hook=`
 rendering=false;simulating=false;
 window.__inputQA={
  state,joystick,pointer,keys,
  advance(n=1){for(let i=0;i<n;i++)simulate(.05);},
  render(){world.followCamera.snap=true;draw();},
  world,
  driveToRock(){
   const s=state;
   for(let i=0;i<1000&&!s.stun;i++){
    const f=pathFrame(s.u),x=f.x+f.nx*s.lat,z=f.z+f.nz*s.lat;
    const near=world.getHazards().filter(r=>!r.hit).map(r=>({d:Math.hypot(x-r.x,z-r.z)-r.r-.72,id:r.id})).sort((a,b)=>a.d-b.d)[0];
    if(near&&near.d<.30)return {near,u:s.u,tick:s.tick,fuel:s.fuel};
    simulate(.05);
   }
   return null;
  },
  photoCandidate(){
   const r=canvas.getBoundingClientRect();
   for(const a of visibleActors()){
    const b=projectAnimalBounds(world,canvas,a);if(!b)continue;
    const x=(b.left+b.right)/2,y=(b.top+b.bottom)/2;
    if(x<r.left||x>=r.right||y<r.top||y>=r.bottom||document.elementFromPoint(x,y)!==canvas)continue;
    const h=aimTarget(cameraFrame(x,y),true);
    if(h?.actor===a&&h.quality>.2)return {id:a.spawn.id,x,y,quality:h.quality,name:ANIMALS[a.spawn.species].name};
   }
   return null;
  },
  impact(){return {fuel:state.fuel,u:state.u,lat:state.lat,stun:state.stun,speed:state.speed,serial:state.impactSerial,tick:state.tick,rotation:world.boat.root.rotation.z,position:world.boat.root.position.asArray()};},
  info(){return {mode:state.mode,paused:state.paused,film:state.film,control:state.lastControl,stick:joystick.read(),aim:pointer.down,x:pointer.x,y:pointer.y,photos:state.events.filter(x=>x.kind==="photo").length};}
 };`;
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname;
 if(name==='/'){res.setHeader('Content-Type','text/html');return res.end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>html,body{height:100%;margin:0}#${hostId}{position:relative}</style><link rel="stylesheet" href="/models/${folder}/game.css"><script src="/qa-babylon.js"></script><script src="/qa-loaders.js"></script><div id="${hostId}"></div><script type="module">import {startSkipperDemo} from "/models/${folder}/game.js";window.run=await startSkipperDemo(document.querySelector('#${hostId}'));window.ready=true;</script>`);}
 if(name==='/qa-babylon.js'||name==='/qa-loaders.js'){res.setHeader('Content-Type','text/javascript');return res.end(fs.readFileSync(name==='/qa-babylon.js'?B:L));}
 const p=path.resolve(root,'.'+decodeURIComponent(name));if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404).end();return;}
 res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');let bytes=fs.readFileSync(p);
 if(p===path.join(dir,'game.js')){const code=bytes.toString();assert(code.includes(' return {state,world,dispose};'));bytes=Buffer.from(code.replace(' return {state,world,dispose};',hook+'\n return {state,world,dispose};'));}
 res.end(bytes);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
 const mobile=(process.env.QA_MODE||'mobile')==='mobile',viewport=mobile?{width:390,height:844}:{width:1280,height:720};
 const context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
 await context.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(120000);
 await page.goto(url,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ready&&window.__inputQA);
 await page.locator('[data-act=start]').click();await page.waitForFunction(()=>__inputQA.state.mode==='play');
 // Wait for actual GPU shaders and assets to compile, then warm several real frames.
 await page.evaluate(async()=>{await __inputQA.world.scene.whenReadyAsync();for(let i=0;i<4;i++)__inputQA.render();});
 const before=await page.evaluate(()=>__inputQA.driveToRock());assert(before);console.log('genuine rock approach',before);

 const impact=await page.evaluate(()=>{let i=0;while(!__inputQA.state.stun&&i++<20)__inputQA.advance();return __inputQA.impact();});console.log('genuine rock impact',impact);assert.equal(impact.stun,14);assert.equal(impact.speed,0);assert(impact.fuel<=before.fuel-10);
 assert.match(await page.locator('[data-hud=impact]').textContent(),/Rock! Boat stopped/);

 const box=await page.locator('.boat-joystick').boundingBox(),cx=Math.round(box.x+box.width/2),cy=Math.round(box.y+box.height/2);
 const cdp=mobile?await context.newCDPSession(page):null,fire=async(type,points)=>{if(mobile)return cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});if(type==='touchStart'){await page.mouse.move(points[0].x,points[0].y);await page.mouse.down();}else if(type==='touchMove')await page.mouse.move(points[0].x,points[0].y);else await page.mouse.up();};
 const p1={x:cx,y:cy,id:7};await fire('touchStart',[p1]);await fire('touchMove',[{...p1,x:cx-26,y:cy}]);
 const freeze=await page.evaluate(()=>{const snapshots=[];for(let i=0;i<14;i++){__inputQA.advance();snapshots.push(__inputQA.impact());}return snapshots;});
 assert(freeze.every(f=>f.u===impact.u&&f.lat===impact.lat&&f.fuel===impact.fuel&&f.serial===impact.serial&&f.speed===0));assert.equal(freeze.at(-1).stun,0);
 assert(freeze.some(f=>Math.abs(f.rotation-impact.rotation)>.001));console.log('14 frozen ticks, no repeated collision/fuel loss; actual boat roll samples',freeze.map(f=>Number(f.rotation.toFixed(4))));
 const moving=await page.evaluate(()=>{__inputQA.advance(9);__inputQA.render();return __inputQA.impact();});assert(moving.u>impact.u&&moving.lat!==impact.lat&&moving.serial===impact.serial);await fire('touchEnd',[]);
 console.log('steered off after freeze',moving);

 // Use ordinary progression through first two real wildlife opportunities.
 // Native screenshot after actual pointer capture: no synthetic records.
 async function candidate(attempts=12){
  let c=null;
  for(let k=0;k<attempts&&!c;k++)c=await page.evaluate(()=>{__inputQA.advance(8);__inputQA.render();return __inputQA.photoCandidate();});
  return c;
 }
 async function actualShot(c,first=false){
  assert(c,"No physically framed animal available");const before=await page.evaluate(()=>__inputQA.info());
  if(mobile){
   const aim={id:8,x:Math.round(c.x),y:Math.round(c.y)};
   await fire("touchStart",[p1]);await fire("touchMove",[{...p1,x:cx+17,y:cy}]);const held={...p1,x:cx+17,y:cy};
   await fire("touchStart",[held,aim]);await page.evaluate(()=>__inputQA.render());
   if(first)await page.screenshot({path:path.join(artifacts,"aim.png")});
   await fire("touchEnd",[]);
  }else{
   await page.mouse.move(c.x,c.y);await page.evaluate(()=>__inputQA.render());
   if(first)await page.screenshot({path:path.join(artifacts,"aim.png")});
   await page.mouse.click(c.x,c.y);
  }
  const a=await page.evaluate(()=>({info:__inputQA.info(),score:__inputQA.state.score,photo:__inputQA.state.events.filter(e=>e.kind==="photo").at(-1),record:__inputQA.state.album.at(-1)}));
  assert.equal(a.info.photos,before.photos+1);assert.equal(a.info.film,before.film-1);assert(a.record&&a.record.points>0);assert(a.record.thumb?.startsWith("data:image/jpeg;base64,"));
  console.log("Actual shutter",a.record.name,a.record.rating,a.record.points,"from real captured pixels");
  if(first)await page.screenshot({path:path.join(artifacts,"photo-result.png")});
  return a.record;
 }
 const photos=[];photos.push(await actualShot(await candidate(12),true));
 // Short deterministic practice-only waypoint: this changes route position,
 // never score, film, animal pose or the physical shutter. Identical before/after.
 await page.evaluate(()=>{safariDebug.jump(.218);__inputQA.advance(30);__inputQA.render();});
 const second=await candidate(12);if(second)photos.push(await actualShot(second));
 if(photos.length<2){
   await page.evaluate(()=>{safariDebug.jump(.40);__inputQA.advance(30);__inputQA.render();});
   const third=await candidate(12);if(third)photos.push(await actualShot(third));
 }
 assert(photos.length>=2&&new Set(photos.map(p=>p.species)).size>=2);
 // Fuel terminates ordinary continuous route: hold accelerator with actual
 // keyboard, advance deterministic fixed steps while avoiding fake end().
 await page.keyboard.down("ArrowUp");
 const finish=await page.evaluate(()=>{for(let i=0;i<5000&&__inputQA.state.mode==="play";i++)__inputQA.advance();return {mode:__inputQA.state.mode,fuel:__inputQA.state.fuel,score:__inputQA.state.score,tick:__inputQA.state.tick};});
 await page.keyboard.up("ArrowUp");assert.equal(finish.mode,"end");assert.equal(finish.fuel,0);assert.equal(finish.score,photos.reduce((n,p)=>n+p.points,0));console.log("Fuel-ended real expedition",finish);
 if(enhanced){
  const journal=page.locator(".field-journal"),data=await page.evaluate(()=>({best:[...__inputQA.state.best.values()].sort((a,b)=>b.points-a.points),image:document.querySelector(".field-photo img")?.src,count:document.querySelector(".field-page-number")?.textContent}));
  assert.equal(data.image,data.best[0].thumb);assert.equal(data.count,"1 of "+photos.length);
  assert(await journal.locator(".field-photo img").evaluate(img=>img.decode().then(()=>img.naturalWidth>0)));await page.screenshot({path:path.join(artifacts,"album.png")});
  await journal.locator(".field-next").click();assert.equal(await journal.locator(".field-page-number").textContent(),"2 of "+photos.length);assert.equal(await journal.locator(".field-photo img").getAttribute("src"),data.best[1].thumb);
  await page.screenshot({path:path.join(artifacts,"album-next.png")});
  await journal.getByRole("button",{name:"Contact sheet",exact:true}).click();assert.equal(await journal.locator(".field-contact-card").count(),photos.length);
  await page.screenshot({path:path.join(artifacts,"contact-sheet.png")});
  await journal.locator(".field-contact-card").first().click();assert.equal(await journal.locator(".field-page-number").textContent(),"1 of "+photos.length);
  await page.locator(".end-panel [data-act=menu]").click();assert.equal(await journal.locator("img").count(),0);assert.equal(await page.evaluate(()=>__inputQA.state.album.length),0);
 }else{
  assert.equal(await page.locator("[data-end=album] figure").count(),photos.length);
  await page.screenshot({path:path.join(artifacts,"album.png")});
 }
 console.log("ALBUM PASS",enhanced?"enhanced":"baseline",photos.map(p=>({name:p.name,rating:p.rating,points:p.points})));
 assert.deepEqual(errors,[]);console.log('ACTUAL BROWSER PHOTO/ALBUM PASS');
 await page.evaluate(()=>window.run.dispose());await context.close();

 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
