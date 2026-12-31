import {makeChallenge,replayScore} from '../models/fireworks/rules-v7.js';
import {pathToFileURL} from 'node:url'; const {PGlite}=await import(process.env.PGLITE_MODULE?pathToFileURL(process.env.PGLITE_MODULE).href:'@electric-sql/pglite'); import fs from 'node:fs';import assert from 'node:assert/strict'; const db=new PGlite(); 
const base=new URL('../supabase/migrations/',import.meta.url);const migrationName='20261231102800_fireworks_v7_grand_finales.sql';
try{
await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;create schema realtime;
create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz);
create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id) on delete cascade);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',false)$$;
grant usage on schema auth to anon,authenticated;create table realtime.messages(id serial primary key,extension text,payload jsonb);
create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
grant usage on schema realtime to anon,authenticated;`);
for(const f of fs.readdirSync(base).filter(n=>n.endsWith('.sql')&&n<migrationName).sort())await db.exec(fs.readFileSync(new URL(f,base),'utf8'));console.log('baseline applied');

const ids=Array.from({length:12},(_,i)=>'c9c39994-0000-4000-8000-'+String(i+1).padStart(12,'0'));
const oldRules=await import('../models/fireworks/rules-v4.js');
const as=async(i)=>{await db.exec('reset role;set role authenticated');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[ids[i]]);};
const q=async(s,a=[]) => (await db.query(s,a)).rows[0];
const rpc=async(fn,args=[]) => (await q('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') value',args)).value;
const oldEvent=seed=>oldRules.makeChallenge(seed).map(s=>({kind:'hit',id:s.id,t:s.target,type:s.type}));
// Correct first-by-round detection independent of recomputed object identity.
const v7event=seed=>{let seen=new Set();return makeChallenge(seed).filter(s=>!s.finale||(!seen.has(s.round)&&seen.add(s.round))).map(s=>s.finale?{kind:'finale',t:s.target,type:0}:{kind:'hit',id:s.id,t:s.target,type:s.type});};
const age=async(token,i)=>{await db.exec('reset role');await db.query("with t as (select clock_timestamp()-interval '443 seconds' as s) update vk_private.fireworks_runs set started_at=t.s,expires_at=t.s+interval '12 minutes' from t where token=$1",[token]);await as(i);};
const move=async(mid,ms,i)=>{await db.exec('reset role');await db.query("with delta as (select clock_timestamp()-($2::int*interval '1 millisecond')-starts_at d from vk_private.fireworks_v6_matches where id=$1) update vk_private.fireworks_v6_matches set starts_at=starts_at+delta.d,join_deadline=join_deadline+delta.d,created_at=created_at+delta.d from delta where id=$1",[mid,ms]);await db.query("update vk_private.fireworks_runs r set started_at=m.starts_at,expires_at=m.starts_at+interval '12 minutes' from vk_private.fireworks_v6_match_players p join vk_private.fireworks_v6_matches m on m.id=p.match_id where r.token=p.run_token and p.match_id=$1 and r.status='active'",[mid]);await as(i);};
await db.exec('update vk_private.online_settings set fireworks_enabled=true,social_enabled=true,fireworks_v6_enabled=true');
for(let i=0;i<ids.length;i++){await db.exec('reset role');await db.query('insert into auth.users(id,email,created_at,email_confirmed_at) values($1,$2,now(),now())',[ids[i],'synthetic'+i+'@example.invalid']);await as(i);await rpc('vk_save_profile',[JSON.stringify({name:'QA Guest '+i,starter:'park',hairStyle:'classic'}),[],null]);}
await as(0);let oldSolo=await rpc('vk_fireworks_v6_start'); assert.equal(oldSolo.status,'started');
await as(1);let oldMatch=await rpc('vk_fireworks_v6_match_join',['a1111111-1111-4111-8111-111111111111']);
await as(2);let oldMatch2=await rpc('vk_fireworks_v6_match_join',['a1111111-1111-4111-8111-111111111112']);assert.equal(oldMatch.matchId,oldMatch2.matchId);
await db.exec('reset role');await db.exec(fs.readFileSync(new URL(migrationName,base),'utf8'));assert.equal((await q('select fireworks_v7_enabled v from vk_private.online_settings where id')).v,false);
await as(3);await assert.rejects(rpc('vk_fireworks_v7_start'),/Fireworks v7 unavailable/i);
await db.exec('reset role');await db.exec('update vk_private.online_settings set fireworks_v7_enabled=true where id');
await as(3);assert.equal((await rpc('vk_fireworks_v6_start')).status,'active_other_version');assert.equal((await rpc('vk_fireworks_v6_match_join',['a1111111-1111-4111-8111-111111111113'])).status,'active_other_version');
await as(0);assert.equal((await rpc('vk_fireworks_v7_start')).status,'active_legacy');await age(oldSolo.token,0);assert.equal((await rpc('vk_fireworks_v7_complete',[oldSolo.token,'[]'])).status,'invalid');let r6=await rpc('vk_fireworks_v6_complete',[oldSolo.token,JSON.stringify(oldEvent(oldSolo.seed))]);assert.equal(r6.status,'completed');assert.equal(r6.score,5528);assert.equal((await rpc('vk_fireworks_v6_complete',[oldSolo.token,'[]'])).status,'already_completed');assert.equal((await rpc('vk_fireworks_v7_progress')).best,0);assert.equal((await rpc('vk_fireworks_v6_progress')).best,5528);
await as(1);assert.equal((await rpc('vk_fireworks_v7_start')).status,'active_other_version');
assert.equal((await rpc('vk_fireworks_v7_match_status',[oldMatch.matchId])).status,'invalid');
await move(oldMatch.matchId,442100,1); // all missed, old still verifies correctly, no credits
let m6=await rpc('vk_fireworks_v6_match_finish',[oldMatch.matchId,oldMatch.token,'[]']);assert.equal(m6.status,'completed');assert.equal(m6.coinsAwarded,0);
await as(2);m6=await rpc('vk_fireworks_v6_match_finish',[oldMatch2.matchId,oldMatch2.token,'[]']);assert.equal(m6.status,'completed');
console.log('V6 live solo and match drain safely across V7 enable');
let seats=[];
for(let i=3;i<11;i++){await as(i);let m=await rpc('vk_fireworks_v7_match_join',['a2111111-1111-4111-8111-'+String(i).padStart(12,'0')]);assert(m.matchId); seats.push(m);}
assert.equal(new Set(seats.map(m=>m.matchId)).size,1);let mid=seats[0].matchId;let seed=seats[7].seed;assert.equal((await rpc('vk_fireworks_v6_match_status',[mid])).status,'invalid');
await as(3);assert.equal((await rpc('vk_fireworks_v6_start')).status,'active_other_version');
await as(11);let solo=await rpc('vk_fireworks_v7_start');assert.equal(solo.status,'started');assert.equal(solo.protocolVersion,7);await age(solo.token,11);
let full7=v7event(solo.seed);assert.equal(replayScore(solo.seed,full7).score,5528);
let sr=await rpc('vk_fireworks_v7_complete',[solo.token,JSON.stringify(full7)]);assert.equal(sr.status,'completed');assert.equal(sr.score,5528);assert.equal(sr.coinsAwarded,100);assert.equal(sr.keyAwarded,true);assert.equal(sr.progress.hatQualifyingShows,1);assert.equal((await rpc('vk_fireworks_v7_complete',[solo.token,'[]'])).status,'already_completed');
console.log('V7 ranked solo exact score/rewards, idempotency');
const walls=[40000,82000,130000,172000,220000,262000,310000,352000,400000];
const ev=v7event(seed);
for(let round=0;round<9;round++){await move(mid,walls[round]+100,3);const prefix=ev.filter(e=>e.t<(round+1)*40000);for(let i=3;i<11;i++){await as(i);let c=await rpc('vk_fireworks_v7_match_checkpoint',[mid,seats[i-3].token,round,JSON.stringify(prefix)]);assert.equal(c.checkpointStatus,'accepted');assert.equal(c.score,replayScore(seed,prefix).score);assert.equal(c.protocolVersion,7);}}
await move(mid,442100,3);for(let i=3;i<11;i++){await as(i);let f=await rpc('vk_fireworks_v7_match_finish',[mid,seats[i-3].token,JSON.stringify(ev)]);assert.equal(f.status,'completed');assert.equal(f.score,5528);assert.equal(f.coinsAwarded,100);assert.equal(f.match.players.length,8);assert.equal((await rpc('vk_fireworks_v7_match_finish',[mid,seats[i-3].token,'[]'])).status,'already_completed');}
await db.exec('reset role');assert.equal((await q("select count(*)::int n from vk_private.fireworks_runs where protocol_version=7 and status='completed'")).n,9);assert.equal((await q("select sum(coins_awarded)::int n from vk_private.fireworks_runs where protocol_version=7 and status='completed'")).n,900);
assert.equal((await q("select count(*)::int n from vk_private.fireworks_v7_best")).n,9);
await db.exec('set role anon');await assert.rejects(rpc('vk_fireworks_v7_start'),/permission denied/i);await assert.rejects(rpc('vk_fireworks_v7_leaderboard'),/permission denied/i);
await as(0);await assert.rejects(db.exec('select * from vk_private.fireworks_v7_best'),/permission denied/i);
console.log('PASS 8 guests 72 checkpoints, 9 exact receipts, 900 coins, no duplicate awards, archive separate, anon/private ACL');
}catch(e){console.error(e);process.exitCode=1;}finally{await db.close();}
