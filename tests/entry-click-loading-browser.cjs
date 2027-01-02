/* Local-only browser QA: actual title form, simulated isolated auth and read-only
   profile responses. No requests go to the production service. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),artifact=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-output')),bundle=process.env.BABYLON_JS;
if(!bundle||!fs.existsSync(bundle))throw Error('Set BABYLON_JS');fs.mkdirSync(artifact,{recursive:true});
const MIME={'.js':'text/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.mp3':'audio/mpeg'};
const profile={avatar:{name:'Synthetic Entry QA',starter:'park',gender:'female',face:'oval',hairStyle:'long',hat:'fireworks champion hat',outfitStyle:'fantasy sorcerer tunic',bottoms:'fantasy indigo trousers',outfit:'#b02132',trousers:'#303b4a'},coins:765,pins:['medieval-magic-mickey-knight-pin'],displayedPins:['medieval-magic-mickey-knight-pin'],favoritePins:['medieval-magic-mickey-knight-pin'],ownedItems:['wear:fireworks-champion-hat','wear:sir-mickeys-sorcerer-hat','wear:sir-mickeys-sorcerer-tunic','wear:sir-mickeys-sorcerer-trousers','medieval-magic-mickey-knight-pin'],discoveries:[],meetGreetings:[],version:1,activePin:null};
const SDK=`const sleep=ms=>new Promise(r=>setTimeout(r,ms));let session=null,profileReads=0;const result=data=>({data,error:null});export function createClient(){window.__qaAuthClientCount=(window.__qaAuthClientCount||0)+1;return {auth:{getSession:async()=>result({session}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),signInWithPassword:async({password})=>{await sleep(2400);if(password==='wrong')return {data:null,error:{code:'invalid_credentials'}};session={user:{id:'b8c20000-0000-4000-8000-000000000009',email:'qa@example.test'},access_token:'local-qa'};return result({session});}},rpc:async(name,args)=>{if(name==='vk_get_profile'){await sleep(1700);if(++profileReads===1)return {data:null,error:{code:'temporary_failure'}};return result(${JSON.stringify(profile)});}if(name==='vk_social_sync'||name==='vk_social_room_sync')return result({self:{id:session?.user?.id,nickname:'Synthetic Entry QA'},peers:[],messages:[],friends:[],directory:[],profileVersion:1});return result([]);}}}`;
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root)||!fs.existsSync(p))return res.writeHead(404).end();res.setHeader('Content-Type',MIME[path.extname(p)]||'application/octet-stream');if(p===path.join(root,'game.js'))return res.end(fs.readFileSync(p,'utf8')+'\nwindow.__entryQA={world,state,engine,blocksWalking,safeGraphics,lobbyRoom,lobbyReturn,applyAvatarAppearance,releaseAllControls,worldControlsAvailable,stream:fantasylandStreaming,get entered(){return worldEntered},get onlineProfile(){return onlineProfile},get sceneRecoveryError(){return sceneRecoveryError}};');res.end(fs.readFileSync(p));});
const stats=()=>{const q=window.__entryQA,s=q.world.scene,h=q.world.lobby,p=q.world.player.position,fr=q.world.scene.getTransformNodeByName('park-landscape-horizon'),room=q.lobbyRoom;
 const intruders=(fr?.getChildMeshes()||[]).filter(m=>{m.computeWorldMatrix(true);const b=m.getBoundingInfo().boundingBox;return b.maximumWorld.x>room.x-room.halfW+.25&&b.minimumWorld.x<room.x+room.halfW-.25&&b.maximumWorld.z>room.z-room.halfD+.25&&b.minimumWorld.z<room.z+room.halfD-.25&&b.maximumWorld.y>.2&&b.minimumWorld.y<room.height;});
 let crossing=0;for(const m of intruders){const v=m.getVerticesData(BABYLON.VertexBuffer.PositionKind),mat=m.getWorldMatrix();for(let i=0;i<v.length;i+=3){const t=BABYLON.Vector3.TransformCoordinates(BABYLON.Vector3.FromArray(v,i),mat);if(t.x>room.x-room.halfW+.36&&t.x<room.x+room.halfW-.36&&Math.abs(t.z-room.z)<room.halfD-.36&&t.y>.3&&t.y<room.height-.2)crossing++;}}
 const parts=q.world.avatarParts.meshes||[];return {pos:p.asArray(),inside:h.inside,root:!!h.root,coins:q.state.coins,gate:q.state.gateOpened,hat:q.state.avatar.hat,hair:q.state.avatar.hairStyle,appearance:JSON.stringify(q.state.avatar),compact:q.safeGraphics(),lost:!!q.engine._contextWasLost,
 intruders:intruders.map(m=>({name:m.name,mask:m.layerMask})),crossing,visibleIntruders:intruders.filter(m=>m.layerMask!==0&&m.isEnabled()).length,roomMeshes:h.root?.getChildMeshes().filter(m=>m.layerMask!==0&&m.isEnabled()).length||0,
 avatarMeshes:parts.filter(m=>m.layerMask!==0&&m.isEnabled()).length,cap:parts.find(m=>m.name==='avatar-hair-cap')?.isEnabled(),activeHair:parts.filter(m=>m.metadata?.portraitHair&&m.isEnabled()).map(m=>({name:m.name,champion:!!m.metadata.championOnly,baked:!!m.metadata.bakedByBlender})),hatMeshes:parts.filter(m=>m.metadata?.fireworksChampionHat&&m.isEnabled()).length,meshes:s.meshes.length,materials:s.materials.length,textures:s.textures.length};};

(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;let browser;
try{browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const [id,options] of Object.entries({mobile:{viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1'},desktop:{viewport:{width:1280,height:800},deviceScaleFactor:1}})){
 if(process.env.QA_MODE&&id!==process.env.QA_MODE)continue;
 const ctx=await browser.newContext(options),errors=[],requests=[];let graphicsRequests=0;
 await ctx.route('**/*',async r=>{const u=r.request().url();requests.push(u);if(u.startsWith(base))return r.continue();if(u==='https://cdn.babylonjs.com/babylon.js'){graphicsRequests++;await new Promise(done=>setTimeout(done,1200));if(graphicsRequests===1)return r.abort();return r.fulfill({body:fs.readFileSync(bundle),contentType:'text/javascript'});}if(u.includes('@supabase/supabase-js'))return r.fulfill({body:SDK,contentType:'text/javascript'});if(u.includes('/rest/v1/rpc/vk_active_player_count'))return r.fulfill({body:'0',contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'apikey,content-type,authorization'}});if(u.startsWith('https://fonts.googleapis.com/'))return r.fulfill({body:'',contentType:'text/css'});return r.abort();});
 await ctx.addInitScript(()=>{window.__loadingStages=[];const start=()=>{const el=document.getElementById('loading');if(!el)return false;new MutationObserver(()=>{const stage=el.dataset.phase;if(!window.__loadingStages.some(x=>x.phase===stage&&x.detail===el.querySelector('small').textContent)){const item={phase:stage,detail:el.querySelector('small').textContent,value:Number(el.querySelector('[role=progressbar]').getAttribute('aria-valuenow'))};window.__loadingStages.push(item);console.log('[vk-entry-qa]',JSON.stringify(item));}}).observe(el,{subtree:true,attributes:true,childList:true,characterData:true});return true;};if(!start())document.addEventListener('DOMContentLoaded',start);});
 const page=await ctx.newPage();page.setDefaultTimeout(180000);page.on('pageerror',e=>errors.push(e.message));page.on('crash',()=>errors.push('page crash'));page.on('console',m=>{if(m.type()==='warning'||m.type()==='error'||m.text().includes('[vk-entry-qa]'))console.log(id,m.type(),m.text().slice(0,180));});
 const shot=async name=>page.screenshot({path:path.join(artifact,id+'-'+name+'.png'),timeout:180000});
 try{
  console.log(id,'opening local title');await page.goto(base+'/',{waitUntil:'domcontentloaded',timeout:90000});
  await page.waitForFunction(()=>!document.getElementById('portal-sign-in').disabled);
  const noWorld=async()=>{assert.equal(await page.evaluate(()=>({game:!!window.__entryQA,engine:!!globalThis.BABYLON,overlay:!document.getElementById('loading').classList.contains('hidden')})).then(x=>x.game||x.engine||x.overlay),false);assert(!requests.some(u=>u.includes('cdn.babylonjs.com')||/\/game\.js(?:\?|$)|\.glb(?:\?|$)/.test(u)));};
  await noWorld();await shot('title-before-click');
  await page.locator('[data-portal=news]').first().click();await page.locator('#portal-dialog[open]').waitFor();assert.match(await page.locator('#portal-dialog-title').textContent(),/Park News/i);await page.locator('#portal-dialog-close').click();await noWorld();
  await page.locator('#open-settings').click();await page.locator('#settings[open]').waitFor();await page.locator('#close-settings').click();await noWorld();
  console.log(id,'portal ready with no game assets');
  for(const pw of ['wrong','correct']){
   await page.locator('#portal-email').fill('qa@example.test');await page.locator('#portal-password').fill(pw);await page.locator('#portal-sign-in').click();
   await page.waitForFunction(()=>document.getElementById('portal-sign-in').disabled);
   await noWorld();
   if(pw==='wrong'){await page.waitForFunction(()=>!document.getElementById('portal-sign-in').disabled);assert.match(await page.locator('#portal-auth-message').textContent(),/sign|password|email/i);}
  }
  await page.waitForFunction(()=>document.getElementById('click-to-play').textContent==='Retry Profile'&&!document.getElementById('click-to-play').disabled);
  await noWorld();await page.locator('#click-to-play').click();await page.waitForFunction(()=>document.getElementById('click-to-play').textContent==='Enter Online Park'&&!document.getElementById('click-to-play').disabled);
  await noWorld();await shot('authenticated-title-before-entry');assert.equal(await page.evaluate(()=>window.__qaAuthClientCount),1);
  // Simulated graphics download failure after an explicit Enter Park action:
  // the same title/account remains usable and retry needs no re-sign-in.
  await page.locator('#click-to-play').click();await page.waitForFunction(()=>document.getElementById('loading').dataset.phase==='entry'&&!document.getElementById('loading').classList.contains('hidden'));
  await page.waitForFunction(()=>document.getElementById('loading').classList.contains('hidden')&&document.getElementById('splash-note').textContent.includes('retry')&&!document.getElementById('click-to-play').disabled);
  assert.equal(graphicsRequests,1);assert.equal(await page.evaluate(()=>window.__qaAuthClientCount),1);assert(!requests.some(u=>/\/game\.js(?:\?|$)/.test(u)));
  if(process.env.QA_PORTAL_ONLY==='1'){assert.deepEqual(errors,[]);console.log('PASS lightweight portal, inline auth/profile retry and failed graphics recovery before any 3D');continue;}
  await page.locator('#click-to-play').click();await page.waitForFunction(()=>document.getElementById('loading').dataset.phase==='entry'&&!document.getElementById('loading').classList.contains('hidden'));
  const entryStyle=await page.evaluate(()=>{const e=document.getElementById('loading'),a=e.querySelector('.castle-loading-art'),b=e.querySelector('.castle-loading-caption');return {background:getComputedStyle(a).backgroundImage,size:getComputedStyle(a).backgroundSize,caption:getComputedStyle(b).backgroundColor,track:getComputedStyle(e.querySelector('.castle-loading-track')).height,artRect:[a.clientWidth,a.clientHeight],title:b.querySelector('strong').textContent};});
  await shot('entry-after-click');assert.equal(entryStyle.title,'Entering the Esplanade');assert(entryStyle.background.includes('snow-white-open.webp'));
  console.log(id,'actual park boot starts only after explicit entry and graphics retry');
  await page.waitForFunction(()=>window.__entryQA?.entered&&document.getElementById('loading').classList.contains('hidden'),{},{timeout:180000});assert.equal(await page.evaluate(()=>!!__entryQA.sceneRecoveryError),false);
  assert.equal(await page.evaluate(()=>window.__qaAuthClientCount),1);assert.equal(await page.evaluate(()=>__entryQA.onlineProfile.coins),765);
  await page.evaluate(()=>{const {world}=__entryQA;world.camera.inertialAlphaOffset=0;world.camera.inertialBetaOffset=0;});
  assert.equal(await page.evaluate(()=>__entryQA.state.avatar.name),'Synthetic Entry QA');
  const info=await page.evaluate(()=>{const {world,state,blocksWalking}=__entryQA;return {coins:state.coins,position:world.player.position.asArray(),closed:!world.village,wall:!!world.scene.getTransformNodeByName('disney-village-closed-entrance'),old:world.scene.transformNodes.filter(m=>/disney-village-(architecture|route)|rock-cafe|resort-village-landmark/.test(m.name)).map(m=>m.name),gate:!!world.admission,hotel:!!world.hasHotel,blocked:blocksWalking(40,122),approach:blocksWalking(37.5,122),stages:window.__loadingStages};});
  assert(info.closed&&info.wall&&info.gate&&info.hotel&&info.blocked&&!info.approach);assert.equal(info.coins,765);assert.deepEqual(info.old,[]);assert(info.position[0]===0&&info.position[2]===123);
  assert(!info.stages.some(x=>x.phase==='auth'||x.phase==='profile'||x.phase==='boot'));const stages=info.stages.filter(x=>x.phase==='entry').map(x=>x.value);assert([24,43,62,79,92,96].every(n=>stages.includes(n)));assert.equal(graphicsRequests,2);info.entryStyle=entryStyle;
  await shot('esplanade-entry');
  // Position the test camera on the approach, then exercise the real movement boundary.
  const wallFrame=await page.evaluate(()=>{const {world}=__entryQA,c=world.camera;const prior=world.scene.getFrameId();world.player.position.set(33.5,0,122);c.target.set(36,1.5,122);c.alpha=Math.PI-.12;c.beta=1.35;c.radius=11;c.inertialAlphaOffset=c.inertialBetaOffset=c.inertialRadiusOffset=0;return prior;});
  await page.waitForFunction(n=>__entryQA.world.scene.getFrameId()>n+3,wallFrame,{timeout:90000});
  await shot('disney-village-closure');
  assert(!requests.some(u=>/\/models\/rock-cafe\/|\/models\/disney-village\/(route|village)\.js|landmarks\.glb/.test(u)),'closed Village asset downloaded');
  // Actual keyboard/virtual joystick input cannot cross the boundary, and
  // the same path remains available for returning to the Esplanade.
  await page.evaluate(()=>{const {world}=__entryQA;world.player.position.set(37,0,122);world.camera.alpha=Math.PI;world.camera.inertialAlphaOffset=0;});
  const drive=async(forward,predicate)=>{
   if(id==='mobile'){
    const b=await page.locator('#stick').boundingBox();assert(b);const x=b.x+b.width/2,y=b.y+b.height/2;
    await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x,y+(forward?-1:1)*b.width*.4);
   }else{await page.locator('#renderCanvas').focus();await page.keyboard.down(forward?'w':'s');}
   try{await page.waitForFunction(predicate,{},{timeout:90000});if(forward){const f=await page.evaluate(()=>__entryQA.world.scene.getFrameId());await page.waitForFunction(n=>__entryQA.world.scene.getFrameId()>n+12,f,{timeout:90000});}}
   finally{if(id==='mobile')await page.mouse.up();else await page.keyboard.up(forward?'w':'s');}
  };
  await drive(true,()=>__entryQA.world.player.position.x>39.05);
  const near=await page.evaluate(()=>__entryQA.world.player.position.x);assert(near<=39.45);
  await drive(false,()=>__entryQA.world.player.position.x<37.6);
  // Same actual authenticated session and retained pre-existing purchases:
  // enter the hotel from the legal pre-gate return point, verify old world
  // overlap isolation while moving, then restore world and original wardrobe.
  await page.evaluate(()=>{const q=window.__entryQA;q.releaseAllControls();q.state.gateOpened=false;q.world.player.position.set(q.lobbyReturn.x,0,q.lobbyReturn.z);q.world.camera.target.set(q.lobbyReturn.x,1.5,q.lobbyReturn.z);q.world.camera.alpha=Math.PI/2;q.world.camera.beta=1.35;q.world.camera.radius=7;});
  await page.locator('#hotel-lobby-action').waitFor({state:'visible'});const origin=await page.evaluate(stats);assert.equal(origin.hair,'long');assert.equal(origin.hat,'fireworks champion hat');assert.equal(origin.hatMeshes,8);assert.equal(origin.coins,765);assert(!origin.gate);
  const beforeOwned=await page.evaluate(()=>({owned:[...__entryQA.state.ownedItems],pins:[...__entryQA.state.pins],displayed:[...__entryQA.state.displayedPins]}));
  assert(beforeOwned.owned.includes('wear:sir-mickeys-sorcerer-hat'));assert(beforeOwned.owned.includes('wear:sir-mickeys-sorcerer-tunic'));assert(beforeOwned.pins.includes('medieval-magic-mickey-knight-pin'));
  const waitFrame=async()=>{const f=await page.evaluate(()=>__entryQA.world.scene.getFrameId());await page.waitForFunction(n=>__entryQA.world.scene.getFrameId()>n+1,f);};
  await page.locator('#hotel-lobby-action').click();await page.waitForFunction(()=>__entryQA.world.lobby.inside);await waitFrame();const entry=await page.evaluate(stats);
  assert(entry.inside&&entry.root&&entry.roomMeshes>0&&entry.avatarMeshes>0&&entry.crossing>0);assert.equal(entry.visibleIntruders,0);
  await page.locator('#renderCanvas').focus();await page.keyboard.down('w');await page.waitForFunction(()=>__entryQA.world.player.position.z<4.7);await page.keyboard.up('w');
  await page.evaluate(()=>{const q=__entryQA,c=q.world.camera;c.alpha=0;c.beta=1.4;c.radius=3.8;q.world.lobby.desiredRadius=3.8;q.world.lobby.lastCameraRadius=3.8;});await waitFrame();
  const side=await page.evaluate(stats);assert(side.activeHair.some(m=>m.champion&&m.name.includes('champion-cap')));assert.equal(side.cap,false);await shot('hotel-and-champion-hair');console.log('PASS hotel isolation and champion hairstyle',JSON.stringify(side));
  // Use already-owned Sorcerer hat/saved outfit in real avatar rig; no extra purchases.
  const costume=await page.evaluate(()=>{const q=__entryQA,old=q.state.avatar.hat;q.state.avatar.hat='fantasy pointed hat';q.applyAvatarAppearance();const active=q.world.avatarParts.meshes.filter(m=>m.isEnabled()&&m.metadata?.fantasyStyle).map(m=>m.metadata.fantasyStyle);q.state.avatar.hat=old;q.applyAvatarAppearance();return active;});
  assert(costume.includes('hat:fantasy pointed hat')&&costume.includes('top:fantasy sorcerer tunic'));
  await page.evaluate(()=>{const q=__entryQA;q.state.avatar.hat='none';q.applyAvatarAppearance();});await waitFrame();const noHat=await page.evaluate(stats);assert.equal(noHat.hatMeshes,0);assert(!noHat.activeHair.some(m=>m.champion));
  await page.evaluate(()=>{const q=__entryQA;q.state.avatar.hairStyle='long curls';q.state.avatar.hat='fireworks champion hat';q.applyAvatarAppearance();});await waitFrame();const curls=await page.evaluate(stats);assert(curls.activeHair.some(m=>m.champion));assert.equal(curls.hatMeshes,8);
  await page.evaluate(()=>{const q=__entryQA;q.state.avatar.hairStyle='long';q.applyAvatarAppearance();});await waitFrame();
  await page.evaluate(()=>{const q=__entryQA;q.releaseAllControls();q.world.player.position.set(160,0,8.25);q.world.player.rotation.y=0;});await waitFrame();await page.locator('#hotel-lobby-action').waitFor({state:'visible'});await page.locator('#hotel-lobby-action').click();await page.waitForFunction(()=>!__entryQA.world.lobby.inside&&__entryQA.worldControlsAvailable());await waitFrame();
  const exit=await page.evaluate(stats);assert(Math.hypot(exit.pos[0]-origin.pos[0],exit.pos[2]-origin.pos[2])<.25);assert.equal(exit.coins,origin.coins);assert.equal(exit.appearance,origin.appearance);assert.deepEqual(exit.intruders,origin.intruders);if(id==='mobile')assert(!exit.root);
  assert.deepEqual(await page.evaluate(()=>({owned:[...__entryQA.state.ownedItems],pins:[...__entryQA.state.pins],displayed:[...__entryQA.state.displayedPins]})),beforeOwned);assert(!exit.lost);
  info.hotelRegression={origin,entry,side,noHat,curls,exit,costume,beforeOwned};console.log('PASS hotel exit, old scene restored, preserved 0049 costume and pin ownership, balance unchanged');
  // Actual Fantasyland seam still uses its independent old transition
  // template; compare rendered style and capture the genuine active overlay.
  await page.evaluate(()=>{const q=__entryQA;q.releaseAllControls();q.state.gateOpened=true;q.world.player.position.set(0,0,-87.75);q.world.camera.target.set(0,1.5,-87.75);q.world.camera.alpha=Math.PI/2;q.world.camera.beta=1.35;q.world.camera.radius=7;});
  await page.locator('#renderCanvas').focus();await page.keyboard.down('w');
  await page.waitForFunction(()=>__entryQA.stream.busy&&!document.getElementById('castle-zone-loading').classList.contains('hidden'),{},{timeout:180000});
  await page.keyboard.up('w');
  const zoneStyle=await page.evaluate(()=>{const e=document.getElementById('castle-zone-loading'),a=e.querySelector('.castle-loading-art'),b=e.querySelector('.castle-loading-caption');return {background:getComputedStyle(a).backgroundImage,size:getComputedStyle(a).backgroundSize,caption:getComputedStyle(b).backgroundColor,track:getComputedStyle(e.querySelector('.castle-loading-track')).height,artRect:[a.clientWidth,a.clientHeight],title:b.querySelector('strong').textContent};});
  await shot('actual-fantasyland-transition');assert(zoneStyle.title==='Entering Fantasyland'||zoneStyle.title==='Fantasyland Station');assert.deepEqual({...zoneStyle,title:null},{...entryStyle,title:null});
  await page.waitForFunction(()=>__entryQA.stream.loaded&&!__entryQA.stream.busy&&document.getElementById('castle-zone-loading').classList.contains('hidden'),{},{timeout:180000});
  assert.equal(await page.evaluate(()=>__entryQA.state.coins),765);info.zoneStyle=zoneStyle;
  console.log('PASS actual separate Fantasyland transition same art, caption and progress style; world loaded');
  assert.deepEqual(errors,[]);
  console.log('PASS',id,JSON.stringify(info));fs.writeFileSync(path.join(artifact,id+'-report.json'),JSON.stringify(info,null,2));
 }catch(error){console.error(id,'diagnostic',await page.evaluate(()=>({note:document.getElementById('splash-note')?.textContent,stage:document.getElementById('loading')?.dataset.phase,accountState:document.getElementById('account-state')?.textContent,stages:window.__loadingStages,hasWorld:!!window.__entryQA})).catch(()=>null));await shot('diagnostic').catch(()=>{});throw error;}finally{await ctx.close();}
}
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1});
