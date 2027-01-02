// Run against the actual private game renderer, with only clock freeze/inspect
// hooks injected by a loopback HTTP fixture. No live account/network calls.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(process.env.QA_ROOT||path.join(__dirname,'..'));
const folder=process.env.QA_SAFARI_FOLDER||'jungle-cruise-skipper';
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
 const viewport={width:390,height:844};
 const context=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1});
 await context.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(120000);
 await page.goto(url,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ready&&window.__inputQA);
 await page.locator('[data-act=start]').click();await page.waitForFunction(()=>__inputQA.state.mode==='play');
 // Wait for actual GPU shaders and assets to compile, then warm several real frames.
 await page.evaluate(async()=>{await __inputQA.world.scene.whenReadyAsync();for(let i=0;i<4;i++)__inputQA.render();});
 const before=await page.evaluate(()=>__inputQA.driveToRock());assert(before);console.log('genuine rock approach',before);
 await page.evaluate(()=>{__inputQA.render();__inputQA.render();});await page.screenshot({path:path.join(artifacts,'rock-before.png')});
 const impact=await page.evaluate(()=>{let i=0;while(!__inputQA.state.stun&&i++<20)__inputQA.advance();return __inputQA.impact();});console.log('genuine rock impact',impact);assert.equal(impact.stun,14);assert.equal(impact.speed,0);assert(impact.fuel<=before.fuel-10);
 assert.match(await page.locator('[data-hud=impact]').textContent(),/Rock! Boat stopped/);
 await page.evaluate(()=>__inputQA.render());await page.screenshot({path:path.join(artifacts,'rock-impact.png')});
 const box=await page.locator('.boat-joystick').boundingBox(),cx=Math.round(box.x+box.width/2),cy=Math.round(box.y+box.height/2);
 const cdp=await context.newCDPSession(page),fire=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
 const p1={x:cx,y:cy,id:7};await fire('touchStart',[p1]);await fire('touchMove',[{...p1,x:cx-26,y:cy}]);
 const freeze=await page.evaluate(()=>{const snapshots=[];for(let i=0;i<14;i++){__inputQA.advance();snapshots.push(__inputQA.impact());}return snapshots;});
 assert(freeze.every(f=>f.u===impact.u&&f.lat===impact.lat&&f.fuel===impact.fuel&&f.serial===impact.serial&&f.speed===0));assert.equal(freeze.at(-1).stun,0);
 assert(freeze.some(f=>Math.abs(f.rotation-impact.rotation)>.001));console.log('14 frozen ticks, no repeated collision/fuel loss; actual boat roll samples',freeze.map(f=>Number(f.rotation.toFixed(4))));
 const moving=await page.evaluate(()=>{__inputQA.advance(9);__inputQA.render();return __inputQA.impact();});assert(moving.u>impact.u&&moving.lat!==impact.lat&&moving.serial===impact.serial);await fire('touchEnd',[]);
 await page.screenshot({path:path.join(artifacts,'rock-after.png')});console.log('steered off after freeze',moving);
 // No fake score: use ordinary route continuation and actual visible wildlife,
 // then aim/release the real camera with second touch while joystick held.
 let c=null;
 for(let k=0;k<8&&!c;k++){c=await page.evaluate(()=>{__inputQA.advance(8);__inputQA.render();return __inputQA.photoCandidate();});}
 if(c){
  console.log('actual visible animal candidate',c);const before=await page.evaluate(()=>__inputQA.info());
  await fire('touchStart',[p1]);await fire('touchMove',[{...p1,x:cx+15,y:cy}]);const held={...p1,x:cx+15,y:cy};
  await fire('touchStart',[held,{id:8,x:Math.round(c.x),y:Math.round(c.y)}]);await page.evaluate(()=>__inputQA.render());
  assert.equal((await page.evaluate(()=>__inputQA.info())).aim,true);
  await page.screenshot({path:path.join(artifacts,'actual-two-touch-wildlife.png')});await fire('touchEnd',[]);
  const a=await page.evaluate(()=>({info:__inputQA.info(),score:__inputQA.state.score,photo:__inputQA.state.events.filter(e=>e.kind==="photo").at(-1)}));
  assert.equal(a.info.photos,before.photos+1);assert.equal(a.info.film,before.film-1);console.log('actual camera result',a);
  await page.evaluate(()=>__inputQA.render());await page.screenshot({path:path.join(artifacts,'actual-photo-result.png')});
 }else console.log('No centered eligible animal in this short route sample; no score fabricated.');
 assert.deepEqual(errors,[]);console.log('MOBILE REAL ROCK PASS');
 await page.evaluate(()=>window.run.dispose());await context.close();

 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
