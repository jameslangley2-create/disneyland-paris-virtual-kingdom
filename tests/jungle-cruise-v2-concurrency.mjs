import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {pilot} from './jungle-cruise-v2-fixtures.mjs';
const {default:pg}=await import(process.env.PG_MODULE?pathToFileURL(resolve(process.env.PG_MODULE)).href:'pg');
const {Client}=pg;
const cfg={host:'127.0.0.1',port:Number(process.env.JUNGLE_LOCAL_PG_PORT||55441),database:'postgres',user:'postgres'};
const root=new Client(cfg),a=new Client(cfg),b=new Client(cfg),c=new Client(cfg);
await Promise.all([root,a,b,c].map(x=>x.connect()));
const A='b8c20000-0000-4000-8000-000000000001',B='b8c20000-0000-4000-8000-000000000002';
try{
await root.query(`
 create role anon;create role authenticated;create role service_role;create schema auth;create schema realtime;
 create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz,aud text,role text,updated_at timestamptz);
 insert into auth.users(id,email) values ('${A}','local1@example.test'),('${B}','local2@example.test');
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',coalesce(current_setting('request.jwt.claim.is_anonymous',true),'false')='true')$$;
 grant usage on schema auth to anon,authenticated;
 create table realtime.messages(id serial primary key,extension text,payload jsonb);
 create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
 grant usage on schema realtime to authenticated,anon;
`);
const folder=new URL('../supabase/migrations/',import.meta.url),files=(await readdir(folder)).filter(n=>n.endsWith('.sql')).sort();
for(const f of files.filter(n=>!/_avatar_face_presets\.sql$|_sir_mickeys_clothing\.sql$|_sir_mickeys_social_room\.sql$|_fireworks_v6_ranked_show\.sql$|_jungle_cruise_v2\.sql$/.test(n))) await root.query(await readFile(new URL(f,folder),'utf8'));
for(const suffix of ['_avatar_face_presets.sql','_sir_mickeys_clothing.sql','_sir_mickeys_social_room.sql','_fireworks_v6_ranked_show.sql','_jungle_cruise_v2.sql'])await root.query(await readFile(new URL(files.find(f=>f.endsWith(suffix)),folder),'utf8'));
const rpc=async(client,name,args=[])=> (await client.query('select public.'+name+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).rows[0].value;
async function sign(client,user){await client.query('set role authenticated');await client.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous','false',false)",[user]);}
await Promise.all([sign(a,A),sign(b,A),sign(c,B)]);
for(const [client,name] of [[a,'QA Expedition A'],[c,'QA Expedition B']]){await rpc(client,'vk_get_profile');await rpc(client,'vk_save_profile',[JSON.stringify({starter:'park',name}),[],null]);}
const legacy=await rpc(c,'vk_jungle_start');assert.equal(legacy.status,'started');
await root.query('update vk_private.online_settings set jungle_v2_enabled=true');
assert.equal((await rpc(c,'vk_jungle_v2_start')).status,'legacy_active');
const results=await Promise.all([rpc(a,'vk_jungle_v2_start'),rpc(b,'vk_jungle_v2_start'),rpc(c,'vk_jungle_start')]);
assert.deepEqual(results.slice(0,2).map(r=>r.status).sort(),['active','started']);assert.equal(results[0].token,results[1].token);
assert.equal(results[2].status,'upgrade_required');
assert.equal((await root.query("select count(*)::int n from vk_private.jungle_v2_runs where status='active'")).rows[0].n,1);
const r=results[0],x=pilot(1);assert.equal(x.s.score,83500);assert.equal(x.s.status,'completed');
await root.query("update vk_private.jungle_v2_runs set seed=$1,started_at=clock_timestamp()-$2::int*interval '1 millisecond' where token=$3",[1,x.t+1500,r.token]);
const before=(await rpc(a,'vk_get_profile')).coins;
const outs=await Promise.all([rpc(a,'vk_jungle_v2_complete',[r.token,JSON.stringify(x.events),x.t]),rpc(b,'vk_jungle_v2_complete',[r.token,JSON.stringify(x.events),x.t]),rpc(c,'vk_jungle_v2_complete',[r.token,JSON.stringify(x.events),x.t])]);
assert.deepEqual(outs.slice(0,2).map(o=>o.status).sort(),['already_completed','completed']);assert.equal(outs[2].status,'invalid');
for(const o of outs.slice(0,2)){assert.equal(o.score,83500);assert.equal(o.coinsAwarded,200);assert.equal(o.profile.coins,before+200);assert.equal(o.profile.pins.filter(id=>id==='jungle-cruise-safari-pin').length,1);}
assert.equal((await root.query("select count(*)::int n from vk_private.jungle_v2_runs where status='completed'")).rows[0].n,1);
assert.equal((await root.query("select sum(coins_awarded)::int n from vk_private.jungle_v2_runs where status='completed'")).rows[0].n,200);
assert.equal((await rpc(a,'vk_jungle_v2_leaderboard'))[0].score,83500);
assert.equal((await rpc(c,'vk_jungle_abort',[legacy.token])).status,'aborted');
await root.query("update vk_private.jungle_v2_runs set ended_at=clock_timestamp()-interval '11 seconds' where user_id=$1",[A]);
const next=await rpc(a,'vk_jungle_v2_start');assert.equal(next.status,'started');
// Disable only the new gate before an active V2 token finishes. Legacy start remains blocked by active V2; completion and abort still allowed.
await root.query('update vk_private.online_settings set jungle_v2_enabled=false');
assert.equal((await rpc(b,'vk_jungle_start')).status,'v2_active');
assert.equal((await rpc(a,'vk_jungle_v2_abort',[next.token])).status,'aborted');
console.log('PASS PostgreSQL 17 native separate-connection races: 2 same-user starts -> 1 token; 2 same-user finishes -> 1 payout, 1 pin, 1 score; cross-account finish denied; legacy blocked while new gate enabled; old in-flight token aborts; rollback gate preserves in-flight V2');
}finally{await Promise.all([root,a,b,c].map(x=>x.end()));}
