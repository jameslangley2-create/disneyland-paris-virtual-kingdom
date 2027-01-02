// Permanent park quest: exact migration chain in a fresh isolated local native PG DB.
// Requires loopback PG_LOCAL_URL; never run against live project. Tests age
// isolated server-owned timestamps instead of waiting minutes per ride/show.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {randomUUID} from 'node:crypto';
import {createRequire} from 'node:module';
import {makeChallenge,replayScore} from '../models/fireworks/rules-v7.js';
const require=createRequire(import.meta.url);
assert(process.env.PG_LOCAL_URL,'PG_LOCAL_URL must point to newly provisioned local QA database');
const url=new URL(process.env.PG_LOCAL_URL);
assert(['127.0.0.1','localhost'].includes(url.hostname),'Loopback local QA only');
const {Client}=require(process.env.PG_LOCAL_MODULE||'pg');
const db=new Client({connectionString:url.href});await db.connect();
const base=new URL('../supabase/migrations/',import.meta.url);
const migration=fs.readdirSync(base).find(n=>n.endsWith('_park_quest.sql'));assert(migration);
const ids=Array.from({length:9},(_,i)=>'beef1234-0000-4000-8000-'+String(i+1).padStart(12,'0'));
const q=async(s,args=[],c=db)=>(await c.query(s,args)).rows[0];
const as=async(i,c=db,role='authenticated',anonymous=false)=>{await c.query('reset role;set role '+role);await q("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false)",[ids[i],String(anonymous)],c);};
const reset=(c=db)=>c.query('reset role');
const rpc=async(fn,args=[],c=db)=>(await q('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') value',args,c)).value;
const progress=(c=db)=>rpc('vk_park_quest_progress',[],c);
const action=(a,stage,c=db)=>rpc('vk_park_quest_action',[a,stage],c);
const profile=(c=db)=>rpc('vk_get_profile',[],c);
const events=seed=>{let seen=new Set();return makeChallenge(seed).filter(s=>!s.finale||(!seen.has(s.round)&&seen.add(s.round))).map(s=>s.finale?{kind:'finale',t:s.target,type:0}:{kind:'hit',id:s.id,t:s.target,type:s.type});};
const rideStart=id=>rpc('vk_ride_start',[id]);
const rideFinish=(id,token)=>rpc('vk_ride_complete',[id,token]);
const ageRide=async(token,seconds,i)=>{await reset();await db.query("with t as (select clock_timestamp()-$2::int*interval '1 second' s) update vk_private.ride_attempts set started_at=t.s,expires_at=t.s+interval '12 minutes' from t where token=$1",[token,seconds]);await as(i);};
const restRide=async i=>{await reset();await db.query("update vk_private.ride_attempts set ended_at=ended_at-interval '12 sec',started_at=started_at-interval '12 sec',expires_at=expires_at-interval '12 sec' where user_id=$1 and status<>'active'",[ids[i]]);await as(i);};
const doRide=async(i,id,opts={})=>{await restRide(i);const s=await rideStart(id);assert.equal(s.status,'started');assert.equal((await rideFinish(id,s.token)).status,'too_early');if(opts.testForeign){await as(3);assert.equal((await rideFinish(id,s.token)).status,'invalid');await as(i);}await ageRide(s.token,id==='snow-white'?151:228,i);const r=await rideFinish(id,s.token);assert.equal(r.status,'completed');assert.equal((await rideFinish(id,s.token)).status,'already_completed');assert.deepEqual((await rideFinish(id,s.token)).profile,r.profile);return {r,s};};
const restFire=async i=>{await reset();await db.query("update vk_private.fireworks_runs set ended_at=ended_at-interval '20 seconds',started_at=started_at-interval '20 seconds',expires_at=expires_at-interval '20 seconds' where user_id=$1 and status<>'active'",[ids[i]]);await as(i);};
const doFire=async(i,positive=true)=>{await restFire(i);const s=await rpc('vk_fireworks_v7_start');assert.equal(s.status,'started');const e=positive==='single'?events(s.seed).slice(0,1):positive?events(s.seed):[];assert.equal((await rpc('vk_fireworks_v7_complete',[s.token,JSON.stringify(e)])).status,'too_early');await reset();await db.query("with t as (select clock_timestamp()-interval '443 seconds' s) update vk_private.fireworks_runs set started_at=t.s,expires_at=t.s+interval '12 minutes' from t where token=$1",[s.token]);await as(i);const r=await rpc('vk_fireworks_v7_complete',[s.token,JSON.stringify(e)]);assert.equal(r.status,'completed');assert.equal(r.score,replayScore(s.seed,e).score);assert.equal(r.coinsAwarded,positive==='single'?50:positive?200:0);const retry=await rpc('vk_fireworks_v7_complete',[s.token,JSON.stringify(e)]);assert.equal(retry.status,'already_completed');assert.deepEqual(retry.profile,r.profile);return{s,r};};
try {
 await db.query(`create role anon;create role authenticated;create role service_role;create schema auth;create schema realtime;
 create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz);
 create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id) on delete cascade);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',coalesce(current_setting('request.jwt.claim.is_anonymous',true),'false')='true')$$;
 grant usage on schema auth to anon,authenticated;create table realtime.messages(id serial primary key,extension text,payload jsonb);
 create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
 grant usage on schema realtime to anon,authenticated;`);
 for(const f of fs.readdirSync(base).filter(n=>n.endsWith('.sql')&&n<migration).sort())await db.query(fs.readFileSync(new URL(f,base),'utf8'));
 await db.query('update vk_private.online_settings set treasure_hunt_enabled=true,snow_white_rewards_enabled=true,fireworks_enabled=true,fireworks_v6_enabled=true,fireworks_v7_enabled=true,fireworks_magic_enabled=true,social_enabled=true');
 for(let i=0;i<ids.length;i++){await reset();await db.query('insert into auth.users(id,email,created_at,email_confirmed_at) values($1,$2,now(),now())',[ids[i],'quest-qa-'+i+'@example.invalid']);await as(i);if(i!==8)await rpc('vk_save_profile',[JSON.stringify({name:'Quest QA '+i,starter:'park'}),[],null]);}
 // Real old receipts and existing wallet before rollout remain byte-equivalent.
 const beforeFire=await doFire(4);assert.equal(beforeFire.r.coinsAwarded,200);
 const beforeRide=await doRide(4,'snow-white');assert.equal(beforeRide.r.keyAwarded,true);
 const oldOrder=randomUUID();const oldFood=await rpc('vk_caseys_buy_food',[oldOrder,'caseys-classic-hot-dog']);assert.equal(oldFood.status,'purchased');assert.equal(oldFood.cost,50);
 await reset();const snapshot=()=>q(`select (select jsonb_agg(to_jsonb(p) order by user_id) from vk_private.profiles p) profiles,
 (select jsonb_agg(to_jsonb(f) order by token) from vk_private.fireworks_runs f) fireworks,
 (select jsonb_agg(to_jsonb(r) order by token) from vk_private.ride_attempts r) rides,
 (select jsonb_agg(to_jsonb(a) order by user_id,source,earned_day) from vk_private.treasure_bonus_awards a) bonus,
 (select jsonb_agg(to_jsonb(o) order by user_id,opening_day,opening_number) from vk_private.pirates_treasure_openings o) chests,
 (select jsonb_agg(to_jsonb(g) order by user_id) from vk_private.fireworks_progress g) progress,
 (select jsonb_agg(to_jsonb(f) order by request_id) from vk_private.caseys_food_receipts f) food`);
 const initial=await snapshot();
 await db.query(fs.readFileSync(new URL(migration,base),'utf8'));
 assert.deepEqual(await snapshot(),initial);
 const {day}=await q("select vk_private.london_day(clock_timestamp())::text as day");
 const id='kingdom-adventurer-quest';
 const state=(v,s,values,ready=false)=>{
  assert.equal(v.status,'ok');assert.equal(v.stage,s);assert.equal(v.ready,ready);assert.equal(v.rewardPin,id);
  assert.deepEqual(v.steps,['caseys-hotdog','castle-spark','storybook-journey','pirate-treasure'].map((id,i)=>({id,progress:values[i],target:[1,1,2,1][i]})));
 };
 assert.equal((await q('select park_quest_enabled v from vk_private.online_settings')).v,false);
 await as(4);assert.equal((await progress()).status,'unavailable');assert.equal((await action('start',0)).status,'unavailable');
 await reset();await db.query("update vk_private.online_settings set park_quest_enabled=true; create or replace function vk_private.pirates_random_below(n integer) returns integer language sql volatile set search_path=pg_catalog as $$select 0$$");
 assert.equal((await q("select not exists(select 1 from vk_private.pin_catalog where id=$1) and not vk_private.tradeable_pin($1) and not ($1=any(vk_private.pirates_pin_pool(p))) v from vk_private.profiles p where user_id=$2",[id,ids[4]])).v,true);
 const sync=async(zone='esplanade',x=-19,z=113,y=0)=>{await new Promise(r=>setTimeout(r,650));return rpc('vk_social_room_sync',[randomUUID(),1,zone,JSON.stringify({x,y,z}),0,false]);};
 const buy=(request=randomUUID(),item='caseys-classic-hot-dog')=>rpc('vk_caseys_buy_food',[request,item]);
 const remoteChecks=async(i,actionName,stage)=>{
  await as(i);assert.equal((await action(actionName,stage)).status,'not_near_phoebe');
  await sync('park',0,20);assert.equal((await action(actionName,stage)).status,'not_near_phoebe');
  await sync('esplanade',0,113);assert.equal((await action(actionName,stage)).status,'not_near_phoebe');
  await sync('esplanade',-21,113);assert.equal((await action(actionName,stage)).status,'not_near_phoebe');
  await sync();await reset();await db.query("update vk_private.social_presence set updated_at=clock_timestamp()-interval '13 seconds' where user_id=$1",[ids[i]]);await as(i);
  assert.equal((await action(actionName,stage)).status,'not_near_phoebe');await sync();
 };
 await as(4);state(await progress(),0,[0,0,0,0]);await remoteChecks(4,'start',0);
 assert.equal((await action('start',0)).status,'started');state(await progress(),1,[0,0,0,0]);
 assert.equal((await buy(oldOrder)).status,'already_purchased');state(await progress(),1,[0,0,0,0]);assert.equal((await action('continue',1)).status,'not_ready');
 console.log('PASS additive feature default OFF, historical receipts excluded, reward-only non-purchase/non-trade/non-chest pin');
 const concurrently=async(i,a,s,expected)=>{
  const cs=await Promise.all(Array.from({length:3},async()=>{const c=new Client({connectionString:url.href});await c.connect();return c;}));
  try{
   await reset();await db.query('begin');await db.query('select user_id from vk_private.profiles where user_id=$1 for update',[ids[i]]);
   await Promise.all(cs.map(c=>as(i,c)));const tasks=cs.map(c=>action(a,s,c));await new Promise(r=>setTimeout(r,150));
   const n=(await q("select count(*)::int n from pg_stat_activity where wait_event_type='Lock' and query like 'select public.vk_park_quest_action%'")).n;
   assert.equal(n,3);await db.query('commit');const rs=await Promise.all(tasks);assert.deepEqual(rs.map(x=>x.status).sort(),[expected,'already_done','already_done'].sort());await as(i);return rs.find(x=>x.status===expected);
  }finally{await reset();await db.query('rollback').catch(()=>{});await Promise.all(cs.map(c=>c.end()));await as(i);}
 };
 await as(0);const prior=await profile();state(await progress(),0,[0,0,0,0]);assert.equal((await action('claim',5)).status,'stage_changed');
 await sync();const started=await concurrently(0,'start',0,'started');assert.deepEqual(started.profile,prior);state(started.quest,1,[0,0,0,0]);
 // Genuine food purchase, not a client eating event; no price change.
 assert.equal((await buy(randomUUID(),'bogus')).status,'invalid');
 await reset();await db.query('update vk_private.profiles set coins=0 where user_id=$1',[ids[1]]);await as(1);await sync();assert.equal((await action('start',0)).status,'started');assert.equal((await buy()).status,'insufficient');state(await progress(),1,[0,0,0,0]);
 await as(0);const order=randomUUID();const food=await buy(order);assert.equal(food.status,'purchased');assert.equal(food.cost,50);assert.equal(food.profile.coins,prior.coins-50);state(await progress(),1,[1,0,0,0],true);
 assert.equal((await buy(order)).status,'already_purchased');assert.deepEqual((await profile()),food.profile);
 // Out-of-order real V7, rides and chest cannot pre-qualify later stages.
 const earlyFire=await doFire(0,'single');state(await progress(),1,[1,0,0,0],true);
 const earlyRide=await doRide(0,'snow-white',{testForeign:true});assert.equal(earlyRide.r.keyAwarded,true);assert.equal(earlyRide.r.profile.coins,earlyFire.r.profile.coins+100);
 const earlyChest=await rpc('vk_pirates_treasure_open_v3',[1,day]);assert.equal(earlyChest.status,'opened');assert.equal(earlyChest.profile.coins,earlyRide.r.profile.coins+100);state(await progress(),1,[1,0,0,0],true);
 const step2=await concurrently(0,'continue',1,'advanced');state(step2.quest,2,[1,0,0,0]);
 assert.equal((await rpc('vk_fireworks_v7_complete',[earlyFire.s.token,JSON.stringify(events(earlyFire.s.seed).slice(0,1))])).status,'already_completed');state(await progress(),2,[1,0,0,0]);
 const zero=await doFire(0,false);assert.equal(zero.r.score,0);state(await progress(),2,[1,0,0,0]);
 const f=await doFire(0,'single');assert(f.r.score>0);assert.equal(f.r.profile.coins,zero.r.profile.coins+50);state(await progress(),2,[1,1,0,0],true);
 await reset();await db.query("delete from vk_private.fireworks_runs where user_id=$1 and status='completed'",[ids[0]]);await as(0);state(await progress(),2,[1,1,0,0],true);
 const step3=await concurrently(0,'continue',2,'advanced');assert.deepEqual(step3.profile,f.r.profile);state(step3.quest,3,[1,1,0,0]);
 assert.equal((await action('continue',3)).status,'not_ready');
 const snow=await doRide(0,'snow-white');assert.equal(snow.r.keyAwarded,false);assert.equal(snow.r.profile.coins,step3.profile.coins+50);state(await progress(),3,[1,1,1,0]);
 await doRide(0,'snow-white');state(await progress(),3,[1,1,1,0]);
 const small=await doRide(0,'small-world');assert.equal(small.r.keyAwarded,true);state(await progress(),3,[1,1,2,0],true);
 await reset();await db.query("delete from vk_private.ride_attempts where user_id=$1 and status='completed'",[ids[0]]);await as(0);state(await progress(),3,[1,1,2,0],true);
 const step4=await concurrently(0,'continue',3,'advanced');assert.deepEqual(step4.profile,small.r.profile);state(step4.quest,4,[1,1,2,0]);
 const retryChest=await rpc('vk_pirates_treasure_open_v3',[1,day]);assert.equal(retryChest.status,'already_opened');state(await progress(),4,[1,1,2,0]);
 assert.equal((await action('continue',4)).status,'not_ready');
 const chest=await rpc('vk_pirates_treasure_open_v3',[2,day]);assert.equal(chest.status,'opened');assert.equal(chest.profile.coins,step4.profile.coins+100);state(await progress(),4,[1,1,2,1],true);
 const step5=await concurrently(0,'continue',4,'advanced');state(step5.quest,5,[1,1,2,1]);assert.deepEqual(step5.profile,chest.profile);
 await sync('park',0,20);await remoteChecks(0,'claim',5);
 const before=await profile();const finish=await concurrently(0,'claim',5,'claimed');state(finish.quest,6,[1,1,2,1]);
 assert.equal(finish.profile.coins,before.coins);assert.equal(finish.profile.version,before.version+1);
 assert.deepEqual(finish.profile,{...before,pins:[...before.pins,id],ownedItems:[...before.ownedItems,id],version:before.version+1});
 await sync('park',0,20);assert.deepEqual((await action('claim',5)).profile,finish.profile);assert.equal((await action('start',0)).status,'already_done');
 console.log('PASS genuine hot dog at unchanged 50; remote/wrong-zone/distant/stale Phoebe denied; real V7, distinct timed rides and fresh chest with earned keys; historical/replayed activity rejected; concurrent single pin reward');
 await reset();await db.query("update vk_private.park_quest set entered_at=entered_at-interval '10 days' where user_id=$1",[ids[0]]);await as(0);state(await progress(),6,[1,1,2,1]);assert.equal((await action('claim',5)).status,'already_done');
 await as(2);await sync();assert.equal((await action('start',0)).status,'started');assert.equal((await buy()).status,'purchased');assert.equal((await action('continue',1)).status,'advanced');
 const unplayed=await rpc('vk_fireworks_v7_start');assert.equal((await rpc('vk_fireworks_v7_abort',[unplayed.token])).status,'aborted');state(await progress(),2,[1,0,0,0]);
 assert.equal((await rpc('vk_fireworks_v7_complete',[f.s.token,JSON.stringify(events(f.s.seed))])).status,'invalid');
 assert.equal((await action('continue',3)).status,'stage_changed');assert.equal((await action('claim',1)).status,'invalid');assert.equal((await action('start',null)).status,'invalid');
 await reset();await db.query('update vk_private.online_settings set park_quest_enabled=false');await as(2);
 const whileOff=await doFire(2,'single');assert(whileOff.r.score>0);assert.equal((await progress()).status,'unavailable');
 await reset();await db.query('update vk_private.online_settings set park_quest_enabled=true');await as(2);state(await progress(),2,[1,0,0,0]);
 console.log('PASS persistent progress after day changes; feature pause; rejected foreign/aborted score and invalid checkpoint');
 await reset();assert.equal((await q("select relrowsecurity v from pg_class where oid='vk_private.park_quest'::regclass")).v,true);
 await as(3);state(await progress(),0,[0,0,0,0]);await assert.rejects(db.query('select * from vk_private.park_quest'),/permission denied/i);await assert.rejects(db.query('select vk_private.park_quest_payload($1,true)',[ids[0]]),/permission denied/i);
 await as(3,db,'anon');await assert.rejects(progress(),/permission denied/i);await assert.rejects(action('start',0),/permission denied/i);
 await as(3,db,'authenticated',true);await assert.rejects(progress(),/registered account/i);await assert.rejects(action('start',0),/registered account/i);
 await as(8);await assert.rejects(progress(),/create your park character/i);
 await reset();await db.query('update vk_private.profiles set suspended_at=now() where user_id=$1',[ids[7]]);await as(7);await assert.rejects(progress(),/suspended/i);await assert.rejects(action('start',0),/suspended/i);
 console.log('PASS private RLS/ACL, no peer progress, suspended/anonymous/unregistered rejected');
 console.log('ALL PARK QUEST NATIVE DB TESTS PASSED');
}finally{await db.end();}
