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
  flashImpact(){showImpact("Boat stopped · fuel lost",3000);},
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
  for(const mobile of [true,false]){
   if(process.env.QA_MODE&&process.env.QA_MODE!==(mobile?'mobile':'desktop'))continue;
   const mode=mobile?'mobile':'desktop',viewport=mobile?{width:390,height:844}:{width:1280,height:720};
   const context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
   await context.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
   const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(120000);
   await page.goto(url,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ready&&window.__inputQA);
   assert.match(await page.locator('.skipper-menu').textContent(),/Keep circling the river until your fuel runs out/);
   await page.locator('[data-act=howto]').click();assert.match(await page.locator('.help-panel').textContent(),/other finger.*no round or timer limit/s);
   await page.locator('[data-act=close-help]').click();await page.locator('[data-act=start]').click();
   await page.waitForFunction(()=>__inputQA.state.mode==='play');await page.evaluate(()=>{__inputQA.advance(2);if(window.safariDebug){safariDebug.jump(.065);__inputQA.advance(27);__inputQA.render();}});
   const info=()=>page.evaluate(()=>__inputQA.info());
   const step=()=>page.evaluate(()=>__inputQA.advance());
   const box=await page.locator('.boat-joystick').boundingBox(),cx=Math.round(box.x+box.width/2),cy=Math.round(box.y+box.height/2);
   assert(box.x>=0&&box.y>viewport.height-170&&box.y+box.height<viewport.height);
   assert.equal(await page.locator('[data-hud=round]').textContent(),'1');assert.match(await page.locator('.safari-hud').textContent(),/CIRCUIT.*FUEL.*FILM.*SCORE/s);
   assert.equal(await page.locator('.skipper-controls button').count(),0);
   const hit=await page.evaluate(({w,h})=>document.elementFromPoint(w*.5,h*.72).id,{w:viewport.width,h:viewport.height});assert.equal(hit,canvasId);
   const initial=await info();
   if(mobile){
    const cdp=await context.newCDPSession(page);
    const fire=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
    const p1={x:cx,y:cy,id:7},p2={x:250,y:320,id:8};
    await fire('touchStart',[p1]);await fire('touchMove',[{...p1,x:cx+27,y:cy-27}]);await step();
    assert.deepEqual((await info()).control,{steer:1,pace:1});
    const moved={...p1,x:cx+27,y:cy-27};
    await fire('touchStart',[moved,p2]);await fire('touchMove',[moved,{...p2,x:305,y:360}]);await step();
    const both=await info();assert.deepEqual(both.control,{steer:1,pace:1});assert.equal(both.aim,true);assert(both.x>290&&both.y>350);assert.equal(both.film,initial.film);
    console.log(mode,'two real concurrent touch pointers: independent steer + accelerate + camera aiming',both);
    await page.screenshot({path:path.join(artifacts,mode+'-simultaneous-aim.png')});
    await fire('touchEnd',[]);await step();const released=await info();assert.deepEqual(released.stick,{steer:0,pace:0});assert.equal(released.aim,false);assert.equal(released.film,initial.film-1);assert.equal(released.photos,1);
    await fire('touchStart',[p1]);await fire('touchMove',[{...p1,x:cx-25,y:cy+25}]);await step();assert.deepEqual((await info()).control,{steer:-1,pace:-1});
    await fire('touchStart',[{...p1,x:cx-25,y:cy+25},p2]);await fire('touchCancel',[]);await step();assert.deepEqual((await info()).control,{steer:0,pace:0});assert.equal((await info()).photos,1);assert.equal((await info()).aim,false);
    // Release due to lost capture must reject stale movement from the first pointer.
    await fire('touchStart',[p1]);await fire('touchMove',[moved]);await step();
    await page.evaluate(()=>{const stick=document.querySelector('.boat-joystick');for(let id=1;id<64;id++)if(stick.hasPointerCapture(id))stick.releasePointerCapture(id);});
    await fire('touchMove',[{...p1,x:cx+29,y:cy+24}]);await step();assert.deepEqual((await info()).stick,{steer:0,pace:0});
    await fire('touchCancel',[]);assert.equal((await info()).photos,1);
    // A pause while both touches are captured cancels both, without firing.
    await fire('touchStart',[p1]);await fire('touchMove',[moved]);await fire('touchStart',[moved,p2]);
    await page.locator('[data-act=pause]').evaluate(e=>e.click());assert.equal((await info()).paused,true);assert.equal((await info()).aim,false);assert.deepEqual((await info()).stick,{steer:0,pace:0});
    await fire('touchEnd',[]);await page.locator('[data-act=resume]').click();await step();assert.equal((await info()).photos,1);assert.deepEqual((await info()).control,{steer:0,pace:0});
   }else{
    await page.keyboard.down('ArrowRight');await page.keyboard.down('ArrowUp');await step();assert.deepEqual((await info()).control,{steer:1,pace:1});
    await page.keyboard.up('ArrowRight');await page.keyboard.up('ArrowUp');await step();assert.deepEqual((await info()).control,{steer:0,pace:0});
    await page.mouse.click(viewport.width*.55,viewport.height*.45);assert.equal((await info()).photos,1);
    await page.keyboard.down('KeyA');await page.keyboard.down('KeyS');await step();assert.deepEqual((await info()).control,{steer:-1,pace:-1});
    await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await step();assert.deepEqual((await info()).control,{steer:0,pace:0});
    await page.keyboard.up('KeyA');await page.keyboard.up('KeyS');
   }
   if(v4){
    // Drive deliberately into the bank with actual joystick/keyboard. A
    // normal sailingTick must subtract ten fuel and stop the boat, not a mock notice.
    const hit=await page.evaluate(()=>({fuel:__inputQA.state.fuel,serial:__inputQA.state.impactSerial}));
    await page.keyboard.down('ArrowRight');await page.evaluate(()=>{let s=__inputQA.state,old=s.impactSerial;for(let i=0;i<80&&s.impactSerial===old;i++)__inputQA.advance();});
    await page.keyboard.up('ArrowRight');
    const after=await page.evaluate(()=>({fuel:__inputQA.state.fuel,stun:__inputQA.state.stun,speed:__inputQA.state.speed,serial:__inputQA.state.impactSerial,u:__inputQA.state.u,lat:__inputQA.state.lat}));
    console.log(mode,'genuine sailing impact',hit,after);
    assert.equal(after.serial,hit.serial+1);assert.equal(after.stun,14);assert.equal(after.speed,0);assert(after.fuel<=hit.fuel-10);
   }else await page.evaluate(()=>{__inputQA.render();__inputQA.flashImpact();});
   assert.equal(await page.locator('[data-hud=impact]').isVisible(),true);assert.match(await page.locator('[data-hud=impact]').textContent(),/Boat stopped/i);
   await page.evaluate(()=>__inputQA.render());await page.screenshot({path:path.join(artifacts,mode+'-impact.png')});
   await page.locator('[data-act=pause]').click();await page.locator('.pause-panel [data-act=menu]').click();assert.equal(await page.locator('.boat-joystick').isVisible(),false);assert.equal(await page.locator('[data-hud=impact]').isVisible(),false);
   await page.locator('[data-act=start]').click();await step();assert.deepEqual((await info()).control,{steer:0,pace:0});
   assert.deepEqual(errors,[]);console.log(mode,'PASS control release/cancel/reset, HUD, impact notice, keyboard/mouse or simultaneous native touch');
   await page.evaluate(()=>window.run.dispose());await context.close();
  }
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
