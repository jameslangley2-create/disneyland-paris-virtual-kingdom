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
for(const filename of ['20261229160000_virtual_kingdom_online.sql','20261229164000_virtual_kingdom_admin.sql','20261229184830_virtual_kingdom_multiplayer_rollout_gate.sql','20261229201937_storybook_store_pin.sql','20261229203902_character_master_rewards.sql','20261229220426_private_social_pilot.sql','20261229222149_esmeralda_fortunes.sql','20261229224251_snow_white_ride_rewards.sql','20261229224318_social_fantasyland_bounds.sql','20261229225737_social_avatar_appearance.sql','20261229232106_castle_fireworks.sql','20261229233242_main_street_shop_pins.sql','20261230092956_fireworks_progression.sql','20261230134633_fireworks_reward_participation.sql','20261230135231_public_peer_profile.sql']){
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
const hat='fireworks-champion-hat',hatStyle='fireworks champion hat';
const unlock='wear:'+hat;
const wear=()=>rpc('vk_save_profile',[JSON.stringify({starter:'park',name:'Firework QA',hat:hatStyle}),[],null]);
const buyHat=()=>rpc('vk_economy_action',['buy_clothing',hat]);
const verifyStreak=async(streak,owned=false)=>{
 const p=await progress();assert.equal(p.perfectStreak,streak);assert.equal(p.championHatOwned,owned);
 assert.equal((await profile()).ownedItems.includes(unlock),owned);return p;
}
async function ranked(n=36,user=A){
 await endCooldown(user);const run=await start();assert.equal(run.status,'started');
 await age(run.token,76,user);const result=await complete(run.token,schedule(run.seed).slice(0,n));
 assert.equal(result.status,'completed');assert.equal(result.score,n*1000);return {run,result};
}
try {
 await db.exec('update vk_private.online_settings set fireworks_enabled=true,social_enabled=true');
 await impersonate(A);await save('Firework QA');
 // Past gold history already exists before the new challenge launches.
 const old=await ranked(36);assert.equal(old.result.score,36000);
 await db.exec('reset role');
 const migration=process.env.HAT_MIGRATION?new URL(process.env.HAT_MIGRATION):new URL('../supabase/migrations/20261230151559_fireworks_champion_hat.sql',import.meta.url);
 await db.exec(await readFile(migration,'utf8'));
 await impersonate(A);await verifyStreak(0);assert.equal((await buyHat()).status,'invalid');
 assert.notEqual((await wear()).avatar.hat,hatStyle);
 // Pre-release duplicate does not qualify.
 const oldDuplicate=await complete(old.run.token,schedule(old.run.seed));assert.equal(oldDuplicate.status,'already_completed');assert.equal(oldDuplicate.progress.perfectStreak,0);
 // Perfect runs advance one per verified token, duplicate cannot advance.
 for(let i=1;i<=4;i++){
  const {run,result}=await ranked();assert.equal(result.progress.perfectStreak,i);assert(!result.championHatAwarded);
  const twice=await complete(run.token,schedule(run.seed));assert.equal(twice.status,'already_completed');assert.equal(twice.progress.perfectStreak,i);
 }
 const miss=await ranked(35);assert.equal(miss.result.coinsAwarded,100);await verifyStreak(0);
 await ranked();await verifyStreak(1);
 await endCooldown();const aborted=await start();assert.equal((await abort(aborted.token)).status,'aborted');await verifyStreak(0);
 await ranked();await verifyStreak(1);assert.equal((await abort(aborted.token)).status,'aborted');await verifyStreak(1);
 await endCooldown();const expired=await start();await age(expired.token,725);
 // Rewards screen computes expiry and persists reset, even before next start.
 await verifyStreak(0);assert.equal((await complete(expired.token,[])).status,'expired');
 await ranked();await verifyStreak(1);
 await endCooldown();const expiredAtStart=await start();await age(expiredAtStart.token,745);
 const newRun=await start();assert.equal(newRun.status,'started');await verifyStreak(0);
 assert.equal((await abort(newRun.token)).status,'aborted');
 // Five perfect shows unlock only on the fifth, never by purchase.
 for(let i=1;i<=4;i++){let {result}=await ranked();assert.equal(result.progress.perfectStreak,i);assert(!result.championHatAwarded);}
 await endCooldown();let final=await start();await age(final.token,76);
 const completions=await Promise.all([complete(final.token,schedule(final.seed)),complete(final.token,schedule(final.seed))]);
 assert.deepEqual(completions.map(x=>x.status).sort(),['already_completed','completed']);
 assert(completions.every(x=>x.championHatAwarded&&x.progress.perfectStreak===5&&x.progress.championHatOwned));
 assert.equal((await profile()).ownedItems.filter(x=>x===unlock).length,1);await verifyStreak(5,true);
 assert.equal((await wear()).avatar.hat,hatStyle);
 assert.equal((await buyHat()).status,'owned');
 await ranked(0);await verifyStreak(0,true);assert.equal((await profile()).avatar.hat,hatStyle);
 // Authoritative look through shared-room public profile, not client-supplied.
 const a=(await rpc('vk_social_sync',['esplanade',JSON.stringify({x:0,y:0,z:110}),0,false])).self;
 await impersonate(B);await save('Other Guest');assert.notEqual((await wear()).avatar.hat,hatStyle);assert.equal((await buyHat()).status,'invalid');
 await verifyStreak(0);
 await rpc('vk_social_sync',['esplanade',JSON.stringify({x:2,y:0,z:110}),0,false]);
 const publicLook=await rpc('vk_social_peer_profile',[a.id]);assert.equal(publicLook.status,'ok');assert.equal(publicLook.look.hat,hatStyle);assert(!('ownedItems'in publicLook));
 assert.equal((await complete(final.token,schedule(final.seed))).status,'invalid');await verifyStreak(0);
 await impersonate('', 'anon');await assert.rejects(progress(),/permission denied/i);
 console.log('PASS five consecutive perfect ranked shows, nonperfect/abort/expiry resets, duplicate and parallel completion, no retroactive old wins, wardrobe ownership/price and public appearance, privilege guards, permanent hat');
} finally {await db.close();}
