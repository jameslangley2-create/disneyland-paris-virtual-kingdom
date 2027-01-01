// Real local WebGL render of both complete Railroad journey scenes; no live
// account or media access. Uses the same ride module/controller/UI as game.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),bundle=process.env.BABYLON_JS,out=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-railroad-visual'));if(!bundle||!fs.existsSync(bundle))throw Error('set BABYLON_JS');
const html=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body,#host,canvas{width:100%;height:100%;padding:0;margin:0}#host{position:relative;overflow:hidden}.hidden{display:none}</style><link rel="stylesheet" href="/ui/railroad.css"><script src="/babylon.js"></script><main id="host"><canvas id="canvas"></canvas></main><script type="module">
import {createRailroadRide} from '/models/railroad/ride-scene.js';
import {railroadRoute} from '/models/railroad/routes.js';
import {railroadTravelFrame} from '/models/railroad/journey.js';
import {createRailroadUI} from '/ui/railroad.js';
import {createExplorer} from '/avatar.js';
import * as studio from '/models/guest/stylised.js';
const B=BABYLON,engine=new B.Engine(document.getElementById('canvas'),true,{preserveDrawingBuffer:true,stencil:true}),compact=new URLSearchParams(location.search).has('compact');
const look={...studio.defaults,starter:'park',name:'Railway guest',gender:'female',face:'oval',hairStyle:'classic',hair:'#503a32',skin:'#f1c7a5',eyes:'hazel',outfitStyle:'varsity',outfit:'#21395c',bottoms:'jeans',trousers:'#486987',shoes:'trainers',hat:'none',glasses:'none',beard:'none'};
const ui=createRailroadUI({host:document.querySelector('#host'),onBoard(){},onCancel(){}});let ride=null,route=null;
window.__railQA={engine,get ride(){return ride},async start(from,to){ride?.dispose();route=railroadRoute(from,to);ride=createRailroadRide(engine,{route,compact,makeAvatar:(s,a)=>createExplorer(s,a,look,compact,studio,{lanyard:false})});ui.open(from);ui.update({active:true,phase:'riding',route,message:'All aboard'});await this.frame(0);},async frame(t){const f=railroadTravelFrame(route,t);ride.update(f);ui.frame(f);for(let i=0;i<2;i++){ride.render();await new Promise(r=>requestAnimationFrame(r));}return {seat:ride.seatPose,inside:ride.insideTunnel,position:ride.train.root.position.z,frame:ride.scene.getFrameId(),lost:!!engine._contextWasLost,geometry:ride.metrics.vertices};},finish(){ride.dispose();ui.close();return engine.scenes.length;}};
</script>`;
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');if(u.pathname==='/qa')return res.writeHead(200,{'Content-Type':'text/html'}).end(html);if(u.pathname==='/babylon.js')return res.writeHead(200,{'Content-Type':'text/javascript'}).end(fs.readFileSync(bundle));const f=path.resolve(root,'.'+u.pathname);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'}).end(fs.readFileSync(f));});
(async()=>{fs.mkdirSync(out,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});try{
for(const mode of (process.env.QA_PROFILE||'mobile,desktop').split(',')){
 const compact=mode==='mobile',page=await browser.newPage(compact?{viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1}:{viewport:{width:1280,height:800},deviceScaleFactor:1}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('crash',()=>errors.push('crash'));await page.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());await page.goto(url+'/qa'+(compact?'?compact':''));await page.waitForFunction(()=>!!window.__railQA);
 for(const [from,to] of [['main-street','fantasyland'],['fantasyland','main-street']]){
  await page.evaluate(([a,b])=>window.__railQA.start(a,b),[from,to]);
  for(const [name,t] of [['boarding',.3],['seated',1.2],['departed',3.5],['tunnel',7.70],['loading',8.5]]){const metrics=await page.evaluate(t=>window.__railQA.frame(t),t);assert(!metrics.lost);assert.equal(metrics.seat,t>=1.2);assert(metrics.geometry>100000);if(name==='loading')assert(metrics.inside);if(name!=='loading'){const file=path.join(out,mode+'-'+from+'-'+name+'.png');await page.screenshot({path:file});console.log(file,JSON.stringify(metrics));}}
  assert.equal(await page.evaluate(()=>window.__railQA.finish()),0);
 }
 assert.deepEqual(errors,[]);await page.close();
}
console.log('PASS actual WebGL route scenes, boarding/seat, departure, tunnel, both orientations and exact scene disposal');
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
