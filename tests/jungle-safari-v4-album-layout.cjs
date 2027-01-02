// Replay real captured album JPEGs and point records from the prior signed
// local ranked proof, NOT generated art or fake economy. Exact before/after
// album layout at matching score, viewport, and image bytes.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||"playwright");
const after=path.resolve(process.env.QA_ROOT||path.join(__dirname,".."));
const before=path.resolve(process.env.QA_BASELINE_ROOT||path.join(after,"../jungle-v4-release0073"));
const artifacts=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(after,"qa-album-layout"));
const evidence=path.resolve(process.env.QA_CAPTURE_ROOT||path.join(after,"../jungle-v4-balance-browser-artifacts"));
const trace=JSON.parse(fs.readFileSync(path.join(evidence,"portrait-ordinary-trace.json"),"utf8")),best=new Map();
const names={monkey:"Monkey",toucan:"Toucan",snake:"Snake",croc:"Crocodile",flamingo:"Flamingo",hippo:"Hippo",elephant:"Elephant",hyena:"Hyena",lion:"Lion",rhino:"Rhino"};
for(const shot of trace.shots){
 const species=shot.id.split("-").at(-1),file=path.join(evidence,`portrait-ordinary-${shot.tick}-${shot.id}-album.jpg`);
 if(!fs.existsSync(file))continue;
 const item={id:shot.id,species,name:names[species]||species,rating:shot.rating,points:shot.points,thumb:"data:image/jpeg;base64,"+fs.readFileSync(file).toString("base64")};
 if(!best.has(species)||best.get(species).points<item.points)best.set(species,item);
}
const records=[...best.values()].sort((a,b)=>b.points-a.points);assert(records.length>=3);fs.mkdirSync(artifacts,{recursive:true});
const sub="models/jungle-cruise-skipper-v4";
function actualResultMarkup(repo){
 const code=fs.readFileSync(path.join(repo,sub,"game.js"),"utf8");
 const result=code.match(/   <div class="end-panel" hidden>([\s\S]*?)   <div class="pause-panel" hidden>/)[1];
 return '<div class="end-panel">'+result.replace(/\$\{logoMarkup\("skipper-results-logo"\)\}/g,'<img class="skipper-results-logo" src="/logo" alt="World-famous Jungle Cruise Tours">');
}
const runner=`
 const records=window.records;
 document.querySelector('[data-end=title]').textContent='Out of fuel';
 document.querySelector('[data-end=medal]').textContent=window.result.medal;
 document.querySelector('[data-end=total]').textContent=window.result.total;
 document.querySelector('[data-end=coins]').textContent=window.result.coins;
 const album=document.querySelector('[data-end=album]');
 if(window.isNew){
 const {createSafariAlbum}=await import('/actual-album.js');
 window.album=createSafariAlbum(album);window.album.setRecords(records,window.photoCount);
 }else album.innerHTML=records.map(shot=>\`<figure><img alt="\${shot.name}" src="\${shot.thumb}"><figcaption><strong>\${shot.name}</strong><span>\${shot.rating} · \${shot.points}</span></figcaption></figure>\`).join('');
 document.querySelector('.end-panel [data-act=park]').hidden=false;
 await Promise.all([...document.images].map(i=>i.decode()));window.ready=true;
`;
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,"http://localhost"),isNew=u.searchParams.get("new")==="1",repo=isNew?after:before;
 if(u.pathname==="/css"){res.setHeader("Content-Type","text/css");return res.end(fs.readFileSync(path.join(repo,sub,"game.css")));}
 if(u.pathname==="/actual-album.js"){res.setHeader("Content-Type","text/javascript");return res.end(fs.readFileSync(path.join(after,sub,"safari-album.js")));}
 if(u.pathname==="/logo"){res.setHeader("Content-Type","image/webp");return res.end(fs.readFileSync(path.join(after,"models/jungle-cruise-skipper/jungle-cruise-logo.webp")));}
 if(u.pathname!=="/"){return res.writeHead(404).end();}
 res.setHeader("Content-Type","text/html");res.end(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/css?new=${isNew?1:0}"><style>html,body{height:100%;margin:0}#skipper-v4-root{position:relative;background:#102018}</style><div id="skipper-v4-root"><div class="skipper-ui">${actualResultMarkup(repo)}</div></div><script>window.records=${JSON.stringify(records)};window.result=${JSON.stringify(trace.result)};window.photoCount=${trace.shots.length};window.isNew=${isNew};</script><script type="module">${runner}</script>`);
});
(async()=>{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));const url="http://127.0.0.1:"+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:["--no-sandbox","--disable-gpu"]});
 try{
  for(const [width,height] of [[390,844],[320,640],[1280,720]]){
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});const errors=[];page.on("pageerror",e=>errors.push(e.message));
   for(const isNew of [false,true]){
    const label=isNew?"after":"before";
    await page.goto(url+"/?new="+Number(isNew));await page.waitForFunction(()=>window.ready);
    const bounds=await page.evaluate(()=>{const p=document.querySelector(".end-panel"),r=p.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height,scrollHeight:p.scrollHeight,clientHeight:p.clientHeight};});
    assert(bounds.x>=0&&bounds.y>=0&&bounds.right<=width+.1&&bounds.bottom<=height+.1);
    if(isNew){
     const journal=page.locator(".field-journal"),current=journal.locator(".field-photo img");
     assert.equal(await current.getAttribute("src"),records[0].thumb);
     assert.equal(await current.evaluate(i=>i.naturalWidth),240);
     await page.screenshot({path:path.join(artifacts,`${width}-${label}.png`)});
     await journal.locator(".field-next").click();assert.equal(await current.getAttribute("src"),records[1].thumb);
     assert.equal(await journal.locator(".field-page-number").textContent(),"2 of "+records.length);
     await page.keyboard.press("ArrowLeft");assert.equal(await current.getAttribute("src"),records[0].thumb);
     await journal.getByRole("button",{name:"Contact sheet",exact:true}).click();
     assert.equal(await journal.locator(".field-contact-card").count(),records.length);
     await page.screenshot({path:path.join(artifacts,`${width}-contact.png`)});
     await journal.locator(".field-contact-card").nth(2).click();assert.equal(await current.getAttribute("src"),records[2].thumb);
     await page.evaluate(()=>window.album.clear());assert.equal(await journal.locator("img").count(),0);
     await page.evaluate(()=>window.album.setRecords([]));assert.equal(await journal.locator(".field-journal-empty").count(),1);
    }else{
     assert.equal(await page.locator(".album figure").count(),records.length);
     await page.screenshot({path:path.join(artifacts,`${width}-${label}.png`)});
    }
    console.log(width,label,"layout",bounds);
   }
   assert.deepEqual(errors,[]);await page.close();
  }
  console.log("Actual album UI replay PASS with",records.length,"species,",trace.shots.length,"genuine ranked captures");
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
