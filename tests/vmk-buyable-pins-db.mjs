import assert from 'node:assert/strict';
import {buyablePins} from '../models/pins/buyable-collection.js';
import {readFile,readdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const {PGlite}=await import(process.env.PGLITE_MODULE?pathToFileURL(resolve(process.env.PGLITE_MODULE)).href:'@electric-sql/pglite');
const db=new PGlite();
const OWNER='b8c30000-0000-4000-8000-000000000001',ADMIN='b8c30000-0000-4000-8000-000000000002',PLAYER='b8c30000-0000-4000-8000-000000000003',OTHER='b8c30000-0000-4000-8000-000000000004',NEW='b8c30000-0000-4000-8000-000000000005';
const ids=[OWNER,ADMIN,PLAYER,OTHER,NEW], sessionId=n=>'b8c30000-1111-4000-8000-'+String(n).padStart(12,'0');
await db.exec(`
 create role anon;create role authenticated;create role service_role;
 create schema auth;create schema realtime;create schema storage;
 create table auth.users(id uuid primary key,email text unique,created_at timestamptz default now(),email_confirmed_at timestamptz,last_sign_in_at timestamptz);
 create table auth.sessions(id uuid primary key,user_id uuid not null references auth.users(id) on delete cascade);
 create table auth.identities(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,provider_id text unique);
 create table auth.refresh_tokens(id serial primary key,session_id uuid not null references auth.sessions(id) on delete cascade);
 insert into auth.users(id,email,email_confirmed_at) values ('${OWNER}','owner@example.test',now()),('${ADMIN}','admin@example.test',now()),('${PLAYER}','player@example.test',now()),('${OTHER}','other@example.test',now());
 insert into auth.sessions values ('${sessionId(1)}','${OWNER}'),('${sessionId(2)}','${ADMIN}'),('${sessionId(3)}','${PLAYER}'),('${sessionId(4)}','${OTHER}');
 insert into auth.refresh_tokens(session_id) values ('${sessionId(3)}'),('${sessionId(1)}');
 insert into auth.identities(user_id,provider_id) values ('${PLAYER}','player@example.test'),('${OTHER}','other@example.test');
 create table storage.objects(id uuid primary key default gen_random_uuid(),owner uuid,owner_id text);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',coalesce(current_setting('request.jwt.claim.is_anonymous',true),'false')='true','session_id',nullif(current_setting('request.jwt.claim.session_id',true),''),'user_metadata',jsonb_build_object('is_admin',true))$$;
 grant usage on schema auth to anon,authenticated;
 create table realtime.messages(id serial primary key,extension text,payload jsonb);
 create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
 grant usage on schema realtime to authenticated,anon;grant select,insert on realtime.messages to authenticated,anon;grant usage on sequence realtime.messages_id_seq to authenticated,anon;
`);
const migrationsDir=new URL('../supabase/migrations/',import.meta.url);
const files=(await readdir(migrationsDir)).filter(n=>n.endsWith('.sql')).sort();
const migrationName=files.find(n=>n.endsWith('_admin_account_deletion.sql'));
for(const file of files.filter(f=>!f.includes('vmk_buyable')&&!f.includes('economy_rebalance')))await db.exec(await readFile(new URL(file,migrationsDir),'utf8'));
const before=(await db.query('select id,price from vk_private.pin_catalog order by id')).rows;
const collectionMigration=files.find(f=>f.includes('vmk_buyable'));assert(collectionMigration);
const sql=await readFile(new URL(collectionMigration,migrationsDir),'utf8');await db.exec(sql);await db.exec(sql);
const all=(await db.query('select id,price from vk_private.pin_catalog order by id')).rows;
assert.equal(all.length,before.length+21);
for(const p of before)assert.deepEqual(all.find(x=>x.id===p.id),p);
const economy=files.find(f=>f.includes('economy_rebalance'));if(economy)await db.exec(await readFile(new URL(economy,migrationsDir),'utf8'));
for(const p of buyablePins)assert.deepEqual((await db.query('select id,price from vk_private.pin_catalog where id=$1',[p.id])).rows[0],{id:p.id,price:p.price});

if(!migrationName)await db.exec(await readFile(new URL(process.env.ADMIN_DELETE_MIGRATION||'../../admin-account-deletion.sql',import.meta.url),'utf8'));
const first=async(sql,args=[])=> (await db.query(sql,args)).rows[0];
const rpc=async(fn,args=[])=> (await first('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).value;
const impersonate=async(user,role='authenticated',sid=sessionId(ids.indexOf(user)+1),anonymous=false)=>{
 await db.exec('reset role; set role '+role);
 await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false),set_config('request.jwt.claim.session_id',$3,false)",[user,String(anonymous),sid]);
};
try {
 await impersonate(PLAYER);await rpc('vk_get_profile');await rpc('vk_save_profile',[JSON.stringify({starter:'park',name:'Player'}),[],null]);
 await db.exec('reset role');await db.query('update vk_private.profiles set coins=$1 where user_id=$2',[2300,PLAYER]);
 await impersonate(PLAYER);
 let coins=2300;
 for(const p of buyablePins){const r=await rpc('vk_economy_action',['buy_pin',p.id]);coins-=p.price;assert.equal(r.status,'purchased',p.id);assert.equal(r.profile.coins,coins);assert(r.profile.pins.includes(p.id));const again=await rpc('vk_economy_action',['buy_pin',p.id]);assert.equal(again.status,'owned');assert.equal(again.profile.coins,coins);}
 const profile=await rpc('vk_get_profile');assert.equal(profile.pins.length,21);assert.equal(profile.ownedItems.filter(id=>id.startsWith('vmk-')).length,21);assert.equal(profile.displayedPins.length,15);assert.equal(coins,450); 
 await impersonate(OTHER);await rpc('vk_get_profile');await rpc('vk_save_profile',[JSON.stringify({starter:'park',name:'Other'}),[],null]);await db.exec('reset role');await db.query('update vk_private.profiles set coins=49 where user_id=$1',[OTHER]);await impersonate(OTHER);
 assert.equal((await rpc('vk_economy_action',['buy_pin',buyablePins[0].id])).status,'insufficient');assert.equal((await rpc('vk_economy_action',['buy_pin','vmk-fake-pin'])).status,'invalid');assert.equal((await rpc('vk_get_profile')).pins.length,0);
 await impersonate('', 'anon','',false);await assert.rejects(rpc('vk_economy_action',['buy_pin',buyablePins[0].id]));
 console.log('PASS actual SQL 21 canonical catalogue inserts, repeat-migration idempotence, existing prices unchanged, every purchase/duplicate, 15 displayed limit, insufficient/forged/anonymous rejected');
}finally{await db.close();}
