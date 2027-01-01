// Real park entry and real WebGL scene, deterministic synthetic social
// packets. No production connections/accounts. Baseline uses the exact
// unpruned wardrobe code path with identical graphics and poses.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),bundle=process.env.BABYLON_JS,out=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-peer-residency'));
fs.mkdirSync(out,{recursive:true});if(!bundle||!fs.existsSync(bundle))throw Error('Set BABYLON_JS');
const MIME={'.js':'text/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(f.endsWith('/')||f===root)f=path.join(f,'index.html');if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',MIME[path.extname(f)]||'application/octet-stream');let data=fs.readFileSync(f);if(f===path.join(root,'game.js'))data=Buffer.concat([data,Buffer.from('\nwindow.__peerQA={world,state,engine,worldControlsAvailable,releaseAllControls,createPeerAvatar,createSocialPresence,get studio(){return studio}};')]);res.end(data);});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port,desktop=process.argv[2]==='desktop',mode=desktop?'desktop':'mobile';
 let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const ctx=await browser.newContext(desktop?{viewport:{width:1280,height:800},deviceScaleFactor:1}:{viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1'});
 await ctx.addInitScript(()=>{sessionStorage.setItem('vk-webgl-recovered','1');localStorage.setItem('vk-settings-v1',JSON.stringify({resolution:'0.6',shadows:false,distance:'9',musicVolume:'0'}));localStorage.setItem('vk-avatar',JSON.stringify({starter:'park',name:'Synthetic Peer QA',gender:'male',face:'oval',hairStyle:'classic'}));});
 await ctx.route('**/*',r=>{const u=r.request().url();if(u.startsWith(origin+'/'))return r.continue();if(u==='https://cdn.babylonjs.com/babylon.js')return r.fulfill({body:fs.readFileSync(bundle),contentType:'text/javascript'});return r.abort();});
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('pageerror',e.message)});page.on('crash',()=>errors.push('page crashed'));page.on('console',m=>{if(m.type()==='warning'&&/peer|Avatar|WebGL/i.test(m.text()))console.log(m.text().slice(0,200))});
 page.setDefaultTimeout(180000);await page.goto(origin+'/?guestLab=1',{waitUntil:'domcontentloaded',timeout:180000});await page.locator('#click-to-play').click();await page.waitForFunction(()=>window.__peerQA?.worldControlsAvailable()&&__peerQA.studio,{},{timeout:180000});console.log('PASS actual park entry',mode);
 await page.evaluate(()=>{
  const q=__peerQA,w=q.world;q.releaseAllControls();w.player.position.set(0,0,94);w.player.rotation.y=0;
  w.camera.target.set(0,1.6,99);w.camera.alpha=-Math.PI/2;w.camera.beta=1.35;w.camera.radius=14;
  q.engine.stopRenderLoop();w.camera.getViewMatrix(true);
  const id=i=>'12345678-1234-4123-8123-'+String(i).padStart(12,'0');
  const values=[
   {x:-1.4,z:107.3,look:{gender:'male',hairStyle:'classic',outfitStyle:'varsity',bottoms:'jeans',shoes:'trainers'}},
   {x:1.7,z:107.7,look:{gender:'female',face:'heart',hairStyle:'long curls',hat:'fireworks champion hat',outfitStyle:'fantasy sorcerer tunic',bottoms:'cargo trousers',shoes:'boots'}},
   {x:-3.2,z:104,look:{gender:'male',face:'angular',hairStyle:'high curls',hat:'stitch ears',outfitStyle:'letter',bottoms:'shorts',shoes:'high tops',beard:'short boxed beard'}},
   {x:3.2,z:104,look:{gender:'female',face:'round',hairStyle:'bun',hat:'pirate tricorn',outfitStyle:'breton',bottoms:'skirt',shoes:'trainers'}},
   {x:-1.5,z:102.2,look:{gender:'female',hairStyle:'long',outfitStyle:'royal',bottoms:'jeans',shoes:'trainers'}},
   {x:1.2,z:101.5,look:{gender:'male',hairStyle:'taper fade',outfitStyle:'hoodie',bottoms:'jeans',shoes:'trainers'}},
   {x:-4.4,z:101,look:{gender:'male',hairStyle:'buzz cut',outfitStyle:'sweater',bottoms:'shorts',shoes:'high tops'}},
   {x:4.5,z:101,look:{gender:'female',hairStyle:'bob',outfitStyle:'varsity',bottoms:'jeans',shoes:'trainers'}}
  ];
  values.forEach(v=>{v.z=204-v.z;v.look.name="QA Guest";});
  const pins=['castle-pin','cafe-pin','dragons-lair-pin','medieval-magic-mickey-knight-pin','fireworks-gold-medal'];
  const s=w.scene,e=q.engine;
  const sum=(ms,f)=>ms.reduce((n,m)=>n+f(m),0);
  const sceneTextureBytes=()=>{const used=new Set();let b=0;for(const t of s.textures){const it=t._texture;if(!it||used.has(it))continue;used.add(it);const z=t.getSize();b+=z.width*z.height*4*(it.generateMipMaps?4/3:1);}return b;};
  const snapshot=()=>({meshes:s.meshes.length,vertices:sum(s.meshes,m=>m.getTotalVertices()),triangles:sum(s.meshes,m=>m.getTotalIndices()/3),materials:s.materials.length,textures:s.textures.length,textureMiB:sceneTextureBytes()/1048576,geometries:s.geometries.length,lights:s.lights.length,lost:!!e._contextWasLost});
  const frame={position:{x:0,y:0,z:94},visible:true,gateOpened:true,yaw:0,dt:.016,scene:s};
  const settle=()=>new Promise(r=>setTimeout(r,20));
  const render=()=>{e.beginFrame();s.render();e.endFrame();};
  q.runCrowd=async(n,fixed,compact)=>{
   let t=0,rigs=[],current=values.slice(0,n),favorites=[];
   const client={rpc:async(name,args)=>{
    if(name==='vk_social_sync')return {data:{self:{id:id(0),nickname:'QA Self'},peers:current.map((v,i)=>({id:id(i+1),nickname:'QA Guest '+(i+1),position:{x:v.x,y:0,z:v.z},yaw:Math.PI,look:v.look})),messages:[],friends:[],directory:[{id:id(99),nickname:'Other Area'}]}};
    if(name==='vk_social_peer_profile'){favorites.push(args.p_player_id);const v=current.find((_v,i)=>id(i+1)===args.p_player_id);return {data:{status:'ok',id:args.p_player_id,nickname:'QA Guest',look:v?.look||{},favoritePins:pins,tradeOfferPins:['cafe-pin']}};}
    throw Error('Unexpected local RPC '+name);
   }};
   await s.whenReadyAsync();render();render();await settle();
   const textureBaseline=new Set(s.textures);
   const before=snapshot();
   const controller=q.createSocialPresence({client,user:{id:id(0)},world:w,now:()=>t,compact,autoHeartbeat:false,peerFavorites:true,rigFactory:(sc,look,onPick,opt)=>{const rig=q.createPeerAvatar(sc,look,onPick,{...opt,studio:q.studio,fixedAppearance:fixed});rigs.push(rig);return rig;}});
   controller.update(frame);await settle();for(let i=0;i<n+8;i++){t+=600;controller.update(frame);await settle();}
   // Give actual same-origin art decode a chance to settle.
   for(let i=0;i<70;i++){const enabled=rigs.filter(r=>r.highDetail).every(r=>r.root.getChildMeshes().filter(m=>m.name.startsWith('collector-favorite-pin-')&&m.isEnabled()).length===5);if(enabled)break;await settle();}
   const ms=rigs.flatMap(r=>r.root.getChildMeshes()),active=ms.filter(m=>m.isEnabled()),counts={peers:rigs.length,high:rigs.filter(r=>r.highDetail).length,meshes:ms.length,active:active.length,vertices:sum(ms,m=>m.getTotalVertices()),activeVertices:sum(active,m=>m.getTotalVertices()),triangles:sum(ms,m=>m.getTotalIndices()/3),favoriteMeshes:active.filter(m=>m.name.startsWith('collector-favorite-pin-')).length};
   const filled=active.find(m=>m.name.startsWith('collector-favorite-pin-'))?.material?.diffuseTexture?.getContext?.()?.getImageData(0,0,96,128).data;
   const pinPixels=filled?Array.from(filled).filter((v,i)=>i%4===3&&v>0).length:0;
   // Same peer positions, same matrices, actual scene and draw calls.
   // gl.finish is a consistent software-GPU end-of-frame barrier.
   await s.whenReadyAsync();render();render();
   const times=[];
   for(let i=0;i<Number(window.__qaFrameSamples||8);i++){const start=performance.now();render();e._gl?.finish?.();times.push(performance.now()-start);}
   const resident=snapshot(),capture=e.getRenderingCanvas().toDataURL('image/png');
   const collision=controller.blocksMove({x:-1.4,y:0,z:95.7},{x:-1.4,y:0,z:96.7},{gateOpened:true,scene:s});
   const target=controller.getMagicTarget(id(1));if(target){target.pose(650,false);render();}
   const magic=!!target&&!!target.root;
   controller.update({visible:false});await settle();controller.destroy();const after=snapshot();
   const extraTextures=s.textures.filter(x=>!textureBaseline.has(x)).map(x=>x.name);
   return {counts,before,resident,after,times,collision,magic,pinPixels,favorites,extraTextures,cap:capture};
  };
 });
 const report={mode,results:[]};for(const n of (process.env.QA_COUNTS||"1,4,8").split(",").map(Number)){
   const pair={n};for(const fixed of [false,true]){
    const label=fixed?'after':'before';console.log('Measuring',mode,n,label);
    const data=await page.evaluate(({n,fixed,compact})=>__peerQA.runCrowd(n,fixed,compact),{n,fixed,compact:!desktop});
    fs.writeFileSync(path.join(out,mode+'-'+n+'-'+label+'.png'),Buffer.from(data.cap.split(',')[1],'base64'));delete data.cap;
    assert.equal(data.counts.peers,n);assert.equal(data.counts.favoriteMeshes,data.counts.high*5);assert(data.pinPixels>100&&data.collision&&data.magic&&!data.resident.lost);
    assert.equal(data.after.meshes,data.before.meshes);assert.equal(data.after.materials,data.before.materials);assert.equal(data.after.textures,data.before.textures,JSON.stringify(data.extraTextures));assert.equal(data.after.vertices,data.before.vertices);
    pair[label]=data;console.log(JSON.stringify({label,counts:data.counts,sceneDelta:{materials:data.resident.materials-data.before.materials,textureMiB:data.resident.textureMiB-data.before.textureMiB},frameMs:data.times}));
   }
   assert.equal(pair.after.counts.active,pair.before.counts.active);assert.equal(pair.after.counts.activeVertices,pair.before.counts.activeVertices);assert(pair.after.counts.vertices<pair.before.counts.vertices);assert(pair.after.counts.meshes<pair.before.counts.meshes);
   report.results.push(pair);
 }
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,mode+'-report.json'),JSON.stringify(report,null,2));await ctx.close();console.log('PASS actual park census, render, pin art, collisions, Magic target, room cleanup for 1/4/8',mode);
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
