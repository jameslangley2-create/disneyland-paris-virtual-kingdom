const {chromium}=require('playwright'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox']});
 try{
 const page=await browser.newPage();
 await page.route('**/*',r=>{
  const u=new URL(r.request().url());
  if(u.hostname!=='localhost')return r.abort();
  if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="stylesheet" href="/online/social.css"><main id="game-shell"><nav class="toolbar"></nav></main>'});
  return r.fulfill({path:path.join(__dirname,'..',u.pathname)});
 });
 await page.goto('http://localhost/');
 for(const width of [320,390,1280]){
 await page.setViewportSize({width,height:700});
 await page.evaluate(async()=>{
 const {createSocialUI}=await import('/online/social-ui.js');
 const ui=createSocialUI({host:document.querySelector('main'),getPins:()=>[]});
 ui.setEnabled(true);
 const button=document.querySelector('.vk-social-launch'),badge=button.querySelector('.vk-social-badge');
 if(document.querySelectorAll('.vk-social-launch').length!==1||!button.textContent.includes('Social'))throw Error('Expected one Social button');
 function check(n){if((badge.hidden?0:Number(badge.textContent))!==n)throw Error('Expected '+n+' got '+badge.textContent)}
 const messages=[];
 const add=senderId=>messages.push({id:String(messages.length+1),senderId,text:'Hello',name:'Test'});
 add('other');ui.setData({self:{id:'me'},messages,friends:[{id:'blocked',status:'blocked'}]});check(0);
 add('me');add('blocked');ui.setData({messages});check(0);
 add('other');ui.setData({messages});check(1);ui.setData({messages});check(1);
 add('other');add('other');ui.setData({messages});check(3);
 if(!badge.offsetWidth)throw Error('Badge invisible');
 button.click();check(0);add('other');ui.setData({messages});check(0);
 const tabs=document.querySelectorAll('.vk-social-mode-tab');
 tabs[1].click();add('other');ui.setData({messages});check(1);
 tabs[0].click();check(0);ui.destroy();
 });
 console.log('PASS',width);
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
