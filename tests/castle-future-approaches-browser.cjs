// Actual guest-lab world entry; synthetic starting position for each matched
// camera/route, thereafter real desktop keys or virtual joystick handlers.
// External services blocked. Render actual scene, no production account writes.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const after=path.resolve(__dirname,'..'),before=process.env.QA_BASELINE_DIR&&path.resolve(process.env.QA_BASELINE_DIR),bundle=process.env.BABYLON_JS,out=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(after,'qa-castle-future'));
if(!bundle||!fs.existsSync(bundle))throw Error('Set local BABYLON_JS');
const mime={'.js':'text/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.mp3':'audio/mpeg','.wav':'audio/wav','.bin':'application/octet-stream'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),kind=u.pathname.split('/')[1],root=kind==='before'?before:kind==='after'?after:null;if(!root)return res.writeHead(404).end();let p=path.resolve(root,'.'+u.pathname.slice(kind.length+1));if(u.pathname.endsWith('/'))p=path.join(p,'index.html');if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');let bytes=fs.readFileSync(p);
 if(p===path.join(root,'game.js'))bytes=Buffer.concat([bytes,Buffer.from('\nwindow.__castleQA={world,state,engine,stream:fantasylandStreaming,worldControlsAvailable,releaseAllControls,blocksWalking,currentCastlePortal};')]);res.end(bytes);});
(async()=>{fs.mkdirSync(out,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,fast=process.env.QA_FAST_SOFTWARE==='1',browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const variants=process.env.QA_VARIANT?[process.env.QA_VARIANT]:before?['before','after']:['after'],modes=process.env.QA_PROFILE?[process.env.QA_PROFILE]:['mobile','desktop'];
 try{for(const kind of variants)for(const mode of modes){
  const mobile=mode==='mobile',context=await browser.newContext(mobile?{viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1'}:{viewport:{width:1280,height:800},deviceScaleFactor:1}),page=await context.newPage(),errors=[];
  page.setDefaultTimeout(180000);page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE',e.message)});page.on('crash',()=>errors.push('page crash'));
  await context.addInitScript(()=>{localStorage.setItem('vk-avatar',JSON.stringify({starter:'park',name:'Synthetic Plaza QA',gender:'male',face:'oval',hairStyle:'classic'}));localStorage.setItem('vk-settings-v1',JSON.stringify({musicVolume:'0',motion:true}));});
  await context.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base+'/'))return r.continue();if(u==='https://cdn.babylonjs.com/babylon.js')return r.fulfill({contentType:'text/javascript',body:fs.readFileSync(bundle)});if(u.includes('@supabase/supabase-js'))return r.fulfill({contentType:'text/javascript',body:'export function createClient(){return {auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async()=>({data:0,error:null})}}'});return r.abort();});
  const status=()=>page.evaluate(()=>{const q=__castleQA,w=q.world,r=w.scene.getTransformNodeByName('frontierland-closed-teaser');return {position:w.player.position.asArray(),camera:w.camera.position.asArray(),radius:w.camera.radius,gate:r?.metadata?.gateLoaded,placement:r?.position.asArray(),rearLoaded:q.stream?.loaded,busy:q.stream?.busy,lost:!!q.engine._contextWasLost,gl:q.engine.webGLVersion,meshes:w.scene.meshes.length,vertices:w.scene.meshes.reduce((n,m)=>n+(m.getTotalVertices?.()||0),0),coins:q.state.coins};});
  const place=async(x,z,alpha,beta=1.30,radius=8)=>page.evaluate(({x,z,alpha,beta,radius})=>{const q=__castleQA,c=q.world.camera;q.releaseAllControls();q.state.gateOpened=true;q.world.player.position.set(x,0,z);q.world.player.rotation.y=Math.atan2(-Math.cos(alpha),-Math.sin(alpha));c.target.set(x,1.5,z);c.alpha=alpha;c.beta=beta;c.radius=radius;c.inertialAlphaOffset=c.inertialBetaOffset=c.inertialRadiusOffset=0;c.getViewMatrix(true);},{x,z,alpha,beta,radius});
  const waitFrame=async()=>{if(fast){await page.evaluate(()=>window.__castleForceRender?.());return;}const f=await page.evaluate(()=>__castleQA.world.scene.getFrameId());await page.waitForFunction(n=>__castleQA.world.scene.getFrameId()>n+1,f);};
  const shot=async(name)=>{await waitFrame();const target=path.join(out,kind+'-'+mode+'-'+name+'.png');if(process.env.QA_CANVAS_CAPTURE==='1'){const png=await page.evaluate(()=>__castleQA.engine.getRenderingCanvas().toDataURL('image/png'));fs.writeFileSync(target,Buffer.from(png.split(',')[1],'base64'));}else await page.screenshot({path:target,timeout:180000});console.log('CAPTURE',kind,mode,name,JSON.stringify(await status()));};
  const move=async(dir,pred,arg,holdMs=0)=>{
   if(mobile){const b=await page.locator('#stick').boundingBox();assert(b);const x=b.x+b.width/2,y=b.y+b.height/2,d=b.width*.36;await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x,y+(dir==='north'?-d:d));}
   else{await page.locator('#renderCanvas').focus();await page.keyboard.down(dir==='north'?'w':'s');}
   try{await page.waitForFunction(pred,arg,{timeout:150000});if(holdMs)await page.waitForTimeout(holdMs);}finally{if(mobile)await page.mouse.up();else await page.keyboard.up(dir==='north'?'w':'s');}
  };
  try{
   console.log('Opening',kind,mode);await page.goto(base+'/'+kind+'/?guestLab=1',{waitUntil:'domcontentloaded'});await page.locator('#portal-play').waitFor({state:'visible'});await page.waitForFunction(()=>!document.querySelector('#click-to-play').disabled);await page.locator('#portal-play').click();await page.waitForFunction(()=>!!window.__castleQA&&__castleQA.worldControlsAvailable(),{},{timeout:180000});
   console.log('Park ready',kind,mode);
   if(process.env.QA_RENDER_SCALE)await page.evaluate(value=>__castleQA.engine.setHardwareScalingLevel(+value),process.env.QA_RENDER_SCALE);
   const ready=await page.evaluate(async()=>{const q=__castleQA,r=q.world.scene.getTransformNodeByName('frontierland-closed-teaser');if(!r||!await Promise.race([r.gateLoading,new Promise(resolve=>setTimeout(()=>resolve(false),90000))]))return false;return !!r.metadata.gateLoaded;});assert(ready);
   if(fast)await page.evaluate(()=>{const w=__castleQA.world,c=w.camera,original=w.scene.render.bind(w.scene);window.__castleForceRender=()=>original();w.scene.render=()=>{c.getViewMatrix(true);};});
   // Match the current guest vantage next to Casey's outer deck.
   await place(26.5,-57.1,2.86,1.32,4.5);await shot('caseys-terrace');
   if(!mobile){
    const overhead=await page.evaluate(()=>{const q=__castleQA,w=q.world,B=BABYLON,c=new B.FreeCamera('qa-top-down',new B.Vector3(0,90,-57),w.scene),original=w.scene.activeCamera;c.setTarget(new B.Vector3(0,0,-68));c.minZ=.1;c.maxZ=250;c.fov=.81;w.scene.activeCamera=c;window.__castleForceRender?window.__castleForceRender():w.scene.render();const png=w.scene.getEngine().getRenderingCanvas().toDataURL('image/png');w.scene.activeCamera=original;c.dispose();return png;});
    fs.writeFileSync(path.join(out,kind+'-'+mode+'-overhead.png'),Buffer.from(overhead.split(',')[1],'base64'));
   }
   if(kind==='after'){
    const st=await status();assert(st.placement[0]===31.5&&st.placement[2]===-81&&st.gl&&!st.lost&&!st.rearLoaded);
    if(process.env.QA_CAPTURE_ONLY==='1'){
     // Re-render a material-only revision at the previous verified route
     // checkpoints. This mode is actual gameplay visuals, not a route test.
     await place(31.0,-71.5,Math.PI/2,1.25,8.5);await shot('frontierland-approach');
     await place(-31.0,-72.0,Math.PI/2,1.25,8.5);await shot('discoveryland-approach');
     assert.deepEqual(errors,[]);console.log('PASS',kind,mode,'actual visual-only checkpoint (no route claim)');await context.close();continue;
    }
    // New northwest approach: initial legal landing position, actual
    // walking with held input to wall and back. No teleports during route.
    await place(31.0,-64.9,Math.PI/2,1.25,8.5);
    assert(!await page.evaluate(()=>__castleQA.blocksWalking(31.0,-64.9)));
    await move('north',()=>__castleQA.world.player.position.z<-71.45);await shot('frontierland-approach');
    await move('north',()=>__castleQA.world.player.position.z<-77.65,null,1400);const west=await status();assert(west.position[2]>-78.15&&west.position[2]<-77.65&&!west.rearLoaded&&!west.busy&&!west.lost);
    await move('south',()=>__castleQA.world.player.position.z>-66.0);await shot('west-return-landing');
    // New reserved northeast path ends at its visible closure. Same real
    // controls, no loading into a fictional Discoveryland.
    await place(-31.0,-64.9,Math.PI/2,1.25,8.5);
    await move('north',()=>__castleQA.world.player.position.z<-72.0);await shot('discoveryland-approach');
    await move('north',()=>__castleQA.world.player.position.z<-76.1,null,1400);const east=await status();assert(east.position[2]>-76.47&&east.position[2]<-76.1&&!east.rearLoaded&&!east.busy&&!east.lost);
    await move('south',()=>__castleQA.world.player.position.z>-66.0);
    await place(14, -69.05,Math.PI/2,1.35,5.0);await waitFrame();assert.equal(await page.evaluate(()=>__castleQA.currentCastlePortal()),'cavern');assert(!await page.evaluate(()=>__castleQA.blocksWalking(14,-69.05)));
    const final=await status();assert.equal(final.coins,st.coins);assert(!final.rearLoaded&&!final.busy&&!final.lost);
    console.log('PASS actual '+mode+' northwest closed path, northeast reserved closure, actual mobile/desktop controls, preserved dragon prompt, no rear streaming/coins change');
    fs.writeFileSync(path.join(out,kind+'-'+mode+'-route.json'),JSON.stringify({west,east,final},null,2));
   }
   assert.deepEqual(errors,[]);console.log('PASS',kind,mode,'actual runtime scene, no pageerrors');await context.close();
  }catch(error){console.error(kind,mode,error);await shot('failure').catch(()=>{});throw error;}
 }}finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
