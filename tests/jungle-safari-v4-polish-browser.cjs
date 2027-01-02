// Exact ranked client, local native RPCs; no external calls or live accounts.
// Test-only hook is injected into the served source, never into release files.
// Only fixed-step timing/ordinary input is accelerated; all rendered animal
// bounds, ray checks, film, route, collisions and scoring are real client code.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {Client}=require(process.env.PG_LOCAL_MODULE||'pg');
const root=path.resolve(__dirname,'..'),artifacts=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-safari-ranked'));
const pgurl=new URL(process.env.PG_LOCAL_URL);assert(['localhost','127.0.0.1'].includes(pgurl.hostname));
const B=process.env.BABYLON_JS,L=process.env.BABYLON_LOADERS;assert(fs.existsSync(B)&&fs.existsSync(L));
fs.mkdirSync(artifacts,{recursive:true});
const db=new Client({connectionString:pgurl.href}),ids=['dade1234-0000-4000-8000-000000000001','dade1234-0000-4000-8000-000000000002','dade1234-0000-4000-8000-000000000003','dade1234-0000-4000-8000-000000000004'];
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2'};
const q=async(s,args=[]) => (await db.query(s,args)).rows[0];
const as=async(i)=>{await db.query('reset role;set role authenticated');await q("select set_config('request.jwt.claim.sub',$1,false)",[ids[i]]);};
const rpc=async(fn,args=[]) => (await q('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') value',args)).value;
const hook=`
 // Test fixture only: freeze real timers and advance the actual fixed-step
 // client, then use actual rendered geometry/ray gating for mouse or touch.
 rendering=false;simulating=false;
 window.__skipperRankedQA={
  state,world,
  advance(n){for(let i=0;i<n&&state.mode==='play';i++)simulate(.05);},
  render(){world.followCamera.snap=true;draw();syncAim(true);},
  setSteer(s){for(const [code,pressed] of [['ArrowLeft',s<0],['ArrowRight',s>0]]){if(keys.has(code)!==pressed)window.dispatchEvent(new KeyboardEvent(pressed?'keydown':'keyup',{code,bubbles:true}));}},
  setPace(v){for(const [code,pressed] of [['ArrowDown',v<0],['ArrowUp',v>0]]){if(keys.has(code)!==pressed)window.dispatchEvent(new KeyboardEvent(pressed?'keydown':'keyup',{code,bubbles:true}));}},
  choosePace(){return 0;},
  chooseSteer(){
   const {PICKUPS,ROCK_PATTERNS}=window.__safariRoute,project=window.__safariProjection.rankedProjection;
   const u=state.u,lat=state.lat,rd=state.round,aspect=state.rankedAspect;
   const pick=world.getPickups().filter(p=>!p.taken&&(p.kind==='fuel'||p.kind==='film'&&state.film<8)&&p.u>=u-.002&&p.u-u<.045).sort((a,b)=>a.u-b.u)[0];
   const rock=world.getHazards().filter(r=>!r.hit&&r.u>=u-.006&&r.u-u<.025).sort((a,b)=>a.u-b.u)[0];
   let goal=pick?pick.lat:0;
   if(window.__pilot==='novice')return 0;
   if(window.__pilot==='ordinary'&&rock&&Math.floor(rock.u*100)%3===0)return lat>.15?1:lat<-.15?-1:0;
   if(rock&&Math.abs(goal-rock.lat)<rock.r+.95)goal=rock.lat>=0?-3:3;
   return lat-goal>.13?1:goal-lat>.13?-1:0;
  },
  candidate(){
   if(state.tick===state.transitionTick||state.tick===state.lastPhotoTick||state.film<=0)return null;
   const arr=visibleActors().filter(a=>{const p=a.t/animalLife(a.spawn.species,state.round);
    if(window.__pilot==='novice'&&(!['monkey','hippo','crocodile','flamingo'].includes(a.spawn.species)||p<.45))return false;
    if(window.__pilot==='ordinary'&&p<.30)return false;
    return p>=.17&&p<=.90;});if(!arr.length)return null;
   world.followCamera.snap=true;world.followCamera.u=state.u;world.followCamera(boat.root,pathFrame(state.u).yaw);
   // Compute current matrices/visual animation; draw actual canvas for crops.
   const r=canvas.getBoundingClientRect(),out=[];
   const overlap=state.rankedAspect<1&&state.round===0&&state.u>.40&&state.u<.49;
   // The overlapping hippo/elephant have moving meshes; force a genuine
   // framebuffer update during this short window before projecting/ray tests.
   if(overlap)world.render();
   for(const a of arr){
    const b=projectAnimalBounds(world,canvas,a);if(!b)continue;
    const p=window.__safariProjection.rankedProjection(state.rankedAspect,state.u,state.lat,a.spawn);if(!p)continue;
    const px=r.left+(p.cx+1)*r.width/2,py=r.top+(1-p.cy)*r.height/2;
    const phase=a.t/animalLife(a.spawn.species,state.round);
    const aims=[0,.25,.5,.75,1].map(k=>[px*(1-k)+b.x*k,py*(1-k)+b.y*k]);
    if(overlap&&a.spawn.id==='r1-hippo')aims.push([r.left+r.width*63/390,r.top+r.height*480/844]);
    if(overlap&&a.spawn.id==='r1-elephant')aims.push([r.left+r.width*341/390,r.top+r.height*415/844]);
    for(const [x,y] of aims){
     if(x<r.left||x>=r.right||y<r.top||y>=r.bottom||document.elementFromPoint(x,y)!==canvas)continue;
     const frame=cameraFrame(x,y),h=aimTarget(frame,true);if(!h||h.actor!==a)continue;
     const physical=gradePhoto({value:ANIMALS[a.spawn.species].value,phase,quality:h.quality,coverage:h.coverage,visibility:h.visibility});if(!physical.points)continue;
     const N={x:((frame.aimX-r.left)/r.width)*2-1,y:1-((frame.aimY-r.top)/r.height)*2};
     const v=rankedPhotoPoints({aspect:state.rankedAspect,u:state.u,lat:state.lat,spawn:a.spawn,round:state.round,age:a.t,...N});
     if(v){const q=Math.max(1,Math.min(1000,Math.floor(physical.quality*1000)));out.push({id:a.spawn.id,x,y,phase,quality:Math.min(v.quality,physical.quality),points:Math.min(v.points,physical.points,Math.max(1,Math.round(ANIMALS[a.spawn.species].value*q/1000))),q,canonicalPoints:v.points,physicalPoints:physical.points,rating:physical.rating,coverage:h.coverage,visibility:h.visibility});}
    }
   }
   const focus=state.rankedAspect<1&&state.round===0&&state.u>.39&&state.u<.48?'r1-hippo':null;
   out.sort((a,b)=>(b.id===focus)-(a.id===focus)||b.points-a.points);
   return out.find(v=>v.quality>=.87||v.q>=850&&v.quality>=.72||v.phase>=.57||(v.id===focus&&v.quality>=.80))||null;
  },
  runUntilCandidate(max){
   for(let i=0;i<max&&state.mode==='play';i++){
    this.setSteer(this.chooseSteer());this.setPace(this.choosePace());this.advance(1);
    if(state.tick%(window.__pilot==="novice"?16:window.__pilot==="ordinary"?12:8)===0){const c=this.candidate();if(c){world.render();const verified=this.candidate();if(verified)return verified;}}
   }
   return null;
  }
 };
`;
let serial=Promise.resolve(),receiptRecords=[];
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost'),name=url.pathname;
 if(name==='/qa-rpc'&&req.method==='POST'){
  let raw='';for await(const b of req)raw+=b;const work=serial.then(async()=>{
   const {i,op,aspect,token,events,ticks,period}=JSON.parse(raw);assert([0,1,2,3].includes(i));await as(i);
   if(op==='leaderboard'){const data=await rpc('vk_jungle_safari_v4_leaderboard',[period]);console.log('DB LEADERBOARD',i,period,data.status,data.entries?.length);return data;}
   if(op==='start'){const data=await rpc('vk_jungle_safari_v4_current_start',[aspect]);assert.equal(data.fuelRateVersion,2);receiptRecords.push({i,op,data});console.log('DB START',i,data.status,data.protocol);return data;}
   if(op==='finish'){
    // Confirm same existing synthetic token is genuine and then fast-forward
    // only its server start time to allow the accelerated full client trace.
    await db.query('reset role');const run=await q('select status,user_id from vk_private.jungle_safari_ranked_v4_runs where token=$1',[token]);assert.equal(run.user_id,ids[i]);assert.equal(run.status,'active');
    await db.query("update vk_private.jungle_safari_ranked_v4_runs set started_at=clock_timestamp()-$2::int*interval '50 milliseconds'-interval '2 seconds',expires_at=clock_timestamp()+interval '25 minutes' where token=$1",[token,ticks]);
    await as(i);const data=await rpc('vk_jungle_safari_v4_complete',[token,JSON.stringify(events),ticks]);receiptRecords.push({i,op,data,ticks,events});
    console.log('DB RECEIPT',i,JSON.stringify({status:data.status,score:data.score,coins:data.coinsAwarded,captured:data.captured,photos:data.photosTaken,ticks}));
    return data;
   }
   if(op==='abort')return rpc('vk_jungle_safari_v4_abort',[token]);
   throw Error('unexpected RPC '+op);
  });serial=work.catch(()=>{});try{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(await work));}catch(e){console.error('RPC error',e);res.writeHead(500).end(JSON.stringify({error:e.message}));}return;
 }
 if(name==='/qa-page'){
  const i=Number(url.searchParams.get('i'));assert([0,1,2,3].includes(i));
  res.setHeader('Content-Type','text/html');res.end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><link rel="stylesheet" href="/models/jungle-cruise-skipper-v4/game.css?v=qa"><style>html,body{margin:0;width:100%;height:100%;overflow:hidden}#skipper-v4-root{position:relative;width:100%;height:100%}</style><script src="/qa-babylon.js"></script><script src="/qa-loaders.js"></script><div id="skipper-v4-root"></div><script type="module">
   import {startSkipperDemo} from '/models/jungle-cruise-skipper-v4/game.js?v=photo-economy2';
   import * as route from '/models/jungle-cruise-skipper-v4/route.js?v=photo-review1';
   import * as projection from '/models/jungle-cruise-skipper-v4/ranked-projection.js?v=photo-review1';
   import {checkedSafariLeaderboard} from '/online/jungle-safari-v4-leaderboard.js';
   window.__safariRoute=route;window.__safariProjection=projection;window.__pilot=${JSON.stringify(['skilled','ordinary','novice',process.env.QA_DESKTOP_PILOT||'skilled'][i])};let token;
   const call=async(o)=>{const r=await fetch('/qa-rpc',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({i:${i},...o})});if(!r.ok)throw Error('RPC failure');return r.json();};
   window.run=await startSkipperDemo(document.getElementById('skipper-v4-root'),{park:true,ranked:true,leaderboard:async period=>checkedSafariLeaderboard(await call({op:'leaderboard',period}),period),startRanked:async aspect=>{const r=await call({op:'start',aspect});token=r.token;return r;},finishRanked:payload=>call({op:'finish',token,...payload}),abortRanked:()=>call({op:'abort',token})});window.ready=true;
   </script>`);return;
 }
 if(name==='/qa-babylon.js'||name==='/qa-loaders.js'){res.setHeader('Content-Type','text/javascript');res.end(fs.readFileSync(name==='/qa-babylon.js'?B:L));return;}
 const p=path.resolve(root,'.'+decodeURIComponent(name));if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404).end();return;}
 res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');let bytes=fs.readFileSync(p);
 if(p===path.join(root,'models/jungle-cruise-skipper-v4/game.js')){const s=bytes.toString();assert(s.includes(' return {state,world,dispose};'));bytes=Buffer.from(s.replace(' return {state,world,dispose};',hook+'\n return {state,world,dispose};'));}
 res.end(bytes);
});
(async()=>{
 await db.connect();assert((await q("select to_regnamespace('vk_private') is null v")).v);
 await db.query(`create role anon;create role authenticated;create role service_role;create schema auth;create schema realtime;
 create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz,is_anonymous boolean default false,deleted_at timestamptz);
 create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id) on delete cascade);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',false)$$;
 grant usage on schema auth to anon,authenticated;create table realtime.messages(id serial primary key,extension text,payload jsonb);
 create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
 grant usage on schema realtime to anon,authenticated;`);
 for(const f of fs.readdirSync(path.join(root,'supabase/migrations')).filter(n=>n.endsWith('.sql')).sort())await db.query(fs.readFileSync(path.join(root,'supabase/migrations',f),'utf8'));
 if(process.env.V4_MIGRATION&&!fs.readdirSync(path.join(root,'supabase/migrations')).some(n=>n.endsWith('_jungle_safari_ranked_v4.sql')))await db.query(fs.readFileSync(process.env.V4_MIGRATION,'utf8'));
 assert.equal((await q('select jungle_safari_ranked_v4_enabled v from vk_private.online_settings')).v,false);
 for(let i=0;i<ids.length;i++){await db.query('reset role');await db.query('insert into auth.users(id,email,created_at,email_confirmed_at) values($1,$2,now(),now())',[ids[i],'skipper-local-'+i+'@example.invalid']);await as(i);await rpc('vk_save_profile',[JSON.stringify({name:'Skipper QA '+i,starter:'park'}),[],null]);assert.equal(await rpc('vk_jungle_safari_v4_available'),false);}
 await db.query('reset role');await db.query('update vk_private.online_settings set jungle_safari_ranked_v4_enabled=true,jungle_safari_v4_fuel_v2_enabled=true,jungle_safari_v4_leaderboard_enabled=true,jungle_safari_ranked_v3_enabled=true,minigame_medal_economy_enabled=true,treasure_hunt_enabled=true,jungle_v2_enabled=true');assert.equal((await q('select count(*)::int n from vk_private.jungle_safari_ranked_v4_runs')).n,0);
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  for(const [i,mode] of ['portrait-skilled','portrait-ordinary','portrait-novice','desktop-'+(process.env.QA_DESKTOP_PILOT||'skilled')].entries()){
   if(process.env.QA_MODE&&process.env.QA_MODE!==mode)continue;
   const mobile=i!==3,context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:720},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
   await context.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort());
   const page=await context.newPage(),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log(mode,'PAGEERROR',e.message);});page.setDefaultTimeout(120000);
   await page.goto(url+'/qa-page?i='+i,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ready&&window.__skipperRankedQA);
   assert.match(await page.locator('.note').first().textContent(),/Gold 100.*Silver 75.*Bronze 50.*earns 0/);if(i===0){
    await page.locator('.skipper-menu [data-safari-scores-open]').click();
    await page.waitForFunction(()=>document.querySelector('.safari-score-list')?.textContent.includes('No verified expedition scores'));
    await page.locator('[data-safari-scores-close]').click();
   }
   await page.locator('[data-act=start]').click();await page.waitForFunction(()=>__skipperRankedQA.state.mode==='play'&&!!__skipperRankedQA.state.rankedToken);
   console.log(mode,'actual ranked client active',await page.evaluate(()=>({tick:__skipperRankedQA.state.tick,aspect:__skipperRankedQA.state.rankedAspect,coarse:__skipperRankedQA.world.coarse,fuelRateVersion:__skipperRankedQA.state.fuelRateVersion})));
   let localShots=[],segments=0;
   while(true){
    const c=await page.evaluate(()=>__skipperRankedQA.runUntilCandidate(70));segments++;
    if(c){
     // The actual event path (touch tap or mouse click) must create the award.
     if(mobile)await page.touchscreen.tap(c.x,c.y);else await page.mouse.click(c.x,c.y);
     const actual=await page.evaluate(()=>{const s=__skipperRankedQA.state;return {event:s.events.at(-1),record:s.album.at(-1),score:s.score,tick:s.tick,u:s.u,lat:s.lat};});
     console.log(mode,'PHOTO',JSON.stringify({candidate:c,event:actual.event,points:actual.record?.points,score:actual.score}));
     assert.equal(actual.event.id,c.id);assert(Math.abs(actual.event.q-c.q)<=15);assert(Math.abs(actual.record.points-c.points)<=22);assert(actual.record.points<=c.physicalPoints+22&&actual.record.points<=c.canonicalPoints+22);
     localShots.push({...c,tick:actual.tick,u:actual.u,lat:actual.lat});
     // Save exact image bytes created by the real shutter, independent of
     // the full-game screenshot captured afterwards.
     if(actual.record?.thumb?.startsWith('data:image/jpeg;base64,'))fs.writeFileSync(path.join(artifacts,mode+'-'+actual.tick+'-'+c.id+'-album.jpg'),Buffer.from(actual.record.thumb.split(',')[1],'base64'));
     if(localShots.length===1||i===0&&localShots.length===12){await page.evaluate(()=>__skipperRankedQA.render());await page.screenshot({path:path.join(artifacts,mode+'-'+actual.tick+'-'+c.id+'.png')});}
    }
    const s=await page.evaluate(()=>{const s=__skipperRankedQA.state;return {mode:s.mode,tick:s.tick,score:s.score,round:s.round+1,fuel:s.fuel,film:s.film,events:s.events.length};});
    if(segments%10===0||s.mode==='end')console.log(mode,'progress',s);
    if(s.mode==='end')break;
    assert(segments<500,'bounded run');
   }
   await page.waitForFunction(()=>/verified and saved|not verified|Verification unavailable/.test(document.querySelector('[data-end=coins]').textContent));
   const result=await page.evaluate(()=>({score:__skipperRankedQA.state.score,ticks:__skipperRankedQA.state.tick,circuits:__skipperRankedQA.state.round+1,fuel:__skipperRankedQA.state.fuel,total:document.querySelector('[data-end=total]').textContent,coins:document.querySelector('[data-end=coins]').textContent,medal:document.querySelector('[data-end=medal]').textContent,title:document.querySelector('[data-end=title]').textContent}));
   const rec=receiptRecords.find(r=>r.i===i&&r.op==='finish');assert(rec);console.log(mode,'RESULT',result,rec.data.status,localShots.length);
   fs.writeFileSync(path.join(artifacts,mode+'-trace.json'),JSON.stringify({result,receipt:rec,shots:localShots,errors},null,2));
   await page.screenshot({path:path.join(artifacts,mode+'-results.png')});
   if(localShots.length){
    await page.waitForFunction(()=>{const im=document.querySelector('.field-photo img');return im?.complete&&im.naturalWidth>0&&im.src.startsWith('data:image/jpeg;base64,');});
    const first=await page.locator('.field-note h4').textContent();
    const next=page.locator('.field-next');
    if(await next.isEnabled()){
      await next.click();assert.notEqual(await page.locator('.field-note h4').textContent(),first);
      await page.screenshot({path:path.join(artifacts,mode+'-album-flip.png')});
    }
    await page.getByRole('button',{name:'Contact sheet'}).click();
    assert.ok(await page.locator('.field-contact-card').count()>=1);
    await page.screenshot({path:path.join(artifacts,mode+'-album-contact-sheet.png')});
   }
   await page.locator('.end-panel [data-safari-scores-open]').click();
   await page.waitForFunction(()=>document.querySelector('.safari-score-personal .safari-score-points strong')?.textContent.length>0);
   assert.equal((await page.locator('.safari-score-personal .safari-score-points strong').textContent()).replaceAll(',',''),String(result.score));
   await page.screenshot({path:path.join(artifacts,mode+'-leaderboard-daily.png')});
   await page.getByRole('button',{name:'This week',exact:true}).click();
   await page.waitForFunction(()=>document.querySelector('.safari-score-personal .safari-score-points strong')?.textContent.length>0);
   await page.getByRole('button',{name:'All-time',exact:true}).click();
   await page.waitForFunction(()=>document.querySelector('.safari-score-personal .safari-score-points strong')?.textContent.length>0);
   assert.equal((await page.locator('.safari-score-personal .safari-score-points strong').textContent()).replaceAll(',',''),String(result.score));
   await page.screenshot({path:path.join(artifacts,mode+'-leaderboard-all-time.png')});
   await page.locator('[data-safari-scores-close]').click();
   assert(await page.locator('.end-panel').isVisible());
   assert.equal(rec.data.status,'completed');assert.equal(result.score,rec.data.score);assert.equal(rec.data.coinsAwarded,result.score>=16000?100:result.score>=9500?75:result.score>=4500?50:0);assert(result.coins.includes('verified and saved'));assert(result.total.includes('verified points'));assert.equal(rec.data.captured,localShots.length);assert.equal(rec.ticks,result.ticks);assert.equal(errors.length,0);
   await db.query('reset role');const stored=await q('select score,coins_awarded,elapsed_ticks, captured, photos, status,rate_version from vk_private.jungle_safari_ranked_v4_runs where user_id=$1',[ids[i]]),wallet=await q('select coins,cardinality(pins) pins from vk_private.profiles where user_id=$1',[ids[i]]);
   assert.equal(stored.rate_version,2);assert.equal(stored.score,result.score);assert.equal(stored.coins_awarded,rec.data.coinsAwarded);assert.equal(stored.elapsed_ticks,result.ticks);assert.equal(stored.status,'completed');assert.equal(wallet.coins,250+rec.data.coinsAwarded);
   assert(result.title==='Out of fuel');console.log('PASS',mode,'real rendered and clicked',localShots.length,'photos; score',result.score,'coins',stored.coins_awarded,'wallet',wallet.coins,'terminal',result.title);
   await context.close();
  }
 }finally{await browser.close();}
 console.log('ALL SELECTED RANKED BROWSER FIXTURES PASSED');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{server.close();await db.end();});
