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

await db.exec(await readFile(new URL('../supabase/migrations/20261230155535_pirates_treasure_room.sql',import.meta.url),'utf8'));
const migration=process.env.JUNGLE_MIGRATION||'../supabase/migrations/20261230172504_jungle_cruise_photo_safari.sql';
await db.exec(await readFile(new URL(migration,import.meta.url),'utf8'));
await db.exec(await readFile(new URL('../supabase/migrations/20261230172525_jungle_cruise_dock_social.sql',import.meta.url),'utf8'));
assert.equal((await first("select vk_private.social_valid_position('jungle-cruise-dock','{\"x\":730,\"y\":0,\"z\":13.4}'::jsonb,0) as ok")).ok,true);
assert.equal((await first("select vk_private.social_valid_position('jungle-cruise-dock','{\"x\":743,\"y\":0,\"z\":13.4}'::jsonb,0) as ok")).ok,false);
const {perfect}=await import('./jungle-cruise.mjs');
const {replay}=await import('../models/jungle-cruise/rules.js');
for(let seed=1;seed<31;seed++){
 const events=perfect(seed);const result=await first('select vk_private.jungle_score($1,$2::jsonb) as s',[seed,JSON.stringify(events)]);
 assert.equal(result.s,45000);
 const mistimed=events.filter((_,i)=>i%3);
 const expected=replay(seed,mistimed);
 const out=await first('select vk_private.jungle_score($1,$2::jsonb) as s',[seed,JSON.stringify(mistimed)]);
 assert.equal(out.s,expected&&!expected.stalled?expected.score:null);
 const rowEvents=[...events,{kind:"row",row:0,t:350},{kind:"row",row:1,t:1000}].sort((a,b)=>a.t-b.t);
 const rowExpected=replay(seed,rowEvents);const rowActual=await first('select vk_private.jungle_score($1,$2::jsonb) as s',[seed,JSON.stringify(rowEvents)]);assert.equal(rowActual.s,rowExpected&&!rowExpected.stalled?rowExpected.score:null);

}
await impersonate(A);
await rpc('vk_get_profile');
await rpc('vk_save_profile',[JSON.stringify({starter:'park',name:'Safari QA'}),[],null]);
const before=(await rpc('vk_get_profile')).coins;
let r=await rpc('vk_jungle_start');assert.equal(r.status,'started');
const events=JSON.stringify(perfect(r.seed));
let early=await rpc('vk_jungle_complete',[r.token,events]);assert.equal(early.status,'too_early');
await db.exec('reset role');
await db.query("update vk_private.jungle_runs set started_at=clock_timestamp()-interval '211 seconds' where token=$1",[r.token]);
await impersonate(B);await rpc('vk_get_profile');await rpc('vk_save_profile',[JSON.stringify({starter:'park',name:'Other Skipper'}),[],null]);
assert.equal((await rpc('vk_jungle_complete',[r.token,events])).status,'invalid');
await impersonate(A);
let result=await rpc('vk_jungle_complete',[r.token,events]);assert.equal(result.score,45000);assert.equal(result.coinsAwarded,100);assert.equal(result.profile.coins,before+100);assert.equal(result.firstPinAwarded,true);assert.equal(result.profile.pins.filter(id=>id==="jungle-cruise-safari-pin").length,1);
let retry=await rpc('vk_jungle_complete',[r.token,events]);assert.equal(retry.status,'already_completed');assert.equal(retry.profile.coins,before+100);assert.equal(retry.firstPinAwarded,true);assert.equal(retry.profile.pins.filter(id=>id==="jungle-cruise-safari-pin").length,1);
assert.equal((await rpc('vk_jungle_leaderboard'))[0].score,45000);
assert.equal((await rpc('vk_jungle_start')).status,'cooldown');
await db.exec('reset role');await db.query("update vk_private.jungle_runs set ended_at=clock_timestamp()-interval '11 seconds' where token=$1",[r.token]);await impersonate(A);
r=await rpc('vk_jungle_start');assert.equal(r.status,'started');await db.exec('reset role');await db.query("update vk_private.jungle_runs set started_at=clock_timestamp()-interval '211 seconds' where token=$1",[r.token]);await impersonate(A);
let later=await rpc('vk_jungle_complete',[r.token,JSON.stringify(perfect(r.seed))]);assert.equal(later.firstPinAwarded,false);assert.equal(later.profile.coins,before+200);assert.equal(later.profile.pins.filter(id=>id==="jungle-cruise-safari-pin").length,1);
await db.exec('reset role');await db.query("update vk_private.jungle_runs set ended_at=clock_timestamp()-interval '11 seconds' where token=$1",[r.token]);await impersonate(A);
r=await rpc('vk_jungle_start');assert.equal(r.status,'started');assert.equal((await rpc('vk_jungle_abort',[r.token])).status,'aborted');
await impersonate(B);const zero=await rpc('vk_jungle_start');await db.exec('reset role');await db.query("update vk_private.jungle_runs set started_at=clock_timestamp()-interval '211 seconds' where token=$1",[zero.token]);await impersonate(B);const safeSteering=perfect(zero.seed).filter(e=>e.kind==='steer');const empty=await rpc('vk_jungle_complete',[zero.token,JSON.stringify(safeSteering)]);assert.equal(empty.score,0);assert.equal(empty.coinsAwarded,0);assert.equal(empty.firstPinAwarded,false);assert(!empty.profile.pins.includes('jungle-cruise-safari-pin'));
await db.exec('reset role');await db.exec('set role anon');await assert.rejects(()=>rpc('vk_jungle_start'));
await db.exec('reset role');await db.close();
console.log('Jungle DB: deterministic parity, auth/ownership, time gate, 100 credits, idempotence, leaderboard, abort, cooldown, anon denial passed.');
