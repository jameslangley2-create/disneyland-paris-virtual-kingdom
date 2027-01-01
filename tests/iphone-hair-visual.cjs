// Matched WebGL portrait comparison of actual avatar code/geometry, compact
// iPhone-sized and desktop. The exact same view and appearance are rendered
// from selected live baseline and fixed private checkout.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const root=path.resolve(process.env.QA_REPO_ROOT||path.join(__dirname,'..')),bundle=process.env.BABYLON_JS,artifact=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-iphone-hair-portrait')),before=process.env.QA_BASELINE==='1',profile=process.env.QA_PROFILE||'mobile',label=before?'before':'after';if(!bundle||!fs.existsSync(bundle))throw Error('Set BABYLON_JS');
const html=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body,canvas{width:100%;height:100%;padding:0;margin:0;overflow:hidden;background:#d6c7ab}</style><script src="/babylon.js"></script><canvas id="c"></canvas><script type="module">
import {createExplorer} from '/avatar.js';
import * as studio from '/models/guest/stylised.js';
import {prepareBakedPortraits} from '/models/guest/portrait-baked.js?v=art2';
const B=BABYLON,compact=new URLSearchParams(location.search).has('compact');if(compact&&B.MaterialFlags)B.MaterialFlags.BumpTextureEnabled=false;
const engine=new B.Engine(document.querySelector('#c'),!compact,{preserveDrawingBuffer:true,stencil:true,adaptToDeviceRatio:false});engine.setHardwareScalingLevel(1);
const scene=new B.Scene(engine);scene.metadata={vkLowMemory:compact};scene.clearColor=new B.Color4(.79,.73,.62,1);
const h=new B.HemisphericLight('sky-light',new B.Vector3(0,1,0),scene);h.intensity=.746;h.diffuse=new B.Color3(.83,.91,1);h.groundColor=new B.Color3(.57,.48,.41);
const sun=new B.DirectionalLight('sun',new B.Vector3(-.96,-1,-.47),scene);sun.diffuse=new B.Color3(1,.905,.76);sun.intensity=1.06;
const actor=new B.TransformNode('actual-avatar',scene);await prepareBakedPortraits({compact,timeoutMs:7000});
const look={...studio.defaults,starter:'park',name:'Portrait QA',gender:'female',face:'oval',hairStyle:'long',hair:'#503a32',skin:'#f1c7a5',eyes:'blue',hat:'fireworks champion hat',outfitStyle:'varsity',outfit:'#21395c',bottoms:'jeans',trousers:'#486987',shoes:'trainers',glasses:'none',beard:'none'};
const parts=createExplorer(scene,actor,look,false,studio,{lanyard:false});
const cam=new B.FreeCamera('portrait',new B.Vector3(2,2.65,0),scene);cam.minZ=.04;cam.maxZ=25;cam.fov=compact?1.03:.75;scene.activeCamera=cam;
window.__hair={engine,scene,parts,async view(angle,style,hat){parts.apply({...look,hairStyle:style,hat});parts.updatePose(0,0,false,false,0,null);const R=compact?2.10:2.48;cam.position.set(Math.cos(angle)*R,2.72,Math.sin(angle)*R);cam.setTarget(new B.Vector3(0,2.63,0));for(let i=0;i<3;i++){scene.render();await new Promise(r=>requestAnimationFrame(r));}return this.stats();},stats(){const hair=parts.meshes.filter(m=>m.metadata?.portraitHair&&m.isEnabled());return {cap:parts.meshes.find(m=>m.name==='avatar-hair-cap').isEnabled(),active:hair.map(m=>({name:m.name,champion:!!m.metadata.championOnly,baked:!!m.metadata.bakedByBlender,vertices:m.getTotalVertices()})),hat:parts.meshes.filter(m=>m.metadata?.fireworksChampionHat&&m.isEnabled()).length,lost:!!engine._contextWasLost,gl:engine.webGLVersion};}};
</script>`;
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.webp':'image/webp','.png':'image/png','.glb':'model/gltf-binary','.json':'application/json'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');if(u.pathname==='/qa')return res.writeHead(200,{'Content-Type':'text/html'}).end(html);if(u.pathname==='/babylon.js')return res.writeHead(200,{'Content-Type':'text/javascript'}).end(fs.readFileSync(bundle));const f=path.resolve(root,'.'+u.pathname);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'}).end(fs.readFileSync(f));});
(async()=>{fs.mkdirSync(artifact,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port,compact=profile==='mobile';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{const page=await browser.newPage(compact?{viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1'}:{viewport:{width:900,height:700},deviceScaleFactor:1});
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('crash',()=>errors.push('crash'));await page.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());await page.goto(url+'/qa'+(compact?'?compact=1':''),{timeout:120000,waitUntil:'domcontentloaded'});await page.waitForFunction(()=>!!window.__hair,{},{timeout:120000});
const results={};for(const [name,angle,style,hat] of [['side',0,'long','fireworks champion hat'],['front',Math.PI/2,'long','fireworks champion hat'],['three-quarter',Math.PI*.32,'long','fireworks champion hat'],['no-hat',Math.PI*.32,'long','none'],['safari',Math.PI*.32,'long','safari'],['long-curls',Math.PI*.32,'long curls','fireworks champion hat']]){
 const v=await page.evaluate(([a,s,h])=>window.__hair.view(a,s,h),[angle,style,hat]);assert(v.gl>0&&!v.lost);results[name]=v;
 if(hat==='fireworks champion hat'){assert.equal(v.hat,8);if(before)assert(!v.active.some(m=>m.champion)&&v.cap);else assert(v.active.some(m=>m.champion&&m.name.includes('champion-cap'))&&!v.cap);}
 else assert(!v.active.some(m=>m.champion)&&v.hat===0);
 const file=path.join(artifact,label+'-'+profile+'-'+name+'.png');await page.screenshot({path:file});console.log(file,JSON.stringify(v));
}
assert.deepEqual(errors,[]);fs.writeFileSync(path.join(artifact,label+'-'+profile+'-portrait-metrics.json'),JSON.stringify(results,null,2));console.log('PASS matched true WebGL portrait',label,profile,'hat geometry/normal hair/other hat');await page.close();
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
