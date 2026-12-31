// Actual Frontierland WebGL frames and transparent cache capture. The
// projected train then runs through the real V7 gameplay HUD at two times.
// No production accounts, scoring changes, network access or DB writes.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const after=path.join(__dirname,'..'),before=process.env.QA_BASELINE_DIR&&path.resolve(process.env.QA_BASELINE_DIR),out=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(after,'qa-frontierland'));
const babylon=process.env.BABYLON_FILE||require.resolve('babylonjs/babylon.js');
const types={'.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.glb':'model/gltf-binary','.bin':'application/octet-stream','.mp3':'audio/mpeg','.wav':'audio/wav'};
const variants={wide:[1280,550],portrait:[640,880]};
const captureHTML=(prefix,compact)=>`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body,canvas{margin:0;width:100%;height:100%;display:block;overflow:hidden;background:#050b17}</style><script src="/babylon.js"></script></head><body><canvas id="scene"></canvas><script type="module">
import {createFireworksShowScene} from "/${prefix}/models/fireworks/show-scene-v4.js";
const canvas=document.getElementById("scene"),w=innerWidth,h=innerHeight,view=createFireworksShowScene(canvas,{B:BABYLON,compact:${compact},softwareHint:true,reducedMotion:false,captureMode:true});
view.resize(w,h);view.render(3,1500,[]);await view.ready;await view.scene.whenReadyAsync();view.render(0,1500,[]);view.render(3,1500,[]);
window.qa={stats:view.getStats(),ready:true,state(){return view.frontierTrainState?.()||[]},frame(time){view.render(0,time,[]);view.render(3,time,[]);return view.frontierTrainState?.()||[]},capture(){view.setFrontierTrainVisible(false);view.setSkyVisible(false);view.render(0,1500,[]);view.render(3,1500,[]);return {png:canvas.toDataURL("image/png"),state:view.frontierTrainState(),metadata:{glows:view.glows(w,h).map(p=>({x:p.x/w,y:p.y/h,r:p.r/Math.min(w,h)})),falls:view.waterfallClips(w,h),river:view.riverClip(w,h),train:view.frontierTrainProjection(w,h)}}},dispose(){view.dispose()}};
</script></body></html>`;
const gameHTML=prefix=>`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/${prefix}/models/fireworks/fireworks.css"><link rel="stylesheet" href="/${prefix}/models/fireworks/fireworks-v4.css"><link rel="stylesheet" href="/${prefix}/models/fireworks/finale-v7.css"><style>html,body{margin:0;overflow:hidden;background:#081326;color:white;font-family:system-ui}#game-shell{position:relative;width:100%;height:100dvh}</style></head><body><main id="game-shell"></main><script type="module">
import {createCastleFireworksV4} from "/${prefix}/models/fireworks/fireworks-v7.js";
import {ROUND_WINDOWS,showTimeline} from "/${prefix}/models/fireworks/timeline-v4.js";
const seed=14627;let wall=0;Object.defineProperty(crypto,"getRandomValues",{value(a){a[0]=seed-1;return a;}});
const ui=createCastleFireworksV4({host:document.getElementById("game-shell"),previewOnly:true,practiceRivals:true,reducedMotion:false,now:()=>wall,avatarAppearance:()=>({name:"QA Guest"})});
const stageStart=ROUND_WINDOWS[6].wallStart;let first=stageStart+4500,motionGap=3000,projection=null,trainModule=null;
if("${prefix}"==="after"){trainModule=await import("/${prefix}/models/fireworks/frontier-train-v7.js");const meta=await (await fetch("/${prefix}/models/fireworks/vistas/backdrops-v4/land-meta.json")).json();projection=meta[innerWidth/innerHeight<1.02?"portrait":"wide"][3].train;const duration=projection.total/trainModule.FRONTIER_TRAIN_SPEED*1000;const count=t=>Array.from({length:4},(_,i)=>trainModule.projectedTrainPose(projection,t,i,false)).filter(p=>p?.v).length;let phase=1500;for(const threshold of [4,3,2,1]){let found=false;for(const gap of [3000,2400,1800]){for(let t=0;t<duration;t+=100){const a=trainModule.projectedTrainPose(projection,t,0),b=trainModule.projectedTrainPose(projection,t+gap,0);if(a?.v&&b?.v&&count(t)>=threshold&&count(t+gap)>=threshold&&Math.hypot(a.x-b.x,a.y-b.y)>.055){phase=t;motionGap=gap;found=true;break;}}if(found)break;}if(found)break;}first=Math.floor(stageStart/duration)*duration+phase;while(first<stageStart+2500)first+=duration;}
window.qa={ui,go(which){wall=first+(which===2?motionGap:0);return showTimeline(wall).elapsed;},pose(){return trainModule?trainModule.projectedTrainPose(projection,wall,0,false):null;}};ui.open();window.qaReady=true;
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
    const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(prefix,variant,'page error',e.message);});
    await page.goto(url+'/'+prefix+'/capture?compact='+(variant==='portrait'?'1':'0'));await page.waitForFunction(()=>window.qa?.ready===true,{},{timeout:180000});
    const st=await page.evaluate(()=>qa.stats);stats[prefix+'-'+variant]=st;assert(st.lands[3].vertices>0&&st.lands[3].triangles>0);await page.screenshot({path:path.join(out,prefix+'-scene-'+variant+'-frame1.png')});
    if(prefix==='after'){
     const f1=await page.evaluate(()=>qa.state()),f2=await page.evaluate(()=>qa.frame(4500));assert.equal(f1.filter(p=>p.visible).length,4);assert.equal(f2.filter(p=>p.visible).length,4);assert(Math.hypot(f2[0].x-f1[0].x,f2[0].z-f1[0].z)>8);
     await page.screenshot({path:path.join(out,prefix+'-scene-'+variant+'-frame2.png')});
     const got=await page.evaluate(()=>qa.capture());assert(got.png.startsWith('data:image/png;base64,'));assert(got.state.every(p=>!p.visible));fs.writeFileSync(path.join(out,variant+'-3.png'),Buffer.from(got.png.split(',')[1],'base64'));meta[variant]=got.metadata;
     assert(got.metadata.glows.length>0&&got.metadata.river.length>0&&got.metadata.train.route.some(p=>p.v));
     console.log('LIVE TRAIN',variant,'head',f1[0],f2[0]);
    }
    assert.deepEqual(errors,[]);await page.evaluate(()=>qa.dispose());await ctx.close();
   }
   if(process.env.QA_ONLY_GAME==='1')for(const [variant,w,h] of [['mobile',390,844],['desktop',1366,768]]){
    const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(prefix,variant,'page error',e.message);});
    await page.goto(url+'/'+prefix+'/game');await page.waitForFunction(()=>window.qaReady===true);await page.getByRole('button',{name:'SOLO WITH CAST',exact:true}).click();await page.waitForSelector('.fw-stage:not([hidden])');
    const seek=async which=>{const active=await page.evaluate(which=>qa.go(which),which);await page.waitForFunction(active=>Number(document.querySelector('.fw-stage').dataset.activeMs)===Math.floor(active),active);await page.waitForTimeout(1500);assert.equal(await page.locator('.fw-canvas-wrap').getAttribute('data-vista-mode'),'cached');return page.evaluate(()=>qa.pose());};
    const p1=await seek(1);await page.screenshot({path:path.join(out,prefix+'-game-'+variant+'-frame1.png')});
    if(prefix==='after'){const p2=await seek(2);assert(p1?.v&&p2?.v);assert(Math.hypot((p2.x-p1.x)*w,(p2.y-p1.y)*h)>20);await page.screenshot({path:path.join(out,prefix+'-game-'+variant+'-frame2.png')});console.log('CACHED TRAIN',variant,p1,p2);}
    assert.deepEqual(errors,[]);await ctx.close();
   }
  }
  if(process.env.QA_ONLY_GAME!=='1'){fs.writeFileSync(path.join(out,'frontier-stage-meta.json'),JSON.stringify(meta,null,2));fs.writeFileSync(path.join(out,'frontier-stage-stats.json'),JSON.stringify(stats,null,2));
   const {validFrontierTrainProjection}=await import('../models/fireworks/frontier-train-v7.js');for(const v of Object.keys(meta))assert(validFrontierTrainProjection(meta[v].train));
   for(const variant of Object.keys(variants))if(stats['before-'+variant]){
    const old=stats['before-'+variant].lands,now=stats['after-'+variant].lands;
    assert.deepEqual(now[1],old[1],'Adventureland geometry changed');assert.deepEqual(now[2],old[2],'Discoveryland geometry changed');
    const maxV=variant==='portrait'?20000:30000,maxT=variant==='portrait'?26000:38000;assert(now[3].vertices<=old[3].vertices+maxV,'Frontierland vertex budget exceeded');assert(now[3].triangles<=old[3].triangles+maxT,'Frontierland triangle budget exceeded');
   }
  }
  console.log('PASS Frontierland '+(process.env.QA_ONLY_GAME==='1'?'actual cached game train motion':'actual WebGL train motion, static caches, unaffected stage geometry'),JSON.stringify(stats));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>new Promise(r=>server.close(r)));
