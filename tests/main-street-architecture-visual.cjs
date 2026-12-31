// Matched real WebGL views of the same 17 facade assets (both detail tiers).
// Does not authenticate or enter production. Same camera and daylight before/after.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),bundle=process.env.BABYLON_JS,artifact=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-output'));fs.mkdirSync(artifact,{recursive:true});
const fixture=`<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>html,body,canvas{width:100%;height:100%;margin:0;overflow:hidden}</style><canvas></canvas><script src="/babylon.js"></script><script type=module>
import {buildMainStreetFacades} from '/models/main-street/facades.js';
import {buildMainStreetGround} from '/models/main-street/street-ground.js';
import {daylightSky} from '/park-sky.js';
const B=BABYLON,canvas=document.querySelector('canvas'),engine=new B.Engine(canvas,true,{preserveDrawingBuffer:true,stencil:true}),scene=new B.Scene(engine),enhanced=new URL(location.href).searchParams.get('enhanced')==='1',materials=new URL(location.href).searchParams.get('materials')==='1',lighting=new URL(location.href).searchParams.get('lighting')==='1';
scene.clearColor=new B.Color4(.66,.76,.87,1);scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogDensity=.002;scene.fogColor.set(.66,.76,.87);
const sky=new B.HemisphericLight('sky-light',new B.Vector3(.1,1,0),scene);sky.intensity=.8;sky.groundColor.set(.55,.50,.47);
const sun=new B.DirectionalLight('sun',new B.Vector3(-.40,-.78,.44),scene);sun.intensity=.95;
daylightSky(scene,sun,true);const paving=new B.StandardMaterial('paving',scene);paving.diffuseColor.set(.72,.64,.54);
buildMainStreetGround(scene,paving,null,()=>true,{detailedCrowns:enhanced||materials||lighting});
const floor=B.MeshBuilder.CreateGround('backstop',{width:90,height:130},scene);floor.position.set(0,-.035,-18);floor.material=paving;
const building=buildMainStreetFacades(scene,null,{enhancedArchitecture:enhanced||materials||lighting,richMaterials:lighting||(materials&&enhanced),architecturalLighting:lighting&&enhanced});
const camera=new B.FreeCamera('review',new B.Vector3(3,3,12),scene);camera.minZ=.05;camera.maxZ=220;camera.fov=.91;scene.activeCamera=camera;
const views={emporium:[[1.2,3.0,15.8],[14,7.4,6.15]],walts:[[1.8,3.0,-13.8],[14,7.6,-24.6]],caseys:[[3.2,3.1,-55],[14,7.8,-45.4]],harringtons:[[-3.5,3.0,-21],[-14,6.5,-28.8]],axis:[[0,3,11],[0,3.8,-35]]};
window.qa={async shot(name){const [p,t]=views[name];camera.position.set(...p);camera.setTarget(new B.Vector3(...t));scene.render();await scene.whenReadyAsync();scene.render();return {png:canvas.toDataURL('image/png').split(',')[1],meta:building.metadata,gl:engine.webGLVersion};}};window.ready=true;
</script>`;
const mime={'.js':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.glb':'model/gltf-binary','.json':'application/json'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');if(u.pathname==='/'){res.setHeader('Content-Type','text/html');return res.end(fixture);}if(u.pathname==='/babylon.js'){res.setHeader('Content-Type','text/javascript');return res.end(fs.readFileSync(bundle));}const f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');return res.end(fs.readFileSync(f));});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});try{
 for(const mode of [{id:'desktop',viewport:{width:1100,height:760},hasTouch:false,isMobile:false,deviceScaleFactor:1},{id:'compact',viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1}]){
  if(process.env.QA_MODE&&process.env.QA_MODE!==mode.id)continue;
  for(const enhanced of (process.env.QA_ENHANCED_ONLY==='1'?[true]:[false,true])){
   const {id,...options}=mode,p=await b.newPage(options);p.setDefaultTimeout(180000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());await p.goto(base+'/?enhanced='+Number(enhanced)+'&materials='+Number(process.env.QA_MATERIALS==='1')+'&lighting='+Number(process.env.QA_LIGHTING==='1'),{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.ready);
   for(const view of (process.env.QA_VIEW?[process.env.QA_VIEW]:process.env.QA_LANDMARKS==='1'?['emporium','walts','caseys']:id==='compact'?['emporium','walts','caseys']:['emporium','walts','caseys','harringtons','axis'])){
    const shot=await p.evaluate(view=>window.qa.shot(view),view);assert(shot.gl);assert.equal(shot.meta.detailPass,enhanced||process.env.QA_MATERIALS==='1'||process.env.QA_LIGHTING==='1'?4:3);if(process.env.QA_MATERIALS==='1')assert.equal(shot.meta.authoredVictorianMaterials,enhanced);if(process.env.QA_LIGHTING==='1'){assert.equal(shot.meta.architecturalLighting,enhanced);assert.equal(shot.meta.shadedVertices>0,enhanced);}
    fs.writeFileSync(path.join(artifact,id+'-'+view+'-'+(enhanced?'after':'before')+'.png'),Buffer.from(shot.png,'base64'));console.log(id,enhanced,view,JSON.stringify(shot.meta.architecture));
   }
   assert.deepEqual(errors,[]);await p.close();
  }
 }
 console.log('PASS matched WebGL views of actual facade assets');
 }finally{await b.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1});
