import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {pinCatalog} from '../models/pins/catalogue.js';
import {isRetiredPin} from '../models/pins/buyable-collection.js';
const {PGlite}=await import(process.env.PGLITE_MODULE?pathToFileURL(resolve(process.env.PGLITE_MODULE)).href:'@electric-sql/pglite');
const db=new PGlite();
const A='bd510000-0000-4000-8000-000000000001',B='bd510000-0000-4000-8000-000000000002';
try{
 await db.exec(`
  create role anon;create role authenticated;create role service_role;create schema auth;create schema realtime;
  create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz,aud text,role text,updated_at timestamptz);
  insert into auth.users(id,email) values ('${A}','private1@example.com'),('${B}','private2@example.com');
  create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
  create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',coalesce(current_setting('request.jwt.claim.is_anonymous',true),'false')='true')$$;
  grant usage on schema auth to anon,authenticated;
  create table realtime.messages(id serial primary key,extension text,payload jsonb);
  create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
  grant usage on schema realtime to authenticated,anon;
 `);
 const dir=new URL('../supabase/migrations/',import.meta.url), migration='20270101043000_explicit_lanyard_trade_offers.sql';
 for(const f of (await readdir(dir)).filter(n=>n.endsWith('.sql')&&n<migration).sort())await db.exec(await readFile(new URL(f,dir),'utf8'));
 const first=async(sql,args=[])=> (await db.query(sql,args)).rows[0];
 const rpc=async(fn,args=[])=> (await first('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).value;
 const impersonate=async(id,role='authenticated',anon=false)=>{await db.exec('reset role;set role '+role+';');await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false)",[id,String(anon)]);};
 const save=name=>rpc('vk_save_profile',[JSON.stringify({starter:'park',name,hairStyle:'classic'}),[],null]);
 const sync=(position={x:0,y:0,z:110},zone='esplanade')=>rpc('vk_social_sync',[zone,JSON.stringify(position),0,false]);
 const get=id=>rpc('vk_social_peer_profile',[id]), offers=ids=>rpc('vk_set_trade_offer_pins',[ids]), profile=()=>rpc('vk_get_profile'),buy=id=>rpc('vk_economy_action',['buy_pin',id]);
 await db.exec('update vk_private.online_settings set social_enabled=true');
 await impersonate(A);await save('Guest Alpha');const a=(await sync()).self;
 await impersonate(B);await save('Guest Beta');const b=(await sync({x:2,y:0,z:110})).self;
 // Existing account's displayed list may have been auto-populated by purchases.
 const inventory=['castle-pin','fireworks-pin','cafe-pin','gifts-pin','bakery-pin','main-street-usa-pin','character-master-pin'];
 await db.exec('reset role');await db.query('update vk_private.profiles set pins=$2,displayed_pins=$3,favorite_pins=$4,active_pin=$5,coins=321,owned_items=$2 where user_id=$1',[B,inventory,inventory.slice(0,6),inventory.slice(0,4),inventory[0]]);
 await db.exec(await readFile(new URL(migration,dir),'utf8'));
 await impersonate(B);
 const before=await profile();assert.deepEqual(before.tradeOfferPins,[]);assert.deepEqual(before.displayedPins,inventory.slice(0,6));assert.deepEqual(before.favoritePins,inventory.slice(0,4));
 const selection=['gifts-pin','castle-pin','bakery-pin'];let result=await offers(selection);
 assert.equal(result.status,'saved');assert.deepEqual(result.profile.tradeOfferPins,selection);
 for(const k of ['avatar','coins','pins','displayedPins','favoritePins','activePin','ownedItems','discoveries','meetGreetings'])assert.deepEqual(result.profile[k],before[k],k);
 assert.equal(result.profile.version,before.version+1);assert.equal((await offers(selection)).profile.version,result.profile.version);
 assert.equal((await offers(['not-owned'])).status,'unowned');assert.equal((await offers(['character-master-pin'])).status,'not_tradeable');
 assert.equal((await offers([null])).status,'invalid');assert.equal((await offers([selection[0],selection[0]])).status,'invalid');assert.equal((await offers(Array(16).fill('castle-pin'))).status,'invalid');
 assert.deepEqual((await profile()).tradeOfferPins,selection);
 const purchased=await buy('arcade-pin');assert.equal(purchased.status,'purchased');assert.deepEqual(purchased.profile.tradeOfferPins,selection);assert(purchased.profile.displayedPins.includes('arcade-pin'));
 await sync({x:2,y:0,z:110});await impersonate(A);await sync();
 let peer=await get(b.id);assert.equal(peer.status,'ok');assert.deepEqual(peer.tradeOfferPins,selection);assert.deepEqual(peer.displayedPins,selection,"old public display field must be explicit offers only");assert.deepEqual(peer.favoritePins,before.favoritePins);
 assert.deepEqual(Object.keys(peer).sort(),['displayedPins','favoritePins','id','look','nickname','status','tradeOfferPins'].sort());
 assert(!('coins' in peer)&&!('pins' in peer)&&!('ownedItems' in peer)&&!('email' in peer));assert.equal((await get(a.id)).status,'not_found');
 assert.equal((await offers(selection)).status,'unowned');
 // Fill all fifteen slots with valid, distinct currently owned pins and
 // verify exact order and a sixteenth distinct pin's rejection.
 const sixteen=Object.keys(pinCatalog).filter(id=>pinCatalog[id].tradeable&&!isRetiredPin(id)).slice(0,16);
 assert.equal(sixteen.length,16);
 await db.exec('reset role');await db.query('update vk_private.profiles set pins=$2,owned_items=$2 where user_id=$1',[A,sixteen]);
 await impersonate(A);const maximum=await offers(sixteen.slice(0,15));assert.equal(maximum.status,'saved');assert.deepEqual(maximum.profile.tradeOfferPins,sixteen.slice(0,15));
 assert.equal((await offers(sixteen)).status,'invalid');assert.deepEqual((await profile()).tradeOfferPins,sixteen.slice(0,15));
 await offers([]);assert.deepEqual((await profile()).tradeOfferPins,[]);
 // Exercise the actual secure exchange RPC: selected public offers
 // remain owned until both guests have locked and confirmed current terms.
 await db.exec('reset role');await db.exec('update vk_private.online_settings set trading_enabled=true');
 // Give A a single ordinary pin, with no automatic trade intent.
 await db.query("update vk_private.profiles set pins=array['medieval-magic-mickey-knight-pin'],owned_items=array['medieval-magic-mickey-knight-pin'],displayed_pins=array['medieval-magic-mickey-knight-pin'] where user_id=$1",[A]);
 const streamA='cc510000-0000-4000-8000-000000000001',streamB='cc510000-0000-4000-8000-000000000002';
 let seqA=0,seqB=0;
 const heartbeat=async(id)=>{await impersonate(id);return rpc('vk_social_room_sync',[id===A?streamA:streamB,id===A?++seqA:++seqB,'esplanade',JSON.stringify({x:id===A?0:2,y:0,z:110}),0,false]);};
 const trade=async(id,action,t=null,pins=null,peer=null)=>{await impersonate(id);return rpc('vk_pin_trade',[action,t?.id??null,peer,t?.revision??null,pins]);};
 await heartbeat(A);await heartbeat(B);
 await impersonate(A);assert.equal((await offers(['medieval-magic-mickey-knight-pin'])).status,'saved');
 await impersonate(B);assert.deepEqual((await profile()).tradeOfferPins,selection);
 assert.equal((await trade(A,'invite',null,null,b.id)).status,'invited');
 let terms=(await heartbeat(B)).trade;assert(terms);
 assert.equal((await trade(B,'accept',terms)).status,'accepted');
 terms=(await heartbeat(A)).trade;
 assert.equal((await trade(A,'offer',terms,['medieval-magic-mickey-knight-pin'])).status,'updated');
 terms=(await heartbeat(B)).trade;
 assert.equal((await trade(B,'offer',terms,['castle-pin'])).status,'updated');
 terms=(await heartbeat(A)).trade;
 assert.equal((await trade(A,'lock',terms)).status,'locked');
 terms=(await heartbeat(B)).trade;
 assert.equal((await trade(B,'lock',terms)).status,'locked');
 terms=(await heartbeat(A)).trade;
 assert.equal((await trade(A,'confirm',terms)).status,'confirmed');
 // One confirmation cannot change either owner's collection.
 await impersonate(A);assert((await profile()).pins.includes('medieval-magic-mickey-knight-pin'));
 await impersonate(B);assert((await profile()).pins.includes('castle-pin'));assert.deepEqual((await profile()).tradeOfferPins,selection);
 terms=(await heartbeat(B)).trade;const complete=await trade(B,'confirm',terms);assert.equal(complete.status,'completed');
 await impersonate(B);const pruned=await profile();assert.deepEqual(pruned.tradeOfferPins,['gifts-pin','bakery-pin']);assert(!pruned.pins.includes('castle-pin'));assert(pruned.pins.includes('medieval-magic-mickey-knight-pin'));assert(!pruned.favoritePins.includes('castle-pin'));
 await impersonate(A);const received=await profile();assert.deepEqual(received.tradeOfferPins,[]);assert(received.pins.includes('castle-pin'));assert(!received.pins.includes('medieval-magic-mickey-knight-pin'));
 // Received/re-purchased pins do not automatically reappear in offers.
 await impersonate(B);const repurchase=await buy('castle-pin');assert.equal(repurchase.status,'purchased');assert.deepEqual(repurchase.profile.tradeOfferPins,['gifts-pin','bakery-pin'],'repurchase must not restore previous offer');
 await offers([]);assert.deepEqual((await profile()).tradeOfferPins,[]);await sync({x:2,y:0,z:110});await impersonate(A);await sync();
 const emptyPublic=await get(b.id);assert.deepEqual(emptyPublic.tradeOfferPins,[]);assert.deepEqual(emptyPublic.displayedPins,[]);
 await db.exec('reset role');await db.query('insert into vk_private.social_blocks(blocker,blocked) values($1,$2)',[B,A]);await impersonate(A);assert.equal((await get(b.id)).status,'not_found');
 await db.exec('reset role');await db.query('delete from vk_private.social_blocks where blocker=$1 and blocked=$2',[B,A]);await db.query("update vk_private.social_presence set updated_at=now()-interval '19 sec' where user_id=$1",[B]);await impersonate(A);assert.equal((await get(b.id)).status,'not_found');
 await impersonate(B);await sync({x:2,y:0,z:110});await db.exec('reset role');await db.query('update vk_private.profiles set suspended_at=now() where user_id=$1',[B]);await impersonate(A);assert.equal((await get(b.id)).status,'not_found');await impersonate(B);await assert.rejects(offers([]),/suspended/);
 await db.exec('reset role');assert.equal((await first("select has_function_privilege('anon','public.vk_set_trade_offer_pins(text[])','execute') permitted")).permitted,false);assert.equal((await first("select has_table_privilege('authenticated','vk_private.profiles','select') permitted")).permitted,false);
 await impersonate(A,'authenticated',true);await assert.rejects(offers([]),/registered account/);
 console.log('PASS explicit offers: no backfill or autopublish, ownership/tradeability/cap, atomic transfer pruning, privacy/block/TTL, authenticated-only.');
}finally{await db.close();}
