// Two independent browser sessions, real V7 account controller, exact staged
// SQL and loopback only. By default play the full 442s show. QA_ACCELERATE=1
// permits ONLY fixture clock shifts at wave boundaries for fast regression.
// Test does not contact hosted Supabase, real users, or production.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.join(__dirname,'..'),ids=['b8c35000-0000-4000-8000-000000000001','b8c35000-0000-4000-8000-000000000002'],names=['Ruby Guest','Olive Guest'];
const whitelist={vk_get_profile:[],vk_fireworks_leaderboard:[],...Object.fromEntries(Object.entries({medal_start:[],complete:['p_token','p_events'],abort:['p_token'],progress:[],leaderboard:[],games_played_leaderboard:[],medal_match_join:['p_request_id'],match_status:['p_match_id'],match_checkpoint:['p_match_id','p_token','p_round','p_events'],match_finish:['p_match_id','p_token','p_events'],match_leave:['p_match_id','p_token']}).map(([k,v])=>['vk_fireworks_v7_'+k,v]))};
const media={'.js':'text/javascript','.html':'text/html','.css':'text/css','.wav':'audio/wav','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.bin':'application/octet-stream','.glb':'model/gltf-binary'};
let db,serial=Promise.resolve(),browser;const receipts=[],checkpoints=[],errors=[];
const first=async(sql,args=[])=>(await db.query(sql,args)).rows[0];
const as=async i=>{await db.exec('reset role;set role authenticated');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[ids[i]]);};
const rpc=async(name,args=[])=> (await first('select public.'+name+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).value;
const makePage=actor=>[
'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/models/fireworks/fireworks.css"><link rel="stylesheet" href="/models/fireworks/fireworks-v4.css"><link rel="stylesheet" href="/models/fireworks/finale-v7.css"><style>html,body{margin:0;background:#081326;color:white;font-family:system-ui;overflow:hidden}#game-shell{position:relative;width:100%;height:100dvh;overflow:hidden}</style></head><body><main id="game-shell"></main><script type="module">',
'import {createAccountController} from "/online/account.js?v=finale7";',
'import {createCastleFireworksV4} from "/models/fireworks/fireworks-v7.js?v=finale7";',
'import {makeChallenge,shellPosition} from "/models/fireworks/rules-v7.js?v=finale7";',
'import {showTimeline,ROUND_WINDOWS} from "/models/fireworks/timeline-v4.js?v=vmk6slim";',
'const actor='+actor+',userId='+JSON.stringify(ids[actor])+';',
'const session={user:{id:userId,email:"synthetic@example.invalid"},access_token:"synthetic-local-only"};let profile,active=null;',
'const account=createAccountController({mount:null,config:{url:"https://local-test.supabase.co",publicKey:"sb_publishable_test"},onProfile:p=>{profile=p},clientFactory:async()=>({auth:{getSession:async()=>({data:{session}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async(name,args={})=>(await fetch("/qa-rpc",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({actor,name,args})})).json()})});',
'await account.bootstrap();await account.loadProfile();const fw=account.fireworksV7;',
'const watch=async p=>{const v=await p;if(v.matchId){active=v;window.qaMatch=v;}return v;};',
'const overlay=createCastleFireworksV4({previewOnly:false,ranked:true,practiceRivals:false,reducedMotion:true,avatarAppearance:()=>profile.avatar,startRun:()=>fw.start(),completeRun:({token,events})=>fw.complete(token,events),abortRun:t=>fw.abort(t),getProgress:()=>fw.progress(),getLeaderboard:()=>fw.leaderboard(),getGamesPlayedLeaderboard:()=>fw.gamesPlayedLeaderboard(),getLegacyLeaderboard:()=>account.fireworksLeaderboard(),matchTransport:{join:id=>watch(fw.join(id)),status:id=>watch(fw.status(id)),checkpoint:(id,t,r,e)=>watch(fw.checkpoint(id,t,r,e)),finish:(id,t,e)=>fw.finish(id,t,e).then(x=>{window.qaReceipt=x;return x;}),leave:(id,t)=>watch(fw.leave(id,t))}});',
'overlay.open();window.qaReady=true;window.qaProfile=()=>profile;',
'const shotIds=new Set(),finaleRounds=new Set();let shells=null,lastSeed=null;',
'function shoot(){if(overlay.getPhase()==="playing"&&active&&active.startsAt){if(lastSeed!==active.seed){lastSeed=active.seed;shells=makeChallenge(active.seed);}const clock=showTimeline(Date.now()-Date.parse(active.startsAt));if(!clock.inBreak&&!clock.finished){const button=document.querySelector(".fw-v4-explode");const uiRound=Number(document.querySelector(".fw-stage")?.dataset.wave);if(button?.dataset.finale==="flash"&&!button.hidden&&!button.disabled&&Number.isInteger(uiRound)&&!finaleRounds.has(uiRound)){button.click();if(button.hidden){finaleRounds.add(uiRound);window.qaFinaleRounds=[...finaleRounds];}}const candidates=shells.filter(s=>s.round===clock.round&&!s.finale).slice(0,actor===0?2:1),s=candidates.find(s=>!shotIds.has(s.id)&&Math.abs(s.target-clock.elapsed)<90);if(s){const canvas=document.querySelector(".fw-canvas"),r=canvas.getBoundingClientRect(),p=shellPosition(s,clock.elapsed,r.width,r.height);document.querySelectorAll(".fw-type")[s.type]?.click();canvas.dispatchEvent(new PointerEvent("pointerdown",{clientX:r.left+p.x,clientY:r.top+p.y,pointerId:1,pointerType:"touch",bubbles:true}));shotIds.add(s.id);}}}window.qaShotIds=[...shotIds];if(overlay.getPhase()!=="results")requestAnimationFrame(shoot);}requestAnimationFrame(shoot);',
'</script></body></html>'].join('\n');
const server=http.createServer(async(req,res)=>{
 const u=new URL(req.url,'http://127.0.0.1');
 try{
  if(u.pathname==='/qa-rpc'&&req.method==='POST'){
   let raw='';for await(const b of req)raw+=b;const {actor,name,args}=JSON.parse(raw);
   if(![0,1].includes(actor)||!Object.hasOwn(whitelist,name)||raw.length>65000){res.writeHead(403).end();return;}
   const work=serial.then(async()=>{try{await as(actor);const data=await rpc(name,whitelist[name].map(k=>k==='p_events'?JSON.stringify(args[k]):args[k]));
    if(name.endsWith('match_checkpoint')&&['accepted','already_submitted'].includes(data.checkpointStatus)){checkpoints.push({actor,round:args.p_round,score:data.score,status:data.checkpointStatus});console.log('checkpoint',actor,args.p_round,data.score);}
    if(name.endsWith('match_finish')&&['completed','already_completed'].includes(data.status)){receipts.push({actor,data,events:args.p_events});console.log('receipt',actor,data.score,data.coinsAwarded,data.status);}
    return {data,error:null};}catch(e){return {data:null,error:{message:e.message,code:e.code}};}});
   serial=work.catch(()=>{});res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify(await work));return;
  }
  if(u.pathname==='/qa'){const actor=Number(u.searchParams.get('actor'));if(![0,1].includes(actor))return res.writeHead(404).end();res.writeHead(200,{'Content-Type':'text/html'}).end(makePage(actor));return;}
  if(!u.pathname.startsWith('/models/')&&!u.pathname.startsWith('/online/'))return res.writeHead(404).end();
  const file=path.resolve(root,'.'+u.pathname);if(!file.startsWith(root+path.sep)||!media[path.extname(file)]||!fs.existsSync(file))return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':media[path.extname(file)]}).end(fs.readFileSync(file));
 }catch(e){console.error('fixture error',e.message);res.writeHead(500).end();}
});
async function fixtureShift(matchId,wall){
 const work=serial.then(async()=>{
  await db.exec('reset role');await db.query("with delta as (select clock_timestamp()-($2::int*interval '1 millisecond')-starts_at d from vk_private.fireworks_v6_matches where id=$1) update vk_private.fireworks_v6_matches set starts_at=starts_at+delta.d,join_deadline=join_deadline+delta.d,created_at=created_at+delta.d from delta where id=$1",[matchId,wall]);
  await db.query("update vk_private.fireworks_runs r set started_at=m.starts_at,expires_at=m.starts_at+interval '12 minutes' from vk_private.fireworks_v6_match_players p join vk_private.fireworks_v6_matches m on m.id=p.match_id where r.token=p.run_token and p.match_id=$1 and r.status='active'",[matchId]);
 });serial=work.catch(()=>{});await work;
}
(async()=>{
 const {PGlite}=await import('@electric-sql/pglite');db=new PGlite();
 const bootstrap=[
 'create role anon;create role authenticated;create role service_role;create schema auth;create schema realtime',
 'create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz)',
 'create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id) on delete cascade)',
 "create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$",
 "create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',false)$$",
 'grant usage on schema auth to anon,authenticated;create table realtime.messages(id serial primary key,extension text,payload jsonb)',
 "create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$",
 'grant usage on schema realtime to anon,authenticated'].join(';');
 await db.exec(bootstrap);for(const id of ids)await db.query('insert into auth.users(id,email,created_at,email_confirmed_at) values($1,$2,now(),now())',[id,'synthetic@example.invalid']);
 const migrations=path.join(root,'supabase/migrations');for(const f of fs.readdirSync(migrations).filter(n=>n.endsWith('.sql')).sort())await db.exec(fs.readFileSync(path.join(migrations,f),'utf8'));
 await db.exec('update vk_private.online_settings set fireworks_enabled=true,social_enabled=true,fireworks_v6_enabled=true,fireworks_v7_enabled=true,minigame_medal_economy_enabled=true');
 for(let i=0;i<2;i++){await as(i);await rpc('vk_save_profile',[JSON.stringify({name:names[i],starter:'park',gender:i?'female':'male',hairStyle:i?'long curls':'classic',face:i?'heart':'angular',skin:i?'#ba7959':'#f1c7a5',eyes:i?'green':'blue',hair:i?'#a8753e':'#503a32'}),[],null]);}
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 const executable=process.env.CHROMIUM_EXECUTABLE;
 browser=await chromium.launch({...(executable?{executablePath:executable}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const pages=[];
 for(let i=0;i<2;i++){const c=await browser.newContext({viewport:i?{width:390,height:844}:{width:844,height:390},deviceScaleFactor:1});await c.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort());const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url+'/qa?actor='+i);await p.waitForFunction(()=>window.qaReady===true);pages.push(p);}
 await pages[0].getByRole('button',{name:'PLAY MULTIPLAYER',exact:true}).click();await pages[1].getByRole('button',{name:'PLAY MULTIPLAYER',exact:true}).click();await Promise.all(pages.map(p=>p.waitForSelector('.fw-stage:not([hidden])',{timeout:30000})));
 const match=await Promise.all(pages.map(p=>p.evaluate(()=>window.qaMatch)));assert.equal(match[0].matchId,match[1].matchId);assert.equal(match[0].seed,match[1].seed);assert.equal(match[0].startsAt,match[1].startsAt);
 const rules=await import('../models/fireworks/rules-v7.js'),timeline=await import('../models/fireworks/timeline-v4.js');
 const art=process.env.QA_ARTIFACT_DIR;if(art){fs.mkdirSync(art,{recursive:true});await pages[1].screenshot({path:path.join(art,'remixed-ranked-game.png')});}
 if(process.env.QA_ACCELERATE==='1'){
  const shells=rules.makeChallenge(match[0].seed);
  for(let round=0;round<10;round++){
   const w=timeline.ROUND_WINDOWS[round],shell=shells.find(s=>s.round===round);
   if(round>0)await fixtureShift(match[0].matchId,w.wallStart+shell.target-w.activeStart-1500);
   await new Promise(r=>setTimeout(r,round===0?2900:2000));
   if(round%2===1){
    // The real client polls its shared clock. Under accelerated fixture time
    // it can go from prelaunch directly to flash, and the autoplayer hides
    // the button immediately on a valid press. Don't demand a transient
    // rising DOM frame after that press has already succeeded.
    await fixtureShift(match[0].matchId,w.wallStart+33100);
    await Promise.all(pages.map(p=>p.waitForFunction(round=>{
     const b=document.querySelector(".fw-v4-explode"),stage=document.querySelector(".fw-stage");
     return (window.qaFinaleRounds||[]).includes(round)||(Number(stage?.dataset.wave)===round&&b&&!b.hidden&&!b.disabled&&["rising","flash"].includes(b.dataset.finale));
    },round,{timeout:7000})));
    if(round===1&&art&&await pages[1].locator('.fw-v4-explode[data-finale=rising]:not([hidden])').isVisible())await pages[1].screenshot({path:path.join(art,"grand-finale-rising.png")});
    await Promise.all(pages.map(p=>p.waitForFunction(round=>(window.qaFinaleRounds||[]).includes(round),round,{timeout:8000})));
   }
   if(round===9){await fixtureShift(match[0].matchId,timeline.SHOW_WALL_DURATION+100);break;}
   await fixtureShift(match[0].matchId,w.wallEnd+125);
   const until=Date.now()+4200;while(Date.now()<until&&checkpoints.filter(x=>x.round===round&&x.status==='accepted').length<2)await new Promise(r=>setTimeout(r,100));
   assert.equal(checkpoints.filter(x=>x.round===round&&x.status==='accepted').length,2,'wave '+round);
   if(round===1&&art){await pages[1].locator('.fw-v4-level-break:not([hidden])').waitFor({timeout:3000});await pages[1].screenshot({path:path.join(art,'remixed-ranked-standings.png')});}
  }
 }else{
  await pages[1].locator('.fw-v4-level-break:not([hidden])').waitFor({timeout:130000});if(art)await pages[1].screenshot({path:path.join(art,'remixed-ranked-standings.png')});
 }
 await Promise.all(pages.map(p=>p.waitForFunction(()=>window.qaReceipt?.status==='completed',{},{timeout:process.env.QA_ACCELERATE==='1'?20000:460000})));
 // Cast competitors are visual rows only; the real receipt has exactly 2 humans.
 for(const p of pages)await p.waitForFunction(()=>document.querySelectorAll(".fw-results .fw-match-row[data-npc=true]").length===6&&document.querySelectorAll(".fw-results .fw-match-row").length===8&&[...document.querySelectorAll(".fw-results .fw-match-row .fw-v4-standing-rank")].every(n=>n.textContent!=="—"),{},{timeout:10000});
 const visible=await Promise.all(pages.map(p=>p.locator(".fw-results .fw-match-row[data-npc=true]").evaluateAll(rows=>rows.map(r=>[r.querySelector("strong").textContent,r.querySelector("b").textContent,r.querySelector(".fw-v4-standing-rank").textContent]))));assert.deepEqual(visible[0],visible[1]);
 for(let i=0;i<2;i++){const result=await pages[i].evaluate(()=>({receipt:window.qaReceipt,profile:window.qaProfile(),shots:window.qaShotIds}));assert(result.receipt.score>0);assert(result.receipt.progress.gamesPlayed===1);assert.equal(result.receipt.coinsAwarded,rules.rewardTier(result.receipt.score).coins);assert.equal(result.profile.coins,250+result.receipt.coinsAwarded);assert.equal(result.receipt.match.players.length,2);console.log('browser',i,'score',result.receipt.score,'shots',result.shots.length);}
 assert.equal(new Set(checkpoints.filter(x=>x.status==='accepted').map(x=>x.actor+':'+x.round)).size,18);assert.equal(receipts.filter(x=>x.data.status==='completed').length,2);assert.deepEqual(errors,[]);
 for(const r of receipts){assert.equal(r.data.score,rules.replayScore(match[0].seed,r.events).score);assert.equal(r.events.filter(e=>e.kind==="finale").length,5);assert(!r.events.some(e=>e.kind==="all"));}
 if(art)await pages[1].screenshot({path:path.join(art,'remixed-ranked-result.png')});
 console.log('PASS rendered two-client V7 ranked UI, '+(process.env.QA_ACCELERATE==='1'?'accelerated fixture clock':'442-second real-time')+', 18 checkpoints, exact replay and profile rewards.');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{await browser?.close();if(server.listening)await new Promise(r=>server.close(r));await db?.close();});
