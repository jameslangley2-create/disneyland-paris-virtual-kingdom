const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),out=path.resolve(process.env.QA_ARTIFACT_DIR||'qa-exits'),bundle=process.env.BABYLON_JS;
fs.mkdirSync(out,{recursive:true});
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json'};
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root)||!fs.existsSync(p)){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');let bytes=fs.readFileSync(p);if(p===path.join(root,'game.js'))bytes=Buffer.concat([bytes,Buffer.from('\nwindow.__zoneQA={world,state,engine,stream:fantasylandStreaming,worldControlsAvailable,safeGraphics,releaseAllControls,roomExitPose,atRoomExit,indoorRoom};')]);res.end(bytes);});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/?guestLab=1';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||'/tmp/chromium',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--mute-audio','--disable-background-timer-throttling']});
 const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1',reducedMotion:'reduce'});
 const guest={starter:'park',name:'Visual QA',gender:'male',face:'oval',hairStyle:'classic'};
 await context.addInitScript(v=>localStorage.setItem('vk-avatar',JSON.stringify(v)),guest);
 await context.route('**/*',route=>{const u=route.request().url();if(route.request().resourceType()==='media')return route.abort();if(u.startsWith('http://127.0.0.1'))return route.continue();if(u==='https://cdn.babylonjs.com/babylon.js')return route.fulfill({contentType:'text/javascript',body:fs.readFileSync(bundle)});if(u.includes('@supabase/supabase-js'))return route.fulfill({contentType:'text/javascript',body:'export function createClient(){return {auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async()=>({data:0,error:null})}}'});if(u.includes('vk_active_player_count'))return route.fulfill({contentType:'application/json',body:'0'});return route.abort();});
 const page=await context.newPage();page.setDefaultTimeout(120000);const errors=[],report=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error('page error',e.message)});page.on('crash',()=>errors.push('page crash'));
 const waitFrame=async(n=2)=>{const f=await page.evaluate(()=>window.__zoneQA.world.scene.getFrameId());await page.waitForFunction(([f,n])=>window.__zoneQA.world.scene.getFrameId()>f+n,[f,n],{timeout:120000});};
 const pose=async(x,z,yaw=0,alpha=Math.PI/2)=>{await page.evaluate(({x,z,yaw,alpha})=>{const q=window.__zoneQA;q.releaseAllControls();q.state.gateOpened=true;q.world.player.position.set(x,0,z);q.world.player.rotation.y=yaw;q.world.camera.target.set(x,1.5,z);q.world.camera.alpha=alpha;q.world.camera.beta=1.36;q.world.camera.radius=8;},{x,z,yaw,alpha});await waitFrame(1);};
 const waitHidden=async(button)=>{await button.waitFor({state:'hidden',timeout:20000});};
 const verify=async({id,key,entry,selector,far,keyboard})=>{const button=page.locator(selector);await pose(...entry);await button.waitFor({state:'visible',timeout:30000});await button.click();await page.waitForFunction(k=>window.__zoneQA.world[k].inside,key,{timeout:120000});await waitFrame(1);assert(await button.isHidden(),id+' shows on spawn');
 const door=await page.evaluate(id=>window.__zoneQA.roomExitPose(id),id);await pose(door.x,far,0);await waitHidden(button);await page.locator('#renderCanvas').focus();await page.keyboard.press('e');assert(await page.evaluate(k=>window.__zoneQA.world[k].inside,key),id+' accidental distant E exit');
 await pose(door.x,door.z,Math.PI);await waitHidden(button);await page.locator('#renderCanvas').focus();await page.keyboard.press('e');assert(await page.evaluate(k=>window.__zoneQA.world[k].inside,key),id+' accidental back-facing exit');
 if(id==='emporium')await page.screenshot({path:path.join(out,'01-emporium-facing-away.png')});
 await pose(door.x,door.z,0,-Math.PI/2);await button.waitFor({state:'visible',timeout:30000});assert.match(await button.textContent(),/RETURN|EXIT/);if(id==='emporium')await page.screenshot({path:path.join(out,'02-emporium-facing-exit.png')});
 // Rotate the camera without rotating the avatar. Prompt stays available.
 await page.evaluate(()=>window.__zoneQA.world.camera.alpha=0);await waitFrame(1);assert(await button.isVisible(),id+' camera orbit wrongly hid prompt');
 if(keyboard){await page.locator('#renderCanvas').focus();await page.keyboard.press('e');}else await button.click();await page.waitForFunction(k=>!window.__zoneQA.world[k].inside,key,{timeout:30000});console.log('PASS real '+id+' entry, hidden at spawn/far/back, visible facing door, orbit independent, '+(keyboard?'keyboard':'touch')+' exit');};
 try{console.log('open',root);await page.goto(url,{waitUntil:'domcontentloaded',timeout:180000});await page.locator('#click-to-play').click();await page.waitForFunction(()=>!!window.__zoneQA,{},{timeout:180000});await page.waitForFunction(()=>window.__zoneQA.worldControlsAvailable(),{},{timeout:180000});console.log('entry complete');
 await pose(-4,94);await page.waitForFunction(()=>window.__zoneQA.world.approach.ready,{},{timeout:180000});console.log('approach ready');
 for(const item of [
  {id:'hotel-lobby',key:'lobby',entry:[-33.2,57],selector:'#hotel-lobby-action',far:5,keyboard:false},
  {id:'emporium',key:'emporium',entry:[11.7,7.8],selector:'#emporium-action',far:4,keyboard:true},
  {id:'storybook',key:'storybook',entry:[23.8,20.2],selector:'#storybook-action',far:4,keyboard:false},
  {id:'disneyCo',key:'disneyCo',entry:[11.7,-37.25],selector:'#main-street-shop-action',far:4,keyboard:true},
  {id:'candy',key:'candy',entry:[-11.7,2],selector:'#main-street-shop-action',far:4,keyboard:false},
  {id:'caseys',key:'caseys',entry:[11.7,-45.3],selector:'#caseys-action',far:4,keyboard:true}
 ])await verify(item);
 console.log('COMPLETE',errors);assert.deepEqual(errors,[]);
 }catch(e){console.error(e);await page.screenshot({path:path.join(out,'failure.png'),timeout:20000}).catch(()=>{});process.exitCode=1;}finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1)});
