import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {randomUUID} from 'node:crypto';
import {makeChallenge as legacyChallenge} from '../models/fireworks/rules.js';
const rules=await import(process.env.VK_V6_RULES?pathToFileURL(resolve(process.env.VK_V6_RULES)).href:new URL('../models/fireworks/rules-v4.js',import.meta.url).href);
const {createFireworksV6Transport}=await import('../online/fireworks-v6-transport.js');
const timeline=await import('../models/fireworks/timeline-v4.js');
const {PGlite}=await import(process.env.PGLITE_MODULE?pathToFileURL(resolve(process.env.PGLITE_MODULE)).href:'@electric-sql/pglite');
const db=new PGlite();
const ids=Array.from({length:12},(_,i)=>'b8c29994-0000-4000-8000-'+String(i+1).padStart(12,'0'));
const [A,B,C,D,E,F,G,H,I,J,K,L]=ids;
const first=async(sql,args=[])=> (await db.query(sql,args)).rows[0];
const rpc=async(fn,args=[])=> (await first('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).value;
const as=async(user,role='authenticated',anonymous=false)=>{await db.exec('reset role;set role '+role);await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false)",[user,String(anonymous)]);};
const transportRpc=(fn,args,extract)=>rpc(fn,Object.entries(args).map(([k,v])=>k==='p_events'?JSON.stringify(v):v)).then(extract);
const transport=createFireworksV6Transport({enabled:true,rpc:transportRpc});
const join=(request=randomUUID())=>rpc('vk_fireworks_v6_match_join',[request]);
const status=m=>rpc('vk_fireworks_v6_match_status',[m.matchId]);
const checkpoint=(m,round,events)=>rpc('vk_fireworks_v6_match_checkpoint',[m.matchId,m.token,round,JSON.stringify(events)]);
const finish=(m,events)=>rpc('vk_fireworks_v6_match_finish',[m.matchId,m.token,JSON.stringify(events)]);
const leave=m=>rpc('vk_fireworks_v6_match_leave',[m.matchId,m.token]);
const start=()=>rpc('vk_fireworks_v6_start');
const complete=(t,e)=>rpc('vk_fireworks_v6_complete',[t,JSON.stringify(e)]);
const abort=t=>rpc('vk_fireworks_v6_abort',[t]);
const progress=()=>rpc('vk_fireworks_v6_progress');
const profile=()=>rpc('vk_get_profile');
const perfect=()=>rpc('vk_fireworks_perfect_leaderboard');
const logs=seed=>rules.makeChallenge(seed).map(s=>({kind:'hit',id:s.id,t:s.target,type:s.type})).sort((a,b)=>a.t-b.t||a.id-b.id);
const prefix=(log,r)=>log.filter(e=>e.t<(r+1)*40000);
const walls=timeline.ROUND_WINDOWS.map(x=>x.wallEnd);
async function move(mid,ms,user=A){
 await db.exec('reset role');
 // Only local test fixture time travel, never any public RPC or hosted DB.
 await db.query(`with delta as (select clock_timestamp()-($2::int*interval '1 millisecond')-starts_at as d from vk_private.fireworks_v6_matches where id=$1)
  update vk_private.fireworks_v6_matches set starts_at=starts_at+delta.d,join_deadline=join_deadline+delta.d,created_at=created_at+delta.d from delta where id=$1`,[mid,ms]);
 await db.query(`update vk_private.fireworks_runs r set started_at=m.starts_at,expires_at=m.starts_at+interval '12 minutes'
  from vk_private.fireworks_v6_match_players p join vk_private.fireworks_v6_matches m on m.id=p.match_id where r.token=p.run_token and p.match_id=$1 and r.status='active'`,[mid]);
 await as(user);
}
async function ageSolo(token,ms,user=A){await db.exec('reset role');await db.query(`with t as (select clock_timestamp()-($2::int*interval '1 millisecond') as s)
 update vk_private.fireworks_runs set started_at=t.s,expires_at=t.s+interval '12 minutes' from t where token=$1`,[token,ms]);await as(user);}
async function cooldown(user=A){await db.exec('reset role');await db.query("update vk_private.fireworks_runs set started_at=started_at-interval '16 seconds',expires_at=expires_at-interval '16 seconds',ended_at=ended_at-interval '16 seconds' where user_id=$1 and status<>'active'",[user]);await as(user);}
async function expireWait(m,user=A){await db.exec('reset role');await db.query("with t as (select clock_timestamp() as n) update vk_private.fireworks_v6_matches set created_at=t.n-interval '21 seconds',join_deadline=t.n-interval '1 second' from t where id=$1 and starts_at is null",[m.matchId]);await as(user);}
function checkPrivate(m,owner){
 const fields=['run_token','user_id','member_token','email','request_id','events','token','owned_items','coins','pins'];
 assert(m.players.every(p=>p.id!==owner&&!fields.some(k=>k in p)));
 assert(m.players.every(p=>p.look&&typeof p.look==='object'&&!fields.some(k=>k in p.look)&&!('name' in p.look)&&!('starter' in p.look)));
 assert.equal(m.players.filter(p=>p.isSelf).length,1);
 assert.deepEqual(m.players.map(p=>p.rank),m.players.map((_,i)=>i+1));
 const serialized=JSON.stringify(m);assert(!serialized.includes('@example.invalid'));for(const id of ids)assert(!serialized.includes(id));
}
try{
 await db.exec(`create role anon;create role authenticated;create role service_role;
 create schema auth;create schema realtime;
 create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz);
 create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id) on delete cascade);
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 create function auth.jwt() returns jsonb language sql stable as $$ select jsonb_build_object('is_anonymous',coalesce(current_setting('request.jwt.claim.is_anonymous',true),'false')='true') $$;
 grant usage on schema auth to anon,authenticated;create table realtime.messages(id serial primary key,extension text,payload jsonb);
 create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
 grant usage on schema realtime to authenticated,anon;`);
 for(let i=0;i<ids.length;i++)await db.query("insert into auth.users(id,email,created_at,email_confirmed_at) values($1,$2,now(),now())",[ids[i],`v6qa${i}@example.invalid`]);
 const dir=new URL('../supabase/migrations/',import.meta.url);const files=(await readdir(dir)).filter(n=>n.endsWith('.sql')&&n<='20261231092600_fireworks_v6_ranked_show.sql').sort();
 const migration=files.pop();assert(migration.endsWith('_fireworks_v6_ranked_show.sql'));
 for(const file of files){try{await db.exec(await readFile(new URL(file,dir),'utf8'));}catch(e){console.error('MIGRATION FAILED',file);throw e;}}
 await db.exec('update vk_private.online_settings set fireworks_enabled=true,social_enabled=true');
 for(let i=0;i<ids.length;i++){await as(ids[i]);await rpc('vk_save_profile',[JSON.stringify({starter:'park',name:'V6 Guest '+String.fromCharCode(65+i),face:'oval',hairStyle:'classic'}),[],null]);}
 // Legacy ledger exists BEFORE v4 migration. Existing key, perfect, best and coins remain.
 await as(A);const old=await rpc('vk_fireworks_start');assert.equal(old.status,'started');
 await ageSolo(old.token,76000);const legacyEvents=legacyChallenge(old.seed).map(s=>({id:s.id,t:s.target,type:s.type}));
 let legacy=await rpc('vk_fireworks_complete',[old.token,JSON.stringify(legacyEvents)]);assert.equal(legacy.score,36000);assert.equal(legacy.keyAwarded,true);assert.equal(legacy.progress.perfectStreak,1);const legacyCoins=legacy.profile.coins;
 assert.equal((await perfect())[0].perfectShows,1);
 await db.exec('reset role');await db.query("update vk_private.profiles set owned_items=array_append(owned_items,'wear:fireworks-champion-hat') where user_id=$1",[L]);
 await as(J);const oldSolo=await rpc('vk_fireworks_start');assert.equal(oldSolo.status,'started');
 await db.exec('reset role');await db.exec(await readFile(new URL(migration,dir),'utf8'));
 assert.equal((await first('select fireworks_v6_enabled from vk_private.online_settings where id')).fireworks_v6_enabled,false);
 assert.equal((await first('select protocol_version,score,v6_result from vk_private.fireworks_runs where token=$1',[old.token])).score,36000);
 assert.equal((await first('select protocol_version from vk_private.fireworks_runs where token=$1',[old.token])).protocol_version,1);
 assert.equal((await first('select count(*)::int n from vk_private.fireworks_v6_best')).n,0);
 // Exact independent replay parity for empty, perfect, wrong-type, all, mixed scores and malformed events.
 for(const seed of [1,7,99,2147483646]){
  const shells=rules.makeChallenge(seed),full=logs(seed);
  const x=shells[0],wrong={kind:'hit',id:x.id,t:x.target,type:(x.type+1)%2};
  const vectors=[[],full,[wrong],[{kind:'all',t:x.target,type:x.type}],[{kind:'hit',id:x.id,t:x.target-450,type:x.type}]];
  for(const actions of vectors){
   const expected=rules.replayScore(seed,actions),got=(await first('select vk_private.fireworks_v6_replay($1,$2::jsonb) result',[seed,JSON.stringify(actions)])).result;
   assert.deepEqual(got,Object.fromEntries(Object.entries(expected).filter(([k])=>k in got)));
  }
  for(const actions of [[{...full[0],id:999}], [{...full[0],t:400000}], [full[0],full[0]], [{...full[0],extra:true}], [{...full[0],type:6}], [{...full[0],t:full[0].t+0.2}], [{kind:'all',t:1,type:0}]]){
   assert.throws(()=>rules.replayScore(seed,actions));
   assert.equal((await first('select vk_private.fireworks_v6_replay($1,$2::jsonb) result',[seed,JSON.stringify(actions)])).result,null);
  }
 }
 for(const [seed,actions] of [[0,[]],[2147483647,[]],[1,null],[1,{}],[1,Array.from({length:233},()=>({kind:'all',t:10,type:0}))],[1,[{kind:'hit',id:1n.toString(),t:5000,type:0}]]])assert.equal((await first('select vk_private.fireworks_v6_replay($1,$2::jsonb) result',[seed,JSON.stringify(actions)])).result,null);
 // Different production seeds and mixed/nonflawless/all paths must agree.
 for(const seed of [1,7,15703,918122,2147483646]){
  const full=logs(seed);assert.equal(full.length,232);const mix=full.filter((e,i)=>i%3!==2).map((e,i)=>({...e,t:e.t+(i%6===2?245:0)})).sort((a,b)=>a.t-b.t||a.id-b.id);
  const expected=rules.replayScore(seed,mix);const got=(await first('select vk_private.fireworks_v6_replay($1,$2::jsonb) result',[seed,JSON.stringify(mix)])).result;
  assert.deepEqual(got,Object.fromEntries(Object.entries(expected).filter(([k])=>k in got)),'seed '+seed);
 }
 await as(A);assert.equal((await profile()).coins,legacyCoins);assert.equal((await rpc('vk_fireworks_leaderboard'))[0].score,36000);assert.equal((await perfect())[0].perfectShows,1);
 await assert.rejects(start(),/Fireworks v6 unavailable/i);await assert.rejects(join(),/Fireworks v6 unavailable/i);
 let disabledCalls=0;const disabled=createFireworksV6Transport({rpc:()=>{disabledCalls++;}});await assert.rejects(disabled.start(),/v6_transport_disabled/);assert.equal(disabledCalls,0);
 await db.exec('reset role');await db.exec('update vk_private.online_settings set fireworks_v6_enabled=true');
 await as('', 'anon');await assert.rejects(join(),/permission denied/i);await assert.rejects(rpc('vk_fireworks_v6_leaderboard'),/permission denied/i);
 await as(A,'authenticated',true);await assert.rejects(join(),/registered account/i);
 await as(A);await assert.rejects(db.exec('select * from vk_private.fireworks_v6_matches'),/permission denied/i);await assert.rejects(db.exec('select * from vk_private.fireworks_v6_best'),/permission denied/i);await assert.rejects(db.exec("select vk_private.fireworks_v6_replay(1,'[]'::jsonb)"),/permission denied/i);
 assert.equal((await progress()).legacyBest,36000);assert.equal((await progress()).best,0);assert.equal((await progress()).keys,1);
 await cooldown(A);
 // The new queue cannot collide with old solo or old queue; old wrappers cannot expose v4 tokens.
 await as(J);assert.equal((await rpc('vk_fireworks_start')).status,'active_other_version');assert.equal((await start()).status,'active_legacy');assert.equal((await join()).status,'active_solo');assert.equal((await rpc('vk_fireworks_abort',[oldSolo.token])).status,'aborted');await cooldown(J);
 let newSolo=await start();assert.equal(newSolo.status,'started');assert.equal(newSolo.durationMs,400000);assert.equal(newSolo.wallDurationMs,442000);assert.equal((await start()).token,newSolo.token);assert.equal((await rpc('vk_fireworks_start')).status,'active_other_version');assert.equal((await rpc('vk_fireworks_complete',[newSolo.token,'[]'])).status,'invalid');assert.equal((await rpc('vk_fireworks_abort',[newSolo.token])).status,'invalid');assert.equal((await join()).status,'active_solo');assert.equal((await complete(newSolo.token,[])).status,'too_early');assert.equal((await abort(newSolo.token)).status,'aborted');await cooldown(J);
 let newWait=await join();assert.equal(newWait.status,'waiting');assert.equal((await rpc('vk_fireworks_start')).status,'active_other_version');await expireWait(newWait,J);assert.equal((await status(newWait)).status,'solo_fallback');
 // Eight seats and a ninth in a separate wait. Same shared seed and clock.
 await as(A);const rqA=randomUUID(),a0=await join(rqA);assert.equal(a0.status,'waiting');assert.equal((await join(rqA)).matchId,a0.matchId);assert.equal((await start()).status,'active_multiplayer');
 await as(B);const b=await join();assert.equal(b.status,'scheduled');assert.equal(b.matchId,a0.matchId);checkPrivate(b,B);
 await as(A);const a=await status(a0);const alias=randomUUID();assert.equal((await join(alias)).token,a.token);assert.equal(a.seed,b.seed);assert.equal(a.startsAt,b.startsAt);
 const members=[a,b];for(const u of [C,D,E,F,G,H]){await as(u);const m=await join();assert.equal(m.matchId,a.matchId);assert.equal(m.seed,a.seed);assert.equal(m.startsAt,a.startsAt);members.push(m);}
 await as(H);assert.equal((await status(members[7])).players.length,8);
 await as(I);let ninth=await join();assert.equal(ninth.status,'waiting');assert.notEqual(ninth.matchId,a.matchId);assert.equal((await status(a)).status,'invalid');assert.equal((await checkpoint(a,0,[])).status,'invalid');assert.equal((await finish(a,[])).status,'invalid');assert.equal((await leave(a)).status,'invalid');await leave(ninth);
 await as(B);assert.equal((await finish(a,[])).status,'invalid');
 await as(A);assert.equal((await checkpoint(a,0,[])).checkpointStatus,'too_early');assert.equal((await finish(a,[])).status,'too_early');
 const log=logs(a.seed);assert.equal(rules.replayScore(a.seed,log).score,5528);
 await move(a.matchId,500,A);let snap=await status(a);assert.equal(snap.status,'playing');assert.equal(snap.round,0);assert.equal(snap.durationMs,400000);assert.equal(snap.wallDurationMs,442000);assert.equal(snap.cuts.length,9);checkPrivate(snap,A);assert.equal((await transport.status(a.matchId)).matchId,a.matchId);assert.equal((await transport.progress()).legacyBest,36000);
 await db.exec('reset role');const hidden=(await first('select run_token from vk_private.fireworks_v6_match_players where match_id=$1 and user_id=$2',[a.matchId,A])).run_token;assert(hidden&&hidden!==a.token);
 await as(A);assert.equal((await complete(hidden,log)).status,'invalid');assert.equal((await abort(hidden)).status,'invalid');assert.equal((await rpc('vk_fireworks_complete',[hidden,'[]'])).status,'invalid');
 // Full 14 breaks and all eight participants. Early, modified, out-of-range,
 // late backfill, partial reconnect tests in addition to exact score prefix.
 for(let r=0;r<9;r++){
  await move(a.matchId,walls[r]+100,A);
  snap=await status(a);assert.equal(snap.status,'break');assert.equal(snap.round,r);assert.equal(snap.activeElapsedMs,(r+1)*40000);assert.equal(snap.breakKind,r%2===1?'level':'wave');
  const events=prefix(log,r);if(r===0){assert.equal((await checkpoint(a,r,[...events,log.at(-1)])).checkpointStatus,'invalid');assert.equal((await checkpoint(a,r,[{...log[0],type:6}])).checkpointStatus,'invalid');}
  if(r===1){assert.equal((await checkpoint(a,r,events.slice(1))).checkpointStatus,'invalid');}
  for(let i=0;i<8;i++){await as(ids[i]);const result=await checkpoint(members[i],r,events);assert.equal(result.checkpointStatus,'accepted',`user ${i} wave ${r}`);assert.equal(result.score,rules.replayScore(a.seed,events).score);assert.equal(result.submittedRound,r);checkPrivate(result,ids[i]);}
  await as(A);assert.equal((await checkpoint(a,r,events)).checkpointStatus,'already_submitted');assert.equal((await transport.checkpoint(a.matchId,a.token,r,events)).checkpointStatus,'already_submitted');
  const settled=await status(a);assert(settled.players.every(p=>p.submittedRound===r&&p.score===rules.replayScore(a.seed,events).score));
 }
 await move(a.matchId,441000,A);assert.equal((await finish(a,log)).status,'too_early');
 await move(a.matchId,442100,A);
 const receipts=[];for(let i=0;i<8;i++){await as(ids[i]);const before=(await profile()).coins;const f=await finish(members[i],log);assert.equal(f.status,'completed');assert.equal(f.score,5528);assert.equal(f.flawless,232);assert.equal(f.perfect,true);assert.equal(f.coinsAwarded,100);assert.equal(f.profile.coins,before+100);assert.equal(f.keyAwarded,i!==0);assert.equal(f.progress.hatQualifyingShows,1);assert.equal(f.progress.gamesPlayed,i===0?2:1);assert.equal(f.match.ownStatus,'finished');receipts.push(f);const retry=await finish(members[i],[]);assert.equal(retry.status,'already_completed');assert.equal(retry.score,5528);assert.equal(retry.profile.coins,before+100);}
 await as(A);const validated=await transport.finish(a.matchId,a.token,log);assert.equal(validated.status,'already_completed');assert.equal(validated.score,5528);assert.equal(validated.profile.coins,legacyCoins+100);assert.equal(validated.match.players.length,8);assert.equal((await transport.leaderboard()).length,8);assert.equal((await transport.gamesPlayedLeaderboard())[0].gamesPlayed,2);assert.equal((await rpc('vk_fireworks_v6_leaderboard')).length,8);assert.equal((await rpc('vk_fireworks_leaderboard')).length,1);assert.equal((await rpc('vk_fireworks_leaderboard'))[0].score,36000);assert.equal((await perfect())[0].perfectShows,2);
 // Block/suspension hides peer score and looks, even after completion.
 await db.exec('reset role');await db.query('insert into vk_private.social_players(user_id) values($1),($2) on conflict do nothing',[A,B]);await db.query('insert into vk_private.social_blocks(blocker,blocked) values($1,$2)',[A,B]);await db.query('update vk_private.profiles set suspended_at=clock_timestamp() where user_id=$1',[C]);
 await as(A);snap=await status(a);assert.equal(snap.players.length,6);assert(!snap.players.some(x=>x.nickname.includes('Guest B')||x.nickname.includes('Guest C')));checkPrivate(snap,A);assert.equal((await rpc('vk_fireworks_v6_leaderboard')).length,6);
 // Five qualifying V6 shows NON-consecutively, including an imperfect
 // 4800+ score and a low-score and abort between runs. No duplicate awards.
 await cooldown(A);const low=await start();await ageSolo(low.token,442100,A);
 const lowReceipt=await complete(low.token,logs(low.seed).slice(0,1));assert.equal(lowReceipt.progress.hatQualifyingShows,1);assert.equal(lowReceipt.progress.gamesPlayed,3);
 for(let i=0;i<4;i++){
  await cooldown(A);const solo=await start();assert.equal(solo.status,'started');await ageSolo(solo.token,442100,A);
  const events=logs(solo.seed).slice(0,220);const expected=rules.replayScore(solo.seed,events).score;assert(expected>=4800&&expected<5528);
  const f=await complete(solo.token,events);assert.equal(f.score,expected);assert.equal(f.keyAwarded,false);
  assert.equal(f.progress.hatQualifyingShows,2+i);assert.equal(f.championHatAwarded,i===3);
  assert.equal(f.progress.championHatOwned,i===3);
  assert.equal((await complete(solo.token,[])).progress.hatQualifyingShows,2+i);
  if(i===1){await cooldown(A);const abandoned=await start();assert.equal((await abort(abandoned.token)).status,'aborted');assert.equal((await progress()).hatQualifyingShows,3);}
 }
 let p=await progress();assert.equal(p.keys,1);assert.equal(p.legacyBest,36000);assert.equal(p.best,5528);assert.equal(p.championHatOwned,true);assert.equal(p.gamesPlayed,7);assert.equal((await perfect())[0].perfectShows,2);
 await cooldown(A);const imperfect=await start();await ageSolo(imperfect.token,442100,A);const partial=await complete(imperfect.token,logs(imperfect.seed).slice(0,10));assert.equal(partial.perfect,false);assert.equal(partial.progress.hatQualifyingShows,5);assert.equal(partial.progress.championHatOwned,true);assert.equal(partial.progress.gamesPlayed,8);
 await as(L);const zero=await start();const pre=(await profile()).coins;await ageSolo(zero.token,442100,L);const z=await complete(zero.token,[]);assert.equal(z.score,0);assert.equal(z.coinsAwarded,0);assert.equal(z.profile.coins,pre);assert.equal(z.firstPinAwarded,true);assert.equal(z.progress.gamesPlayed,1);assert.equal(z.progress.hatQualifyingShows,0);assert.equal(z.progress.championHatOwned,true);assert.equal(z.championHatAwarded,false);
 // Disconnect timeout and skipped wave: cannot back-fill the closed window.
 await as(J);await cooldown(J);const j0=await join();await as(K);const k=await join();await as(J);const j=await status(j0);const jlog=logs(j.seed);
 await move(j.matchId,walls[0]+6000,J);assert.equal((await checkpoint(j,0,prefix(jlog,0))).checkpointStatus,'closed');
 await move(j.matchId,walls[1]+100,J);assert.equal((await checkpoint(j,1,prefix(jlog,1))).checkpointStatus,'invalid');const secondOnly=prefix(jlog,1).filter(e=>e.t>=40000);assert.equal((await checkpoint(j,1,secondOnly)).checkpointStatus,'accepted');
 await move(j.matchId,721000,J);assert.equal((await status(j)).status,'expired');await as(K);assert.equal((await status(k)).status,'expired');
 console.log('PASS V6 SQL/JS replay parity, legacy records, all 9 breaks × 8 seats, secure idempotent checkpoints/finish, daily shared gate, medals/hat, ranks/appearance/blocks, expiry/fallback, cross-version token exclusion and zero coin score.');
}finally{await db.close();}
