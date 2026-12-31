const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),before=path.resolve(process.env.QA_BASELINE_DIR||root),artifact=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-output'));
const browserJS=process.env.BABYLON_JS;assert(browserJS&&fs.existsSync(browserJS),'Set BABYLON_JS');fs.mkdirSync(artifact,{recursive:true});
const html=`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body,canvas{width:100%;height:100%;margin:0;display:block;overflow:hidden;background:#37556a}</style><script src="/babylon.js"></script></head><body><canvas id="c"></canvas><script type="module">
import {buildMainStreetArcades} from './models/main-street/arcades.js';
const B=BABYLON,engine=new B.Engine(document.querySelector('#c'),true,{preserveDrawingBuffer:true}),scene=new B.Scene(engine);
scene.metadata={vkLowMemory:matchMedia('(pointer: coarse)').matches};
scene.clearColor=new B.Color4(.68,.79,.87,1);
const h=new B.HemisphericLight('soft daylight',new B.Vector3(0,1,0),scene);h.intensity=.82;h.groundColor.set(.40,.31,.23);h.diffuse.set(1,.93,.82);
const sun=new B.DirectionalLight('skylight',new B.Vector3(-.4,-.9,-.35),scene);sun.intensity=.52;sun.diffuse.set(1,.88,.73);
scene.imageProcessingConfiguration.toneMappingEnabled=true;scene.imageProcessingConfiguration.toneMappingType=B.ImageProcessingConfiguration.TONEMAPPING_ACES;scene.imageProcessingConfiguration.exposure=1.09;
const a=buildMainStreetArcades(scene),cam=new B.FreeCamera('preview',new B.Vector3(-27.5,2.1,24),scene);
scene.activeCamera=cam;cam.fov=.96;
const ground=B.MeshBuilder.CreateGround('approach',{width:90,height:100},scene);ground.position.set(0,-.02,-18);const mat=new B.StandardMaterial('paving',scene);mat.diffuseColor.set(.52,.43,.34);ground.material=mat;
window.setView=async(face)=>{const north=face==='town',z=north?12:-49,d=north?1:-1;cam.position.set(-27.5,2.15,z+d*(window.innerWidth<600?18:13));cam.setTarget(new B.Vector3(-27.5,4.75,z));await scene.whenReadyAsync();scene.render();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));scene.render();return {meshes:a.getChildMeshes().length,marquees:scene.getTransformNodeByName('discovery-arcade').metadata.discoveryMarquees??[],textures:scene.textures.filter(t=>t.name.includes('-marquee-lettering')).map(t=>[t.name,t.getSize()]),errors:scene.getEngine().getGlInfo()};};window.ready=true;
</script></body></html>`;
const server=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost'), parts=url.pathname.split('/').filter(Boolean);if(url.pathname==='/babylon.js'){res.setHeader('content-type','application/javascript');return fs.createReadStream(browserJS).pipe(res);}const [kind,...rest]=parts; const dir=kind==='before'?before:root;if(!rest.length){res.setHeader('content-type','text/html');return res.end(html);}const p=path.join(dir,...rest);if(!fs.existsSync(p)){res.statusCode=404;return res.end('missing');}res.setHeader('content-type',p.endsWith('.js')?'text/javascript':'application/octet-stream');fs.createReadStream(p).pipe(res);});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;const args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'];
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args});try{
for(const device of ['desktop','mobile']){
 const mobile=device==='mobile',context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const phase of process.env.QA_BASELINE_DIR?['before','after']:['after']){await page.goto('http://127.0.0.1:'+port+'/'+phase+'/');await page.waitForFunction(()=>window.ready===true,{timeout:60000});for(const face of ['town','plaza']){const info=await page.evaluate(f=>window.setView(f),face);console.log(device,phase,face,JSON.stringify(info));assert.equal(info.marquees.length,phase==='after'?2:0);if(phase==='after'){assert.equal(info.textures.length,2);assert(info.textures.every(t=>t[1].width===(mobile?512:1024)));}await page.screenshot({path:path.join(artifact,'discovery-marquee-'+device+'-'+phase+'-'+face+'.png')});}assert.deepEqual(errors,[]);}await context.close();}
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exit(1)});
