import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {randomUUID} from 'node:crypto';
import {setTimeout as wait} from 'node:timers/promises';
import {makeChallenge,replayScore} from '../models/fireworks/rules-v7.js';
// Optional true PostgreSQL race test, deliberately LOOPBACK ONLY. Requires
// a disposable local postgres cluster, not a Supabase URL, service key or
// real account. Creates/drops a uniquely named synthetic database.
const port=Number(process.env.VK_LOCAL_PG_PORT);
if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Set VK_LOCAL_PG_PORT to disposable loopback PostgreSQL port only');
const mod=await import(process.env.PG_MODULE?pathToFileURL(resolve(process.env.PG_MODULE)).href:'pg');
const {Client}=mod.default||mod;
const params={host:'127.0.0.1',port,user:'postgres',database:'postgres',connectionTimeoutMillis:4000};
const server=new Client(params);await server.connect();
const dbName='vk_match_qa_'+randomUUID().replaceAll('-','').slice(0,16),connections=[];
let admin=null;
const users=Array.from({length:16},(_,i)=>'b8c28888-0000-4000-8000-'+String(i+1).padStart(12,'0'));
const dbClient=async(app)=>{
 const c=new Client({...params,database:dbName,application_name:app});await c.connect();connections.push(c);
 await c.query("set statement_timeout='10s';set lock_timeout='8s'");return c;
};
const rpc=async(c,fn,args=[])=> (await c.query('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).rows[0].value;
const userClient=async(i,name=String(i))=>{
 const c=await dbClient('vk_match_user_'+name);await c.query('set role authenticated');
 await c.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous','false',false)",[users[i]]);
 return c;
};
const join=(c,request=randomUUID())=>rpc(c,'vk_fireworks_v7_match_join',[request]);
const status=(c,m)=>rpc(c,'vk_fireworks_v7_match_status',[m.matchId]);
const checkpoint=(c,m,r,e)=>rpc(c,'vk_fireworks_v7_match_checkpoint',[m.matchId,m.token,r,JSON.stringify(e)]);
const finish=(c,m,e)=>rpc(c,'vk_fireworks_v7_match_finish',[m.matchId,m.token,JSON.stringify(e)]);
const leave=(c,m)=>rpc(c,'vk_fireworks_v7_match_leave',[m.matchId,m.token]);
const start=c=>rpc(c,'vk_fireworks_v7_start');
const move=async(mid,ms)=>{
 await admin.query(`with delta as (select clock_timestamp()-($2::int*interval '1 millisecond')-starts_at as d from vk_private.fireworks_v6_matches where id=$1)
 update vk_private.fireworks_v6_matches set starts_at=starts_at+delta.d,join_deadline=join_deadline+delta.d,created_at=created_at+delta.d from delta where id=$1`,[mid,ms]);
 await admin.query(`update vk_private.fireworks_runs r set started_at=m.starts_at,expires_at=m.starts_at+interval '12 minutes'
 from vk_private.fireworks_v6_match_players p join vk_private.fireworks_v6_matches m on m.id=p.match_id where r.token=p.run_token and p.match_id=$1 and r.status='active'`,[mid]);
};
try{
 const address=(await server.query('select inet_server_addr()::text as address')).rows[0].address;
 assert.equal(address,'127.0.0.1/32');
 await server.query('create database '+dbName);
 admin=await dbClient('vk_match_admin');
 await admin.query(`do $$begin create role anon;exception when duplicate_object then null;end$$;
 do $$begin create role authenticated;exception when duplicate_object then null;end$$;
 do $$begin create role service_role;exception when duplicate_object then null;end$$;
 create schema auth;create schema realtime;
 create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz);
 create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id) on delete cascade);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',coalesce(current_setting('request.jwt.claim.is_anonymous',true),'false')='true')$$;
 grant usage on schema auth to anon,authenticated;
 create table realtime.messages(id serial primary key,extension text,payload jsonb);
 create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
 grant usage on schema realtime to authenticated,anon;`);
 for(let i=0;i<users.length;i++)await admin.query('insert into auth.users(id,email,created_at,email_confirmed_at) values($1,$2,now(),now())',[users[i],`concurrency${i}@example.invalid`]);
 const directory=new URL('../supabase/migrations/',import.meta.url);
 for(const file of (await readdir(directory)).filter(n=>n.endsWith('.sql')&&n<='20261231102800_fireworks_v7_grand_finales.sql').sort()){
  try{await admin.query(await readFile(new URL(file,directory),'utf8'));}catch(e){console.error('MIGRATION FAILED',file);throw e;}
 }
 await admin.query('update vk_private.online_settings set fireworks_enabled=true,social_enabled=true');
 const clients=await Promise.all(users.map((_,i)=>userClient(i)));
 for(let i=0;i<clients.length;i++)await rpc(clients[i],'vk_save_profile',[JSON.stringify({starter:'park',name:'Guest '+String.fromCharCode(65+i)}),[],null]);
 // Start a V1 show before activation, then enable. Its exact ledger remains
 // finishable/retriable, but stale clients cannot create any further V1 runs.
 const legacy=await rpc(clients[15],'vk_fireworks_start');assert.equal(legacy.status,'started');
 await admin.query('update vk_private.online_settings set fireworks_v6_enabled=true,fireworks_v7_enabled=true');

 // Concurrent independent authenticated connections compete for seats.
 const requests=Array.from({length:10},()=>randomUUID());
 const joins=await Promise.all(clients.slice(0,10).map((c,i)=>join(c,requests[i])));
 assert(joins.every(m=>['waiting','scheduled'].includes(m.status)));
 const byMatch=new Map();
 for(let i=0;i<joins.length;i++){const m=joins[i];if(!byMatch.has(m.matchId))byMatch.set(m.matchId,[]);byMatch.get(m.matchId).push(i);}
 assert.deepEqual([...byMatch.values()].map(v=>v.length).sort((a,b)=>b-a),[8,2]);
 const [fullId,fullIndexes]=[...byMatch.entries()].find(([,v])=>v.length===8);
 const [smallId,smallIndexes]=[...byMatch.entries()].find(([,v])=>v.length===2);
 const full=await Promise.all(fullIndexes.map(i=>status(clients[i],joins[i])));
 assert(full.every(m=>m.startsAt===full[0].startsAt&&m.seed===full[0].seed&&m.players.length===8));
 const firstIndex=fullIndexes[0],duplicate=await userClient(firstIndex,'duplicate');
 const same=await Promise.all([join(clients[firstIndex],requests[firstIndex]),join(duplicate,requests[firstIndex])]);
 assert(same.every(m=>m.matchId===fullId&&m.token===joins[firstIndex].token));
 // Explicit withdrawal of countdown players clears the other match.
 await Promise.all(smallIndexes.map(i=>leave(clients[i],joins[i])));
 // All eight independent players checkpoint and finish in parallel.
 const seenFinale=new Set();const logs=makeChallenge(full[0].seed).filter(s=>!s.finale||(!seenFinale.has(s.round)&&seenFinale.add(s.round))).map(s=>s.finale?{kind:'finale',type:0,t:s.target}:{kind:'hit',id:s.id,t:s.target,type:s.type}).sort((a,b)=>a.t-b.t||(a.id||0)-(b.id||0));
 const cut=Array.from({length:9},(_,i)=>(i+1)*40000),wall=[40000,82000,130000,172000,220000,262000,310000,352000,400000];
 for(let r=0;r<9;r++){
  await move(fullId,wall[r]+150);
  const e=logs.filter(x=>x.t<=cut[r]);
  const values=await Promise.all(fullIndexes.map(i=>checkpoint(clients[i],joins[i],r,e)));
  const expected=replayScore(full[0].seed,e).score;assert(values.every(x=>x.checkpointStatus==='accepted'&&x.score===expected),JSON.stringify({r,expected,seed:full[0].seed,results:values.map(x=>({checkpointStatus:x.checkpointStatus,phase:x.phase,score:x.score,activeElapsedMs:x.activeElapsedMs,submittedRound:x.submittedRound}))}));
  const retry=await checkpoint(duplicate,joins[firstIndex],r,e);assert.equal(retry.checkpointStatus,'already_submitted');
 }
 await move(fullId,442150);
 const results=await Promise.all([...fullIndexes.map(i=>finish(clients[i],joins[i],logs)),finish(duplicate,joins[firstIndex],logs)]);
 assert.equal(results.filter(r=>r.status==='completed').length,8);assert.equal(results.filter(r=>r.status==='already_completed').length,1);
 assert(results.every(r=>r.score===5528&&r.coinsAwarded===100&&r.progress.keys===1&&r.progress.hatQualifyingShows===1&&r.progress.gamesPlayed===1));
 const board=await status(clients[firstIndex],joins[firstIndex]);assert(board.players.every(x=>x.finished&&x.score===5528));
 const wallet=(await admin.query(`select count(*)::int as n,min(p.coins)::int as min,max(p.coins)::int as max,sum(g.shows)::int as shows,sum(g.keys_earned)::int as keys,(select sum(gp.games_played)::int from vk_private.fireworks_games_played gp) as played
 from vk_private.fireworks_v6_match_players m join vk_private.profiles p using(user_id) join vk_private.fireworks_progress g using(user_id) where m.match_id=$1`,[fullId])).rows[0];
 assert.deepEqual(wallet,{n:8,min:350,max:350,shows:8,keys:8,played:8});
 // No stale timestamp admission after a real lock wait crossing start time.
 const w=await join(clients[10]),scheduled=await join(clients[11]);assert.equal(w.matchId,scheduled.matchId);
 const lateId=w.matchId;
 await move(lateId,-1400); // actual scheduled start ~1.4s in future
 const locker=await dbClient('vk_match_locker');
 await locker.query('begin');await locker.query('select id from vk_private.fireworks_v6_matches where id=$1 for update',[lateId]);
 const inflight=join(clients[12]);
 let observed=false;
 for(let n=0;n<16;n++){await wait(50);const lock=(await admin.query("select wait_event_type from pg_stat_activity where application_name='vk_match_user_12'")).rows[0];if(lock?.wait_event_type==='Lock'){observed=true;break;}}
 assert(observed,'real independent join is waiting on held match row');
 await wait(1550);await locker.query('commit');
 const late=await inflight;assert.notEqual(late.matchId,lateId);assert.equal(late.status,'waiting');
 // Two independent requests from the same account cannot establish both a
 // solo reward run and a shared match seat.
 const raceTwin=await userClient(13,'race_twin');
 const [j,s]=await Promise.all([join(clients[13]),start(raceTwin)]);
 assert((j.status==='active_solo'&&s.status==='started')||(['waiting','scheduled'].includes(j.status)&&s.status==='active_multiplayer'));
 const states=(await admin.query(`select (select count(*)::int from vk_private.fireworks_v6_match_players where user_id=$1 and state='joined') as joined,
 (select count(*)::int from vk_private.fireworks_runs where user_id=$1 and status='active') as runs`,[users[13]])).rows[0];
 assert.equal(states.joined+states.runs,1);
 // A stale cached V1 client cannot acquire another old reward token once
 // V7 is enabled, even when it races a new join. Pre-release V1 remains finishable.
 const crossTwin=await userClient(14,'cross_twin');
 const [v6j,v1s]=await Promise.all([join(clients[14]),rpc(crossTwin,'vk_fireworks_start')]);
 assert(['waiting','scheduled'].includes(v6j.status));assert.equal(v1s.status,'active_other_version');
 const cross=(await admin.query(`select (select count(*)::int from vk_private.fireworks_v6_match_players where user_id=$1 and state='joined') as joined,
 (select count(*)::int from vk_private.fireworks_runs where user_id=$1 and status='active') as runs`,[users[14]])).rows[0];
 assert.equal(cross.joined+cross.runs,1);
 assert.equal((await start(clients[15])).status,'active_legacy');
 assert.equal((await join(clients[15])).status,'active_solo');
 const legacyRules=await import('../models/fireworks/rules.js');
 const oldLog=legacyRules.makeChallenge(legacy.seed).map(s=>({id:s.id,t:s.target,type:s.type}));
 await admin.query("update vk_private.fireworks_runs set started_at=clock_timestamp()-interval '76 seconds',expires_at=clock_timestamp()+interval '644 seconds' where token=$1",[legacy.token]).catch(async()=>{await admin.query("with t as (select clock_timestamp()-interval '76 seconds' as st) update vk_private.fireworks_runs set started_at=t.st,expires_at=t.st+interval '12 minutes' from t where token=$1",[legacy.token]);});
 const legacyTwin=await userClient(15,'legacy_finish_retry');
 const oldResults=await Promise.all([clients[15],legacyTwin].map(c=>rpc(c,'vk_fireworks_complete',[legacy.token,JSON.stringify(oldLog)])));
 assert.equal(oldResults.filter(r=>r.status==='completed').length,1);assert.equal(oldResults.filter(r=>r.status==='already_completed').length,1);
 assert(oldResults.every(r=>r.score===36000&&r.profile.coins===350));assert.equal((await rpc(clients[15],'vk_fireworks_start')).status,'active_other_version');
 const oldPlayed=(await admin.query("select games_played::int n from vk_private.fireworks_games_played where user_id=$1",[users[15]])).rows[0].n;assert.equal(oldPlayed,1);
 console.log('PASS PostgreSQL 17 actual separate connections: concurrent 8+2 seats, same-account idempotent join, simultaneous 8-player checkpoints/finish and duplicate finish exactly eight payments, lock-wait late-join guard, solo-versus-match and cross-version serialization.');
}finally{
 for(const c of connections)await c.end().catch(()=>{});
 // Only the synthetic database created above; never a supplied production DB.
 await server.query('drop database if exists '+dbName+' with (force)').catch(()=>{});
 await server.end();
}
