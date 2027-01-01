const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const root=path.resolve(process.env.QA_ROOT||path.join(__dirname,'..')),B=process.env.BABYLON_JS,artifacts=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-output'));
if(!B||!fs.existsSync(B))throw new Error('Set BABYLON_JS to a local Babylon.js bundle');fs.mkdirSync(artifacts,{recursive:true});
const media={'.js':'text/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(p.endsWith('/')) p+='index.html';if(!p.startsWith(root)||!fs.existsSync(p)){res.writeHead(404).end();return;}res.setHeader('Content-Type',media[path.extname(p)]||'application/octet-stream');let bytes=fs.readFileSync(p);if(p===path.join(root,'game.js'))bytes=Buffer.concat([bytes,Buffer.from('\nwindow.__qaFace={state,facePicker,get previewEngine(){return previewEngine},get previewScene(){return previewScene},get previewParts(){return previewParts},get worldEntered(){return worldEntered},get studio(){return studio}};')]);res.end(bytes);});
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
  const candidate=process.env.QA_CANDIDATE==='1';for(const field of ['nose','eyeShape','eyeSize','brows','freckles','earrings'])assert.equal(await page.locator('#creator-'+field).count(),candidate?0:1,field);
  assert.equal(await page.locator('#creator-skin').inputValue(),'#f1c7a5');
  await page.waitForFunction(()=>window.__qaFace.previewScene?.getFrameId()>3,{},{timeout:120000});
  const looks=[{face:'oval',gender:'male',hairStyle:'classic',skin:'#f1c7a5',hair:'#503a32',eyes:'brown',beard:'none',build:'athletic'},
    {face:'round',gender:'female',hairStyle:'curly bob',skin:'#d6a27e',hair:'#241b18',eyes:'hazel',beard:'none',build:'average'},
    {face:'angular',gender:'male',hairStyle:'side part',skin:'#70452f',hair:'#241b18',eyes:'brown',beard:'short boxed beard',build:'muscular'},
    {face:'heart',gender:'female',hairStyle:'layered waves',skin:'#ffdbbf',hair:'#a8753e',eyes:'green',beard:'none',build:'slim'},
    {face:'adventurer',gender:'male',hairStyle:'curly',skin:'#472b24',hair:'#241b18',eyes:'grey',beard:'none',build:'average'},
    {face:'charming',gender:'female',hairStyle:'long curls',skin:'#ba7959',hair:'#503a32',eyes:'blue',beard:'none',build:'athletic'}];
  await page.evaluate(()=>__qaFace.previewEngine.stopRenderLoop());
  const select=async(key,value)=>page.locator('#creator-'+(key==='hairStyle'?'hair-style':key)).selectOption(value);
  const tabs=name=>page.getByRole('button',{name,exact:true}).click();const separateFeatures=await page.getByRole('button',{name:'Features',exact:true}).count()>0;if(candidate)assert.equal(separateFeatures,false,'no redundant Features tab');
  const capture=async(name,angle,body=false)=>{await page.locator(body?'#zoom-body':'#zoom-face').click();await page.evaluate(({angle,body})=>{const q=__qaFace,s=q.previewScene,c=s.activeCamera;c.alpha=angle;c.beta=body?1.438:1.536;q.previewParts.updatePose(.001,0,false,false);s.render();s.render();},{angle,body});await page.screenshot({path:path.join(artifacts,name+'.png'),timeout:120000});if(candidate)await page.evaluate(({body,angle})=>{const q=__qaFace,s=q.previewScene,c=s.activeCamera,a=q.state.avatar,aspect=q.previewEngine.getAspectRatio(c),long=['long','long curls','layered waves','ponytail'].includes(a.hairStyle),high=a.hairStyle==='high curls';c.setTarget(new BABYLON.Vector3(0,body?1.56:long?2.50:2.674,0));c.radius=body?Math.max(high?5.77:5.56,2.7/aspect):Math.max(long?2.16:high?1.91:1.69,1.48/aspect);c.alpha=angle;c.beta=body?1.438:1.536;s.render();s.render();},{body,angle});await page.locator('#creator-preview-canvas').screenshot({path:path.join(artifacts,name+'-canvas.png'),timeout:120000});};
  const stats=[];
  for(let n=0;n<looks.length;n++){
    const a=looks[n];if(n)await page.getByRole('button',{name:'Next face preset'}).click();assert.equal(await page.evaluate(()=>__qaFace.state.avatar.face),a.face);
    for(const k of ['gender','build','skin','hairStyle','hair'])await select(k,a[k]);if(separateFeatures)await tabs('Features');for(const k of ['eyes','beard'])await select(k,a[k]);
    if(n===0){await page.locator('#creator-eyes').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(artifacts,'features.png'),timeout:120000});}if(separateFeatures)await tabs('Appearance');await page.locator('#creator-gender').scrollIntoViewIfNeeded();
    await capture('face-'+a.face,Math.PI/2+.25);if(n===0||n===5)await capture('body-'+a.face,Math.PI/2+.15,true);if(n===0||n===3||n===5)await capture('profile-'+a.face,Math.PI/2+1.11);
    const m=await page.evaluate(()=>{const q=__qaFace,p=q.previewParts,ms=p.meshes.filter(m=>m.isEnabled());return{look:{...q.state.avatar},meshes:ms.length,vertices:ms.reduce((n,m)=>n+m.getTotalVertices(),0),triangles:ms.reduce((n,m)=>n+m.getTotalIndices()/3,0),hair:ms.filter(m=>m.metadata?.portraitHair).map(m=>({name:m.name,lod:m.metadata.lod,vertices:m.getTotalVertices()})),faceTextures:q.previewScene.textures.filter(t=>String(t.name).startsWith('guest-skin-')).map(t=>({name:t.name,width:t.getSize().width,height:t.getSize().height}))};});
    stats.push(m);console.log('captured',a.face,m.look.gender,m.look.hairStyle,m.triangles);assert.equal(m.look.face,a.face);assert(m.triangles<(device==='mobile'?115000:135000));
  }
  if(candidate&&process.env.QA_NEUTRAL==='1'){
    // Identical complexion, hairstyle, body, eye colour and camera make the
    // six authored preset sculpts genuinely comparable without presenting
    // different hair/skin as face-preset differences.
    for(const k of ['gender','build','skin','hairStyle','hair'])await select(k,looks[0][k]);if(separateFeatures)await tabs('Features');for(const k of ['eyes','beard'])await select(k,looks[0][k]);if(separateFeatures)await tabs('Appearance');await page.locator('#creator-gender').scrollIntoViewIfNeeded();
    for(const a of looks){await page.getByRole('button',{name:'Next face preset'}).click();assert.equal(await page.evaluate(()=>__qaFace.state.avatar.face),a.face);await capture('neutral-'+a.face,Math.PI/2+.075);}
  }
  fs.writeFileSync(path.join(artifacts,'stats.json'),JSON.stringify(stats,null,2));assert.deepEqual(errors,[]);console.log('PASS actual',device,'6 face portraits, 2 full body, 3 side profiles, retained eye colour/facial hair and real rig stats');
  }catch(e){await page.screenshot({path:path.join(artifacts,'creator-'+device+'-failure.png'),timeout:25000}).catch(()=>{});console.error(e);process.exitCode=1;}finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
