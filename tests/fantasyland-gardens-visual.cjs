// Actual Babylon courtyard scene visual fixture: isolated local game modules,
// procedural geometry/textures, real blue-hour sky, no live player accounts.
// This is not a concept image or a claim of physical iOS certification.
// BABYLON_JS=/path/to/babylon.js CHROMIUM_EXECUTABLE=/path/to/chromium
// QA_ARTIFACT_DIR=/path/to/out node tests/fantasyland-courtyard-visual.cjs compact
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('node:http'),assert=require('node:assert/strict');
const base=path.resolve(process.env.VK_FIXTURE_ROOT||path.resolve(__dirname,'..')),bundle=process.env.BABYLON_JS,artifact=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(base,'qa-output'));
if(!bundle||!fs.existsSync(bundle))throw Error('Set BABYLON_JS to local Babylon bundle');
fs.mkdirSync(artifact,{recursive:true});
const html=`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body,#c{width:100%;height:100%;padding:0;margin:0;overflow:hidden;background:#433b6c}</style><script src="/babylon.js"></script></head><body><canvas id="c"></canvas><script type="module">
import {buildFantasylandForecourt} from '/models/fantasyland/forecourt.js';
import {buildSirMickeysExterior} from '/models/sir-mickeys/exterior.js';
import {buildSmallWorldDistrict} from '/models/small-world/builder.js';
import {buildImportsExterior} from '/models/small-world-imports/exterior.js';
import {daylightSky} from '/park-sky.js';
import {createFantasylandTwilight} from '/models/fantasyland/twilight.js';
const B=BABYLON,canvas=document.querySelector('#c'),compact=new URLSearchParams(location.search).has('compact');
const engine=new B.Engine(canvas,true,{preserveDrawingBuffer:true,stencil:true});engine.setHardwareScalingLevel(1);
const scene=new B.Scene(engine);
scene.clearColor=new B.Color4(.65,.76,.87,1);scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogDensity=.004;scene.fogColor.set(.65,.76,.87);
const sky=new B.HemisphericLight('sky-light',new B.Vector3(.1,1,0),scene);sky.intensity=.80;sky.diffuse.set(1,1,1);sky.groundColor.set(.55,.50,.51);
const sun=new B.DirectionalLight('sun',new B.Vector3(-.35,-.85,.45),scene);sun.intensity=.85;
daylightSky(scene,sun,compact);createFantasylandTwilight(scene,{compact}).set(true);
const camera=new B.FreeCamera('review',new B.Vector3(0,4.0,-91.8),scene);
camera.setTarget(new B.Vector3(0,2.30,-113));camera.fov=1.04;camera.minZ=.08;scene.activeCamera=camera;
const root=buildFantasylandForecourt(scene,null,()=>true,{compact,lowMemory:compact});
const district=buildSmallWorldDistrict(scene,null,{compact,lowMemory:compact,reducedMotion:()=>true});district.parent=root;const boutique=buildSirMickeysExterior(scene,root,{compact,lowMemory:compact});const imports=buildImportsExterior(scene,{lowMemory:compact});imports.parent=district;
const views=[[[0,3.8,-91.8],[0,1.8,-111]],[[3.2,4.1,-100.1],[-1.4,2.2,-116.7]],[[5.0,3.7,-104.5],[18.1,2.8,-108]], [[-8.0,3.1,-102.0],[-28,1.9,-106]], [[-7.7,3.3,-113.8],[-18.4,2.6,-123.9]], [[6.5,3.8,-121.1],[23.7,2.3,-125.2]], [[-24.7,3.6,-106.1],[-48.1,2.6,-113.0]], [[5.9,3.5,-92.9],[24.3,2.3,-95.2]]];
window.__courtQA={engine,scene,root,view(i){camera.position.set(...views[i][0]);camera.setTarget(new B.Vector3(...views[i][1]));}};
engine.runRenderLoop(()=>scene.render());window.addEventListener('resize',()=>engine.resize());
</script></body></html>`;
const mime={'.js':'text/javascript','.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.glb':'model/gltf-binary','.svg':'image/svg+xml','.json':'application/json'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://127.0.0.1');if(u.pathname==='/qa-court'){res.setHeader('Content-Type','text/html');return res.end(html);}
 if(u.pathname==='/babylon.js'){res.setHeader('Content-Type','text/javascript');return res.end(fs.readFileSync(bundle));}
 const f=path.resolve(base,'.'+u.pathname);if(!f.startsWith(base+path.sep)||!fs.existsSync(f)||!mime[path.extname(f)]||!fs.statSync(f).isFile())return res.writeHead(404).end();
 res.setHeader('Content-Type',mime[path.extname(f)]);res.end(fs.readFileSync(f));
 }catch(e){res.writeHead(500).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port,compact=process.argv[2]!=='desktop';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
 const page=await browser.newPage(compact?{viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1'}:{viewport:{width:1280,height:800},deviceScaleFactor:1});
 const errs=[];page.on('pageerror',e=>{errs.push(e.message);console.error('PAGEERROR',e.message)});page.on('crash',()=>errs.push('page crash'));
 await page.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort());
 await page.goto(url+'/qa-court'+(compact?'?compact=1':''),{waitUntil:'domcontentloaded',timeout:120000});
 await page.waitForFunction(()=>window.__courtQA?.scene.isReady()&&window.__courtQA.scene.getFrameId()>3,{},{timeout:120000});
 const metrics=await page.evaluate(()=>{const {scene,root,engine}=window.__courtQA,m=scene.getMeshByName('court-phase2-batched-decal'),t=m.material.diffuseTexture,ctx=t.getContext(),s=t.getSize();return {ready:t.isReady(),alpha:ctx.getImageData(0,0,1,1).data[3],gl:engine.webGLVersion,lost:!!engine._contextWasLost,phase2:root.metadata.phase2Finish,meshVertices:m.getTotalVertices(),atlas:s,triangles:root.getChildMeshes().reduce((a,m)=>a+m.getTotalIndices()/3,0)};});
 assert(metrics.gl>0&&metrics.ready&&!metrics.lost&&metrics.alpha===0);assert.equal(metrics.phase2.compact,compact);assert(metrics.meshVertices>0);console.log(JSON.stringify(metrics));await page.evaluate(()=>window.__courtQA.engine.stopRenderLoop());
 for(const [i,n] of ['arrival','carousel','snow-white','promenade','boutique','royal-gardens','small-world-seam','north-cottage'].entries()){
  if(process.env.QA_VIEW_LIST&&!process.env.QA_VIEW_LIST.split(',').includes(n))continue;
  const out=path.join(artifact,'court-gardens-'+(compact?'compact':'desktop')+'-'+n+'.png');
  // Render exactly one stable real frame after rotating the camera, then
  // read the preserved WebGL canvas without compositor/continuous-loop
  // contention. The scene is fully ready before this bounded capture.
  const png=await page.evaluate(i=>{const q=window.__courtQA;q.view(i);q.scene.render();q.engine.flushFramebuffer?.();return document.querySelector('#c').toDataURL('image/png');},i);fs.writeFileSync(out,Buffer.from(png.split(',')[1],'base64'));console.log(out);
 }
 assert.deepEqual(errs,[]);const more=await page.evaluate(()=>({metadata:__courtQA.root.metadata,loaded:__courtQA.scene.getActiveMeshes().length,meshes:__courtQA.scene.meshes.length}));console.log('scene',JSON.stringify(more));console.log('PASS true WebGL courtyard fixture '+(compact?'iPhone-sized compact':'desktop')+'; actual 3D geometry, atlas and light pools');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
