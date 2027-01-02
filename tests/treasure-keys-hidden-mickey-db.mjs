import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {makeChallenge} from '../models/fireworks/rules-v7.js';
import {pilot} from './jungle-cruise-v2-fixtures.mjs';
const {PGlite}=await import(process.env.PGLITE_MODULE?pathToFileURL(process.env.PGLITE_MODULE).href:'@electric-sql/pglite');
const db=new PGlite(), base=new URL('../supabase/migrations/',import.meta.url);
const migration='20261231224812_treasure_keys_hidden_mickey.sql';
const ids=Array.from({length:6},(_,i)=>'aace0000-0000-4000-8000-'+String(i+1).padStart(12,'0'));
const q=async(s,a=[]) => (await db.query(s,a)).rows[0];
const rpc=async(fn,args=[]) => (await q('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') value',args)).value;
const as=async(i,role='authenticated',anonymous=false)=>{await db.exec('reset role;set role '+role);await q("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false)",[ids[i],String(anonymous)]);};
const reset=()=>db.exec('reset role');
const treasure=()=>rpc('vk_pirates_treasure_progress_v2');
const rideStart=r=>rpc('vk_ride_start',[r]);
const rideFinish=(r,t)=>rpc('vk_ride_complete',[r,t]);
const ageRide=async(t,seconds,i)=>{await reset();await db.query("with n as (select clock_timestamp()-$2::int*interval '1 second' s) update vk_private.ride_attempts set started_at=n.s,expires_at=n.s+interval '12 minutes' from n where token=$1",[t,seconds]);await as(i);};
const rideCooldown=async(i)=>{await reset();await db.query("update vk_private.ride_attempts set ended_at=ended_at-interval '12 sec',started_at=started_at-interval '12 sec',expires_at=expires_at-interval '12 sec' where user_id=$1 and status<>'active'",[ids[i]]);await as(i);};
const completeRide=async(r,i,seconds)=>{await rideCooldown(i);let s=await rideStart(r);assert.equal(s.status,'started');await ageRide(s.token,seconds,i);return rideFinish(r,s.token);};
const series='hm-2019-', conductor=series+'barnyard-concert-pin', steamboat=series+'steamboat-willie-pin', chestPin=series+'two-gun-mickey-pin';
try{
await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;create schema realtime;
create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz);
create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id) on delete cascade);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',coalesce(current_setting('request.jwt.claim.is_anonymous',true),'false')='true')$$;
grant usage on schema auth to anon,authenticated;create table realtime.messages(id serial primary key,extension text,payload jsonb);
create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
grant usage on schema realtime to anon,authenticated;`);
for(const f of fs.readdirSync(base).filter(n=>n.endsWith('.sql')&&n<migration).sort())await db.exec(fs.readFileSync(new URL(f,base),'utf8'));
await db.exec('update vk_private.online_settings set snow_white_rewards_enabled=true,social_enabled=true,fireworks_enabled=true,fireworks_v6_enabled=true,fireworks_v7_enabled=true,jungle_v2_enabled=false');
for(let i=0;i<ids.length;i++){await reset();await db.query('insert into auth.users(id,email,created_at,email_confirmed_at) values($1,$2,now(),now())',[ids[i],'test'+i+'@example.invalid']);await as(i);if(i!==5)await rpc('vk_save_profile',[JSON.stringify({name:'Test Guest '+i,starter:'park'}),[],null]);}
await as(0);const oldSnow=await completeRide('snow-white',0,151);assert.equal(oldSnow.status,'completed');
await as(1);const legacy=await rpc('vk_jungle_start');assert.equal(legacy.status,'started');
await reset();
await db.query("insert into vk_private.fireworks_progress(user_id,shows,gold_shows,keys_earned,chests_opened,last_qualifying_key_day) values($1,4,4,3,1,vk_private.london_day(now())-1)",[ids[0]]);
await db.query("insert into vk_private.pirates_treasure_openings(user_id,opening_day,chest_number,opened_at,kind,coins) values($1,vk_private.london_day(now())-1,2,now()-interval '1 day','normal',100)",[ids[0]]);
const history=await q("select (select jsonb_agg(to_jsonb(p) order by user_id) from vk_private.profiles p) profile,(select jsonb_agg(to_jsonb(p)) from vk_private.fireworks_progress p) fire,(select jsonb_agg(to_jsonb(o)) from vk_private.pirates_treasure_openings o) chest");
await db.exec(fs.readFileSync(new URL(migration,base),'utf8'));
assert.deepEqual(await q("select (select jsonb_agg(to_jsonb(p) order by user_id) from vk_private.profiles p) profile,(select jsonb_agg(to_jsonb(p)) from vk_private.fireworks_progress p) fire,(select jsonb_agg(to_jsonb(o)) from vk_private.pirates_treasure_openings o) chest"),history);
await as(0);assert.equal((await treasure()).keys,2);assert.equal((await treasure()).bonusKeys,0);assert.equal((await rpc('vk_hidden_mickey_progress')).status,'disabled');assert.equal((await rpc('vk_hidden_mickey_record',['hm01'])).count,0);await assert.rejects(rideStart('small-world'),/unavailable/i);
let off=await completeRide('snow-white',0,151);assert.equal(off.status,'completed');assert.equal(off.keyAwarded,false);assert.equal(off.profile.coins,350);
await reset();assert.equal((await q('select count(*)::int n from vk_private.treasure_bonus_awards')).n,0);console.log('PASS historical wallet, old receipt/keys preserved; rollout disabled');
await db.exec('update vk_private.online_settings set treasure_hunt_enabled=true,jungle_v2_enabled=true');
await rideCooldown(0);let s=await rideStart('snow-white');assert.equal(s.minDurationSeconds,150);assert.equal((await rideFinish('snow-white',s.token)).status,'too_early');let cross=await rideStart('small-world');assert.equal(cross.status,'other_ride_active');assert.equal(cross.activeToken,s.token);assert.equal((await rideFinish('small-world',s.token)).status,'invalid');
await as(1);assert.equal((await rideFinish('snow-white',s.token)).status,'invalid');await ageRide(s.token,151,0);let f=await rideFinish('snow-white',s.token);assert.equal(f.status,'completed');assert.equal(f.keyAwarded,true);assert.equal(f.profile.coins,400);let retry=await rideFinish('snow-white',s.token);assert.equal(retry.status,'already_completed');assert.equal(retry.keyAwarded,true);assert.equal(retry.treasure.bonusKeys,1);assert.equal(retry.profile.coins,400);
f=await completeRide('snow-white',0,151);assert.equal(f.keyAwarded,false);assert.equal(f.profile.coins,450);
await rideCooldown(0);s=await rideStart('small-world');assert.equal(s.minDurationSeconds,227);await ageRide(s.token,226,0);assert.equal((await rideFinish('small-world',s.token)).status,'too_early');await ageRide(s.token,228,0);f=await rideFinish('small-world',s.token);assert.equal(f.keyAwarded,true);assert.equal(f.profile.coins,450);assert.equal(f.treasure.bonusKeys,2);
f=await completeRide('small-world',0,228);assert.equal(f.keyAwarded,false);assert.equal(f.profile.coins,450);
await rideCooldown(0);s=await rideStart('small-world');assert.equal((await rpc('vk_ride_abort',['small-world',s.token])).status,'aborted');assert.equal((await rideFinish('small-world',s.token)).status,'aborted');await rideCooldown(0);s=await rideStart('small-world');await ageRide(s.token,725,0);assert.equal((await rideFinish('small-world',s.token)).status,'expired');
console.log('PASS timed rides, 50 and 0 coins, exactly one daily key per ride');
await reset();await db.query("update vk_private.jungle_runs set started_at=clock_timestamp()-interval '211 seconds' where token=$1",[legacy.token]);await as(1);const {perfect}=await import('./jungle-cruise.mjs');let j=await rpc('vk_jungle_complete',[legacy.token,JSON.stringify(perfect(legacy.seed))]);assert.equal(j.status,'completed');assert.equal(j.keyAwarded,true);
let chosen;for(let seed=1;seed<20;seed++){let p=pilot(seed);if(p.s.status==='completed'){chosen={seed,...p};break;}}assert(chosen);
const safari=async(i,shoot=true)=>{await reset();await db.query("update vk_private.jungle_runs set ended_at=ended_at-interval '12 sec',started_at=started_at-interval '12 sec',expires_at=expires_at-interval '12 sec' where user_id=$1 and status<>'active'",[ids[i]]);await db.query("update vk_private.jungle_v2_runs set ended_at=ended_at-interval '12 sec',started_at=started_at-interval '12 sec',expires_at=expires_at-interval '12 sec' where user_id=$1 and status<>'active'",[ids[i]]);await as(i);let r=await rpc('vk_jungle_v2_start');assert.equal(r.status,'started');const p=shoot?chosen:pilot(chosen.seed,{shoot:false});await reset();await db.query("update vk_private.jungle_v2_runs set seed=$1,started_at=clock_timestamp()-$2::int*interval '1 millisecond' where token=$3",[chosen.seed,p.t+1500,r.token]);await as(i);assert.equal((await rpc('vk_jungle_v2_complete',[r.token,'[]',0])).status,'invalid');let d=await rpc('vk_jungle_v2_complete',[r.token,JSON.stringify(p.events),p.t]);assert.equal(d.status,'completed');let a=await rpc('vk_jungle_v2_complete',[r.token,'[]',0]);assert.equal(a.status,'already_completed');assert.equal(a.keyAwarded,d.keyAwarded);return d;};
assert.equal((await safari(1)).keyAwarded,false);
assert.equal((await safari(0)).keyAwarded,true);assert.equal((await safari(0)).keyAwarded,false);assert.equal((await safari(2,false)).keyAwarded,true);
console.log('PASS verified V1/V2 Safari common daily source and completed zero-score participation, retries');
await as(0);let fireworks=await rpc('vk_fireworks_v7_start');assert.equal(fireworks.status,'started');await reset();await db.query("with n as (select clock_timestamp()-interval '443 seconds' s) update vk_private.fireworks_runs set started_at=n.s,expires_at=n.s+interval '12 minutes' from n where token=$1",[fireworks.token]);await as(0);
let seen=new Set(),events=makeChallenge(fireworks.seed).filter(x=>!x.finale||(!seen.has(x.round)&&seen.add(x.round))).map(x=>x.finale?{kind:'finale',t:x.target,type:0}:{kind:'hit',id:x.id,t:x.target,type:x.type});
let fire=await rpc('vk_fireworks_v7_complete',[fireworks.token,JSON.stringify(events)]);assert.equal(fire.status,'completed');assert.equal(fire.keyAwarded,true);let bank=await treasure();assert.equal(bank.dailyEarnedCount,4);assert.deepEqual(bank.earnedToday,{fireworks:true,safari:true,'small-world':true,'snow-white':true});assert.equal(bank.keys,6);assert.equal(bank.fireworksKeys,3);assert.equal(bank.bonusKeys,3);assert.equal(fire.progress.keys,3);
await reset();await db.exec("create or replace function vk_private.pirates_random_below(n integer) returns integer language sql volatile set search_path=pg_catalog as $$select case when n=100 then 80 else n-1 end$$");
await as(0);let opened=await rpc('vk_pirates_treasure_open_v2',[3]);assert.equal(opened.status,'opened');assert.equal(opened.reward.pinId,chestPin);assert.equal(opened.progress.keys,5);assert.equal(opened.progress.fireworksKeys,2);assert.equal(opened.progress.bonusKeys,3);
let again=await rpc('vk_pirates_treasure_open_v2',[5]);assert.equal(again.status,'already_opened');assert.deepEqual(again.reward,opened.reward);assert.equal(again.profile.coins,opened.profile.coins);let legacyReceipt=await rpc('vk_pirates_treasure_open',[4]);assert.equal(legacyReceipt.status,'already_opened');assert.equal(legacyReceipt.reward.pinId,null);assert.equal((await rpc('vk_pirates_treasure_progress')).opening.pinId,null);assert.equal((await treasure()).opening.pinId,chestPin);
await as(2);let bonus=await rpc('vk_pirates_treasure_open_v2',[1]);assert.equal(bonus.status,'opened');assert.equal(bonus.progress.bonusKeys,0);assert.equal(bonus.progress.fireworksKeys,0);assert.equal((await rpc('vk_pirates_treasure_open_v2',[2])).status,'already_opened');
await reset();assert.equal((await q("select (vk_private.london_day('2027-06-18 23:00:00+00'::timestamptz)='2027-06-19'::date and vk_private.london_next_midnight('2027-06-18 11:00+00'::timestamptz)='2027-06-18 23:00+00'::timestamptz) v")).v,true);
await db.query("update vk_private.treasure_bonus_awards set earned_day=earned_day-1,earned_at=earned_at-interval '1 day' where user_id=$1",[ids[0]]);await db.query("update vk_private.pirates_treasure_openings set opening_day=opening_day-2,opened_at=opened_at-interval '2 day' where user_id=$1 and opening_day=vk_private.london_day(now())",[ids[0]]);
await as(0);assert.equal((await treasure()).dailyEarnedCount,1);assert.equal((await completeRide('snow-white',0,151)).keyAwarded,true);let next=await rpc('vk_pirates_treasure_open_v2',[4]);assert.equal(next.status,'opened');assert.notEqual(next.reward.pinId,chestPin);
console.log('PASS all 4 source keys, old Fireworks projection, 1 chest per London day, shared receipts, legacy sanitization, no duplicate owned pins, bonus debit and rollover/DST');
await as(3);assert.equal((await rpc('vk_hidden_mickey_record',['hm00'])).status,'invalid');assert.equal((await rpc('vk_hidden_mickey_record',['hm01'])).status,'not_near');
await reset();
// The historical treasure mechanics above remain tested at their original
// migration. Apply the current data-only target relocation before comparing
// against today's client or asserting the full-photo quest.
const relocation=new URL('20270102143500_hidden_mickey_accessibility.sql',base);
if(fs.existsSync(relocation))await db.exec(fs.readFileSync(relocation,'utf8'));
const targets=(await db.query('select * from vk_private.hidden_mickey_targets order by id')).rows;
assert.equal(targets.length,20);
assert.equal(new Set(targets.map(t=>t.id)).size,20);
assert.equal(new Set(targets.map(t=>JSON.stringify([t.zone,t.x,t.z]))).size,20);
// The standalone backend checkpoint does not include client sources. In
// integration QA require exact actual authored target parity, never silently
// substitute a test fixture for the game's locations.
const targetModule=process.env.HIDDEN_MICKEY_TARGETS_MODULE
 ? pathToFileURL(process.env.HIDDEN_MICKEY_TARGETS_MODULE)
 : new URL('../models/hidden-mickey/targets.js',import.meta.url);
if(fs.existsSync(targetModule)){
 const {HIDDEN_MICKEY_TARGETS,HIDDEN_MICKEY_REWARDS}=await import(targetModule.href);
 assert.deepEqual(targets.map(({id,zone,x,z})=>({id,zone,x,z})),
  HIDDEN_MICKEY_TARGETS.map(({id,zone,anchor})=>({id,zone,x:anchor[0],z:anchor[2]})).sort((a,b)=>a.id.localeCompare(b.id)));
 assert.deepEqual(HIDDEN_MICKEY_REWARDS.map(({count,pinId})=>({count,pinId})),[{count:10,pinId:conductor},{count:20,pinId:steamboat}]);
 console.log('PASS exact game/server target IDs, zones, XZ and milestone pin parity');
}else if(process.env.HIDDEN_MICKEY_TARGETS_MODULE){throw new Error('Explicit client target module is missing');}

let seq=0;
const sync=async(i,zone,x,z)=>{await reset();await db.query("update vk_private.social_presence set updated_at=clock_timestamp()-interval '1 sec' where user_id=$1",[ids[i]]);await as(i);return rpc('vk_social_room_sync',['99888888-8888-4888-8888-888888888888',++seq,zone,JSON.stringify({x,y:0,z}),0,false]);};
await sync(4,targets[0].zone,targets[0].x,targets[0].z);await as(3);assert.equal((await rpc('vk_hidden_mickey_record',['hm01'])).status,'not_near');
await sync(3,targets[0].zone,targets[0].x+12,targets[0].z);assert.equal((await rpc('vk_hidden_mickey_record',['hm01'])).status,'not_near');
await sync(3,targets[0].zone,targets[0].x,targets[0].z);await reset();await db.query("update vk_private.social_presence set updated_at=clock_timestamp()-interval '19 seconds' where user_id=$1",[ids[3]]);await as(3);assert.equal((await rpc('vk_hidden_mickey_record',['hm01'])).status,'not_near');
let startCoins=(await rpc('vk_get_profile')).coins;
for(const [i,tar] of targets.entries()){await sync(3,tar.zone,tar.x,tar.z);let r=await rpc('vk_hidden_mickey_record',[tar.id]);assert.equal(r.status,'found',tar.id+' '+JSON.stringify(r));assert.equal(r.count,i+1);assert.deepEqual(r.newPins,i===9?[conductor]:i===19?[steamboat]:[]);assert.equal(r.profile.coins,startCoins);let d=await rpc('vk_hidden_mickey_record',[tar.id]);assert.equal(d.status,'already_found');assert.deepEqual(d.newPins,[]);}
let hm=await rpc('vk_hidden_mickey_progress');assert.equal(hm.count,20);assert.equal(hm.total,20);assert(hm.profile.pins.includes(conductor));assert(hm.profile.pins.includes(steamboat));
await as(4);assert.equal((await rpc('vk_hidden_mickey_progress')).count,0);
for(const tab of ['treasure_bonus_progress','treasure_bonus_awards','hidden_mickey_targets','hidden_mickey_discoveries'])await assert.rejects(db.exec('select * from vk_private.'+tab),/permission denied/);
await as(4,'anon');await assert.rejects(rpc('vk_hidden_mickey_progress'),/permission denied/);await assert.rejects(treasure(),/permission denied/);
await as(4,'authenticated',true);await assert.rejects(rpc('vk_hidden_mickey_progress'));
await as(5);await assert.rejects(rpc('vk_hidden_mickey_record',['hm01']));
await reset();await db.query("update vk_private.profiles set suspended_at=now() where user_id=$1",[ids[4]]);await as(4);await assert.rejects(rpc('vk_hidden_mickey_progress'),/suspended/i);
await reset();assert.equal((await q("select vk_private.tradeable_pin($1) v",[conductor])).v,false);assert.equal((await q("select vk_private.tradeable_pin($1) v",[steamboat])).v,false);assert.equal((await q("select vk_private.tradeable_pin($1) v",[chestPin])).v,true);assert.equal((await q("select count(*)::int n from vk_private.pin_catalog where id like 'hm-2019-%'")).n,0);
console.log('PASS 20 actual proximity RPC discoveries, exact milestones and ownership, no coins, isolated users, stale/far/no presence denial, ACL and trade rules');
} finally {await db.close();}
