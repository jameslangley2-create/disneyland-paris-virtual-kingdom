// Render the exact wearable on the production avatar rig, and make transparent
// retail thumbnails from the same geometry (not a separate illustration).
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),bundle=process.env.BABYLON_JS,art=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-output'));
if(!bundle||!fs.existsSync(bundle))throw Error('Set BABYLON_JS');fs.mkdirSync(art,{recursive:true});
const fixture=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><style>html,body,canvas{margin:0;width:100%;height:100%;overflow:hidden;display:block;background:transparent}</style><canvas></canvas><script src="/babylon.js"></script><script type=module>
import {createExplorer} from '/avatar.js';import * as studio from '/models/guest/stylised.js';
const B=BABYLON,V=B.Vector3,canvas=document.querySelector('canvas'),engine=new B.Engine(canvas,true,{preserveDrawingBuffer:true,stencil:true,alpha:true}),scene=new B.Scene(engine),player=new B.TransformNode('player',scene);
const camera=new B.ArcRotateCamera('wardrobe',Math.PI/2+.13,Math.PI/2,6,new V(0,1.8,0),scene);camera.mode=B.Camera.ORTHOGRAPHIC_CAMERA;camera.minZ=.01;camera.maxZ=30;
const hemi=new B.HemisphericLight('softbox',new V(0,1,1),scene);hemi.intensity=.72;hemi.groundColor.set(.34,.33,.40);
const key=new B.DirectionalLight('key',new V(-.55,-.65,-.68),scene);key.intensity=.68;key.diffuse.set(1,.96,.91);
const rim=new B.DirectionalLight('rim',new V(.50,-.3,.8),scene);rim.intensity=.53;rim.diffuse.set(.82,.90,1);
const compact=matchMedia('(pointer:coarse)').matches,base={...studio.defaults,gender:'male',face:'oval',hairStyle:'classic',hair:'#503a32',skin:'#f1c7a5',eyes:'brown',outfitStyle:'varsity',outfit:'#21395c',bottoms:'jeans',trousers:'#486987',shoes:'trainers',hat:'round ears',glasses:'none',beard:'none',starter:'park'},full={...base,outfitStyle:'fantasy sorcerer tunic',outfit:'#b02132',bottoms:'fantasy indigo trousers',trousers:'#303b4a',hat:'fantasy pointed hat'};
const a=createExplorer(scene,player,full,compact,studio,{lanyardVisible:false});
let isolated=new Map();function hide(m){if(!isolated.has(m))isolated.set(m,m.isEnabled(false));m.setEnabled(false);}
function under(m,n){for(let p=m.parent;p;p=p.parent)if(p===n)return true;return false;}
function frame(target,height,alpha,beta=1.54){camera.setTarget(target);camera.alpha=alpha;camera.beta=beta;const aspect=engine.getAspectRatio(camera);camera.orthoTop=height/2;camera.orthoBottom=-height/2;camera.orthoLeft=-height/2*aspect;camera.orthoRight=height/2*aspect;}
async function show({gender='male',kind='full',angle=Math.PI/2+.10,pose='idle',build='athletic'}={}){
 const look={...full,gender,build,skin:gender==='female'?'#ba7959':base.skin};if(kind==='hat')Object.assign(look,{outfitStyle:base.outfitStyle,outfit:base.outfit,bottoms:base.bottoms,trousers:base.trousers});if(kind==='trousers')Object.assign(look,{outfitStyle:base.outfitStyle,outfit:base.outfit,hat:'none'});
 // Restore previous isolation before applying the next real outfit.
 for(const [m,enabled] of isolated)m.setEnabled(enabled);isolated.clear();a.apply(look);for(let i=0;i<15;i++)a.updatePose(.035,pose==='run'?6:pose==='walk'?3:0,pose==='run',false);
 if(pose==='wave'){a.wave();for(let i=0;i<14;i++)a.updatePose(.035,0,false,false);}
 const product=['hat','robe','trousers'].includes(kind);scene.clearColor=product?new B.Color4(0,0,0,0):new B.Color4(.080,.114,.183,1);
 if(kind==='hat')for(const m of a.meshes)if(m.metadata?.fantasyStyle!=='hat:fantasy pointed hat')hide(m);
 if(kind==='robe')for(const m of a.meshes)if(under(m,a.head)||under(m,a.neck)||m===a.neck||m.name==="avatar-neck")hide(m);
 if(kind==='trousers')for(const m of a.meshes)if(!(m===a.hips||m.name==='avatar-thigh'||m.name==='avatar-trouser-crease'))hide(m);
 let min=new V(Infinity,Infinity,Infinity),max=new V(-Infinity,-Infinity,-Infinity),n=0,tris=0;
 for(const m of a.meshes.filter(m=>m.isEnabled()&&m.getTotalVertices())){m.computeWorldMatrix(true);const b=m.getBoundingInfo().boundingBox;min=B.Vector3.Minimize(min,b.minimumWorld);max=B.Vector3.Maximize(max,b.maximumWorld);n++;tris+=m.getTotalIndices()/3;}
 const center=min.add(max).scale(.5),height=Math.max(max.y-min.y,(max.x-min.x)/engine.getAspectRatio(camera))*1.15;
 frame(center,height,angle,product&&kind==='hat'?1.42:1.51);await scene.whenReadyAsync();scene.render();scene.render();return {n,tris,min:min.asArray(),max:max.asArray(),compact,webgl:engine.webGLVersion};
}
window.qa={show,scene,a};window.ready=true;
</script>`;
const mime={'.js':'text/javascript','.html':'text/html','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.json':'application/json'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');if(u.pathname==='/babylon.js'){res.setHeader('Content-Type','text/javascript');return res.end(fs.readFileSync(bundle));}if(u.pathname==='/fixture'){res.setHeader('Content-Type','text/html');return res.end(fixture);}const p=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');res.end(fs.readFileSync(p));});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;let browser;
try{browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
for(const mode of [{name:'desktop',width:780,height:900,compact:false},{name:'mobile',width:390,height:844,compact:true},{name:'cards',width:440,height:440,compact:false}]){
 if(process.env.QA_MODE&&mode.name!==process.env.QA_MODE)continue;
 const context=await browser.newContext({viewport:{width:mode.width,height:mode.height},deviceScaleFactor:1,hasTouch:mode.compact,isMobile:mode.compact});await context.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort());const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(url+'/fixture',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.ready===true,{},{timeout:120000});
 const views=mode.name==='cards'?[['hat',{kind:'hat',angle:Math.PI/2+.08}],['robe',{kind:'robe',angle:Math.PI/2+.06}],['trousers',{kind:'trousers',angle:Math.PI/2+.06}]]:[['front',{angle:Math.PI/2+.13}],['three-quarter',{angle:Math.PI/2+.58}],['back',{angle:Math.PI*1.5+.12}],['female',{gender:'female',angle:Math.PI/2-.23}],['running',{pose:'run',angle:Math.PI/2+.56}],['waving',{pose:'wave',angle:Math.PI/2+.22}]];
 for(const [name,options] of views){const r=await p.evaluate(o=>window.qa.show(o),options);console.log(mode.name,name,r);assert(r.webgl>=1);assert(r.n>0&&r.tris>0);if(mode.name==='cards')assert(r.n<100);else assert(r.compact===mode.compact);await p.screenshot({path:path.join(art,'sorcerer-'+mode.name+'-'+name+'.png'),omitBackground:mode.name==='cards',timeout:90000});}
 assert.deepEqual(errors,[]);await context.close();
}console.log('PASS real WebGL wearable, desktop and compact avatar poses, and actual geometry retail art');}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exit(1)});
