// Isolated local database verification only. Apply exact native migrations to
// PGlite; no production connection, credentials, accounts or data.
import {makeChallenge,replayScore,GOLD_SCORE,HAT_SCORE} from '../models/fireworks/rules-v7.js';
import {FIREWORKS_MAGIC_SCORE} from '../models/pins/fireworks-magic.js';
import {pathToFileURL} from 'node:url';import fs from 'node:fs';import assert from 'node:assert/strict';
const {PGlite}=await import(process.env.PGLITE_MODULE?pathToFileURL(process.env.PGLITE_MODULE).href:'@electric-sql/pglite');const db=new PGlite();
const base=new URL('../supabase/migrations/',import.meta.url),migration=fs.readdirSync(base).find(n=>/^\d{14}_fireworks_magic_pin\.sql$/.test(n));assert(migration,'Magic migration found');
const ids=Array.from({length:6},(_,i)=>'e8070000-0000-4250-8000-'+String(i+1).padStart(12,'0'));const id='fireworks-magic-pin';
const owner=()=>db.exec('reset role');const as=async(i)=>{await db.exec('reset role;set role authenticated');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[ids[i]]);};const q=async(s,a=[]) => (await db.query(s,a)).rows[0];const rpc=async(fn,args=[]) => (await q('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') value',args)).value;
const fullEvents=seed=>{let seen=new Set();return makeChallenge(seed).filter(s=>!s.finale||(!seen.has(s.round)&&seen.add(s.round))).map(s=>s.finale?{kind:'finale',t:s.target,type:0}:{kind:'hit',id:s.id,t:s.target,type:s.type});};
// Build legal exact boundary scores from an ordinary challenge transcript:
// start with a legal flawless prefix and add spaced 2-point late hits.
function exactEvents(seed,target){
 const all=fullEvents(seed),challenge=makeChallenge(seed);let events=[],score=0;
 for(const e of all){
  const next=[...events,e],n=replayScore(seed,next).score;
  if(n>target-12)continue; // skip oversized finale volleys, then keep ordinary hits
  events=next;score=n;
  if(score>=target-36)break;
 }
 let last=events.at(-1)?.t??-1;
 for(const sh of challenge){
  if(score===target)break;if(sh.finale||sh.target<=last)continue;
  const diff=target-score,pts=diff>=6?6:diff>=4?4:2;
  const e={kind:'hit',id:sh.id,t:sh.target+({6:600,4:800,2:1000}[pts]),type:sh.type},next=[...events,e],n=replayScore(seed,next).score;
  if(n===score+pts&&n<=target){events=next;score=n;last=e.t;}
 }
 assert.equal(score,target,'construct exact legal boundary');return events;
}
function lowGoldEvents(seed){return exactEvents(seed,FIREWORKS_MAGIC_SCORE-2);}
function goldEvents(seed){return exactEvents(seed,FIREWORKS_MAGIC_SCORE);}
const age=async(token,i)=>{await owner();await db.query("with t as (select clock_timestamp()-interval '443 seconds' as s) update vk_private.fireworks_runs set started_at=t.s,expires_at=t.s+interval '12 minutes' from t where token=$1",[token]);await as(i);};
const rest=async(i)=>{await owner();await db.query("update vk_private.fireworks_runs set started_at=started_at-interval '20 seconds',expires_at=expires_at-interval '20 seconds',ended_at=ended_at-interval '20 seconds' where user_id=$1 and status<>'active'",[ids[i]]);await as(i);};
async function run(i,kind='gold'){await rest(i);let s=await rpc('vk_fireworks_v7_start');assert.equal(s.status,'started');const events=kind==='gold'?goldEvents(s.seed):kind==='hat'?fullEvents(s.seed):kind==='lowGold'?lowGoldEvents(s.seed):[];await age(s.token,i);const r=await rpc('vk_fireworks_v7_complete',[s.token,JSON.stringify(events)]);assert.equal(r.status,'completed');assert.equal(r.score,replayScore(s.seed,events).score);return {r,s,events};}
const progress=()=>rpc('vk_fireworks_magic_progress');
const sync=(zone,x,z)=>rpc('vk_social_sync',[zone,JSON.stringify({x,y:0,z}),0,false]);
try{
 await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;create schema realtime;
 create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz);
 create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id) on delete cascade);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',false)$$;
 grant usage on schema auth to anon,authenticated;create table realtime.messages(id serial primary key,extension text,payload jsonb);
 create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;grant usage on schema realtime to anon,authenticated;`);
 for(const f of fs.readdirSync(base).filter(n=>n.endsWith('.sql')&&n<=migration).sort()){await db.exec(fs.readFileSync(new URL(f,base),'utf8'));}console.log('Exact native baseline + staged magic migration applied locally');
 assert.equal((await q('select fireworks_magic_enabled v from vk_private.online_settings where id')).v,false);
 await db.exec('update vk_private.online_settings set fireworks_enabled=true,social_enabled=true,fireworks_v6_enabled=true,fireworks_v7_enabled=true where id');
 for(let i=0;i<ids.length;i++){await owner();await db.query('insert into auth.users(id,email,created_at,email_confirmed_at) values($1,$2,now(),now())',[ids[i],'syntheticmagic'+i+'@example.invalid']);await as(i);await rpc('vk_save_profile',[JSON.stringify({name:'QA Mage '+i,starter:'park',hairStyle:'classic'}),[],null]);}
 let r=(await run(0)).r;assert.equal(r.tier,'gold');assert.equal((await progress()).goldStreak,0);assert.equal((await progress()).enabled,false);assert(!r.profile.pins.includes(id));
 await owner();await db.exec('update vk_private.online_settings set fireworks_magic_enabled=true where id');await as(0);
 for(let i=1;i<=2;i++){r=(await run(0)).r;assert.equal(r.tier,'gold');assert.equal(r.score,FIREWORKS_MAGIC_SCORE);assert.equal((await progress()).goldStreak,i);}
 r=(await run(0,'lowGold')).r;assert.equal(r.score,FIREWORKS_MAGIC_SCORE-2);assert.equal(r.tier,'gold');assert.equal((await progress()).goldStreak,0);assert(!r.profile.pins.includes(id));
 await run(0);await rest(0);let started=await rpc('vk_fireworks_v7_start');assert.equal(started.status,'started');await rpc('vk_fireworks_v7_abort',[started.token]);assert.equal((await progress()).goldStreak,0,'started solo abort breaks streak');
 await run(0);await rest(0);started=await rpc('vk_fireworks_v7_start');await owner();await db.query("with t as (select clock_timestamp()-interval '13 minutes' as s) update vk_private.fireworks_runs set started_at=t.s,expires_at=t.s+interval '12 minutes' from t where token=$1",[started.token]);await as(0);assert.equal((await progress()).goldStreak,0,'expired pending attempt reports broken streak');await rpc('vk_fireworks_v7_progress');assert.equal((await progress()).goldStreak,0);
 await run(0);assert.equal((await progress()).goldStreak,1);await rest(0);const m=await rpc('vk_fireworks_v7_match_join',['a7770000-0000-4250-8000-000000000001']);await as(1);const m2=await rpc('vk_fireworks_v7_match_join',['a7770000-0000-4250-8000-000000000002']);assert.equal(m.matchId,m2.matchId);await as(0);await rpc('vk_fireworks_v7_match_leave',[m.matchId,null]);assert.equal((await progress()).goldStreak,1,'pre-start cancellation not counted');await as(1);await rpc('vk_fireworks_v7_match_leave',[m2.matchId,null]);
 // Another shared match starts and is abandoned without allocating a token.
 await rest(0);const m3=await rpc('vk_fireworks_v7_match_join',['a7770000-0000-4250-8000-000000000003']);await as(1);const m4=await rpc('vk_fireworks_v7_match_join',['a7770000-0000-4250-8000-000000000004']);assert.equal(m3.matchId,m4.matchId);await owner();await db.query("with d as (select clock_timestamp()-interval '13 minutes'-starts_at delta from vk_private.fireworks_v6_matches where id=$1) update vk_private.fireworks_v6_matches set starts_at=starts_at+d.delta,created_at=created_at+d.delta,join_deadline=join_deadline+d.delta from d where id=$1",[m3.matchId]);await as(0);assert.equal((await progress()).goldStreak,0);await rpc('vk_fireworks_v7_progress');assert.equal((await progress()).goldStreak,0);await as(1);await rpc('vk_fireworks_v7_progress');
 console.log('PASS gate-off, exact 4,250 qualifying and 4,248 resetting Gold, abort, expiry, pre-start cancellation, absent started multiplayer reset');
 let earned;for(let i=1;i<=5;i++){const out=await run(0);r=out.r;assert.equal((await progress()).goldStreak,i);assert.equal(r.profile.pins.includes(id),i===5);assert(!r.newPins.includes(id),'legacy newPins stays backward compatible');assert.equal(r.magicPinAwarded,i===5);assert(!r.progress.pins.includes(id),'legacy progression pin list stays backward compatible');assert(!r.profile.ownedItems?.includes('wear:fireworks-champion-hat'),'Gold below existing Hat benchmark');if(i===5)earned=out;}
 assert(earned.r.profile.ownedItems.includes(id));assert(!earned.r.profile.displayedPins.includes(id));assert.notEqual(earned.r.profile.activePin,id);
 const duplicate=await rpc('vk_fireworks_v7_complete',[earned.s.token,JSON.stringify(earned.events)]);assert.equal(duplicate.status,'already_completed');assert.equal(duplicate.magicPinAwarded,true);assert(!duplicate.newPins.includes(id));assert.equal(duplicate.profile.pins.filter(x=>x===id).length,1);assert.equal(duplicate.profile.ownedItems.filter(x=>x===id).length,1);assert.equal((await progress()).goldStreak,5);
 // A pre-release 0061 tab may receive the new achievement. Its exact
 // transport must accept both initial completion and receipt retry.
 const currentTransport=await import('../online/fireworks-v7-transport.js');
 const variants=[currentTransport];
 if(process.env.LEGACY_V7_TRANSPORT_MODULE)variants.push(await import(pathToFileURL(process.env.LEGACY_V7_TRANSPORT_MODULE).href));
 for(const [i,variant] of variants.entries()){
  for(const raw of [earned.r,duplicate]){
   const transport=variant.createFireworksV7Transport({enabled:true,rpc:async()=>({data:raw,error:null})});
   const receipt=await transport.complete(earned.s.token,earned.events);
   assert.equal(receipt.status,raw.status);assert.equal(receipt.score,FIREWORKS_MAGIC_SCORE);
   assert(receipt.profile.pins.includes(id));assert(!receipt.newPins.includes(id));if(i===0)assert.equal(receipt.magicPinAwarded,true);
  }
  console.log('PASS '+(i===0?'new':'exact Build 0061')+' transport accepts initial and retry Magic receipts');
 }
 const afterLow=await run(0,'low');assert.equal((await progress()).goldStreak,0);assert(afterLow.r.profile.pins.includes(id),'award permanent after streak reset');
 console.log('PASS five exact consecutive 4,250+, receipt, one idempotent permanent award, no auto-equip, lower score resets only streak');
 // Existing Hat is independent: five high-scoring nonconsecutive shows.
 for(let i=1;i<=5;i++){const h=(await run(2,'hat')).r;assert(h.score>=4800);if(i<5)await run(2,'low');else assert(h.profile.ownedItems.includes('wear:fireworks-champion-hat'));assert(!h.profile.pins.includes(id));}
 console.log('PASS unchanged 4,800+ five-total Champion Hat, separate from Magic streak');
 await as(3);assert.equal((await rpc('vk_fireworks_magic_activate')).status,'locked');await assert.rejects(rpc('vk_fireworks_magic_equip',[true]),/Magic equip unavailable/i);
 await as(0);assert.equal((await rpc('vk_fireworks_magic_activate')).status,'not_equipped');const old=afterLow.r.profile;
 // Seed full legitimate display inventory locally, preserving existing
 // favourites, previous active pin and entire collection while equipping.
 await owner();const full=(await db.query('select id from vk_private.pin_catalog order by id limit 15')).rows.map(r=>r.id);assert.equal(full.length,15);
 await db.query('update vk_private.profiles set pins=array(select distinct k from unnest(pins||$2::text[]) k),owned_items=array(select distinct k from unnest(owned_items||$2::text[]) k),displayed_pins=$2,active_pin=$3,favorite_pins=$4 where user_id=$1',[ids[0],full,full[0],full.slice(0,5)]);
 await as(0);if(fs.existsSync(new URL('20270101043000_explicit_lanyard_trade_offers.sql',base))){const rejected=await rpc('vk_set_trade_offer_pins',[[id]]);assert.equal(rejected.status,'not_tradeable');const eligible=await owner().then(()=>q('select id from vk_private.pin_catalog where id=any($1::text[]) and vk_private.tradeable_pin(id) limit 1',[full]));await as(0);if(eligible?.id){const selected=await rpc('vk_set_trade_offer_pins',[[eligible.id]]);assert.equal(selected.status,'saved');assert.deepEqual(selected.profile.tradeOfferPins,[eligible.id]);console.log('PASS joint Lanyard: explicit offer, bound Magic rejected, preserved through equip');}}const equip=await rpc('vk_get_profile');assert.equal(equip.displayedPins.length,15);assert((await rpc('vk_fireworks_magic_equip',[true])).equipped);assert((await progress()).equipped);assert.deepEqual(await rpc('vk_get_profile'),equip);assert(!(await rpc('vk_fireworks_magic_equip',[false])).equipped);assert.equal((await rpc('vk_fireworks_magic_activate')).status,'not_equipped');assert((await rpc('vk_fireworks_magic_equip',[true])).equipped);assert.deepEqual(await rpc('vk_get_profile'),equip);assert.equal((await rpc('vk_fireworks_magic_activate')).status,'not_available_here');
 await sync('castle-gallery',310,10);assert.equal((await rpc('vk_fireworks_magic_activate')).status,'not_available_here');await sync('park',0,0);const before=await progress();assert.equal(before.cooldownUntil,null);
 const cast=await rpc('vk_fireworks_magic_activate');assert.equal(cast.status,'cast');assert(Date.parse(cast.cooldownUntil)-Date.parse(cast.startedAt)===60000);const again=await rpc('vk_fireworks_magic_activate');assert.equal(again.status,'cooldown');assert.equal(again.cooldownUntil,cast.cooldownUntil);
 await as(1);await sync('park',8,0);const near=await rpc('vk_fireworks_magic_nearby');assert.equal(near.events.length,1);assert.equal(near.events[0].eventId,cast.eventId);assert.notEqual(near.events[0].playerId,ids[0]);assert.deepEqual(Object.keys(near.events[0]).sort(),['eventId','playerId','startedAt']);
 await as(3);await sync('park',25,0);assert.deepEqual((await rpc('vk_fireworks_magic_nearby')).events,[]);await as(4);await sync('esplanade',0,123);assert.deepEqual((await rpc('vk_fireworks_magic_nearby')).events,[]);
 await as(1);await rpc('vk_social_friend',[near.events[0].playerId,'block']);assert.deepEqual((await rpc('vk_fireworks_magic_nearby')).events,[]);
 await owner();const account=await q('select coins,version,pins,owned_items from vk_private.profiles where user_id=$1',[ids[0]]);assert.equal(account.coins,equip.coins);assert.equal(account.version,equip.version);assert.equal(account.pins.filter(x=>x===id).length,1);assert.equal(account.owned_items.filter(x=>x===id).length,1);assert.equal((await q('select count(*)::int n from vk_private.fireworks_magic_casts')).n,1);
 await db.query("update vk_private.fireworks_magic_casts set activated_at=clock_timestamp()-interval '61 seconds' where user_id=$1",[ids[0]]);await as(0);await sync('park',0,0);const cast2=await rpc('vk_fireworks_magic_activate');assert.equal(cast2.status,'cast');assert.notEqual(cast2.eventId,cast.eventId);
 await owner();assert.equal((await q('select count(*)::int n from vk_private.fireworks_magic_casts')).n,1);await db.exec('set role anon');await assert.rejects(rpc('vk_fireworks_magic_activate'),/permission denied/i);await assert.rejects(rpc('vk_fireworks_magic_equip',[true]),/permission denied/i);await assert.rejects(rpc('vk_fireworks_magic_nearby'),/permission denied/i);await as(0);await assert.rejects(db.exec('select * from vk_private.fireworks_magic_casts'),/permission denied/i);
 console.log('PASS owner/equipped/outdoor presence, 60s cooldown, nearby same-zone + block privacy, cosmetic-only zero coin/item/version mutation, anon/private ACL');
}catch(error){console.error(error);process.exitCode=1;}finally{await db.close();}
