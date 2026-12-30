import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
const {PGlite}=await import(process.env.PGLITE_MODULE?pathToFileURL(resolve(process.env.PGLITE_MODULE)).href:"@electric-sql/pglite");
const db=new PGlite();
const A="b8c20000-0000-4000-8000-000000000001",B="b8c20000-0000-4000-8000-000000000002",C="b8c20000-0000-4000-8000-000000000003";
await db.exec(`
create role anon;create role authenticated;create role service_role;
create schema auth;create schema realtime;
create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz);
insert into auth.users(id,email) values ('${A}','private1@example.com'),('${B}','private2@example.com'),('${C}','private3@example.com');
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',coalesce(current_setting('request.jwt.claim.is_anonymous',true),'false')='true')$$;
grant usage on schema auth to anon,authenticated;
create table realtime.messages(id serial primary key,extension text,payload jsonb);
create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
grant usage on schema realtime to anon,authenticated;grant select,insert on realtime.messages to anon,authenticated;
grant usage on sequence realtime.messages_id_seq to anon,authenticated;
`);
for(const filename of ["20261229160000_virtual_kingdom_online.sql","20261229164000_virtual_kingdom_admin.sql","20261229184830_virtual_kingdom_multiplayer_rollout_gate.sql","20261229220426_private_social_pilot.sql","20261229225737_social_avatar_appearance.sql"]){
 await db.exec(await readFile(new URL("../supabase/migrations/"+filename,import.meta.url),"utf8"));
}
const migration=process.env.PROFILE_MIGRATION?new URL(process.env.PROFILE_MIGRATION):new URL("../supabase/migrations/20261230135231_public_peer_profile.sql",import.meta.url);
await db.exec(await readFile(migration,"utf8"));
const one=async(sql,args=[])=> (await db.query(sql,args)).rows[0];
const rpc=async(fn,args=[])=> (await one("select public."+fn+"("+args.map((_,i)=>"$"+(i+1)).join(",")+") as v",args)).v;
async function impersonate(id,role="authenticated",anon=false){await db.exec("reset role;set role "+role+";");await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false)",[id,String(anon)]);}
const sync=(zone="esplanade",position={x:0,y:0,z:110})=>rpc("vk_social_sync",[zone,JSON.stringify(position),0,false]);
const save=name=>rpc("vk_save_profile",[JSON.stringify({starter:"park",name,hairStyle:"classic"}),[],null]);
const get=id=>rpc("vk_social_peer_profile",[id]);
try{
 await db.exec("update vk_private.online_settings set social_enabled=true");
 await impersonate(A);await save("Guest Alpha");const a=(await sync()).self;
 await impersonate(B);await save("Guest Beta");const b=(await sync("esplanade",{x:2,y:0,z:110})).self;
 await db.exec("reset role");await db.query("update vk_private.profiles set pins=array['castle-pin','fireworks-pin'], displayed_pins=array['castle-pin'], active_pin='castle-pin', coins=42, owned_items=array['castle-pin','fireworks-pin'] where user_id=$1",[B]);
 await impersonate(A);const publicSheet=await get(b.id);
 assert.deepEqual(Object.keys(publicSheet).sort(),["displayedPins","id","look","nickname","status"]);assert.equal(publicSheet.id,b.id);assert.equal(publicSheet.nickname,"Guest Beta");assert.deepEqual(publicSheet.displayedPins,["castle-pin"]);assert.equal(publicSheet.look.hairStyle,"classic");
 assert(!JSON.stringify(publicSheet).includes("fireworks-pin"));assert(!JSON.stringify(publicSheet).includes("private2@example"));assert(!JSON.stringify(publicSheet).includes(B));
 assert.equal((await get(B)).status,"not_found");assert.equal((await get(a.id)).status,"not_found");
 await impersonate("", "anon");await assert.rejects(get(b.id),/permission denied/i);
 await impersonate(A,"authenticated",true);await assert.rejects(get(b.id),/registered account/i);
 await impersonate(A);assert.equal((await rpc("vk_social_friend",[b.id,"block"])).status,"blocked");assert.equal((await get(b.id)).status,"not_found");
 await impersonate(B);assert.equal((await get(a.id)).status,"not_found");
 await db.exec("reset role");await db.query("delete from vk_private.social_blocks where blocker=$1",[A]);
 await impersonate(B);await sync("park",{x:0,y:0,z:10});
 await impersonate(A);assert.equal((await get(b.id)).status,"not_found");
 await impersonate(B);await sync();
 await db.exec("reset role");await db.query("update vk_private.social_presence set updated_at=now()-interval '19 seconds' where user_id=$1",[B]);await impersonate(A);assert.equal((await get(b.id)).status,"not_found");
 await impersonate(B);await sync();
 await db.exec("reset role");await db.query("update vk_private.profiles set suspended_at=now() where user_id=$1",[B]);await impersonate(A);assert.equal((await get(b.id)).status,"not_found");
 console.log("PASS public sheet same-zone and fresh, opaque key, no private fields or unequipped inventory, block in both directions, anon denied, suspended denied");
}finally{await db.close();}
