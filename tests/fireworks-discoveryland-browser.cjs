// Isolated original WebGL Discoveryland capture and actual V7 gameplay QA.
// Does not contact the live site, use accounts, or alter any game rules.
// QA_BASELINE_DIR points to an unmodified checkout; QA_ARTIFACT_DIR is output.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const after=path.join(__dirname,'..'),before=process.env.QA_BASELINE_DIR&&path.resolve(process.env.QA_BASELINE_DIR),out=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(after,'qa-discoveryland'));
const babylon=process.env.BABYLON_FILE||require.resolve('babylonjs/babylon.js');
const types={'.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.glb':'model/gltf-binary','.bin':'application/octet-stream','.mp3':'audio/mpeg','.wav':'audio/wav'};
const variants={portrait:[640,880],wide:[1280,550]};
const captureHTML=(prefix,compact)=>`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body,canvas{margin:0;width:100%;height:100%;display:block;overflow:hidden;background:#050b17}</style><script src="/babylon.js"></script></head><body><canvas id="scene"></canvas><script type="module">
import {createFireworksShowScene} from "/${prefix}/models/fireworks/show-scene-v4.js";
const canvas=document.getElementById("scene"),w=innerWidth,h=innerHeight,view=createFireworksShowScene(canvas,{B:BABYLON,compact:${compact},softwareHint:true,reducedMotion:false,captureMode:true});
view.resize(w,h);view.render(2,12480,[]);await view.ready;await view.scene.whenReadyAsync();if(view.setDiscoveryMotionVisible)view.setDiscoveryMotionVisible(true);else view.render(0,12480,[]);view.render(2,12480,[]);
window.qa={stats:view.getStats(),ready:true,image(){return canvas.toDataURL("image/png");},motion(t){if(view.setDiscoveryMotionVisible)view.setDiscoveryMotionVisible(true);else view.render(0,t,[]);view.render(2,t,[]);return view.scene.getTransformNodeByName("fw-discovery-orbitron-moving")?.rotation.y;},capture(){view.setSkyVisible(false);if(view.setDiscoveryMotionVisible)view.setDiscoveryMotionVisible(false);else view.render(0,0,[]);view.render(2,0,[]);return {png:canvas.toDataURL("image/png"),metadata:{glows:view.glows(w,h).map(p=>({x:p.x/w,y:p.y/h,r:p.r/Math.min(w,h)})),falls:view.waterfallClips(w,h),river:view.riverClip(w,h),discovery:view.discoveryMetadata?.(w,h)}}},dispose(){view.dispose()}};
</script></body></html>`;
const gameHTML=prefix=>`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/${prefix}/models/fireworks/fireworks.css"><link rel="stylesheet" href="/${prefix}/models/fireworks/fireworks-v4.css"><link rel="stylesheet" href="/${prefix}/models/fireworks/finale-v7.css"><style>html,body{margin:0;overflow:hidden;background:#081326;color:white;font-family:system-ui}#game-shell{position:relative;width:100%;height:100dvh}</style></head><body><main id="game-shell"></main><script type="module">
import {createCastleFireworksV4} from "/${prefix}/models/fireworks/fireworks-v7.js";
import {makeChallenge} from "/${prefix}/models/fireworks/rules-v7.js";import {ROUND_WINDOWS} from "/${prefix}/models/fireworks/timeline-v4.js";
const seed=14627;let wall=0;Object.defineProperty(crypto,"getRandomValues",{value(a){a[0]=seed-1;return a;}});
const ui=createCastleFireworksV4({host:document.getElementById("game-shell"),previewOnly:true,practiceRivals:true,reducedMotion:false,now:()=>wall,avatarAppearance:()=>({name:"QA Guest"})});
const sh=makeChallenge(seed).find(s=>s.round===4&&!s.finale);
window.qa={ui,go(){const window=ROUND_WINDOWS[4];wall=window.wallStart+sh.target-window.activeStart;return sh.target;},step(){wall+=950;return wall;}};ui.open();window.qaReady=true;
</script></body></html>`;
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),prefix=u.pathname.split('/')[1],base=prefix==='before'?before:prefix==='after'?after:null;
 if(u.pathname==='/babylon.js')return res.writeHead(200,{'Content-Type':'text/javascript'}).end(fs.readFileSync(babylon));
 if(!base)return res.writeHead(404).end();
 if(u.pathname===`/${prefix}/capture`)return res.writeHead(200,{'Content-Type':'text/html'}).end(captureHTML(prefix,u.searchParams.get('compact')==='1'));
 if(u.pathname===`/${prefix}/game`)return res.writeHead(200,{'Content-Type':'text/html'}).end(gameHTML(prefix));
 const rel=u.pathname.slice(prefix.length+2),file=path.resolve(base,rel);
 if(!file.startsWith(base+path.sep)||!types[path.extname(file)]||!fs.existsSync(file))return res.writeHead(404).end();
 return res.writeHead(200,{'Content-Type':types[path.extname(file)]}).end(fs.readFileSync(file));});
(async()=>{fs.mkdirSync(out,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const stats={},meta={};try{
  for(const prefix of before?['before','after']:['after']){
   if(process.env.QA_ONLY_GAME!=='1')for(const [variant,[w,h]] of Object.entries(variants)){
    const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});page.setDefaultTimeout(180000);
    await page.goto(url+'/'+prefix+'/capture?compact='+(variant==='portrait'?'1':'0'));await page.waitForFunction(()=>window.qa?.ready===true,{},{timeout:120000});
    const st=await page.evaluate(()=>qa.stats);stats[prefix+'-'+variant]=st;console.log(prefix,variant,st.lands);assert(st.lands[2].vertices>0&&st.lands[2].vertices<=(variant==='portrait'?90000:135000)&&st.lands[2].triangles>0);fs.writeFileSync(path.join(out,prefix+'-scene-'+variant+'.png'),Buffer.from((await page.evaluate(()=>qa.image())).split(',')[1],'base64'));
    if(prefix==='after'){const a=await page.evaluate(()=>qa.motion(12480)),b=await page.evaluate(()=>qa.motion(4500));assert(Math.abs(b-a)>.8,'Orbitron not rotating');fs.writeFileSync(path.join(out,prefix+'-scene-'+variant+'-motion.png'),Buffer.from((await page.evaluate(()=>qa.image())).split(',')[1],'base64'));const got=await page.evaluate(()=>qa.capture());assert(got.png.startsWith('data:image/png;base64,'));fs.writeFileSync(path.join(out,variant+'-2.png'),Buffer.from(got.png.split(',')[1],'base64'));meta[variant]=got.metadata;assert(got.metadata.glows.length>0&&got.metadata.discovery?.rings.length===2);}
    assert.deepEqual(errors,[]);await page.evaluate(()=>qa.dispose());await ctx.close();
   }
   if(process.env.QA_ONLY_GAME==='1')for(const [variant,w,h] of [['mobile',390,844],['desktop',1366,768]]){
    const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});page.setDefaultTimeout(180000);
    await page.goto(url+'/'+prefix+'/game');await page.waitForFunction(()=>window.qaReady===true);await page.getByRole('button',{name:'SOLO WITH CAST',exact:true}).click();await page.waitForSelector('.fw-stage:not([hidden])');const active=await page.evaluate(()=>qa.go());await page.waitForFunction(active=>Number(document.querySelector('.fw-stage').dataset.activeMs)===active,active);await page.waitForTimeout(1500);
    const cacheMotion=await page.evaluate(async()=>{
      const {drawDiscoveryCache,validateDiscoveryCache}=await import('/after/models/fireworks/discoveryland-cache-v7.js');const data=await (await fetch('/after/models/fireworks/vistas/backdrops-v4/land-meta.json')).json(),row=data[innerWidth<600?'portrait':'wide'][2].discovery;const c=document.createElement('canvas');c.width=390;c.height=600;const X=c.getContext('2d');
      const draw=(t,reduced)=>{X.clearRect(0,0,c.width,c.height);drawDiscoveryCache(X,c.width,c.height,row,t,0,0,reduced);return c.toDataURL();};return {valid:validateDiscoveryCache(row),moving:draw(0,false)!==draw(4200,false),still:draw(0,true)===draw(4200,true)};
    });assert(cacheMotion.valid&&cacheMotion.moving&&cacheMotion.still,'Cached Orbitron motion/reduced motion failed');
    assert.equal(await page.locator('.fw-canvas-wrap').getAttribute('data-vista-mode'),'cached');await page.screenshot({timeout:120000,path:path.join(out,prefix+'-game-'+variant+'.png')});await page.evaluate(()=>qa.step());await page.waitForTimeout(500);await page.screenshot({timeout:120000,path:path.join(out,prefix+'-game-'+variant+'-motion.png')});assert.deepEqual(errors,[]);await ctx.close();
   }
  }
  if(process.env.QA_ONLY_GAME!=='1'){fs.writeFileSync(path.join(out,'discovery-stage-meta.json'),JSON.stringify(meta,null,2));fs.writeFileSync(path.join(out,'discovery-stage-stats.json'),JSON.stringify(stats,null,2));
   for(const variant of Object.keys(variants))if(stats['before-'+variant]){
    const old=stats['before-'+variant].lands,now=stats['after-'+variant].lands;
    assert.deepEqual(now[1],old[1],'Adventureland geometry changed');assert.deepEqual(now[3],old[3],'Frontierland geometry changed');
    const maxVertices=variant==='portrait'?21000:Math.min(35000,Math.ceil(old[2].vertices*.20)),maxTriangles=variant==='portrait'?26000:42000;assert(now[2].vertices<=old[2].vertices+maxVertices,'Discoveryland vertex budget exceeded');assert(now[2].triangles<=old[2].triangles+maxTriangles,'Discoveryland triangle budget exceeded');
   }
  }
  console.log('PASS Discoveryland WebGL / '+(process.env.QA_ONLY_GAME==='1'?'actual gameplay captures':'transparent cache capture and unaffected stage geometry'),JSON.stringify(stats));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>new Promise(r=>server.close(r)));
