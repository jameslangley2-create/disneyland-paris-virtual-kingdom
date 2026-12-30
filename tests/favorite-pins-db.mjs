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
await db.exec(await readFile(new URL('../supabase/migrations/20261230193637_fireworks_perfect_leaderboard.sql',import.meta.url),'utf8'));
const first=async(sql,args=[])=> (await db.query(sql,args)).rows[0];
const rpc=async(fn,args=[])=> (await first('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).value;
async function impersonate(id,role='authenticated',anon=false){await db.exec('reset role;set role '+role+';');await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false)",[id,String(anon)]);}
const save=(name,pins=[])=>rpc('vk_save_profile',[JSON.stringify({starter:'park',name,hairStyle:'classic'}),pins,null]);
const sync=(zone='esplanade',position={x:0,y:0,z:110})=>rpc('vk_social_sync',[zone,JSON.stringify(position),0,false]);
const get=id=>rpc('vk_social_peer_profile',[id]);const favorite=ids=>rpc('vk_set_favorite_pins',[ids]);const profile=()=>rpc('vk_get_profile');
await db.exec('update vk_private.online_settings set social_enabled=true');await impersonate(A);await save('Guest Alpha');const a=(await sync()).self;await impersonate(B);await save('Guest Beta');const b=(await sync('esplanade',{x:2,y:0,z:110})).self;
const ids=['castle-pin','fireworks-pin','caseys-hotdog-pin','cafe-pin','gifts-pin','bakery-pin','main-street-usa-pin'];await db.exec('reset role');await db.query('update vk_private.profiles set pins=$2,displayed_pins=$3,active_pin=$4,coins=321,owned_items=$2 where user_id=$1',[B,ids,ids.slice(0,6),ids[0]]);
const migration=process.env.FAVORITE_MIGRATION?new URL(process.env.FAVORITE_MIGRATION):new URL('../supabase/migrations/20261230200403_favorite_pins.sql',import.meta.url);await db.exec(await readFile(migration,'utf8'));
await impersonate(B);let p=await profile();assert.deepEqual(p.favoritePins,ids.slice(0,5));assert.deepEqual(p.displayedPins,ids.slice(0,6));assert.equal(p.coins,321);
const selection=[ids[6],ids[3],ids[0]];let r=await favorite(selection);assert.equal(r.status,'saved');assert.deepEqual(r.profile.favoritePins,selection);assert.deepEqual(r.profile.displayedPins,p.displayedPins);assert.equal(r.profile.version,p.version+1);assert.equal(r.profile.coins,p.coins);
assert.equal((await favorite(selection)).profile.version,r.profile.version);assert.equal((await favorite([...selection,selection[0]])).status,'invalid');assert.equal((await favorite(ids.slice(0,6))).status,'invalid');assert.equal((await favorite(['not-owned'])).status,'unowned');assert.equal((await favorite([null])).status,'invalid');assert.deepEqual((await profile()).favoritePins,selection);
await save('Guest Beta',[ids[1],ids[2]]);assert.deepEqual((await profile()).favoritePins,selection);assert.deepEqual((await profile()).displayedPins,[ids[1],ids[2]]);
await sync('esplanade',{x:2,y:0,z:110});await impersonate(A);await sync();let peer=await get(b.id);assert.equal(peer.status,'ok');assert.deepEqual(peer.favoritePins,selection);assert.deepEqual(Object.keys(peer).sort(),['displayedPins','favoritePins','id','look','nickname','status']);assert(!('coins' in peer)&&!('email' in peer)&&!('pins' in peer)&&!('ownedItems' in peer));assert.equal((await get(a.id)).status,'not_found');assert.equal((await favorite(selection)).status,'unowned');
await impersonate(B);r=await favorite([]);assert.equal(r.status,'saved');assert.deepEqual(r.profile.favoritePins,[]);await save('Guest Beta',[ids[0]]);assert.deepEqual((await profile()).favoritePins,[]);await sync('esplanade',{x:2,y:0,z:110});await impersonate(A);await sync();assert.deepEqual((await get(b.id)).favoritePins,[]);
await impersonate(B);await favorite(selection);await sync('esplanade',{x:2,y:0,z:110});await db.exec('reset role');await db.query('insert into vk_private.social_blocks(blocker,blocked) values($1,$2)',[B,A]);await impersonate(A);assert.equal((await get(b.id)).status,'not_found');await db.exec('reset role');await db.query('delete from vk_private.social_blocks where blocker=$1 and blocked=$2',[B,A]);await db.query("update vk_private.social_presence set updated_at=now()-interval '19 sec' where user_id=$1",[B]);await impersonate(A);assert.equal((await get(b.id)).status,'not_found');await impersonate(B);await sync('esplanade',{x:2,y:0,z:110});await db.exec('reset role');await db.query('update vk_private.profiles set suspended_at=now() where user_id=$1',[B]);await impersonate(A);assert.equal((await get(b.id)).status,'not_found');await impersonate(B);await assert.rejects(favorite([]),/suspended/);
await db.exec('reset role');assert.equal((await first("select has_function_privilege('anon','public.vk_set_favorite_pins(text[])','execute') permitted")).permitted,false);assert.equal((await first("select has_table_privilege('authenticated','vk_private.profiles','select') permitted")).permitted,false);await impersonate(A,'authenticated',true);await assert.rejects(favorite([]),/registered account/);await db.close();console.log('PASS favorites SQL: backfill, owned-only five, distinct/order, explicit empty, no lanyard/currency changes, old save, same-zone public projection, block/stale/suspension/auth/ACL');
