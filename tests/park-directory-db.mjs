import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
const {PGlite}=await import(process.env.PGLITE_MODULE?pathToFileURL(resolve(process.env.PGLITE_MODULE)).href:'@electric-sql/pglite');
const db=new PGlite(),A='b8c20000-0000-4000-8000-000000000011',B='b8c20000-0000-4000-8000-000000000012',C='b8c20000-0000-4000-8000-000000000013',D='b8c20000-0000-4000-8000-000000000014',E='b8c20000-0000-4000-8000-000000000015';
await db.exec(`create role anon;create role authenticated;create role service_role;
 create schema auth;create schema realtime;
 create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz,aud text,role text,updated_at timestamptz);
 insert into auth.users(id,email) values ('${A}','qa1@example.test'),('${B}','qa2@example.test'),('${C}','qa3@example.test'),('${D}','qa4@example.test'),('${E}','qa5@example.test');
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',coalesce(current_setting('request.jwt.claim.is_anonymous',true),'false')='true')$$;
 grant usage on schema auth to anon,authenticated;
 create table realtime.messages(id serial primary key,extension text,payload jsonb);
 create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
 grant usage on schema realtime to authenticated,anon;`);
const dir=new URL('../supabase/migrations/',import.meta.url),files=(await readdir(dir)).filter(f=>f.endsWith('.sql')).sort(),newFile=files.find(f=>f.endsWith('_park_player_directory.sql'));
const one=async(sql,args=[])=> (await db.query(sql,args)).rows[0],rpc=async(fn,args=[])=>(await one('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).value;
const impersonate=async(u,role='authenticated',anon=false)=>{await db.exec('reset role;set role '+role);await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false)",[u,String(anon)]);};
const save=look=>rpc('vk_save_profile',[JSON.stringify(look),[],null]);
const sync=(z='esplanade',p={x:0,y:0,z:110})=>rpc('vk_social_sync',[z,p===null?null:JSON.stringify(p),0,false]);
const who=async(u,role='authenticated',anon=false)=>impersonate(u,role,anon);
const rel=(id,action)=>rpc('vk_social_friend',[id,action]);
const cool=async(u)=>{await db.exec('reset role');await db.query('update vk_private.social_players set last_friend_action=null where user_id=$1',[u]);await who(u);};
try{
 for(const f of files.filter(f=>f!==newFile))await db.exec(await readFile(new URL(f,dir),'utf8'));
 await db.exec('update vk_private.online_settings set social_enabled=true');
 for(const [id,name] of [[A,'Alice QA'],[B,'Bobby QA'],[C,'Charlie QA'],[D,'Departed QA'],[E,'Inactive QA']]){await who(id);await save({starter:'park',name});}
 await who(A);const a=(await sync()).self;await who(B);const b=(await sync('motors',{x:800,y:0,z:3})).self;
 await db.exec('reset role');await db.exec(await readFile(new URL(newFile,dir),'utf8'));
 // Backfill already-active users, no newly registered offline accounts.
 await who(A);let av=await sync();assert.deepEqual(av.directory,[b]);assert.deepEqual(av.peers,[]);assert.deepEqual(av.messages,[]);
 await who(C);const c=(await sync(null,null)).self;await who(D);const d=(await sync('park',{x:0,y:0,z:0})).self;await rpc('vk_social_leave');
 await who(A);av=await sync();assert.deepEqual(av.directory,[b,c]);assert.deepEqual(av.peers,[]);assert(!JSON.stringify(av.directory).includes(B));assert(!JSON.stringify(av.directory).includes('example.test'));for(const p of av.directory)assert.deepEqual(Object.keys(p).sort(),['id','nickname']);
 // Cross-zone add, request visibility, acceptance and online status mid-ride.
 assert.equal((await rel(b.id,'request')).status,'requested');await who(B);let bv=await sync('motors',{x:800,y:0,z:3});assert.equal(bv.friends[0].status,'incoming');assert.equal((await rel(a.id,'accept')).status,'accepted');await sync(null,null);await who(A);av=await sync();assert.equal(av.friends[0].online,true);assert.deepEqual(av.peers,[]);
 // Chat and physical avatars remain same-room, and profiles remain same-room.
 assert.equal((await rpc('vk_social_chat',['Hello!'])).status,'sent');await who(B);assert.deepEqual((await sync('motors',{x:800,y:0,z:3})).messages,[]);assert.notEqual((await rpc('vk_social_peer_profile',[a.id])).status,'ok');
 bv=await sync('esplanade',{x:2,y:0,z:110});assert.equal(bv.peers[0].id,a.id);assert.equal(bv.messages[0].senderId,a.id);assert.equal((await rpc('vk_social_peer_profile',[a.id])).status,'ok');
 // TTL, explicit leave, bidirectional block, stale request rejection, suspended exclusion.
 await db.exec('reset role');await db.query("update vk_private.social_players set last_active_at=clock_timestamp()-interval '19 seconds' where user_id=$1",[C]);await who(A);av=await sync();assert.deepEqual(av.directory,[b]);await cool(A);assert.equal((await rel(c.id,'request')).status,'not_found');await cool(A);assert.equal((await rel(b.id,'block')).status,'blocked');av=await sync();assert.deepEqual(av.directory,[]);assert.deepEqual(av.peers,[]);assert.equal(av.friends[0].status,'blocked');
 await who(B);bv=await sync('esplanade',{x:2,y:0,z:110});assert.deepEqual(bv.directory,[]);assert.deepEqual(bv.peers,[]);assert.deepEqual(bv.messages,[]);assert.deepEqual(bv.friends,[]);await cool(B);assert.equal((await rel(a.id,'request')).status,'not_found');
 await who(C);await sync(null,null);await db.exec('reset role');await db.query('update vk_private.profiles set suspended_at=clock_timestamp() where user_id=$1',[C]);await who(A);assert.deepEqual((await sync()).directory,[]);await who(C);await assert.rejects(sync(null,null),/unavailable|suspended/i);
 await who('', 'anon');await assert.rejects(sync(),/permission denied/i);await who('', 'authenticated');await assert.rejects(sync(),/registered account/i);await who(A,'authenticated',true);await assert.rejects(sync(),/registered account/i);await who(A);await assert.rejects(db.exec('select last_active_at from vk_private.social_players'),/permission denied/i);
 await db.exec('reset role');assert.equal((await one("select has_table_privilege('authenticated','vk_private.social_players','select') as allowed")).allowed,false);
 console.log('PASS real local SQL: all zones and null-position rides, existing presence migration, minimal public IDs, cross-zone requests and acceptance, TTL/leave, both block directions, auth/ACL/suspension, same-zone chat/avatar/profile scope');
}finally{await db.close();}
