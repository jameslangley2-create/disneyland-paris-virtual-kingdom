// Actual Babylon WebGL matching before/after views of the existing horizon
// and Main Street side belts, captured directly from the renderer (no art
// mockups). Run with BABYLON_JS and CHROMIUM_EXECUTABLE.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),bundle=process.env.BABYLON_JS,artifact=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-output'));fs.mkdirSync(artifact,{recursive:true});
const fixture=`<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>html,body,canvas{width:100%;height:100%;margin:0;overflow:hidden}</style><canvas></canvas><script src="/babylon.js"></script><script type=module>
import {buildLandscapeGround,buildLandscapeBelts} from '/models/park-landscape/landscape.js';
import {daylightSky} from '/park-sky.js';
const B=BABYLON,canvas=document.querySelector('canvas'),engine=new B.Engine(canvas,true,{preserveDrawingBuffer:true,stencil:true}),scene=new B.Scene(engine);
scene.clearColor=new B.Color4(.65,.76,.87,1);scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogDensity=.004;scene.fogColor.set(.65,.76,.87);
const sky=new B.HemisphericLight('sky-light',new B.Vector3(.1,1,0),scene);sky.intensity=.8;sky.groundColor.set(.55,.50,.51);const sun=new B.DirectionalLight('sun',new B.Vector3(-.35,-.85,.45),scene);sun.intensity=.85;
daylightSky(scene,sun,true);buildLandscapeGround(scene);const camera=new B.FreeCamera('review',new B.Vector3(0,2,-100),scene);camera.minZ=.05;camera.maxZ=340;camera.fov=1;scene.activeCamera=camera;
let belt;
window.qa={async shot(kind,enhanced){belt?.dispose(false,true);belt=buildLandscapeBelts(scene,kind,{compact:true,lowMemory:true,enhancedCanopies:enhanced});
 if(kind==='horizon'){camera.position.set(0,2,-126);camera.setTarget(new B.Vector3(0,8,-174));}else{camera.position.set(23,2,-25);camera.setTarget(new B.Vector3(39,7,-27));}
 scene.render();await scene.whenReadyAsync();scene.render();return {png:canvas.toDataURL('image/png').split(',')[1],metrics:belt.metadata,gl:engine.webGLVersion};}};window.ready=true;
</script>`;
const mime={'.js':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');if(u.pathname==='/'){res.setHeader('Content-Type','text/html');return res.end(fixture);}if(u.pathname==='/babylon.js'){res.setHeader('Content-Type','text/javascript');return res.end(fs.readFileSync(bundle));}const f=path.resolve(root,'.'+u.pathname);if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');return res.end(fs.readFileSync(f));});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});try{const p=await b.newPage({viewport:{width:960,height:540},deviceScaleFactor:1});p.setDefaultTimeout(120000);const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());await p.goto(base);await p.waitForFunction(()=>window.ready);for(const kind of ['front','horizon'])for(const enhanced of [false,true]){const s=await p.evaluate(({kind,enhanced})=>window.qa.shot(kind,enhanced),{kind,enhanced});assert(s.gl);fs.writeFileSync(path.join(artifact,kind+'-'+(enhanced?'after':'before')+'.png'),Buffer.from(s.png,'base64'));console.log(kind,enhanced,s.metrics);}assert.deepEqual(errors,[]);console.log('PASS four matching WebGL screenshots');}finally{await b.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1});
