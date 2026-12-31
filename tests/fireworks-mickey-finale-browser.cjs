// Actual Fireworks V7 UI with isolated deterministic practice clock. No network
// account, production calls, fake DOM, synthetic player rewards or DB writes.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');const root=path.join(__dirname,'..'),art=process.env.QA_ARTIFACT_DIR||path.join(root,'qa-mickey-finale');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.wav':'audio/wav','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.glb':'model/gltf-binary','.bin':'application/octet-stream'};
const fixture=`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/models/fireworks/fireworks.css"><link rel="stylesheet" href="/models/fireworks/fireworks-v4.css"><link rel="stylesheet" href="/models/fireworks/finale-v7.css"><style>html,body{margin:0;overflow:hidden;background:#081326;color:white;font-family:system-ui}#game-shell{position:relative;width:100%;height:100dvh}</style></head><body><main id="game-shell"></main><script type="module">
import {createCastleFireworksV4} from "/models/fireworks/fireworks-v7.js";
import {makeChallenge,shellPosition,createScorer} from "/models/fireworks/rules-v7.js";
import {showTimeline,ROUND_WINDOWS} from "/models/fireworks/timeline-v4.js";
const seed=14627;let wall=0;
Object.defineProperty(crypto,"getRandomValues",{value(a){a[0]=seed-1;return a;}});
const cues=[];const soundEffects={prepare(){},play(k){cues.push(k)},stop(){},dispose(){}};
const ui=createCastleFireworksV4({soundEffects,host:document.getElementById("game-shell"),previewOnly:true,practiceRivals:true,reducedMotion:location.search.includes("reduced=1"),now:()=>wall,avatarAppearance:()=>({name:"QA Guest"})});
const challenge=makeChallenge(seed),expected=createScorer(seed);
window.qa={ui,challenge,expected,cues,setWall(n){wall=n;},clock(){return showTimeline(wall);},
 atTarget(round){return challenge.find(s=>s.round===round&&!s.finale).target},finale(round){return challenge.find(s=>s.round===round&&s.finale)},wallAt(round,active){return ROUND_WINDOWS[round].wallStart+active-ROUND_WINDOWS[round].activeStart;},
 tap(shell){const clock=showTimeline(wall),canvas=document.querySelector(".fw-canvas"),r=canvas.getBoundingClientRect(),p=shellPosition(shell,clock.elapsed,r.width,r.height);document.querySelectorAll(".fw-type")[shell.type].click();canvas.dispatchEvent(new PointerEvent("pointerdown",{clientX:r.left+p.x,clientY:r.top+p.y,pointerId:1,pointerType:"touch",bubbles:true}));return expected.apply({kind:"hit",id:shell.id,t:Math.floor(clock.elapsed),type:shell.type}).points},
 castFinale(){const clock=showTimeline(wall);document.querySelector(".fw-v4-explode").click();return expected.apply({kind:"finale",t:Math.floor(clock.elapsed),type:0}).points},
 expectedScore(){return expected.snapshot().score;}};
ui.open();window.qaReady=true;
</script></body></html>`;
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://127.0.0.1');if(u.pathname==='/qa'){res.writeHead(200,{'Content-Type':'text/html'}).end(fixture);return;}
if(!u.pathname.startsWith('/models/')){res.writeHead(404).end();return;}const f=path.resolve(root,'.'+u.pathname);if(!f.startsWith(root+path.sep)||!types[path.extname(f)]||!fs.existsSync(f)){res.writeHead(404).end();return;}
res.writeHead(200,{'Content-Type':types[path.extname(f)]}).end(fs.readFileSync(f));});
(async()=>{
 fs.mkdirSync(art,{recursive:true});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
 for(const [name,width,height] of [['mobile',390,844],['desktop',1366,768],['reduced',390,844],['missed',390,844],['early',390,844]]){
  const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1}),page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port+'/qa'+(name==='reduced'?'?reduced=1':''));await page.waitForFunction(()=>window.qaReady===true);
  await page.getByRole("button",{name:"HIGH SCORES",exact:true}).click();assert.deepEqual(await page.locator(".fw-ranking-tabs button").allTextContents(),["Best single show","Games played"]);await page.getByRole("button",{name:"‹ Back to rooftop"}).click();
  await page.getByRole('button',{name:'SOLO WITH CAST',exact:true}).click();await page.waitForSelector('.fw-stage:not([hidden])');
  const seek=async(round,active)=>{const wall=await page.evaluate(([r,a])=>qa.wallAt(r,a),[round,active]);await page.evaluate(v=>qa.setWall(v),wall);await page.waitForFunction(([r,a])=>{const s=document.querySelector('.fw-stage');return Number(s.dataset.wave)===r&&Math.abs(Number(s.dataset.activeMs)-a)<4},[round,active]);};
  const verify=async(finale,count)=>{const v=await page.evaluate(()=>{const stage=document.querySelector('.fw-stage'),field=document.querySelector('.fw-canvas-wrap').getBoundingClientRect(),bar=document.querySelector('.fw-v7-playbar').getBoundingClientRect(),icons=[...document.querySelectorAll('.fw-type:not([hidden])')].map(n=>n.getBoundingClientRect()),visible=n=>!!n&&n.getClientRects().length>0&&getComputedStyle(n).visibility!=='hidden'&&getComputedStyle(n).display!=='none';return {field:{w:field.width,h:field.height},bar:{w:bar.width,h:bar.height},icons:icons.map(r=>({w:r.width,h:r.height,left:r.left,right:r.right})),close:visible(document.querySelector('.fw-v7-play-close')),header:visible(document.querySelector('.fw-titlebar')),pop:!!document.querySelector('.fw-v7-finale-cue'),roundPopup:visible(document.querySelector('.fw-stage-intro')),timer:visible(document.querySelector('.fw-time')),mult:visible(document.querySelector('.fw-v4-multiplier')),explode:visible(document.querySelector('.fw-v4-explode')),disabled:document.querySelector('.fw-v4-explode').disabled,mode:stage.dataset.level,scroll:document.documentElement.scrollWidth};});assert(v.field.h>=height*.84,JSON.stringify(v));assert(v.bar.h<=height*.16+2);assert.equal(v.icons.length,count);assert(v.icons.every(i=>i.w>=31&&i.h>=35&&i.left>=0&&i.right<=width));assert(v.close&&!v.header&&!v.pop&&!v.timer&&!v.mult);assert.equal(v.explode,finale);if(finale)assert(!v.disabled&&!v.roundPopup);assert(v.scroll<=width);return v;};
  const first=await page.evaluate(()=>qa.challenge.find(s=>s.round===0));
  await seek(0,first.target);let normal=await verify(false,2);
  if(name==='mobile'||name==='desktop')await page.screenshot({path:path.join(art,'normal-'+name+'.png')});
  const pts=await page.evaluate(s=>qa.tap(s),first);assert(pts>0);assert.deepEqual(await page.evaluate(()=>qa.cues),["flawless"]);assert.equal(await page.locator('.fw-v7-playbar .fw-score strong').textContent(),String(pts));
  // Rocket group appears automatically, button available at launch and
  // remains usable before the flash; pressing early consumes the entire group.
  let f=await page.evaluate(()=>qa.finale(1));await seek(1,f.launch-1);await verify(false,2);
  await seek(1,f.target-700);await verify(true,2);const early=await page.evaluate(()=>qa.castFinale());assert(early>0&&early<4*24);assert.deepEqual(await page.evaluate(()=>qa.cues),["flawless","finale"]);await verify(false,2);assert.equal(await page.locator('.fw-stage').getAttribute('data-mickey-finale'),'false');
  // A later stage's seven-symbol bar is the narrowest/worst case; the final
  // synchronized volley is eight shells. Screenshot rising and flash.
  f=await page.evaluate(()=>qa.finale(9));await seek(9,name==='early'?f.target-1400:f.target-900);let rising=await verify(true,7);assert.equal(rising.field.h,normal.field.h,'no canvas resize when contextual control appears');
  if(name==='mobile'||name==='landscape'||name==='small-mobile')await page.screenshot({path:path.join(art,'finale-rising-'+name+'.png')});
  if(name!=='early'){await seek(9,f.target);await verify(true,7);assert.equal(await page.locator('.fw-v4-explode').getAttribute('data-finale'),'flash');}
  if(name==='mobile')await page.screenshot({path:path.join(art,'finale-flash-mobile.png')});
  let perfect=0;
  if(name==='missed'){await seek(9,f.expires+1);}
  else if(name==='early'){await seek(9,f.target-1400);perfect=await page.evaluate(()=>qa.castFinale());assert.equal(perfect,0);}
  else {perfect=await page.evaluate(()=>qa.castFinale());assert(perfect>early&&perfect<=8*24);assert.deepEqual(await page.evaluate(()=>qa.cues),["flawless","finale","finale"]);}
  await seek(9,(name==='early'?f.target-1400:f.target)+650+(name==='missed'?1600:0));
  const special=name!=='missed'&&name!=='early';
  assert.equal(await page.locator('.fw-stage').getAttribute('data-mickey-finale'),String(special));
  if(special){assert.equal(await page.locator('.fw-stage').getAttribute('data-bursts'),'0');await page.screenshot({path:path.join(art,'mickey-'+name+'.png')});await seek(9,f.target+1650);await page.screenshot({path:path.join(art,'mickey-fade-'+name+'.png')});await seek(9,f.target+2400);assert.equal(await page.locator('.fw-stage').getAttribute('data-mickey-finale'),'false');}
  const displayed=Number((await page.locator('.fw-v7-playbar .fw-score strong').textContent()).replace(/,/g,''));assert.equal(displayed,await page.evaluate(()=>qa.expectedScore()));
  // Show finishes naturally; standings and account-free practice result remain.
  await page.evaluate(()=>qa.setWall(442000));await page.waitForSelector('.fw-results:not([hidden])');assert.equal(await page.locator('.fw-results .fw-match-row').count(),8);assert.equal(await page.locator('.fw-results .fw-match-row[data-npc=true]').count(),7);assert.equal(await page.locator('.fw-results .fw-big-score').textContent(),String(displayed));assert.deepEqual(errors,[]);
  console.log(name,width+'x'+height,'sky',normal.field.h,'tray',normal.bar.h,'early',early,'perfect',perfect,'score',displayed);
  await ctx.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
