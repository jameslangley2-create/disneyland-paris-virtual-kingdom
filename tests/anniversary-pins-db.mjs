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

const ids=['mickey-mouse','minnie-mouse','chip-and-dale','stitch','goofy','donald-duck'].map(n=>'anniversary-25-'+n+'-pin');
const original=await first("select count(*)::int as n from vk_private.pin_catalog");
await db.exec(await readFile(new URL(process.env.ANNIVERSARY_MIGRATION||'../supabase/migrations/20261230181810_anniversary_timed_pin_collection.sql',import.meta.url),'utf8'));
assert.equal((await first("select count(*)::int as n from vk_private.pin_catalog")).n,original.n+6);
const items=(await db.query("select id,price,sale_ends_at from vk_private.pin_catalog where id like 'anniversary-25-%' order by id")).rows;
assert.equal(items.length,6);for(const t of items){assert.equal(t.price,500);assert.equal(new Date(t.sale_ends_at).toISOString(),'2027-01-14T00:00:00.000Z');}
await db.query("update vk_private.pin_catalog set sale_ends_at=clock_timestamp()+interval '1 day' where id=any($1::text[])",[ids]);
await impersonate(A);await rpc('vk_get_profile');await rpc('vk_save_profile',[JSON.stringify({starter:'park',name:'Pin Tester'}),[],null]);
await db.exec('reset role');await db.query('update vk_private.profiles set coins=3500 where user_id=$1',[A]);
await impersonate(A);
let balance=3500;
for(const id of ids){const out=await rpc('vk_economy_action',['buy_pin',id]);balance-=500;assert.equal(out.status,'purchased',id);assert.equal(out.profile.coins,balance);assert(out.profile.pins.includes(id));const repeat=await rpc('vk_economy_action',['buy_pin',id]);assert.equal(repeat.status,'owned');assert.equal(repeat.profile.coins,balance);}
assert.equal(balance,500);
await impersonate(B);const b=await rpc('vk_get_profile');assert.equal((await rpc('vk_economy_action',['buy_pin',ids[0]])).status,'insufficient');
await db.exec('reset role');await db.query("update vk_private.profiles set coins=1000 where user_id=$1",[B]);await db.query("update vk_private.pin_catalog set sale_ends_at=clock_timestamp()-interval '1 second' where id=any($1::text[])",[ids]);await impersonate(B);
let expired=await rpc('vk_economy_action',['buy_pin',ids[0]]);assert.equal(expired.status,'expired');assert.equal(expired.profile.coins,1000);assert(!expired.profile.pins.includes(ids[0]));
await impersonate(A);const retained=await rpc('vk_economy_action',['buy_pin',ids[0]]);assert.equal(retained.status,'owned');assert.equal(retained.profile.pins.filter(id=>ids.includes(id)).length,6);assert.equal(retained.profile.coins,500);
await impersonate(B);const normal=await rpc('vk_economy_action',['buy_pin','castle-pin']);assert.equal(normal.status,'purchased');assert.equal(normal.profile.coins,950);
await db.exec('reset role');await db.exec('set role anon');await assert.rejects(()=>rpc('vk_economy_action',['buy_pin',ids[0]]));
await db.exec('reset role');assert.equal((await first("select count(*)::int as n from vk_private.pin_catalog where id like 'anniversary-25-%' and price=500")).n,6);
await db.close();console.log('PASS real SQL: six purchases, 500 each, duplicate idempotence, insufficient balance, server expiry, permanent ownership, existing purchases, anon denied.');
