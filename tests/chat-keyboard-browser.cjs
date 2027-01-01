// Actual social module and production CSS; viewport/keyboard geometry is
// synthetic on desktop Chromium, not a physical iPhone/Android IME.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-chat-keyboard'));
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),nav=html.match(/<nav class="toolbar"[\s\S]*?<\/nav>/)[0].replace(' hidden>','>');
const fixture=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1, viewport-fit=cover, interactive-widget=resizes-visual"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/online/social.css"><link rel="stylesheet" href="/online/pin-trading.css"><link rel="stylesheet" href="/online/community.css"><main id="game-shell"><canvas id="renderCanvas" tabindex="0"></canvas>${nav}<div id="touch-controls" class="touch-controls"><div class="stick">MOVE</div><button id="run-button">RUN</button></div><div class="topbar">WALLET</div></main><script type=module>
import {createSocialUI} from '/online/social-ui.js';
const qa=window.qa={sent:[],typing:[],leave:0,canvasEvents:0,windowResizes:0,fail:false,worldKeys:[]};
window.addEventListener('resize',()=>qa.windowResizes++);
document.querySelector('#renderCanvas').addEventListener('pointerdown',()=>qa.canvasEvents++);
const ui=qa.ui=createSocialUI({host:document.querySelector('#game-shell'),getPins:()=>[],sendChat:async text=>{qa.sent.push(text);if(qa.fail)return {status:'error'};return {status:'sent'};},onTyping:t=>qa.typing.push(t),onLeaveComposer:()=>{qa.leave++;document.querySelector('#renderCanvas').focus({preventScroll:true});}});
ui.setEnabled(true);ui.setConnection({state:'online',zone:'park'});window.addEventListener('keydown',e=>{if(!ui.isTyping()&&e.target===document.querySelector('#renderCanvas'))qa.worldKeys.push(e.key);});
</script>`;
const types={'.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.html':'text/html','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://127.0.0.1');if(u.pathname==='/')return res.writeHead(200,{'Content-Type':'text/html'}).end(fixture);const p=path.resolve(root,'.'+u.pathname);if(!p.startsWith(root+path.sep)||!types[path.extname(p)]||!fs.existsSync(p))return res.writeHead(404).end();res.writeHead(200,{'Content-Type':types[path.extname(p)]});res.end(fs.readFileSync(p));});
function installViewport({omit=false,keyboard=false}={}){
 const vv=new EventTarget();
 const vk=new EventTarget();let v={height:innerHeight,width:innerWidth,offsetTop:0,offsetLeft:0,scale:1};
 let bounds={height:0,top:0,left:0,right:0};
 Object.defineProperty(vk,'boundingRect',{get:()=>bounds});
 for(const k of Object.keys(v))Object.defineProperty(vv,k,{get:()=>v[k]});
 Object.defineProperty(window,'visualViewport',{configurable:true,value:omit?undefined:vv});
 if(keyboard)Object.defineProperty(navigator,'virtualKeyboard',{configurable:true,value:vk});
 window.setSoftViewport=(next={},event='resize')=>{v={...v,...next};vv.dispatchEvent(new Event(event));};
 window.setSoftKeyboard=next=>{bounds=next;vk.dispatchEvent(new Event('geometrychange'));};
 if(omit===false)window.addEventListener('resize',()=>{v={...v,width:innerWidth,height:innerHeight};vv.dispatchEvent(new Event('resize'));});
}
const layout=page=>page.evaluate(()=>{const form=document.querySelector('.vk-social-inline'),input=form.querySelector('input'),send=form.querySelector('.vk-social-inline-send'),d=form.querySelector('.vk-social-inline-done'),r=n=>{const a=n.getBoundingClientRect();return {left:a.left,top:a.top,right:a.right,bottom:a.bottom,width:a.width,height:a.height}};return {form:r(form),input:r(input),send:r(send),done:r(d),canvas:r(document.querySelector('#renderCanvas')),dock:getComputedStyle(document.querySelector('.toolbar')).visibility,touch:getComputedStyle(document.querySelector('#touch-controls')).visibility,anchor:document.querySelector('.vk-social').dataset.chatAnchor??null,active:document.activeElement?.id??'',scroll:scrollY,windowResizes:qa.windowResizes,typing:qa.ui.isTyping(),panel:r(document.querySelector('.vk-social-panel')),panelHidden:getComputedStyle(document.querySelector('.vk-social-panel')).visibility==='hidden'};});
const near=(a,b)=>Math.abs(a-b)<2;
(async()=>{fs.mkdirSync(out,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});try{
 for(const [kind,w,h,mobile,omit,keyboard] of [['android',390,844,true,false,false],['iphone',390,844,true,false,false],['webview-no-viewport',360,800,true,true,false],['virtual-keyboard',390,844,true,false,true],['landscape',844,390,true,false,false],['desktop',1280,900,false,false,false]]){
  const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,userAgent:kind==='iphone'?'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1':mobile?'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36':undefined});await ctx.addInitScript(installViewport,{omit,keyboard});await ctx.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(origin);await page.waitForFunction(()=>window.qa?.ui);
  const input=page.locator('#vk-social-inline-message'),send=page.getByRole('button',{name:'Send park chat message'}),done=page.getByRole('button',{name:'Hide keyboard and keep draft'});
  const initial=await layout(page);assert.equal(initial.anchor,null);assert.equal(initial.dock,'visible');assert(initial.form.bottom<h);
  await input.focus();await input.fill('Typing in the park');await page.waitForFunction(mobile=>mobile?!!document.querySelector('.vk-social').dataset.chatAnchor:!document.querySelector('.vk-social').dataset.chatAnchor,mobile);
  if(!mobile){const p=await layout(page);assert(near(p.form.bottom,initial.form.bottom));assert(await done.isHidden());await input.press('Enter');await page.waitForFunction(()=>qa.sent.length===1);assert.equal(await input.inputValue(),'');await page.locator('#renderCanvas').focus();await page.keyboard.press('w');assert.deepEqual(await page.evaluate(()=>qa.worldKeys),['w']);await ctx.close();console.log('PASS desktop normal layout, Enter send and gameplay keys');continue;}
  let focused=await layout(page);assert.equal(focused.anchor,'fallback');assert(focused.form.bottom<Math.max(130,h*.43));assert.equal(focused.dock,'hidden');assert.equal(focused.touch,'hidden');assert.deepEqual(focused.canvas,initial.canvas);assert.equal(focused.scroll,0);
  // Layout/visual geometry reported later by the IME. Android may report
  // neither, so the focus-only composer must already be safely visible.
  if(kind==='webview-no-viewport'){
   await page.setViewportSize({width:w,height:440});await page.waitForFunction(()=>document.querySelector('.vk-social').dataset.chatAnchor==='measured');
  }else if(keyboard){
   await page.evaluate(w=>setSoftKeyboard({left:0,right:w,top:430,height:414}),w);await page.waitForFunction(()=>document.querySelector('.vk-social').dataset.chatAnchor==='measured');
  }else{
   const v=kind==='iphone'?{height:380,offsetTop:90,offsetLeft:0}:{height:kind==='landscape'?165:435,offsetTop:0,offsetLeft:0};
   await page.evaluate(v=>setSoftViewport(v),v);await page.waitForFunction(()=>document.querySelector('.vk-social').dataset.chatAnchor==='measured');
  }
  const measured=await layout(page);
  const bound=kind==='webview-no-viewport'?440:keyboard?430:kind==='iphone'?470:kind==='landscape'?165:435;
  assert(measured.form.bottom<=bound-4,kind+' '+JSON.stringify(measured));assert(measured.input.bottom<=bound&&measured.send.bottom<=bound&&measured.done.bottom<=bound);assert.equal(await input.inputValue(),'Typing in the park');assert(measured.input.width>=110);assert(measured.send.width>=48);assert.equal(measured.scroll,0);
  if(kind!=='webview-no-viewport'){assert.deepEqual(measured.canvas,initial.canvas);assert.equal(measured.windowResizes,initial.windowResizes);}
  await page.screenshot({path:path.join(out,kind+'-typing.png')});
  // Failed send stays focused, visible and retains the user's exact draft.
  await page.evaluate(()=>qa.fail=true);await send.tap();await page.waitForFunction(()=>qa.sent.length===1);assert.equal(await input.inputValue(),'Typing in the park');assert.equal((await layout(page)).anchor,'measured');
  await page.evaluate(()=>qa.fail=false);await send.tap();await page.waitForFunction(()=>qa.sent.length===2&&!qa.ui.isTyping());assert.equal(await input.inputValue(),'');
  if(kind==='webview-no-viewport')await page.setViewportSize({width:w,height:h});else if(keyboard)await page.evaluate(()=>setSoftKeyboard({height:0,top:0,left:0,right:0}));else await page.evaluate(({w,h})=>setSoftViewport({width:w,height:h,offsetTop:0,offsetLeft:0}),{w,h});
  await page.waitForFunction(()=>!document.querySelector('.vk-social').dataset.chatAnchor);let restored=await layout(page);assert(near(restored.form.bottom,initial.form.bottom));assert.equal(restored.dock,'visible');
  await input.focus();await input.fill('Keep my draft');await done.tap();await page.waitForFunction(()=>!qa.ui.isTyping());assert.equal(await input.inputValue(),'Keep my draft');assert.equal((await layout(page)).anchor,null);
  if(kind==='android'){
   // If Android Back dismisses keyboard while focus survives, a stable
   // geometry restoration dismisses the editing layer without losing draft.
   await input.focus();await page.evaluate(()=>setSoftViewport({height:435}));await page.waitForFunction(()=>document.querySelector('.vk-social').dataset.chatAnchor==='measured');await page.evaluate(()=>setSoftViewport({height:844,offsetTop:0}));await page.waitForFunction(()=>!qa.ui.isTyping());assert.equal(await input.inputValue(),'Keep my draft');assert.equal((await layout(page)).anchor,null);
   // In-app fullscreen rotation with focus held: layout may change, but
   // no keyboard handler calls scroll or shifts text/draft.
   await input.focus();await page.setViewportSize({width:844,height:390});await page.evaluate(()=>setSoftViewport({height:170,width:844,offsetTop:0,offsetLeft:0}));await page.waitForFunction(()=>document.querySelector('.vk-social').dataset.chatAnchor==='measured');const r=await layout(page);assert(r.form.bottom<=166);assert.equal(await input.inputValue(),'Keep my draft');await done.tap();await page.setViewportSize({width:390,height:844});
   // Real Chat panel is preserved and fitted above the editing composer.
   await page.locator('.vk-social-launch').tap();await input.focus();await page.evaluate(()=>setSoftViewport({height:480,width:390,offsetTop:0}));await page.waitForFunction(()=>document.querySelector('.vk-social').dataset.chatAnchor==='measured');const p=await layout(page);assert(p.panel.bottom<=p.form.top);assert(p.panel.top>=0&&!p.panelHidden);await done.tap();assert(await page.locator('.vk-social-panel').isVisible());await page.getByRole('button',{name:'Close social panel'}).tap();
  }
  await page.locator('#renderCanvas').focus();await page.keyboard.press('w');assert.deepEqual(await page.evaluate(()=>qa.worldKeys),['w']);assert.equal(await page.evaluate(()=>qa.canvasEvents),0);assert.deepEqual(errors,[]);await ctx.close();console.log('PASS',kind,'focus fallback, visible input/send, draft retry, Done, layout restored, no gameplay click-through');
 }
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
