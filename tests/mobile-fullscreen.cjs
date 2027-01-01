// Local portal, no account or external assets. Stop at the graphics download.
const {chromium}=require('playwright'), assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'..');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox']});
 try {
 for(const mode of ['mobile','desktop','denied','unsupported','opt-out','manual']){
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
   const native=Element.prototype.requestFullscreen;
   if(mode==='unsupported')Object.defineProperty(document,'fullscreenEnabled',{value:false});
   Element.prototype.requestFullscreen=function(options){
    window.calls.push([this===document.documentElement,options.navigationUI,navigator.userActivation.isActive]);
    if(mode==='denied')return Promise.reject(new Error('blocked'));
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
   await page.click('#portal-play');await download;
   if(mode==='mobile')await page.waitForFunction(()=>document.fullscreenElement===document.documentElement);
  }
  assert.deepEqual(await calls(),['mobile','manual','denied'].includes(mode)?[[true,'hide',true]]:[]);
  assert.deepEqual(errors,[]);console.log('PASS',mode);
  await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
