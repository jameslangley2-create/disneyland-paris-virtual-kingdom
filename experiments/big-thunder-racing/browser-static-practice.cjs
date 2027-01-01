// Static Pages-like server: no /race endpoints. The exact distributable
// private page uses the shared local simulation. No production traffic.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),prefix='/experiments/big-thunder-racing/',out=path.resolve(process.env.QA_ARTIFACT_DIR||'qa-thunder-static');
fs.mkdirSync(out,{recursive:true});const assets=fs.readFileSync(process.env.BABYLON_JS);
const types={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const apiCalls=[];const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');if(u.pathname.startsWith('/race/')){apiCalls.push(u.pathname);return res.writeHead(404).end();}let file=path.resolve(root,'.'+u.pathname);if(u.pathname.endsWith('/'))file=path.join(file,'index.html');if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return res.writeHead(404).end();res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);});
(async()=>{let browser;try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('crash',()=>errors.push('page crash'));
 await ctx.route('https://cdn.babylonjs.com/babylon.js',r=>r.fulfill({contentType:'text/javascript',body:assets}));
 await ctx.route('**/*',r=>{const u=r.request().url();if(u.startsWith(url)||u==='https://cdn.babylonjs.com/babylon.js')return r.continue();return r.abort();});
 await page.goto(url+prefix,{waitUntil:'commit'});await page.waitForFunction(()=>__thunderQA?.ready===true,{},{timeout:180000});await page.evaluate(()=>{__thunderQA.pause();__thunderQA.frame(true);});
 assert(await page.locator('#join-multi').isDisabled());assert(await page.evaluate(()=>__thunderQA.studio&&__thunderQA.compact));await page.screenshot({path:path.join(out,'mobile-static-lobby.png')});
 await page.locator('#nickname').fill('Practice Tester');await page.locator('#join-practice').click();await page.waitForFunction(()=>__thunderQA.state?.mode==='practice');assert.equal(await page.evaluate(()=>__thunderQA.state.racers.filter(r=>r.cast).length),3);
 await page.locator('#ready').click();await page.locator('#start').click();await page.waitForFunction(()=>__thunderQA.state.phase==='racing');await page.evaluate(()=>__thunderQA.frame(true));await page.screenshot({path:path.join(out,'mobile-static-grid.png')});
 const b=await page.locator('[data-control=go]').boundingBox(),cdp=await ctx.newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2,id:1}]});
 await page.waitForFunction(()=>__thunderQA.state.racers.find(r=>r.id===__thunderQA.you).distance>22,{},{timeout:60000});await page.evaluate(()=>__thunderQA.frame(true));await page.screenshot({path:path.join(out,'mobile-static-race.png')});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 const s=await page.evaluate(()=>__thunderQA.state.racers.find(r=>r.id===__thunderQA.you));assert(s.speed>0&&s.distance>22);assert.deepEqual(apiCalls,['/race/capabilities']);assert.deepEqual(errors,[]);console.log('PASS actual mobile static practice, no racing API or account calls', {distance:s.distance,speed:s.speed,apiCalls});
 await ctx.close();
 }finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
