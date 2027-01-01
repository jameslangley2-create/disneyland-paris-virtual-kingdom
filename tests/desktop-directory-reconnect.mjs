// Real browser, deterministic snapshots. No account or production requests.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:1160,height:800}}),errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.route('**/*',async route=>{
  const {hostname,pathname}=new URL(route.request().url());
  if(hostname!=='localhost')return route.abort();
  if(pathname==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/online/social.css"><main id="game-shell"><nav class="toolbar"></nav></main>'});
  if(!/^\/[\w/-]+\.(?:js|css)$/.test(pathname))return route.abort();
  return route.fulfill({contentType:pathname.endsWith('.js')?'text/javascript':'text/css',body:await readFile(new URL('..'+pathname,import.meta.url))});
 });
 await page.goto('http://localhost/');
 await page.evaluate(async()=>{
  const {createSocialUI}=await import('/online/social-ui.js');
  const self={id:'12345678-1234-4123-8123-000000000001',nickname:'River'};
  const target={id:'12345678-1234-4123-8123-000000000002',nickname:'Motors Guest'};
  const other={id:'12345678-1234-4123-8123-000000000003',nickname:'Ride Guest'};
  const requests=[];
  const ui=createSocialUI({host:document.querySelector('main'),getPins:()=>[],tradeAction:async()=>({status:'unavailable'}),sendChat:async()=>({status:'sent'}),friendAction:async(id,op)=>{requests.push({id,op});return {status:'requested'};}});
  const snapshot=(showOther=true,blocked=false,transient=false)=>ui.setData({self,peers:[],directory:transient?[]:showOther?[target,other]:[target],friends:blocked?[{...target,status:'blocked',online:false}]:[],messages:[],trading:false,transient});
  window.qa={ui,snapshot,requests,target};
  ui.setEnabled(true);snapshot();ui.setConnection({state:'online',zone:'esplanade'});ui.openFriends();
 });
 const add=page.getByRole('button',{name:'Add friend Motors Guest'});
 await add.waitFor();
 await page.evaluate(()=>{window.qa.original=document.querySelector('[aria-label="Add friend Motors Guest"]');window.qa.original.focus();let tick=0;window.qa.interval=setInterval(()=>window.qa.snapshot(++tick%2===0),45);});
 await page.waitForTimeout(400);
 assert(await page.evaluate(()=>qa.original===document.querySelector('[aria-label="Add friend Motors Guest"]')&&document.activeElement===qa.original),'unrelated presence churn must preserve target node and keyboard focus');
 await add.click();
 await page.getByText('Friend request sent.',{exact:true}).waitFor();
 await page.evaluate(()=>clearInterval(qa.interval));
 assert.deepEqual(await page.evaluate(()=>qa.requests),[{id:'12345678-1234-4123-8123-000000000002',op:'request'}]);
 // Temporary disconnect: draft survives, online counts are not claimed.
 await page.getByRole('button',{name:'Close social panel'}).click();
 const composer=page.getByRole('textbox',{name:'Park chat message'});
 await composer.fill('Hello there');
 await page.evaluate(()=>qa.ui.setConnection({state:"online",zone:"emporium"}));
 assert.equal(await composer.inputValue(),"Hello there");
 await page.evaluate(()=>qa.ui.setConnection({state:'reconnecting',zone:'esplanade'}));
 assert.equal(await page.locator('.vk-social-friend-summary').textContent(),'Reconnecting…Player status updating');
 assert(await page.getByRole('button',{name:'Send park chat message'}).isDisabled());
 assert.equal(await composer.inputValue(),'Hello there');
 await page.evaluate(()=>{qa.snapshot();qa.ui.setConnection({state:'online',zone:'esplanade'});});
 assert(await page.getByRole('button',{name:'Send park chat message'}).isEnabled());
 // A blocked player or expired snapshot must never survive row caching.
 await page.evaluate(()=>{qa.ui.openFriends();qa.snapshot(true,true);});
 assert.equal(await add.count(),0);
 await page.evaluate(()=>qa.snapshot(false,false,true));
 assert.equal(await page.locator('.vk-social-player').count(),0);
 assert.deepEqual(errors,[]);
 console.log('PASS desktop directory churn, actual friend click, single request, focus, reconnect draft, block and expiry');
}finally{await browser.close();}
