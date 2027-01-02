// Native isolated PostgreSQL full-chain regression. Never use a live URL.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {randomUUID} from 'node:crypto';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {makeChallenge,replayScore} from '../models/fireworks/rules-v7.js';
import {makeChallenge as makeV6} from '../models/fireworks/rules-v4.js';
import {pilot} from './jungle-cruise-v2-fixtures.mjs';
import {replay as replayJ2} from '../models/jungle-cruise/rules-v2.js';
import {challenge as jungleV1Challenge} from '../models/jungle-cruise/rules.js';
function perfectJ1(seed){const c=jungleV1Challenge(seed);let lane=2;const events=c.animals.map(a=>({kind:'photo',t:a.t,x:a.x,y:a.y}));const navig=[...c.rocks.map(r=>({...r,rock:true})),...c.pickups].sort((a,b)=>a.t-b.t);for(const r of navig){const target=r.rock?(r.lane===lane?(lane===0?1:lane-1):lane):r.lane;const n=Math.abs(target-lane);let t=r.t-750-(n-1)*250;while(lane!==target){lane+=Math.sign(target-lane);events.push({kind:'steer',t,lane});t+=250;}}return events.sort((a,b)=>a.t-b.t);}
const require=createRequire(import.meta.url),url=new URL(process.env.PG_LOCAL_URL||'');assert(['127.0.0.1','localhost'].includes(url.hostname),'isolated loopback only');
const {Client}=require(process.env.PG_LOCAL_MODULE||'pg'),db=new Client({connectionString:url.href});await db.connect();
const base=process.env.VK_SQL_BASE_DIR?pathToFileURL(process.env.VK_SQL_BASE_DIR.replace(/\/?$/,'/')):new URL('../supabase/migrations/',import.meta.url),migration=fs.readdirSync(base).find(n=>n.endsWith('_minigame_medal_economy.sql'));assert(migration);
const ids=Array.from({length:22},(_,i)=>'cafe1234-0000-4000-8000-'+String(i+1).padStart(12,'0'));
const q=async(s,args=[],c=db)=>(await c.query(s,args)).rows[0];
const as=async(i,c=db,role='authenticated',anonymous=false)=>{await c.query('reset role;set role '+role);await q("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false)",[ids[i],String(anonymous)],c);};
const reset=(c=db)=>c.query('reset role');
const rpc=async(fn,args=[],c=db)=>(await q('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') value',args,c)).value;
const profile=(c=db)=>rpc('vk_get_profile',[],c);
const events=seed=>{let seen=new Set();return makeChallenge(seed).filter(s=>!s.finale||(!seen.has(s.round)&&seen.add(s.round))).map(s=>s.finale?{kind:'finale',t:s.target,type:0}:{kind:'hit',id:s.id,t:s.target,type:s.type});};
const legacyEvents=seed=>{let s=seed;const next=()=>s=s*48271%2147483647;return Array.from({length:36},(_,id)=>{const t=2000+id*2000+next()%601-300,type=next()%5;next();next();return{id,t,type};});};
const fTier=s=>s>=3200?'gold':s>=2250?'silver':s>=1300?'bronze':'complete';
const jTier=s=>s>=26000?'gold':s>=18600?'silver':s>=11200?'bronze':'complete';
const amount=(tier,score,version)=>score===0?0:version===1?({gold:200,silver:150,bronze:100,complete:50})[tier]:({gold:100,silver:75,bronze:50,complete:0})[tier];
function fireTrace(seed,tier,zero=false){if(zero)return[];const full=events(seed);for(let i=1;i<=full.length;i++){const e=full.slice(0,i),s=replayScore(seed,e).score;if(s>0&&fTier(s)===tier)return tier==='gold'?full:e;}throw Error('no legal '+tier);}
let junglePilot;for(let seed=1;seed<40;seed++){const p=pilot(seed);if(p.s.status==='completed'&&p.s.score>=26000){junglePilot={seed,...p};break;}}assert(junglePilot);
function jungleTrace(tier,zero=false){const p=junglePilot,n=p.events.filter(e=>e.kind==='photo').length;for(let count=zero?0:1;count<=n;count++){let seen=0;const e=p.events.filter(e=>e.kind!=='photo'||seen++<count),r=replayJ2(p.seed,e,p.t);if(r?.status==='completed'&&(zero?r.score===0:r.score>0&&jTier(r.score)===tier))return {events:e,score:r.score,t:p.t};}throw Error('no legal Jungle '+tier);}
const ageFire=async(token,i,seconds=443)=>{await reset();await db.query("with t as (select clock_timestamp()-$2::int*interval '1 second' s) update vk_private.fireworks_runs set started_at=t.s,expires_at=t.s+interval '12 minutes' from t where token=$1",[token,seconds]);await as(i);};
const ageJ=async(token,i,t)=>{await reset();await db.query("update vk_private.jungle_v2_runs set seed=$1,started_at=clock_timestamp()-$2::int*interval '1 millisecond',expires_at=clock_timestamp()+interval '12 minutes' where token=$3",[junglePilot.seed,t+1000,token]);await as(i);};
const fireComplete=(token,e,c=db)=>rpc('vk_fireworks_v7_complete',[token,JSON.stringify(e)],c);
const jungleComplete=(token,tr,c=db)=>rpc('vk_jungle_v2_complete',[token,JSON.stringify(tr.events),tr.t],c);
const move=async(mid,ms,i)=>{await reset();await db.query("with delta as (select clock_timestamp()-($2::int*interval '1 millisecond')-starts_at d from vk_private.fireworks_v6_matches where id=$1) update vk_private.fireworks_v6_matches set starts_at=starts_at+delta.d,join_deadline=join_deadline+delta.d,created_at=created_at+delta.d from delta where id=$1",[mid,ms]);await db.query("update vk_private.fireworks_runs r set started_at=m.starts_at,expires_at=m.starts_at+interval '12 minutes' from vk_private.fireworks_v6_match_players p join vk_private.fireworks_v6_matches m on m.id=p.match_id where r.token=p.run_token and p.match_id=$1 and r.status='active'",[mid]);await as(i);};
const finishMatch=async(seats,version)=>{
 const mid=seats[0].r.matchId,seed=seats.at(-1).r.seed,e=events(seed);
 for(let round=0;round<9;round++){await move(mid,[40000,82000,130000,172000,220000,262000,310000,352000,400000][round]+100,seats[0].i);
  for(const {i,r} of seats){await as(i);const c=await rpc('vk_fireworks_v7_match_checkpoint',[mid,r.token,round,JSON.stringify(e.filter(x=>x.t<(round+1)*40000))]);assert.equal(c.checkpointStatus,'accepted');}}
 await move(mid,442100,seats[0].i);
 for(const {i,r} of seats){await as(i);const p=await profile(),x=await rpc('vk_fireworks_v7_match_finish',[mid,r.token,JSON.stringify(e)]);assert.equal(x.status,'completed');assert.equal(x.medalRateVersion,version);assert.equal(x.coinsAwarded,amount('gold',x.score,version));assert.equal(x.profile.coins,p.coins+x.coinsAwarded);assert.equal(x.keyAwarded,true);const retry=await rpc('vk_fireworks_v7_match_finish',[mid,r.token,'[]']);assert.equal(retry.status,'already_completed');assert.equal(retry.coinsAwarded,x.coinsAwarded);assert.deepEqual(retry.profile,x.profile);}
};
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
 await db.query('update vk_private.online_settings set fireworks_enabled=true,social_enabled=true,treasure_hunt_enabled=true,fireworks_magic_enabled=true,park_quest_enabled=true,fireworks_v6_enabled=false,fireworks_v7_enabled=false,jungle_v2_enabled=false');
 for(let i=0;i<ids.length;i++){await reset();await db.query('insert into auth.users(id,email,created_at,email_confirmed_at) values($1,$2,now(),now())',[ids[i],'medal-local-'+i+'@example.invalid']);await as(i);await rpc('vk_save_profile',[JSON.stringify({name:'Medal QA '+i,starter:'park'}),[],null]);}
 // Genuine historical protocol V1 and V6 drain tokens minted before rollout.
 await as(0);const f1=await rpc('vk_fireworks_start');assert.equal(f1.status,'started');
 await as(1);const j1=await rpc('vk_jungle_start');assert.equal(j1.status,'started');
 await reset();await db.query('update vk_private.online_settings set fireworks_v6_enabled=true,jungle_v2_enabled=true');
 await as(2);const f6=await rpc('vk_fireworks_v6_start');assert.equal(f6.status,'started');
 await reset();await db.query('update vk_private.online_settings set fireworks_v7_enabled=true');
 // Pre-release completed historical receipts and still active old tokens.
 await as(3);const hf=await rpc('vk_fireworks_v7_start');await ageFire(hf.token,3);const oldF=await fireComplete(hf.token,events(hf.seed));assert.equal(oldF.coinsAwarded,200);
 await as(4);const hj=await rpc('vk_jungle_v2_start');const jt=jungleTrace('silver');await ageJ(hj.token,4,jt.t);const oldJ=await jungleComplete(hj.token,jt);assert.equal(oldJ.coinsAwarded,150);
 await as(5);const af=await rpc('vk_fireworks_v7_start');await as(6);const aj=await rpc('vk_jungle_v2_start');
 const keys=[randomUUID(),randomUUID()];await as(7);const oldM1=await rpc('vk_fireworks_v7_match_join',[keys[0]]);await as(8);const oldM2=await rpc('vk_fireworks_v7_match_join',[keys[1]]);assert.equal(oldM1.matchId,oldM2.matchId);
 await reset();
 // Snapshot all existing data except new server-stamped metadata column.
 const snap=()=>q(`select
 (select jsonb_agg(to_jsonb(p) order by user_id) from vk_private.profiles p) profiles,
 (select jsonb_agg(to_jsonb(f)-'medal_rate_version' order by token) from vk_private.fireworks_runs f) fireworks,
 (select jsonb_agg(to_jsonb(j)-'medal_rate_version' order by token) from vk_private.jungle_v2_runs j) jungle,
 (select jsonb_agg(to_jsonb(m)-'medal_rate_version' order by id) from vk_private.fireworks_v6_matches m) matches,
 (select jsonb_agg(to_jsonb(g) order by user_id) from vk_private.fireworks_progress g) progress,
 (select jsonb_agg(to_jsonb(a) order by user_id,source,earned_day) from vk_private.treasure_bonus_awards a) keys`);
 const before=await snap();await db.query(fs.readFileSync(new URL(migration,base),'utf8'));assert.deepEqual(await snap(),before);
 assert.equal((await q('select minigame_medal_economy_enabled v from vk_private.online_settings')).v,false);
 // Transition gate OFF: new byte-compatible alias and cached old call both
 // still mint old-rate tokens; these also survive activation at old amounts.
 await as(18);assert.equal((await rpc('vk_fireworks_v7_progress')).medalRateVersion,1);
 const tf=await rpc('vk_fireworks_v7_medal_start');assert.equal(tf.status,'started');assert.equal(tf.medalRateVersion,1);
 await as(19);const tj=await rpc('vk_jungle_v2_start');assert.equal(tj.status,'started');assert.equal(tj.medalRateVersion,1);
 assert.equal((await rpc('vk_jungle_v2_status')).medalRateVersion,1);
 // Native overlapping transactions: both pre-activation starts take a
 // share lock on the settings singleton, so enable must await their commit.
 const race=await Promise.all(Array.from({length:3},async()=>{const c=new Client({connectionString:url.href});await c.connect();return c;}));
 let trf,trj;
 try{
  await Promise.all(race.slice(0,2).map(c=>c.query('begin')));await as(20,race[0]);await as(21,race[1]);
  trf=await rpc('vk_fireworks_v7_medal_start',[],race[0]);trj=await rpc('vk_jungle_v2_medal_start',[],race[1]);
  assert.equal(trf.medalRateVersion,1);assert.equal(trj.medalRateVersion,1);
  await reset();const activation=db.query('update vk_private.online_settings set minigame_medal_economy_enabled=true where id');await new Promise(r=>setTimeout(r,120));
  const blocked=(await q("select count(*)::int n from pg_stat_activity where wait_event_type='Lock' and query like 'update vk_private.online_settings set minigame_medal_economy_enabled=true%'",[],race[2])).n;assert.equal(blocked,1);
  await Promise.all(race.slice(0,2).map(c=>c.query('commit')));await activation;
 }finally{await Promise.all(race.slice(0,2).map(c=>c.query('rollback').catch(()=>{})));await Promise.all(race.map(c=>c.end()));}
 await as(20);assert.equal((await rpc('vk_fireworks_v7_start')).token,trf.token);assert.equal((await rpc('vk_fireworks_v7_abort',[trf.token])).status,'aborted');
 await as(21);assert.equal((await rpc('vk_jungle_v2_start')).token,trj.token);assert.equal((await rpc('vk_jungle_v2_abort',[trj.token])).status,'aborted');
 console.log('PASS actual gate activation blocked behind concurrent Fireworks and Jungle starts; both grandfathered');
 await as(18);assert.equal((await rpc('vk_fireworks_v7_progress')).medalRateVersion,2);await ageFire(tf.token,18);const tfDone=await fireComplete(tf.token,events(tf.seed));assert.equal(tfDone.medalRateVersion,1);assert.equal(tfDone.coinsAwarded,200);
 await as(19);assert.equal((await rpc('vk_jungle_v2_status')).medalRateVersion,2);await ageJ(tj.token,19,jt.t);const tjDone=await jungleComplete(tj.token,jt);assert.equal(tjDone.medalRateVersion,1);assert.equal(tjDone.coinsAwarded,150);
 console.log('PASS transitional gate default OFF; both client paths old schedule until locked activation; transitional tokens grandfathered');
 // Old wrappers are drain-only; archive start gates still block fresh starts.
 await as(9);
 assert.equal((await rpc('vk_fireworks_v7_start')).status,'active_other_version');
 assert.equal((await rpc('vk_fireworks_v7_match_join',[randomUUID()])).status,'active_other_version');
 assert.equal((await rpc('vk_jungle_v2_start')).status,'disabled');
 assert.equal((await rpc('vk_fireworks_v6_start')).status,'active_other_version');
 assert.equal((await rpc('vk_fireworks_v6_match_join',[randomUUID()])).status,'active_other_version');
 assert.equal((await rpc('vk_fireworks_start')).status,'active_other_version');
 assert.equal((await rpc('vk_jungle_start')).status,'upgrade_required');
 await reset();await db.query('update vk_private.online_settings set fireworks_v7_enabled=false,jungle_v2_enabled=false');await as(9);
 assert.equal((await rpc('vk_fireworks_v6_start')).status,'active_other_version');assert.equal((await rpc('vk_fireworks_v6_match_join',[randomUUID()])).status,'active_other_version');assert.equal((await rpc('vk_jungle_start')).status,'upgrade_required');
 await reset();await db.query('update vk_private.online_settings set fireworks_v7_enabled=true,jungle_v2_enabled=true');
 // Historical receipt retry preserves original amounts and balances.
 await as(3);const rf=await fireComplete(hf.token,[]);assert.equal(rf.status,'already_completed');assert.equal(rf.coinsAwarded,200);assert.equal(rf.medalRateVersion,1);assert.deepEqual(rf.profile,oldF.profile);assert.equal(rf.coins,200);
 await as(4);const rj=await jungleComplete(hj.token,{events:[],t:0});assert.equal(rj.status,'already_completed');assert.equal(rj.coinsAwarded,150);assert.equal(rj.medalRateVersion,1);assert.deepEqual(rj.profile,oldJ.profile);
 // Old active token can be resumed by cached or new clients, always paid old.
 await as(5);assert.equal((await rpc('vk_fireworks_v7_start')).token,af.token);assert.equal((await rpc('vk_fireworks_v7_medal_start')).token,af.token);
 await ageFire(af.token,5);const fOld=await fireComplete(af.token,fireTrace(af.seed,'complete'));assert.equal(fOld.coinsAwarded,50);assert.equal(fOld.coins,50);assert.equal(fOld.medalRateVersion,1);
 await as(6);assert.equal((await rpc('vk_jungle_v2_start')).token,aj.token);assert.equal((await rpc('vk_jungle_v2_medal_start')).token,aj.token);
 await ageJ(aj.token,6,jt.t);const jOld=await jungleComplete(aj.token,jt);assert.equal(jOld.coinsAwarded,150);assert.equal(jOld.medalRateVersion,1);
 // New join cannot join the old match; old waiting/playing members drain.
 await as(9);const newM1=await rpc('vk_fireworks_v7_medal_match_join',[randomUUID()]);assert.notEqual(newM1.matchId,oldM1.matchId);
 await as(10);const newM2=await rpc('vk_fireworks_v7_medal_match_join',[randomUUID()]);assert.equal(newM1.matchId,newM2.matchId);
 await as(7);assert.equal((await rpc('vk_fireworks_v7_match_join',[keys[0]])).matchId,oldM1.matchId);assert.equal((await rpc('vk_fireworks_v7_medal_match_join',[keys[0]])).matchId,oldM1.matchId);
 await as(9);assert.equal((await rpc('vk_fireworks_v7_match_join',[randomUUID()])).status,'active_other_version');
 await finishMatch([{i:7,r:oldM1},{i:8,r:oldM2}],1);
 await finishMatch([{i:9,r:newM1},{i:10,r:newM2}],2);
 console.log('PASS old active and historical receipts, cached fresh start denied, grandfathered shared match tokens minted after rollout, new multiplayer exact gold100, no cross-join');
 // New solo V7 all tiers plus zero. Existing magic/hat/medal/key counters persist.
 for(const [i,tier,zero] of [[11,'complete',false],[12,'bronze',false],[13,'silver',false],[14,'gold',false],[15,'complete',true]]){
  await as(i);const p=await profile(),s=await rpc('vk_fireworks_v7_medal_start');assert.equal(s.status,'started');assert.equal((await rpc('vk_fireworks_v7_start')).status,'active_other_version');
  const e=fireTrace(s.seed,tier,zero);assert.equal((await fireComplete(s.token,e)).status,'too_early');await ageFire(s.token,i);
  const r=await fireComplete(s.token,e);assert.equal(r.status,'completed');assert.equal(r.tier,tier);assert.equal(r.medalRateVersion,2);assert.equal(r.coinsAwarded,amount(tier,r.score,2));assert.equal(r.coins,r.coinsAwarded);assert.equal(r.profile.coins,p.coins+r.coinsAwarded);
  assert.equal(r.profile.pins.includes('castle-fireworks-game-pin'),true);assert.equal(r.keyAwarded,tier==='gold');assert.equal(r.progress.hatQualifyingShows,tier==='gold'?1:0);assert.equal(r.progress.magicGoldStreak,tier==='gold'?1:0);
  const retry=await fireComplete(s.token,[]);assert.equal(retry.status,'already_completed');assert.deepEqual(retry.profile,r.profile);assert.equal(retry.coinsAwarded,r.coinsAwarded);
  console.log('PASS new Fireworks',tier,r.score,r.coinsAwarded);
 }
 // All V2 tiers from exact legal full route trace, same old progression.
 for(const [i,tier,zero] of [[11,'complete',false],[12,'bronze',false],[13,'silver',false],[14,'gold',false],[15,'complete',true]]){
  await as(i);const p=await profile(),s=await rpc('vk_jungle_v2_medal_start');assert.equal(s.status,'started');assert.equal((await rpc('vk_jungle_v2_start')).status,'disabled');
  const tr=jungleTrace(tier,zero);assert.equal((await jungleComplete(s.token,tr)).status,'too_early');await ageJ(s.token,i,tr.t);
  const r=await jungleComplete(s.token,tr);assert.equal(r.status,'completed');assert.equal(jTier(r.score),tier);assert.equal(r.score,tr.score);assert.equal(r.medalRateVersion,2);assert.equal(r.coinsAwarded,amount(tier,r.score,2));assert.equal(r.profile.coins,p.coins+r.coinsAwarded);
  assert.equal(r.firstPinAwarded,!zero);assert.equal(r.keyAwarded,true); // unchanged existing V2 eligibility
  const retry=await jungleComplete(s.token,{events:[],t:0});assert.equal(retry.status,'already_completed');assert.deepEqual(retry.profile,r.profile);assert.equal(retry.coinsAwarded,r.coinsAwarded);
  console.log('PASS new Jungle V2',tier,r.score,r.coinsAwarded);
 }
 // Optional exact combined V3 source + real rendered browser trace.
 if(process.env.VK_V3_TRACE){
  const tr=JSON.parse(fs.readFileSync(process.env.VK_V3_TRACE,'utf8')).receipt;
  assert(Array.isArray(tr.events)&&tr.events.length>0&&tr.ticks>0);
  await reset();await db.query('update vk_private.online_settings set jungle_safari_ranked_v3_enabled=true');
  // Current V2 previously earned the shared Safari daily key. Age only
  // synthetic prior attempt timestamps, not the daily award marker itself.
  await db.query("update vk_private.jungle_v2_runs set started_at=started_at-interval '8 minutes',ended_at=clock_timestamp()-interval '4 minutes' where user_id=$1 and status='completed'",[ids[14]]);
  await as(14);const v3=await rpc('vk_jungle_safari_v3_start',[390/844]);assert.equal(v3.status,'started');
  assert.equal((await rpc('vk_jungle_v2_medal_start')).status,'legacy_active');
  assert.equal((await rpc('vk_jungle_safari_v3_complete',[v3.token,JSON.stringify(tr.events),tr.ticks])).status,'too_early');
  await reset();await db.query("update vk_private.jungle_safari_ranked_v3_runs set started_at=clock_timestamp()-$2::int*interval '50 milliseconds'-interval '2 seconds',expires_at=clock_timestamp()+interval '12 minutes' where token=$1",[v3.token,tr.ticks]);await as(14);
  const beforeV3=await profile(),v3done=await rpc('vk_jungle_safari_v3_complete',[v3.token,JSON.stringify(tr.events),tr.ticks]);assert.equal(v3done.status,'completed');assert.equal(v3done.score,tr.data.score);assert.equal(v3done.coinsAwarded,100);assert.equal(v3done.keyAwarded,false);assert.equal(v3done.firstPinAwarded,false);assert.equal(v3done.profile.coins,beforeV3.coins+100);
  const crossCooldown=await rpc('vk_jungle_v2_medal_start');assert.equal(crossCooldown.status,'cooldown');assert(crossCooldown.remainingSeconds>=1&&crossCooldown.remainingSeconds<=10);
  await reset();await db.query("update vk_private.jungle_safari_ranked_v3_runs set ended_at=clock_timestamp()-interval '12 seconds' where token=$1",[v3.token]);await as(14);const crossNext=await rpc('vk_jungle_v2_medal_start');assert.equal(crossNext.status,'started');assert.equal((await rpc('vk_jungle_v2_abort',[crossNext.token])).status,'aborted');
  await as(18);const v2=await rpc('vk_jungle_v2_medal_start');assert.equal(v2.status,'started');assert.equal((await rpc('vk_jungle_safari_v3_start',[1.6])).status,'busy');
  const vt=jungleTrace('complete');await ageJ(v2.token,18,vt.t);const v2done=await jungleComplete(v2.token,vt);assert.equal(v2done.status,'completed');assert.equal(v2done.coinsAwarded,0);assert.equal(v2done.keyAwarded,true);
  await reset();assert.equal((await q("select count(*)::int n from vk_private.treasure_bonus_awards where user_id=$1 and source='safari'",[ids[14]])).n,1);
  console.log('PASS real rendered V3 trace after V2, 100 coins and no duplicate shared key; both orders of cross-protocol active start refusal, shared cooldown, active V2 completion preserved');
 }
 // Exact legacy V1 and V6 archived drain unchanged.
 await ageFire(f1.token,0,76);const v1=await rpc('vk_fireworks_complete',[f1.token,JSON.stringify(legacyEvents(f1.seed))]);assert.equal(v1.status,'completed');assert.equal(v1.coinsAwarded,100);assert.equal(v1.score,36000);
 await ageFire(f6.token,2);const v6=await rpc('vk_fireworks_v6_complete',[f6.token,JSON.stringify(makeV6(f6.seed).map(s=>({kind:'hit',id:s.id,t:s.target,type:s.type})))]);assert.equal(v6.status,'completed');assert.equal(v6.coinsAwarded,100);
 await reset();await db.query("update vk_private.jungle_runs set started_at=clock_timestamp()-interval '211 seconds',expires_at=clock_timestamp()+interval '12 minutes' where token=$1",[j1.token]);await as(1);const oldJ1=await rpc('vk_jungle_complete',[j1.token,JSON.stringify(perfectJ1(j1.seed))]);assert.equal(oldJ1.status,'completed');assert.equal(oldJ1.coinsAwarded,200);assert.equal(oldJ1.score,45000);
 // Repeated simultaneous start + completion still one token/payment.
 await as(16);const n=await rpc('vk_fireworks_v7_medal_start');assert.equal(n.status,'started');const ev=events(n.seed);await ageFire(n.token,16);
 const cs=await Promise.all(Array.from({length:3},async()=>{const c=new Client({connectionString:url.href});await c.connect();return c;}));
 try{await reset();await db.query('begin');await q('select user_id from vk_private.profiles where user_id=$1 for update',[ids[16]]);await Promise.all(cs.map(c=>as(16,c)));const tasks=cs.map(c=>fireComplete(n.token,ev,c));await new Promise(r=>setTimeout(r,100));
  assert.equal((await q("select count(*)::int n from pg_stat_activity where wait_event_type='Lock' and query like 'select public.vk_fireworks_v7_complete%'")).n,3);await db.query('commit');const rs=await Promise.all(tasks);assert.deepEqual(rs.map(r=>r.status).sort(),['already_completed','already_completed','completed']);assert(rs.every(r=>r.profile.coins===350&&r.coinsAwarded===100));
 }finally{await reset();await db.query('rollback').catch(()=>{});await Promise.all(cs.map(c=>c.end()));}
 // Existing Welcome quest still records positive low-score show even if coin zero.
 await as(17);const s=await rpc('vk_fireworks_v7_medal_start');
 await reset();await db.query("insert into vk_private.park_quest(user_id,stage,entered_at,hotdog_done) values($1,2,now()-interval '1 hour',true)",[ids[17]]);
 await ageFire(s.token,17);const low=await fireComplete(s.token,fireTrace(s.seed,'complete'));assert.equal(low.coinsAwarded,0);assert.equal((await rpc('vk_park_quest_progress')).ready,true);
 // New endpoints and private helper not exposed to anonymous or unauthenticated.
 await as(18,db,'anon');await assert.rejects(rpc('vk_fireworks_v7_medal_start'),/permission denied/);await assert.rejects(rpc('vk_jungle_v2_medal_start'),/permission denied/);
 await as(18,db,'authenticated',true);await assert.rejects(rpc('vk_fireworks_v7_medal_start'),/registered account/i);await assert.rejects(rpc('vk_jungle_v2_medal_start'),/registered account/i);
 await as(18);await assert.rejects(db.query("select vk_private.minigame_medal_coins('gold',3200,1::smallint)"),/permission denied/);
 console.log('PASS archived V1/V6 drains, concurrency, quest/progression and ACL unchanged');
 console.log('ALL NATIVE MEDAL ECONOMY TESTS PASSED');
}finally{await db.end();}
