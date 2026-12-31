// A real PostgreSQL WASM runtime; fake only Supabase's request identity /
// Realtime helper functions, not the profile/economy implementation itself.
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {pinById} from '../models/pins/catalogue.js';
import {buyablePins} from '../models/pins/buyable-collection.js';
import {stores,catalogueFor} from '../ui/shop-catalogue.js';
import {clothing} from '../wardrobe.js';
import {caseysPin} from '../models/caseys/attendant.js';
import {hotelPin} from '../models/hotel-lobby/reception.js';
import {storybookPin} from '../models/storybook/attendant.js';
const {PGlite}=await import(process.env.PGLITE_MODULE?pathToFileURL(resolve(process.env.PGLITE_MODULE)).href:'@electric-sql/pglite');
const db=new PGlite();
const migration=await readFile(new URL('../supabase/migrations/20261229160000_virtual_kingdom_online.sql',import.meta.url),'utf8');
const A='b8c20000-0000-4000-8000-000000000001',B='b8c20000-0000-4000-8000-000000000002';
await db.exec(`
 create role anon; create role authenticated; create role service_role;
 create schema auth; create schema realtime;
 create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz,aud text,role text,updated_at timestamptz);
 insert into auth.users values ('${A}'),('${B}');
 create function auth.uid() returns uuid language sql stable as
 $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create function auth.jwt() returns jsonb language sql stable as
 $$select jsonb_build_object('is_anonymous',coalesce(current_setting('request.jwt.claim.is_anonymous',true),'false')='true')$$;
 grant usage on schema auth to anon,authenticated;
 create table realtime.messages(id serial primary key,extension text,payload jsonb);
 create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
 grant usage on schema realtime to authenticated,anon;
 grant select,insert on realtime.messages to authenticated,anon;
 grant usage on sequence realtime.messages_id_seq to authenticated,anon;
`);
await db.exec(migration);
await db.exec(await readFile(new URL("../supabase/migrations/20261229201937_storybook_store_pin.sql",import.meta.url),"utf8"));
const questMigration=await readFile(new URL("../supabase/migrations/20261229203902_character_master_rewards.sql",import.meta.url),"utf8");
await db.exec(questMigration);
const first=async(sql,args=[])=> (await db.query(sql,args)).rows[0];
const rpc=async(fn,args=[])=> (await first('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).value;
const get=()=>rpc('vk_get_profile');
const save=(a,p=[],pin=null)=>rpc('vk_save_profile',[a===null?null:JSON.stringify(a),p,pin]);
const action=(kind,id)=>rpc('vk_economy_action',[kind,id]);
const impersonate=async(user,role='authenticated',anon=false)=>{
 await db.exec('reset role; set role '+role+';');
 await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false)",[user,String(anon)]);
};
try {
 await impersonate('', 'anon');
 await assert.rejects(get,/permission denied/i);
 await impersonate('', 'authenticated');
 await assert.rejects(get,/registered account/i);
 await impersonate(A,'authenticated',true);
 await assert.rejects(get,/registered account/i);
 await impersonate(A);
 await assert.rejects(db.exec('update vk_private.profiles set coins=99999'),/permission denied/i);
 let a=await get();
 assert.deepEqual(a,{avatar:null,coins:250,pins:[],displayedPins:[],activePin:null,ownedItems:[],discoveries:[],meetGreetings:[],version:0});
 await assert.rejects(save({starter:'admin'}),/valid starter/i);
 a=await save({starter:'park',name:'<James>\n',hairStyle:'taper fade',outfitStyle:'royal',outfit:'#000000',coins:100000,constructor:{evil:true},skin:'#f1c7a5'});
 assert.equal(a.avatar.starter,'park');assert.equal(a.avatar.name,'James');assert.equal(a.avatar.outfitStyle,'varsity');assert.equal(a.avatar.outfit,'#21395c');assert.equal(a.avatar.coins,undefined);assert.equal(a.avatar.constructor,Object.prototype.constructor);assert.equal(a.coins,250);
 a=await save({starter:'explorer',name:'James',outfitStyle:'field'},['forged-pin'], 'forged-pin');
 assert.equal(a.avatar.starter,'park');assert.equal(a.avatar.outfitStyle,'varsity');assert.deepEqual(a.displayedPins,[]);assert.equal(a.activePin,null);
 assert.equal((await action('buy_clothing','varsity')).status,'owned');assert.equal((await action('buy_clothing','hoodie')).status,'invalid');
 assert.equal((await action('buy_pin','halloween-pin')).status,'invalid');assert.equal((await action('claim','foobar')).status,'invalid');
 let r=await action('buy_pin',hotelPin.id);
 assert.equal(r.status,'purchased');assert.equal(r.profile.coins,50);assert.deepEqual(r.profile.pins,[hotelPin.id]);
 assert.equal((await action('buy_pin',hotelPin.id)).status,'owned');assert.equal((await action('buy_pin',caseysPin.id)).status,'insufficient');
 // All operations are serialized by SELECT FOR UPDATE. Send two calls
 // together; database must produce a single first-claim result.
 let same=await Promise.all([action('claim','mickey'),action('claim','mickey')]);
 assert.deepEqual(same.map(x=>x.status).sort(),['claimed','owned']);
 assert.equal((await get()).coins,150);
 r=await action('buy_pin',caseysPin.id);assert.equal(r.status,'purchased');assert.equal(r.profile.coins,50);
 assert.equal((await action('buy_clothing','navy')).status,'purchased');
 assert.equal((await action('buy_clothing','navy')).status,'owned');
 a=await save({starter:'park',hat:'navy cap'},[caseysPin.id,caseysPin.id,'fake',hotelPin.id],caseysPin.id);
 assert.equal(a.avatar.hat,'navy cap');assert.deepEqual(a.displayedPins,[caseysPin.id,hotelPin.id]);assert.equal(a.activePin,caseysPin.id);
 a=await save(null,[],hotelPin.id);assert.equal(a.activePin,null);assert.equal(a.displayedPins.length,0);assert.equal(a.pins.length,2);
 await action('claim','castle');await action('claim','emporium');await action('claim','minnie');
 assert.equal((await action('buy_clothing','stitch-ears')).status,'invalid');
 assert.equal((await action('buy_pin','character-master-pin')).status,'invalid');
 const master=await action('claim','donald');assert.equal(master.status,'claimed');assert.equal(master.profile.coins,315);
 assert(master.profile.pins.includes('character-master-pin'));assert(master.profile.ownedItems.includes('wear:stitch-ears'));
 assert(master.profile.displayedPins.includes('character-master-pin'));
 const repeat=await action('claim','donald');assert.equal(repeat.status,'owned');assert.deepEqual(repeat.profile,master.profile);
 assert.equal((await action('buy_clothing','stitch-ears')).status,'owned');
 const equipMaster=await save({starter:'park',hat:'stitch ears'},[]);assert.equal(equipMaster.avatar.hat,'stitch ears');assert.equal(equipMaster.displayedPins.length,0);

 assert.equal((await get()).coins,315);assert.equal((await action('buy_clothing','hoodie')).status,'owned');
 a=await save({starter:'park',outfitStyle:'hoodie'});assert.equal(a.avatar.outfitStyle,'hoodie');assert.equal(a.avatar.outfit,'#207577');
 const aVersion=a.version;
 await impersonate(B);
 let b=await get();assert.equal(b.coins,250);assert.equal(b.avatar,null);assert.equal(b.pins.length,0);
 await save({starter:'classic',name:'B'});
 await action('claim','castle');
 let story=await action('buy_pin',storybookPin.id);assert.equal(story.status,'purchased');assert.equal(story.profile.coins,200);assert(story.profile.pins.includes(storybookPin.id));assert.equal((await action('buy_pin',storybookPin.id)).status,'owned');assert.equal((await get()).coins,200);
 await impersonate(A);
 assert.equal((await get()).version,aVersion);assert.equal((await get()).coins,315);
 // Realtime authorization tests with simulated join-time topic and role.
 await db.query("select set_config('realtime.topic','vk:world:park',false)");
 await db.exec("insert into realtime.messages(extension,payload) values ('broadcast','{}'),('presence','{}')");
 assert.equal((await first('select count(*)::int n from realtime.messages')).n,2);
 await assert.rejects(db.exec("insert into realtime.messages(extension) values ('postgres_changes')"),/row-level security/i);
 await db.query("select set_config('realtime.topic','other',false)");
 await assert.rejects(db.exec("insert into realtime.messages(extension) values ('broadcast')"),/row-level security/i);
 await impersonate(A,'authenticated',true);
 await db.query("select set_config('realtime.topic','vk:world:park',false)");
 assert.equal((await first('select count(*)::int n from realtime.messages')).n,0);
 await assert.rejects(db.exec("insert into realtime.messages(extension) values ('presence')"),/row-level security/i);
 await impersonate('','anon');
 await assert.rejects(db.exec("insert into realtime.messages(extension) values ('broadcast')"),/row-level security/i);
 await db.exec('reset role');
 const full=Array.from({length:15},(_,i)=>'fixture-'+i);
 await db.query("update vk_private.profiles set pins=$1,displayed_pins=$1,active_pin=$2,meet_greetings=ARRAY['mickey','minnie','donald'] where user_id=$3",[full,full[0],B]);
 await impersonate(B);const rewards=await get();assert.equal(rewards.coins,200);assert(rewards.pins.includes('character-master-pin'));assert.equal(rewards.displayedPins.length,15);assert(!rewards.displayedPins.includes('character-master-pin'));assert(rewards.ownedItems.includes('wear:stitch-ears'));
 await db.exec('reset role');
 // Keep the original migration tests above intact. Compare the current
 // browser catalogue only after upgrading that same account database.
 const dir=new URL('../supabase/migrations/',import.meta.url);
 const installed=['20261229160000','20261229201937','20261229203902'];
 for(const file of (await readdir(dir)).filter(f=>f.endsWith('.sql')).sort()){
  if(!installed.includes(file.slice(0,14)))await db.exec(await readFile(new URL(file,dir),'utf8'));
 }
 const catalog=(await db.query('select id,price,slot,style,color from vk_private.clothing_catalog')).rows;
 for(const [id,[slot,style,,price,color]] of Object.entries(clothing)){
   assert.deepEqual(catalog.find(x=>x.id===id),{id,price,slot,style,color:color??null});
 }
 // Pin definitions now live in the shared catalogue. Include expired sale
 // rows too, since they can still be in an existing guest's Pinbook.
 const prices=new Map();
 for(const store of Object.keys(stores)){
  for(const item of catalogueFor(store,pinById,null,Date.parse('2026-12-31T12:00:00Z')).items){
   if(item.kind==='pin')prices.set(item.id,item.price);
  }
 }
 for(const pin of buyablePins)if(pin.retired)prices.set(pin.id,pin.price);
 prices.set(caseysPin.id,caseysPin.price);prices.set(hotelPin.id,hotelPin.price);prices.set(storybookPin.id,storybookPin.price);
 assert.deepEqual(Object.fromEntries((await db.query('select * from vk_private.pin_catalog')).rows.map(x=>[x.id,x.price])),Object.fromEntries(prices));
 console.log('PASS real PostgreSQL migration, private accounts, authenticated-only RPC, all pin and clothing catalog prices, sanitization, immutable kit, idempotent purchases and reward claims, ownership and lanyard, Realtime topic/role isolation.');
}finally{await db.close();}
