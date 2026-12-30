import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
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
for(const filename of ['20261229160000_virtual_kingdom_online.sql','20261229164000_virtual_kingdom_admin.sql','20261229184830_virtual_kingdom_multiplayer_rollout_gate.sql','20261229220426_private_social_pilot.sql','20261229225737_social_avatar_appearance.sql']){
 await db.exec(await readFile(new URL('../supabase/migrations/'+filename,import.meta.url),'utf8'));
}

const migrateName=process.env.ACTIVE_COUNT_MIGRATION||'../supabase/migrations/'+(await readdir(new URL('../supabase/migrations/',import.meta.url))).find(name=>name.endsWith('_active_player_count.sql'));
await db.exec(await readFile(new URL(migrateName,import.meta.url),'utf8'));
const first=async(sql,args=[])=> (await db.query(sql,args)).rows[0];
const rpc=async(fn,args=[])=> (await first('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).value;
const impersonate=async(user,role='authenticated',anon=false)=>{await db.exec('reset role; set role '+role+';');await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false)",[user,String(anon)]);};
const count=async()=>{const n=await rpc('vk_active_player_count');return n===null?null:Number(n)};
const sync=(zone='esplanade',p={x:0,y:0,z:110})=>rpc('vk_social_sync',[zone,JSON.stringify(p),0,false]);
const save=name=>rpc('vk_save_profile',[JSON.stringify({starter:'park',name}),[],null]);
try{
 await impersonate('', 'anon');
 assert.equal(await count(),null,'disabled rollout must not be reported as empty');
 await assert.rejects(db.exec('select * from vk_private.social_presence'),/permission denied/i);
 await assert.rejects(db.exec('select * from vk_private.profiles'),/permission denied/i);
 await db.exec('reset role; update vk_private.online_settings set social_enabled=true');
 await impersonate('', 'anon');
 assert.equal(await count(),0,'no heartbeats must report zero');
 await impersonate(A);await save('Tester A');await sync();await sync();
 assert.equal(await count(),1,'multiple sessions must not duplicate the account');
 await impersonate(B);await save('Tester B');await sync('park',{x:0,y:0,z:-30});
 await impersonate('', 'anon');
 assert.equal(await count(),2,'presence from different zones must be included');
 await impersonate(C);await save('Tester C');
 assert.equal(await count(),2,'registered but not playing is not active');
 await sync('esplanade');
 assert.equal(await count(),3);
 await db.exec('reset role');
 await db.query("update vk_private.social_presence set updated_at=statement_timestamp()-interval '19 seconds' where user_id=$1",[B]);
 await db.query("update vk_private.profiles set suspended_at=now() where user_id=$1",[C]);
 await impersonate('', 'anon');
 assert.equal(await count(),1,'expired and suspended accounts excluded');
 await impersonate(A);await rpc('vk_social_leave');
 await impersonate('', 'anon');assert.equal(await count(),0,'leave removes presence');
 await db.exec('reset role; update vk_private.online_settings set social_enabled=false');
 await impersonate('', 'anon');assert.equal(await count(),null);
 console.log('PASS aggregate-only anon RPC: rollout gate; empty; multiple syncs per account; all zones; offline registered, expired, suspended and leave; source tables denied');
}finally{await db.close()}
