import assert from 'node:assert/strict';import http from 'node:http';import fs from 'node:fs/promises';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE?pathToFileURL(path.resolve(process.env.PLAYWRIGHT_MODULE)).href:'playwright');
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),babylon=process.env.BABYLON_FILE||'';assert(babylon,'supply local Babylon.js file');
const qaHtml=`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/models/jungle-cruise/game-v2.css"></head><body><main id="game-shell"><section class="jc-v2-overlay"><main class="jcv2-app"></main></section></main><script src="/test-babylon.js"></script><script type="module">
import {createSafariGame} from '/models/jungle-cruise/game-v2.js';import {createExplorer} from '/avatar.js';import {cameraCrop,canonicalToViewport} from '/models/jungle-cruise/world-v2.js';
let wall=10;const app=document.querySelector('.jcv2-app'),studio=await import('/models/guest/stylised.js');const look={gender:'female',face:'charming',skin:'#865238',hair:'#241b18',hairStyle:'long curls',eyes:'brown',outfitStyle:'fantasy royal coat',outfit:'#294d72',bottoms:'jeans',trousers:'#303b4a',shoes:'trainers',hat:'pirate tricorn',glasses:'none',beard:'none',lanyardVisible:false};
const game=await createSafariGame(app,{appearance:look,studio,makeAvatar:(sc,actor,look,options)=>createExplorer(sc,actor,look,false,studio,options),quality:.65,now:()=>wall,autoFrame:false,parkSession:{start:async()=>({status:'started',token:'abc00000-0000-4000-8000-000000000001',seed:1,protocol:2,durationMs:720000}),finish:async()=>({status:'invalid'}),abort:async()=>({status:'aborted'}),leaderboard:async()=>[],legacyLeaderboard:async()=>[],exit:()=>{}}});
window.safariQA={game,advance(ms,render=true){for(let i=0;i<ms;i+=50){wall+=50;game.frame(wall,false);}if(render)game.frame(wall,true);return game.snapshot;},aim(a){const c=app.querySelector('canvas'),r=c.getBoundingClientRect(),z=matchMedia('(max-width:650px) and (orientation:portrait)').matches?2.15:1,view=cameraCrop(game.snapshot,z,r.width/r.height),q=canonicalToViewport(a.u,a.v,view);return {x:r.left+q.x*r.width,y:r.top+q.y*r.height,inside:q.x>=0&&q.x<=1&&q.y>=0&&q.y<=1};}};
</script></body></html>`;
const mime={'.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.glb':'model/gltf-binary','.html':'text/html'};
const server=http.createServer(async(req,res)=>{try{let u=new URL(req.url,'http://127.0.0.1');if(u.pathname==='/qa.html'){res.setHeader('Content-Type','text/html');res.end(qaHtml);return;}const f=u.pathname==='/test-babylon.js'?babylon:path.resolve(repo,'.'+decodeURIComponent(u.pathname));if(f!==babylon&&!f.startsWith(repo+path.sep))throw Error('invalid path');res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.end(await fs.readFile(f));}catch{res.statusCode=404;res.end('Not found');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true});const errors=[];
 page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
 await page.goto(base+'/qa.html');await page.waitForFunction(()=>window.safariQA?.game, {timeout:120000});
 const metrics=[];
 for(const [width,height] of [[320,568],[390,844],[844,390]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(300);
  const b=await page.evaluate(()=>{
    const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,b:r.bottom,r:r.right};};
    const app=document.querySelector('.jcv2-app');
    return {size:[innerWidth,innerHeight],header:rect('.safari-header'),canvas:rect('.playfield'),controls:rect('.controls'),exit:rect('[data-action=exit]'),start:rect('[data-action=start]'),scroll:[app.scrollHeight,app.clientHeight],metrics:window.safariQA.game.metrics()};
  });
  assert(b.canvas.w>150&&b.canvas.h>90,JSON.stringify(b));
  assert(b.exit.r<=width+1&&b.controls.b<=height+1,JSON.stringify(b));
  assert(b.start.b<=height+1&&b.start.r<=width+1,JSON.stringify(b));
  assert(b.metrics.scene>100&&b.metrics.vertices>10000,JSON.stringify(b));
  metrics.push({size:b.size,canvas:[Math.round(b.canvas.w),Math.round(b.canvas.h)],controlsBottom:Math.round(b.controls.b),meshes:b.metrics.scene,vertices:b.metrics.vertices,compact:b.metrics.compact});
 }
 console.log('WebGL layout and model',JSON.stringify(metrics));
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(200);await page.getByRole('button',{name:'Start ranked expedition'}).click();
 await page.waitForFunction(()=>window.safariQA.game.snapshot.seed===1&&document.querySelector('.expedition-overlay').hidden);
 let captured=false;
 for(let i=0;i<180;i++){
  const s=await page.evaluate(()=>window.safariQA.advance(100,false));
  const a=s.animals.find(a=>a.emerge>=.95&&!a.captured);
  if(!a)continue;
  let pos=await page.evaluate(a=>window.safariQA.aim(a),a);
  if(!pos.inside){await page.getByRole('button',{name:'Overview'}).click();pos=await page.evaluate(a=>window.safariQA.aim(a),a);}
  if(!pos.inside)continue;
  await page.evaluate(()=>window.safariQA.advance(0,true));
  const before=s.photosTaken;
  await page.touchscreen.tap(pos.x,pos.y);
  const after=await page.evaluate(()=>window.safariQA.game.snapshot);
  assert.equal(after.photosTaken,before+1);assert(after.score>0,JSON.stringify(after.lastPhoto));captured=true;
  console.log('Actual WebGL safari photo',JSON.stringify({scene:after.scene,score:after.score,film:after.film,photo:after.lastPhoto.grade}));break;
 }
 assert(captured);assert.equal(errors.length,0,JSON.stringify(errors));await page.evaluate(()=>window.safariQA.game.dispose());await page.close();
 console.log('PASS real local Chromium WebGL render, three viewport HUD/controls, equipped avatar rig and actual tap photo');
}finally{await browser.close();await new Promise(r=>server.close(r));}
