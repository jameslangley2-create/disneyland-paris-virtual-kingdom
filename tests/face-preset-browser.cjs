const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),B=process.env.BABYLON_JS,artifacts=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-output'));
if(!B||!fs.existsSync(B))throw new Error('Set BABYLON_JS to a local Babylon.js bundle');fs.mkdirSync(artifacts,{recursive:true});
const media={'.js':'text/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(p.endsWith('/')) p+='index.html';if(!p.startsWith(root)||!fs.existsSync(p)){res.writeHead(404).end();return;}res.setHeader('Content-Type',media[path.extname(p)]||'application/octet-stream');let bytes=fs.readFileSync(p);if(p===path.join(root,'game.js'))bytes=Buffer.concat([bytes,Buffer.from('\nwindow.__qaFace={state,facePicker,get previewScene(){return previewScene},get previewParts(){return previewParts},get worldEntered(){return worldEntered},get studio(){return studio}};')]);res.end(bytes);});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/?guestLab=1';
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
  const device=process.argv[2]||'desktop';const context=await browser.newContext(device==='mobile'?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1'}:{viewport:{width:1280,height:860},deviceScaleFactor:1});
  await context.route('**/*',async route=>{const u=route.request().url();if(u.startsWith('http://127.0.0.1'))return route.continue();if(u==='https://cdn.babylonjs.com/babylon.js')return route.fulfill({body:fs.readFileSync(B),contentType:'text/javascript'});if(u.includes('@supabase/supabase-js'))return route.fulfill({contentType:'text/javascript',body:'export function createClient(){ return {auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async()=>({data:0,error:null})}; }'});return route.abort();});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>{console.error('PAGEERROR',e);errors.push(e.message)});page.on('console',m=>{if(m.type()==='warning'||m.type()==='error')console.log(m.type(),m.text().slice(0,200))});
  try {
  console.log('Opening',device,url);await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});
  await page.waitForFunction(()=>!!window.__qaFace,{},{timeout:180000});console.log('Game initialized',await page.evaluate(()=>!!window.__qaFace.studio));
  await page.locator('#portal-play').click({timeout:30000});await page.locator('#character-creator:not(.hidden)').waitFor({timeout:30000});await page.waitForFunction(()=>!!window.__qaFace.previewScene,{},{timeout:90000});
  assert.equal(await page.locator('#creator-hair-style').inputValue(),'classic');
  for(const field of ['nose','eyeShape','eyeSize','brows','freckles','earrings'])assert.equal(await page.locator('#creator-'+field).count(),0);
  assert.equal(await page.locator('#creator-skin').inputValue(),'#f1c7a5');
  await page.waitForFunction(()=>window.__qaFace.previewScene?.getFrameId()>3,{},{timeout:120000});
  const classicMesh=await page.evaluate(()=>window.__qaFace.previewScene.meshes.filter(m=>m.isEnabled()&&m.metadata?.bakedByBlender).map(m=>({name:m.name,lod:m.metadata.lod,vertices:m.getTotalVertices()})));
  console.log('Loaded classic baked sculpt',classicMesh);assert(classicMesh.some(m=>m.name.includes('classic')));const hairParts=await page.evaluate(()=>window.__qaFace.previewScene.meshes.filter(m=>m.isEnabled()&&(/hair|temple|pony|groom|portrait/i.test(m.name))).map(m=>({name:m.name,meta:m.metadata,local:m.isEnabled(false),material:m.material?.name})));console.log('Enabled classic hair parts',hairParts);assert(!hairParts.some(m=>m.name==='avatar-groom-layered-waves'));assert(hairParts.filter(m=>m.meta?.portraitHair).every(m=>m.meta.portraitHair==='classic'));
  await page.screenshot({path:path.join(artifacts,'creator-'+device+'-classic.png'),timeout:120000});
  const steps=['oval','round','angular','heart','adventurer','charming','oval'];const labels=['Classic','Soft','Heroic','Heart','Adventurer','Charming','Classic'];
  const next=page.getByRole('button',{name:'Next face preset'}),prev=page.getByRole('button',{name:'Previous face preset'});
  for(let i=0;i<steps.length;i++){if(i)await next.click();assert.equal(await page.locator('.creator-face-picker').getAttribute('data-face'),steps[i]);assert.equal(await page.locator('[data-face-name]').textContent(),labels[i]);assert.equal(await page.evaluate(()=>window.__qaFace.state.avatar.face),steps[i]);}
  await prev.click();assert.equal(await page.locator('[data-face-name]').textContent(),'Charming');
  if(device==='desktop'){await prev.press('Home');assert.equal(await page.locator('[data-face-name]').textContent(),'Classic');await next.press('End');assert.equal(await page.locator('[data-face-name]').textContent(),'Charming');}
  assert.equal(await page.locator('.creator-face-dots .active').count(),1);
  await page.locator('#creator-gender').selectOption('female');
  await page.locator('#creator-hair-style').selectOption('long curls');
  const lookBefore=await page.evaluate(()=>({...window.__qaFace.state.avatar}));
  await next.click();const lookAfter=await page.evaluate(()=>({...window.__qaFace.state.avatar}));
  for(const field of ['face','nose','eyeShape','eyeSize','brows','freckles','earrings']){delete lookBefore[field];delete lookAfter[field];}assert.deepEqual(lookBefore,lookAfter);assert.deepEqual(await page.evaluate(()=>Object.fromEntries(['nose','eyeShape','eyeSize','brows','freckles','earrings'].map(k=>[k,__qaFace.state.avatar[k]]))),{nose:'classic',eyeShape:'almond',eyeSize:'medium',brows:'natural',freckles:'light',earrings:'none'});
  await page.locator('#creator-hair-style').selectOption('layered waves');
  await page.locator('#creator-hair-style').selectOption('long');await page.locator('#creator-hair-style').selectOption('long curls');await prev.click();
  await page.waitForFunction(()=>window.__qaFace.previewScene?.getFrameId()>3,{},{timeout:120000});await page.waitForTimeout(1800);
  const curlsMesh=await page.evaluate(()=>window.__qaFace.previewScene.meshes.filter(m=>m.isEnabled()&&m.metadata?.bakedByBlender).map(m=>({name:m.name,lod:m.metadata.lod,vertices:m.getTotalVertices()})));console.log('Loaded long curl baked sculpt',curlsMesh);assert(curlsMesh.some(m=>m.name.includes('long-curls')));
  console.log('creator scene',await page.evaluate(()=>({meshes:window.__qaFace.previewScene.meshes.length,active:window.__qaFace.previewScene.getActiveMeshes().length,frame:window.__qaFace.previewScene.getFrameId(),look:window.__qaFace.state.avatar.face})));
  await page.locator('.creator-face-picker').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(artifacts,'creator-'+device+'.png'),timeout:120000});
  await page.locator('#creator-hair-style').selectOption('layered waves');await page.waitForTimeout(1200);await page.locator('.creator-face-picker').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(artifacts,'creator-'+device+'-waves.png'),timeout:120000});await page.locator('#creator-hair-style').selectOption('long curls');const dims=await next.boundingBox();assert(dims.height>=44);console.log('touch target',dims);
  assert.equal(await page.getByRole('button',{name:'Features',exact:true}).count(),0);await page.locator('#creator-eyes').selectOption({index:1});await page.locator('.creator-face-picker').scrollIntoViewIfNeeded();assert.equal(await page.locator('[data-face-name]').textContent(),'Charming');
  if(process.env.SAVE_TEST==='1'){
  await page.locator('#create-character').click();await page.locator('#kit-list button').first().click();await page.locator('#create-character').click();await page.locator('#creator-name').fill('Test Park Guest');await page.locator('#create-character').click();
  await page.waitForFunction(()=>window.__qaFace.worldEntered,{},{timeout:90000});assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('vk-avatar')).face),'charming');
  console.log('Guest-lab local saved Charming');await page.locator('#avatar-button').click({timeout:90000});
  await page.getByRole('button',{name:/^Face preset: Charming/}).waitFor({timeout:90000});
  await page.getByRole('button',{name:/^Face preset: Charming/}).click();await page.locator('#character-creator:not(.hidden)').waitFor({timeout:90000});
  assert.equal(await page.locator('[data-face-name]').textContent(),'Charming');await next.click();assert.equal(await page.locator('[data-face-name]').textContent(),'Classic');await page.locator('#create-character').click();
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('vk-avatar')).face==='oval',{},{timeout:90000});console.log('Character-profile editing and subsequent save passed');
  }
  console.log('PASS actual '+device+' creator stepper, keyboard/touch, long hairstyles, retained independent eye colour/facial hair, live Babylon preview',errors);assert.deepEqual(errors,[]);
  }catch(e){await page.screenshot({path:path.join(artifacts,'creator-'+device+'-failure.png'),timeout:25000}).catch(()=>{});console.error(e);process.exitCode=1;}finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
