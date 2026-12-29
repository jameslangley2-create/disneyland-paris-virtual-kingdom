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
for(const filename of ['20261229160000_virtual_kingdom_online.sql','20261229164000_virtual_kingdom_admin.sql','20261229184830_virtual_kingdom_multiplayer_rollout_gate.sql','20261229201937_storybook_store_pin.sql','20261229203902_character_master_rewards.sql','20261229220426_private_social_pilot.sql','20261229222149_esmeralda_fortunes.sql','20261229224251_snow_white_ride_rewards.sql','20261229224318_social_fantasyland_bounds.sql']){
 await db.exec(await readFile(new URL('../supabase/migrations/'+filename,import.meta.url),'utf8'));
}
const first=async(sql,args=[])=> (await db.query(sql,args)).rows[0];
const rpc=async(fn,args=[])=> (await first('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).value;
const impersonate=async(user,role='authenticated',anon=false)=>{await db.exec('reset role; set role '+role+';');await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false)",[user,String(anon)]);};
const ride='snow-white';
const start=(id=ride)=>rpc('vk_ride_start',[id]);
const finish=(token,id=ride)=>rpc('vk_ride_complete',[id,token]);
const abort=(token,id=ride)=>rpc('vk_ride_abort',[id,token]);
const profile=()=>rpc('vk_get_profile');
const save=name=>rpc('vk_save_profile',[JSON.stringify({starter:'park',name}),[],null]);
// Time passes in production. For fast deterministic tests only, privileged
// local fixtures move the persisted SERVER timestamps; authenticated role
// has no access to do that in production.
async function age(token,seconds,user=A){
 await db.exec('reset role');
 await db.query("with t as (select clock_timestamp()-($2::int*interval '1 second') as started) update vk_private.ride_attempts set started_at=t.started,expires_at=t.started+interval '12 minutes' from t where token=$1",[token,seconds]);
 await impersonate(user);
}
async function ageAll(user=A){
 await db.exec('reset role');
 await db.query("update vk_private.ride_attempts set ended_at=ended_at-interval '11 seconds',started_at=started_at-interval '11 seconds',expires_at=expires_at-interval '11 seconds' where user_id=$1 and status<>'active'",[user]);
 await impersonate(user);
}
try{
 const pos=(zone,x,y,z,yaw=0)=>first('select vk_private.social_valid_position($1,$2,$3) as valid',[zone,JSON.stringify({x,y,z}),yaw]);
 assert.equal((await pos('park',31,0,-119.5)).valid,true);
 assert.equal((await pos('park',31,0,-119.51)).valid,false);
 assert.equal((await pos('park',40.01,0,-100)).valid,false);
 assert.equal((await pos('park',0,3.11,-119)).valid,false);
 assert.equal((await pos('esplanade',0,0,-119)).valid,false);
 assert.equal((await pos('village',120,0,121)).valid,true);
 assert.equal((await pos('village',120,0,-119)).valid,false);
 assert.equal((await first('select social_enabled,multiplayer_enabled from vk_private.online_settings')).social_enabled,false);
 await impersonate('', 'anon');await assert.rejects(start(),/permission denied/i);
 await impersonate(A,'authenticated',true);await assert.rejects(start(),/registered account/i);
 await impersonate(A);await save('Rider A');await assert.rejects(start(),/unavailable/i);
 await db.exec('reset role');await db.exec('update vk_private.online_settings set snow_white_rewards_enabled=true');
 assert.equal((await first('select multiplayer_enabled from vk_private.online_settings')).multiplayer_enabled,false);
 await impersonate(C);await assert.rejects(start(),/character first/i);
 await impersonate(A);await assert.rejects(db.exec('select * from vk_private.ride_attempts'),/permission denied/i);
 assert.equal((await start('bogus')).status,'invalid');
 let a=await start();assert.equal(a.status,'started');assert.equal(a.minDurationSeconds,150);assert.equal(Date.parse(a.expiresAt)-Date.parse(a.startedAt),720000);
 assert.equal((await start()).token,a.token);assert.equal((await start()).status,'active');
 assert.equal((await finish(a.token,'bogus')).status,'invalid');
 let early=await finish(a.token);assert.equal(early.status,'too_early');assert(early.remainingSeconds>0&&early.remainingSeconds<=150);assert.equal(early.profile.coins,250);
 await assert.rejects(db.query('update vk_private.ride_attempts set started_at=now() where token=$1',[a.token]),/permission denied/i);
 await impersonate(B);await save('Rider B');assert.equal((await finish(a.token)).status,'invalid');assert.equal((await abort(a.token)).status,'invalid');assert.equal((await profile()).coins,250);
 let b=await start();assert.notEqual(b.token,a.token);
 await impersonate(A);await age(a.token,149);assert.equal((await finish(a.token)).status,'too_early');
 await age(a.token,151);let f=await finish(a.token);assert.equal(f.status,'completed');assert.equal(f.profile.coins,300);const version=f.profile.version;
 const repeat=await finish(a.token);assert.equal(repeat.status,'already_completed');assert.equal(repeat.profile.coins,300);assert.equal(repeat.profile.version,version);
 assert.equal((await abort(a.token)).status,'already_completed');assert.equal((await start()).status,'cooldown');
 await ageAll();let second=await start();assert.equal(second.status,'started');assert.notEqual(second.token,a.token);
 assert.equal((await finish(a.token)).status,'already_completed');assert.equal((await profile()).coins,300);
 await age(second.token,152);
 const duplicates=await Promise.all([finish(second.token),finish(second.token)]);assert.deepEqual(duplicates.map(r=>r.status).sort(),['already_completed','completed']);
 assert.equal((await profile()).coins,350);
 await ageAll();let third=await start();assert.equal((await abort(third.token)).status,'aborted');assert.equal((await abort(third.token)).status,'aborted');
 assert.equal((await finish(third.token)).status,'aborted');assert.equal((await profile()).coins,350);
 await ageAll();let expired=await start();await age(expired.token,725);assert.equal((await finish(expired.token)).status,'expired');assert.equal((await profile()).coins,350);assert.equal((await abort(expired.token)).status,'expired');
 await ageAll();let stale=await start();await age(stale.token,735);let replacement=await start();assert.equal(replacement.status,'started');assert.notEqual(stale.token,replacement.token);assert.equal((await finish(stale.token)).status,'expired');assert.equal((await profile()).coins,350);
 await impersonate(B);await age(b.token,151,B);assert.equal((await finish(b.token)).profile.coins,300);assert.equal((await profile()).coins,300);
 await db.exec('reset role');await db.query('update vk_private.profiles set suspended_at=clock_timestamp() where user_id=$1',[A]);await impersonate(A);await assert.rejects(finish(replacement.token),/suspended/i);await assert.rejects(start(),/suspended/i);
 await db.exec('reset role');await db.exec('update vk_private.online_settings set snow_white_rewards_enabled=false');await impersonate(B);await assert.rejects(start(),/unavailable/i);
 console.log('PASS Snow White 150s time gate, unique tokens, one active ride, 50 fixed coins, repeat rides, atomic duplicate protection, expired/abort/cooldown, spoofed users, guest/suspended/feature gate and wallet isolation; Fantasyland bounds preserved.');
}finally{await db.close();}
