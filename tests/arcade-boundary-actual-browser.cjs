// Matched before/after actual mobile WebGL game and virtual multi-touch.
// Local preview only: no production service or synthetic account.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const after=path.resolve(__dirname,'..'),before=process.env.QA_BASELINE_DIR&&path.resolve(process.env.QA_BASELINE_DIR),bundle=process.env.BABYLON_JS,artifact=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(after,'qa-output'));
if(!bundle||!fs.existsSync(bundle))throw Error('Set BABYLON_JS');fs.mkdirSync(artifact,{recursive:true});
const mime={'.js':'text/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.mp3':'audio/mpeg','.wav':'audio/wav'};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost'),kind=u.pathname.split('/')[1],root=kind==='before'?before:kind==='after'?after:null;if(!root)return res.writeHead(404).end();
 let p=path.resolve(root,'.'+u.pathname.slice(kind.length+1));if(u.pathname.endsWith('/'))p=path.join(p,'index.html');
 if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile())return res.writeHead(404).end();
 res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');
 if(p===path.join(root,'game.js'))return res.end(fs.readFileSync(p,'utf8')+'\nwindow.__arcadeQA={world,state,engine,releaseAllControls,worldControlsAvailable,blocksWalking};');
 res.end(fs.readFileSync(p));
});
const names={'-1':'discovery','1':'liberty'},limit=31.46,fast=process.env.QA_FAST_SOFTWARE==='1',smoke=process.env.QA_REBASE_SMOKE==='1';
const width=z=>z>=-49&&z<=32.25?31.8:z>=-51.7&&z<-49?31.8+.2*(-49-z)/2.7:z>=-66.15&&z<-51.7?32:null;
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const kind of process.env.QA_VARIANT?[process.env.QA_VARIANT]:before?['before','after']:['after']){
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (Linux; Android 15; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Mobile Safari/537.36'}),page=await ctx.newPage(),errors=[],report={kind,fast,results:[]};page.setDefaultTimeout(120000);const cdp=await ctx.newCDPSession(page);
  await ctx.addInitScript(smoke=>{localStorage.setItem('vk-avatar',JSON.stringify({starter:'park',name:'Arcade QA Guest',gender:'male',face:'oval',hairStyle:'classic'}));localStorage.setItem('vk-settings-v1',JSON.stringify(smoke?{musicVolume:'0',resolution:'0.6',shadows:false,distance:'9'}:{musicVolume:'0'}));},smoke);
  await ctx.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base+'/'))return r.continue();if(u==='https://cdn.babylonjs.com/babylon.js')return r.fulfill({contentType:'text/javascript',body:fs.readFileSync(bundle)});if(u.includes('@supabase/supabase-js'))return r.fulfill({contentType:'text/javascript',body:'export function createClient(){return {auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async()=>({data:0,error:null})}}'});
   if(u.includes('/rest/v1/rpc/vk_active_player_count'))return r.fulfill({body:'0',contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'apikey,content-type,authorization'}});
   if(u.startsWith('https://fonts.googleapis.com/'))return r.fulfill({body:'',contentType:'text/css'});return r.abort();});
  page.on('pageerror',e=>{errors.push(e.message);console.error(kind,'pageerror',e.message)});page.on('crash',()=>errors.push('page crashed'));page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(kind,m.type(),m.text().slice(0,200))});
  const snap=()=>page.evaluate(()=>{const q=__arcadeQA,c=q.world.camera,p=q.world.player.position;return {x:p.x,y:p.y,z:p.z,coins:q.state.coins,frame:q.world.scene.getFrameId(),gate:q.state.gateOpened,camera:c.position.asArray(),alpha:c.alpha,beta:c.beta,radius:c.radius,running:q.state.running,moveX:q.state.moveX,moveZ:q.state.moveZ};});
  const waitFrames=async(n=2)=>{const f=await page.evaluate(()=>window.__arcadeTick??__arcadeQA.world.scene.getFrameId());await page.waitForFunction(({f,n})=>(window.__arcadeTick??__arcadeQA.world.scene.getFrameId())>=f+n,{f,n},{timeout:90000});};
  const renderMode=mode=>fast?page.evaluate(m=>window.__arcadeRenderMode=m,smoke?'fast':mode):Promise.resolve();
  const screenshot=async(label)=>{await waitFrames(2);const target=path.join(artifact,kind+'-'+label+'.png');if(smoke){const captured=await page.evaluate(()=>{window.__arcadeForceRender();return document.querySelector('#renderCanvas').toDataURL('image/png');});assert(captured.startsWith('data:image/png;base64,'));fs.writeFileSync(target,Buffer.from(captured.split(',')[1],'base64'));}else{if(fast)await page.evaluate(()=>window.__arcadeForceRender());await page.screenshot({path:target,timeout:90000});}const s=await snap();console.log(kind,label,JSON.stringify(s));return s;};
  const setPose=async(x,z,alpha,beta=1.35,radius=8)=>{await page.evaluate(({x,z,alpha,beta,radius})=>{
    const q=__arcadeQA,c=q.world.camera;q.releaseAllControls();q.state.gateOpened=true;q.world.player.position.set(x,0,z);c.target.set(x,1.5,z);c.alpha=alpha;c.beta=beta;c.radius=radius;c.inertialAlphaOffset=c.inertialBetaOffset=c.inertialRadiusOffset=0;c.getViewMatrix(true);
   },{x,z,alpha,beta,radius});await waitFrames(2);};
  const setCamera=async(alpha,beta=1.35,radius=8)=>{await page.evaluate(({alpha,beta,radius})=>{const c=__arcadeQA.world.camera;c.alpha=alpha;c.beta=beta;c.radius=radius;c.inertialAlphaOffset=c.inertialBetaOffset=c.inertialRadiusOffset=0;c.getViewMatrix(true);},{alpha,beta,radius});await waitFrames(2);};
  const startTrace=()=>page.evaluate(()=>{const q=__arcadeQA;window.__arcadeTrace=[];if(window.__arcadeTick!==undefined)return;if(!window.__arcadeTraceInstalled){window.__arcadeTraceInstalled=true;q.world.scene.onAfterRenderObservable.add(()=>{const p=q.world.player.position,c=q.world.camera;window.__arcadeTrace.push({x:p.x,y:p.y,z:p.z,running:q.state.running,moveX:q.state.moveX,moveZ:q.state.moveZ,camera:c.position.asArray(),alpha:c.alpha,beta:c.beta,radius:c.radius});});}});
  const trace=()=>page.evaluate(()=>window.__arcadeTrace);
  const center=async(id)=>{const b=await page.locator('#'+id).boundingBox();assert(b,id+' is visible');return {x:b.x+b.width/2,y:b.y+b.height/2,width:b.width};};
  const touch=async(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(({x,y,id})=>({x,y,id,radiusX:5,radiusY:5,force:1}))});
  const drive=async({x,z,run=false,jump=false,until,arg,hold=0})=>{
   const b=await center('stick'),dxz=await page.evaluate(({x,z})=>{const c=__arcadeQA.world.camera,f=c.getDirection(BABYLON.Axis.Z),r=c.getDirection(BABYLON.Axis.X);f.y=r.y=0;f.normalize();r.normalize();const n=Math.hypot(x,z);return {x:(r.x*x+r.z*z)/n,z:(f.x*x+f.z*z)/n};},{x,z});
   const start=[{x:b.x,y:b.y,id:1}],move=[{x:b.x+dxz.x*b.width*.42,y:b.y-dxz.z*b.width*.42,id:1}];
   if(run){const p=await center('run-button');start.push({x:p.x,y:p.y,id:2});move.push({x:p.x,y:p.y,id:2});}
   if(jump){const p=await center('jump-button');start.push({x:p.x,y:p.y,id:3});move.push({x:p.x,y:p.y,id:3});}
   await startTrace();
   await touch('touchStart',start);await touch('touchMove',move);
   try{
    if(until)await page.waitForFunction(until,arg,{timeout:90000});
    if(hold){if(fast&&await page.evaluate(()=>window.__arcadeRenderMode==='fast'))await page.waitForTimeout(2500);else await waitFrames(hold);}
   }finally{await touch('touchEnd',[]);}
   await waitFrames(1);return trace();
  };
  const assertSafe=(frames)=>{for(const f of frames){const w=width(f.z);if(w!==null)assert(Math.abs(f.x)<=w-.34+.025,'avatar reached service strip '+JSON.stringify(f));}};
  const assertCamera=(frames)=>{for(const f of frames){const [x,y,z]=f.camera,w=width(z);if(w!==null)assert(Math.abs(x)<=w+.025,'camera entered service strip '+JSON.stringify(f));}};
  try{
   console.log('OPEN',kind);await page.goto(base+'/'+kind+'/?guestLab=1',{waitUntil:'commit',timeout:120000});
   // 0051 eagerly booted the world before login; the approved 0052 title
   // does not request Babylon or the game until Enter Park. Test the exact
   // entry points for each tree without bypassing the click-gated loader.
   if(kind==='after'){
    await page.waitForFunction(()=>{const b=document.getElementById('click-to-play');return b&&!b.hidden&&!b.disabled;},{},{timeout:120000});
    console.log(kind,'click-gated portal ready');await page.locator('#portal-play').click();
   }
   const boot=await page.waitForFunction(()=>window.__arcadeQA?'ready':document.getElementById('splash-note')?.textContent.includes('3D park')?'fallback':false,{},{timeout:smoke?240000:120000});
   assert.equal(await boot.jsonValue(),'ready',await page.locator('#splash-note').textContent());console.log(kind,'world module ready');
   if(kind==='before')await page.locator('#portal-play').click();
   await page.waitForFunction(()=>window.__arcadeQA?.worldControlsAvailable(),{},{timeout:smoke?240000:120000});
   assert(await page.evaluate(()=>!!__arcadeQA.world.arcades&&__arcadeQA.engine.webGLVersion>0));console.log(kind,'actual local mobile world entered');
   if(smoke){assert(await page.evaluate(()=>!!__arcadeQA.world.castleTour&&!!__arcadeQA.world.arcades),'rebased 0053 portal and both arcade runtime objects present');console.log('Build0054 exact runtime includes approved castle tour and arcade boundaries');}
   // On the cloud CPU renderer only, keep the real game loop/input/physics
   // running between screenshots. Primary run and camera-drag checks below
   // still use normal full WebGL renders. Every delivered image is a genuine
   // scene render, never a diagram or reconstructed image.
   if(fast)await page.evaluate(()=>{const q=__arcadeQA,c=q.world.camera,original=q.world.scene.render.bind(q.world.scene);window.__arcadeTick=0;window.__arcadeRenderMode='fast';window.__arcadeForceRender=()=>original();q.world.scene.render=(...args)=>{
    window.__arcadeTick++;if(window.__arcadeRenderMode==='full')original(...args);else c.getViewMatrix(true);
    if(window.__arcadeTrace){const p=q.world.player.position;window.__arcadeTrace.push({x:p.x,y:p.y,z:p.z,running:q.state.running,moveX:q.state.moveX,moveZ:q.state.moveZ,camera:c.position.asArray(),alpha:c.alpha,beta:c.beta,radius:c.radius});}
   };});
   for(const side of [-1,1]){
    const name=names[side];if(process.env.QA_SIDE&&process.env.QA_SIDE!==name)continue;
    await renderMode('full');const startX=side*29.6,startZ=13.7;
    await setPose(startX,startZ,side>0?Math.PI:0,1.35,7);
    assert(!(await page.evaluate(({x,z})=>__arcadeQA.blocksWalking(x,z),{x:startX,z:startZ})));
    const coins=(await snap()).coins;
    console.log(kind,name,'attempting real virtual joystick run through reported north gap');
    // With the maximum .5m run increment, a legal stop can be 31.1m.
    const target=kind==='before'?32.6:30.85;
    const outward=await drive({x:side,z:0,run:true,until:({side,target})=>side*__arcadeQA.world.player.position.x>target,arg:{side,target},hold:kind==='after'?8:0});
    const reached=await snap();assert(outward.some(f=>f.running&&Math.abs(f.moveZ)+Math.abs(f.moveX)>.1),'RUN plus joystick actual input');
    if(kind==='before'){assert(side*reached.x>32.6,'exact before escape reproduced');await setCamera(Math.PI/2,1.35,8.3);await screenshot(name+'-escape');}
    else{
     assertSafe(outward);assert(side*reached.x<=limit+.025,'boundary held at public edge');await setCamera(Math.PI/2,1.35,8.3);if(!smoke)await screenshot(name+'-contained');
     if(smoke){
       // Same product patch already passed full-render mobile run/jump and
       // drag in isolated 0052. Rebased 0054 smoke samples real control and
       // physics between two actual rendered images, verifies safe recovery
       // and legal traversal at both arcade entries without repeating all
       // source-side screenshot captures.
       await setPose(side*30.25,14.4,side>0?Math.PI:0,1.35,6);
       const diagonal=await drive({x:side,z:-.75,run:true,jump:true,hold:12});
       assert(diagonal.some(f=>f.running&&Math.abs(f.moveX)>.1&&Math.abs(f.moveZ)>.1));assert(diagonal.some(f=>f.y>.08));assertSafe(diagonal);
       await setPose(side*30.9,13.6,side>0?0:Math.PI,1.38,13);await startTrace();await waitFrames(6);assertCamera(await trace());
       await setPose(side*33.3,13.7,Math.PI/2,1.35,8);const recovered=await snap();
       assert(Math.abs(recovered.x)<=31.46&&!await page.evaluate(()=>__arcadeQA.blocksWalking(__arcadeQA.world.player.position.x,__arcadeQA.world.player.position.z)));
       const portals=[];
       for(const north of [true,false]){
         await setPose(side*27.5,north?14.8:-50.2,north?Math.PI/2:-Math.PI/2,1.4,5.5);
         const frames=await drive({x:0,z:north?-1:1,until:n=>n?__arcadeQA.world.player.position.z<10.8:__arcadeQA.world.player.position.z>-47.8,arg:north});
         assertSafe(frames);const p=await snap();assert(Math.abs(p.x-side*27.5)<.5);portals.push(p);console.log(kind,name,north?'Town Square walkthrough':'Central Plaza walkthrough',p.x,p.z);
       }
       report.results.push({name,reached,diagonal:{frames:diagonal.length,maxY:Math.max(...diagonal.map(f=>f.y))},recovered,portals});
       assert.equal((await snap()).coins,coins);assert.deepEqual(errors,[]);continue;
     }

     await setPose(side*29.8,13.7,side>0?Math.PI:0,1.35,7);await screenshot(name+'-heritage-closure');
     await renderMode('fast');console.log(kind,name,'checking simultaneous mobile RUN/JUMP diagonal');
     // Actual simultaneous mobile RUN, JUMP and diagonal joystick. Keep
     // pressing for over a dozen rendered movement steps at the wall.
     await setPose(side*30.25,14.4,side>0?Math.PI:0,1.35,6);
     const diagonal=await drive({x:side,z:-.75,run:true,jump:true,hold:18});
     assert(diagonal.some(f=>f.running&&Math.abs(f.moveX)>.1&&Math.abs(f.moveZ)>.1),'simultaneous RUN and diagonal');
     assert(diagonal.some(f=>f.y>.08),'actual jump observed');assertSafe(diagonal);
     await renderMode('full');console.log(kind,name,'checking safe camera drag');
     // Look deliberately outward and drag the camera while standing on a
     // legal path. The old bare rear strip must not become the camera eye.
     await setPose(side*30.9,13.6,side>0?0:Math.PI,1.38,13);
     await startTrace();const c0=await snap(),b=await page.locator('#renderCanvas').boundingBox();assert(b);
     await touch('touchStart',[{x:b.x+b.width*.48,y:b.y+b.height*.32,id:8}]);
     await touch('touchMove',[{x:b.x+b.width*.68,y:b.y+b.height*.34,id:8}]);
     await waitFrames(8);await touch('touchEnd',[]);await waitFrames(3);
     const cameraFrames=await trace();assertCamera(cameraFrames);assert(Math.abs((await snap()).alpha-c0.alpha)>.02,'actual mobile camera drag');
     await screenshot(name+'-legal-camera');
     await renderMode('fast');console.log(kind,name,'checking invalid-position recovery');
     // Older invalid position goes back to a nearby verified public route.
     await setPose(side*33.3,13.7,Math.PI/2,1.35,8);const recovered=await snap();assert(Math.abs(recovered.x)<=31.46&&!await page.evaluate(()=>__arcadeQA.blocksWalking(__arcadeQA.world.player.position.x,__arcadeQA.world.player.position.z)),'safe outdoor recovery');
     // Both real ends remain traversable by the normal joystick.
     for(const north of [true,false]){console.log(kind,name,north?'Town Square walkthrough':'Central Plaza walkthrough');
      await setPose(side*27.5,north?14.8:-50.2,north?Math.PI/2:-Math.PI/2,1.4,5.5);
      const frames=await drive({x:0,z:north?-1:1,until:n=>n?__arcadeQA.world.player.position.z<10.8:__arcadeQA.world.player.position.z>-47.8,arg:north,hold:1});
      assertSafe(frames);const p=await snap();assert(Math.abs(p.x-side*27.5)<.5);await screenshot(name+'-'+(north?'town':'plaza')+'-walkthrough');
     }
     report.results.push({name,outward,reached,diagonal:{frames:diagonal.length,maxY:Math.max(...diagonal.map(f=>f.y))},cameraFrames:cameraFrames.length,recovered});
    }
    assert.equal((await snap()).coins,coins);assert.deepEqual(errors,[]);
    if(kind==='before')report.results.push({name,outward,reached});
    fs.writeFileSync(path.join(artifact,kind+'-report.json'),JSON.stringify(report,null,2));console.log('PASS',kind,name);
   }
   if(smoke){fs.writeFileSync(path.join(artifact,kind+'-rebase-smoke-report.json'),JSON.stringify(report,null,2));console.log('PASS exact 0054 sampled real control integration smoke',report.results.map(r=>r.name));
    // Source version already has genuine matched full-render captures.
    // Persist integration control proof before optional software snapshots,
    // so a slow compositor cannot invalidate completed movement tests.
    if(process.env.QA_SKIP_SMOKE_CAPTURES!=='1')for(const r of report.results){
     await setPose(r.reached.x,r.reached.z,Math.PI/2,1.35,8.3);await screenshot(r.name+'-contained');
    }
   }
  }catch(e){console.error('FAILED',kind,e,await page.evaluate(()=>({splash:document.getElementById('splash-note')?.textContent,phase:document.getElementById('loading')?.dataset.phase,hasWorld:!!window.__arcadeQA})).catch(()=>null));if(!smoke)try{await page.screenshot({path:path.join(artifact,kind+'-diagnostic.png'),timeout:10000})}catch{}throw e;}finally{await ctx.close();}
 }
 console.log('PASS exact before/after real arcade controls, safe recovery and camera');
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1});
