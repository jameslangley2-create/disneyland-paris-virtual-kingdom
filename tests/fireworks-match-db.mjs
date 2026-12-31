import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {randomUUID} from 'node:crypto';
import {makeChallenge,replayScore} from '../models/fireworks/rules.js';
import {createAccountController} from '../online/account.js';
const {PGlite}=await import(process.env.PGLITE_MODULE?pathToFileURL(resolve(process.env.PGLITE_MODULE)).href:'@electric-sql/pglite');
const db=new PGlite();
const ids=Array.from({length:12},(_,i)=>'b8c29999-0000-4000-8000-'+String(i+1).padStart(12,'0'));
const [A,B,C,D,E,F,G,H,I,J,K,L]=ids;
await db.exec(`
 create role anon; create role authenticated;create role service_role;
 create schema auth;create schema realtime;
 create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz);
 create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id) on delete cascade);
 create function auth.uid() returns uuid language sql stable as
 $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create function auth.jwt() returns jsonb language sql stable as
 $$select jsonb_build_object('is_anonymous',coalesce(current_setting('request.jwt.claim.is_anonymous',true),'false')='true')$$;
 grant usage on schema auth to anon,authenticated;
 create table realtime.messages(id serial primary key,extension text,payload jsonb);
 create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
 grant usage on schema realtime to authenticated,anon;
`);
for(let i=0;i<ids.length;i++)await db.query("insert into auth.users(id,email,created_at,email_confirmed_at) values($1,$2,now(),now())",[ids[i],`matchqa${i}@example.invalid`]);
const migrationDir=new URL('../supabase/migrations/',import.meta.url);
for(const file of (await readdir(migrationDir)).filter(n=>n.endsWith('.sql')&&n<=(process.env.VK_LEGACY_TEST_MIGRATION_MAX||'20261230223831_fireworks_multiplayer_matches.sql')).sort()){
 try{await db.exec(await readFile(new URL(file,migrationDir),'utf8'));}catch(e){console.error('MIGRATION FAILED',file);throw e;}
}
const first=async(sql,args=[])=> (await db.query(sql,args)).rows[0];
const rpc=async(fn,args=[])=> (await first('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).value;
const as=async(user,role='authenticated',anonymous=false)=>{await db.exec('reset role;set role '+role);await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false)",[user,String(anonymous)]);};
const join=(request=randomUUID())=>rpc('vk_fireworks_match_join',[request]);
const status=m=>rpc('vk_fireworks_match_status',[m.matchId]);
const checkpoint=(m,round,events)=>rpc('vk_fireworks_match_checkpoint',[m.matchId,m.token,round,JSON.stringify(events)]);
const finish=(m,events)=>rpc('vk_fireworks_match_finish',[m.matchId,m.token,JSON.stringify(events)]);
const leave=m=>rpc('vk_fireworks_match_leave',[m.matchId,m.token]);
const start=()=>rpc('vk_fireworks_start');
const complete=(t,e)=>rpc('vk_fireworks_complete',[t,JSON.stringify(e)]);
const abort=t=>rpc('vk_fireworks_abort',[t]);
const progress=()=>rpc('vk_fireworks_progress');
const profile=()=>rpc('vk_get_profile');
const perfect=()=>rpc('vk_fireworks_perfect_leaderboard');
const save=name=>rpc('vk_save_profile',[JSON.stringify({starter:'park',name}),[],null]);
const cut=[15000,29000,43000,57000],walls=[15000,33000,51000,69000];
const logs=seed=>makeChallenge(seed).map(s=>({id:s.id,t:s.target,type:s.type}));
const prefix=(log,r)=>log.filter(e=>e.t<=cut[r]);
const privateFields=['run_token','user_id','member_token','email','request_id','events'];
async function move(mid,ms,user=A){
 await db.exec('reset role');
 // ONLY local test fixture time travel, never a public RPC.
 await db.query(`with delta as (select clock_timestamp()-($2::int*interval '1 millisecond')-starts_at as d from vk_private.fireworks_matches where id=$1)
  update vk_private.fireworks_matches set starts_at=starts_at+delta.d,join_deadline=join_deadline+delta.d,created_at=created_at+delta.d from delta where id=$1`,[mid,ms]);
 await db.query(`update vk_private.fireworks_runs r set started_at=m.starts_at,expires_at=m.starts_at+interval '12 minutes'
  from vk_private.fireworks_match_players p join vk_private.fireworks_matches m on m.id=p.match_id where r.token=p.run_token and p.match_id=$1 and r.status='active'`,[mid]);
 await as(user);
}
async function ageSolo(token,ms,user=A){
 await db.exec('reset role');await db.query(`with t as (select clock_timestamp()-($2::int*interval '1 millisecond') as s)
 update vk_private.fireworks_runs set started_at=t.s,expires_at=t.s+interval '12 minutes' from t where token=$1`,[token,ms]);await as(user);
}
async function cooldown(user=A){
 await db.exec('reset role');await db.query("update vk_private.fireworks_runs set started_at=started_at-interval '16 seconds',expires_at=expires_at-interval '16 seconds',ended_at=ended_at-interval '16 seconds' where user_id=$1 and status<>'active'",[user]);await as(user);
}
async function expireWait(m,user=A){
 await db.exec('reset role');await db.query("update vk_private.fireworks_matches set created_at=clock_timestamp()-interval '21 seconds',join_deadline=clock_timestamp()-interval '1 second' where id=$1 and starts_at is null",[m.matchId]).catch(async()=>{ // identical timestamp to satisfy constraint
  await db.query("with t as (select clock_timestamp() as n) update vk_private.fireworks_matches set created_at=t.n-interval '21 seconds',join_deadline=t.n-interval '1 second' from t where id=$1 and starts_at is null",[m.matchId]);});
 await as(user);
}
function checkPrivate(m,owner){
 assert(m.players.every(p=>p.id!==owner&&!privateFields.some(k=>k in p)));
 assert.equal(m.players.filter(p=>p.isSelf).length,1);
 assert(!JSON.stringify(m).includes('@example.invalid'));
}
try{
 await db.exec("update vk_private.online_settings set fireworks_enabled=true,social_enabled=true");
 for(let i=0;i<ids.length;i++){await as(ids[i]);await save('Guest '+String.fromCharCode(65+i));}
 await as(A);await assert.rejects(join(),/Multiplayer fireworks unavailable/i);
 // Existing solo still works while new feature is gated off.
 const old=await start();assert.equal(old.status,'started');await ageSolo(old.token,76000);let s=await complete(old.token,logs(old.seed).slice(0,1));assert.equal(s.score,1000);assert.equal(s.coinsAwarded,25);
 await cooldown();
 await db.exec('reset role');await db.exec("update vk_private.online_settings set fireworks_match_enabled=true");
 await as('', 'anon');await assert.rejects(join(),/permission denied/i);
 await as(A,'authenticated',true);await assert.rejects(join(),/registered account/i);
 await as(A);await assert.rejects(db.exec("select * from vk_private.fireworks_matches"),/permission denied/i);
 await assert.rejects(db.exec("select * from vk_private.fireworks_match_players"),/permission denied/i);
 await assert.rejects(db.exec("select vk_private.fireworks_solo_start_internal()"),/permission denied/i);
 // Waiting and solo fallback are genuine, no ranked run or award created.
 const request=randomUUID(),wait=await join(request);assert.equal(wait.status,'waiting');assert.equal(wait.seed,null);assert.equal(wait.players.length,1);assert.equal((await join(request)).matchId,wait.matchId);
 assert.equal((await start()).status,'active_multiplayer');await expireWait(wait);assert.equal((await status(wait)).status,'solo_fallback');assert.equal((await join(request)).status,'solo_fallback');
 let solo=await start();assert.equal(solo.status,'started');assert.equal((await join()).status,'active_solo');assert.equal((await abort(solo.token)).status,'aborted');await cooldown();

 // Eight seats, ninth gets a different genuine waiting match.
 const rqA=randomUUID(),a0=await join(rqA);assert.equal(a0.status,'waiting');
 await as(B);const rqB=randomUUID(),b=await join(rqB);assert.equal(b.status,'scheduled');assert.equal(b.matchId,a0.matchId);assert.equal(b.players.length,2);
 await as(A);const a=await status(a0),alias=randomUUID();assert.equal(a.status,'scheduled');assert.equal(a.seed,b.seed);assert.equal(a.startsAt,b.startsAt);assert.notEqual(a.token,b.token);assert.equal((await join(alias)).token,a.token);
 const members=[a,b];
 for(const user of [C,D,E,F,G,H]){await as(user);let m=await join();assert.equal(m.matchId,a.matchId);assert.equal(m.seed,a.seed);assert.equal(m.startsAt,a.startsAt);members.push(m);}
 await as(H);assert.equal((await status(members.at(-1))).players.length,8);
 await as(I);const ninth=await join();assert.equal(ninth.status,'waiting');assert.notEqual(ninth.matchId,a.matchId);assert.equal((await status(a)).status,'invalid');
 assert.equal((await checkpoint(a,0,[])).status,'invalid');assert.equal((await finish(a,[])).status,'invalid');assert.equal((await leave(a)).status,'invalid');
 await leave(ninth);
 // Forged member token is denied even from a participant.
 await as(B);assert.equal((await finish(a,[])).status,'invalid');
 // Countdown includes no award ledger token and no premature completion.
 await as(A);checkPrivate(await status(a),A);assert.equal((await checkpoint(a,0,[])).checkpointStatus,'too_early');assert.equal((await finish(a,[])).status,'too_early');
 assert.equal((await start()).status,'active_multiplayer');
 const log=logs(a.seed);assert.equal(replayScore(a.seed,log).score,36000);
 await move(a.matchId,2000,A);const playing=await status(a);assert.equal(playing.status,'playing');assert.equal(playing.round,0);
 assert.equal((await checkpoint(a,0,prefix(log,0))).checkpointStatus,'too_early');
 await db.exec('reset role');const hidden=(await first("select run_token from vk_private.fireworks_match_players where match_id=$1 and user_id=$2",[a.matchId,A])).run_token;assert(hidden&&hidden!==a.token);
 await as(A);assert.equal((await complete(hidden,log)).status,'invalid');assert.equal((await abort(hidden)).status,'invalid');
 await as(B);assert.equal((await status(b)).status,'playing');checkPrivate(await status(b),B);
 // Real shared round clocks and immutable prior replay.
 for(let r=0;r<4;r++){
  await move(a.matchId,walls[r]+100,A);
  const snap=await status(a);assert.equal(snap.status,'break');assert.equal(snap.round,r);assert.equal(snap.activeElapsedMs,cut[r]);
  const events=prefix(log,r);
  assert.equal((await checkpoint(a,r,[...events,{...log.at(-1)}])).checkpointStatus,'invalid');
  let cp=await checkpoint(a,r,events);assert.equal(cp.checkpointStatus,'accepted');assert.equal(cp.score,events.length*1000);
  assert.deepEqual(cp.ownEvents,events);assert.equal(cp.submittedRound,r);
  assert.equal((await checkpoint(a,r,events)).checkpointStatus,'already_submitted');
  const mutated=events.map((e,i)=>i===0?{...e,type:(e.type+1)%5}:e);
  assert.equal((await checkpoint(a,r,mutated)).checkpointStatus,'closed');
  await as(B);
  // B missed round zero; no delayed retrospective score in round one.
  if(r===1){assert.equal((await checkpoint(b,r,events)).checkpointStatus,'invalid');}
  if(r>=1){const eligible=events.filter(e=>e.t>cut[0]);const cb=await checkpoint(b,r,eligible);assert.equal(cb.checkpointStatus,'accepted');assert.equal(cb.score,eligible.length*1000);}
  const board=await status(b);assert.equal(board.players.find(q=>q.id===a.players.find(p=>p.isSelf).id).score,events.length*1000);
  await as(A);
 }
 // 75 seconds alone (legacy solo minimum) cannot pay a multiplayer run.
 await move(a.matchId,76000,A);assert.equal((await finish(a,log)).status,'too_early');assert.equal((await complete(hidden,log)).status,'invalid');
 // Round break window is closed on wall clock even for another member.
 await as(C);assert.equal((await checkpoint(members[2],0,prefix(log,0))).checkpointStatus,'closed');
 await move(a.matchId,91100,A);const atEnd=await status(a);assert.equal(atEnd.status,'finished');assert.equal(atEnd.ownStatus,'joined');
 const changed=log.map((e,i)=>i===0?{...e,type:(e.type+1)%5}:e);assert.equal((await finish(a,changed)).status,'invalid');
 const receipts=await Promise.all([finish(a,log),finish(a,log)]);
 assert.deepEqual(receipts.map(r=>r.status).sort(),['already_completed','completed']);
 const reward=receipts.find(r=>r.status==='completed');assert.equal(reward.score,36000);assert.equal(reward.coinsAwarded,100);assert(reward.keyAwarded);assert.equal(reward.progress.perfectStreak,1);assert.equal(reward.progress.keys,1);
 assert.equal((await profile()).coins,375);assert.equal((await progress()).shows,2);assert.equal((await perfect())[0].perfectShows,1);
 assert.equal(reward.standings.find(p=>p.isSelf).status,'finished');assert.equal((await join(alias)).status,'finished');assert.equal((await join(rqA)).status,'finished');
 // B independently completes with the verified remaining rounds and receives
 // its own reward; neither player eliminates the other or mints their coins.
 await as(B);let bEnd=await finish(b,log.filter(e=>e.t>cut[0]));assert.equal(bEnd.status,'completed');assert.equal(bEnd.score,29000);assert.equal(bEnd.coinsAwarded,100);assert(!bEnd.keyAwarded);assert.equal((await profile()).coins,350);
 await as(A);assert.equal((await status(a)).players.filter(p=>p.finished).length,2);
 // Same-day solo perfect preserves daily key and counts/streak on the shared
 // authoritative progress ledger.
 await cooldown(A);const second=await start();await ageSolo(second.token,76000);let perfectAgain=await complete(second.token,logs(second.seed));assert.equal(perfectAgain.score,36000);assert(!perfectAgain.keyAwarded);assert.equal(perfectAgain.progress.keys,1);assert.equal(perfectAgain.progress.perfectStreak,2);assert.equal((await perfect())[0].perfectShows,2);
 // Explicit leave during play never pays, stale client cannot resume.
 await as(C);assert.equal((await leave(members[2])).status,'left');assert.equal((await finish(members[2],[])).status,'aborted');assert.equal((await profile()).coins,250);
 // Expired disconnected member has no credited run. Expiry and old token
 // handling only touch the caller, not every other member in the match.
 await move(a.matchId,721000,D);assert.equal((await status(members[3])).status,'expired');assert.equal((await finish(members[3],[])).status,'expired');assert.equal((await profile()).coins,250);
 // Mutual block and suspension do not expose names/scores across the match.
 await db.exec('reset role');await db.query("insert into vk_private.social_players(user_id) values($1),($2) on conflict do nothing",[A,B]);await db.query('insert into vk_private.social_blocks(blocker,blocked) values($1,$2)',[A,B]);await db.query("update vk_private.profiles set suspended_at=clock_timestamp() where user_id=$1",[C]);
 await as(A);const board=await status(a);assert(!board.players.some(x=>x.nickname==='Guest B'||x.nickname==='Guest C'));
 await as(B);assert(!((await status(b)).players.some(x=>x.nickname==='Guest A')));
 await as(C);await assert.rejects(status(members[2]),/suspended/i);

 // A player leaving the countdown is not a fake second participant.
 await as(J);const jReq=randomUUID(),j=await join(jReq);assert.equal(j.status,'waiting');
 await as(K);const kReq=randomUUID(),k=await join(kReq);assert.equal(k.status,'scheduled');assert.equal(k.matchId,j.matchId);
 assert.equal((await leave(k)).status,'left');
 assert.equal((await status(k)).players.length,1);
 await as(J);assert.equal((await status(j)).status,'waiting');
 await as(L);const l=await join();assert.equal(l.status,'scheduled');assert.equal(l.matchId,j.matchId);
 await leave(l);await as(J);assert.equal((await status(j)).status,'waiting');await leave(j);
 // Authenticated account controller integration over genuine local SQL with
 // only a synthetic Supabase transport; no remote service or account.
 let tail=Promise.resolve(),lastCalls=[],receivedProfiles=[];
 const config={url:'https://example.supabase.co',publicKey:'sb_publishable_mock'};
 function account(user){
  const session={user:{id:user},access_token:'synthetic local fixture'};
  const client={auth:{onAuthStateChange(fn){queueMicrotask(()=>fn('INITIAL_SESSION',session));return {data:{subscription:{unsubscribe(){}}}};},
   async getSession(){return {data:{session}};}},
   rpc(name,args){const work=async()=>{
    try{
     await as(user);lastCalls.push({name,args});
     const values=Object.values(args).map(v=>v!==null&&typeof v==='object'?JSON.stringify(v):v);
     const data=await rpc(name,values);
     if(data?.players){data.extraSecret='not forwarded';for(const p of data.players)p.user_id=user;}
     return {data};
    }catch(e){return {error:{code:e.code||'test_error',message:e.message}};}
   };const operation=tail.then(work);tail=operation.catch(()=>{});return operation;}};
  return createAccountController({config,clientFactory:async()=>client,onProfile:p=>receivedProfiles.push(p)});
 }
 const ca=account(K),cb=account(L);
 await ca.bootstrap();await ca.loadProfile();await cb.bootstrap();await cb.loadProfile();
 const x=await ca.fireworksMatchJoin(randomUUID()),y=await cb.fireworksMatchJoin(randomUUID());
 assert.equal(x.status,'waiting');assert.equal(y.status,'scheduled');assert.equal(x.matchId,y.matchId);
 const xx=await ca.fireworksMatchStatus(x.matchId);assert.equal(xx.seed,y.seed);assert(!('extraSecret'in xx));assert(xx.players.every(p=>!('user_id'in p)));
 await assert.rejects(ca.fireworksMatchCheckpoint(x.matchId,x.token,0,[{id:0,t:1,type:1},{id:0,t:2,type:1}]),/invalid_fireworks_match_replay/);
 const full=logs(xx.seed);
 for(let r=0;r<4;r++){
  await move(x.matchId,walls[r]+100,K);
  const result=await ca.fireworksMatchCheckpoint(x.matchId,x.token,r,prefix(full,r));assert.equal(result.checkpointStatus,'accepted');assert.equal(result.score,prefix(full,r).length*1000);
 }
 await move(x.matchId,91100,K);
 const actual=await ca.fireworksMatchFinish(x.matchId,x.token,full);
 assert.equal(actual.status,'completed');assert.equal(actual.score,36000);assert.equal(actual.profile.coins,350);assert.equal(actual.match.ownStatus,'finished');assert(actual.progress.keyEarnedToday===true);assert.equal(ca.profile.coins,350);assert(receivedProfiles.some(p=>p.coins===350));
 const partial=await cb.fireworksMatchFinish(y.matchId,y.token,full.filter(e=>e.t>=57000));assert.equal(partial.status,'completed');assert.equal(partial.score,8000);assert.equal(partial.coinsAwarded,25);
 assert.deepEqual(Object.keys(lastCalls.at(-1).args).sort(),['p_events','p_match_id','p_token']);
 assert.equal((await ca.fireworksMatchStatus(x.matchId)).players.filter(q=>q.finished).length,2);
 ca.dispose();cb.dispose();

 // ACL/RLS inspection and broad direct-function bypass attempts.
 await db.exec('reset role');
 const acl=await first(`select has_function_privilege('anon','public.vk_fireworks_match_join(uuid)','execute') as anon,
 has_function_privilege('authenticated','public.vk_fireworks_match_join(uuid)','execute') as auth,
 has_function_privilege('authenticated','vk_private.fireworks_complete_internal(uuid,jsonb)','execute') as bypass,
 has_table_privilege('authenticated','vk_private.fireworks_match_players','select') as read,
 (select relrowsecurity from pg_class where oid='vk_private.fireworks_match_players'::regclass) as rls`);
 assert.deepEqual(acl,{anon:false,auth:true,bypass:false,read:false,rls:true});
 await db.exec("update vk_private.online_settings set fireworks_match_enabled=false");
 await as(A);await assert.rejects(join(),/Multiplayer fireworks unavailable/i);await cooldown(A);const gatedSolo=await start();assert.equal(gatedSolo.status,'started');await abort(gatedSolo.token);
 console.log('PASS synchronized 2-8 ranked matches, exact deterministic replay and all four wall-clock breaks, solo fallback, late/early/modified checkpoint rejection, token isolation, idempotent join/finish, daily key and perfect-show/streak preservation, disconnect/leave, cross-account/blocked/suspended privacy, RLS/ACL and safe default feature gate.');
}finally{await db.close();}
