// Native PostgreSQL continuous Safari regression. Loopback synthetic accounts
// only. This independent JS fixture follows the documented fixed-step V4
// contract, not browser score or a client-provided position.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {PATH_POINTS,ANIMALS,SPAWNS,ROCK_PATTERNS,PICKUPS,pathFrame} from '../models/jungle-cruise-skipper/route.js';
import {rankedProjection,rankedPhotoPoints} from '../models/jungle-cruise-skipper/ranked-projection.js';
const pos=(u,lat)=>{const f=pathFrame(u);return [f.x+f.nx*lat,f.z+f.nz*lat];};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const life=(s,rd)=>ANIMALS[s.species].life*(rd===0?1:rd===1?.8:.62);
const photo=(aspect,u,lat,spawn,rd,age,x,y)=>rankedPhotoPoints({aspect,u,lat,spawn,round:0,age:age/(rd===0?1:rd===1?.8:.62),x,y});
function trace(aspect,{mode='pilot',shoot=true,miss=false,rate=1}={}){
 let rd=0,u=0,lat=0,fuel=90,film=10,score=0,photos=0,captured=0,stun=0,recovery=0,dir=0,bankLatch=0;
 let rockImpacts=0,bankImpacts=0,stunTicks=0,recoveryTicks=0,fuelPickups=0,filmPickups=0;
 let layout,rocks,born,shot,hit,taken,last=[0,0],events=[],details=[],seams=[];
 const reset=()=>{layout=SPAWNS[rd%2];rocks=ROCK_PATTERNS[(rd%2)*2];born=layout.map(()=>0);shot=layout.map(()=>false);hit=rocks.map(()=>false);taken=PICKUPS.map(()=>false);};
 reset();
 for(let tick=1;tick<=16000;tick++){
  let steer=0,pace=0;
  if(mode==='reverse')pace=-1;
  if(mode==='accelerate')pace=1;
  if(mode==='bank')steer=tick<180?-1:tick<190?0:tick<300?1:tick<320?0:0;
  if(mode==='pilot'){
   const pickup=PICKUPS.find((p,i)=>!taken[i]&&(rd<2||p.kind==='film')&&p.u>=u-.004&&p.u-u<.035);
   const rock=rocks.find((r,i)=>!hit[i]&&r.u>=u-.008&&r.u-u<.032);
   let goal=pickup?pickup.lat:rock?(rock.lat>0?-2.7:2.7):0;
   const targets=layout.map((s,i)=>({s,i,age:born[i]?(tick-born[i]+1)*.05:0})).filter(({s,i,age})=>!shot[i]&&(!born[i]&&s.u-u<.05&&s.u-u>=-.006||born[i]&&age<life(s,rd)*.88));
   let best=-Infinity;
   for(let candidate=-4.4;candidate<=4.4;candidate+=.4){
    let utility=-Math.abs(candidate-lat)*.13;
    for(const {s,age} of targets){
     const futureAge=Math.max(.28,life(s,rd)*.40-age),futureU=Math.max(u,Math.min(s.u+.01,u+futureAge*.0118));
     const p=rankedProjection(aspect,futureU,candidate,s);
     if(p){const x=clamp(p.cx,-.85,.85),y=clamp(p.cy,-.9,.9),r=photo(aspect,futureU,candidate,s,rd,life(s,rd)*.40,x,y);
      if(r)utility+=r.points*.01;
     }
    }
    if(pickup&&Math.abs(candidate-pickup.lat)<.85)utility+=pickup.kind==='fuel'?(fuel<45?25:16):(film<5?16:7);
    if(rock&&Math.abs(candidate-rock.lat)<rock.r+.9)utility-=fuel<35?25:14;
    if(!pickup&&!targets.length&&!rock)utility-=Math.abs(candidate)*.3;
    if(utility>best){goal=candidate;best=utility;}
   }
   steer=lat-goal>.18?1:goal-lat>.18?-1:0;
  }
  if(steer!==last[0]||pace!==last[1]){events.push({kind:'control',tick,steer,pace});last=[steer,pace];}
  if(bankLatch&&steer!==-bankLatch)bankLatch=0;
  if(stun>0){stun--;stunTicks++;}
  else{
   const mp=pace===-1&&u<=.00001?0:pace,v=mp===-1?-.009:mp===1?.018:.0118,drain=rate===2?(mp===-1?.728:mp===1?1.064:.56):(mp===-1?.65:mp===1?.95:.50);
   const cu=clamp(u+v*.05,0,1.001),raw=lat-steer*.05*3.4+(recovery?dir*.05*4.5:0),cl=clamp(raw,-4.7,4.7);
   fuel=Math.max(0,fuel-drain*.05);const crossed=raw>4.7?1:raw< -4.7?-1:0;if(!crossed)bankLatch=0;
   let impact=false,ri=-1;const [x,z]=pos(cu,cl);
   if(crossed&&recovery===0&&bankLatch!==crossed){impact=true;bankLatch=crossed;bankImpacts++;}
   else{
    ri=rocks.findIndex((r,i)=>{if(hit[i]||Math.abs(cu-r.u)>=.035)return false;const [rx,rz]=pos(r.u,r.lat);return (x-rx)**2+(z-rz)**2<(r.r+.72)**2;});
    if(ri>=0){impact=true;hit[ri]=true;rockImpacts++;dir=cl>=rocks[ri].lat?1:-1;if(Math.abs(cl+dir*2.7)>4.7)dir=-dir;recovery=12;}
   }
   if(impact){fuel=Math.max(0,fuel-10);stun=14;if(ri<0){recovery=0;dir=0;}}
   else{
    u=cu;lat=cl;if(recovery>0){recovery--;recoveryTicks++;if(!recovery)dir=0;}
    PICKUPS.forEach((p,i)=>{if(taken[i]||rd>=2&&p.kind==='fuel'||Math.abs(u-p.u)>=.035)return;const [rx,rz]=pos(p.u,p.lat);if((x-rx)**2+(z-rz)**2>=1.25**2)return;taken[i]=true;if(p.kind==='fuel'){fuel=Math.min(100,fuel+(rd===0?12:6));fuelPickups++;}else{film+=5;filmPickups++;}});
   }
  }
  layout.forEach((s,i)=>{if(!born[i]&&u>=s.u-.028&&u<=s.u+.05)born[i]=tick;});
  if(shoot&&film>0&&fuel>0&&u<1){
   if(miss&&tick===1){events.push({kind:'photo',tick,id:null,q:0,x:0,y:0});film--;photos++;}
   else for(let i=0;i<layout.length;i++){
    const s=layout[i],age=(tick-born[i]+1)*.05,phase=age/life(s,rd);if(!born[i]||shot[i]||phase<.28||phase>.91)continue;
    const p=rankedProjection(aspect,u,lat,s);if(!p)continue;const x=clamp(p.cx,-.85,.85),y=clamp(p.cy,-.9,.9),v=photo(aspect,u,lat,s,rd,age,x,y);if(!v)continue;
    if(mode==='pilot'&&v.quality<.82&&phase<.65)continue;
    const ev={kind:'photo',tick,id:s.id,q:1000,x,y};events.push(ev);details.push({ev,rd,points:v.points});film--;photos++;captured++;shot[i]=true;score+=v.points;break;
   }
  }
  if(fuel<=0)return {events,details,seams,ticks:tick,result:{status:'completed',ticks:tick,score,captured,photos,reason:'fuel',round:rd+1,rockImpacts,bankImpacts,stunTicks,recoveryTicks,fuelPickups,filmPickups}};
  if(u>=1){seams.push(tick);rd++;u=0;lat=0;stun=0;recovery=0;dir=0;bankLatch=0;reset();}
 }
 throw Error('unbounded fixture');
}
const bundledV4=new URL('../models/jungle-cruise-skipper-v4/',import.meta.url);
const v4Source=process.env.VK_V4_SOURCE;
if(v4Source){
 const root=v4Source.replace(/\/?$/,'/');
 const client=await import(pathToFileURL(root+'cruise-physics.js').href);
 const route=await import(pathToFileURL(root+'route.js').href),projection=await import(pathToFileURL(root+'ranked-projection.js').href);
 assert(client.FUEL_RATES?.[2]?.driftDrain===.56,'exact integrated rate-version frontend required');assert.deepEqual(route.PATH_POINTS,PATH_POINTS);assert.deepEqual(route.SPAWNS,SPAWNS);
 function clientReplay(sample){
  let state={round:0,u:0,lat:0,fuel:90,film:10,fuelRateVersion:sample.rate},rocks,pickups,actors,steer=0,pace=0,score=0,captured=0,photos=0,cursor=0;
  let rockImpacts=0,bankImpacts=0,stunTicks=0,recoveryTicks=0,fuelPickups=0,filmPickups=0;
  function reset(){client.resetSailing(state);rocks=route.rockPattern(state.round,state.round).map(r=>({...r,...client.point(r.u,r.lat),hit:false}));pickups=route.PICKUPS.map(p=>({...p,...client.point(p.u,p.lat),taken:false}));actors=route.SPAWNS[state.round%2].map(s=>({spawn:s,age:0,phase:'idle',shot:false}));}
  reset();const E=sample.data.events;
  for(let tick=1;tick<=sample.data.ticks;tick++){
   let ev=E[cursor];if(ev?.tick===tick&&ev.kind==='control'){steer=ev.steer;pace=ev.pace;ev=E[++cursor];}
   const wasStun=state.stun,wasRecovering=state.recovery;
   const r=client.sailingTick(state,steer,pace,rocks,pickups);
   if(wasStun>0)stunTicks++;else if(wasRecovering>0&&!r.impact)recoveryTicks++;
   if(r.impact==='rock')rockImpacts++;else if(r.impact==='bank')bankImpacts++;
   for(const p of r.collected){if(p.kind==='fuel')fuelPickups++;else filmPickups++;}
   for(const a of actors){
    if(a.phase==='idle'&&state.u>=a.spawn.u-.028&&state.u<=a.spawn.u+.05){a.phase='live';a.age=0;}
    if(a.phase==='live'||a.phase==='shot'){a.age+=.05;if(a.age>=route.animalLife(a.spawn.species,state.round))a.phase='gone';}
   }
   if(ev?.tick===tick){assert.equal(ev.kind,'photo');assert(state.film>0&&state.fuel>0&&state.u<1);state.film--;photos++;
    if(ev.id!==null){const a=actors.find(a=>a.spawn.id===ev.id);assert(a&&a.phase==='live'&&!a.shot,'client actor available at '+sample.mode+' '+tick);
     const v=projection.rankedPhotoPoints({aspect:sample.aspect,u:state.u,lat:state.lat,spawn:a.spawn,round:state.round,age:a.age,x:ev.x,y:ev.y});assert(v,'client projection valid '+sample.mode+' '+tick);
     score+=Math.min(v.points,Math.max(1,Math.round(ANIMALS[a.spawn.species].value*ev.q/1000)));a.shot=true;a.phase='shot';captured++;
    }
    cursor++;
   }
   if(state.fuel<=0){assert.equal(cursor,E.length);return {status:'completed',ticks:tick,score,captured,photos,reason:'fuel',round:state.round+1,rockImpacts,bankImpacts,stunTicks,recoveryTicks,fuelPickups,filmPickups};}
   if(state.u>=1){state.round++;state.u=0;state.lat=0;reset();}
  }
  throw Error('client did not terminate at exact fixture tick');
 }
 for(const rate of [1,2])for(const aspect of [.46,1.78])for(const mode of ['pilot','bank','reverse','accelerate','drift']){const sample={rate,aspect,mode,data:trace(aspect,{rate,mode,shoot:mode!=='reverse'})};assert.deepEqual(clientReplay(sample),sample.data.result);console.log('PASS actual client paired physics/aging/photo replay parity',rate,mode,aspect,sample.data.ticks);}
}
if(process.env.QA_CLIENT_ONLY==='1'){assert(v4Source);process.exit(0);}
const require=createRequire(import.meta.url),url=new URL(process.env.PG_LOCAL_URL||'');assert(['127.0.0.1','localhost'].includes(url.hostname),'isolated loopback only');
const {Client}=require(process.env.PG_LOCAL_MODULE||'pg'),db=new Client({connectionString:url.href});await db.connect();
const base=new URL('../supabase/migrations/',import.meta.url),files=fs.readdirSync(base).filter(n=>n.endsWith('.sql')).sort(),boardMigration=files.find(n=>n.endsWith('_jungle_safari_v4_leaderboard.sql')),fuelMigration=files.find(n=>n.endsWith('_jungle_safari_v4_fuel_rate.sql'));
const ids=Array.from({length:70},(_,i)=>'c4ff1234-0000-4000-8000-'+String(i+1).padStart(12,'0'));
const q=async(s,args=[],c=db)=>(await c.query(s,args)).rows[0];
const as=async(i,c=db,role='authenticated',anonymous=false)=>{await c.query('reset role;set role '+role);await q("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false)",[ids[i],String(anonymous)],c);};
const reset=(c=db)=>c.query('reset role');
const rpc=async(fn,args=[],c=db)=>(await q('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') value',args,c)).value;
const profile=()=>rpc('vk_get_profile');
const start=(c=db)=>rpc('vk_jungle_safari_v4_current_start',[.46],c),oldStart=(c=db)=>rpc('vk_jungle_safari_v4_start',[.46],c);
const finish=(token,tr)=>rpc('vk_jungle_safari_v4_complete',[token,JSON.stringify(tr.events),tr.ticks]);
const age=async(token,t,i)=>{await reset();await db.query("update vk_private.jungle_safari_ranked_v4_runs set started_at=clock_timestamp()-$2::int*interval '50 milliseconds'-interval '2 seconds',expires_at=clock_timestamp()+interval '25 minutes' where token=$1",[token,t]);await as(i);};
const board=p=>rpc('vk_jungle_safari_v4_leaderboard',[p]);
const at=async(i,p,t)=>{await reset();return (await q('select vk_private.jungle_safari_v4_board($1,$2,$3) v',[ids[i],p,t])).v;};
const iso=t=>new Date(t).toISOString();
const day='2027-03-28T12:00:00Z';
// Explicit synthetic historical fixtures test sorting and window boundaries;
// real completion below tests server receipt ingestion, not fabricated payouts.
const seed=async(i,score,t,status='completed',ticks=100)=>{await reset();await db.query(`insert into vk_private.jungle_safari_ranked_v4_runs(user_id,started_at,expires_at,ended_at,aspect,status,score,coins_awarded,elapsed_ticks,captured,photos) values($1,$3::timestamptz-interval '5 minutes',$3::timestamptz+interval '20 minutes',case when $4='active' then null else $3::timestamptz end,.46,$4,$2,0,$5,1,1)`,[ids[i],score,t,status,ticks]);};
try{
 await db.query(`create role anon;create role authenticated;create role service_role;create schema auth;create schema realtime;
 create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz,is_anonymous boolean default false,deleted_at timestamptz);
 create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id) on delete cascade);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',coalesce(current_setting('request.jwt.claim.is_anonymous',true),'false')='true')$$;
 grant usage on schema auth to anon,authenticated;create table realtime.messages(id serial primary key,extension text,payload jsonb);
 create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
 grant usage on schema realtime to anon,authenticated;`);
 // Actual previously deployed order: Hidden Mickey before V4.
 const earlier=files.filter(n=>n<boardMigration),v4=earlier.find(n=>n.endsWith('_jungle_safari_ranked_v4.sql'));
 for(const f of earlier.filter(n=>n!==v4).concat(v4))await db.query(fs.readFileSync(new URL(f,base),'utf8'));
 await db.query('update vk_private.online_settings set treasure_hunt_enabled=true,jungle_v2_enabled=true,minigame_medal_economy_enabled=true,jungle_safari_ranked_v3_enabled=true,jungle_safari_ranked_v4_enabled=true');
 for(let i=0;i<ids.length;i++){await reset();await db.query('insert into auth.users(id,email,created_at,email_confirmed_at) values($1,$2,now(),now())',[ids[i],'private-'+i+'@example.invalid']);await as(i);if(i!==69)await rpc('vk_save_profile',[JSON.stringify({name:'Safari Guest '+i,starter:'park'}),[],null]);}
 await as(0);const original=await oldStart();assert.equal(original.status,'started');
 // Verified V4 rate1 score from actual browser, preserved after both migrations.
 await as(1);const oldDoneStart=await oldStart();
 // Historical verified record from independent exact replay fixture.
 const originalFixture=trace(.46,{mode:'pilot'});await age(oldDoneStart.token,originalFixture.ticks,1);const oldDone=await finish(oldDoneStart.token,originalFixture);assert.equal(oldDone.status,'completed');assert.equal(oldDone.score,originalFixture.result.score);
 await reset();const snapshot=()=>q(`select (select jsonb_agg(to_jsonb(r) order by token) from vk_private.jungle_safari_ranked_v4_runs r) v4,(select jsonb_agg(to_jsonb(p) order by user_id) from vk_private.profiles p) profiles,(select jsonb_agg(to_jsonb(b) order by user_id,source,earned_day) from vk_private.treasure_bonus_awards b) awards`);
 const before=await snapshot();await db.query(fs.readFileSync(new URL(boardMigration,base),'utf8'));assert.deepEqual(await snapshot(),before);
 await as(2);assert.equal((await board('daily')).status,'unavailable');assert.equal((await board('not-a-period')).status,'invalid');assert.equal((await board('not-a-period')).period,null);
 await reset();await db.query(fs.readFileSync(new URL(fuelMigration,base),'utf8'));const after=await snapshot();assert.deepEqual(after.profiles,before.profiles);assert.deepEqual(after.awards,before.awards);assert.deepEqual(after.v4.map(({rate_version,...r})=>r),before.v4);assert(after.v4.every(r=>r.rate_version===1));
 assert.deepEqual(await q('select jungle_safari_v4_leaderboard_enabled b,jungle_safari_v4_fuel_v2_enabled f from vk_private.online_settings'),{b:false,f:false});
 await as(1);const retry=await finish(oldDoneStart.token,{events:[],ticks:1});assert.equal(retry.status,'already_completed');assert.equal(retry.score,oldDone.score);assert.deepEqual(retry.profile,oldDone.profile);
 await as(2);const prerelease=await start();assert.equal(prerelease.status,'started');assert.equal(prerelease.fuelRateVersion,1);assert.equal((await oldStart()).token,prerelease.token);
 await reset();await db.query('update vk_private.online_settings set jungle_safari_v4_leaderboard_enabled=true');await as(1);let live=await board('daily');assert.equal(live.status,'ok');assert.equal(live.personalBest.score,oldDone.score);assert.equal(live.personalBest.rank,1);assert.equal(live.entries[0].isSelf,true);
 // Holding the shared setting row during a start serializes the gate switch.
 const c1=new Client({connectionString:url.href}),c2=new Client({connectionString:url.href});await c1.connect();await c2.connect();let racing;
 try{await c1.query('begin');await as(3,c1);racing=await start(c1);assert.equal(racing.fuelRateVersion,1);await reset();const activation=db.query('update vk_private.online_settings set jungle_safari_v4_fuel_v2_enabled=true where id');await new Promise(r=>setTimeout(r,150));assert.equal((await q("select count(*)::int n from pg_stat_activity where wait_event_type='Lock' and query like 'update vk_private.online_settings set jungle_safari_v4_fuel_v2_enabled=true%'",[],c2)).n,1);await c1.query('commit');await activation;}finally{await c1.query('rollback').catch(()=>{});await c1.end();await c2.end();}
 await as(0);assert.equal((await oldStart()).status,'busy');assert.equal((await start()).fuelRateVersion,1);await age(original.token,originalFixture.ticks,0);let drain=await finish(original.token,originalFixture);assert.equal(drain.status,'completed');assert.equal(drain.score,originalFixture.result.score);
 await as(2);assert.equal((await start()).token,prerelease.token);assert.equal((await start()).fuelRateVersion,1);await rpc('vk_jungle_safari_v4_abort',[prerelease.token]);await as(3);assert.equal((await oldStart()).status,'busy');await rpc('vk_jungle_safari_v4_abort',[racing.token]);
 await as(4);assert.equal((await oldStart()).status,'unavailable');const next=await start();assert.equal(next.status,'started');assert.equal(next.fuelRateVersion,2);assert.equal((await oldStart()).status,'busy');assert.equal((await start()).token,next.token);
 // Independent movement, collision, actor-age and exact terminal for both rates.
 await reset();for(const aspect of [.46,1.78])for(const mode of ['pilot','bank','reverse','accelerate','drift']){
  const a=trace(aspect,{mode,rate:1,shoot:mode!=='reverse'}),b=trace(aspect,{mode,rate:2,shoot:mode!=='reverse'});
  for(const [name,tr] of [['jungle_safari_v4_replay',a],['jungle_safari_v4_replay_fuel_v2',b]])assert.deepEqual((await q('select vk_private.'+name+'($1,$2,$3) v',[aspect,JSON.stringify(tr.events),tr.ticks])).v,tr.result);
  console.log('PASS paired fuel replay',aspect,mode,a.ticks,b.ticks,a.result.score,b.result.score);
 }
 const newTrace=trace(.46,{rate:2,mode:'pilot'});await age(next.token,Math.max(newTrace.ticks,originalFixture.ticks),4);const wallet=await profile();assert.equal((await finish(next.token,originalFixture)).status,'invalid');const done=await finish(next.token,newTrace);assert.equal(done.status,'completed');assert.equal(done.score,newTrace.result.score);assert.equal(done.profile.coins,wallet.coins+done.coinsAwarded);assert.equal(done.keyAwarded,true);const dup=await finish(next.token,newTrace);assert.equal(dup.status,'already_completed');assert.deepEqual(dup.profile,done.profile);assert.equal((await board('all-time')).personalBest.score,done.score);
 await as(5);const rollback=await start();assert.equal(rollback.fuelRateVersion,2);await reset();await db.query('update vk_private.online_settings set jungle_safari_v4_fuel_v2_enabled=false');await as(5);assert.equal((await oldStart()).status,'busy');assert.equal((await start()).fuelRateVersion,2);await age(rollback.token,newTrace.ticks,5);assert.equal((await finish(rollback.token,newTrace)).score,newTrace.result.score);await as(6);const fresh=await oldStart();assert.equal(fresh.status,'started');assert.equal((await start()).fuelRateVersion,1);await rpc('vk_jungle_safari_v4_abort',[fresh.token]);
 console.log('PASS fuel rate default OFF, active/historical rate1 drain, activation serialization, old cache cannot get rate2, exact rate2 settle/duplicate, rollback active rate2 and fresh legacy rate1');
 // DST spring transition day and weekly window boundaries, future exclusions.
 for(let i=7;i<65;i++) await seed(i,10000-i,'2027-03-28T01:00:00Z');
 await seed(7,11000,'2027-03-28T00:00:00Z');await seed(7,11000,'2027-03-28T00:30:00Z');await seed(8,11000,'2027-03-28T00:00:00Z');await seed(9,12000,'2027-03-27T23:59:59Z');await seed(10,15000,'2027-03-21T23:59:59Z');await seed(11,13000,'2027-03-22T00:00:00Z');
 await seed(12,30000,'2027-03-28T12:01:00Z');await seed(13,30000,'2027-03-28T10:00:00Z','aborted');await seed(14,30000,'2027-03-28T10:00:00Z','active');await seed(15,30000,'2027-03-28T10:00:00Z','expired');await seed(16,30000,'2027-03-28T10:00:00Z','completed',null);
 await seed(65,30000,'2027-03-28T10:00:00Z');await seed(66,30000,'2027-03-28T10:00:00Z');await seed(67,30000,'2027-03-28T10:00:00Z');await seed(68,30000,'2027-03-28T10:00:00Z');
 await reset();await db.query('update vk_private.profiles set suspended_at=now() where user_id=$1',[ids[65]]);await db.query('update auth.users set is_anonymous=true where id=$1',[ids[66]]);await db.query('update auth.users set deleted_at=now() where id=$1',[ids[67]]);await db.query('delete from auth.users where id=$1',[ids[68]]);
 await db.query('insert into vk_private.social_players(user_id) values($1),($2),($3)',[ids[64],ids[17],ids[18]]);await db.query('insert into vk_private.social_blocks(blocker,blocked) values($1,$2),($3,$1)',[ids[64],ids[17],ids[18]]);
 let daily=await at(64,'daily',day);assert.equal(daily.entries.length,50);assert(daily.personalBest.rank>50);assert.equal(daily.personalBest.isSelf,true);assert.equal(daily.personalBest.score,9936);assert.equal(daily.entries[0].nickname,'Safari Guest 7');assert.equal(daily.entries[1].nickname,'Safari Guest 8');assert.equal(iso(daily.entries[0].achievedAt),'2027-03-28T00:00:00.000Z');assert.equal(iso(daily.windowStart),'2027-03-28T00:00:00.000Z');assert.equal(iso(daily.windowEnd),'2027-03-28T23:00:00.000Z');assert(daily.entries.every(e=>!['Safari Guest 17','Safari Guest 18','Safari Guest 65','Safari Guest 66','Safari Guest 67','Safari Guest 68'].includes(e.nickname)&&e.score<30000));
 assert.deepEqual(Object.keys(daily.entries[0]).sort(),['rank','nickname','score','achievedAt','medal','isSelf'].sort());assert(!JSON.stringify(daily).includes(ids[7]));assert(!JSON.stringify(daily).includes('@example.invalid'));
 let week=await at(64,'weekly',day);assert.equal(iso(week.windowStart),'2027-03-22T00:00:00.000Z');assert.equal(iso(week.windowEnd),'2027-03-28T23:00:00.000Z');assert.equal(week.entries[0].score,13000);
 let all=await at(64,'all-time',day);assert.equal(all.windowStart,null);assert.equal(all.windowEnd,null);assert.equal(all.entries[0].score,Math.max(15000,originalFixture.result.score,newTrace.result.score));
 let autumn=await at(64,'daily','2027-10-31T12:00:00Z');assert.equal(iso(autumn.windowStart),'2027-10-30T23:00:00.000Z');assert.equal(iso(autumn.windowEnd),'2027-11-01T00:00:00.000Z');assert.equal(autumn.personalBest,null);assert.deepEqual(autumn.entries,[]);
 let monday=await at(64,'weekly','2027-03-28T23:00:00Z');assert.equal(iso(monday.windowStart),'2027-03-28T23:00:00.000Z');assert.equal(iso(monday.windowEnd),'2027-04-04T23:00:00.000Z');
 for(const i of [66,67,69]){await as(i);assert.equal((await board('daily')).status,'unavailable');}
 await as(65);await assert.rejects(board('daily'),/suspended/i);await as(68);await assert.rejects(board('daily'),/deleted/i);
 await as(7,db,'authenticated',true);await assert.rejects(board('daily'),/registered account/i);await as(7,db,'anon');await assert.rejects(board('daily'),/permission denied/i);await as(7);await assert.rejects(db.query('select * from vk_private.jungle_safari_ranked_v4_runs'),/permission denied/i);await assert.rejects(db.query("select vk_private.jungle_safari_v4_board($1,'daily',now())",[ids[7]]),/permission denied/i);
 await reset();await db.query('update vk_private.online_settings set jungle_safari_ranked_v4_enabled=false');await as(7);assert.equal((await board('daily')).status,'unavailable');await reset();await db.query('update vk_private.online_settings set jungle_safari_ranked_v4_enabled=true,jungle_safari_v4_leaderboard_enabled=false');await as(7);assert.equal((await board('daily')).status,'unavailable');
 console.log('PASS leaderboard gate/auth/privacy, deleted/suspended/anonymous/block exclusion, 50 bounded entries + own rank outside list, one best and stable ties, London spring/autumn DST and Monday rollover, no history writes');
 console.log('ALL V4 LEADERBOARD AND VERSIONED FUEL NATIVE TESTS PASSED');
}finally{await db.end();}
