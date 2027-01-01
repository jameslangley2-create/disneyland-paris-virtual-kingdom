// Real migration chain against isolated PostgreSQL; PGlite fallback verifies
// logic and constraints, native PostgreSQL additionally tests overlapping
// independent transactions. Never accepts a non-loopback database URL.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),native=!!process.env.PG_LOCAL_URL;
const base=new URL('../supabase/migrations/',import.meta.url);
const migration=fs.readdirSync(base).find(n=>n.endsWith('_two_daily_treasure_openings.sql'));
assert(migration);
const players=Array.from({length:10},(_,i)=>'aace2233-0000-4000-8000-'+String(i+1).padStart(12,'0'));
let db,Client;
if(native){
 const url=new URL(process.env.PG_LOCAL_URL);assert(['127.0.0.1','localhost'].includes(url.hostname),'Local QA only');
 ({Client}=require(process.env.PG_LOCAL_MODULE||'pg'));db=new Client({connectionString:url.href});await db.connect();
 db.exec=s=>db.query(s);
}else{
 const {PGlite}=await import(process.env.PGLITE_MODULE?pathToFileURL(process.env.PGLITE_MODULE).href:'@electric-sql/pglite');db=new PGlite();
}
const q=async(s,a=[],c=db)=>(await c.query(s,a)).rows[0];
const rpc=async(fn,args=[],c=db)=>(await q('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') value',args,c)).value;
const as=async(i,c=db,role='authenticated',anonymous=false)=>{await c.exec('reset role;set role '+role);await q("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false)",[players[i],String(anonymous)],c);};
const reset=(c=db)=>c.exec('reset role');
const progress=(c=db)=>rpc('vk_pirates_treasure_progress_v3',[],c);
const open=(n,day,c=db)=>rpc('vk_pirates_treasure_open_v3',[n,day],c);
const oldOpen=(n,c=db)=>rpc('vk_pirates_treasure_open_v2',[n],c);
const oldProgress=(c=db)=>rpc('vk_pirates_treasure_progress_v2',[],c);
const readLedger=async i=>{await reset();return (await db.query('select opening_day::text,opening_number,chest_number,coins,kind,pin_id,wear_id from vk_private.pirates_treasure_openings where user_id=$1 order by opening_day,opening_number',[players[i]])).rows;};
const balance=async i=>{await reset();return (await q('select coins from vk_private.profiles where user_id=$1',[players[i]])).coins;};
const pgDraw=async n=>{await reset();assert([0,80,99].includes(n));await db.exec('create or replace function vk_private.pirates_random_below(n integer) returns integer language sql volatile set search_path=pg_catalog as $$select case when n=100 then '+n+' else 0 end$$');};
const pstate=(v,keys,used)=>{assert.equal(v.keys,keys);assert.equal(v.dailyOpenLimit,2);assert.equal(v.dailyOpeningsUsed,used);assert.equal(v.dailyOpeningsRemaining,2-used);assert.equal(v.availableOpenings,Math.min(keys,2-used));assert.equal(v.available,keys>0&&used<2);assert.equal(v.openings.length,used);assert.equal(v.openedToday,used>0);assert.deepEqual(v.opening,v.openings.at(-1)??null);};
try{
await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;create schema realtime;
create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz);
create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id) on delete cascade);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',coalesce(current_setting('request.jwt.claim.is_anonymous',true),'false')='true')$$;
grant usage on schema auth to anon,authenticated;create table realtime.messages(id serial primary key,extension text,payload jsonb);
create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
grant usage on schema realtime to anon,authenticated;`);
for(const f of fs.readdirSync(base).filter(n=>n.endsWith('.sql')&&n<migration).sort())await db.exec(fs.readFileSync(new URL(f,base),'utf8'));
await db.exec('update vk_private.online_settings set treasure_hunt_enabled=true');
const day=(await q("select vk_private.london_day(clock_timestamp())::text day_key")).day_key;
const prior=(await q("select (vk_private.london_day(clock_timestamp())-1)::text day_key")).day_key;
for(let i=0;i<players.length;i++){
 await reset();await db.query('insert into auth.users(id,email,created_at,email_confirmed_at) values($1,$2,now(),now())',[players[i],'chest-test-'+i+'@example.invalid']);
 await as(i);await rpc('vk_save_profile',[JSON.stringify({name:'Chest Test '+i,starter:'park'}),[],null]);
}
await reset();
for(const [i,k,spent] of [[1,1,0],[2,1,0],[3,4,1],[4,4,0],[5,3,0],[6,4,0],[7,2,0],[8,2,0],[9,3,0]]){
 await db.query('insert into vk_private.fireworks_progress(user_id,shows,gold_shows,keys_earned,chests_opened) values($1,$2,$2,$2,$3)',[players[i],k,spent]);
}
await db.query('insert into vk_private.treasure_bonus_progress(user_id,keys_earned) values($1,1)',[players[2]]);
// Legacy first opening on the SAME day is retained and counts as slot one.
await db.query("insert into vk_private.pirates_treasure_openings(user_id,opening_day,chest_number,opened_at,kind,coins) values($1,$2,3,now(),'normal',100)",[players[3],day]);
await db.query("insert into vk_private.pirates_treasure_openings(user_id,opening_day,chest_number,opened_at,kind,coins) values($1,$2,2,now()-interval '1 day','normal',100)",[players[2],prior]);
const snapshot=async(pre=false)=>q("select (select jsonb_agg(to_jsonb(p) order by user_id) from vk_private.profiles p) profiles,(select jsonb_agg(to_jsonb(g) order by user_id) from vk_private.fireworks_progress g) fire,(select jsonb_agg(to_jsonb(b) order by user_id) from vk_private.treasure_bonus_progress b) bonus,(select jsonb_agg("+ (pre?"to_jsonb(o)":"to_jsonb(o)-'opening_number'") +" order by user_id,opening_day) from vk_private.pirates_treasure_openings o) ledger");
const before=await snapshot(true);
await db.exec(fs.readFileSync(new URL(migration,base),'utf8'));
assert.deepEqual(await snapshot(),before);assert.equal((await q('select count(*)::int n from vk_private.pirates_treasure_openings where opening_number<>1')).n,0);
console.log('PASS exact preexisting profiles, key counters and historical chest receipts preserved, including today');
await pgDraw(0);
await as(0);pstate(await progress(),0,0);assert.equal((await open(1,day)).status,'no_key');assert.equal((await open(6,day)).status,'invalid');assert.equal((await open(1,null)).status,'invalid');
await as(1);pstate(await progress(),1,0);const one=await open(4,day);assert.equal(one.status,'opened');pstate(one.progress,0,1);
const retry=await open(4,day);assert.equal(retry.status,'already_opened');assert.deepEqual(retry.reward,one.reward);assert.equal(retry.profile.coins,one.profile.coins);
assert.equal((await open(5,day)).status,'no_key');assert.equal((await oldOpen(1)).status,'already_opened');assert.equal((await oldProgress()).opening.chestNumber,4);
await as(2);pstate(await progress(),2,0);const first=await open(1,day);assert.equal(first.status,'opened');pstate(first.progress,1,1);assert.equal(first.progress.fireworksKeys,0);assert.equal(first.progress.bonusKeys,1);
const second=await open(5,day);assert.equal(second.status,'opened');pstate(second.progress,0,2);assert.equal(second.progress.fireworksKeys,0);assert.equal(second.progress.bonusKeys,0);assert.equal(second.profile.coins,first.profile.coins+100);
const earlier=await open(1,day);assert.equal(earlier.status,'already_opened');assert.deepEqual(earlier.reward,first.reward);assert.deepEqual(earlier.progress.opening,second.reward);
assert.equal((await open(2,day)).status,'daily_limit');assert.equal((await oldOpen(5)).reward.chestNumber,1);assert.equal((await oldProgress()).opening.chestNumber,1);
await as(3);pstate(await progress(),3,1);const two=await open(1,day);assert.equal(two.status,'opened');pstate(two.progress,2,2);assert.equal((await open(2,day)).status,'daily_limit');assert.equal((await oldOpen(2)).reward.chestNumber,3);
console.log('PASS 0/1/2 key balances, mixed Fireworks/bonus debit, two distinct chest IDs, same-chest retry, third denied with banked keys, cached v2 still first receipt');
await reset();await db.query("update vk_private.pirates_treasure_openings set opening_day=opening_day-1,opened_at=opened_at-interval '1 day' where user_id=$1 and opening_day=$2",[players[3],day]);
await as(3);pstate(await progress(),2,0);
const oldReceipt=await open(1,prior);assert.equal(oldReceipt.status,'already_opened');assert.equal(oldReceipt.receiptDay,prior);assert.deepEqual(oldReceipt.reward,two.reward);pstate(oldReceipt.progress,2,0);
const stale=await open(2,prior);assert.equal(stale.status,'day_changed');assert.equal(stale.reward,null);pstate(stale.progress,2,0);
assert.equal((await open(1,day)).status,'opened');assert.equal((await open(5,day)).status,'opened');
await reset();assert.equal((await q("select (vk_private.london_day('2027-06-18 22:59:59+00'::timestamptz)='2027-06-18'::date and vk_private.london_day('2027-06-18 23:00:00+00'::timestamptz)='2027-06-19'::date and vk_private.london_next_midnight('2027-06-18 12:00+00'::timestamptz)='2027-06-18 23:00+00'::timestamptz and vk_private.london_next_midnight('2027-01-01 12:00+00'::timestamptz)='2027-01-02 00:00+00'::timestamptz) v")).v,true);
console.log('PASS UK midnight rollover including summer DST, past-day exact receipt recovered, stale unclaimed request never consumes new-day key');
await pgDraw(99);
await as(4);const ultra=await open(1,day);assert.equal(ultra.reward.kind,'ultra');assert.equal(ultra.reward.wearId,'pirate-treasure-hat');
const rare=await open(3,day);assert.equal(rare.reward.kind,'rare');assert.equal(rare.reward.coins,250);assert(rare.reward.pinId);assert.equal(rare.profile.ownedItems.filter(x=>x==='wear:pirate-treasure-hat').length,1);
await pgDraw(80);await as(5);const rr1=await open(1,day),rr2=await open(2,day);assert.equal(rr1.reward.kind,'rare');assert.equal(rr2.reward.kind,'rare');assert(rr1.reward.pinId&&rr2.reward.pinId&&rr1.reward.pinId!==rr2.reward.pinId);pstate(rr2.progress,1,2);
await reset();await db.exec("create or replace function vk_private.pirates_random_below(n integer) returns integer language sql volatile set search_path=pg_catalog as $$select case when n=100 then 80 else n-1 end$$");
await as(8);const hm=await open(2,day);assert.match(hm.reward.pinId,/^hm-2019-/);const v1=await rpc('vk_pirates_treasure_open',[5]);assert.equal(v1.status,'already_opened');assert.equal(v1.reward.pinId,null);assert.equal((await rpc('vk_pirates_treasure_progress')).opening.pinId,null);assert.equal((await oldProgress()).opening.pinId,hm.reward.pinId);pstate(await progress(),1,1);
console.log('PASS unchanged normal/rare/ultra amounts, owned-hat converts to rare, neither duplicate wearable nor duplicate rare pin; V1 old-art receipt sanitized, V2/V3 retain exact pin');
await reset();await assert.rejects(db.query("insert into vk_private.pirates_treasure_openings(user_id,opening_day,opening_number,chest_number,opened_at,kind,coins) values($1,$2,3,5,now(),'normal',100)",[players[5],day]),/check constraint/i);
await assert.rejects(db.query("insert into vk_private.pirates_treasure_openings(user_id,opening_day,opening_number,chest_number,opened_at,kind,coins) values($1,$2,2,1,now(),'normal',100)",[players[5],day]),/duplicate key/i);
await as(5);await assert.rejects(db.exec('select * from vk_private.pirates_treasure_openings'),/permission denied/i);await assert.rejects(db.exec('select vk_private.pirates_treasure_open_internal(1,current_date,true,true)'),/permission denied/i);
await as(8,db,'anon');await assert.rejects(progress(),/permission denied/i);
await as(8,db,'authenticated',true);await assert.rejects(progress());
await reset();await db.query('update vk_private.profiles set suspended_at=now() where user_id=$1',[players[7]]);
await as(7);await assert.rejects(progress(),/suspended/i);
console.log('PASS database slot maximum, unique IDs, authenticated-only API, no private direct access or suspended/anonymous grants');
if(native){
 await pgDraw(0);
 const start=(await balance(6));
 const connections=await Promise.all(Array.from({length:5},async()=>{const c=new Client({connectionString:process.env.PG_LOCAL_URL});await c.connect();c.exec=s=>c.query(s);return c;}));
 try{
 // Hold the same canonical profile lock while independent requests start.
 // They all overlap, then serialize after the lock is released.
 await db.exec('begin');await db.query('select user_id from vk_private.profiles where user_id=$1 for update',[players[6]]);
 for(const c of connections)await as(6,c);
 const concurrent=[open(1,day,connections[0]),open(2,day,connections[1]),open(3,day,connections[2]),open(1,day,connections[3]),oldOpen(5,connections[4])];
 await new Promise(r=>setTimeout(r,180));
 const blockers=(await q("select count(*)::int n from pg_stat_activity where wait_event_type='Lock' and query like 'select public.vk_pirates_treasure_open%'")).n;
 assert(blockers>=4,'expected actual simultaneous profile-lock waiters: '+blockers);
 await db.exec('commit');const results=await Promise.all(concurrent);
 const ledger=await readLedger(6);assert.equal(ledger.length,2);assert.equal(new Set(ledger.map(r=>r.chest_number)).size,2);assert.equal((await balance(6)),start+200);
 assert.equal(results.filter(r=>r.status==='opened').length,2);await as(6);pstate(await progress(),2,2);
 console.log('PASS native overlapping 5 RPCs with '+blockers+' observed lock waiters; exactly two canonical receipts, duplicate/retry and legacy interleave spend only two keys');
 const initial=await balance(9);
 await db.exec('begin');await db.query('select user_id from vk_private.profiles where user_id=$1 for update',[players[9]]);
 for(const c of connections)await as(9,c);
 const duplicates=connections.map(c=>open(4,day,c));await new Promise(r=>setTimeout(r,180));
 const duplicateBlockers=(await q("select count(*)::int n from pg_stat_activity where wait_event_type='Lock' and query like 'select public.vk_pirates_treasure_open%'")).n;
 assert(duplicateBlockers>=4);await db.exec('commit');const same=await Promise.all(duplicates);assert.equal(same.filter(r=>r.status==='opened').length,1);assert.equal(same.filter(r=>r.status==='already_opened').length,4);assert(same.every(r=>JSON.stringify(r.reward)===JSON.stringify(same[0].reward)));
 assert.equal((await readLedger(9)).length,1);assert.equal((await balance(9)),initial+100);await as(9);pstate(await progress(),2,1);
 console.log('PASS five overlapping requests for one physical chest, identical receipt, only one debit and one opening slot');
 }finally{await db.exec('rollback').catch(()=>{});await Promise.all(connections.map(c=>c.end()));}
}
}finally{if(native)await db.end();else await db.close();}
