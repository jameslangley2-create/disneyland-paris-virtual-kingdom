// Exercise live public catalogue and actual production Pinbook with an isolated
// owned dragon pin fixture. No sign-in or production mutations.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-dragon-pin'));
const id='dragons-lair-pin';
const fixture=`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/ui/pinbook.css"></head><body><main id="game-shell" class="panel-open"><div id="panel-backdrop" class="panel-backdrop pinbook-panel"><section class="panel"><h2 id="panel-title">My Pinbook</h2><button class="close" aria-label="Close">×</button><div id="panel-content"></div></section></div></main><script type="module">
import {createPinbook} from '/ui/pinbook.js?v=dragon-vmk1';
const id='dragons-lair-pin',state={pins:[id],displayedPins:[id],tradeOfferPins:[]},favorites=[id];
const book=createPinbook({host:document.getElementById('panel-content'),getState:()=>state,getFavorites:()=>favorites,onToggleFavorite(){},onToggleLanyard:()=>true,getKeyCount:()=>0});
book.open();window.qa={state,book};
</script></body></html>`;
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.json':'application/json','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://127.0.0.1');if(u.pathname==='/fixture.html')return res.writeHead(200,{'Content-Type':'text/html'}).end(fixture);const p=path.resolve(root,'.'+u.pathname);if(!p.startsWith(root+path.sep)||!mime[path.extname(p)]||!fs.existsSync(p))return res.writeHead(404).end();res.writeHead(200,{'Content-Type':mime[path.extname(p)]});res.end(fs.readFileSync(p));});
(async()=>{fs.mkdirSync(out,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{for(const [label,w,h,mobile] of [['desktop',1440,960,false],['mobile',390,844,true]]){
 const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile}),page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));await ctx.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
 const imageCheck=async loc=>{const result=await loc.evaluate(async el=>{const u=el.getAttribute('href'),img=new Image();img.src=u;await img.decode();return {u,w:img.naturalWidth,h:img.naturalHeight};});assert(result.u.startsWith(origin));assert.match(result.u,/maleficent-the-dragon\.jpg/);assert.equal(result.w,109);assert.equal(result.h,130);};
 await page.goto(origin+'/pins.html');await page.waitForSelector('#pin-grid article');
 await page.locator('input[type=search]').fill('maleficent');const card=page.locator('[data-pin-id="'+id+'"]');await card.waitFor();
 assert.equal(await page.locator('#pin-grid article').count(),1);assert.equal(await card.getAttribute('data-availability'),'reward');assert.match(await card.innerText(),/Original VMK artwork.*Maleficent the Dragon/);assert.match(await card.innerText(),/first visit awards 100 Park Coins/);await imageCheck(card.locator('image'));
 await card.screenshot({path:path.join(out,label+'-guide.png')});
 await page.goto(origin+'/fixture.html');await page.waitForFunction(()=>window.qa?.book);
 await page.locator('.pb-fav-slots button[aria-label="Favourite 1: Dragon\'s Lair"]').click();
 await imageCheck(page.locator('.pb-detail image'));assert.match(await page.locator('.pb-detail').innerText(),/Dragon's Lair/);assert.match(await page.locator('.pb-hint').innerText(),/first visit awards 100 Park Coins/);assert.equal(await page.locator('.pb-grid [data-pin-id="'+id+'"] .pb-lock').count(),0);
 await imageCheck(page.locator('.pb-fav-slots button').first().locator('image'));
 await page.locator('.pb-detail').screenshot({path:path.join(out,label+'-owned-book.png')});assert.deepEqual(errors,[]);
 console.log('PASS '+label+' public Pin Guide and real owned Pinbook/favourite art, exact source dimensions, reward and no external requests');await ctx.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
