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
for(const filename of ['20261229160000_virtual_kingdom_online.sql','20261229164000_virtual_kingdom_admin.sql','20261229184830_virtual_kingdom_multiplayer_rollout_gate.sql','20261229220426_private_social_pilot.sql','20261229222149_esmeralda_fortunes.sql']){
 await db.exec(await readFile(new URL('../supabase/migrations/'+filename,import.meta.url),'utf8'));
}
const first=async(sql,args=[])=> (await db.query(sql,args)).rows[0];
const rpc=async(fn,args=[])=> (await first('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).value;
const impersonate=async(user,role='authenticated',anon=false)=>{await db.exec('reset role; set role '+role+';');await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false)",[user,String(anon)]);};

try {
 await impersonate('', 'anon');await assert.rejects(rpc('vk_esmeralda_visit'),/permission denied/);
 await impersonate(A);await assert.rejects(rpc('vk_esmeralda_visit'),/character first/);
 await rpc('vk_save_profile',[JSON.stringify({starter:'park',name:'Fortune Guest A'}),[],null]);
 let a=await rpc('vk_esmeralda_visit');assert.equal(a.status,'first');assert.equal(a.profile.coins,290);assert.deepEqual(a.profile.pins,['esmeralda-pin']);assert.equal(a.profile.activePin,'esmeralda-pin');
 let b=await rpc('vk_esmeralda_visit');assert.equal(b.status,'cooldown');assert.equal(b.profile.coins,290);assert.equal(b.profile.version,a.profile.version);assert.equal(b.nextAt,a.nextAt);
 await assert.rejects(db.exec("select esmeralda_visited_at from vk_private.profiles"),/permission denied/);
 await db.exec('reset role');await db.query("update vk_private.profiles set esmeralda_visited_at=now()-interval '12 hours 1 minute' where user_id=$1",[A]);await impersonate(A);
 b=await rpc('vk_esmeralda_visit');assert.equal(b.status,'returned');assert.equal(b.profile.coins,310);assert.deepEqual(b.profile.pins,['esmeralda-pin']);
 await impersonate(B);await rpc('vk_save_profile',[JSON.stringify({starter:'classic',name:'Fortune Guest B'}),[],null]);a=await rpc('vk_esmeralda_visit');assert.equal(a.status,'first');assert.equal(a.profile.coins,290);
 await db.exec('reset role');await db.query('update vk_private.profiles set suspended_at=now() where user_id=$1',[B]);await impersonate(B);await assert.rejects(rpc('vk_esmeralda_visit'),/suspended/);
 await impersonate(A);assert.equal((await rpc('vk_economy_action',['buy_pin','esmeralda-pin'])).status,'invalid');assert.equal((await rpc('vk_get_profile')).coins,310);
 console.log('PASS fortune: registered avatar only, first-visit pin and 40 coins once, 12h cooldown, 20 return, isolated accounts, suspension and private wallet');
}finally{await db.close();}
