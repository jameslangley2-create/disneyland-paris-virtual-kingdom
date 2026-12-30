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
 create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz,aud text,role text,updated_at timestamptz);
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
for(const filename of ['20261229160000_virtual_kingdom_online.sql','20261229164000_virtual_kingdom_admin.sql','20261229184830_virtual_kingdom_multiplayer_rollout_gate.sql','20261229201937_storybook_store_pin.sql','20261229203902_character_master_rewards.sql','20261229220426_private_social_pilot.sql','20261229222149_esmeralda_fortunes.sql','20261229224251_snow_white_ride_rewards.sql','20261229224318_social_fantasyland_bounds.sql','20261229225737_social_avatar_appearance.sql','20261229232106_castle_fireworks.sql','20261229233242_main_street_shop_pins.sql','20261230092956_fireworks_progression.sql','20261230134633_fireworks_reward_participation.sql','20261230134656_open_edition_pin_prices.sql','20261230134902_active_player_count.sql','20261230135125_indoor_social_rooms.sql','20261230135231_public_peer_profile.sql','20261230141912_admin_account_deletion.sql','20261230144441_vmk_buyable_pin_collection.sql','20261230151559_fireworks_champion_hat.sql']){
 await db.exec(await readFile(new URL('../supabase/migrations/'+filename,import.meta.url),'utf8'));
}

for(const f of ['20261230155535_pirates_treasure_room.sql','20261230172504_jungle_cruise_photo_safari.sql','20261230172525_jungle_cruise_dock_social.sql','20261230181810_anniversary_timed_pin_collection.sql'])await db.exec(await readFile(new URL('../supabase/migrations/'+f,import.meta.url),'utf8'));
const migration=process.env.CASEYS_MIGRATION?new URL(process.env.CASEYS_MIGRATION):new URL('../supabase/migrations/20261230185508_caseys_food_challenge.sql',import.meta.url);
await db.exec(await readFile(migration,'utf8'));
const first=async(sql,args=[])=> (await db.query(sql,args)).rows[0];
const rpc=async(fn,args=[])=> (await first('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).value;
const impersonate=async(user,role='authenticated',anon=false)=>{await db.exec('reset role; set role '+role+';');await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false)",[user,String(anon)]);};
const id='caseys-classic-hot-dog',token='bf084ec8-1111-4444-8888-567890abcdef',token2='bf084ec8-1111-4444-8888-567890abcdee';
const buy=(t=token,item=id)=>rpc('vk_caseys_buy_food',[t,item]);
await impersonate(A);await assert.rejects(buy(),/Create your park character/);await rpc('vk_save_profile',[JSON.stringify({name:'Food QA',starter:'park'}),[],null]);
const p=await rpc('vk_get_profile');const bad=await buy(token,'pirate-treasure-hat');assert.equal(bad.status,'invalid');assert.equal(bad.profile.coins,p.coins);
const bought=await buy();assert.equal(bought.status,'purchased');assert.equal(bought.cost,100);assert.equal(bought.profile.coins,p.coins-100);assert.deepEqual(bought.profile.pins,p.pins);assert.deepEqual(bought.profile.ownedItems,p.ownedItems);
const again=await buy();assert.equal(again.status,'already_purchased');assert.equal(again.profile.coins,p.coins-100);assert.equal(again.profile.version,bought.profile.version);
await impersonate(B);await rpc('vk_save_profile',[JSON.stringify({name:'Other QA',starter:'park'}),[],null]);assert.equal((await buy()).status,'purchased');
await db.exec('reset role');await db.query('update vk_private.profiles set coins=99 where user_id=$1',[A]);await impersonate(A);const low=await buy(token2);assert.equal(low.status,'insufficient');assert.equal(low.profile.coins,99);
await db.exec('reset role');await db.query('update vk_private.profiles set coins=200 where user_id=$1',[A]);await impersonate(A);const pair=await Promise.all([buy(token2),buy(token2)]);assert.deepEqual(pair.map(x=>x.status).sort(),['already_purchased','purchased']);assert.equal((await rpc('vk_get_profile')).coins,100);
await db.exec('reset role');assert.equal((await first("select count(*)::int n from vk_private.caseys_food_receipts")).n,3);assert.equal((await first("select has_function_privilege('anon','public.vk_caseys_buy_food(uuid,text)','execute') allowed")).allowed,false);assert.equal((await first("select has_table_privilege('authenticated','vk_private.caseys_food_receipts','select') allowed")).allowed,false);
// Paid challenge protocol and cumulative pin; all activity synthetic.
await db.exec('reset role');await db.query('update vk_private.profiles set coins=2500 where user_id=$1',[A]);await impersonate(A);
const progress=()=>rpc('vk_caseys_challenge_progress'); const start=id=>rpc('vk_caseys_challenge_start',[id]);const finish=(token,bites)=>rpc('vk_caseys_challenge_finish',[token,JSON.stringify(bites)]);const abort=token=>rpc('vk_caseys_challenge_abort',[token]);
let seq=100;const request=()=>`bf084ec8-1111-4444-8888-${String(seq++).padStart(12,'0')}`;
function events(seed,success){let round=0,perfect=0;const xs=[];for(let i=0;i<(success?5:3);i++){let half=1100-65*perfect;let t=round;while(true){const phase=(t-round+((seed%401+137*i)%401))%(2*half),marker=Math.floor(Math.min(phase,2*half-phase)*1000/half),center=430+((seed%141+53*i)%141);if((Math.abs(marker-center)<=105)===success)break;t++;}xs.push({t});round=t+650;if(success)perfect++;}return xs;}
async function age(token){await db.exec('reset role');await db.query("update vk_private.caseys_challenge_runs set started_at=clock_timestamp()-interval '20 seconds',expires_at=clock_timestamp()+interval '100 seconds' where token=$1",[token]);await impersonate(A);}
const firstReq=request();let r=await start(firstReq);assert.equal(r.status,'started');assert.equal(r.profile.coins,2400);assert.equal((await start(firstReq)).token,r.token);assert.equal((await start(request())).token,r.token);assert.equal((await rpc('vk_get_profile')).coins,2400);assert.equal((await finish(r.token,[{t:0},{t:1},{t:2}])).status,'invalid');assert.equal((await finish(r.token,events(r.seed,true))).status,'too_early');
await age(r.token);const failed=await finish(r.token,events(r.seed,false));assert.equal(failed.status,'failed');assert.equal(failed.progress.completed,0);assert.equal((await start(firstReq)).status,'already_completed');assert.equal((await rpc('vk_get_profile')).coins,2400);
r=await start(request());assert.equal((await abort(r.token)).status,'aborted');assert.equal((await finish(r.token,events(r.seed,true))).status,'aborted');assert.equal((await progress()).completed,0);
for(let i=1;i<=15;i++){r=await start(request());assert.equal(r.status,'started');await age(r.token);const replay=events(r.seed,true);const done=await finish(r.token,replay);assert.equal(done.status,'completed');assert.equal(done.successful,true);assert.equal(done.progress.completed,i);assert.equal(done.pinAwarded,i===15);assert.equal(done.progress.pinOwned,i===15);assert.equal(done.profile.coins,2300-i*100);const duplicate=await finish(r.token,replay);assert.equal(duplicate.status,'already_completed');assert.equal(duplicate.progress.completed,i);assert.equal(duplicate.profile.coins,done.profile.coins);}
assert.equal((await rpc('vk_economy_action',['buy_pin','caseys-challenge-pin'])).status,'invalid');const p15=await rpc('vk_get_profile');assert.equal(p15.pins.filter(id=>id==='caseys-challenge-pin').length,1);assert(p15.ownedItems.includes('caseys-challenge-pin'));await impersonate(B);assert.equal((await finish(r.token,events(r.seed,true))).status,'invalid');assert.equal((await progress()).completed,0);
await db.exec('reset role');await db.query('update vk_private.profiles set coins=99 where user_id=$1',[A]);await impersonate(A);assert.equal((await start(request())).status,'insufficient');assert.equal((await rpc('vk_get_profile')).coins,99);await db.exec('reset role');assert.equal((await first("select has_function_privilege('anon','public.vk_caseys_challenge_start(uuid)','execute') allowed")).allowed,false);assert.equal((await first("select has_table_privilege('authenticated','vk_private.caseys_challenge_runs','select') allowed")).allowed,false);
await impersonate(A,'authenticated',true);await assert.rejects(buy(),/registered account/);await db.exec('reset role');await db.query('update vk_private.profiles set suspended_at=now() where user_id=$1',[A]);await impersonate(A);await assert.rejects(buy(),/suspended/);await db.close();console.log('PASS Casey food SQL atomic debit, invalid item, idempotency, per-account scope, low funds, duplicate concurrent retry, unchanged inventory, auth/RLS/suspension; paid challenge replay validation, failed/aborted run, 15 verified completions, one-time reward and cross-account isolation');
