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

const rows=[["motors-gent-top", "outfitStyle", "main street gent", "Main Street Gent waistcoat", 105, "#deca9e"], ["motors-gent-trousers", "bottoms", "main street navy trousers", "Main Street navy trousers", 65, "#253653"], ["motors-gent-boater", "hat", "gent boater", "Gent straw boater", 65, null], ["motors-victorian-top", "outfitStyle", "victorian promenade", "Victorian Promenade jacket", 125, "#28616a"], ["motors-victorian-skirt", "bottoms", "victorian teal skirt", "Victorian teal skirt", 80, "#28616a"], ["motors-victorian-boater", "hat", "victorian boater", "Victorian promenade hat", 65, null], ["motors-dapper-top", "outfitStyle", "dapper day", "Dapper Day striped jacket", 125, "#b62d3b"], ["motors-dapper-trousers", "bottoms", "dapper ivory trousers", "Dapper Day ivory trousers", 70, "#e8ddc3"], ["motors-dapper-boater", "hat", "dapper boater", "Dapper Day red-ribbon boater", 65, null], ["motors-railroad-top", "outfitStyle", "railroad crew", "Railroad Crew overalls top", 110, "#344d70"], ["motors-railroad-trousers", "bottoms", "railroad denim trousers", "Railroad denim trousers", 75, "#344d70"], ["motors-railroad-cap", "hat", "railroad engineer cap", "Railroad engineer cap", 55, null], ["motors-caseys-top", "outfitStyle", "caseys all-star", "Casey's All-Star baseball jersey", 95, "#eadcc4"], ["motors-caseys-trousers", "bottoms", "caseys pinstripe trousers", "Casey's pinstripe trousers", 65, "#eadcc4"], ["motors-caseys-cap", "hat", "caseys baseball cap", "Casey's All-Star cap", 55, null], ["sorcerer-fleece", "outfitStyle", "sorcerer fleece", "Sorcerer's Apprentice fleece jacket", 150, "#e6dfd1"]];
await db.exec('reset role');
await db.exec(await readFile(new URL('../supabase/migrations/20261230200115_main_street_motors_social_and_clothing.sql',import.meta.url),'utf8'));
await db.query('update vk_private.profiles set coins=5000 where user_id=$1',[A]);
const use=async(user,appearance)=>{await impersonate(user);return rpc('vk_save_profile',[JSON.stringify({starter:'park',name:'Motors QA',...appearance}),[],null]);};
const before=await use(B,{outfitStyle:'sorcerer fleece',bottoms:'victorian teal skirt',hat:'gent boater'});
assert.equal(before.avatar.outfitStyle,'varsity');assert.equal(before.avatar.bottoms,'jeans');assert.notEqual(before.avatar.hat,'gent boater');
await impersonate(A);
let sum=0;
for(const [id,slot,style,name,price,color] of rows){
 const res=await rpc('vk_economy_action',['buy_clothing',id]);assert.equal(res.status,'purchased',id);
 sum+=price;assert.equal(res.profile.coins,5000-sum);assert(res.profile.ownedItems.includes('wear:'+id));
 const again=await rpc('vk_economy_action',['buy_clothing',id]);assert.equal(again.status,'owned');assert.equal(again.profile.coins,5000-sum);
}
for(let i=0;i<rows.length;i+=3){
 const look={};for(const [id,slot,style] of rows.slice(i,i+3))look[slot]=style;
 const result=await use(A,look);for(const [slot,style] of Object.entries(look))assert.equal(result.avatar[slot],style);
}
await db.exec('reset role');
const filtered=await first("select vk_private.social_look(jsonb_build_object('outfitStyle','sorcerer fleece','outfit','#e6dfd1','bottoms','victorian teal skirt','trousers','#28616a','hat','gent boater','email','no')) as value");assert.equal(filtered.value.outfitStyle,'sorcerer fleece');assert.equal(filtered.value.bottoms,'victorian teal skirt');assert.equal(filtered.value.hat,'gent boater');assert(!('email' in filtered.value));
const acl=await first("select has_table_privilege('authenticated','vk_private.clothing_catalog','select') as a, has_function_privilege('authenticated','vk_private.social_look(jsonb)','execute') as b");assert(!acl.a&&!acl.b);
await db.close();console.log('PASS 16 canonical clothing items, credit debits and duplicates, ownership-guarded equip, social allowlist, private data not projected and ACL');
