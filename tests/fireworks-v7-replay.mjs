import {makeChallenge,replayScore,validRewardCoins} from '../models/fireworks/rules-v7.js';
import {pathToFileURL} from 'node:url'; const {PGlite}=await import(process.env.PGLITE_MODULE?pathToFileURL(process.env.PGLITE_MODULE).href:'@electric-sql/pglite'); import fs from 'node:fs';import assert from 'node:assert/strict'; const db=new PGlite(); 
const base=new URL('../supabase/migrations/',import.meta.url);const migrationName='20261231102800_fireworks_v7_grand_finales.sql';
try{
await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;create schema realtime;
create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz);
create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id) on delete cascade);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',false)$$;
grant usage on schema auth to anon,authenticated;create table realtime.messages(id serial primary key,extension text,payload jsonb);
create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
grant usage on schema realtime to anon,authenticated;`);
for(const f of fs.readdirSync(base).filter(n=>n.endsWith('.sql')&&n<migrationName).sort())await db.exec(fs.readFileSync(new URL(f,base),'utf8'));console.log('baseline applied');
await db.exec(fs.readFileSync(new URL(migrationName,base),'utf8')); console.log('MIGRATION COMPILED');
await db.exec(fs.readFileSync(new URL('20270101190000_economy_rebalance.sql',base),'utf8'));
for(const seed of [1,9,31773,2147483646,...Array.from({length:20},(_,i)=>7231*i+87)]){
const ch=makeChallenge(seed),perfect=ch.filter(s=>!s.finale||s===ch.find(x=>x.round===s.round&&x.finale)).map(s=>s.finale?{kind:'finale',t:s.target,type:0}:{kind:'hit',id:s.id,t:s.target,type:s.type});
const novice=perfect.filter((_,i)=>i%5!==0).map((e,i)=>({...e,t:e.t+(i%7-3)*120})).sort((a,b)=>a.t-b.t);
for(const e of [perfect,novice,[],[perfect[0]],[{kind:'finale',t:76500,type:0}],[{kind:'finale',t:73900,type:0}],[{kind:'finale',t:77500,type:0}]]){
const js=replayScore(seed,e);const q=(await db.query('select vk_private.fireworks_v7_replay($1,$2::jsonb) result',[seed,JSON.stringify(e)])).rows[0].result;
for(const k of ['score','hits','flawless','multiplier','streak','maxStreak','roundScores','attemptedIds','perfect','tier'])assert.deepEqual(q[k],js[k],k);
assert(validRewardCoins(js.score,q.coins,1),"historical economy migration receipt");
}
let f=ch.find(s=>s.finale),invalids=[[{kind:'finale',t:5000,type:0}],[{kind:'finale',t:f.launch-1,type:0}],[{kind:'finale',t:f.expires+1,type:0}],[{kind:'finale',t:f.target,type:0},{kind:'finale',t:f.target+1,type:0}],[{kind:'hit',id:f.id,t:f.target,type:f.type}],[{kind:'all',t:f.target,type:0}],[{kind:'finale',t:f.target,type:1}]];
for(const e of invalids){assert.throws(()=>replayScore(seed,e));assert.equal((await db.query('select vk_private.fireworks_v7_replay($1,$2::jsonb) result',[seed,JSON.stringify(e)])).rows[0].result,null);}
}
console.log('PASS 168 legal and 168 rejected JS/SQL parity replays'); 
}catch(e){console.error(e);process.exitCode=1;}finally{await db.close();}
