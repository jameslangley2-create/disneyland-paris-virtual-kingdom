// Actual guest-lab game entry and UI, with all external services blocked.
// No live account, key or reward may be touched. QA_REQUIRE_DISPOSE and
// QA_REQUIRE_LIGHTING are used once the shared game integration is staged.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),bundle=process.env.BABYLON_JS,artifact=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-railroad-world'));if(!bundle||!fs.existsSync(bundle))throw Error('Set local BABYLON_JS');
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root)||!fs.existsSync(p)||!fs.statSync(p).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');let bytes=fs.readFileSync(p);
 if(p===path.join(root,'game.js'))bytes=Buffer.concat([bytes,Buffer.from('\nwindow.__railQA={world,state,engine,stream:fantasylandStreaming,worldControlsAvailable,releaseAllControls,railroadJourney,railroadUI,blocksWalking,socialZone,railroadStationNear,railroadZone,hiddenMickey};')]);res.end(bytes);});
const stats=()=>{const q=window.__railQA,s=q.world.scene,p=q.world.player.position;let textures=0;const seen=new Set();for(const t of s.textures){if(!t._texture||seen.has(t._texture))continue;seen.add(t._texture);const z=t.getSize();textures+=z.width*z.height*4*(t._texture.generateMipMaps?4/3:1);}return {pos:p.asArray(),zone:q.railroadZone(),phase:q.railroadJourney.state.phase,station:!!q.world.fantasylandRoom?.railroadStation,railScenes:q.engine.scenes.filter(s=>s.metadata?.railroadRide).length,hidden:q.stream.hiddenCount,enabled:s.meshes.filter(m=>m.isEnabled()).length,vertices:s.meshes.reduce((n,m)=>n+m.getTotalVertices(),0),meshes:s.meshes.length,materials:s.materials.length,geometries:s.geometries.length,textureMiB:+(textures/1048576).toFixed(3),frontStatic:q.world.frontStatic?.metrics,arcadeDisposed:q.world.arcades?.isDisposed(),streetscapeDisposed:q.world.streetscape?.isDisposed(),lost:!!q.engine._contextWasLost,coins:q.state.coins,avatar:JSON.stringify(q.state.avatar),social:q.socialZone(p,q.state.gateOpened,true,null)};};
(async()=>{fs.mkdirSync(artifact,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,mode=process.env.QA_PROFILE||'mobile';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']}),ctx=await browser.newContext(mode==='mobile'?{viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1'}:{viewport:{width:1250,height:800},deviceScaleFactor:1});
 await ctx.addInitScript(v=>localStorage.setItem('vk-avatar',JSON.stringify(v)),{starter:'park',name:'Synthetic Room QA',gender:'male',face:'oval',hairStyle:'classic'});
 await ctx.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base))return r.continue();if(u==='https://cdn.babylonjs.com/babylon.js')return r.fulfill({contentType:'text/javascript',body:fs.readFileSync(bundle)});if(u.includes('@supabase/supabase-js'))return r.fulfill({contentType:'text/javascript',body:'export function createClient(){return {auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async()=>({data:0,error:null})}}'});if(u.includes('vk_active_player_count'))return r.fulfill({contentType:'application/json',body:'0'});return r.abort();});
 const page=await ctx.newPage(),errors=[];page.setDefaultTimeout(180000);page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE',e.message)});page.on('crash',()=>errors.push('page crash'));
 const waitFrame=async()=>{const f=await page.evaluate(()=>window.__railQA.world.scene.getFrameId());await page.waitForFunction(n=>window.__railQA.world.scene.getFrameId()>n+1,f);};
 const place=async(x,z,alpha=Math.PI/2)=>page.evaluate(({x,z,alpha})=>{const q=window.__railQA;q.releaseAllControls();q.state.gateOpened=true;q.world.player.position.set(x,0,z);q.world.player.rotation.y=Math.PI;q.world.camera.target.set(x,1.5,z);q.world.camera.alpha=alpha;q.world.camera.beta=1.35;q.world.camera.radius=7.8;},{x,z,alpha});
 const capture=async name=>{await page.locator('#renderCanvas').screenshot({path:path.join(artifact,mode+'-'+name+'.png'),timeout:120000});};
 const result={};try{
  await page.goto(base+'/?guestLab=1',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>!!window.__railQA);await page.locator('#portal-play').click();await page.waitForFunction(()=>window.__railQA.worldControlsAvailable());
  await place(-8.35,24.85,4.8);await page.locator('#railroad-action').waitFor({state:'visible'});await waitFrame();
  result.before=await page.evaluate(stats);console.log('Main Street start',JSON.stringify(result.before));assert(!result.before.lost&&result.before.social==='park');await page.screenshot({path:path.join(artifact,mode+'-mainstreet-station-approach.png')});
  const board=async(to)=>{await page.locator('#railroad-action').click();await page.locator('.vk-railroad[data-phase=select]').waitFor();assert.equal(await page.locator('.railroad-destinations button:disabled').count(),2);await page.locator('[data-destination='+to+']').click();await page.waitForFunction(()=>window.__railQA.railroadJourney.state.phase==='riding');};
  const idle=()=>page.waitForFunction(()=>window.__railQA.worldControlsAvailable()&&!window.__railQA.railroadJourney.active);
  await page.locator('#railroad-action').click();await page.locator('.vk-railroad[data-phase=select]').waitFor();await page.screenshot({path:path.join(artifact,mode+'-ticket.png')});await page.locator('[data-close]').click();await idle();
  await board('fantasyland');await page.waitForFunction(()=>window.__railQA.railroadJourney.ride?.seatPose===true);await page.screenshot({path:path.join(artifact,mode+'-seated.png')});result.ride=await page.evaluate(stats);assert.equal(result.ride.railScenes,1);assert.deepEqual(result.ride.pos,result.before.pos);console.log('Actual seated',JSON.stringify(result.ride));
  await page.waitForFunction(()=>window.__railQA.railroadJourney.state.phase==='loading');await page.waitForFunction(()=>!document.querySelector('#castle-zone-loading').classList.contains('hidden'));await page.screenshot({path:path.join(artifact,mode+'-loading.png')});await idle();await waitFrame();result.rear=await page.evaluate(stats);assert.equal(result.rear.zone,'fantasyland');assert.equal(result.rear.railScenes,0);assert(result.rear.station&&result.rear.hidden>0&&result.rear.social==='park');assert(Object.values(result.rear.frontStatic).every(m=>!m.loaded));assert(result.rear.arcadeDisposed&&result.rear.streetscapeDisposed);assert(Math.hypot(result.rear.pos[0]+67,result.rear.pos[2]+100.35)<1.5);console.log('Actual Fantasyland arrival',JSON.stringify(result.rear));await page.screenshot({path:path.join(artifact,mode+'-fantasyland.png')});
  await page.evaluate(()=>{const c=window.__railQA.world.camera;c.alpha=5.50;c.radius=8;c.inertialAlphaOffset=c.inertialRadiusOffset=0;});await waitFrame();await page.screenshot({path:path.join(artifact,mode+'-fantasyland-station-approach.png')});
  await page.locator('#railroad-action').waitFor({state:'visible'});await board('main-street');await page.waitForFunction(()=>window.__railQA.railroadJourney.ride?.seatPose===true);await page.locator('[data-cancel]').click();await idle();await waitFrame();result.cancel=await page.evaluate(stats);assert.deepEqual(result.cancel.pos,result.rear.pos);assert(result.cancel.station&&result.cancel.railScenes===0);console.log('Return cancelled without position mutation');
  await page.locator('#railroad-action').waitFor({state:'visible'});await board('main-street');await idle();await waitFrame();result.after=await page.evaluate(stats);assert(!result.after.station&&!result.after.hidden&&result.after.zone==='main-street'&&result.after.railScenes===0);assert.deepEqual(result.after.frontStatic,result.before.frontStatic);assert(!result.after.arcadeDisposed&&!result.after.streetscapeDisposed);assert(Math.hypot(result.after.pos[0]+7.75,result.after.pos[2]-22.75)<1.5);await page.screenshot({path:path.join(artifact,mode+'-mainstreet.png')});console.log('Actual Main Street return',JSON.stringify(result.after));
  // Fault injected only in test fixture after real app entry. Ensure rollback
  // cannot position the guest in a nonexistent scene or retain the ride.
  if(process.env.QA_FAILURE==='1'){
   await page.evaluate(()=>{const r=window.__railQA.world.fantasylandRoom;r._originalStages=r.buildStages;r.buildStages=()=>[{label:'Test injected failure',build(){throw Error('Intentional stage failure')}}];});
   await page.locator('#railroad-action').waitFor({state:'visible'});await board('fantasyland');await idle();await waitFrame();result.failed=await page.evaluate(stats);assert.deepEqual(result.failed.pos,result.after.pos);assert.equal(result.failed.zone,'main-street');assert(!result.failed.railScenes&&!result.failed.hidden);
   await page.evaluate(()=>{const r=window.__railQA.world.fantasylandRoom;r.buildStages=r._originalStages;delete r._originalStages;});
   // Original Castle walk seam still activates/release the same zone.
   await place(0,-87.75);await page.locator('#renderCanvas').focus();await page.keyboard.down('w');await page.waitForFunction(()=>window.__railQA.stream.busy||window.__railQA.stream.loaded);await page.keyboard.up('w');await idle();assert((await page.evaluate(stats)).station);
   await place(0,-84.5);await idle();await page.waitForFunction(()=>!window.__railQA.stream.loaded);await idle();result.walkReturn=await page.evaluate(stats);assert(!result.walkReturn.station&&!result.walkReturn.hidden);
  }
  // Actual arcade portal traversal and photography after both static
  // arcades were physically disposed and recreated. Do not mutate rewards.
  if(process.env.QA_ARCADE==='1'){
   await place(-27.5,13.4);await waitFrame();assert(!await page.evaluate(()=>window.__railQA.blocksWalking(-27.5,13.4)));
   await page.locator('#renderCanvas').focus();await page.keyboard.down('w');await page.waitForFunction(()=>window.__railQA.world.player.position.z<10.2);await page.keyboard.up('w');await waitFrame();await page.screenshot({path:path.join(artifact,mode+'-arcade-return.png')});
   console.log('Actual rebuilt Discovery Arcade entrance traversed');
   const mark=await page.evaluate(async()=>{
    const q=window.__railQA,m=await import('/models/hidden-mickey/markers.js?v=1'),f=await import('/models/hidden-mickey/framing.js?v=1'),B=BABYLON;
    const mesh=m.hiddenMickeyMarkers(q.world.scene).find(x=>x.metadata.id==='hm15');if(!mesh)throw Error('Missing rebuilt arcade Hidden Mickey');
    m.refreshHiddenMickeyMarkers(q.world.scene,new B.Vector3(...mesh.metadata.target.anchor),q.world.player);
    const p=mesh.metadata,c=p.center,options=[];
    for(const d of [4,3.4,2.8,2.3,4.8,5.6])for(let k=0;k<24;k++){
     const a=k*Math.PI/12,x=c[0]+Math.cos(a)*d,z=c[2]+Math.sin(a)*d;if(q.blocksWalking(x,z))continue;
     const eye=[x,2.47,z],diff=c.map((v,i)=>v-eye[i]),l=Math.hypot(...diff),forward=diff.map(n=>n/l);
     const shot=f.evaluatePhoto(p,{eye,forward,aspect:innerWidth/innerHeight,visible:(a,b)=>m.photoLineVisible(q.world.scene,a,b,q.world.player)});
     if(shot.valid)options.push({x,z,forward,score:shot.score});
    }
    options.sort((a,b)=>a.score-b.score);if(!options.length)throw Error('No actual arcade photo approach after rebuild');
    const a=options[0],v=a.forward;q.releaseAllControls();q.world.player.position.set(a.x,0,a.z);q.world.camera.target.set(a.x,1.5,a.z);q.world.camera.alpha=Math.atan2(-v[2],-v[0]);q.world.camera.beta=Math.PI/2+Math.asin(v[1]);q.world.camera.radius=9;
    return {yaw:Math.atan2(v[0],v[2]),elevation:Math.asin(v[1]),host:p.host,center:p.center};
   });console.log('Actual rebuilt arcade photo approach',JSON.stringify(mark));
   await waitFrame();await page.locator('#hidden-mickey-launch').click();await page.waitForFunction(()=>window.__railQA.hiddenMickey.isOpen&&!document.querySelector('.hm-shutter').disabled);
   for(let i=0;i<8;i++){
    const now=await page.evaluate(()=>{const v=window.__railQA.hiddenMickey.camera.getDirection(BABYLON.Axis.Z);return {yaw:Math.atan2(v.x,v.z),elevation:Math.atan2(v.y,Math.hypot(v.x,v.z))};});
    let dx=Math.atan2(Math.sin(mark.yaw-now.yaw),Math.cos(mark.yaw-now.yaw))/.0046,dy=-(mark.elevation-now.elevation)/.0046;if(Math.abs(dx)<2&&Math.abs(dy)<2)break;
    const b=await page.locator('.hm-look-pad').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
    dx=Math.max(-b.width*.35,Math.min(b.width*.35,dx));dy=Math.max(-b.height*.32,Math.min(b.height*.32,dy));
    await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+dx,y+dy,{steps:3});await page.mouse.up();
   }
   await page.screenshot({path:path.join(artifact,mode+'-arcade-hidden-mickey.png')});await page.locator('.hm-shutter').click();await page.waitForFunction(()=>window.__railQA.hiddenMickey.progress?.count===1&&!document.querySelector('.hm-shutter').disabled);
   await page.locator('.hm-close').click();await idle();result.arcade=await page.evaluate(stats);assert.equal(result.arcade.coins,result.before.coins);console.log('Actual rebuilt arcade Hidden Mickey photograph accepted without reward mutation');
  }
  for(const [k,v] of Object.entries(result)){assert.equal(v.avatar,result.before.avatar,k+' appearance');assert.equal(v.coins,result.before.coins,k+' coins');assert(!v.lost,k+' context loss');}
  assert.deepEqual(errors,[]);fs.writeFileSync(path.join(artifact,mode+'-metrics.json'),JSON.stringify(result,null,2));console.log('PASS actual two-way Railroad game travel, real seat and tunnel, cancel, rear disposal, avatar, wallet and canonical park positions.');
 }catch(e){console.error(e);await page.screenshot({path:path.join(artifact,mode+'-failure.png')}).catch(()=>{});process.exitCode=1;}finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
