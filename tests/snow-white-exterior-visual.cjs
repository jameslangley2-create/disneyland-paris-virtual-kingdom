// Exact loaded park façade in the real courtyard and blue-hour lighting,
// same guest-height before/after cameras. No live accounts or deployment.
// Set QA_BASELINE_DIR, QA_ARTIFACT_DIR, BABYLON_FILE, CHROMIUM_EXECUTABLE.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const after=path.resolve(__dirname,'..'),before=path.resolve(process.env.QA_BASELINE_DIR||after),out=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(after,'qa-exterior')),babylon=process.env.BABYLON_FILE||require.resolve('babylonjs/babylon.js');
const mime={'.js':'text/javascript','.json':'application/json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.glb':'model/gltf-binary','.svg':'image/svg+xml'};
const html=prefix=>`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body,canvas{margin:0;width:100%;height:100%;display:block;overflow:hidden;background:#433b6c}</style><canvas id="c"></canvas><script src="/babylon.js"></script><script type="module">
import {buildFantasylandForecourt} from "/${prefix}/models/fantasyland/forecourt.js";
import {daylightSky} from "/${prefix}/park-sky.js";
import {createFantasylandTwilight} from "/${prefix}/models/fantasyland/twilight.js";
const B=BABYLON,canvas=document.querySelector('#c'),compact=matchMedia('(pointer:coarse)').matches,engine=new B.Engine(canvas,true,{preserveDrawingBuffer:true,stencil:true,adaptToDeviceRatio:false}),scene=new B.Scene(engine);
scene.metadata={vkLowMemory:compact};scene.clearColor=new B.Color4(.67,.79,.87,1);scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogDensity=.0074;scene.fogColor.set(.67,.79,.87);
const hemi=new B.HemisphericLight('sky-light',new B.Vector3(0,1,0),scene);hemi.intensity=.746;hemi.diffuse.set(.83,.91,1);hemi.groundColor.set(.57,.48,.41);
const sun=new B.DirectionalLight('sun',new B.Vector3(-.96,-1,-.47),scene);sun.position.set(96,100,159);sun.diffuse.set(1,.905,.76);sun.intensity=1.06;
daylightSky(scene,sun,compact);createFantasylandTwilight(scene,{compact}).set(true);
scene.imageProcessingConfiguration.toneMappingEnabled=true;scene.imageProcessingConfiguration.toneMappingType=B.ImageProcessingConfiguration.TONEMAPPING_ACES;scene.imageProcessingConfiguration.exposure=1.09;scene.imageProcessingConfiguration.contrast=.988;
const root=buildFantasylandForecourt(scene,null,()=>true,{compact,lowMemory:compact}),snow=scene.getTransformNodeByName('snow-white-paris-exterior');
const camera=new B.FreeCamera('guest-eye',new B.Vector3(3.8,2.65,-107.3),scene);camera.minZ=.08;camera.maxZ=200;camera.fov=.90;scene.activeCamera=camera;
const views={
 'approach':[[3.8,2.65,-107.3],[16,4.65,-107.3],0],
 'door':[[8.15,2.55,-107.3],[16,2.95,-107.3],0],
 'queen':[[5.75,2.75,-108.35],[16,6.85,-107.3],10]
};
for(const key of Object.keys(views)){const [p,t]=views[key];if(!p.every(Number.isFinite)||!t.every(Number.isFinite))throw Error('bad camera');}
function aim(key){const [p,t,seconds]=views[key];camera.position.set(...p);camera.setTarget(new B.Vector3(...t));snow.metadata.queenPeek(seconds,true,true);camera.fov=key==='door'&&compact?1.10:.90;}
aim('approach');engine.resize();scene.render();await scene.whenReadyAsync();scene.render();
const q=snow.metadata,title=scene.getMaterialByName('snow-paris-carved-title-mat'),text=title.diffuseTexture,mask=title.emissiveTexture;
window.qa={ready:true,meta:{compact,gl:engine.webGLVersion,facadeVertices:q.vertices+q.queenMetrics.vertices,batches:q.batches+q.queenMetrics.batches,lights:scene.lights.length,atlas:text.getSize(),mask:mask?.getSize(),practical:q.practicalLighting||null},async frame(key){aim(key);scene.render();await scene.whenReadyAsync();aim(key);scene.render();return {png:canvas.toDataURL('image/png'),position:camera.position.asArray(),target:camera.getTarget().asArray(),queen:q.queenNode.isEnabled(),lost:!!engine._contextWasLost};}};
</script>`;
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://127.0.0.1'),prefix=u.pathname.split('/')[1],base=prefix==='before'?before:prefix==='after'?after:null;
 if(u.pathname==='/babylon.js')return res.writeHead(200,{'Content-Type':'text/javascript'}).end(fs.readFileSync(babylon));
 if(!base)return res.writeHead(404).end();if(u.pathname===`/${prefix}/view`)return res.writeHead(200,{'Content-Type':'text/html'}).end(html(prefix));
 const f=path.resolve(base,u.pathname.slice(prefix.length+2));if(!f.startsWith(base+path.sep)||!mime[path.extname(f)]||!fs.existsSync(f))return res.writeHead(404).end();return res.writeHead(200,{'Content-Type':mime[path.extname(f)]}).end(fs.readFileSync(f));
 }catch(e){return res.writeHead(500).end();}});
(async()=>{fs.mkdirSync(out,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const results={};try{for(const prefix of ['after','before'])for(const [variant,w,h] of [['compact',390,844],['desktop',1280,800]]){
  const context=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:variant==='compact',hasTouch:variant==='compact'}),page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{await page.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());await page.goto(url+'/'+prefix+'/view',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.qa?.ready,{}, {timeout:180000});const meta=await page.evaluate(()=>qa.meta);assert.equal(meta.compact,variant==='compact');assert(meta.gl>0);
  const poses={};for(const name of ['approach','door','queen']){const v=await page.evaluate(name=>qa.frame(name),name);assert(!v.lost);assert.equal(v.queen,name==='queen');fs.writeFileSync(path.join(out,`${prefix}-${variant}-${name}.png`),Buffer.from(v.png.split(',')[1],'base64'));poses[name]={position:v.position,target:v.target,queen:v.queen};console.log(prefix,variant,name,poses[name]);}assert.deepEqual(errors,[]);results[prefix+'-'+variant]={meta,poses};console.log(prefix,variant,meta);
  }finally{await context.close();}
 }
 for(const v of ['compact','desktop']){const a=results['after-'+v],b=results['before-'+v];assert.deepEqual(a.poses,b.poses);assert.equal(a.meta.lights,b.meta.lights);assert(a.meta.facadeVertices-b.meta.facadeVertices<1000);}
 fs.writeFileSync(path.join(out,'exterior-metrics.json'),JSON.stringify(results,null,2));console.log('PASS 12 matched actual courtyard captures, no new lights, camera and Queen timing unchanged');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
