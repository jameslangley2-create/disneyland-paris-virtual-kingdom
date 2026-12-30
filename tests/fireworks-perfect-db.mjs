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
 create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz,aud text,role text,updated_at timestamptz);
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

for(const f of ['20261230155535_pirates_treasure_room.sql','20261230172504_jungle_cruise_photo_safari.sql','20261230172525_jungle_cruise_dock_social.sql','20261230181810_anniversary_timed_pin_collection.sql'])await db.exec(await readFile(new URL('../supabase/migrations/'+f,import.meta.url),'utf8'));

await db.exec(await readFile(new URL('../supabase/migrations/20261230185508_caseys_food_challenge.sql',import.meta.url),'utf8'));
const first=async(sql,args=[])=> (await db.query(sql,args)).rows[0];
const rpc=async(fn,args=[])=> (await first('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).value;
const impersonate=async(user,role='authenticated',anonymous=false)=>{await db.exec('reset role;set role '+role);await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false)",[user,String(anonymous)]);};
await db.exec('update vk_private.online_settings set fireworks_enabled=true,social_enabled=true');
const save=async(u,n)=>{await impersonate(u);await rpc('vk_save_profile',[JSON.stringify({starter:'park',name:n}),[],null]);};await save(A,'Alpha QA');await save(B,'Beta QA');await save(C,'Gamma QA');
function events(seed,count=36){let s=seed;const next=()=>s=s*48271%2147483647;return Array.from({length:count},(_,id)=>{const t=2000+id*2000+next()%601-300,type=next()%5;next();next();return {id,t,type};});}
async function start(u){await db.exec('reset role');await db.query("update vk_private.fireworks_runs set ended_at=ended_at-interval '16 sec',started_at=started_at-interval '16 sec',expires_at=expires_at-interval '16 sec' where user_id=$1 and status<>'active'",[u]);await impersonate(u);const r=await rpc('vk_fireworks_start');assert.equal(r.status,'started');return r;}
async function age(r,u){await db.exec('reset role');await db.query("with t as (select clock_timestamp()-interval '76 seconds' as started) update vk_private.fireworks_runs set started_at=t.started,expires_at=t.started+interval '12 minutes' from t where token=$1",[r.token]);await impersonate(u);}
async function finish(r,n=36){return rpc('vk_fireworks_complete',[r.token,JSON.stringify(events(r.seed,n))]);}
async function play(u,n=36){const r=await start(u);await age(r,u);const done=await finish(r,n);assert.equal(done.status,'completed');return {r,done};}
await play(A);await play(A,25);await play(B);await db.exec('reset role');
const migration=process.env.PERFECT_MIGRATION?new URL(process.env.PERFECT_MIGRATION):new URL('../supabase/migrations/20261230193637_fireworks_perfect_leaderboard.sql',import.meta.url);await db.exec(await readFile(migration,'utf8'));
const board=()=>rpc('vk_fireworks_perfect_leaderboard');await impersonate(A);let rows=await board();assert.equal(rows.length,2);assert.deepEqual(rows.map(x=>x.perfectShows),[1,1]);assert.deepEqual(Object.keys(rows[0]).sort(),['id','nickname','perfectShows','rank']);assert.notEqual(rows[0].id,A);assert.notEqual(rows[1].id,B);
const run=await start(A);assert.equal((await finish(run)).status,'too_early');await age(run,A);const done=await finish(run);assert.equal(done.status,'completed');assert.equal(done.score,36000);const dup=await finish(run);assert.equal(dup.status,'already_completed');assert.equal((await board())[0].perfectShows,2);assert.equal((await board())[0].nickname,'Alpha QA');
await play(A,30);assert.equal((await board())[0].perfectShows,2);const abort=await start(A);await rpc('vk_fireworks_abort',[abort.token]);assert.equal((await board())[0].perfectShows,2);
const expired=await start(A);await db.exec('reset role');await db.query("update vk_private.fireworks_runs set started_at=clock_timestamp()-interval '20 minutes',expires_at=clock_timestamp()-interval '8 minutes' where token=$1",[expired.token]);await impersonate(A);assert.equal((await finish(expired)).status,'expired');assert.equal((await board())[0].perfectShows,2);
await play(B);await play(B);await impersonate(A);rows=await board();assert.deepEqual(rows.map(x=>[x.nickname,x.perfectShows]),[['Beta QA',3],['Alpha QA',2]]);
await db.exec('reset role');await db.query("delete from vk_private.fireworks_runs where user_id=$1 and status='completed'",[B]);await impersonate(A);assert.equal((await board())[0].perfectShows,3);assert.equal((await rpc('vk_fireworks_leaderboard'))[0].score,36000);
await db.exec('reset role');await db.query('update vk_private.profiles set suspended_at=now() where user_id=$1',[B]);await impersonate(A);assert.deepEqual((await board()).map(x=>x.nickname),['Alpha QA']);
await db.exec('reset role');await db.query('update vk_private.profiles set suspended_at=null where user_id=$1',[B]);await db.exec('reset role');await db.query('insert into vk_private.social_players(user_id) values($1),($2) on conflict do nothing',[A,B]);await db.query('insert into vk_private.social_blocks(blocker,blocked) values($1,$2)',[A,B]);await impersonate(A);assert.deepEqual((await board()).map(x=>x.nickname),['Alpha QA']);
await db.exec('reset role');assert.equal((await first("select has_function_privilege('anon','public.vk_fireworks_perfect_leaderboard()','execute') allowed")).allowed,false);assert.equal((await first("select has_table_privilege('authenticated','vk_private.fireworks_perfect_totals','select') allowed")).allowed,false);await impersonate(A,'authenticated',true);await assert.rejects(board(),/registered account/);await db.close();console.log('PASS lifetime count: historical backfill, verified perfect, duplicate retry, imperfect/abort/expiry excluded, ranking independent from streak, retention survives, privacy/block/suspension and ACL');
