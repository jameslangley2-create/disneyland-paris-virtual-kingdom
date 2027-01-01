const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const root=path.resolve(process.env.QA_ROOT||path.join(__dirname,'..')),B=process.env.BABYLON_JS,artifacts=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-output'));
if(!B||!fs.existsSync(B))throw new Error('Set BABYLON_JS to a local Babylon.js bundle');fs.mkdirSync(artifacts,{recursive:true});
const media={'.js':'text/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(p.endsWith('/')) p+='index.html';if(!p.startsWith(root)||!fs.existsSync(p)){res.writeHead(404).end();return;}res.setHeader('Content-Type',media[path.extname(p)]||'application/octet-stream');let bytes=fs.readFileSync(p);if(p===path.join(root,'game.js'))bytes=Buffer.concat([bytes,Buffer.from('\nwindow.__qaFace={state,world,engine,applyAvatarAppearance,worldControlsAvailable,get worldEntered(){return worldEntered},get studio(){return studio}};')]);res.end(bytes);});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/?guestLab=1';
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
  const device=process.argv[2]||'desktop';const context=await browser.newContext(device==='mobile'?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1'}:{viewport:{width:1280,height:860},deviceScaleFactor:1});
  await context.route('**/*',async route=>{const u=route.request().url();if(u.startsWith('http://127.0.0.1'))return route.continue();if(u==='https://cdn.babylonjs.com/babylon.js')return route.fulfill({body:fs.readFileSync(B),contentType:'text/javascript'});if(u.includes('@supabase/supabase-js'))return route.fulfill({contentType:'text/javascript',body:'export function createClient(){ return {auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async()=>({data:0,error:null})}; }'});return route.abort();});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>{console.error('PAGEERROR',e);errors.push(e.message)});page.on('console',m=>{if(m.type()==='warning'||m.type()==='error')console.log(m.type(),m.text().slice(0,200))});
  try {
  const base={starter:'park',name:'Local Avatar QA',face:'oval',gender:'male',hairStyle:'classic',skin:'#f1c7a5',hair:'#503a32',eyes:'brown',beard:'none',build:'athletic',nose:'classic',eyeShape:'almond',eyeSize:'medium',brows:'natural',freckles:'light',earrings:'none',outfitStyle:'varsity',hat:'none',glasses:'none',bottoms:'jeans',shoes:'trainers'};
  const premium={...base,face:'charming',gender:'female',hairStyle:'long curls',skin:'#472b24',hair:'#241b18',eyes:'brown',freckles:'none',outfitStyle:'fantasy sorcerer tunic',outfit:'#b02132',bottoms:'fantasy indigo trousers',trousers:'#303b4a',hat:'fantasy pointed hat',shoes:'trainers'};
  await context.addInitScript(({base})=>{localStorage.setItem('vk-avatar',JSON.stringify(base));localStorage.setItem('vk-progress',JSON.stringify({coins:250,ownedItems:['sir-mickeys-sorcerer-tunic','sir-mickeys-sorcerer-trousers','sir-mickeys-sorcerer-hat'],discoveries:[],meetGreetings:[]}));localStorage.setItem('vk-settings-v1',JSON.stringify({resolution:'0.8',shadows:false,musicVolume:'0',motion:true}));},{base});
  console.log('Opening real park',device,url);await page.goto(url,{waitUntil:'domcontentloaded',timeout:240000});await page.locator('#portal-play').click();await page.waitForFunction(()=>!!window.__qaFace,{},{timeout:240000});await page.waitForFunction(()=>__qaFace.worldEntered&&__qaFace.worldControlsAvailable(),{},{timeout:120000});
  assert(await page.evaluate(()=>!!__qaFace.studio&&__qaFace.world.avatarParts?.meshes?.some(m=>m.name==='avatar-head')));assert.equal(await page.evaluate(()=>__qaFace.state.avatar.face),'oval');
  await page.waitForFunction(()=>__qaFace.world.scene.getFrameId()>3,{},{timeout:120000});console.log('Entered actual park and loaded saved guest');
  await page.evaluate(()=>__qaFace.engine.stopRenderLoop());
  const capture=async(name,radius,alpha,beta,targetY,pose='idle')=>{
   await page.evaluate(({radius,alpha,beta,targetY,pose})=>{const q=__qaFace,w=q.world,c=w.camera,p=w.player.position,rig=w.avatarParts;
    if(pose==='walk'){for(let i=0;i<11;i++)rig.updatePose(.045,5,false,false,0);}else if(pose==='run'){for(let i=0;i<11;i++)rig.updatePose(.045,9,true,false,0);}else if(pose==='wave'){rig.wave();for(let i=0;i<15;i++)rig.updatePose(.045,0,false,false,0);}else for(let i=0;i<12;i++)rig.updatePose(.04,0,false,false,0);
    c.lowerRadiusLimit=1.3;c.upperRadiusLimit=20;c.lowerBetaLimit=.7;c.upperBetaLimit=1.8;c.fov=.88;c.setTarget(new BABYLON.Vector3(p.x,p.y+targetY,p.z));c.alpha=alpha;c.beta=beta;c.radius=radius;c.inertialAlphaOffset=c.inertialBetaOffset=c.inertialRadiusOffset=0;w.scene.render();w.scene.render();
   },{radius,alpha,beta,targetY,pose});await page.screenshot({path:path.join(artifacts,name+'.png'),timeout:120000});
  };
  // The game camera normally stays further back. QA inspection angles are
  // controlled so the actual 3D park geometry and model can be compared,
  // not a generated image. Both builds use the same real scene and poses.
  await capture('park-classic-front',4.6,-Math.PI/2+.25,1.43,1.44);
  await capture('park-classic-portrait',2.20,-Math.PI/2+.25,1.53,2.56);
  await capture('park-classic-rear',6.8,Math.PI/2+.15,1.37,1.42);
  await capture('park-classic-walk',4.6,-Math.PI/2+.38,1.43,1.44,'walk');
  await capture('park-classic-wave',4.4,-Math.PI/2+.25,1.43,1.54,'wave');
  // Select a second *synthetic local* outfit through the exact same game
  // avatar apply path; no real account, economy mutation or deployment.
  await page.evaluate(a=>{Object.assign(__qaFace.state.avatar,a);__qaFace.applyAvatarAppearance();},premium);
  assert.equal(await page.evaluate(()=>__qaFace.state.avatar.hat),'fantasy pointed hat');
  await capture('park-sorcerer-front',5.2,-Math.PI/2+.24,1.43,1.64);
  await capture('park-sorcerer-side',5.2,.05,1.43,1.64);
  await capture('park-sorcerer-rear',5.2,Math.PI/2+.15,1.43,1.64);
  await capture('park-sorcerer-run',5.2,-Math.PI/2+.35,1.43,1.64,'run');
  const active=await page.evaluate(()=>__qaFace.world.avatarParts.meshes.filter(m=>m.isEnabled()).map(m=>({name:m.name,vertices:m.getTotalVertices(),triangles:m.getTotalIndices()/3,hairMotion:m.metadata?.lowerHairMotion||false})));assert(active.some(m=>m.name.includes('sorcerer-plush-crown')));assert(active.some(m=>m.name.includes('sorcerer')||m.name.includes('wizard')));fs.writeFileSync(path.join(artifacts,'park-active-meshes.json'),JSON.stringify(active,null,2));
  assert.deepEqual(errors,[]);console.log('PASS real park entry, default and premium wardrobe geometry, side/rear/front, wave and movement pose frames',active.reduce((n,m)=>n+m.triangles,0));
  }catch(e){await page.screenshot({path:path.join(artifacts,'creator-'+device+'-failure.png'),timeout:25000}).catch(()=>{});console.error(e);process.exitCode=1;}finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
