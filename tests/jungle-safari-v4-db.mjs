// Native PostgreSQL continuous Safari regression. Loopback synthetic accounts
// only. This independent JS fixture follows the documented fixed-step V4
// contract, not browser score or a client-provided position.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {PATH_POINTS,ANIMALS,SPAWNS,ROCK_PATTERNS,PICKUPS,pathFrame} from '../models/jungle-cruise-skipper/route.js';
import {rankedProjection,rankedPhotoPoints} from '../models/jungle-cruise-skipper/ranked-projection.js';
import {pilot} from './jungle-cruise-v2-fixtures.mjs';
const pos=(u,lat)=>{const f=pathFrame(u);return [f.x+f.nx*lat,f.z+f.nz*lat];};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const life=(s,rd)=>ANIMALS[s.species].life*(rd===0?1:rd===1?.8:.62);
const photo=(aspect,u,lat,spawn,rd,age,x,y)=>rankedPhotoPoints({aspect,u,lat,spawn,round:0,age:age/(rd===0?1:rd===1?.8:.62),x,y});
function trace(aspect,{mode='pilot',shoot=true,miss=false}={}){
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
   const mp=pace===-1&&u<=.00001?0:pace,v=mp===-1?-.009:mp===1?.018:.0118,drain=mp===-1?.65:mp===1?.95:.50;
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
const samples=[
 {aspect:.46,mode:'pilot',data:trace(.46,{mode:'pilot',miss:true})},
 {aspect:1.78,mode:'pilot',data:trace(1.78,{mode:'pilot'})},
 {aspect:1.6,mode:'bank',data:trace(1.6,{mode:'bank'})},
 {aspect:1.6,mode:'reverse',data:trace(1.6,{mode:'reverse',shoot:false})},
 {aspect:1.6,mode:'accelerate',data:trace(1.6,{mode:'accelerate'})},
 {aspect:1.6,mode:'drift',data:trace(1.6,{mode:'drift'})}
];
for(const s of samples)console.log('JS fixture',s.mode,s.aspect,s.data.result,'events',s.data.events.length);
assert(samples.every(s=>s.data.events.length<=5000));
assert(samples[3].data.result.round===1&&samples[3].data.result.score===0);
assert(samples[2].data.result.bankImpacts>=2&&samples[2].data.result.stunTicks>=14);
if(process.env.QA_PILOT_ONLY==='1')process.exit(0);
// Optional exact frontend physics/photography parity. This imports the
// independent client candidate on the local filesystem, not a hosted build.
const bundledV4=new URL('../models/jungle-cruise-skipper-v4/',import.meta.url);
const v4Source=process.env.VK_V4_SOURCE||(fs.existsSync(new URL('cruise-physics.js',bundledV4))?fileURLToPath(bundledV4):null);
if(v4Source){
 const root=v4Source.replace(/\/?$/,'/');
 const client=await import(pathToFileURL(root+'cruise-physics.js').href);
 const route=await import(pathToFileURL(root+'route.js').href),projection=await import(pathToFileURL(root+'ranked-projection.js').href);
 assert.deepEqual(route.PATH_POINTS,PATH_POINTS);assert.deepEqual(route.SPAWNS,SPAWNS);
 function clientReplay(sample){
  let state={round:0,u:0,lat:0,fuel:90,film:10},rocks,pickups,actors,steer=0,pace=0,score=0,captured=0,photos=0,cursor=0;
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
 for(const sample of samples){assert.deepEqual(clientReplay(sample),sample.data.result);console.log('PASS actual client physics/aging/photo replay parity',sample.mode,sample.aspect);}
}
const require=createRequire(import.meta.url),url=new URL(process.env.PG_LOCAL_URL||'');assert(['127.0.0.1','localhost'].includes(url.hostname),'isolated loopback only');
const {Client}=require(process.env.PG_LOCAL_MODULE||'pg'),db=new Client({connectionString:url.href});await db.connect();
const base=new URL('../supabase/migrations/',import.meta.url),migration=fs.readdirSync(base).find(n=>n.endsWith('_jungle_safari_ranked_v4.sql'));assert(migration);
const ids=Array.from({length:12},(_,i)=>'c4fe1234-0000-4000-8000-'+String(i+1).padStart(12,'0'));
const q=async(s,args=[],c=db)=>(await c.query(s,args)).rows[0];
const as=async(i,c=db,role='authenticated',anonymous=false)=>{await c.query('reset role;set role '+role);await q("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false)",[ids[i],String(anonymous)],c);};
const reset=(c=db)=>c.query('reset role');
const rpc=async(fn,args=[],c=db)=>(await q('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') value',args,c)).value;
const profile=(c=db)=>rpc('vk_get_profile',[],c);
const start=(aspect=1.6,c=db)=>rpc('vk_jungle_safari_v4_start',[aspect],c);
const complete=(token,data,c=db)=>rpc('vk_jungle_safari_v4_complete',[token,JSON.stringify(data.events),data.ticks],c);
const age=async(token,t,i,version=4)=>{assert([3,4].includes(version));await reset();await db.query("update vk_private.jungle_safari_ranked_v"+version+"_runs set started_at=clock_timestamp()-$2::int*interval '50 milliseconds'-interval '2 seconds',expires_at=clock_timestamp()+interval '25 minutes' where token=$1",[token,t]);await as(i);};
const tier=s=>s>=16000?'gold':s>=9500?'silver':s>=4500?'bronze':'complete';
const award=s=>({gold:100,silver:75,bronze:50,complete:0})[tier(s)];
function partial(sample,t){let points=0,photos=[];for(const d of sample.details){if(tier(points)===t&&points>0)break;points+=d.points;photos.push(d.ev.tick);}
 assert(tier(points)===t&&points>0,'fixture '+t+' '+points);
 return {events:sample.events.filter(e=>e.kind==='control'||e.kind==='photo'&&e.id===null||photos.includes(e.tick)),ticks:sample.ticks,score:points};
}
try{
 await db.query(`create role anon;create role authenticated;create role service_role;create schema auth;create schema realtime;
 create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz);
 create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id) on delete cascade);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',coalesce(current_setting('request.jwt.claim.is_anonymous',true),'false')='true')$$;
 grant usage on schema auth to anon,authenticated;create table realtime.messages(id serial primary key,extension text,payload jsonb);
 create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
 grant usage on schema realtime to anon,authenticated;`);
 for(const f of fs.readdirSync(base).filter(n=>n.endsWith('.sql')&&n<migration).sort())await db.query(fs.readFileSync(new URL(f,base),'utf8'));
 await db.query('update vk_private.online_settings set treasure_hunt_enabled=true,jungle_v2_enabled=true,minigame_medal_economy_enabled=true,jungle_safari_ranked_v3_enabled=true');
 for(let i=0;i<ids.length;i++){await reset();await db.query('insert into auth.users(id,email,created_at,email_confirmed_at) values($1,$2,now(),now())',[ids[i],'v4-local-'+i+'@example.invalid']);await as(i);if(i!==11)await rpc('vk_save_profile',[JSON.stringify({name:'V4 QA '+i,starter:'park'}),[],null]);}
 // Old V3 active and old V2 active before migration; an actual prior V3
 // browser trace can optionally create a historical positive receipt.
 await as(0);const old3=await rpc('vk_jungle_safari_v3_start',[1.6]);assert.equal(old3.status,'started');
 await as(1);const old2=await rpc('vk_jungle_v2_medal_start');assert.equal(old2.status,'started');
 let prior3;
 if(process.env.VK_V3_TRACE){const tr=JSON.parse(fs.readFileSync(process.env.VK_V3_TRACE,'utf8')).receipt;
  await as(2);const s=await rpc('vk_jungle_safari_v3_start',[390/844]);await age(s.token,tr.ticks,2,3);
  const done=await rpc('vk_jungle_safari_v3_complete',[s.token,JSON.stringify(tr.events),tr.ticks]);assert.equal(done.status,'completed');assert.equal(done.score,tr.data.score);assert.equal(done.coinsAwarded,100);prior3={s,done};
 }
 await reset();const snapshot=()=>q(`select
 (select jsonb_agg(to_jsonb(p) order by user_id) from vk_private.profiles p) profiles,
 (select jsonb_agg(to_jsonb(j) order by token) from vk_private.jungle_safari_ranked_v3_runs j) v3,
 (select jsonb_agg(to_jsonb(j) order by token) from vk_private.jungle_v2_runs j) v2,
 (select jsonb_agg(to_jsonb(j) order by user_id,source,earned_day) from vk_private.treasure_bonus_awards j) awards`);
 const before=await snapshot();await db.query(fs.readFileSync(new URL(migration,base),'utf8'));assert.deepEqual(await snapshot(),before);
 assert.equal((await q('select jungle_safari_ranked_v4_enabled v from vk_private.online_settings')).v,false);
 await as(3);assert.equal(await rpc('vk_jungle_safari_v4_available'),false);assert.equal((await start()).status,'unavailable');const pre=await rpc('vk_jungle_safari_v3_start',[1.6]);assert.equal(pre.status,'started');
 await reset();
 const manifest=(await q('select vk_private.jungle_safari_v3_manifest() m')).m;assert.deepEqual(manifest.path,PATH_POINTS);assert.deepEqual(manifest.spawns,SPAWNS);assert.deepEqual(manifest.rocks,[ROCK_PATTERNS[0],ROCK_PATTERNS[2]]);assert.deepEqual(manifest.pickups,PICKUPS);
 for(const sample of samples){
  const {aspect,data,mode}=sample;const actual=(await q('select vk_private.jungle_safari_v4_replay($1,$2,$3) v',[aspect,JSON.stringify(data.events),data.ticks])).v;
  assert.deepEqual(actual,data.result);console.log('PASS native replay parity',mode,aspect,actual.ticks,actual.score,'circuits',actual.round,'rock',actual.rockImpacts,'bank',actual.bankImpacts);
 }
 assert(samples[0].data.seams.length>=2);assert(samples[0].data.details.some(d=>d.rd>=2));
 const repeated=samples[0].data.details.find(d=>samples[0].data.details.some(e=>e.ev.id===d.ev.id&&e.rd!==d.rd));assert(repeated,'same layout ID legitimately repeats in later circuit');
 assert(samples[0].data.result.fuelPickups<=10&&samples[0].data.result.round>=3);
 console.log('PASS continuous multi-circuit alternating same ID, shrinking life, limited two-circuit fuel, finite collision/recovery, exact terminal');
 // Gate toggle while V3 starts transaction holds same row share lock.
 const cs=await Promise.all(Array.from({length:2},async()=>{const c=new Client({connectionString:url.href});await c.connect();return c;}));
 let race;
 try{await cs[0].query('begin');await as(4,cs[0]);race=await rpc('vk_jungle_safari_v3_start',[1.6],cs[0]);assert.equal(race.status,'started');
  const enable=db.query('update vk_private.online_settings set jungle_safari_ranked_v4_enabled=true where id');await new Promise(r=>setTimeout(r,150));
  const waiting=(await q("select count(*)::int n from pg_stat_activity where wait_event_type='Lock' and query like 'update vk_private.online_settings set jungle_safari_ranked_v4_enabled=true%'",[],cs[1])).n;assert.equal(waiting,1);
  await cs[0].query('commit');await enable;
 }finally{await cs[0].query('rollback').catch(()=>{});await Promise.all(cs.map(c=>c.end()));}
 await as(5);assert.equal(await rpc('vk_jungle_safari_v4_available'),true);assert.equal((await rpc('vk_jungle_safari_v3_start',[1.6])).status,'unavailable');assert.equal((await rpc('vk_jungle_v2_medal_start')).status,'disabled');assert.equal((await rpc('vk_jungle_start')).status,'upgrade_required');
 await as(0);assert.equal((await rpc('vk_jungle_safari_v3_start',[1.6])).token,old3.token);assert.equal((await start()).status,'busy');
 // Actual unshot V3 drift terminal from archived exact V3 rules, no coin.
 await age(old3.token,1530,0,3);const drain3=await rpc('vk_jungle_safari_v3_complete',[old3.token,'[]',1530]);assert.equal(drain3.status,'completed');assert.equal(drain3.coinsAwarded,0);
 await as(3);assert.equal((await rpc('vk_jungle_safari_v3_start',[1.6])).token,pre.token);await rpc('vk_jungle_safari_v3_abort',[pre.token]);
 await as(4);assert.equal((await rpc('vk_jungle_safari_v3_start',[1.6])).token,race.token);await rpc('vk_jungle_safari_v3_abort',[race.token]);
 await as(1);assert.equal((await rpc('vk_jungle_v2_medal_start')).token,old2.token);assert.equal((await start()).status,'busy');
 let v2p;for(let seed=1;seed<30;seed++){const p=pilot(seed);if(p.s.status==='completed'&&p.s.score>=26000){v2p={seed,...p};break;}}assert(v2p);
 await reset();await db.query("update vk_private.jungle_v2_runs set seed=$1,started_at=clock_timestamp()-$2::int*interval '1 millisecond' where token=$3",[v2p.seed,v2p.t+1000,old2.token]);await as(1);
 const drain2=await rpc('vk_jungle_v2_complete',[old2.token,JSON.stringify(v2p.events),v2p.t]);assert.equal(drain2.status,'completed');assert.equal(drain2.coinsAwarded,100);assert.equal(drain2.keyAwarded,true);
 if(prior3){await as(2);const oldRetry=await rpc('vk_jungle_safari_v3_complete',[prior3.s.token,'[]',1]);assert.equal(oldRetry.status,'already_completed');assert.deepEqual(oldRetry.profile,prior3.done.profile);assert.equal(oldRetry.coinsAwarded,prior3.done.coinsAwarded);}
 console.log('PASS default OFF, actual locking activation, V2/V3 cached active drains, history/legacy preservation');
 // Four real score tiers: preserve all controls and terminal, remove only
 // shutter events to exercise lesser score brackets.
 const full=samples[1].data,aspect=samples[1].aspect;
 const tiers=[partial(full,'complete'),partial(full,'bronze'),partial(full,'silver'),{...full,score:full.result.score}];
 const awardUsers=[5,6,7,8];for(const [k,tr] of tiers.entries()){
  const i=awardUsers[k];await as(i);const p=await profile(),s=await start(aspect);assert.equal(s.status,'started');assert.equal(s.protocol,4);assert.equal((await start(aspect)).token,s.token);
  assert.equal((await complete(s.token,tr)).status,'too_early');await age(s.token,tr.ticks,i);const a=await complete(s.token,tr);assert.equal(a.status,'completed');assert.equal(a.score,tr.score);assert.equal(a.coinsAwarded,award(tr.score));assert.equal(a.profile.coins,p.coins+a.coinsAwarded);
  assert(a.keyAwarded&&a.firstPinAwarded);assert.equal((await complete(s.token,{events:[],ticks:1})).status,'already_completed');assert.deepEqual((await profile()),a.profile);
  console.log('PASS V4 real tier',tier(a.score),a.score,a.coinsAwarded);
 }
 // Exact malformed/partial/repeated/wrong-window tamper tests and private
 // identity. No score or position claim accepted. q only reduces points.
 await as(9);const s=await start(aspect);await age(s.token,full.ticks,9);
 const hit=full.events.find(e=>e.kind==='photo'&&e.id),seam=full.seams[0];
 const invalid=[
  {...full,ticks:full.ticks-1},{...full,ticks:full.ticks+1},
  {...full,events:[{kind:'photo',tick:1,id:'r1-hippo',q:1000,x:0,y:0}]},
  {...full,events:[{kind:'control',tick:1,steer:2,pace:0}]},
  {...full,events:full.events.flatMap(e=>e===hit?[e,e]:[e])},
  {...full,events:full.events.map(e=>e===hit?{...e,q:1001}:e)},
  {...full,events:full.events.map(e=>e===hit?{...e,points:99}:e)},
  {...full,events:full.events.map(e=>e===hit?{...e,x:e.x>0?-1:1,y:e.y>0?-1:1}:e)},
  {...full,events:[...full.events,{kind:'photo',tick:seam,id:null,q:0,x:0,y:0}].sort((a,b)=>a.tick-b.tick)}
 ];
 for(const bad of invalid)assert.equal((await complete(s.token,bad)).status,'invalid');
 await as(10);assert.equal((await complete(s.token,full)).status,'invalid');await as(9);
 const beforeP=await profile(),cc=await Promise.all(Array.from({length:3},async()=>{const c=new Client({connectionString:url.href});await c.connect();return c;}));
 try{await reset();await db.query('begin');await q('select user_id from vk_private.profiles where user_id=$1 for update',[ids[9]]);await Promise.all(cc.map(c=>as(9,c)));const tasks=cc.map(c=>complete(s.token,full,c));await new Promise(r=>setTimeout(r,150));
  assert.equal((await q("select count(*)::int n from pg_stat_activity where wait_event_type='Lock' and query like 'select public.vk_jungle_safari_v4_complete%'")).n,3);await db.query('commit');const rs=await Promise.all(tasks);assert.deepEqual(rs.map(r=>r.status).sort(),['already_completed','already_completed','completed']);
  assert(rs.every(r=>r.profile.coins===beforeP.coins+100&&r.coinsAwarded===100&&r.keyAwarded));
 }finally{await reset();await db.query('rollback').catch(()=>{});await Promise.all(cc.map(c=>c.end()));}
 console.log('PASS invalid replay/timing/seam/foreign/q tampering and native concurrent single award');
 // Shared daily Safari key & pin after a legitimate earlier V2 completion.
 await reset();await db.query("update vk_private.jungle_v2_runs set started_at=started_at-interval '12 minutes',ended_at=clock_timestamp()-interval '8 minutes' where token=$1",[old2.token]);await as(1);
 const shared=await start(aspect);assert.equal(shared.status,'started');await age(shared.token,full.ticks,1);const sv=await complete(shared.token,full);assert.equal(sv.status,'completed');assert.equal(sv.coinsAwarded,100);assert.equal(sv.keyAwarded,false);assert.equal(sv.firstPinAwarded,false);
 // Rollback V4 gate: issued V4 active still drains, new V3/V2 starts
 // refuse while V4 active and observe cross-version cooldown on completion.
 await as(10);const zer=samples[3].data,z=await start(1.6);assert.equal(z.status,'started');
 await reset();await db.query('update vk_private.online_settings set jungle_safari_ranked_v4_enabled=false');await as(10);
 assert.equal((await start()).status,'unavailable');assert.equal((await rpc('vk_jungle_safari_v3_start',[1.6])).status,'busy');assert.equal((await rpc('vk_jungle_v2_medal_start')).status,'legacy_active');
 const wallet=await profile();await age(z.token,zer.ticks,10);const zero=await complete(z.token,zer);assert.equal(zero.status,'completed');assert.equal(zero.score,0);assert.equal(zero.coinsAwarded,0);assert.equal(zero.keyAwarded,false);assert.deepEqual(zero.profile,wallet);
 assert.equal((await rpc('vk_jungle_safari_v3_start',[1.6])).status,'cooldown');assert.equal((await rpc('vk_jungle_v2_medal_start')).status,'cooldown');
 await reset();await db.query('update vk_private.online_settings set jungle_safari_ranked_v4_enabled=true');await as(10);assert.equal((await start()).status,'cooldown');
 // Direct ACL checks; non-registered or suspended cannot mint tokens.
 await as(5,db,'anon');await assert.rejects(rpc('vk_jungle_safari_v4_available'),/permission denied/i);await assert.rejects(start(),/permission denied/i);
 await as(5,db,'authenticated',true);await assert.rejects(start(),/registered account/i);
 await as(11);await assert.rejects(start(),/create your park character/i);
 await reset();await db.query('update vk_private.profiles set suspended_at=now() where user_id=$1',[ids[5]]);await as(5);await assert.rejects(start(),/suspended/i);
 await as(6);await assert.rejects(db.query('select * from vk_private.jungle_safari_ranked_v4_runs'),/permission denied/i);await reset();assert.equal((await q("select relrowsecurity v from pg_class where oid='vk_private.jungle_safari_ranked_v4_runs'::regclass")).v,true);
 console.log('PASS shared daily key/first pin, reciprocal active/cooldown, zero reward, rollback drain, RLS/ACL');
 console.log('ALL CONTINUOUS SAFARI V4 NATIVE TESTS PASSED');
}finally{await db.end();}
