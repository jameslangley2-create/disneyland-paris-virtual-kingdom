import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const {PGlite}=await import(process.env.PGLITE_MODULE?pathToFileURL(resolve(process.env.PGLITE_MODULE)).href:'@electric-sql/pglite');
const db=new PGlite();
const A='b8c20000-0000-4000-8000-000000000001',B='b8c20000-0000-4000-8000-000000000002',C='b8c20000-0000-4000-8000-000000000003';
await db.exec(`
 create role anon; create role authenticated;
 create schema auth; create schema realtime;
 create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz);
 insert into auth.users(id,email) values ('${A}','private1@example.com'),('${B}','private2@example.com'),('${C}','private3@example.com');
 create function auth.uid() returns uuid language sql stable as
 $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create function auth.jwt() returns jsonb language sql stable as
 $$select jsonb_build_object('is_anonymous',coalesce(current_setting('request.jwt.claim.is_anonymous',true),'false')='true')$$;
 grant usage on schema auth to anon,authenticated;
 create table realtime.messages(id serial primary key,extension text,payload jsonb);
 create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
 grant usage on schema realtime to authenticated,anon;
 create role service_role;
`);
for(const filename of ['20261229160000_virtual_kingdom_online.sql','20261229164000_virtual_kingdom_admin.sql','20261229184830_virtual_kingdom_multiplayer_rollout_gate.sql','20261229201937_storybook_store_pin.sql','20261229203902_character_master_rewards.sql','20261229220426_private_social_pilot.sql','20261229222149_esmeralda_fortunes.sql','20261229224251_snow_white_ride_rewards.sql','20261229224318_social_fantasyland_bounds.sql','20261229225737_social_avatar_appearance.sql','20261229232106_castle_fireworks.sql','20261229233242_main_street_shop_pins.sql','20261230092956_fireworks_progression.sql','20261230134633_fireworks_reward_participation.sql','20261230134656_open_edition_pin_prices.sql','20261230134902_active_player_count.sql','20261230135125_indoor_social_rooms.sql','20261230135231_public_peer_profile.sql','20261230141912_admin_account_deletion.sql','20261230144441_vmk_buyable_pin_collection.sql','20261230151559_fireworks_champion_hat.sql']){
 await db.exec(await readFile(new URL('../supabase/migrations/'+filename,import.meta.url),'utf8'));
}
const first=async(sql,args=[])=> (await db.query(sql,args)).rows[0];
const rpc=async(fn,args=[])=> (await first('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).value;
const impersonate=async(user,role='authenticated',anon=false)=>{await db.exec('reset role; set role '+role+';');await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false)",[user,String(anon)]);};
const start=()=>rpc('vk_fireworks_start');
const complete=(token,events)=>rpc('vk_fireworks_complete',[token,JSON.stringify(events)]);
const abort=token=>rpc('vk_fireworks_abort',[token]);
const leaderboard=()=>rpc('vk_fireworks_leaderboard');
const profile=()=>rpc('vk_get_profile');
const progress=()=>rpc('vk_fireworks_progress');
const chest=n=>rpc('vk_fireworks_open_chest',[n]);
const save=name=>rpc('vk_save_profile',[JSON.stringify({starter:'park',name}),[],null]);
const buy=id=>rpc('vk_economy_action',['buy_pin',id]);
const reward='castle-fireworks-game-pin',holiday='castle-holiday-pin';
function schedule(seed){
 let s=seed;const next=()=>s=s*48271%2147483647;
 return Array.from({length:36},(_,id)=>{const t=2000+id*2000+next()%601-300,type=next()%5;next();next();return{id,t,type};});
}
async function age(token,seconds,user=A){
 await db.exec('reset role');
 await db.query("with t as (select clock_timestamp()-($2::int*interval '1 second') as started) update vk_private.fireworks_runs set started_at=t.started,expires_at=t.started+interval '12 minutes' from t where token=$1",[token,seconds]);await impersonate(user);
}
async function endCooldown(user=A){
 await db.exec('reset role');await db.query("update vk_private.fireworks_runs set ended_at=ended_at-interval '16 seconds',started_at=started_at-interval '16 seconds',expires_at=expires_at-interval '16 seconds' where user_id=$1 and status<>'active'",[user]);await impersonate(user);
}
const hat='pirate-treasure-hat',style='pirate tricorn',wear='wear:'+hat;
const daily=()=>rpc('vk_pirates_treasure_progress');
const open=n=>rpc('vk_pirates_treasure_open',[n]);
const saveHat=()=>rpc('vk_save_profile',[JSON.stringify({starter:'park',name:'Pirate QA',hat:style}),[],null]);
const buyHat=()=>rpc('vk_economy_action',['buy_clothing',hat]);
const sync=(zone,position)=>rpc('vk_social_sync',[zone,JSON.stringify(position),0,false]);
const {PIRATE_TREASURE_PIN_IDS}=await import('../models/pirates-treasure/protocol.js');
let currentRoll=0;
async function roll(v,user=A){currentRoll=v;await impersonate(user);await db.query("select set_config('pirate.test.roll',$1,false)",[String(v)]);}
async function ranked(n=30,user=A){
 await endCooldown(user);const run=await start();assert.equal(run.status,'started');await age(run.token,76,user);
 let result=await complete(run.token,schedule(run.seed).slice(0,n));assert.equal(result.status,'completed');assert.equal(result.score,n*1000);
 return {run,result};
}
async function priorDay(user,{keys=false,opening=false}={}){
 await db.exec('reset role');
 if(keys)await db.query("update vk_private.fireworks_progress set last_qualifying_key_day=vk_private.london_day(now())-1 where user_id=$1",[user]);
 if(opening)await db.query("update vk_private.pirates_treasure_openings set opening_day=(select coalesce(min(opening_day),vk_private.london_day(now()))-1 from vk_private.pirates_treasure_openings where user_id=$1),opened_at=opened_at-interval '1 day' where user_id=$1 and opening_day=vk_private.london_day(now())",[user]);
 await impersonate(user);
}
try{
 await db.exec('update vk_private.online_settings set fireworks_enabled=true,social_enabled=true');
 await impersonate(A);await save('Pirate QA A');await ranked();await ranked();
 // Two already-earned keys before the new rate limit remain banked.
 assert.equal((await progress()).keys,2);
 await impersonate(C);await save('Pirate QA C');await ranked(30,C);await ranked(30,C);
 // Existing legacy chest pin is preserved; its old spent key is not refunded.
 let old=await chest(1);assert(old.pinAwarded);assert(old.profile.pins.includes('fireworks-treasure-pin'));assert.equal(old.progress.keys,1);
 await impersonate(B);await save('Early Guest B');await ranked(30,B);
 // Simulate the legacy verified score of an account without progression data.
 await db.exec('reset role');await db.query('delete from vk_private.fireworks_progress where user_id=$1',[B]);
 const migration=process.env.PIRATES_MIGRATION?new URL(process.env.PIRATES_MIGRATION):new URL('../supabase/migrations/20261230155535_pirates_treasure_room.sql',import.meta.url);
 await db.exec(await readFile(migration,'utf8'));
 // Compare the current reward pool after the additive expiry/retirement.
 await db.exec(await readFile(new URL('../supabase/migrations/20261230181810_anniversary_timed_pin_collection.sql',import.meta.url),'utf8'));
 await db.exec(await readFile(new URL('../supabase/migrations/20261231145000_retire_three_vmk_pins.sql',import.meta.url),'utf8'));
 // Test actual Europe/London calendar boundaries across summer/winter DST.
 const day=async t=> (await first('select vk_private.london_day($1)::text as day',[t])).day;
 const next=async t=>new Date((await first('select vk_private.london_next_midnight($1) as next',[t])).next).toISOString();
 assert.equal(await day('2026-06-01T23:30:00Z'),'2026-06-02');
 assert.equal(await day('2026-12-01T23:30:00Z'),'2026-12-01');
 assert.equal(await next('2026-03-29T12:00:00Z'),'2026-03-29T23:00:00.000Z');
 assert.equal(await next('2026-10-25T12:00:00Z'),'2026-10-26T00:00:00.000Z');
 assert((await first('select bool_and(v>=0 and v<100) as valid from (select vk_private.pirates_random_below(100) v from generate_series(1,1000)) q')).valid);
 // Verify actual current pool exactly matches exported UI catalogue, not price alone.
 const testPool=(await first('select vk_private.pirates_pin_pool(p) as pins from vk_private.profiles p where user_id=$1',[A])).pins;
 assert.deepEqual([...testPool].sort(),[...PIRATE_TREASURE_PIN_IDS].sort());
 assert((await first("select vk_private.social_valid_position('pirates-treasure-room',$1::jsonb,0) as ok",[JSON.stringify({x:660,y:0,z:0})])).ok);
 assert(!(await first("select vk_private.social_valid_position('pirates-treasure-room',$1::jsonb,0) as ok",[JSON.stringify({x:673,y:0,z:13})])).ok);
 assert(!(await first("select vk_private.social_valid_position('pirates-treasure-room',$1::jsonb,0) as ok",[JSON.stringify({x:660,y:4.1,z:0})])).ok);
 // Deterministic forcing happens ONLY in isolated PGlite. Preserve the real private
 // function's secure UUID rejection sampler in shipped migration.
 await db.exec(`create or replace function vk_private.pirates_random_below(n integer) returns integer language sql volatile set search_path=pg_catalog as $$select case when n=100 then current_setting('pirate.test.roll')::integer else 0 end$$;`);
 await impersonate(A);
 assert.equal((await progress()).keys,2);assert((await progress()).keyEarnedToday);
 let today=await ranked();assert(!today.result.keyAwarded);assert.equal(today.result.progress.keys,2);assert.equal(today.result.coinsAwarded,100);
 let retry=await complete(today.run.token,schedule(today.run.seed));assert(!retry.keyAwarded);assert.equal(retry.progress.keys,2);
 // Even after old history is absent, durable daily marker prevents repeat.
 await db.exec('reset role');await db.query("delete from vk_private.fireworks_runs where user_id=$1 and status='completed'",[A]);await impersonate(A);
 let retained=await ranked();assert(!retained.result.keyAwarded);assert.equal(retained.result.progress.keys,2);
 // Simulated next local day with stored marker yesterday. No pre-award for a lower score.
 await priorDay(A,{keys:true});let lower=await ranked(29);assert(!lower.result.keyAwarded);
 let newDay=await ranked();assert(newDay.result.keyAwarded);assert.equal(newDay.result.progress.keys,3);
 assert(!(await ranked()).result.keyAwarded);
 assert.equal((await chest(2)).status,'invalid');assert.equal((await progress()).keys,3);
 assert.notEqual((await saveHat()).avatar.hat,style);assert.equal((await buyHat()).status,'invalid');
 await roll(79);let firstProgress=await daily();assert.equal(firstProgress.keys,3);assert(firstProgress.available);
 assert.equal((await open(0)).status,'invalid');assert.equal((await open(6)).status,'invalid');assert.equal((await daily()).keys,3);
 const normal=await open(3);assert.equal(normal.status,'opened');assert.deepEqual(normal.reward,{chestNumber:3,kind:'normal',coins:100,pinId:null,wearId:null});assert.equal(normal.progress.keys,2);assert(normal.progress.openedToday&&!normal.progress.available);
 const swapped=await open(5);assert.equal(swapped.status,'already_opened');assert.deepEqual(swapped.reward,normal.reward);assert.equal(swapped.profile.coins,normal.profile.coins);assert.equal(swapped.progress.keys,2);
 // Concurrent duplicate open attempts on the next fixture day; same immutable receipt.
 await priorDay(A,{opening:true});await roll(80);
 const pair=await Promise.all([open(1),open(4)]);assert.deepEqual(pair.map(x=>x.status).sort(),['already_opened','opened']);assert.deepEqual(pair[0].reward,pair[1].reward);assert.equal(pair[0].reward.kind,'rare');assert.equal(pair[0].reward.coins,250);assert(PIRATE_TREASURE_PIN_IDS.includes(pair[0].reward.pinId));assert.equal(pair[0].progress.keys,1);assert.equal(pair[0].profile.pins.filter(x=>x===pair[0].reward.pinId).length,1);
 // Ultra unlock and equip.
 await priorDay(A,{opening:true});await roll(98);const ultra=await open(2);assert.equal(ultra.reward.kind,'ultra');assert.equal(ultra.reward.wearId,hat);assert.equal(ultra.reward.coins,0);assert.equal(ultra.progress.keys,0);assert(ultra.profile.ownedItems.includes(wear));
 assert.equal((await saveHat()).avatar.hat,style);assert.equal((await buyHat()).status,'owned');
 // A fresh key earned after reset cannot produce a second opening until tomorrow.
 await priorDay(A,{keys:true});await ranked();assert.equal((await daily()).keys,1);assert.equal((await open(3)).status,'already_opened');assert.equal((await daily()).keys,1);
 await priorDay(A,{opening:true});await roll(99);let converted=await open(5);assert.equal(converted.reward.kind,'rare');assert.equal(converted.reward.coins,250);assert(converted.reward.pinId&&converted.reward.pinId!==pair[0].reward.pinId);assert.equal(converted.profile.ownedItems.filter(x=>x===wear).length,1);
 // Owned all ordinary pins: rare still pays credits without a duplicate or pin.
 await priorDay(A,{keys:true,opening:true});await ranked();
 await db.exec('reset role');await db.query("update vk_private.profiles set pins=$1,displayed_pins=$2,active_pin=$3,owned_items=array_append($1,$4) where user_id=$5",[PIRATE_TREASURE_PIN_IDS,PIRATE_TREASURE_PIN_IDS.slice(0,15),PIRATE_TREASURE_PIN_IDS[0],wear,A]);
 await roll(97);const exhausted=await open(1);assert.equal(exhausted.reward.kind,'rare');assert.equal(exhausted.reward.coins,250);assert.equal(exhausted.reward.pinId,null);assert.equal(exhausted.progress.keys,0);assert.equal(exhausted.profile.pins.length,PIRATE_TREASURE_PIN_IDS.length);
 // Permanently owned hat remains equipable after a failed or empty game.
 assert.equal((await saveHat()).avatar.hat,style);
 const a=(await sync('pirates-treasure-room',{x:660,y:0,z:0})).self;
 await impersonate(B);await save('Other Guest');assert((await progress()).keyEarnedToday);assert.equal((await daily()).keys,0);assert(!(await ranked(36,B)).result.keyAwarded);assert.equal((await open(5)).status,'no_key');assert.notEqual((await saveHat()).avatar.hat,style);
 await sync('pirates-treasure-room',{x:661,y:0,z:0});
 const publicLook=await rpc('vk_social_peer_profile',[a.id]);assert.equal(publicLook.status,'ok');assert.equal(publicLook.look.hat,style);assert(!('ownedItems'in publicLook));
 // Old C banked key and retired pin stay valid, even during fireworks downtime.
 await db.exec('reset role');await db.exec('update vk_private.online_settings set fireworks_enabled=false');
 await impersonate(C);assert.equal((await daily()).keys,1);assert((await profile()).pins.includes('fireworks-treasure-pin'));assert.equal((await chest(2)).status,'invalid');await roll(0,C);assert.equal((await open(4)).status,'opened');
 assert.equal((await daily()).keys,0);
 await impersonate(A);await assert.rejects(db.exec('select * from vk_private.pirates_treasure_openings'),/permission denied/i);
 await impersonate('', 'anon');await assert.rejects(daily(),/permission denied/i);await assert.rejects(open(1),/permission denied/i);
 console.log('PASS London midnight/DST, legacy balance + same-day marker, durable key cap after pruning, one daily immutable chest, all three outcomes/boundaries, duplicate/parallel, pool exhaustion & no duplicates, owned-only tricorn, shared room/ACL/legacy retirement');
} finally {await db.close();}
