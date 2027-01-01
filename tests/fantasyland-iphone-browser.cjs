const {chromium,webkit}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),bundle=process.env.BABYLON_JS,artifact=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-output'));
if(!bundle||!fs.existsSync(bundle))throw Error('Set BABYLON_JS to a local Babylon bundle');fs.mkdirSync(artifact,{recursive:true});
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root)||!fs.existsSync(p)){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');let bytes=fs.readFileSync(p);if(p===path.join(root,'game.js'))bytes=Buffer.concat([bytes,Buffer.from('\nwindow.__zoneQA={world,state,engine,stream:fantasylandStreaming,blocksWalking,availableNewShop,toggleNewShop,nearSnowWhiteEntrance,worldControlsAvailable,safeGraphics,releaseAllControls};')]);res.end(bytes);});
const instrument=()=>{
 const {world,engine}=window.__zoneQA;
 const q=window.__zoneQA;
 q.peakHeap=0;
 let start=0;
 world.scene.onBeforeRenderObservable.add(()=>{start=engine._drawCalls?.current||0;});
 world.scene.onAfterRenderObservable.add(()=>{
  q.calls=(engine._drawCalls?.current||0)-start;
  q.peakHeap=Math.max(q.peakHeap,performance.memory?.usedJSHeapSize||0);
 });
};
const snapshot=()=>{const {world,engine,stream}=window.__zoneQA,s=world.scene;return {drawCalls:window.__zoneQA.calls,peakHeapMiB:Math.round(window.__zoneQA.peakHeap/1048576),heapMiB:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null,entryMs:Math.round(performance.now()),safe:window.__zoneQA.safeGraphics(),loaded:stream.loaded,busy:stream.busy,frame:s.getFrameId(),lost:!!engine._contextWasLost,meshes:s.meshes.length,materials:s.materials.length,textures:s.textures.length,geometries:s.geometries.length,vertices:s.meshes.reduce((v,m)=>v+m.getTotalVertices(),0),triangles:s.meshes.reduce((v,m)=>v+m.getTotalIndices()/3,0),textureDetails:s.textures.map(t=>({id:t.uniqueId,name:t.name,width:t.getSize().width,height:t.getSize().height,internal:!!t._texture})),textureMiB:+(s.textures.reduce((sum,t)=>{const sz=t.getSize();return sum+sz.width*sz.height*(t._texture?.generateMipMaps?4/3:1)*4},0)/1048576).toFixed(2)}};
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/?guestLab=1',mode=process.argv[2]||'iphone';
 const useWebKit=process.env.QA_BROWSER==='webkit';
 const browser=useWebKit?await webkit.launch({headless:true,executablePath:process.env.WEBKIT_EXECUTABLE||undefined}):await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const context=await browser.newContext(mode==='iphone'?{viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1'}:{viewport:{width:1280,height:800},deviceScaleFactor:1});
 const guest={starter:'park',name:'Synthetic Zone QA',gender:'male',face:'oval',hairStyle:'classic'};
 await context.addInitScript(v=>localStorage.setItem('vk-avatar',JSON.stringify(v)),guest);
 await context.route('**/*',route=>{const u=route.request().url();if(u.startsWith('http://127.0.0.1'))return route.continue();if(u==='https://cdn.babylonjs.com/babylon.js')return route.fulfill({contentType:'text/javascript',body:fs.readFileSync(bundle)});if(u.includes('@supabase/supabase-js'))return route.fulfill({contentType:'text/javascript',body:'export function createClient(){return {auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async()=>({data:0,error:null})}}'});if(u.includes('vk_active_player_count'))return route.fulfill({contentType:'application/json',body:'0'});return route.abort();});
 const page=await context.newPage();page.setDefaultTimeout(120000);const errors=[];
 page.on('console',m=>{if(m.text().includes('scenery')||m.text().includes('transition failed'))console.log(m.text())});
 page.on('pageerror',e=>{errors.push(e.message);console.error('page error',e.message)});page.on('crash',()=>errors.push('page crash'));page.on('console',m=>{if(m.type()==='warning'&&m.text().match(/Fantasyland|WebGL|context/i))console.log(m.text().slice(0,200));});
 const place=async(x,z,alpha=Math.PI/2)=>page.evaluate(({x,z,alpha})=>{const q=window.__zoneQA;q.releaseAllControls();q.state.gateOpened=true;q.world.player.position.set(x,0,z);q.world.camera.target.set(x,1.5,z);q.world.camera.alpha=alpha;q.world.camera.beta=1.36;q.world.camera.radius=8;},{x,z,alpha});
 const waitFrame=async()=>{const f=await page.evaluate(()=>window.__zoneQA.world.scene.getFrameId());await page.waitForFunction(n=>window.__zoneQA.world.scene.getFrameId()>n+1,f,{timeout:120000});};
 try{
  console.log('Opening actual game',mode,useWebKit?'WebKit':'Chromium');await page.goto(url,{waitUntil:'domcontentloaded',timeout:180000});await page.locator('#click-to-play').click();await page.waitForFunction(()=>!!window.__zoneQA,{},{timeout:180000});
  await page.waitForFunction(()=>window.__zoneQA.worldControlsAvailable(),{},{timeout:180000});
  if(process.env.QA_HOTEL_LIFECYCLE==='1'&&mode==='iphone'){
   await place(-33.2,57);await waitFrame();
   assert(await page.evaluate(()=>!!window.__zoneQA.world.lobby&&!window.__zoneQA.world.lobby.root),'compact lobby should not be boot-resident');
   const preHotel=await page.evaluate(snapshot);
   for(let i=0;i<2;i++){
    await page.locator('#hotel-lobby-action').click();
    await page.waitForFunction(()=>window.__zoneQA.world.lobby.inside&&!!window.__zoneQA.world.lobby.root,{},{timeout:120000});await waitFrame();
    const hotel=await page.evaluate(snapshot);assert(hotel.vertices>preHotel.vertices);
    await page.evaluate(()=>{const q=window.__zoneQA;q.releaseAllControls();q.world.player.position.set(160,0,8.25);q.world.player.rotation.y=0;});await waitFrame();
    await page.locator('#hotel-lobby-action').click();
    await page.waitForFunction(()=>!window.__zoneQA.world.lobby.inside&&!window.__zoneQA.world.lobby.root,{},{timeout:120000});await waitFrame();
    const left=await page.evaluate(snapshot);for(const k of ['meshes','geometries','materials','vertices','textureMiB'])assert.equal(left[k],preHotel[k],k+' compact lobby not released');assert(!left.lost);
    console.log('PASS compact hotel real entry/exit',i+1,hotel.vertices-preHotel.vertices,'temporary vertices');
   }
  }
  await page.evaluate(instrument);
  await waitFrame();
  const initial=await page.evaluate(snapshot);
  console.log('arrival',{...initial,textureDetails:undefined});
  const staged=await page.evaluate(()=>window.__zoneQA.world.approach?.remaining??0);
  if(mode==='iphone'){
   assert.equal(staged,7);
   assert(initial.vertices<1600000);
   assert(initial.textureMiB<80);
   console.log('Approaching station');
   await place(-4,94);
   await page.waitForFunction(()=>window.__zoneQA.world.approach.ready,{},{timeout:150000});
   console.log('Approach ready');
   assert(await page.evaluate(()=>{
    const w=window.__zoneQA.world;
    return [w.town,w.streetscape,w.mainStreet,w.arcades,w.caseysTerrace,w.castlePlaza].every(r=>r?.getChildMeshes().length>0);
   }));
  }else assert.equal(staged,0);
  console.log('Waiting for gate art');
  // Fort Comstock streams separately from entry. Include it in both samples.
  await page.waitForFunction(()=>window.__zoneQA.world.scene
   .getTransformNodeByName('frontierland-closed-teaser')?.metadata?.gateLoaded===true,{},{timeout:120000});
  // Sample after the independent facade/canopy replacements settle.
  await page.evaluate(async()=>{
   const w=window.__zoneQA.world;
   await Promise.all([w.mainStreet?.caseysHeroReady,w.caseysTerrace?.caseysHeroReady]);
   await w.scene.whenReadyAsync();
  });
  await place(0,-87.75);await waitFrame();const baseline=await page.evaluate(snapshot);if(process.env.FRONT_ONLY==='1'){
 const textureReport=await page.evaluate(()=>{const s=window.__zoneQA.world.scene,seen=new Set(),items=[];for(const t of s.textures){if(!t._texture||seen.has(t._texture))continue;seen.add(t._texture);const sz=t.getSize(),mip=!!t._texture.generateMipMaps,miB=sz.width*sz.height*(mip?4/3:1)*4/1048576;items.push({name:t.name,width:sz.width,height:sz.height,mip,miB:+miB.toFixed(2),materials:s.materials.filter(m=>m.getActiveTextures?.().some(x=>x._texture===t._texture)).slice(0,4).map(m=>m.name)});}items.sort((a,b)=>b.miB-a.miB);return{unique:items.length,uniqueMiB:items.reduce((sum,i)=>sum+i.miB,0),top:items.slice(0,25)};});console.log('FRONT_TEXTURE_REPORT',JSON.stringify(textureReport,null,2));return;
 }assert.equal(baseline.safe,mode==='iphone');assert(!baseline.loaded);console.log('base',{...baseline,textureDetails:undefined});
  let globalTextureWrappers=baseline.textures;for(let i=0;i<(mode==='iphone'?2:1);i++){
   // Use real movement to cross the seam from the hall, not the streaming API.
   await page.locator('#renderCanvas').focus();await page.keyboard.down('w');
   await page.waitForFunction(()=>window.__zoneQA.stream.busy||window.__zoneQA.stream.loaded,{},{timeout:120000});await page.keyboard.up('w');
   await page.waitForFunction(()=>window.__zoneQA.stream.loaded&&!window.__zoneQA.stream.busy,{},{timeout:180000});await waitFrame();
   const rear=await page.evaluate(snapshot);assert(!rear.lost);assert(await page.evaluate(()=>window.__zoneQA.world.fantasylandRoom.root?.getChildMeshes().length>0));
   if(mode==='iphone'){
    const scopes=await page.evaluate(()=>window.__zoneQA.world.frontStatic.metrics);
    assert(!scopes.mainStreet.loaded&&!scopes.hotelExterior.loaded,'fully hidden original facades should release');
    assert(rear.vertices<baseline.vertices,'rear should not retain hidden facade buffers');
    assert(rear.textureMiB<baseline.textureMiB,'rear should release hidden graphic textures');
   }console.log('rear crossing',i+1,{...rear,textureDetails:undefined});
   const reachable=await page.evaluate(()=>{const q=window.__zoneQA;return [q.nearSnowWhiteEntrance(14.1,-107.3),!q.blocksWalking(14.1,-107.3),!q.blocksWalking(-31,-106),!q.blocksWalking(-64.5,-111.5),!!q.world.smallWorldRoom.root,!q.world.pirates.portal,!q.world.jungleDock.portal]});assert(reachable.every(Boolean),JSON.stringify(reachable));
   await place(0,-94);await waitFrame();if(!i&&!process.env.NO_SCREENSHOTS)await page.screenshot({path:path.join(artifact,'fantasyland-'+mode+'.png'),timeout:120000});
   // Walk across the existing shared district seam, without second loading.
   await place(-30.5,-106,0);await page.keyboard.down('w');await page.waitForFunction(()=>window.__zoneQA.world.player.position.x<-31,{},{timeout:120000});await page.keyboard.up('w');assert.equal(await page.evaluate(()=>window.__zoneQA.stream.busy),false);
   await place(-64.5,-111.5);await waitFrame();assert.equal(await page.evaluate(()=>window.__zoneQA.availableNewShop()?.id),'imports');if(!i&&!process.env.NO_SCREENSHOTS)await page.screenshot({path:path.join(artifact,'small-world-'+mode+'.png'),timeout:120000});
   await place(0,-85.9,-Math.PI/2);await page.keyboard.down('w');await page.waitForFunction(()=>window.__zoneQA.stream.busy||!window.__zoneQA.stream.loaded,{},{timeout:120000});await page.keyboard.up('w');
   await page.waitForFunction(()=>!window.__zoneQA.stream.loaded&&!window.__zoneQA.stream.busy,{},{timeout:180000});await waitFrame();const returned=await page.evaluate(snapshot);console.log('returned',{...returned,textureDetails:undefined});
   // Front scopes are deliberately disposed on compact devices. Their rebuilt
   // textures have new Babylon IDs. Compare the full multiset, including copies.
   const residentTextures=s=>s.textureDetails.filter(t=>t.width*t.height>64)
    .map(t=>JSON.stringify([t.name,t.width,t.height,t.internal])).sort();
   assert.deepEqual(residentTextures(returned),residentTextures(baseline),'changed texture inventory after return');
   assert(!returned.lost);
   for(const k of ['meshes','geometries','materials','vertices','textureMiB'])assert.equal(returned[k],baseline[k],k+' not released');if(i===0)globalTextureWrappers=returned.textures;else assert(returned.textures<=globalTextureWrappers,'tiny wrappers grow across repeated rear loads');
   await place(0,-87.75);await waitFrame();
  }
  if(process.env.QA_GUIDE_EVICTION==='1'&&mode==='iphone'){
   // Visit an existing lazy front cast placement then use the normal castle
   // movement seam. No account, purchases or production data are touched.
   await place(-4,81);await page.waitForFunction(()=>window.__zoneQA.world.parkGuides.some(g=>g.id==='arrival'&&g.zoneGuideResources),{},{timeout:120000});
   const withGuide=await page.evaluate(snapshot);assert(withGuide.vertices>baseline.vertices);
   await place(0,-87.75);await page.locator('#renderCanvas').focus();await page.keyboard.down('w');
   await page.waitForFunction(()=>window.__zoneQA.stream.busy||window.__zoneQA.stream.loaded,{},{timeout:120000});await page.keyboard.up('w');
   await page.waitForFunction(()=>window.__zoneQA.stream.loaded&&!window.__zoneQA.stream.busy,{},{timeout:180000});
   assert(await page.evaluate(()=>!window.__zoneQA.world.parkGuides.some(g=>g.id==='arrival')&&window.__zoneQA.world.pendingParkGuides.some(g=>g.id==='arrival')));
   await place(0,-85.9,-Math.PI/2);await page.keyboard.down('w');await page.waitForFunction(()=>window.__zoneQA.stream.busy||!window.__zoneQA.stream.loaded,{},{timeout:120000});await page.keyboard.up('w');
   await page.waitForFunction(()=>!window.__zoneQA.stream.loaded&&!window.__zoneQA.stream.busy,{},{timeout:180000});await waitFrame();
   const evicted=await page.evaluate(snapshot);for(const k of ['meshes','geometries','materials','vertices','textureMiB'])assert.equal(evicted[k],baseline[k],k+' guide resources retained');
   assert(!evicted.lost);console.log('PASS lazy guide allocation evicted at actual castle seam and requeued for next visit');
  }
  if(mode==='iphone'){
   assert.equal(await page.evaluate(()=>__zoneQA.world.arrivalStream.loaded),false);
   await place(0,33);
   await page.waitForFunction(()=>__zoneQA.world.arrivalStream.loaded);
   await waitFrame();
   assert(await page.evaluate(()=>__zoneQA.world.scene.getTransformNodeByName('fantasia-gardens')?.getChildMeshes().length>0));
   console.log('PASS arrival garden restored');
  }
  if(process.env.QA_COMBINED_EXIT==='1'&&mode==='iphone'){
   // After the seam has released and rebuilt the front hotel and facades,
   // exercise both updated real shop UI paths on the restored scene.
   for(const room of [{key:'lobby',entry:[-33.2,57],id:'#hotel-lobby-action',x:160,z:8.25},{key:'emporium',entry:[11.7,7.8],id:'#emporium-action',x:440,z:7.2}]){
    await place(...room.entry);await waitFrame();const button=page.locator(room.id);await button.waitFor({state:'visible'});await button.click();
    await page.waitForFunction(key=>window.__zoneQA.world[key].inside,room.key);await waitFrame();assert(await button.isHidden(),'exit hidden at spawn');
    await page.evaluate(({x,z})=>{const q=window.__zoneQA;q.releaseAllControls();q.world.player.position.set(x,0,z);q.world.player.rotation.y=Math.PI;},{x:room.x,z:room.z});await waitFrame();assert(await button.isHidden(),'exit hidden when facing away');
    await page.evaluate(()=>window.__zoneQA.world.player.rotation.y=0);await button.waitFor({state:'visible'});await button.click();await page.waitForFunction(key=>!window.__zoneQA.world[key].inside,room.key);await waitFrame();assert(!(await page.evaluate(snapshot)).lost);console.log('PASS restored '+room.key+' directional exit after two land round trips');
   }
  }
  assert.deepEqual(errors,[]);console.log('PASS actual '+mode+' '+(useWebKit?'WebKit':'Chromium')+' game land seam, whole-land continuous travel, reachable attractions, exact resident release and no context loss');
 }catch(e){console.error(e);await page.screenshot({path:path.join(artifact,'failure-'+mode+'.png'),timeout:20000}).catch(()=>{});process.exitCode=1;}finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1)});
