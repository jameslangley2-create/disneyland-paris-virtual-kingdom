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
for(const filename of ['20261229160000_virtual_kingdom_online.sql','20261229164000_virtual_kingdom_admin.sql','20261229184830_virtual_kingdom_multiplayer_rollout_gate.sql','20261229201937_storybook_store_pin.sql','20261229203902_character_master_rewards.sql','20261229220426_private_social_pilot.sql','20261229222149_esmeralda_fortunes.sql','20261229224251_snow_white_ride_rewards.sql','20261229224318_social_fantasyland_bounds.sql','20261229225737_social_avatar_appearance.sql','20261229232106_castle_fireworks.sql','20261229233242_main_street_shop_pins.sql','20261230092956_fireworks_progression.sql','20261230134633_fireworks_reward_participation.sql']){
 await db.exec(await readFile(new URL('../supabase/migrations/'+filename,import.meta.url),'utf8'));
}
const first=async(sql,args=[])=> (await db.query(sql,args)).rows[0];
const rpc=async(fn,args=[])=> (await first('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).value;
const impersonate=async(user,role='authenticated',anon=false)=>{await db.exec('reset role; set role '+role+';');await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false)",[user,String(anon)]);};
const start=()=>rpc('vk_fireworks_start');
const complete=(token,events)=>rpc('vk_fireworks_complete',[token,JSON.stringify(events)]);
const abort=token=>rpc('vk_fireworks_abort',[token]);
const leaderboard=()=>rpc('vk_fireworks_leaderboard');
const profile=()=>rpc('vk_get_profile');
const progress=()=>rpc('vk_fireworks_progress');
const chest=n=>rpc('vk_fireworks_open_chest',[n]);
const save=name=>rpc('vk_save_profile',[JSON.stringify({starter:'park',name}),[],null]);
const buy=id=>rpc('vk_economy_action',['buy_pin',id]);
const reward='castle-fireworks-game-pin',holiday='castle-holiday-pin';
function schedule(seed){
 let s=seed;const next=()=>s=s*48271%2147483647;
 return Array.from({length:36},(_,id)=>{const t=2000+id*2000+next()%601-300,type=next()%5;next();next();return{id,t,type};});
}
async function age(token,seconds,user=A){
 await db.exec('reset role');
 await db.query("with t as (select clock_timestamp()-($2::int*interval '1 second') as started) update vk_private.fireworks_runs set started_at=t.started,expires_at=t.started+interval '12 minutes' from t where token=$1",[token,seconds]);await impersonate(user);
}
async function endCooldown(user=A){
 await db.exec('reset role');await db.query("update vk_private.fireworks_runs set ended_at=ended_at-interval '16 seconds',started_at=started_at-interval '16 seconds',expires_at=expires_at-interval '16 seconds' where user_id=$1 and status<>'active'",[user]);await impersonate(user);
}
try{
 await impersonate('', 'anon');await assert.rejects(start(),/permission denied/i);await assert.rejects(leaderboard(),/permission denied/i);await assert.rejects(progress(),/permission denied/i);await assert.rejects(chest(1),/permission denied/i);
 await impersonate(A,'authenticated',true);await assert.rejects(start(),/registered account/i);
 await impersonate(A);await save('Firework A');await assert.rejects(start(),/unavailable/i);
 await db.exec('reset role');await db.exec('update vk_private.online_settings set fireworks_enabled=true');
 assert.equal((await first('select multiplayer_enabled from vk_private.online_settings')).multiplayer_enabled,false);
 // Exact schedule parity across seeds; scoring boundaries and impossible logs.
 for(const seed of [1,123456789,2147483646]){
  const all=schedule(seed);
  const score=async events=>(await first('select vk_private.fireworks_score($1,$2) as score',[seed,JSON.stringify(events)])).score;
  assert.equal(await score(all),36000);
  for(const [shift,points] of [[0,1000],[100,1000],[101,800],[250,800],[251,500],[450,500],[451,200],[700,200],[-701,0]])assert.equal(await score([{...all[0],t:all[0].t+shift}]),points);
  assert.equal(await score([{...all[0],type:(all[0].type+1)%5}]),0);
  assert.equal(await score([{...all[0],t:all[0].t+701}]),null);
  assert.equal(await score([{...all[0],t:all[0].t-1551}]),null);
  assert.equal(await score([all[0],all[0]]),null);
  assert.equal(await score([all[1],all[0]]),null);
  assert.equal(await score([{...all[0],t:all[0].t+.5}]),null);
  assert.equal(await score([{...all[0],score:36000}]),null);
  assert.equal(await score([{...all[0],id:36}]),null);assert.equal(await score({score:36000}),null);
 }
 for(const [n,tier] of [[0,'complete'],[10999,'complete'],[11000,'bronze'],[18999,'bronze'],[19000,'silver'],[26999,'silver'],[27000,'gold'],[36000,'gold']])assert.equal((await first('select vk_private.fireworks_tier($1) as tier',[n])).tier,tier);
 await impersonate(C);await assert.rejects(start(),/character first/i);
 await impersonate(A);await assert.rejects(db.exec('select * from vk_private.fireworks_runs'),/permission denied/i);
 assert.equal((await buy(reward)).status,'invalid');let purchase=await buy(holiday);assert.equal(purchase.status,'purchased');assert.equal(purchase.profile.coins,125);assert.equal((await buy(holiday)).status,'owned');
 let a=await start();assert.equal(a.status,'started');assert.equal(a.durationMs,75000);assert.equal((await start()).token,a.token);assert(a.seed>=1&&a.seed<=2147483646);
 let log=schedule(a.seed);assert.equal((await complete(a.token,log)).status,'too_early');
 await assert.rejects(db.query("update vk_private.fireworks_runs set started_at=now() where token=$1",[a.token]),/permission denied/i);
 await impersonate(B);await save('Firework B');assert.equal((await complete(a.token,log)).status,'invalid');assert.equal((await abort(a.token)).status,'invalid');assert.equal((await profile()).coins,250);let b=await start();
 await impersonate(A);await age(a.token,74);assert.equal((await complete(a.token,log)).status,'too_early');
 await age(a.token,76);assert.equal((await complete(a.token,[log[0],log[0]])).status,'invalid');
 let gold=await complete(a.token,log);assert.equal(gold.status,'completed');assert.equal(gold.score,36000);assert.equal(gold.tier,'gold');assert.equal(gold.coinsAwarded,100);assert(gold.firstPinAwarded);assert(gold.newBest);assert(gold.keyAwarded);assert.equal(gold.progress.keys,1);assert.equal(gold.progress.goldShows,1);assert.equal(gold.newPins.length,3);assert.equal(gold.profile.coins,225);assert(gold.profile.pins.includes(reward));assert(gold.profile.pins.includes(holiday));assert.equal(gold.leaderboard.length,1);assert.equal(gold.leaderboard[0].score,36000);assert.equal(gold.leaderboard[0].rank,1);assert.notEqual(gold.leaderboard[0].id,A);assert(!JSON.stringify(gold.leaderboard).includes('example.com'));
 let replay=await complete(a.token,[]);assert.equal(replay.status,'already_completed');assert.equal(replay.profile.version,gold.profile.version);assert.equal(replay.score,36000);assert.equal(replay.profile.coins,225);assert.equal(replay.progress.keys,1);assert.equal((await progress()).shows,1);
 assert.equal((await abort(a.token)).status,'already_completed');assert.equal((await start()).status,'cooldown');
 await endCooldown();let second=await start();await age(second.token,76);let bronze=await complete(second.token,schedule(second.seed).slice(0,11));assert.equal(bronze.tier,'bronze');assert.equal(bronze.score,11000);assert.equal(bronze.coinsAwarded,50);assert.equal(bronze.profile.coins,275);assert(!bronze.firstPinAwarded);assert.equal(bronze.profile.pins.filter(x=>x===reward).length,1);assert.equal(bronze.leaderboard[0].score,36000);assert(!bronze.keyAwarded);assert(!bronze.newBest);assert.equal(bronze.progress.keys,1);assert.equal(bronze.progress.shows,2);
 await endCooldown();let third=await start();await age(third.token,76);const dup=await Promise.all([complete(third.token,schedule(third.seed).slice(0,19)),complete(third.token,[])]);assert.deepEqual(dup.map(x=>x.status).sort(),['already_completed','completed']);assert.equal(dup[0].tier,'silver');assert.equal((await profile()).coins,350);
 await endCooldown();let canceled=await start();assert.equal((await abort(canceled.token)).status,'aborted');assert.equal((await complete(canceled.token,[])).status,'aborted');assert.equal((await profile()).coins,350);
 await endCooldown();let expired=await start();await age(expired.token,725);assert.equal((await complete(expired.token,[])).status,'expired');assert.equal((await profile()).coins,350);
 // Complete with zero score, full lanyard, different user.
 await db.exec('reset role');const full=Array.from({length:15},(_,i)=>'fixture-'+i);await db.query('update vk_private.profiles set pins=$1,displayed_pins=$1,active_pin=$2 where user_id=$3',[full,full[0],B]);
 await impersonate(B);await age(b.token,76,B);let ordinary=await complete(b.token,[]);assert.equal(ordinary.status,'completed');assert.equal(ordinary.tier,'complete');assert.equal(ordinary.coinsAwarded,0);assert.equal(ordinary.score,0);assert.equal(ordinary.profile.coins,250);assert(ordinary.profile.pins.includes(reward));assert(!ordinary.profile.displayedPins.includes(reward));assert.equal(ordinary.profile.displayedPins.length,15);assert.equal(ordinary.leaderboard.length,2);assert.equal(ordinary.progress.keys,0);assert.equal((await chest(1)).status,'no_key');
 await endCooldown(B);let lowRun=await start();await age(lowRun.token,76,B);let lowResult=await complete(lowRun.token,schedule(lowRun.seed).slice(0,1));assert.equal(lowResult.tier,'complete');assert.equal(lowResult.score,1000);assert.equal(lowResult.coinsAwarded,25);assert.equal(lowResult.profile.coins,275);assert(!lowResult.firstPinAwarded);
 // Persistent key inventory, fixed chest and idempotent claims.
 await impersonate(A);let opened=await chest(1);assert.equal(opened.status,'opened');assert.equal(opened.coinsAwarded,25);assert(opened.pinAwarded);assert.equal(opened.profile.coins,375);assert(opened.profile.pins.includes('fireworks-treasure-pin'));assert.equal(opened.progress.keys,0);
 assert.equal((await chest(1)).status,'already_claimed');assert.equal((await profile()).coins,375);assert.equal((await chest(2)).status,'no_key');
 // A gold score below the key threshold must not earn a key.
 await endCooldown();let lower=await start();await age(lower.token,76);let lowerResult=await complete(lower.token,schedule(lower.seed).slice(0,29));assert.equal(lowerResult.tier,'gold');assert(!lowerResult.keyAwarded);assert.equal(lowerResult.progress.keys,0);
 // Complete nine additional gold displays; ten golds unlock champion just once.
 for(let i=0;i<8;i++){await endCooldown();const next=await start();await age(next.token,76);const v=await complete(next.token,schedule(next.seed).slice(0,30));assert(v.keyAwarded);assert.equal(v.progress.goldShows,i+3);}
 let achievements=await progress();assert.equal(achievements.goldShows,10);assert.equal(achievements.keys,8);assert(achievements.pins.includes('fireworks-champion-pin'));
 let nextChest=await chest(2);assert.equal(nextChest.status,'opened');assert.equal(nextChest.progress.keys,7);assert(!nextChest.pinAwarded);assert.equal((await chest(2)).status,'already_claimed');
 await assert.rejects(db.exec('select * from vk_private.fireworks_progress'),/permission denied/i);
 // Block filters rankings in both directions, independent of social feature gate.
 await db.exec('reset role');await db.query('insert into vk_private.social_players(user_id) values($1),($2) on conflict do nothing',[A,B]);await db.query('insert into vk_private.social_blocks(blocker,blocked) values($1,$2)',[A,B]);
 await impersonate(A);assert.equal((await leaderboard()).length,1);await impersonate(B);assert.equal((await leaderboard()).length,1);
 await db.exec('reset role');await db.query('delete from vk_private.social_blocks where blocker=$1 and blocked=$2',[A,B]);await db.query('update vk_private.profiles set suspended_at=clock_timestamp() where user_id=$1',[B]);
 await impersonate(A);assert.equal((await leaderboard()).length,1);await impersonate(B);await assert.rejects(leaderboard(),/suspended/i);await assert.rejects(start(),/suspended/i);
 await impersonate(C);await save('Shop QA');let toy=await buy('disney-co-toy-pin');assert.equal(toy.status,'purchased');assert.equal(toy.profile.coins,165);assert(toy.profile.pins.includes('disney-co-toy-pin'));let candy=await buy('candy-palace-pin');assert.equal(candy.status,'purchased');assert.equal(candy.profile.coins,85);assert(candy.profile.pins.includes('candy-palace-pin'));assert.equal((await buy('candy-palace-pin')).status,'owned');assert.equal((await profile()).coins,85);
 await db.exec('reset role');await db.exec('update vk_private.online_settings set fireworks_enabled=false');await impersonate(A);await assert.rejects(start(),/unavailable/i);
 console.log('PASS Fireworks 75s gate, deterministic schedule and scoring parity, malformed log rejection, all four tiers, repeat/abort/expiry/cooldown, unique first-play pin and full lanyard, three shop pin prices and duplicates, canonical best scores and private blocked/suspended leaderboard.');
}finally{await db.close();}
