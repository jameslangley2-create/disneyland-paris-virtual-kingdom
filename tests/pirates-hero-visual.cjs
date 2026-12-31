// Actual in-game room builder, interactive lid and game-equivalent view.
// No production accounts, rewards or network requests beyond localhost.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),out=path.resolve(process.env.QA_ARTIFACT_DIR||'qa-pirates'),bundle=process.env.BABYLON_JS||require.resolve('babylonjs/babylon.js'),tag=process.env.QA_TAG||'after';
const fixture=()=>`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body,canvas{width:100%;height:100%;margin:0;overflow:hidden;background:#10121c;display:block}</style><canvas></canvas><script src="/babylon.js"></script><script type=module>
import {buildPiratesTreasureRoom} from '/models/pirates-treasure/room.js';
import {piratesRoom,piratesSpawn,piratesChests,piratesCameraRadius} from '/models/pirates-treasure/layout.js';
import {createExplorer} from '/avatar.js';import * as studio from '/models/guest/stylised.js';
const B=BABYLON,canvas=document.querySelector('canvas'),engine=new B.Engine(canvas,true,{preserveDrawingBuffer:true,stencil:true,adaptToDeviceRatio:false}),scene=new B.Scene(engine);
const compact=matchMedia('(pointer:coarse)').matches;scene.metadata={vkLowMemory:compact};
if(/swiftshader/i.test(engine.getGlInfo().renderer))engine.setHardwareScalingLevel(compact?1.05:1.19);
scene.clearColor.set(.67,.79,.87,1);scene.fogMode=B.Scene.FOGMODE_NONE;
const hemi=new B.HemisphericLight('sky-light',new B.Vector3(0,1,0),scene);hemi.intensity=.746;hemi.diffuse.set(.83,.91,1);hemi.groundColor.set(.57,.48,.41);
const sun=new B.DirectionalLight('sun',new B.Vector3(-.96,-1,-.47),scene);sun.position.set(96,100,159);sun.diffuse.set(1,.905,.76);sun.intensity=1.06;
scene.imageProcessingConfiguration.toneMappingEnabled=true;scene.imageProcessingConfiguration.toneMappingType=B.ImageProcessingConfiguration.TONEMAPPING_ACES;scene.imageProcessingConfiguration.exposure=1.09;scene.imageProcessingConfiguration.contrast=.988;
const camera=new B.ArcRotateCamera('park-camera',Math.PI/2,1.35,7.8,new B.Vector3(piratesSpawn.x,1.5,piratesSpawn.z),scene);camera.minZ=.05;camera.maxZ=600;scene.activeCamera=camera;
const p=new B.TransformNode('synthetic-guest',scene);const look={...studio.defaults,gender:'male',face:'oval',hairStyle:'classic',hair:'#503a32',skin:'#f1c7a5',outfitStyle:'varsity',outfit:'#21395c',bottoms:'jeans',trousers:'#486987',shoes:'trainers',hat:'none',glasses:'none',beard:'none'};
const rig=createExplorer(scene,p,look,false,studio,{lanyard:false});p.rotation.y=Math.PI;
const count=()=>({sceneMeshes:scene.meshes.length,materials:scene.materials.length,textures:scene.textures.length,lights:scene.lights.length}),before=count(),beforeTexIds=new Set(scene.textures.map(t=>t.uniqueId)),t=performance.now(),selected=[],room=buildPiratesTreasureRoom(scene,{onChest:id=>selected.push(id)});const buildMs=performance.now()-t;room.enable(true);
const all=room.root.getChildMeshes(),meta={buildMs,meshes:all.length,vertices:all.reduce((n,m)=>n+m.getTotalVertices(),0),triangles:all.reduce((n,m)=>n+m.getTotalIndices()/3,0),textures:scene.textures.length-before.textures,materials:scene.materials.length-before.materials,textureMiB:scene.textures.reduce((s,t)=>{const n=t.getSize();return s+n.width*n.height*4*(t._texture?.generateMipMaps?4/3:1)},0)/1048576,actors:room.actors.length,lights:room.lights.length,webGL:engine.webGLVersion};
const target=(x,z,alpha=Math.PI/2,beta=1.35,desired=7.8)=>{p.position.set(x,0,z);p.rotation.y=Math.PI;camera.alpha=alpha;camera.beta=beta;camera.target.set(x,1.5,z);camera.radius=piratesCameraRadius(x,z,alpha,beta,desired);};
const c=piratesChests[2];
window.qa={meta,async shot(name){room.reset();p.setEnabled(true);camera.fov=.8;
 if(name==='entry')target(piratesSpawn.x,piratesSpawn.z);
 if(name==='middle')target(piratesRoom.x,1.7,Math.PI/2,1.20,8.8);
 if(name==='overview'){p.setEnabled(false);camera.alpha=Math.PI/2;camera.beta=.95;camera.radius=16.2;camera.target.set(piratesRoom.x,2.1,-2.2);camera.fov=.99;}
 if(name==='chest'){p.setEnabled(false);camera.alpha=Math.PI/2+.20;camera.beta=1.19;camera.target.set(c.x,1.55,c.z);camera.radius=6.2;room.open(c.id,true);}
 engine.resize();scene.render();await scene.whenReadyAsync();scene.render();return {png:canvas.toDataURL('image/png'),pos:camera.position.asArray(),target:camera.target.asArray(),lid:room.actors[2].lid.rotation.x,active:scene.getActiveMeshes().length};},
 check(){room.reset();const a=room.actors[2];a.hit.actionManager.processTrigger(B.ActionManager.OnPickTrigger,B.ActionEvent.CreateNew(a.hit));const hit=selected[0]===c.id;let callback=0;room.open(c.id,false,()=>callback++);for(let i=0;i<100;i++)room.update(.05);const opened=a.lid.rotation.x<-1&&a.lootRoot.isEnabled()&&callback===1;room.enable(false);const disabled=!room.root.isEnabled()&&room.lights.every(l=>!l.isEnabled())&&a.lid.rotation.x===0;const afterDisable=count();let disposed=false;if(room.dispose){room.dispose();disposed=true;}else{room.root.dispose(false,true);for(const l of room.lights)l.dispose();}return {hit,opened,disabled,disposed,before,afterDisable,after:count(),retainedTextures:scene.textures.filter(t=>!beforeTexIds.has(t.uniqueId)).map(t=>({name:t.name,size:t.getSize()}))};}};
window.ready=true;
</script>`;
const types={'.js':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.json':'application/json','.jpg':'image/jpeg'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');if(u.pathname==='/')return res.writeHead(200,{'Content-Type':'text/html'}).end(fixture());if(u.pathname==='/babylon.js')return res.writeHead(200,{'Content-Type':'text/javascript'}).end(fs.readFileSync(bundle));const f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'}).end(fs.readFileSync(f));});
(async()=>{fs.mkdirSync(out,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});const metrics={};try{
 for(const [profile,viewport] of [['desktop',{width:1250,height:800}],['mobile',{width:390,height:844}]]){
   if(process.env.QA_PROFILE&&process.env.QA_PROFILE!==profile)continue;
   const p=await b.newPage({viewport,hasTouch:profile==='mobile',isMobile:profile==='mobile',deviceScaleFactor:1});let errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error('PAGE',e.message)});await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
   await p.goto(url,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.ready,{},{timeout:180000});const meta=await p.evaluate(()=>qa.meta);assert.equal(meta.actors,5);assert(meta.webGL);console.log(tag,profile,JSON.stringify(meta));const shots={};
   for(const view of (process.env.QA_VIEW?[process.env.QA_VIEW]:['entry','middle','overview','chest'])){const d=await p.evaluate(v=>qa.shot(v),view);fs.writeFileSync(path.join(out,tag+'-'+profile+'-'+view+'.png'),Buffer.from(d.png.split(',')[1],'base64'));shots[view]={pos:d.pos,target:d.target,lid:d.lid,active:d.active};console.log('CAPTURE',tag,profile,view,JSON.stringify(shots[view]));}
   const check=await p.evaluate(()=>qa.check());assert(check.hit&&check.opened&&check.disabled);if(tag==='after'){assert(check.disposed);for(const k of ["sceneMeshes","materials","lights"])assert.equal(check.after[k],check.before[k]);assert(check.retainedTextures.every(t=>t.size.width*t.size.height<=64),"nontrivial texture retained");}assert.deepEqual(errors,[]);metrics[profile]={meta,shots,check};console.log('ROOM LIFECYCLE',JSON.stringify(check));await p.close();
 }fs.writeFileSync(path.join(out,tag+'-metrics.json'),JSON.stringify(metrics,null,2));console.log('PASS room render, real chest action, animation, disable'+(tag==='after'?', exact disposal':''));
 }finally{await b.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
