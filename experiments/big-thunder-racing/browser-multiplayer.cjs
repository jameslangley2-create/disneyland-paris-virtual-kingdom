// Actual two independent browser profiles against the real loopback race
// server. Desktop keyboard and mobile multi-touch controls, reconnect and
// full 3-lap finish. No production services or synthetic park accounts.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const {createThunderServer}=await import('./server.mjs'),{trackAt,TRACK_LENGTH}=await import('./track.mjs');
 const app=await createThunderServer({babylonFile:process.env.BABYLON_JS,disconnectMs:1250});
 const out=path.resolve(process.env.QA_ARTIFACT_DIR||'qa-thunder-multiplayer');fs.mkdirSync(out,{recursive:true});
 let browser;const contexts=[],pages=[],errors=[],touchLog=[];const wait=ms=>new Promise(r=>setTimeout(r,ms));
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const modes=[['desktop',{viewport:{width:1100,height:760},deviceScaleFactor:1}],['mobile',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}]];
  for(const [label,opts] of modes){
   const ctx=await browser.newContext(opts);contexts.push(ctx);const page=await ctx.newPage();pages.push(page);
   page.on('pageerror',e=>{errors.push(label+': '+e.message);console.error('PAGE',e.message);});page.on('crash',()=>errors.push(label+' page crash'));page.on('requestfailed',r=>{if(!r.url().includes('/race/'))console.log(label,'REQ',r.url().slice(-80));});
   await page.addInitScript(({name,look})=>sessionStorage.setItem('vk-race-avatar-v1',JSON.stringify({v:1,createdAt:Date.now(),appearance:{name,...look}})),{name:label==='desktop'?'Alice':'Bob',look:label==='desktop'?{gender:'female',face:'oval',hairStyle:'long curls',hair:'#a8753e',eyes:'green',outfit:'#b02132',outfitStyle:'fantasy sorcerer tunic',hat:'fantasy pointed hat',bottoms:'fantasy indigo trousers',build:'slim',eyeSize:'large',eyeShape:'soft',freckles:'light',earrings:'studs'}:{gender:'male',hat:'fireworks champion hat',hairStyle:'classic',outfitStyle:'vintage mickey tee',outfit:'#efefdf'}});await page.goto(app.url,{waitUntil:'commit'});await page.waitForFunction(()=>window.__thunderQA?.ready===true,{},{timeout:180000});await page.evaluate(()=>{__thunderQA.pause();__thunderQA.frame(true);});
   assert(await page.evaluate(()=>!!__thunderQA.studio&&__thunderQA.engine.webGLVersion===2));if(process.env.EXPECT_AUTHORIZED_AUDIO==='1')assert(await page.evaluate(()=>__thunderQA.music.configured&&__thunderQA.music.paused&&__thunderQA.music.currentTime===0));console.log('READY',label,await page.evaluate(()=>__thunderQA.scene.meshes.length));
   assert.equal(await page.locator('#racer-name').textContent(),label==='desktop'?'Alice':'Bob');assert.equal(await page.evaluate(()=>__thunderQA.avatarSource),'park-handoff');assert.equal(await page.locator('#look-colour,#look-skin,#nickname').count(),0);await page.locator('#room-code').fill('THUNDER-QA');await page.locator('#join-multi').click();await page.waitForFunction(()=>__thunderQA.state?.phase==='lobby');
  }
  const [desk,mob]=pages,info=page=>page.evaluate(()=>{const q=__thunderQA,s=q.state;return {...s,you:q.you,me:s.racers.find(r=>r.id===q.you)};});
  await Promise.all(pages.map(p=>p.waitForFunction(()=>__thunderQA.state.racers.length===2)));
  const ids=await Promise.all(pages.map(info));assert.notEqual(ids[0].you,ids[1].you);assert.deepEqual(ids[0].racers.map(r=>r.id),ids[1].racers.map(r=>r.id));
  const capture=async(page,label)=>{await page.evaluate(()=>__thunderQA.frame(true));const s=await info(page);await page.screenshot({path:path.join(out,label+'.png'),timeout:60000});console.log('CAPTURE',label,'distance',s.me.distance.toFixed(1),'lap',s.me.lap,'speed',s.me.speed.toFixed(1),'phase',s.phase);return s;};
  await capture(desk,'desktop-lobby-two-real');await capture(mob,'mobile-lobby-two-real');
  await desk.locator('#ready').click();await mob.locator('#ready').click();await desk.waitForFunction(()=>__thunderQA.state.racers.every(r=>r.ready));await desk.locator('#start').click();await Promise.all(pages.map(p=>p.waitForFunction(()=>__thunderQA.state.phase==='countdown'||__thunderQA.state.phase==='racing')));
  await capture(desk,'desktop-start-grid');await capture(mob,'mobile-start-grid');
  for(const [pg,label] of [[desk,'desktop'],[mob,'mobile']]){
   await pg.waitForFunction(()=>__thunderQA.cars.size===2,{},{timeout:45000});
   const looks=await pg.evaluate(()=>Array.from(__thunderQA.cars,([id,v])=>({id,parts:v.cart.avatar.getChildMeshes().filter(m=>m.isEnabled()).map(m=>m.name+'|'+(m.metadata?.fantasyStyle||''))})));
   assert(looks.some(v=>v.parts.some(n=>(n.includes('sorcerer-plush-crown')||n.includes('|hat:fantasy pointed hat')))&&v.parts.some(n=>(n.includes('sorcerer-long-split-robe')||n.includes('|top:fantasy sorcerer tunic')))),label+' must see current approved sorcerer costume');
   assert(looks.some(v=>v.parts.some(n=>n.includes('avatar-fireworks-hat'))&&v.parts.some(n=>n.includes('vintage-tee-body'))),label+' must see VK hat and tee');
   console.log('REAL VK AVATAR EQUIPPED GEOMETRY',label,looks.map(v=>({id:v.id,parts:v.parts.length})));
  }
  await Promise.all(pages.map(p=>p.waitForFunction(()=>__thunderQA.state.phase==='racing')));if(process.env.EXPECT_AUTHORIZED_AUDIO==='1'){await mob.waitForFunction(()=>__thunderQA.music.configured&&!__thunderQA.music.paused&&__thunderQA.music.currentTime>.1,{},{timeout:15000});const audio=await mob.evaluate(()=>__thunderQA.music);assert(audio.duration>166&&audio.duration<168&&audio.readyState>=2&&!audio.muted&&audio.volume>0);console.log('PRIVATE AUTHORIZED AUDIO PLAYING',audio);fs.writeFileSync(path.join(out,'authorized-audio-state.json'),JSON.stringify(audio));}
  const cdp=await contexts[1].newCDPSession(mob),centers={};for(const k of ['go','brake','left','right']){const b=await mob.locator('[data-control='+k+']').boundingBox();centers[k]={x:b.x+b.width/2,y:b.y+b.height/2,id:{go:1,brake:2,left:3,right:4}[k]};}
  let dkey=null,mkey=null,held=false,throttle=true;
  const keySet=async(k)=>{if(k!==dkey){if(dkey)await desk.keyboard.up(dkey);if(k)await desk.keyboard.down(k);dkey=k;}};
  const touch=async(k)=>{if(k===mkey&&held)return;const points=[centers.go];if(k)points.push(centers[k]);if(!held){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points});held=true;}else{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points});}mkey=k;touchLog.push(k||'straight');};
  await desk.keyboard.down('ArrowUp');await touch(null);
  let disconnected=false,offlineObserved=false,reconnected=false,reconnectAt=0;const start=Date.now(),captured=new Set();
  const plans=[{at:TRACK_LENGTH*.13,label:'desktop-copper-canyon',page:desk},{at:TRACK_LENGTH*.335,label:'desktop-lost-mine',page:desk},{at:TRACK_LENGTH*.46,label:'mobile-lightning-ridge',page:mob},{at:TRACK_LENGTH*.68,label:'mobile-river-trestle',page:mob},{at:TRACK_LENGTH*1.9,label:'desktop-second-lap',page:desk}];
  for(;;){
   const [a,b]=await Promise.all([info(desk),info(mob)]);if(a.phase==='finished'&&b.phase==='finished')break;
   if(Date.now()-start>230000)throw Error('Two-client race exceeded bounded 230s test: '+JSON.stringify([a.me,b.me]));
   const steer=(p,lane)=>{const c=trackAt(p.distance).curvature,goal=(lane-p.lane)*.67+c*p.speed*p.speed*.013;return goal>.19?1:goal<-.19?-1:0;};
   const da=steer(a.me,-1.25),mb=steer(b.me,1.25);await Promise.all([keySet(da>0?'ArrowRight':da<0?'ArrowLeft':null),touch(mb>0?'right':mb<0?'left':null)]);
   if(!disconnected&&a.me.distance>35){
    disconnected=true;reconnectAt=Date.now();await mob.route('**/race/state?*',r=>r.abort());await mob.route('**/race/input',r=>r.abort());console.log('MOBILE CONNECTION INTERRUPTED');
   }else if(disconnected&&!offlineObserved&&a.racers.find(r=>r.id===ids[1].you)?.online===false){offlineObserved=true;await mob.unroute('**/race/state?*');await mob.unroute('**/race/input');console.log('REMOTE OFFLINE OBSERVED');}
   else if(disconnected&&!offlineObserved&&Date.now()-reconnectAt>5000)throw Error('Remote disconnect not observed');
   else if(offlineObserved&&!reconnected&&a.racers.find(r=>r.id===ids[1].you)?.online){reconnected=true;assert.equal(b.you,ids[1].you);assert.equal(a.racers.length,2);console.log('SAME MOBILE SEAT RECONNECTED');}
   // Avoid screenshot/steering contention while a reconnect is in progress.
   if(!disconnected||reconnected){for(const p of plans){const s=p.page===desk?a:b;if(!captured.has(p.label)&&s.me.distance>p.at){captured.add(p.label);await capture(p.page,p.label);break;}}}
   if(a.me.finishTime!==null&&throttle){await desk.keyboard.up('ArrowUp');throttle=false;}
   if(b.me.finishTime!==null&&held){await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});held=false;}
   await wait(120);
  }
  await desk.keyboard.up('ArrowUp');await keySet(null);if(held){await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});held=false;}
  const [a,b]=await Promise.all([info(desk),info(mob)]);assert.equal(a.racers.length,2);assert(a.racers.every(r=>r.finishTime!==null&&r.lap===3&&r.checkpoint===12));assert.deepEqual(a.racers.map(r=>[r.id,r.finishTime,r.place]),b.racers.map(r=>[r.id,r.finishTime,r.place]));assert(offlineObserved&&reconnected);assert(touchLog.includes('left')||touchLog.includes('right'));assert(captured.size>=4);if(process.env.EXPECT_AUTHORIZED_AUDIO==='1')assert(await mob.evaluate(()=>__thunderQA.music.paused&&__thunderQA.music.currentTime===0));
  await capture(desk,'desktop-final-results');await capture(mob,'mobile-final-results');assert.deepEqual(errors,[]);
  const evidence={winner:a.winner,results:a.racers.map(r=>({id:r.id,name:r.name,place:r.place,lap:r.lap,checkpoints:r.checkpoint,time:r.finishTime})),offlineObserved,reconnected,controls:'desktop key + mobile CDP multi-touch',captures:[...captured],elapsed:(Date.now()-start)/1000};fs.writeFileSync(path.join(out,'race-evidence.json'),JSON.stringify(evidence,null,2));console.log('PASS actual two-browser multiplayer race',evidence);
 }finally{await browser?.close();await app.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
