import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {PATH_POINTS,ANIMALS,SPAWNS,ROCK_PATTERNS,PICKUPS,pathFrame,animalLife} from '../models/jungle-cruise-skipper/route.js';
import {rankedProjection,rankedPhotoPoints} from '../models/jungle-cruise-skipper/ranked-projection.js';
import {pilot} from './jungle-cruise-v2-fixtures.mjs';
const require=createRequire(import.meta.url),url=new URL(process.env.PG_LOCAL_URL||'');assert(['127.0.0.1','localhost'].includes(url.hostname),'isolated loopback only');
const {Client}=require(process.env.PG_LOCAL_MODULE||'pg'),db=new Client({connectionString:url.href});await db.connect();
const own=new URL('../supabase/migrations/',import.meta.url),base=process.env.VK_SQL_BASE_DIR?pathToFileURL(process.env.VK_SQL_BASE_DIR.replace(/\/?$/,'/')):own;
const migration=fs.readdirSync(own).find(n=>n.endsWith('_jungle_safari_ranked_v3.sql'));assert(migration);
const ids=Array.from({length:7},(_,i)=>'babe1234-0000-4000-8000-'+String(i+1).padStart(12,'0'));
const q=async(s,args=[],c=db)=>(await c.query(s,args)).rows[0];
const as=async(i,c=db,role='authenticated',anonymous=false)=>{await c.query('reset role;set role '+role);await q("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false)",[ids[i],String(anonymous)],c);};
const reset=(c=db)=>c.query('reset role');
const rpc=async(fn,args=[],c=db)=>(await q('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') value',args,c)).value;
const start=(aspect=1.6,c=db)=>rpc('vk_jungle_safari_v3_start',[aspect],c);
const complete=(token,t,c=db)=>rpc('vk_jungle_safari_v3_complete',[token,JSON.stringify(t.events),t.ticks],c);
const stat=()=>rpc('vk_jungle_safari_v3_available');
const age=async(token,t,i)=>{await reset();await db.query("update vk_private.jungle_safari_ranked_v3_runs set started_at=clock_timestamp()-$2::int*interval '50 milliseconds'-interval '2 seconds',expires_at=clock_timestamp()+interval '25 minutes' where token=$1",[token,t]);await as(i);};
const rest=async(i)=>{await reset();await db.query("update vk_private.jungle_safari_ranked_v3_runs set started_at=started_at-interval '12 sec',ended_at=ended_at-interval '12 sec',expires_at=expires_at-interval '12 sec' where user_id=$1 and status<>'active'",[ids[i]]);await as(i);};
const pos=(u,lat)=>{const f=pathFrame(u);return [f.x+f.nx*lat,f.z+f.nz*lat];};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Separate JS simulation using actual route definitions, fixed tick and
// canonical projection mirror: comparable to actual client trace, not SQL.
function trace(aspect,{shoot=true,steering=false,accelerate=false,reverse=false,miss=false,aggressive=false}={}){
 let rd=0,u=0,lat=0,fuel=90,film=10,score=0,shots=0,captured=0,events=[],last=[0,0],born=[],shot=[],hit=[],taken=[];
 const resetRound=()=>{born=SPAWNS[rd].map(()=>0);shot=SPAWNS[rd].map(()=>false);hit=ROCK_PATTERNS[rd*2].map(()=>-1);taken=PICKUPS.map(()=>false);};
 resetRound();
 for(let tick=1;tick<=14400;tick++){
  // Aim for fuel/film, else keep side away from next rock.
  let steer=0,pace=accelerate?1:0;if(reverse&&tick<120)pace=-1;
  if(steering){const pick=PICKUPS.find((p,i)=>!taken[i]&&p.u>=u-.009&&p.u-u<.05);
   const rock=ROCK_PATTERNS[rd*2].find(r=>r.u>=u-.008&&r.u-u<.045);
   let goal=pick?pick.lat:rock?(rock.lat>0?-2.8:2.8):0;
   if(aggressive){
    const targets=SPAWNS[rd].map((s,i)=>({s,i,age:born[i]?(tick-born[i]+1)*.05:0})).filter(({s,i,age})=>!shot[i]&&(!born[i]&&s.u-u<.055&&s.u-u>=-.01||born[i]&&age<animalLife(s.species,rd)*.88));
    let best=-1,bestGoal=goal;
    for(let candidate=-4.6;candidate<=4.6;candidate+=.4){
     let utility=-Math.abs(candidate-lat)*.05;
     for(const {s,i,age} of targets){
      const futureAge=Math.max(.3,animalLife(s.species,rd)*.36-age),futureU=u+futureAge*(rd===0?.0165:.023);
      const p=rankedProjection(aspect,Math.max(u,Math.min(s.u+.01,futureU)),candidate,s);
      if(p){const aim={x:clamp(p.cx,-.615,.615),y:clamp(p.cy,-.889,.889)};const result=rankedPhotoPoints({aspect,u:Math.max(u,Math.min(s.u+.01,futureU)),lat:candidate,spawn:s,round:rd,age:animalLife(s.species,rd)*.36,...aim});if(result)utility+=result.points*.01;}
     }
     if(pick&&Math.abs(candidate-pick.lat)<1.1)utility+=fuel<30?15:film<5?14:4;
     if(rock&&Math.abs(candidate-rock.lat)<rock.r+.85)utility-=fuel<25?18:5;
     if(utility>best){best=utility;bestGoal=candidate;}
    }
    goal=bestGoal;
   }
   steer=lat-goal>.1?1:goal-lat>.1?-1:0;
  }
  if(steer!==last[0]||pace!==last[1]){events.push({kind:'control',tick,steer,pace});last=[steer,pace];}
  lat=clamp(lat-steer*.05*3.4,-4.7,4.7);
  u=clamp(u+(pace===-1?-.012:pace===1?.034:rd===0?.0165:.023)*.05,0,1.001);
  fuel=Math.max(0,fuel-(pace===-1?.48:pace===1?1.22:.34)*.05);
  const [x,z]=pos(u,lat);
  SPAWNS[rd].forEach((s,i)=>{if(!born[i]&&u>=s.u-.028&&u<=s.u+.05)born[i]=tick;});
  ROCK_PATTERNS[rd*2].forEach((r,i)=>{const [rx,rz]=pos(r.u,r.lat);if(Math.hypot(x-rx,z-rz)<r.r+.72&&tick>hit[i]){hit[i]=tick+18;fuel=Math.max(0,fuel-8);}});
  PICKUPS.forEach((p,i)=>{const [px,pz]=pos(p.u,p.lat);if(!taken[i]&&Math.hypot(x-px,z-pz)<1.25){taken[i]=true;if(p.kind==='fuel')fuel=Math.min(100,fuel+22);else film+=5;}});
  if(shoot&&film>0&&fuel>0&&u<1&&tick<14400){
   if(miss&&tick===1){events.push({kind:'photo',tick,id:null,q:0,x:0,y:0});film--;shots++;}
   else for(let i=0;i<SPAWNS[rd].length;i++){const s=SPAWNS[rd][i],age=(tick-born[i]+1)*.05,phase=age/animalLife(s.species,rd);
    if(!born[i]||shot[i]||phase<.28||phase>.90)continue;
    const p=rankedProjection(aspect,u,lat,s);if(!p)continue;
    const aim=aggressive?{x:clamp(p.cx,-.615,.615),y:clamp(p.cy,-.889,.889)}:{x:p.cx,y:p.cy},result=rankedPhotoPoints({aspect,u,lat,spawn:s,round:rd,age,...aim});if(!result||aggressive&&result.quality<.90&&phase<.70)continue;
    events.push({kind:'photo',tick,id:s.id,q:1000,...aim});film--;shots++;captured++;shot[i]=true;score+=result.points;break;
   }
  }
  let reason;if(fuel<=0)reason='fuel';else if(u>=1){if(rd===1)reason='finish';else{rd=1;u=0;lat=0;resetRound();}}
  if(!reason&&tick===14400)reason='timeout';
  if(reason)return {events,ticks:tick,score,captured,photos:shots,reason,round:rd+1};
 }
 throw Error('not terminal');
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
 for(const f of fs.readdirSync(base).filter(n=>n.endsWith('.sql')&&n<migration&&!n.endsWith('_jungle_photo_safari.sql')).sort())await db.query(fs.readFileSync(new URL(f,base),'utf8'));
 await db.query('update vk_private.online_settings set treasure_hunt_enabled=true,jungle_v2_enabled=true');
 for(let i=0;i<ids.length;i++){await reset();await db.query('insert into auth.users(id,email,created_at,email_confirmed_at) values($1,$2,now(),now())',[ids[i],'skipper-qa-'+i+'@example.invalid']);await as(i);if(i!==6)await rpc('vk_save_profile',[JSON.stringify({name:'Skipper QA '+i,starter:'park'}),[],null]);}
 await reset();const snapshot=()=>q("select jsonb_agg(to_jsonb(p) order by user_id) profiles,(select count(*) from vk_private.jungle_v2_runs) v2,(select count(*) from vk_private.treasure_bonus_awards) keys from vk_private.profiles p");
 const initial=await snapshot();await db.query(fs.readFileSync(new URL(migration,own),'utf8'));assert.deepEqual(await snapshot(),initial);await as(0);assert.equal(await stat(),false);assert.equal((await start()).status,'unavailable');
 await reset();const manifest=(await q("select vk_private.jungle_safari_v3_manifest() m")).m;assert.deepEqual(manifest,{path:PATH_POINTS,animals:Object.fromEntries(Object.entries(ANIMALS).map(([k,a])=>[k,{value:a.value,radius:a.radius,life:a.life}])),spawns:SPAWNS,rocks:[ROCK_PATTERNS[0],ROCK_PATTERNS[2]],pickups:PICKUPS});
 assert.equal((await q("select to_regprocedure('public.vk_jungle_safari_complete(uuid,jsonb,integer,integer)') is null v")).v,true);
 const maxScore=SPAWNS.flat().reduce((sum,s)=>sum+ANIMALS[s.species].value,0);assert.equal(maxScore,16360);
 assert.match((await q("select pg_get_constraintdef(oid) v from pg_constraint where conname='jungle_safari_ranked_v3_runs_score_check'")).v,new RegExp(String(maxScore)));
 const samples=[trace(.46,{steering:true,miss:true}),trace(1.78,{steering:true}),trace(1.6,{accelerate:true,reverse:true}),trace(1.6,{shoot:false}),trace(.46,{steering:true,aggressive:true})];
 assert(samples[4].score>=12800,'skilled portrait canonical reticle pilot must reach gold');
 for(const [i,t] of samples.entries()){const aspect=[.46,1.78,1.6,1.6,.46][i];const actual=(await q('select vk_private.jungle_safari_v3_replay($1,$2,$3) v',[aspect,JSON.stringify(t.events),t.ticks])).v;assert.deepEqual(actual,{status:'completed',ticks:t.ticks,score:t.score,captured:t.captured,photos:t.photos,reason:t.reason,round:t.round});console.log('PASS deterministic JS/SQL trace',aspect,t.ticks,t.score,t.reason,t.captured);}
 console.log('PASS exact path manifest, disabled gate and existing data unchanged');
 await db.query('update vk_private.online_settings set jungle_safari_ranked_v3_enabled=true');await as(0);assert.equal(await stat(),true);
 const t=samples[1];assert(t.score>0);const startClients=await Promise.all(Array.from({length:3},async()=>{const c=new Client({connectionString:url.href});await c.connect();return c;}));
 let s;
 try{await reset();await db.query('begin');await db.query('select user_id from vk_private.profiles where user_id=$1 for update',[ids[0]]);await Promise.all(startClients.map(c=>as(0,c)));
  const pending=startClients.map(c=>start(1.78,c));await new Promise(r=>setTimeout(r,150));assert.equal((await q("select count(*)::int n from pg_stat_activity where wait_event_type='Lock' and query like 'select public.vk_jungle_safari_v3_start%'")).n,3);
  await db.query('commit');const rs=await Promise.all(pending);assert.deepEqual(rs.map(r=>r.status).sort(),['active','active','started']);s=rs.find(r=>r.status==='started');assert(rs.every(r=>r.token===s.token));
 }finally{await reset();await db.query('rollback').catch(()=>{});await Promise.all(startClients.map(c=>c.end()));await as(0);}assert.equal((await start(1.78)).status,'active');
 assert.equal((await complete(s.token,t)).status,'too_early');await age(s.token,t.ticks,0);
 const invalid=[{...t,ticks:t.ticks-1},{...t,ticks:t.ticks+1},{...t,events:[{kind:'photo',tick:1,id:'r1-hippo',q:1000,x:0,y:0}]},{...t,events:[{kind:'photo',tick:1,id:null,q:0,x:99,y:0}]},{...t,events:[{kind:'control',tick:1,steer:99,pace:0}]},{...t,events:[{kind:'control',tick:1,steer:0,points:200}]},{...t,events:[{kind:'photo',tick:1,id:null,q:0,x:0,y:0,points:200}]}];
 const photo=t.events.find(e=>e.kind==='photo'&&e.id);
 invalid.push({...t,events:t.events.flatMap(e=>e===photo?[e,e]:[e])});
 invalid.push({...t,events:t.events.map(e=>e===photo?{...e,x:e.x>0?-1:1,y:e.y>0?-1:1}:e)});
 invalid.push({...t,events:t.events.map(e=>e===photo?{...e,q:1001}:e)});
 invalid.push({...t,events:t.events.map(e=>e===photo?{...e,q:0}:e)});
 invalid.push({...t,events:t.events.map(e=>e===photo?{...e,q:.9}:e)});
 await reset();const capped=(await q('select vk_private.jungle_safari_v3_replay($1,$2,$3) v',[1.78,JSON.stringify(t.events.map(e=>e===photo?{...e,q:300}:e)),t.ticks])).v;
 assert(capped&&capped.score<t.score,'honest low quality lowers authoritative points');await as(0);
 for(const tr of invalid)assert.equal((await complete(s.token,tr)).status,'invalid');
 await as(1);assert.equal((await complete(s.token,t)).status,'invalid');await as(0);
 const prior=await rpc('vk_get_profile');
 // True native overlapping completion calls; canonical profile lock is the mutex.
 const cs=await Promise.all(Array.from({length:3},async()=>{const c=new Client({connectionString:url.href});await c.connect();return c;}));
 try{await reset();await db.query('begin');await db.query('select user_id from vk_private.profiles where user_id=$1 for update',[ids[0]]);await Promise.all(cs.map(c=>as(0,c)));
  const pending=cs.map(c=>complete(s.token,t,c));await new Promise(r=>setTimeout(r,150));const blocked=(await q("select count(*)::int n from pg_stat_activity where wait_event_type='Lock' and query like 'select public.vk_jungle_safari_v3_complete%'")).n;assert.equal(blocked,3);await db.query('commit');
  const rs=await Promise.all(pending);assert.deepEqual(rs.map(r=>r.status).sort(),['already_completed','already_completed','completed']);const r=rs.find(r=>r.status==='completed');
  const award=t.score>=12800?100:t.score>=8200?75:t.score>=4200?50:0;assert.equal(r.score,t.score);assert.equal(r.coinsAwarded,award);assert.equal(r.profile.coins,prior.coins+award);assert.equal(r.profile.version,prior.version+1);assert(r.firstPinAwarded&&r.keyAwarded);
  assert.deepEqual(rs[0].profile,r.profile);assert.deepEqual(rs[1].profile,r.profile);
 }finally{await reset();await db.query('rollback').catch(()=>{});await Promise.all(cs.map(c=>c.end()));}
 await as(0);await rest(0);const s2=await start(1.78);await age(s2.token,t.ticks,0);const repeat=await complete(s2.token,t);assert.equal(repeat.status,'completed');assert.equal(repeat.keyAwarded,false);assert.equal(repeat.firstPinAwarded,false);
 // A real existing V2 completion after V3 remains payable, but no second
 // daily Safari key or first pin. Production tables/functions unchanged.
 const legacyAfter=await rpc('vk_jungle_v2_start');assert.equal(legacyAfter.status,'started');
 let vp;for(let seed=1;seed<20;seed++){const x=pilot(seed);if(x.s.status==='completed'&&x.s.score>=26000){vp={seed,...x};break;}}assert(vp);
 await reset();await db.query("update vk_private.jungle_v2_runs set seed=$1,started_at=clock_timestamp()-$2::int*interval '1 millisecond' where token=$3",[vp.seed,vp.t+1000,legacyAfter.token]);await as(0);
 const oldAfter=await rpc('vk_jungle_v2_complete',[legacyAfter.token,JSON.stringify(vp.events),vp.t]);assert.equal(oldAfter.status,'completed');assert.equal(oldAfter.score,vp.s.score);assert.equal(oldAfter.coinsAwarded,200);assert.equal(oldAfter.keyAwarded,false);assert.equal(oldAfter.firstPinAwarded,false);
 console.log('PASS authenticated genuine replay, tamper/duplicate/invalid/early/foreign protections, concurrent unique start and one payment; real V2 reward and shared daily key preserved');
 // Verified gold, silver, bronze and positive non-medal scores under new schedule.
 for(const [i,range,award] of [[4,[12800,16360],100],[5,[8200,12799],75],[3,[4200,8199],50],[4,[1,4199],0]]){
  await reset();const base=samples[4];let found;
  for(let n=1;n<=20;n++){let count=0;const events=base.events.map(e=>e.kind==='photo'&&e.id&&++count>n?{...e,id:null,q:0}:e);
   const r=(await q('select vk_private.jungle_safari_v3_replay($1,$2,$3) v',[.46,JSON.stringify(events),base.ticks])).v;
   if(r&&r.score>=range[0]&&r.score<=range[1]){found={...base,events,score:r.score};break;}}
  assert(found,'tier test replay exists');await as(i);await rest(i);const started=await start(.46);await age(started.token,found.ticks,i);
  const prev=await rpc('vk_get_profile');const received=await complete(started.token,found);
  assert.equal(received.status,'completed');assert.equal(received.score,found.score);assert.equal(received.coinsAwarded,award);
  assert.equal(received.profile.coins,prev.coins+award);const retry=await complete(started.token,found);assert.equal(retry.status,'already_completed');assert.equal(retry.coinsAwarded,award);assert.deepEqual(retry.profile,received.profile);
  console.log('PASS reward tier',found.score,award);
 }
 await as(2);const zero=samples[3],z=await start(1.6);await age(z.token,zero.ticks,2);const zp=await rpc('vk_get_profile');const zr=await complete(z.token,zero);assert.equal(zr.score,0);assert.equal(zr.coinsAwarded,0);assert.equal(zr.keyAwarded,false);assert.deepEqual(zr.profile,zp);
 await rest(2);const ab=await start();assert.equal((await rpc('vk_jungle_safari_v3_abort',[ab.token])).status,'aborted');assert.equal((await complete(ab.token,t)).status,'aborted');
 await rest(2);const ex=await start();await reset();await db.query("update vk_private.jungle_safari_ranked_v3_runs set started_at=now()-interval '31 min',expires_at=now()-interval '1 min' where token=$1",[ex.token]);await as(2);assert.equal((await complete(ex.token,t)).status,'expired');
 await as(3);const legacy=await rpc('vk_jungle_v2_start');assert.equal(legacy.status,'started');assert.equal((await start()).status,'busy');await rpc('vk_jungle_v2_abort',[legacy.token]);
 await reset();await db.query('update vk_private.online_settings set jungle_safari_ranked_v3_enabled=false');await as(3);assert.equal(await stat(),false);assert.equal((await start()).status,'unavailable');
 await reset();assert.equal((await q("select relrowsecurity v from pg_class where oid='vk_private.jungle_safari_ranked_v3_runs'::regclass")).v,true);await as(3);await assert.rejects(db.query('select * from vk_private.jungle_safari_ranked_v3_runs'),/permission denied/i);
 await as(3,db,'anon');await assert.rejects(stat(),/permission denied/i);await as(3,db,'authenticated',true);await assert.rejects(stat(),/registered account/i);
 console.log('PASS zero-score/abort/expiry/legacy active run/feature gate/RLS and anonymous access');
 console.log('ALL SKIPPER RANKED V3 NATIVE DB TESTS PASSED');
}finally{await db.end();}
