import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
const {PGlite}=await import(process.env.PGLITE_MODULE?pathToFileURL(resolve(process.env.PGLITE_MODULE)).href:'@electric-sql/pglite');
const db=new PGlite(),A='b8c20000-0000-4000-8000-000000000011',B='b8c20000-0000-4000-8000-000000000012';
await db.exec(`create role anon;create role authenticated;create role service_role;
 create schema auth;create schema realtime;
 create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz,aud text,role text,updated_at timestamptz);
 insert into auth.users(id,email) values ('${A}','qa1@example.test'),('${B}','qa2@example.test');
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',coalesce(current_setting('request.jwt.claim.is_anonymous',true),'false')='true')$$;
 grant usage on schema auth to anon,authenticated;
 create table realtime.messages(id serial primary key,extension text,payload jsonb);
 create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
 grant usage on schema realtime to authenticated,anon;`);
const dir=new URL('../supabase/migrations/',import.meta.url),files=(await readdir(dir)).filter(f=>f.endsWith('.sql')).sort(),newFile=files.find(f=>f.endsWith('_retire_three_vmk_pins.sql'));
const one=async(sql,args=[])=> (await db.query(sql,args)).rows[0],rpc=async(fn,args=[])=>(await one('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).value;
const impersonate=async(u,role='authenticated')=>{await db.exec('reset role;set role '+role);await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous','false',false)",[u]);};
const save=look=>rpc('vk_save_profile',[JSON.stringify(look),[],null]);
const ids=['vmk-blank-pin','vmk-ring-box-blue-pin','vmk-ring-box-red-pin'];
const catalog=()=>db.query('select id,price,sale_ends_at::text from vk_private.pin_catalog order by id').then(x=>x.rows);
try{
 // Recreate the actual pre-retirement database. Later migrations also
 // replace the treasure pool and must run after the before/after checks.
 assert(newFile);
 for(const f of files.filter(f=>f<newFile))await db.exec(await readFile(new URL(f,dir),'utf8'));
 await impersonate(A);await save({starter:'park',name:'Legacy Collector'});await impersonate(B);await save({starter:'park',name:'New Guest'});
 await db.exec('reset role');await db.query('update vk_private.profiles set coins=1000 where user_id in ($1,$2)',[A,B]);
 await impersonate(A);for(const id of ids){const r=await rpc('vk_economy_action',['buy_pin',id]);assert.equal(r.status,'purchased');}
 await rpc('vk_set_favorite_pins',[ids]);const purchased=await rpc('vk_get_profile');assert.equal(purchased.coins,550);for(const id of ids){assert(purchased.pins.includes(id));assert(purchased.ownedItems.includes(id));assert(purchased.displayedPins.includes(id));assert(purchased.favoritePins.includes(id));}
 // Historical opening record is retained byte-for-byte, including the former prize ID.
 await db.exec('reset role');await db.query("insert into vk_private.pirates_treasure_openings(user_id,opening_day,chest_number,opened_at,kind,coins,pin_id,wear_id) values($1,vk_private.london_day(clock_timestamp()),1,clock_timestamp(),'rare',250,'vmk-blank-pin',null)",[A]);
 const ledgerBefore=(await db.query('select * from vk_private.pirates_treasure_openings order by user_id,opening_day')).rows;
 const profileBefore=(await db.query('select * from vk_private.profiles order by user_id')).rows;
 const before=await catalog(),oldPool=(await one('select vk_private.pirates_pin_pool(p) as pins from vk_private.profiles p where user_id=$1',[B])).pins;
 assert(oldPool.includes('vmk-blank-pin'));assert(!oldPool.includes('vmk-ring-box-blue-pin'));assert(!oldPool.includes('vmk-ring-box-red-pin'));
 await db.exec(await readFile(new URL(newFile,dir),'utf8'));
 const after=await catalog();assert.equal(after.length,before.length);assert.deepEqual(after.filter(p=>!ids.includes(p.id)),before.filter(p=>!ids.includes(p.id)));for(const id of ids){const old=before.find(p=>p.id===id),next=after.find(p=>p.id===id);assert.equal(next.price,old.price);assert.equal(next.sale_ends_at,'-infinity');}
 assert.deepEqual((await db.query('select * from vk_private.profiles order by user_id')).rows,profileBefore);assert.deepEqual((await db.query('select * from vk_private.pirates_treasure_openings order by user_id,opening_day')).rows,ledgerBefore);
 const newPool=(await one('select vk_private.pirates_pin_pool(p) as pins from vk_private.profiles p where user_id=$1',[B])).pins;assert.deepEqual(newPool,oldPool.filter(id=>!ids.includes(id)));assert.equal(newPool.length,21);
 await impersonate(A);assert.deepEqual(await rpc('vk_get_profile'),purchased);for(const id of ids)assert.equal((await rpc('vk_economy_action',['buy_pin',id])).status,'owned');assert.deepEqual(await rpc('vk_get_profile'),purchased);
 await impersonate(B);const b=await rpc('vk_get_profile');for(const id of ids){const denied=await rpc('vk_economy_action',['buy_pin',id]);assert.equal(denied.status,'expired');assert.equal(denied.profile.coins,b.coins);assert(!denied.profile.pins.includes(id));}assert.deepEqual(await rpc('vk_get_profile'),b);const unrelated=await rpc('vk_economy_action',['buy_pin','vmk-aladdin-pin']);assert.equal(unrelated.status,'purchased');assert.equal(unrelated.profile.coins,b.coins-50);assert(unrelated.profile.pins.includes('vmk-aladdin-pin'));
 await db.exec('reset role');assert.equal((await one("select has_function_privilege('authenticated','vk_private.pirates_pin_pool(vk_private.profiles)','execute') as allowed")).allowed,false);
 for(const f of files.filter(f=>f>newFile))await db.exec(await readFile(new URL(f,dir),'utf8'));
 const current=(await one('select vk_private.pirates_pin_pool(p) as pins from vk_private.profiles p where user_id=$1',[B])).pins;
 for(const id of ids){
  assert(!current.includes(id));
  assert.equal((await one('select vk_private.tradeable_pin($1) allowed',[id])).allowed,false);
 }
 console.log('PASS exact 3 expirations (all rows retained), all existing profile/equipment and treasure-ledger data unchanged, no new purchases/debits, old ownership retained, exactly Blank removed from future loot, other classic purchasable, private pool ACL intact');
}finally{await db.close();}
