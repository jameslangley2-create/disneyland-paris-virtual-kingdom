// Real park guest-lab browser regression. The QA server adds a local-only
// observation/position fixture to game.js; neither production source nor
// network requests expose debug state or grant account rewards.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),B=process.env.BABYLON_JS,out=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-hidden-mickey'));
if(!B||!fs.existsSync(B))throw Error('Set BABYLON_JS');fs.mkdirSync(out,{recursive:true});
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.mp3':'audio/mpeg','.wav':'audio/wav','.jpg':'image/jpeg','.bin':'application/octet-stream'};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost');let p=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(u.pathname.endsWith('/'))p=path.join(p,'index.html');
 if(p.startsWith(path.join(root,'models/pins/hidden-mickey-2019')+path.sep)&&!fs.existsSync(p)&&process.env.QA_PIN_ASSETS){const asset=path.join(process.env.QA_PIN_ASSETS,path.basename(p));if(fs.existsSync(asset)){res.setHeader('Content-Type','image/webp');return res.end(fs.readFileSync(asset));}}
 if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile())return res.writeHead(404).end();
 res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');let bytes=fs.readFileSync(p);
 if(p===path.join(root,'game.js'))bytes=Buffer.concat([bytes,Buffer.from('\nwindow.__hmQA={world,state,engine,hiddenMickey,worldControlsAvailable,blocksWalking,releaseAllControls,hiddenMickeyZone,stream:fantasylandStreaming,openHiddenMickeyJournal};')]);
 res.end(bytes);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const mode=process.argv[2]||'mobile',mobile=mode==='mobile';
 const context=await browser.newContext(mobile?{viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1'}:{viewport:{width:1100,height:700},deviceScaleFactor:1});
 await context.addInitScript(()=>{localStorage.setItem('vk-avatar',JSON.stringify({starter:'park',name:'Synthetic Camera QA',gender:'male',face:'oval',hairStyle:'classic'}));localStorage.setItem('vk-settings-v1',JSON.stringify({resolution:'0.6',shadows:false,motion:true,musicVolume:'0'}));});
 await context.route('**/*',route=>{const u=route.request().url();if(u.startsWith(base+'/'))return route.continue();if(u==='https://cdn.babylonjs.com/babylon.js')return route.fulfill({contentType:'text/javascript',body:fs.readFileSync(B)});if(u.includes('@supabase/supabase-js'))return route.fulfill({contentType:'text/javascript',body:'export function createClient(){return {auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async()=>({data:0,error:null})}}'});return route.abort();});
 const page=await context.newPage(),errors=[];page.setDefaultTimeout(180000);page.on('pageerror',e=>{errors.push(e.message);console.error('page error',e.message)});page.on('crash',()=>errors.push('page crash'));page.on('console',m=>{if(m.type()==='warning'||m.type()==='error')console.log('console',m.type(),m.text().slice(0,220));});
 const count=()=>page.evaluate(()=>window.__hmQA.hiddenMickey.progress?.count??0);
 const wallet=()=>page.evaluate(()=>({pins:[...__hmQA.state.pins],coins:__hmQA.state.coins,discoveries:[...__hmQA.state.discoveries]}));
 const waitFrame=async()=>{const f=await page.evaluate(()=>window.__hmQA.world.scene.getFrameId());await page.waitForFunction(n=>window.__hmQA.world.scene.getFrameId()>n,f);};
 const shot=async label=>{await page.screenshot({path:path.join(out,mode+'-'+label+'.png'),timeout:120000});};
 const qInfo=()=>page.evaluate(()=>({cam:__hmQA.world.scene.activeCamera?.name,markCount:__hmQA.world.scene.meshes.filter(m=>m.metadata?.hiddenMickey&&m.isEnabled()).length,count:__hmQA.hiddenMickey.progress?.count,actorVisible:__hmQA.world.player.getChildMeshes().some(m=>m.isVisible),parkControls:__hmQA.worldControlsAvailable(),lost:!!__hmQA.engine._contextWasLost}));
 async function prepareMark(id){
  return page.evaluate(async id=>{
   const q=window.__hmQA,mod=await import('/models/hidden-mickey/markers.js?v=1'),geom=await import('/models/hidden-mickey/framing.js?v=1'),B=BABYLON;
   const mesh=mod.hiddenMickeyMarkers(q.world.scene).find(m=>m.metadata.id===id);if(!mesh)throw Error('Missing active mark '+id);
   mod.refreshHiddenMickeyMarkers(q.world.scene,new B.Vector3(...mesh.metadata.target.anchor),q.world.player);
   q.state.gateOpened=true;q.releaseAllControls();
   const marker=mesh.metadata,t=marker.target;
   const norm=marker.normal,c=marker.center;const candidates=[];
   outer: for(const d of (['hm08','hm11','hm14','hm15'].includes(id)?[4.0,3.4,2.8,2.3,4.8,5.6]:[2.3,2.8,3.4,4.0,4.8,5.6]))for(let k=0;k<24;k++){
    const a=k*Math.PI/12,px=c[0]+Math.cos(a)*d,pz=c[2]+Math.sin(a)*d;
    if(q.blocksWalking(px,pz))continue;
    const z=px>40&&px<=124&&pz>=113&&pz<=129?'village':px>=-40&&px<=40&&pz>54&&pz<=145?'esplanade':'park';
    if(z!==t.zone)continue;
    const eye=[px,2.47,pz],diff=c.map((v,i)=>v-eye[i]),length=Math.hypot(...diff),f=diff.map(v=>v/length);
    const v=geom.evaluatePhoto(marker,{eye,forward:f,aspect:innerWidth/innerHeight,visible:(a,b)=>mod.photoLineVisible(q.world.scene,a,b,q.world.player)});
    if(v.valid){const facing=norm.reduce((sum,n,i)=>sum-n*f[i],0);candidates.push({px,pz,f,score:v.score-facing*.75});}
    if(candidates.length>=10)break outer;
   }
   candidates.sort((a,b)=>a.score-b.score);
   if(!candidates.length)return {id,missing:true,host:marker.host,center:c,normal:norm};
   const chosen=candidates[0],{px,pz,f}=chosen;
   q.world.player.position.set(px,0,pz);q.world.camera.target.set(px,1.5,pz);
   const yaw=Math.atan2(f[0],f[2]),elevation=Math.asin(f[1]);q.world.camera.alpha=Math.atan2(-f[2],-f[0]);q.world.camera.beta=Math.PI/2+elevation;q.world.camera.radius=9;q.world.camera.inertialAlphaOffset=q.world.camera.inertialBetaOffset=q.world.camera.inertialRadiusOffset=0;
   return {id,px,pz,yaw,elevation,host:marker.host,center:c,normal:norm};
  },id);
 }
 async function aim(target){
  for(let i=0;i<8;i++){
   const now=await page.evaluate(()=>{const cam=window.__hmQA.hiddenMickey.camera,v=cam.getDirection(BABYLON.Axis.Z);return {yaw:Math.atan2(v.x,v.z),elevation:Math.atan2(v.y,Math.hypot(v.x,v.z))};});
   let dx=Math.atan2(Math.sin(target.yaw-now.yaw),Math.cos(target.yaw-now.yaw))/.0046,dy=-(target.elevation-now.elevation)/.0046;
   if(Math.abs(dx)<2&&Math.abs(dy)<2)return;
   const b=await page.locator('.hm-look-pad').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
   dx=Math.max(-b.width*.35,Math.min(b.width*.35,dx));dy=Math.max(-b.height*.32,Math.min(b.height*.32,dy));
   await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+dx,y+dy,{steps:3});await page.mouse.up();
  }
 }
 async function openMark(id){
  const p=await prepareMark(id);console.log('approach',mode,id,p);if(p.missing)throw Error('No physical valid photo approach for '+id+' at '+JSON.stringify(p));
  await waitFrame();await page.locator('#hidden-mickey-launch').click();
  await page.waitForFunction(()=>__hmQA.hiddenMickey.isOpen&&!document.querySelector('.hm-shutter').disabled);
  const info=await qInfo();assert.equal(info.cam,'hidden-mickey-first-person-camera');assert(!info.actorVisible&&!info.parkControls&&!info.lost,JSON.stringify(info));
  await aim(p);await waitFrame();return p;
 }
 async function photo(expected,label=null){
  const before=await wallet();
  await page.locator('.hm-shutter').click();
  await page.waitForFunction(()=>!document.querySelector('.hm-shutter').disabled);
  const n=await count();if(n!==expected){const text=await page.locator('[data-hm-message]').innerText();throw Error('Expected '+expected+' photos, got '+n+': '+text);}
  assert.deepEqual(await wallet(),before,'Practice photography itself cannot modify the economy');
  if(label)await shot(label);
 }
 async function closeMark(){
  await page.locator('.hm-close').click();await page.waitForFunction(()=>__hmQA.worldControlsAvailable());
  const info=await qInfo();assert(info.actorVisible&&info.cam!=='hidden-mickey-first-person-camera'&&info.parkControls,JSON.stringify(info));
 }
 async function place(x,z,alpha=Math.PI/2){
  await page.evaluate(({x,z,alpha})=>{const q=window.__hmQA;q.state.gateOpened=true;q.releaseAllControls();q.world.player.position.set(x,0,z);q.world.camera.target.set(x,1.5,z);q.world.camera.alpha=alpha;q.world.camera.beta=1.35;q.world.camera.radius=9;}, {x,z,alpha});await waitFrame();
 }
 try{
  console.log('Opening actual game',mode);await page.goto(base+'/?guestLab=1',{waitUntil:'domcontentloaded',timeout:240000});await page.waitForFunction(()=>!!window.__hmQA,{},{timeout:240000});
  await page.locator('#portal-play').click();await page.waitForFunction(()=>__hmQA.worldControlsAvailable(),{},{timeout:240000});
  assert(await page.evaluate(()=>!!__hmQA.world.hiddenMickeyFront&&!!__hmQA.hiddenMickey&&__hmQA.engine.webGLVersion>0));await waitFrame();
  const original=await wallet();assert.equal((await qInfo()).markCount,17);
  const standard=Array.from({length:17},(_,i)=>'hm'+String(i+1).padStart(2,'0')),priority=(process.env.QA_PRIORITY||'').split(',').filter(id=>standard.includes(id));
  const ids=process.env.QA_SUBSET?process.env.QA_SUBSET.split(','):[...new Set([...priority,...standard])];
  let found=0;
  if(process.env.QA_SCAN==='1'){
   const report=[];for(const id of ids){const p=await prepareMark(id);report.push(p);console.log('scan',id,JSON.stringify(p));}
   await place(0,-87.75);await page.locator('#renderCanvas').focus();await page.keyboard.down('w');await page.waitForFunction(()=>__hmQA.stream.busy||__hmQA.stream.loaded);await page.keyboard.up('w');await page.waitForFunction(()=>__hmQA.stream.loaded&&!__hmQA.stream.busy);await waitFrame();
   for(const id of ['hm18','hm19','hm20']){const p=await prepareMark(id);report.push(p);console.log('scan',id,JSON.stringify(p));}
   fs.writeFileSync(path.join(out,mode+'-anchor-scan.json'),JSON.stringify(report,null,2));console.log('ANCHOR_SCAN',report.filter(r=>r.missing).map(r=>r.id));return;
  }
  for(const id of ids){const p=await openMark(id);if(found===0)await shot('viewfinder');if(['hm08','hm11','hm14','hm15'].includes(id))await shot(id+'-scenic');await photo(++found,found===1?'found':found===10?'ten-found':id==='hm14'?'wall-found':null);if(found===1){await photo(found);assert.match(await page.locator('[data-hm-result-title]').innerText(),/Already/);await aim({yaw:p.yaw+Math.PI,elevation:p.elevation});await photo(found);assert.match(await page.locator('[data-hm-message]').innerText(),/No hidden Mickey/);}await closeMark();}
  if(!process.env.QA_SUBSET){
   await place(0,-87.75);await page.locator('#renderCanvas').focus();await page.keyboard.down('w');await page.waitForFunction(()=>__hmQA.stream.busy||__hmQA.stream.loaded);await page.keyboard.up('w');await page.waitForFunction(()=>__hmQA.stream.loaded&&!__hmQA.stream.busy);await waitFrame();
   for(const id of ['hm18','hm19','hm20']){await openMark(id);await photo(++found,found===20?'all-found':null);if(found===20){await page.locator('.hm-album-button').click();if(process.env.QA_PIN_ASSETS||fs.existsSync(path.join(root,'models/pins/hidden-mickey-2019/barnyard-concert.webp'))){await page.waitForFunction(()=>[...document.querySelectorAll('.hm-milestone-image')].every(i=>i.complete&&i.naturalWidth>0&&!i.hidden));}await shot('journal-complete');await page.locator('.hm-raise').click();}await closeMark();}
   await place(0,-85.9,-Math.PI/2);await page.locator('#renderCanvas').focus();await page.keyboard.down('w');await page.waitForFunction(()=>__hmQA.stream.busy||!__hmQA.stream.loaded);await page.keyboard.up('w');await page.waitForFunction(()=>!__hmQA.stream.loaded&&!__hmQA.stream.busy);await waitFrame();
   assert.equal((await qInfo()).markCount,17);
  }else{await page.evaluate(()=>__hmQA.openHiddenMickeyJournal());await page.waitForFunction(()=>__hmQA.hiddenMickey.isOpen&&!document.querySelector('.hm-journal').hidden);if(process.env.QA_PIN_ASSETS||fs.existsSync(path.join(root,'models/pins/hidden-mickey-2019/barnyard-concert.webp'))){await page.waitForFunction(()=>[...document.querySelectorAll('.hm-milestone-image')].every(i=>i.complete&&i.naturalWidth>0&&!i.hidden));}await shot('journal');await closeMark();}
  const final=await wallet();assert.deepEqual(final.pins,original.pins,'Practice may never award production pins');const discoveries=final.discoveries.filter(id=>!original.discoveries.includes(id));assert(discoveries.every(id=>['castle','emporium'].includes(id)));assert.equal(final.coins,original.coins+50*discoveries.length,'Only pre-existing park discovery rewards may change wallet');console.log('Existing discovery rewards while crossing park',discoveries,final.coins-original.coins);assert.deepEqual(errors,[]);
  console.log('PASS actual '+mode+' park entry, first-person camera, visible framed shots, duplicate/off-target rejection, quest journal, preserved park controls and no synthetic rewards; '+found+' photos');
 }catch(e){console.error(e);await page.screenshot({path:path.join(out,mode+'-failure.png'),timeout:20000}).catch(()=>{});process.exitCode=1;}
 finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
