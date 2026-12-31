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
const dir=new URL('../supabase/migrations/',import.meta.url),files=(await readdir(dir)).filter(f=>f.endsWith('.sql')).sort(),newFile=files.find(f=>f.endsWith('_vintage_mickey_tee.sql'));
const one=async(sql,args=[])=> (await db.query(sql,args)).rows[0],rpc=async(fn,args=[])=>(await one('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).value;
const impersonate=async(u,role='authenticated')=>{await db.exec('reset role;set role '+role);await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous','false',false)",[u]);};
const save=look=>rpc('vk_save_profile',[JSON.stringify(look),[],null]);
const id='motors-vintage-mickey-tee',style='vintage mickey tee',color='#f5f2e9';
try{
 for(const f of files.filter(f=>f!==newFile))await db.exec(await readFile(new URL(f,dir),'utf8'));
 await db.exec('update vk_private.online_settings set social_enabled=true');
 await impersonate(A);const a0=await save({starter:'park',name:'Tee QA',gender:'female',face:'charming',hairStyle:'long curls'});
 await impersonate(B);await save({starter:'classic',name:'Guest QA'});
 await db.exec('reset role');const before=(await db.query('select * from vk_private.clothing_catalog order by id')).rows;
 const appearanceFn=await one("select pg_get_functiondef(oid) as ddl,proacl::text as acl,proowner::text as owner,md5(btrim(regexp_replace(prosrc,'[[:space:]]+',' ','g'))) as hash from pg_proc where oid='vk_private.social_look(jsonb)'::regprocedure");
 assert.equal(appearanceFn.hash,'ff4c36d676b67b7edead70f657cc850e');
 const migration=await readFile(new URL(newFile,dir),'utf8');
 // A local-only drift fixture proves the migration aborts rather than overwrites.
 await db.exec(appearanceFn.ddl.replace('select coalesce','/* local drift fixture */ select coalesce'));
 await assert.rejects(db.exec(migration),/definition drift/);await db.exec('rollback');
 assert.equal((await one("select count(*)::int as n from vk_private.clothing_catalog where id=$1",[id])).n,0);
 await db.exec(appearanceFn.ddl);await db.exec(migration);
 const amended=await one("select proacl::text as acl,proowner::text as owner,md5(btrim(regexp_replace(prosrc,'[[:space:]]+',' ','g'))) as hash from pg_proc where oid='vk_private.social_look(jsonb)'::regprocedure");
 assert.equal(amended.hash,'51596031ed4bd9c85045093034b65fc1');assert.equal(amended.acl,appearanceFn.acl);assert.equal(amended.owner,appearanceFn.owner);
 console.log('PASS exact avatar function pre/post hashes, ACL/owner unchanged and schema drift abort without catalogue insert');
 assert.deepEqual((await db.query('select * from vk_private.clothing_catalog where id<>$1 order by id',[id])).rows,before);
 assert.deepEqual(await one('select id,slot,style,price,color,kit from vk_private.clothing_catalog where id=$1',[id]),{id,slot:'outfitStyle',style,price:150,color,kit:null});
 const previous=await one('select avatar,coins from vk_private.profiles where user_id=$1',[A]);assert.equal(previous.coins,a0.coins);assert.equal(previous.avatar.face,'charming');
 // Unowned look injection rejected. Purchase server uses price from private catalogue.
 await impersonate(B);let b=await rpc('vk_get_profile');let denied=await save({...b.avatar,outfitStyle:style,outfit:color});assert.notEqual(denied.avatar.outfitStyle,style);
 await impersonate(A);let a=await rpc('vk_get_profile');assert(!a.ownedItems.includes('wear:'+id));
 const purchased=await rpc('vk_economy_action',['buy_clothing',id]);assert.equal(purchased.status,'purchased');assert.equal(purchased.profile.coins,a.coins-150);assert(purchased.profile.ownedItems.includes('wear:'+id));
 const repeat=await rpc('vk_economy_action',['buy_clothing',id]);assert.equal(repeat.status,'owned');assert.equal(repeat.profile.coins,purchased.profile.coins);
 a=await save({...a.avatar,outfitStyle:style,outfit:'#000000'});assert.equal(a.avatar.outfitStyle,style);assert.equal(a.avatar.outfit,color);assert.equal(a.avatar.face,'charming');assert.equal(a.avatar.hairStyle,'long curls');
 assert.equal((await rpc('vk_get_profile')).avatar.outfitStyle,style);
 const here=await rpc('vk_social_sync',['motors',JSON.stringify({x:800,y:0,z:2}),0,false]);
 await impersonate(B);const peerSync=await rpc('vk_social_sync',['motors',JSON.stringify({x:801,y:0,z:2}),0,false]);const peer=peerSync.peers.find(p=>p.id===here.self.id);assert.equal(peer.look.outfitStyle,style);assert.equal(peer.look.outfit,color);assert(!('coins' in peer));assert(!('email' in peer));
 // Insufficient funds cannot grant ownership.
 await db.exec('reset role');await db.query('update vk_private.profiles set coins=149 where user_id=$1',[B]);
 await impersonate(B);const low=await rpc('vk_economy_action',['buy_clothing',id]);assert.notEqual(low.status,'purchased');assert.equal(low.profile.coins,149);assert(!low.profile.ownedItems.includes('wear:'+id));
 await db.exec('reset role');assert.deepEqual(await one("select has_table_privilege('authenticated','vk_private.clothing_catalog','select') as catalog,has_function_privilege('authenticated','vk_private.social_look(jsonb)','execute') as social"),{catalog:false,social:false});
 console.log('PASS canonical 150-coin purchase, repeat idempotency, insufficient funds, unowned equip denial, canonical colour, persistence, peer appearance/privacy and unchanged previous clothing rows');
}finally{await db.close();}
