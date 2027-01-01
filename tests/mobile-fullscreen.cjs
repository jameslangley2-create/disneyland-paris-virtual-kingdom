// Local portal, no account or external assets. Stop at the graphics download.
const {chromium}=require('playwright'), assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'..');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox']});
 try {
 for(const mode of ['mobile','desktop','denied','unsupported','opt-out','manual','retry','touch-fine','direct','exit','iphone','installed']){
  const mobile=mode!=='desktop';
  const page=await browser.newPage({hasTouch:mobile,isMobile:mobile,viewport:mobile?{width:390,height:844}:{width:1280,height:800}});
  page.setDefaultTimeout(5000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.origin!=='http://localhost')return route.abort();
   const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
   if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
   return route.fulfill({path:file});
  });
  await page.addInitScript(mode=>{
   window.calls=[];
   if(mode==='touch-fine'){
    const match=window.matchMedia.bind(window);
    window.matchMedia=q=>q==='(pointer: coarse)'?{matches:false}:match(q);
   }
   const native=Element.prototype.requestFullscreen;
   if(mode==='iphone'||mode==='installed')Object.defineProperty(navigator,'userAgent',{value:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X)'});
   if(mode==='installed')Object.defineProperty(navigator,'standalone',{value:true});
   if(mode==='unsupported'||mode==='iphone')Object.defineProperty(document,'fullscreenEnabled',{value:false});
   Element.prototype.requestFullscreen=function(options){
    window.calls.push([this===document.documentElement,options?.navigationUI||'plain',navigator.userActivation.isActive]);
    if(mode==='denied'||(['retry','direct'].includes(mode)&&options))return Promise.reject(new Error('blocked'));
    return native.call(this,options);
   };
  },mode);
  await page.goto('http://localhost/?guestLab=1');
  const calls=()=>page.evaluate(()=>window.calls);
  assert.deepEqual(await calls(),[]);
  if(['opt-out','manual','unsupported'].includes(mode)){
   await page.click('#open-settings');
   if(mode==='manual'){
    await page.click('#fullscreen-toggle');
    await page.waitForFunction(()=>document.fullscreenElement===document.documentElement);
    await page.click('#fullscreen-toggle');
    await page.waitForFunction(()=>!document.fullscreenElement);
   }else if(mode==='opt-out'){
    await page.uncheck('#pref-mobileFullscreen');
    await page.click('#save-settings');
    await page.reload();
   }else{
    assert.equal(await page.isVisible('#fullscreen-toggle'),false);
    await page.click('#close-settings');
   }
  }
  if(mode!=='manual'){
   const download=page.waitForRequest('https://cdn.babylonjs.com/babylon.js');
   await page.click('#click-to-play');await download;
   if(mode==='mobile')await page.waitForFunction(()=>document.fullscreenElement===document.documentElement);
  }
  const auto=!['manual','desktop','opt-out','unsupported','iphone','installed'].includes(mode);
  const expected=auto?[[true,'hide',true]]:mode==='manual'?[[true,'plain',true]]:[];
  assert.deepEqual(await calls(),expected);
  if(mode!=='manual'){
   // Model the post-load HUD without connecting to a real account.
   await page.evaluate(()=>{
    document.querySelector('#splash-screen').classList.add('splash-dismissed');
    document.querySelector('#splash-screen').style.display='none';
    document.querySelector('#loading').style.display='none';
    document.querySelector('#renderCanvas').style.cssText='position:absolute;inset:0;z-index:1';
   });
   if(mode==='exit'){
    await page.waitForFunction(()=>!!document.fullscreenElement);
    await page.evaluate(()=>document.exitFullscreen());
   }
   if(['direct','denied','unsupported'].includes(mode)){
    await page.tap('#screen-expand');
    if(mode!=='direct')await page.waitForSelector('#screen-hint:not(:empty)');
    if(mode!=='unsupported')expected.push([true,'plain',true]);
   }
   if(['retry','exit','opt-out'].includes(mode)){
    await page.tap('#renderCanvas');await page.tap('#renderCanvas');
    if(mode==='retry')expected.push([true,'plain',true]);
   }
   if(['mobile','direct','retry','touch-fine'].includes(mode)){
    await page.waitForFunction(()=>!!document.fullscreenElement);
    await page.waitForSelector('#screen-tools',{state:'hidden'});
   }
   if(mode==='iphone'){
    await page.tap('#screen-expand');
    assert.match(await page.textContent('#screen-hint'),/Safari.*Add to Home Screen/);
   }
   if(mode==='installed')assert.equal(await page.isVisible('#screen-expand'),false);
   if(mode==='desktop')assert.equal(await page.isVisible('#screen-expand'),false);
   assert.deepEqual(await calls(),expected);
  }
  assert.deepEqual(errors,[]);console.log('PASS',mode);
  await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
