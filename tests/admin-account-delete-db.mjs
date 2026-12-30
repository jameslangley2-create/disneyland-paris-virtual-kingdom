import assert from 'node:assert/strict';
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
for(const file of files)await db.exec(await readFile(new URL(file,migrationsDir),'utf8'));
if(!migrationName)await db.exec(await readFile(new URL(process.env.ADMIN_DELETE_MIGRATION||'../../admin-account-deletion.sql',import.meta.url),'utf8'));
const first=async(sql,args=[])=> (await db.query(sql,args)).rows[0];
const rpc=async(fn,args=[])=> (await first('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).value;
const impersonate=async(user,role='authenticated',sid=sessionId(ids.indexOf(user)+1),anonymous=false)=>{
 await db.exec('reset role; set role '+role);
 await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false),set_config('request.jwt.claim.session_id',$3,false)",[user,String(anonymous),sid]);
};
const remove=(target,confirmation='DELETE player@example.test',reason='Requested account reset',version=0,request=crypto.randomUUID())=>rpc('vk_admin_delete_account',[target,confirmation,reason,version,request]);
const userVersion=async()=>Number((await first('select version from vk_private.profiles where user_id=$1',[PLAYER])).version);
const count=async(sql,args=[])=>Number((await first(sql,args)).n);
const save=name=>rpc('vk_save_profile',[JSON.stringify({starter:'park',name}),[],null]);
const sync=()=>rpc('vk_social_sync',['esplanade',JSON.stringify({x:0,y:0,z:110}),0,false]);
try{
 await db.exec(`insert into vk_private.administrators(user_id) values ('${OWNER}'),('${ADMIN}');
 update vk_private.online_settings set multiplayer_enabled=true,social_enabled=true,fireworks_enabled=true,snow_white_rewards_enabled=true;`);
 await impersonate('', 'anon','');await assert.rejects(remove(PLAYER),/permission denied/);
 await impersonate(OTHER);await assert.rejects(remove(PLAYER),/Administrator access required/);
 await impersonate(OWNER,'authenticated','');await assert.rejects(remove(PLAYER),/Administrator session expired/);
 await impersonate(OWNER,'authenticated',sessionId(4));await assert.rejects(remove(PLAYER),/Administrator session expired/);
 await impersonate(OWNER,'authenticated',sessionId(1),true);await assert.rejects(remove(PLAYER),/Administrator access required/);
 await impersonate(OWNER);await assert.rejects(remove(OWNER,'DELETE owner@example.test'),/Administrator accounts cannot be deleted/);
 await assert.rejects(remove(ADMIN,'DELETE admin@example.test'),/Administrator accounts cannot be deleted/);
 await assert.rejects(remove(PLAYER,'DELETE other@example.test'),/confirmation does not match/);
 await assert.rejects(remove(PLAYER,'DELETE player@example.test','x'),/Invalid account deletion/);
 await impersonate(PLAYER);await save('Player');await rpc('vk_economy_action',['buy_pin','main-street-usa-pin']);await sync();
 await rpc('vk_fireworks_start');await rpc('vk_ride_start',['snow-white']);
 await impersonate(OTHER);await save('Other');await sync();
 await db.exec('reset role');
 await db.query("insert into vk_private.social_friends(user_low,user_high,requester,accepted) values($1,$2,$1,true)",[PLAYER,OTHER]);
 await db.query("insert into vk_private.social_blocks(blocker,blocked) values($1,$2)",[PLAYER,OTHER]);
 await db.query("insert into vk_private.social_messages(sender,zone,text) values($1,'esplanade','Hello!')",[PLAYER]);
 await db.query("insert into vk_private.social_reports(reporter,message_id,sender,zone,text,message_at) select $1,id,sender,zone,text,created_at from vk_private.social_messages where sender=$2",[OTHER,PLAYER]);
 await db.query("insert into vk_private.fireworks_best(user_id,score,tier,completed_at) values($1,27000,'gold',now())",[PLAYER]);
 await db.query("insert into vk_private.fireworks_progress(user_id,shows,gold_shows,keys_earned) values($1,1,1,1)",[PLAYER]);
 let version=await userVersion();
 await impersonate(OWNER);
 // A previous admin operation remains intact; stale version deletion refuses.
 const r=await rpc('vk_admin_action',[PLAYER,'coins',25,'Prior audit entry',version,crypto.randomUUID()]);
 assert.equal(r.status,'applied');
 await assert.rejects(remove(PLAYER,'DELETE player@example.test','Requested account reset',version),/Player changed/);
 await db.exec('reset role');version=await userVersion();
 await db.query('insert into storage.objects(owner,owner_id) values($1,$2)',[PLAYER,PLAYER]);
 await impersonate(OWNER);
 await assert.rejects(remove(PLAYER,'DELETE player@example.test','Requested account reset',version),/owns storage objects/);
 await db.exec('reset role');
 assert.equal(await count('select count(*) n from auth.users where id=$1',[PLAYER]),1);
 await db.query('delete from storage.objects where owner_id=$1',[PLAYER]);
 assert.equal(await count('select count(*) n from auth.sessions where user_id=$1',[PLAYER]),1);
 assert.equal(await Number((await first('select public.vk_active_player_count() as n')).n),2);
 await impersonate(OWNER);
 const req=crypto.randomUUID();assert.equal((await remove(PLAYER,'DELETE player@example.test','Requested account reset',version,req)).status,'deleted');
 assert.equal((await remove(PLAYER,'DELETE player@example.test','Requested account reset',version,req)).status,'already_deleted');
 const list=await rpc('vk_admin_players',['player@example.test',0]);assert.equal(list.total,0);
 const audit=await rpc('vk_admin_audit',[PLAYER]);assert.equal(audit.length,2);
 const deletion=audit.find(a=>a.action==='delete');assert(deletion);assert(!JSON.stringify(deletion).includes('player@example.test'));
 await db.exec('reset role');
 for(const [table,col] of [
  ['auth.users','id'],['auth.sessions','user_id'],['auth.identities','user_id'],['vk_private.profiles','user_id'],
  ['vk_private.social_players','user_id'],['vk_private.social_presence','user_id'],['vk_private.social_messages','sender'],['vk_private.social_reports','sender'],
  ['vk_private.social_friends','user_low'],['vk_private.social_blocks','blocker'],['vk_private.ride_attempts','user_id'],
  ['vk_private.fireworks_best','user_id'],['vk_private.fireworks_progress','user_id'],['vk_private.fireworks_runs','user_id']
 ])assert.equal(await count('select count(*) n from '+table+' where '+col+'=$1',[PLAYER]),0,table);
 assert.equal(await count('select count(*) n from auth.refresh_tokens where session_id=$1',[sessionId(3)]),0);
 assert.equal(await count('select count(*) n from auth.refresh_tokens where session_id=$1',[sessionId(1)]),1);
 assert.equal(await count('select count(*) n from auth.users where id=$1',[OTHER]),1);
 assert.equal(await count('select count(*) n from vk_private.social_presence where user_id=$1',[OTHER]),1);
 assert.equal(Number((await first('select public.vk_active_player_count() as n')).n),1);
 // Replay the OLD uid/session: no profile/economy/social/realtime/reward
 // operation is allowed and the deleted presence cannot be re-created.
 await impersonate(PLAYER);
 for(const [fn,args] of [['vk_get_profile',[]],['vk_save_profile',[JSON.stringify({starter:'park'}),[],null]],['vk_economy_action',['claim','mickey']],
 ['vk_social_sync',['esplanade',JSON.stringify({x:0,y:0,z:110}),0,false]],['vk_social_chat',['Hi!']],['vk_fireworks_start',[]],['vk_ride_start',['snow-white']]])
  await assert.rejects(rpc(fn,args),/Park account deleted/,fn);
 assert.equal(await rpc('vk_world_allowed'),false);
 // The unique email is reusable; new UUID starts with a blank park profile.
 await db.exec('reset role');await db.query('insert into auth.users(id,email) values($1,$2)',[NEW,'player@example.test']);
 await db.query('insert into auth.identities(user_id,provider_id) values($1,$2)',[NEW,'player@example.test']);
 await db.query('insert into auth.sessions(id,user_id) values($1,$2)',[sessionId(5),NEW]);
 await impersonate(NEW);const newProfile=await rpc('vk_get_profile');assert.equal(newProfile.avatar,null);assert.equal(newProfile.coins,250);assert.deepEqual(newProfile.pins,[]);
 await impersonate(OWNER);await assert.rejects(remove(NEW,'DELETE player@example.test','Requested account reset',0,req),/Request identifier already used/);
 const latest=await rpc('vk_admin_players',['player@example.test',0]);assert.equal(latest.total,1);assert.equal(latest.players[0].id,NEW);
 console.log('PASS synthetic PostgreSQL account deletion: anon/non-admin/revoked session/admin targets denied, typed confirmation, stale/version and storage guards, real cascading Auth/session/identity/game/social cleanup, immutable audit/idempotency, stale JWT replay denied, same email new empty account');
}finally{await db.close();}
