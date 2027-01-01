// Real WebGL desktop and mobile, same authority with exact configured
// original synthetic course. Inputs travel through real keyboard / CDP
// touch controls. No live account or commercial data.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const prefix='/experiments/big-thunder-racing/',wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const {createThunderServer}=await import('./server.mjs'),{compileImportedCourse}=await import('./course-config.mjs'),{drivingLineInput}=await import('./race-core.mjs');
 const app=await createThunderServer({babylonFile:process.env.BABYLON_JS,loaderFile:process.env.BABYLON_LOADERS_JS,disconnectMs:1250});
 const course=await compileImportedCourse(fs.readFileSync(path.join(__dirname,'synthetic-course/route.json')),fs.readFileSync(path.join(__dirname,'synthetic-course/course.glb')));
 const out=path.resolve(process.env.QA_ARTIFACT_DIR||'qa-imported-race');fs.mkdirSync(out,{recursive:true});let browser;const errors=[],contexts=[],pages=[],networkOutside=[];const source=app.url+prefix;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  for(const [label,options] of [['desktop',{viewport:{width:1100,height:760},deviceScaleFactor:1}],['mobile',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}]]){
   const ctx=await browser.newContext(options);contexts.push(ctx);let page=await ctx.newPage();pages.push(page);page.on('pageerror',e=>{errors.push(label+': '+e.message);console.error('PAGE',e.message);});page.on('crash',()=>errors.push(label+' crash'));page.on('request',r=>{if(!r.url().startsWith(app.url)&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))networkOutside.push(r.url());});
   if(label==='desktop'){await page.addInitScript(()=>sessionStorage.setItem('vk-race-avatar-v1',JSON.stringify({v:1,createdAt:Date.now(),appearance:{name:'Alice',hat:'fireworks champion hat',outfitStyle:'vintage mickey tee',outfit:'#efefdf'}})));await page.goto(source+'?course=synthetic-calibration',{waitUntil:'commit'});}
   else{await page.goto(source+'park-handoff.html',{waitUntil:'commit'});await page.locator('#start-imported').click();await page.waitForURL('**/?course=synthetic-calibration');const h=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('vk-race-avatar-v1')));assert.equal(h.v,2);assert(!('accountId' in h.appearance));assert(!('coins' in h.appearance));assert(h.returnPath.endsWith('/park-handoff.html'));}
   await page.waitForFunction(()=>window.__thunderQA?.ready===true,{},{timeout:120000});
   await page.evaluate(()=>{__thunderQA.pause();__thunderQA.frame(true);});
   const proof=await page.evaluate(()=>({id:__thunderQA.course.id,fingerprint:__thunderQA.course.fingerprint,scenery:__thunderQA.scenery.counts,avatar:__thunderQA.avatarLook,webgl:__thunderQA.engine.webGLVersion}));
   assert.equal(proof.id,course.id);assert.equal(proof.fingerprint,course.fingerprint);assert(proof.scenery.imported&&proof.scenery.visualProbes===72&&proof.scenery.maxVisualYError<.55);assert.equal(proof.webgl,2);assert.equal(proof.avatar.name,label==='desktop'?'Alice':'Test Guest');if(label==='mobile')assert(await page.locator('#return-to-park').isVisible());
   console.log('ACTUAL GEOMETRY',label,proof.scenery);assert.equal(await page.locator('#course-selector').inputValue(),course.id);assert.equal(await page.locator('#look-colour,#nickname').count(),0);
   await page.screenshot({path:path.join(out,label+'-imported-lobby.png')});await page.locator('#room-code').fill('IMPORT-QA');await page.locator('#join-multi').click();await page.waitForFunction(()=>__thunderQA.state?.phase==='lobby');
  }
  const [desk,mob]=pages,info=page=>page.evaluate(()=>{const q=__thunderQA,s=q.state;return {...s,you:q.you,me:s.racers.find(r=>r.id===q.you)};});
  await Promise.all(pages.map(p=>p.waitForFunction(()=>__thunderQA.state.racers.length===2)));const init=await Promise.all(pages.map(info));assert.notEqual(init[0].you,init[1].you);assert.equal(init[0].courseFingerprint,course.fingerprint);assert.equal(init[1].courseFingerprint,course.fingerprint);
  const cap=async(page,label)=>{await page.evaluate(()=>__thunderQA.frame(true));const s=await info(page);await page.screenshot({path:path.join(out,label+'.png'),timeout:60000});console.log('CAPTURE',label,s.me.distance.toFixed(1),s.me.lap,s.me.speed.toFixed(1));};
  await desk.locator('#ready').click();await mob.locator('#ready').click();await desk.waitForFunction(()=>__thunderQA.state.racers.every(r=>r.ready));await desk.locator('#start').click();await Promise.all(pages.map(p=>p.waitForFunction(()=>['countdown','racing'].includes(__thunderQA.state.phase))));
  await cap(desk,'desktop-imported-grid');await cap(mob,'mobile-imported-grid');
  for(const page of pages){const parts=await page.evaluate(()=>Array.from(__thunderQA.cars.values(),v=>v.cart.avatar.getChildMeshes().filter(m=>m.isEnabled()).map(m=>m.name+'|'+(m.metadata?.fantasyStyle||''))));assert(parts.some(p=>p.some(s=>s.includes('avatar-fireworks-hat'))));assert(parts.some(p=>p.some(s=>s.includes('|hat:fantasy pointed hat')||s.includes('sorcerer-plush-crown'))));}
  await Promise.all(pages.map(p=>p.waitForFunction(()=>__thunderQA.state.phase==='racing')));
  const cdp=await contexts[1].newCDPSession(mob),centers={};for(const k of ['go','brake','left','right']){const b=await mob.locator('[data-control='+k+']').boundingBox();centers[k]={x:b.x+b.width/2,y:b.y+b.height/2,id:{go:1,brake:2,left:3,right:4}[k]};}
  let desktopHeld=new Set(),mobileHeld='',mobileTouch=false,steerCount=0,brakeCount=0,touchSteer=0,touchBrake=0;
  const keys=async(q)=>{const want=new Set();if(q.throttle>.4)want.add('ArrowUp');if(q.brake>.30)want.add('ArrowDown');if(q.steer>.16)want.add('ArrowRight');if(q.steer<-.16)want.add('ArrowLeft');for(const k of desktopHeld)if(!want.has(k))await desk.keyboard.up(k);for(const k of want)if(!desktopHeld.has(k))await desk.keyboard.down(k);desktopHeld=want;if(want.has('ArrowDown'))brakeCount++;if(want.has('ArrowLeft')||want.has('ArrowRight'))steerCount++;};
  const touch=async(q)=>{const names=[];if(q.throttle>.4)names.push('go');if(q.brake>.30)names.push('brake');if(q.steer>.16)names.push('right');if(q.steer<-.16)names.push('left');const sig=names.join(',');if(sig===mobileHeld)return;if(mobileTouch){await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});mobileTouch=false;}if(names.length){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:names.map(n=>centers[n])});mobileTouch=true;}mobileHeld=sig;if(names.includes('brake'))touchBrake++;if(names.includes('left')||names.includes('right'))touchSteer++;};
  const stages=[{at:course.trackLength*.13,page:desk,name:'desktop-bank'},{at:course.trackLength*.19,page:mob,name:'mobile-tunnel'},{at:course.trackLength*.37,page:desk,name:'desktop-lower-crossing'},{at:course.trackLength*.87,page:mob,name:'mobile-upper-bridge'}];const seen=new Set();let dropped=false,offline=false,resumed=false,dropTime=0;const start=Date.now();
  while(true){
   const [a,b]=await Promise.all([info(desk),info(mob)]);if(a.phase==='finished'&&b.phase==='finished')break;if(Date.now()-start>175000)throw Error('Bounded imported race timed out '+JSON.stringify([a.me,b.me]));
   const qa=a.me.finishTime===null?drivingLineInput(course,a.me,{pace:1.07,preferBoost:true}):{},qb=b.me.finishTime===null?drivingLineInput(course,b.me,{pace:1.00,preferBoost:true}):{};
   await Promise.all([keys(qa),touch(qb)]);
   if(!dropped&&a.me.distance>25){dropped=true;dropTime=Date.now();await mob.route('**/race/state?*',r=>r.abort());await mob.route('**/race/input',r=>r.abort());}
   else if(dropped&&!offline&&a.racers.find(r=>r.id===init[1].you)?.online===false){offline=true;await mob.unroute('**/race/state?*');await mob.unroute('**/race/input');}
   else if(dropped&&!offline&&Date.now()-dropTime>6000)throw Error('Disconnect not observed');
   else if(offline&&!resumed&&a.racers.find(r=>r.id===init[1].you)?.online){resumed=true;assert.equal(b.you,init[1].you);}
   if(!dropped||resumed)for(const s of stages){const p=s.page===desk?a:b;if(!seen.has(s.name)&&p.me.distance>s.at){seen.add(s.name);await cap(s.page,s.name);break;}}
   await wait(120);
  }
  await keys({});await touch({});const [a,b]=await Promise.all([info(desk),info(mob)]);
  assert(a.racers.every(r=>r.lap===course.laps&&r.checkpoint===course.laps*course.checkpoints.length&&r.finishTime!==null));
  assert.deepEqual(a.racers.map(r=>[r.id,r.place,r.finishTime]),b.racers.map(r=>[r.id,r.place,r.finishTime]));assert(offline&&resumed);assert(steerCount>0&&brakeCount>0&&touchSteer>0&&touchBrake>0);assert(seen.size>=3);
  await cap(desk,'desktop-imported-results');await cap(mob,'mobile-imported-results');
  await mob.locator('#result-leave').click();await mob.locator('#return-to-park').click();await mob.waitForURL('**/park-handoff.html');assert.equal(await mob.evaluate(()=>sessionStorage.getItem('vk-race-avatar-v1')),null);
  assert.deepEqual(errors,[]);assert.deepEqual(networkOutside,[]);
  const result={course:course.id,fingerprint:course.fingerprint,geometrySha256:course.geometrySha256,surfaceProof:course.surfaceProof,results:a.racers.map(r=>({name:r.name,lap:r.lap,checkpoints:r.checkpoint,place:r.place,time:r.finishTime,wallContacts:r.wallContacts,boostHits:r.boostHits})),keyboard:{steerCount,brakeCount},touch:{touchSteer,touchBrake},reconnect:offline&&resumed,parkReturn:true,scenes:[...seen],elapsed:(Date.now()-start)/1000};
  fs.writeFileSync(path.join(out,'imported-race-evidence.json'),JSON.stringify(result,null,2));console.log('PASS actual imported GLB real two-client race',result);
 }finally{await browser?.close();await app.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
