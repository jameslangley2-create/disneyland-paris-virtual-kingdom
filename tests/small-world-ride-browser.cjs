// Real renderer fixture. Tests only local static assets; no production accounts.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),bundle=process.env.BABYLON_JS,artifact=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-output'));
if(!bundle||!fs.existsSync(bundle))throw Error('Set BABYLON_JS to local Babylon bundle');
fs.mkdirSync(artifact,{recursive:true});
const sourceHtml=fs.readFileSync(path.join(root,'index.html'),'utf8');
const hud=sourceHtml.slice(sourceHtml.indexOf('    <div id="small-world-curtain"'),sourceHtml.indexOf('    <button id="main-street-shop-action"'));
const fixture=(compact)=>`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no">
<style>html,body{margin:0;width:100%;height:100%;background:#090d1d}#game-shell{position:relative;width:100%;height:100%;overflow:hidden}#renderCanvas{display:block;width:100%;height:100%;touch-action:none}*{box-sizing:border-box}</style>
<link rel="stylesheet" href="/ui/small-world-ride.css"><script src="/babylon.js"></script>
<main id="game-shell" class="small-world-riding"><canvas id="renderCanvas"></canvas>${hud}</main>
<script type="module">
import {createSmallWorldRide,SMALL_WORLD_CHAPTERS,SMALL_WORLD_DURATION} from '/models/small-world/ride.js';
const canvas=document.querySelector('canvas'),engine=new BABYLON.Engine(canvas,true,{preserveDrawingBuffer:true,stencil:true});
const park=new BABYLON.Scene(engine),ride=createSmallWorldRide(engine,{compact:${compact},reducedMotion:false});
window.qa={engine,ride,park,chapters:SMALL_WORLD_CHAPTERS,duration:SMALL_WORLD_DURATION,async advanceTo(t,look=0){
 let p=ride.pose();while(p.elapsed<t-.00001)p=ride.update(Math.min(.12,t-p.elapsed));ride.lookAt(look);for(let i=0;i<10;i++)p=ride.update(.02);
 const title=document.querySelector('#small-world-scene');title.textContent=p.chapter.title;document.querySelector('#small-world-subtitle').textContent=p.chapter.subtitle;document.querySelector('#small-world-progress').value=p.progress;document.querySelector('#small-world-clock').textContent=Math.floor((p.duration-p.elapsed)/60)+':'+String(Math.ceil((p.duration-p.elapsed)%60)).padStart(2,'0');
 document.querySelector('#small-world-ride-hud').classList.remove('hidden');document.querySelector('#small-world-curtain').classList.remove('hidden');document.querySelector('#small-world-curtain').style.opacity=p.fade;
 await ride.ready();ride.render();await ride.scene.whenReadyAsync();ride.render();return {index:p.index,id:p.chapter.id,metrics:ride.chapterMetrics,textures:ride.scene.textures.length,textureMiB:ride.scene.textures.reduce((n,t)=>{let s=t.getSize();return n+s.width*s.height*4*(t._texture?.generateMipMaps?4/3:1)/1048576;},0),position:ride.camera.position.asArray(),oneRoom:ride.scene.transformNodes.filter(n=>n.name.startsWith('sw-chapter-')).length,webgl:engine.webGLVersion};
}};
window.addEventListener('resize',()=>engine.resize());
window.qaReady=true;
</script>`;
const mime={'.js':'text/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.mp3':'audio/mpeg','.bin':'application/octet-stream'};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost');
 if(u.pathname==='/babylon.js'){res.setHeader('Content-Type','text/javascript');return res.end(fs.readFileSync(bundle));}
 if(u.pathname==='/sw-fixture'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(fixture(u.searchParams.get('compact')==='1'));}
 let p=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(u.pathname.endsWith('/'))p=path.join(p,'index.html');
 if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile())return res.writeHead(404).end();
 res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');let bytes=fs.readFileSync(p);
 if(p===path.join(root,'game.js'))bytes=Buffer.concat([bytes,Buffer.from('\nwindow.__smallWorldQA={world,state,engine,stream:fantasylandStreaming,worldControlsAvailable,releaseAllControls,blocksWalking,canBoardSmallWorld,startSmallWorld,updateSmallWorld,getSession:()=>smallWorldSession};')]);
 res.end(bytes);
});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
  const modes=[{id:'desktop',viewport:{width:1280,height:800},compact:false},{id:'mobile',viewport:{width:390,height:844},compact:true},{id:'landscape',viewport:{width:844,height:390},compact:true}];
  if(process.env.QA_MODE)modes.splice(0,modes.length,...modes.filter(m=>m.id===process.env.QA_MODE));
  for(const mode of modes){
   const p=await browser.newPage({viewport:mode.viewport,deviceScaleFactor:1,hasTouch:mode.compact});p.setDefaultTimeout(120000);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('crash',()=>errors.push('page crash'));
   await p.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
   await p.goto(base+'/sw-fixture?compact='+Number(mode.compact),{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>window.qaReady===true);
   const chapters=await p.evaluate(()=>window.qa.chapters);
   let start=0;
   for(let i=0;i<chapters.length;i++){
    const ch=chapters[i],fraction=[.26,.26,.36,.48,.34,.38,.42,.48,.34][i];
    const views=process.env.QA_SWEEP==='1'?[.18,.49,.82].flatMap((f,j)=>[-1,1].map(side=>({fraction:f,look:side*1.1,label:'-bay'+(j+1)+'-'+(side<0?'left':'right')}))):[{fraction,look:i===7?.95:i%2?-.22:.22,label:''}];
    for(const view of views){
     const v=await p.evaluate(({t,look})=>window.qa.advanceTo(t,look),{t:start+ch.duration*view.fraction,look:view.look});
     assert.equal(v.index,i);assert.equal(v.oneRoom,1);assert(v.webgl>=1);assert(v.textures<=2&&v.textureMiB<(mode.compact?2.60:4.35),'unexpected texture residency '+JSON.stringify(v));assert(v.metrics.vertices<(mode.compact?130000:280000));assert(v.metrics.heroTableaux.length===6);
     console.log(mode.id,ch.id,view.label,v.metrics,v.position,'textureMiB',v.textureMiB.toFixed(3));
     if(mode.id!=='landscape'||['europe','finale'].includes(ch.id))await p.screenshot({path:path.join(artifact,'small-world-'+mode.id+'-'+ch.id+view.label+'.png'),timeout:120000});
    }
    if(process.env.QA_SWEEP!=='1'&&process.env.QA_EXTENDED==='1'&&['europe','asia','africa','finale'].includes(ch.id)){await p.evaluate(({t,look})=>window.qa.advanceTo(t,look),{t:start+ch.duration*.64,look:i%2?1.05:-1.05});await p.screenshot({path:path.join(artifact,'small-world-'+mode.id+'-'+ch.id+'-alternate.png'),timeout:120000});}
    start+=ch.duration;
   }
   assert.equal(await p.evaluate(()=>{window.qa.ride.dispose();return window.qa.engine.scenes.length}),1);assert.deepEqual(errors,[]);
   await p.close();console.log('PASS real WebGL '+mode.id+' all nine chapters and exact scene cleanup');
  }
  if(process.env.QA_FULL==='1'){
   const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1'});
   await ctx.addInitScript(()=>localStorage.setItem('vk-avatar',JSON.stringify({starter:'park',name:'Synthetic Ride QA',gender:'male',face:'oval',hairStyle:'classic'})));
   await ctx.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base+'/'))return r.continue();if(u==='https://cdn.babylonjs.com/babylon.js')return r.fulfill({contentType:'text/javascript',body:fs.readFileSync(bundle)});if(u.includes('@supabase/supabase-js'))return r.fulfill({contentType:'text/javascript',body:'export function createClient(){return {auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async()=>({data:0,error:null})}}'});return r.abort();});
   const p=await ctx.newPage();p.setDefaultTimeout(180000);const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('crash',()=>errors.push('page crash'));
   await p.goto(base+'/?guestLab=1',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>!!window.__smallWorldQA);await p.locator('#portal-play').click();await p.waitForFunction(()=>window.__smallWorldQA.worldControlsAvailable());
   const place=async(x,z,alpha=Math.PI/2)=>p.evaluate(({x,z,alpha})=>{const q=window.__smallWorldQA;q.releaseAllControls();q.state.gateOpened=true;q.world.player.position.set(x,0,z);q.world.camera.target.set(x,1.5,z);q.world.camera.alpha=alpha;q.world.camera.beta=1.36;q.world.camera.radius=8;},{x,z,alpha});
   await place(0,-87.75);await p.locator('#renderCanvas').focus();await p.keyboard.down('w');await p.waitForFunction(()=>window.__smallWorldQA.stream.busy||window.__smallWorldQA.stream.loaded);await p.keyboard.up('w');await p.waitForFunction(()=>window.__smallWorldQA.stream.loaded&&!window.__smallWorldQA.stream.busy);
   await place(-42.7,-132.65);await p.waitForFunction(()=>window.__smallWorldQA.canBoardSmallWorld());
   const before=await p.evaluate(()=>({coins:window.__smallWorldQA.state.coins,scenes:window.__smallWorldQA.engine.scenes.length}));await p.screenshot({path:path.join(artifact,'small-world-actual-boarding.png')});
   await p.locator('#small-world-action').click();await p.waitForFunction(()=>window.__smallWorldQA.getSession()?.phase==='riding');
   assert.equal(await p.evaluate(()=>window.__smallWorldQA.engine.scenes.length),before.scenes+1);
   const checks=await p.evaluate(()=>{const q=window.__smallWorldQA,r=q.getSession().ride;while(r.pose().elapsed<100)r.update(.12);q.updateSmallWorld(0);return {visible:q.world.player.isEnabled(),locked:!q.worldControlsAvailable(),chap:r.pose().chapter.id};});assert(checks.locked&&!checks.visible);await p.screenshot({path:path.join(artifact,'small-world-actual-riding.png')});
   await p.locator('#small-world-exit').click();await p.waitForFunction(()=>!window.__smallWorldQA.getSession()&&window.__smallWorldQA.worldControlsAvailable());
   const after=await p.evaluate(()=>{const q=window.__smallWorldQA;return{coins:q.state.coins,scenes:q.engine.scenes.length,x:q.world.player.position.x,z:q.world.player.position.z,visible:q.world.player.isEnabled()};});assert.equal(after.coins,before.coins);assert.equal(after.scenes,before.scenes);assert.equal(after.x,-65.8);assert.equal(after.z,-132.65);assert(after.visible);
   await place(-42.7,-132.65);await p.waitForFunction(()=>window.__smallWorldQA.canBoardSmallWorld());await p.locator('#small-world-action').click();await p.waitForFunction(()=>window.__smallWorldQA.getSession()?.phase==='riding');await p.evaluate(()=>{const q=window.__smallWorldQA,r=q.getSession().ride;while(!r.pose().finished)r.update(.12);q.updateSmallWorld(0);});await p.waitForFunction(()=>!window.__smallWorldQA.getSession());assert.equal(await p.evaluate(()=>window.__smallWorldQA.engine.scenes.length),before.scenes);assert.equal(await p.evaluate(()=>window.__smallWorldQA.state.coins),before.coins);assert.deepEqual(errors,[]);await ctx.close();console.log('PASS actual park boarding, free coins unchanged, abort, exit position, replay complete, scene cleanup');
  }
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
