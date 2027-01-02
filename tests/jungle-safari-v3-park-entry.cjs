// Actual local park title -> castle gallery -> Fireworks rooftop path.
// All external network/auth is intercepted. A synthetic guest only; no live data.
// One initial approach placement; actual gallery/stair/rooftop movement uses production controls.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),bundle=process.env.BABYLON_JS,artifact=path.resolve(process.env.QA_ARTIFACT_DIR||'qa-gallery-route');if(!bundle||!fs.existsSync(bundle))throw Error('Set BABYLON_JS');
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root)||!fs.existsSync(p)||!fs.statSync(p).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');let bytes=fs.readFileSync(p);if(p===path.join(root,'game.js'))bytes=Buffer.concat([bytes,Buffer.from('\nwindow.__galleryQA={world,state,engine,worldControlsAvailable,releaseAllControls,blocksWalking,canUseJungleDock,piratesAvailable,canPlayFireworks,canPlayJungle,nearestPiratesChest,roomForWorld,nearCastleGalleryRearExit,visitCastleRoom,get fireworksOpen(){return !!fireworksUI?.isOpen()},get lobbyFrame(){return fireworksUI?.getLobbySocialFrame()},get jungleOpen(){return !!jungleUI?.isOpen()}};')]);if(p===path.join(root,'models/jungle-cruise-skipper/game.js'))bytes=Buffer.from(bytes.toString().replace('return {state,world,dispose};','return window.__skipperQA={state,world,dispose};'));res.end(bytes);});
const snapshot=()=>{const q=window.__galleryQA,w=q.world,s=w.scene;return {p:w.player.position.asArray(),room:q.roomForWorld(w),gallery:w.castleTour.active,root:w.castleTour.gallery?.root.isEnabled(),pirates:w.pirates.inside,jungle:w.jungleDock.inside,portalParents:[w.jungleDock.portal?.parent?.name,w.pirates.portal?.parent?.name],portalPositions:[w.jungleDock.portal?.getAbsolutePosition().asArray(),w.pirates.portal?.getAbsolutePosition().asArray()],coins:q.state.coins,items:[...q.state.ownedItems],hemi:s.getLightByName('sky-light').intensity,sun:s.getLightByName('sun').intensity,sky:s.getMeshByName('park-sky').isEnabled(),lost:!!q.engine._contextWasLost,webgl:q.engine.webGLVersion};};
(async()=>{fs.mkdirSync(artifact,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});try{for(const mode of ['desktop','mobile']){
 if(process.env.QA_PROFILE&&process.env.QA_PROFILE!==mode)continue;const mobile=mode==='mobile',ctx=await browser.newContext(mobile?{viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1'}:{viewport:{width:1250,height:800},deviceScaleFactor:1});
 await ctx.addInitScript(()=>{localStorage.setItem('vk-avatar',JSON.stringify({starter:'park',name:'Synthetic Gallery QA',gender:'male',face:'oval',hairStyle:'classic'}));localStorage.setItem('vk-settings-v1',JSON.stringify({shadows:false,resolution:'low',musicVolume:'0'}));});
 await ctx.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base))return r.continue();if(u==='https://cdn.babylonjs.com/babylon.js')return r.fulfill({contentType:'text/javascript',body:fs.readFileSync(bundle)});if(u.includes('babylonjs.loaders'))return r.fulfill({contentType:'text/javascript',body:fs.readFileSync(process.env.BABYLON_LOADERS_JS||require.resolve('babylonjs-loaders/babylonjs.loaders.min.js'))});if(u.includes('@supabase/supabase-js'))return r.fulfill({contentType:'text/javascript',body:'export function createClient(){return {auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async()=>({data:0,error:null})}}'});if(u.includes('vk_active_player_count'))return r.fulfill({contentType:'application/json',body:'0'});return r.abort();});
 const page=await ctx.newPage();page.setDefaultTimeout(180000);const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)});page.on('crash',()=>errors.push('page crash'));
 const shot=async name=>{await page.screenshot({path:path.join(artifact,`${mode}-${name}.png`),timeout:120000});console.log('CAPTURE',mode,name)};
 const frame=async()=>{const n=await page.evaluate(()=>__galleryQA.world.scene.getFrameId());await page.waitForFunction(n=>__galleryQA.world.scene.getFrameId()>n+1,n,{timeout:90000});};
 const place=async(x,z)=>{await page.evaluate(({x,z})=>{const q=__galleryQA;q.releaseAllControls();q.state.gateOpened=true;q.world.player.position.set(x,0,z);q.world.camera.target.set(x,1.5,z);q.world.camera.alpha=Math.PI/2;q.world.camera.beta=1.35;q.world.camera.radius=7.5;q.world.camera.inertialAlphaOffset=0;},{x,z});await frame();};
 const turn=async alpha=>{await page.evaluate(alpha=>{const c=__galleryQA.world.camera;c.alpha=alpha;c.inertialAlphaOffset=c.inertialBetaOffset=0;c.getViewMatrix(true)},alpha);await frame();};
 let drives=0;const go=async(x,z,{fireworks=false}={})=>{let [sx,,sz]=(await page.evaluate(snapshot)).p;let dist=Math.hypot(x-sx,z-sz);if(dist<.55)return;if(process.env.QA_FOCUSED==='1'&&dist>5){const dx=(x-sx)/dist,dz=(z-sz)/dist;const a=x-dx*2.0,b=z-dz*2.0;const safe=await page.evaluate(({a,b})=>!__galleryQA.blocksWalking(a,b),{a,b});if(safe){await page.evaluate(({a,b})=>{const q=__galleryQA;q.releaseAllControls();q.world.player.position.set(a,0,b);q.world.camera.target.set(a,1.5,b);},{a,b});await frame();[sx,,sz]=(await page.evaluate(snapshot)).p;dist=Math.hypot(x-sx,z-sz);console.log('QA focused safe approach',mode,[x,z]);}}const dx=(x-sx)/dist,dz=(z-sz)/dist;await turn(Math.atan2(-dz,-dx));let stick=null;
 if(mobile){stick=await page.locator('#stick').boundingBox();assert(stick);const a=stick.x+stick.width/2,b=stick.y+stick.height/2;await page.mouse.move(a,b);await page.mouse.down();await page.mouse.move(a,b-stick.width*.42);}
 else{await page.locator('#renderCanvas').focus();await page.keyboard.down('Shift');await page.keyboard.down('w');}
 try{await page.waitForFunction(({x,z,dx,dz,fireworks})=>{const q=__galleryQA,p=q.world.player.position;return fireworks?q.fireworksOpen:(x-p.x)*dx+(z-p.z)*dz<=.30;},{x,z,dx,dz,fireworks},{timeout:90000});}
 finally{if(mobile)await page.mouse.up();else{await page.keyboard.up('w');await page.keyboard.up('Shift');}}
 drives++;if(!fireworks){const p=(await page.evaluate(snapshot)).p;assert(Math.hypot(p[0]-x,p[2]-z)<.75,'real movement reached safe waypoint '+[x,z]+' got '+p);}}
 const press=async id=>{await page.locator(id).waitFor({state:'visible'});await page.locator(id).click();await frame();};
 try{
  await page.goto(base+'/?guestLab=1'+(process.env.QA_V3_PREVIEW==='0'?'':'&skipperPreview=1'),{waitUntil:'domcontentloaded'});await page.locator('#click-to-play').click();await page.waitForFunction(()=>window.__galleryQA?.worldControlsAvailable(),{},{timeout:180000});const start=await page.evaluate(snapshot);assert.equal(start.gallery,null);assert.equal(start.portalParents.filter(Boolean).length,0);
  await place(4.36,-77.15);await press('#castle-portal-action');await page.waitForFunction(()=>__galleryQA.world.castleTour.active==='gallery');const gallery=await page.evaluate(snapshot);assert.equal(gallery.room,'castle-gallery');assert(gallery.root&&gallery.portalParents.every(n=>n==='castle-stained-glass-gallery'));assert.equal(gallery.portalPositions.length,2);assert(Math.abs(gallery.portalPositions[0][0]-318.7)<.02&&Math.abs(gallery.portalPositions[1][0]-301.3)<.02);assert(!gallery.lost);console.log('GALLERY SPAWN',mode,gallery);
  await place(318.7,-10.75);
  await page.waitForFunction(()=>__galleryQA.canUseJungleDock());
  await page.evaluate(()=>document.getElementById('jungle-action').click());
  await page.waitForFunction(()=>__galleryQA.world.jungleDock.inside,{},{timeout:180000});
  console.log('Dock entry',mode);
  await place(739.15,-1.35);
  await page.waitForFunction(()=>__galleryQA.canPlayJungle());
  await page.evaluate(()=>document.getElementById('jungle-action').click());
  if(process.env.QA_V3_PREVIEW==='0'){
   await page.waitForFunction(()=>__galleryQA.jungleOpen&&!!document.querySelector('.jcv2-app canvas.river'),{},{timeout:180000});
   assert(await page.evaluate(()=>!document.querySelector('#skipper-root')&&!window.__skipperQA));
   await page.evaluate(()=>document.querySelector('.jcv2-app [data-action=exit]').click());
   await page.waitForFunction(()=>!__galleryQA.jungleOpen);
   assert.equal((await page.evaluate(snapshot)).coins,start.coins);assert.deepEqual(errors,[]);
   console.log('PASS gate-off/default actual park title/Gallery/Dock retains V2',mode);
   continue;
  }
  await page.waitForFunction(()=>window.__skipperQA&&__skipperQA.world.scene.getFrameId()>0,{},{timeout:180000});
  console.log('Skipper overlay opened',mode);
  await page.evaluate(()=>document.querySelector('#skipper-root [data-act=start]').click());
  await page.waitForFunction(()=>__skipperQA.state.mode==='play');
  const before=await page.evaluate(()=>({lat:__skipperQA.state.lat,film:__skipperQA.state.film}));
  await page.evaluate(()=>{let b=document.querySelector('#skipper-root [data-act=right]');b.dispatchEvent(new PointerEvent('pointerdown',{pointerId:1}));});
  await page.waitForTimeout(700);
  await page.evaluate(()=>document.querySelector('#skipper-root [data-act=right]').dispatchEvent(new PointerEvent('pointerup',{pointerId:1})));
  const after=await page.evaluate(()=>({lat:__skipperQA.state.lat,film:__skipperQA.state.film}));
  assert(after.lat<before.lat,'steering correct');
  const ui=await page.evaluate(()=>{const h=document.querySelector('#skipper-root .safari-hud').getBoundingClientRect(),c=document.querySelector('#skipper-root canvas').getBoundingClientRect(),b=document.querySelector('#skipper-root .skipper-controls').getBoundingClientRect();return {hud:[h.width,h.height,h.y],canvas:[c.width,c.height],controls:[b.width,b.height,b.bottom],liveDebug:!!window.safariDebug};});
  assert(ui.hud[1]<60&&ui.canvas[0]>300&&ui.controls[2]<=844&&!ui.liveDebug,JSON.stringify(ui));
  console.log('Skipper gameplay real UI',before,after,ui);
  await page.evaluate(()=>document.querySelector('#skipper-root [data-act=pause]').click());
  await page.evaluate(()=>document.querySelector('#skipper-root .pause-panel [data-act=park]').click());
  await page.waitForFunction(()=>!__galleryQA.jungleOpen);
  assert(await page.evaluate(()=>__skipperQA.world.scene.isDisposed));
  await page.waitForFunction(()=>__galleryQA.worldControlsAvailable());
  await page.evaluate(()=>document.getElementById('jungle-action').click());
  await page.waitForFunction(()=>window.__skipperQA&&!__skipperQA.world.scene.isDisposed&&__skipperQA.world.scene.getFrameId()>0,{},{timeout:180000});
  console.log('Reopening fresh engine verified');
  await page.evaluate(()=>document.querySelector('#skipper-root .skipper-menu [data-act=park]').click());
  await page.waitForFunction(()=>!__galleryQA.jungleOpen);
  const end=await page.evaluate(snapshot);assert.equal(end.coins,start.coins);assert.deepEqual(end.items,start.items);assert(!end.lost&&end.webgl===2);assert.deepEqual(errors,[]);
  console.log('PASS actual title/Gallery/Dock/Skipper start, steer, close, re-open, disposal, no item or credit write',mode);
 }catch(error){console.error('FAIL',mode,error,await page.evaluate(()=>window.__galleryQA?{p:__galleryQA.world.player.position.asArray(),room:__galleryQA.roomForWorld(__galleryQA.world)}:{title:document.getElementById('splash-note')?.textContent,stage:document.getElementById('loading')?.dataset.phase}).catch(()=>null));await shot('failure').catch(()=>{});throw error;}finally{await ctx.close();}
 }}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1});
