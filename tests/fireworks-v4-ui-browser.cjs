// Browser tests exercise the actual standalone private preview, actual DOM
// pointer paths, and the isolated logical clock only to accelerate 15 waves.
// No hosted database, signed-in account, external URL, or rewards are used.
const {spawn}=require('node:child_process');
const {chromium}=require(process.env.VK_PLAYWRIGHT_MODULE||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=process.env.VK_V4_UI_ROOT||path.resolve(__dirname,'..'),port=Number(process.env.VK_V4_UI_PORT||8793);
const origin='http://127.0.0.1:'+port,entry=origin+'/fireworks-v4-preview.html',seed=12345;
const pause=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const server=spawn(process.env.VK_PYTHON||'python',['-m','http.server',String(port),'--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
 const stop=()=>{try{server.kill()}catch{}};
 try{
  let ready=false;for(let i=0;i<40;i++){try{if((await fetch(entry)).ok){ready=true;break}}catch{}await pause(300)}assert.ok(ready,'local static preview server');
  const browser=await chromium.launch({executablePath:process.env.VK_CHROMIUM_BIN||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--disable-webgl'],timeout:60000});
  const errors=[],external=[],bad=[];
  async function newPage(viewport,accelerated=true){
   const ctx=await browser.newContext({viewport,hasTouch:true,isMobile:true,deviceScaleFactor:1});
   const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
   p.on('request',r=>{if(!r.url().startsWith(origin+'/')&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))external.push(r.url());});
   p.on('response',r=>{if(r.status()>=400)bad.push(r.url()+':'+r.status())});
   if(process.env.VK_BABYLON_JS)await p.route(origin+'/babylon.js',r=>r.fulfill({path:process.env.VK_BABYLON_JS,contentType:'text/javascript'}));
   if(accelerated)await p.route(entry+'?qa=1',r=>{
    let html=fs.readFileSync(path.join(root,'fireworks-v4-preview.html'),'utf8');
    html=html.replace('let api;const open=()=>','window.__qaClock=0;let api;const open=()=>').replace('ranked:false,previewOnly:true,practiceRivals:true,','ranked:false,previewOnly:true,practiceRivals:true,now:()=>window.__qaClock,');
    return r.fulfill({body:html,contentType:'text/html'});
   });
   await p.addInitScript(({seed})=>{const orig=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=(a)=>{if(a instanceof Uint32Array&&a.length===1){a[0]=seed-1;return a;}return orig(a)};},{seed});
   await p.goto(entry+(accelerated?'?qa=1':''),{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>window.previewReady,undefined,{timeout:90000});
   await p.getByRole('button',{name:'PLAY',exact:true}).click();
   await p.locator('.fw-stage:not([hidden])').waitFor({timeout:40000});
   return {p,ctx};
  }
  const captures=process.env.VK_V4_CAPTURE_DIR;if(captures)fs.mkdirSync(captures,{recursive:true});
  const snap=async(p,name)=>{if(captures)await p.screenshot({path:path.join(captures,name+'.jpg'),type:'jpeg',quality:92,timeout:30000});};
  try{
   // Actual wall-time native phone touch; no accelerated clock.
   const {p:real,ctx:realCtx}=await newPage({width:430,height:870},false);
   const first=await real.evaluate(async ({seed})=>{
    const {makeChallenge,shellPosition}=await import('/models/fireworks/rules-v4.js');const shell=makeChallenge(seed)[0];
    return new Promise((resolve,reject)=>{let count=0;const tick=()=>{const stage=document.querySelector('.fw-stage'),t=Number(stage.dataset.activeMs);if(t<shell.target-90&&count++<500){requestAnimationFrame(tick);return;}if(t>shell.target+100){reject(Error('native touch test missed apex on slow device'));return;}const canvas=document.querySelector('.fw-canvas'),r=canvas.getBoundingClientRect(),pos=shellPosition(shell,t,r.width,r.height);document.querySelectorAll('.fw-type')[shell.type].click();resolve({x:r.left+pos.x,y:r.top+pos.y});};requestAnimationFrame(tick);});
   },{seed});
   await real.touchscreen.tap(first.x,first.y);
   const nativeHint=await real.locator('.fw-live-hint').innerText();assert.match(nativeHint,/Flawless|Awesome|Good/);
   await snap(real,'V4-mobile-native-touch');
   await real.keyboard.press('Escape');await real.getByRole('button',{name:'Keep playing',exact:true}).waitFor();const t=await real.locator('.fw-stage').getAttribute('data-active-ms');await real.waitForTimeout(400);assert.equal(await real.locator('.fw-stage').getAttribute('data-active-ms'),t);await real.getByRole('button',{name:'Leave',exact:true}).click();await realCtx.close();
   console.log('PASS actual native mobile pointer, real-time timer and pause/leave',nativeHint);

   // Complete all 15 waves with the real DOM input path using a deterministic
   // logical clock in QA. Score must match the protocol on every hit.
   const {p,ctx}=await newPage({width:430,height:870});
   const setWall=async(wall)=>p.evaluate(async (wall)=>{window.__qaClock=wall;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));},wall);
   const expected=await p.evaluate(async({seed})=>{
    const {makeChallenge,createScorer,shellPosition,FIREWORKS_MAX_SCORE}=await import('/models/fireworks/rules-v4.js');
    const {ROUND_WINDOWS}=await import('/models/fireworks/timeline-v4.js');
    window.__qa={challenge:makeChallenge(seed),scorer:createScorer(seed),shellPosition,windows:ROUND_WINDOWS,expectedMax:FIREWORKS_MAX_SCORE};
    return FIREWORKS_MAX_SCORE;
   },{seed});assert.equal(expected,8690);
   const breaks=[];
   for(let wave=0;wave<15;wave++){
    const res=await p.evaluate(async({wave})=>{
     const {challenge,scorer,shellPosition,windows}=window.__qa,win=windows[wave],stage=document.querySelector('.fw-stage'),canvas=document.querySelector('.fw-canvas');
     const frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));let count=0;
     const selectors=document.querySelectorAll('.fw-type');
     for(const shell of challenge.filter(s=>s.round===wave)){
      window.__qaClock=win.wallStart+(shell.target-win.activeStart);await frame();
      const t=Number(stage.dataset.activeMs);if(t!==shell.target)throw Error('active clock mismatch '+wave+' '+t+' != '+shell.target);
      const b=canvas.getBoundingClientRect(),pos=shellPosition(shell,t,b.width,b.height);
      if(selectors[shell.type].hidden)throw Error('locked type '+shell.type+' on wave '+wave);
      selectors[shell.type].click();canvas.dispatchEvent(new PointerEvent('pointerdown',{clientX:b.left+pos.x,clientY:b.top+pos.y,pointerType:'touch',bubbles:true,cancelable:true}));
      const action={kind:'hit',id:shell.id,t,type:shell.type};scorer.apply(action);
      const actual=Number(document.querySelector('.fw-score strong').textContent.replace(/[^0-9]/g,''));
      if(actual!==scorer.snapshot().score)throw Error('score mismatch wave '+wave+' shell '+shell.id+' actual '+actual+' expected '+scorer.snapshot().score+' hint '+document.querySelector('.fw-live-hint').textContent);
      count++;
     }
     const bounds=canvas.getBoundingClientRect(),unlocked=[...selectors].filter(el=>!el.hidden).length;
     return {wave,count,score:scorer.snapshot().score,unlocked,canvasHeight:bounds.height,lastStreak:document.querySelector('.fw-v4-multiplier strong').textContent,wallEnd:win.wallEnd};
    },{wave});console.log('wave',JSON.stringify(res));assert.ok(res.canvasHeight>=160);
    if(wave===14){await snap(p,'V4-mobile-finale');await setWall(res.wallEnd);break;}
    await setWall(res.wallEnd);
    const b=await p.evaluate(()=>{const i=document.querySelector('.fw-intermission'),s=document.querySelector('.fw-stage'),card=i.querySelector('.fw-intermission-card'),r=card.getBoundingClientRect(),a=i.getBoundingClientRect();return {visible:!i.hidden,title:i.querySelector('h2').textContent,level:i.classList.contains('fw-v4-level-break'),standings:!i.querySelector('.fw-match-standings').hidden,rows:i.querySelectorAll('.fw-match-row').length,avatars:i.querySelectorAll('.fw-match-standings .fw-v4-portrait img').length,mini:!i.querySelector('.fw-v4-wave-self').hidden,miniText:i.querySelector('.fw-v4-wave-self').innerText,own:!!i.querySelector('.fw-match-row.own'),fits:r.left>=a.left&&r.right<=a.right&&card.scrollWidth<=card.clientWidth+2,live:s.dataset.liveShells,bursts:s.dataset.bursts}});
    assert.equal(b.visible,true);assert.equal(b.level,wave%3===2);assert.equal(b.standings,b.level);assert.equal(b.mini,!b.level);if(!b.level)assert.match(b.miniText,/ParkGuest[\s\S]*Place/);assert.equal(b.fits,true);assert.equal(b.live,'0');assert.equal(b.bursts,'0');
    if(wave===0)await snap(p,'V4-mobile-wave-self-rank');
    if(b.level){assert.equal(b.rows,6);assert.equal(b.avatars,6);assert.equal(b.own,true);await snap(p,'V4-mobile-level-'+(Math.floor(wave/3)+1)+'-standings');}
    breaks.push(b);console.log('break',JSON.stringify(b));
   }
   await p.locator('.fw-results:not([hidden])').waitFor();
   assert.equal(await p.locator('.fw-big-score').innerText(),'8,690');assert.equal(await p.locator('.fw-result-reward').innerText(),'Simulated match · no ranked reward');
   assert.equal(await p.locator('.fw-results .fw-match-row').count(),6);
   assert.match(await p.locator('.fw-result-stats').innerText(),/360 \/ 360/);assert.match(await p.locator('.fw-result-stats').innerText(),/15 \/ 15/);
   assert.equal(breaks.filter(x=>x.level).length,4);assert.equal(breaks.filter(x=>!x.level).length,10);await snap(p,'V4-mobile-final-results');
   await ctx.close();console.log('PASS all 360 flawless inputs, 8,690 exact, fifteen rounds, 14 clear boundaries and avatar standings');

   // Mixed interaction: missed shell keeps multiplier, a nonflawless attempt
   // resets it, Explode All consumes only matching shells and cools in active time.
   const {p:mixed,ctx:mixedCtx}=await newPage({width:390,height:844});
   const mixedResult=await mixed.evaluate(async({seed})=>{
    const {makeChallenge,createScorer,shellPosition}=await import('/models/fireworks/rules-v4.js'),challenge=makeChallenge(seed),scorer=createScorer(seed);
    const stage=document.querySelector('.fw-stage'),canvas=document.querySelector('.fw-canvas'),buttons=document.querySelectorAll('.fw-type'),power=document.querySelector('.fw-v4-explode');
    const step=async(t)=>{window.__qaClock=t;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));if(Number(stage.dataset.activeMs)!==t)throw Error('mixed active timestamp');};
    const hit=async(shell,t,type=shell.type)=>{await step(t);buttons[type].click();const b=canvas.getBoundingClientRect(),pos=shellPosition(shell,t,b.width,b.height);canvas.dispatchEvent(new PointerEvent('pointerdown',{clientX:b.left+pos.x,clientY:b.top+pos.y,pointerType:'touch',bubbles:true,cancelable:true}));scorer.apply({kind:'hit',id:shell.id,t,type});};
    await hit(challenge[0],challenge[0].target);await hit(challenge[1],challenge[1].target);await hit(challenge[2],challenge[2].target);
    const comboText=document.querySelector('.fw-v4-combo-card').innerText,multBefore=document.querySelector('.fw-v4-multiplier strong').textContent;
    // Intentionally skip shell 3, then check multiplier still unchanged.
    await step(challenge[4].target);const multSkip=document.querySelector('.fw-v4-multiplier strong').textContent;
    await hit(challenge[4],challenge[4].target,(challenge[4].type+1)%2);const reset=document.querySelector('.fw-v4-multiplier strong').textContent;
    await step(challenge[5].target);buttons[challenge[5].type].click();power.click();scorer.apply({kind:'all',t:challenge[5].target,type:challenge[5].type});const cooling=power.disabled;
    const score=Number(document.querySelector('.fw-score strong').textContent.replace(/[^0-9]/g,''));if(score!==scorer.snapshot().score)throw Error('mixed score mismatch');
    await step(challenge[5].target+10000);const ready=!power.disabled;
    return {comboText,multBefore,multSkip,reset,cooling,ready,score};
   },{seed});assert.match(mixedResult.comboText,/COMPLETE/);assert.equal(mixedResult.multBefore,'×2.5');assert.equal(mixedResult.multSkip,'×2.5');assert.equal(mixedResult.reset,'×1.0');assert.equal(mixedResult.cooling,true);assert.equal(mixedResult.ready,true);
   console.log('PASS combo, missed shell, wrong match reset, Explode All cooldown',JSON.stringify(mixedResult));
   await mixed.keyboard.press('2');assert.equal(await mixed.locator('.fw-type[aria-pressed=true]').getAttribute('aria-label'),'Select Sun');
   await mixed.keyboard.press('7');assert.equal(await mixed.locator('.fw-type[aria-pressed=true]').getAttribute('aria-label'),'Select Sun','locked symbol cannot be selected by key');
   await mixed.keyboard.press('ArrowRight');assert.equal(await mixed.locator('.fw-type[aria-pressed=true]').getAttribute('aria-label'),'Select Star');
   await mixed.keyboard.press('ArrowLeft');assert.equal(await mixed.locator('.fw-type[aria-pressed=true]').getAttribute('aria-label'),'Select Sun');
   await mixedCtx.close();console.log('PASS keyboard unlocked selection and wrap');

   // Final palette fits all devices, including a small portrait and landscape.
   for(const viewport of [{width:320,height:568},{width:844,height:390},{width:960,height:680}]){
    const {p:screen,ctx:screenCtx}=await newPage(viewport);
    await screen.evaluate(async()=>{const {ROUND_WINDOWS}=await import('/models/fireworks/timeline-v4.js');window.__qaClock=ROUND_WINDOWS[14].wallStart+5000;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
    const dim=await screen.evaluate(()=>{const stage=document.querySelector('.fw-stage'),canvas=document.querySelector('.fw-canvas'),btns=[...document.querySelectorAll('.fw-type')].filter(b=>!b.hidden),rect=stage.getBoundingClientRect(),c=canvas.getBoundingClientRect(),power=document.querySelector('.fw-v4-explode').getBoundingClientRect();return {buttons:btns.length,h:c.height,fit:btns.every(b=>{const r=b.getBoundingClientRect();return r.left>=rect.left&&r.right<=rect.right&&r.bottom<=innerHeight&&r.top>=c.bottom-1;})&&power.bottom<=innerHeight,overflow:stage.scrollWidth>stage.clientWidth+1}});
    console.log('viewport',viewport,dim);assert.equal(dim.buttons,7);assert.ok(dim.h>=80);assert.equal(dim.fit,true);assert.equal(dim.overflow,false);await snap(screen,'V4-palette-'+viewport.width+'x'+viewport.height);
    await screenCtx.close();
   }
   for(const viewport of [{width:320,height:568},{width:844,height:390},{width:960,height:680}]){
   const {p:rankPage,ctx:rankCtx}=await newPage(viewport);
   const rankFit=await rankPage.evaluate(async()=>{const {ROUND_WINDOWS}=await import('/models/fireworks/timeline-v4.js');window.__qaClock=ROUND_WINDOWS[2].wallEnd;
     await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
     const board=document.querySelector('.fw-intermission .fw-match-standings'),rows=[...board.querySelectorAll('.fw-match-row')];
     // The shipping demo intentionally uses six. Include two extra visual
     // rows solely in this layout regression to verify the 8-player limit.
     for(let i=0;i<2;i++){const extra=rows[i+3].cloneNode(true);extra.querySelector('.fw-v4-standing-rank').textContent=String(7+i);board.append(extra);}
     const card=document.querySelector('.fw-intermission-card'),visible=[...board.querySelectorAll('.fw-match-row')];
     const bounds=card.getBoundingClientRect();
     return {count:visible.length,allVisible:visible.every(e=>{const r=e.getBoundingClientRect();return r.top>=bounds.top&&r.bottom<=bounds.bottom&&r.right<=bounds.right;}),noScroll:card.scrollHeight<=card.clientHeight+2,scrollHeight:card.scrollHeight,clientHeight:card.clientHeight,bounds:{top:bounds.top,bottom:bounds.bottom},rows:visible.map(e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right}})};});
   console.log('rank dimensions',viewport,rankFit);await snap(rankPage,'V4-eight-standings-'+viewport.width+'x'+viewport.height);assert.equal(rankFit.count,8);assert.equal(rankFit.allVisible,true);assert.equal(rankFit.noScroll,true);await rankCtx.close();console.log('PASS maximum 8-player no-scroll standings',viewport,rankFit);
   }
   assert.deepEqual(errors,[]);assert.deepEqual(external,[]);assert.deepEqual(bad,[]);console.log('PASS private V4 UI, no external requests, missing resources or page errors');
  }finally{await browser.close()}
 }finally{stop()}
})().catch(e=>{console.error(e);process.exitCode=1});
