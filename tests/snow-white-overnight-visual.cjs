// Match the real in-game seated camera/lighting with isolated Babylon scenes
// from the exact base and candidate. No account, remote service, rewards or
// production access. Matching frames rendered from the actual ride controller.
// QA_BASELINE_DIR=... QA_ARTIFACT_DIR=... BABYLON_FILE=... node this file
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const after=path.resolve(__dirname,'..'),before=process.env.QA_BASELINE_DIR&&path.resolve(process.env.QA_BASELINE_DIR),out=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(after,'qa-snow-white-overnight'));
const babylon=process.env.BABYLON_FILE||require.resolve('babylonjs/babylon.js'),types={'.js':'text/javascript','.bin':'application/octet-stream','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.json':'application/json'};
const frames=Object.entries({'boarding':2.7,'cottage-reveal':7.7,'cottage-table':10.1,'queen-window-reveal':17.5,'queen-window':18.4,'miner':24.6,'vultures-reveal':41.8,'vultures':43.3,'queen-mirror':48.7,'witch-reveal':49.6,'witch':50.9,'dungeon':56.0,'cauldron':64.2,'boat-reveal':82.8,'boat':84.0,'forest':90.7,'apple':99.0,'cliff':106.8,'finale':125.3,'unload':140.5});
const variants=process.env.QA_PROFILE==='compact'?[['compact',390,844]]:process.env.QA_PROFILE==='desktop'?[['desktop',1280,800]]:[['compact',390,844],['desktop',1280,800]];
const pageSource=prefix=>`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no"><style>html,body,canvas{margin:0;width:100%;height:100%;display:block;overflow:hidden;background:#080914;}canvas{touch-action:none}</style><script src="/babylon.js"></script></head><body><canvas id="ride"></canvas><script type="module">
import {createSnowWhiteRideAsync} from "/${prefix}/models/snow-white/ride.js";
const B=BABYLON,canvas=document.getElementById('ride'),engine=new B.Engine(canvas,true,{preserveDrawingBuffer:true,stencil:false,adaptToDeviceRatio:false}),scene=new B.Scene(engine);scene.clearColor=new B.Color4(.012,.012,.027,1);scene.fogMode=B.Scene.FOGMODE_NONE;scene.metadata={vkLowMemory:matchMedia('(pointer:coarse)').matches};
const hemi=new B.HemisphericLight('sky-light',new B.Vector3(0,1,0),scene);hemi.intensity=.746*.18;hemi.diffuse.set(.83,.91,1);hemi.groundColor.set(.57,.48,.41);
const sun=new B.DirectionalLight('sun',new B.Vector3(-.96,-1,-.47),scene);sun.position.set(96,100,159);sun.diffuse.set(1,.905,.76);sun.intensity=1.06*.04;
scene.imageProcessingConfiguration.toneMappingEnabled=true;scene.imageProcessingConfiguration.toneMappingType=B.ImageProcessingConfiguration.TONEMAPPING_ACES;scene.imageProcessingConfiguration.exposure=1.09;scene.imageProcessingConfiguration.contrast=.988;
const counts=()=>({meshes:scene.meshes.length,lights:scene.lights.length,materials:scene.materials.length,textures:scene.textures.length}),before=counts(),progress=[],t0=performance.now();
let completes=0,aborts=0,ride=await createSnowWhiteRideAsync(scene,{reducedMotion:false,onComplete:()=>completes++,onAbort:()=>aborts++,onProgress:p=>progress.push(p.completed)});
const constructionMs=performance.now()-t0;
if(!ride.start({reduceMotion:false}))throw Error('ride start failed');const initial=ride.pose(),camera=new B.FreeCamera('snow-white-ride-camera',initial.cameraPosition.clone(),scene);camera.minZ=.05;camera.maxZ=120;camera.fov=innerWidth<innerHeight?.86:1.1;camera.fovMode=innerWidth<innerHeight?B.Camera.FOVMODE_HORIZONTAL_FIXED:B.Camera.FOVMODE_VERTICAL_FIXED;camera.setTarget(initial.cameraTarget);scene.activeCamera=camera;engine.resize();scene.render();
await scene.whenReadyAsync();
// The compact scenic canvas begins with an immediate painting. Wait for
// the same optimized local artwork that a real player sees after load.
for(let i=0;i<120&&scene.textures.some(t=>t.metadata?.snowScenic&&t.metadata.compact&&!t.metadata.assetReady&&!t.metadata.assetUnavailable);i++)await new Promise(r=>setTimeout(r,125));
const meta={constructionMs,progress,counts:counts(),vertices:scene.meshes.reduce((n,m)=>n+m.getTotalVertices(),0),triangles:scene.meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0),decodedTextureEstimateMiB:Math.round(scene.textures.reduce((n,t)=>{const s=t.getSize();return n+s.width*s.height*4*(t.noMipmap?1:4/3);},0)/1048576*100)/100,webGL:engine.webGLVersion,compact:matchMedia('(pointer:coarse)').matches,hero:scene.textures.filter(t=>t.metadata?.snowHeroSurface).map(t=>({name:t.name,size:t.getSize(),type:t.metadata.type})),artReady:scene.textures.filter(t=>t.metadata?.snowScenic&&t.metadata.compact).map(t=>[t.metadata.file,t.metadata.assetReady===true,t.metadata.assetUnavailable===true])};
let current=0;const advance=time=>{if(time<current)throw Error('capture must be chronological');while(current+1e-7<time){const d=Math.min(.1,time-current);ride.update(d);current+=d;}const pose=ride.pose();camera.position.copyFrom(pose.cameraPosition);camera.setTarget(pose.cameraTarget);return pose;};
window.qa={ready:true,meta,nearMaterials(points){return points.map(([x,y])=>{const ray=scene.createPickingRay(x,y,B.Matrix.Identity(),camera);const hits=scene.multiPickWithRay(ray,m=>m.isEnabled()&&m.isVisible&&m.getTotalVertices()>0)||[];return hits.sort((a,b)=>a.distance-b.distance)[0]?.pickedMesh?.material?.name||null;});},async frame(time){const pose=advance(time);scene.render();await scene.whenReadyAsync();scene.render();return {png:canvas.toDataURL('image/png'),pose:{elapsed:pose.elapsed,scene:pose.sceneId||pose.scene||pose.sceneTitle,position:pose.cameraPosition.asArray(),target:pose.cameraTarget.asArray()},activeVertices:scene.getActiveMeshes().data.slice(0,scene.getActiveMeshes().length).reduce((n,m)=>n+(m?.getTotalVertices?.()||0),0)};},complete(){advance(150);ride.update(.1);const result={completes,aborts,active:ride.active};ride.dispose();camera.dispose();result.before=before;result.after=counts();engine.dispose();return result;}};
</script></body></html>`;
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),prefix=u.pathname.split('/')[1],base=prefix==='before'?before:prefix==='after'?after:null;
 if(u.pathname==='/babylon.js')return res.writeHead(200,{'Content-Type':'text/javascript'}).end(fs.readFileSync(babylon));
 if(!base)return res.writeHead(404).end();
 if(u.pathname===`/${prefix}/ride`)return res.writeHead(200,{'Content-Type':'text/html'}).end(pageSource(prefix));
 const file=path.resolve(base,u.pathname.slice(prefix.length+2));if(!file.startsWith(base+path.sep)||!types[path.extname(file)]||!fs.existsSync(file))return res.writeHead(404).end();
 return res.writeHead(200,{'Content-Type':types[path.extname(file)]}).end(fs.readFileSync(file));});
(async()=>{fs.mkdirSync(out,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const results={};try{for(const prefix of before?['before','after']:['after'])for(const [variant,w,h] of variants){
  const context=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:variant==='compact',hasTouch:variant==='compact'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{await page.goto(url+'/'+prefix+'/ride');await page.waitForFunction(()=>window.qa?.ready===true,{}, {timeout:300000});const meta=await page.evaluate(()=>qa.meta);assert.deepEqual(meta.progress,Array.from({length:17},(_,i)=>i));assert.equal(meta.compact,variant==='compact');
   const poses={};for(const [name,time] of frames.filter(([name])=>!process.env.QA_FRAME&&!process.env.QA_FRAMES||name===process.env.QA_FRAME||process.env.QA_FRAMES?.split(',').includes(name))){const data=await page.evaluate(time=>qa.frame(time),time);assert(data.png.startsWith('data:image/png;base64,'));assert(Math.abs(data.pose.elapsed-time)<.001);const file=path.join(out,`${prefix}-${variant}-${name}.png`);fs.writeFileSync(file,Buffer.from(data.png.split(',')[1],'base64'));poses[name]={...data.pose,activeVertices:data.activeVertices};console.log(prefix,variant,name,JSON.stringify(poses[name]));if(name==='queen-window-reveal'&&prefix==='after'){
    const pixels=variant==='compact'?[[147,362],[152,397],[152,437],[153,524]]:[[570,435],[580,460],[560,300],[600,410]];
    const materials=await page.evaluate(v=>qa.nearMaterials(v),pixels);
    assert(materials.every(m=>!m?.startsWith('snow-mineral-host-')),'neighboring mineral geometry still obscures Queen wall: '+JSON.stringify(materials));
    console.log('PASS Queen wall original ray-pick artifact region',variant,JSON.stringify(materials));
   }}
   const end=await page.evaluate(()=>qa.complete());assert.equal(end.completes,1);assert.equal(end.aborts,0);assert.equal(end.active,false);assert.deepEqual(end.before,end.after);assert.deepEqual(errors,[]);results[prefix+'-'+variant]={meta,poses,end};console.log(prefix,variant,JSON.stringify(meta));
  }finally{await context.close();}
 }
 for(const [variant] of variants){const b=results['before-'+variant],a=results['after-'+variant];if(!a||!b)continue;for(const [name,p] of Object.entries(b.poses)){const q=a.poses[name];assert.equal(p.scene,q.scene);assert.deepEqual(p.position,q.position);assert.deepEqual(p.target,q.target);}assert(a.meta.vertices<=(variant==='compact'?1100000:1900000));}
 fs.writeFileSync(path.join(out,'overnight-scene-metrics.json'),JSON.stringify(results,null,2));console.log('PASS matched real ride view, camera/route, exactly-once completion, compact/desktop scene lifetime');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>new Promise(r=>server.close(r)));
