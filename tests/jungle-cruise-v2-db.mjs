import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {buildPlan,createRun,advanceRun,applyAction,snapshot,replay,previewPhoto,riverCenter,MAX_DURATION_MS,PROTOCOL_VERSION} from '../models/jungle-cruise/rules-v2.js';
import {pilot} from './jungle-cruise-v2-fixtures.mjs';
const {PGlite}=await import(process.env.PGLITE_MODULE?pathToFileURL(resolve(process.env.PGLITE_MODULE)).href:'@electric-sql/pglite');
const db=new PGlite(),A='b8c20000-0000-4000-8000-000000000001',B='b8c20000-0000-4000-8000-000000000002',C='b8c20000-0000-4000-8000-000000000003';
await db.exec(`
 create role anon; create role authenticated; create role service_role;
 create schema auth; create schema realtime;
 create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz,aud text,role text,updated_at timestamptz);
 insert into auth.users(id,email) values ('${A}','local1@example.test'),('${B}','local2@example.test'),('${C}','local3@example.test');
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',coalesce(current_setting('request.jwt.claim.is_anonymous',true),'false')='true')$$;
 grant usage on schema auth to anon,authenticated;
 create table realtime.messages(id serial primary key,extension text,payload jsonb);
 create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
 grant usage on schema realtime to authenticated,anon;
`);
const folder=new URL('../supabase/migrations/',import.meta.url),files=(await readdir(folder)).filter(n=>n.endsWith('.sql')).sort();
for(const f of files.filter(n=>!/_avatar_face_presets\.sql$|_sir_mickeys_clothing\.sql$|_sir_mickeys_social_room\.sql$|_fireworks_v6_ranked_show\.sql$|_jungle_cruise_v2\.sql$/.test(n))) await db.exec(await readFile(new URL(f,folder),'utf8'));
for(const suffix of ['_avatar_face_presets.sql','_sir_mickeys_clothing.sql','_sir_mickeys_social_room.sql','_fireworks_v6_ranked_show.sql']) await db.exec(await readFile(new URL(files.find(f=>f.endsWith(suffix)),folder),'utf8'));
const first=async(sql,args=[])=> (await db.query(sql,args)).rows[0];
const rpc=async(fn,args=[])=> (await first('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).value;
const impersonate=async(user,role='authenticated',anon=false)=>{await db.exec('reset role; set role '+role+';');await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false)",[user,String(anon)]);};
for(const [u,name] of [[A,'Alpha Skipper'],[B,'Beta Skipper'],[C,'Gamma Skipper']]){await impersonate(u);await rpc('vk_get_profile');await rpc('vk_save_profile',[JSON.stringify({starter:'park',name}),[],null]);}
await impersonate(A);const legacy=await rpc('vk_jungle_start');assert.equal(legacy.status,'started');
await db.exec('reset role');
const baseline=(await first('select count(*)::int as n,sum(coins)::int as coins from vk_private.profiles'));
await db.exec(await readFile(new URL(files.find(f=>f.endsWith('_jungle_cruise_v2.sql')),folder),'utf8'));
assert.deepEqual(await first('select count(*)::int as n,sum(coins)::int as coins from vk_private.profiles'),baseline);
await impersonate(B);
assert.deepEqual(await rpc('vk_jungle_v2_status'),{enabled:false,protocol:2});
assert.equal((await rpc('vk_jungle_v2_start')).status,'disabled');
const oldB=await rpc('vk_jungle_start');assert.equal(oldB.status,'started');
await rpc('vk_jungle_abort',[oldB.token]);
await db.exec('reset role');await db.exec('update vk_private.online_settings set jungle_v2_enabled=true');
await impersonate(A);assert.equal((await rpc('vk_jungle_v2_start')).status,'legacy_active');assert.equal((await rpc('vk_jungle_start')).status,'upgrade_required');
await db.exec('reset role');
// Keep historical legacy score and pin; pre-rollout token can finish after switch.
const {perfect}=await import('./jungle-cruise.mjs');
await db.query("update vk_private.jungle_runs set started_at=clock_timestamp()-interval '211 seconds' where token=$1",[legacy.token]);await impersonate(A);
let old=await rpc('vk_jungle_complete',[legacy.token,JSON.stringify(perfect(legacy.seed))]);assert.equal(old.score,45000);assert.equal(old.status,'completed');assert.equal(old.firstPinAwarded,true);
const balance=old.profile.coins;assert.equal((await rpc('vk_jungle_complete',[legacy.token,JSON.stringify(perfect(legacy.seed))])).profile.coins,balance);
assert.equal((await rpc('vk_jungle_leaderboard'))[0].score,45000);
await db.exec('reset role');

function comparePlan(p,q){
 assert.equal(p.rooms.length,q.length);
 for(const [i,r] of p.rooms.entries()){
  assert.equal(r.scene,q[i].scene);
  assert.deepEqual(r.props.map(({id,kind,x,z,radius})=>({id,kind,x,z,radius})),q[i].props);
  for(const [j,a] of r.animals.entries()){
   const fields=['id','species','x','y','z','open','close','rise','fall','phase','water'];
   assert.deepEqual(Object.fromEntries(fields.map(k=>[k,a[k]])),Object.fromEntries(fields.map(k=>[k,q[i].animals[j][k]])),'room '+i+' animal '+j);
  }
 }
}
const compare=async(seed,events,elapsed)=>{
 const run=replay(seed,events,elapsed);const r=(await first('select vk_private.jungle_v2_replay($1,$2::jsonb,$3) as result',[seed,JSON.stringify(events),elapsed])).result;
 for(const k of ['status','t','film','fuel','score','captured','photosTaken','collisions','supplies'])assert.equal(r?.[k],run[k],seed+' '+elapsed+' '+k+' '+JSON.stringify(r));
 return run;
};
let completed=0,perfectCount=0,planChecks=0;
for(const seed of [1,2,3,4,5,17,42,173,923,1234567,2147483646]){
 const jp=buildPlan(seed),sql=(await first('select vk_private.jungle_v2_plan($1) as plan',[seed])).plan;comparePlan(jp,sql);planChecks++;
 const p=pilot(seed);await compare(seed,p.events,p.t);
 console.log('seed',seed,p.s.status,p.s.score,p.s.captured,p.s.t,'events',p.events.length);
 if(p.s.status==='completed'){completed++;if(p.s.score===83500)perfectCount++;}
 await compare(seed,[{kind:'drive',t:0,steer:100,throttle:100},{kind:'drive',t:1000,steer:-100,throttle:-100},{kind:'drive',t:2000,steer:0,throttle:0}],5000);
}
assert(completed>=5,'pilot should complete most cruises');assert(perfectCount>=1,'at least one max score');
console.log('PASS plan and game replay exact',planChecks,completed,perfectCount);
for(const [events,elapsed] of [
 [[{kind:'drive',t:1,steer:0,throttle:0}],50],[[{kind:'drive',t:0,steer:101,throttle:0}],50],[[{kind:'photo',t:0,u:800,v:450,points:1000}],0],[[{kind:'drive',t:0,steer:0,throttle:0},{kind:'drive',t:50,steer:0,throttle:0}],50],[[{kind:'photo',t:0,u:-1,v:0}],0]
])assert.equal((await first('select vk_private.jungle_v2_replay($1,$2::jsonb,$3) as result',[1,JSON.stringify(events),elapsed])).result,null);

// use a fixed completed seed selected by the test pilot; change synthetic test seed only.
let chosen;for(let seed=1;seed<20;seed++){const p=pilot(seed);if(p.s.status==='completed'&&p.s.score>=26000){chosen={seed,...p};break;}}assert(chosen);
async function releaseCooldown(u){await db.exec('reset role');await db.query("update vk_private.jungle_runs set ended_at=clock_timestamp()-interval '11 sec' where user_id=$1 and status<>'active'",[u]);await db.query("update vk_private.jungle_v2_runs set ended_at=clock_timestamp()-interval '11 sec' where user_id=$1 and status<>'active'",[u]);await impersonate(u);}
async function start(u){await releaseCooldown(u);const r=await rpc('vk_jungle_v2_start');assert.equal(r.status,'started');return r;}
async function assign(r,seed,u,ageMs=0){await db.exec('reset role');await db.query("update vk_private.jungle_v2_runs set seed=$1,started_at=clock_timestamp()-$2::int*interval '1 millisecond' where token=$3",[seed,ageMs,r.token]);await impersonate(u);}
let r=await start(A);assert.equal(r.protocol,2);assert.equal((await rpc('vk_jungle_v2_start')).token,r.token);
await assign(r,chosen.seed,A);assert.equal((await rpc('vk_jungle_v2_complete',[r.token,JSON.stringify(chosen.events),chosen.t])).status,'too_early');
await assign(r,chosen.seed,A,chosen.t+1500);
await impersonate(B);assert.equal((await rpc('vk_jungle_v2_complete',[r.token,JSON.stringify(chosen.events),chosen.t])).status,'invalid');
await impersonate(A);const done=await rpc('vk_jungle_v2_complete',[r.token,JSON.stringify(chosen.events),chosen.t]);assert.equal(done.status,'completed');assert.equal(done.score,chosen.s.score);assert.equal(done.coinsAwarded,100);assert.equal(done.profile.coins,balance+100);assert.equal(done.firstPinAwarded,false);
let retry=await rpc('vk_jungle_v2_complete',[r.token,JSON.stringify([]),0]);assert.equal(retry.status,'already_completed');assert.equal(retry.profile.coins,done.profile.coins);
assert.equal((await rpc('vk_jungle_leaderboard'))[0].score,45000);assert.equal((await rpc('vk_jungle_v2_leaderboard'))[0].score,chosen.s.score);
assert.equal((await rpc('vk_jungle_v2_start')).status,'cooldown');
r=await start(B);await assign(r,chosen.seed,B,chosen.t+1500);const newPin=await rpc('vk_jungle_v2_complete',[r.token,JSON.stringify(chosen.events),chosen.t]);assert.equal(newPin.firstPinAwarded,true);assert.equal(newPin.profile.pins.filter(p=>p==='jungle-cruise-safari-pin').length,1);
r=await start(C);const zero=pilot(chosen.seed,{shoot:false});assert.equal(zero.s.status,'completed');await assign(r,chosen.seed,C,zero.t+1500);const bad=await rpc('vk_jungle_v2_complete',[r.token,JSON.stringify([]),0]);assert.equal(bad.status,'invalid');const zeroDone=await rpc('vk_jungle_v2_complete',[r.token,JSON.stringify(zero.events),zero.t]);assert.equal(zeroDone.score,0);assert.equal(zeroDone.coinsAwarded,0);assert.equal(zeroDone.firstPinAwarded,false);
r=await start(C);assert.equal((await rpc('vk_jungle_v2_abort',[r.token])).status,'aborted');
await db.exec('reset role');assert.equal((await first("select has_function_privilege('anon','public.vk_jungle_v2_start()','execute') allowed")).allowed,false);assert.equal((await first("select has_function_privilege('authenticated','public.vk_jungle_start_legacy_impl()','execute') allowed")).allowed,false);assert.equal((await first("select has_table_privilege('authenticated','vk_private.jungle_v2_runs','select') allowed")).allowed,false);
await impersonate(B,'authenticated',true);await assert.rejects(rpc('vk_jungle_v2_start'));
await db.exec('reset role');await db.close();
console.log('PASS v2 gate/legacy in-flight receipts, exact replay, reward, pin, retry, first pin, zero score, cooldown, historical leaderboards and ACL');
