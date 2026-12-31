import assert from 'node:assert/strict';
import {createTradeFixture} from './trade-fixture.mjs';
import {pinCatalog} from '../models/pins/catalogue.js';
import {isRetiredPin} from '../models/pins/buyable-collection.js';

const {db,guest,close,connect}=await createTradeFixture();
try{
 const [a,b,c]=await Promise.all(['Aspen','Blair','Chris'].map(guest));
 const get=async who=>(await who.sync()).trade;
 const cool=()=>db.query('update vk_private.social_players set last_trade_invite=null');
 const start=async()=>{
  await cool();await a.sync();await b.sync();
  assert.equal(await a.invite(b),'invited');
  const t=await get(b);
  assert(t.incoming);assert.equal(t.peer.id,a.id);
  assert.equal(await b.act('accept',t),'accepted');
  return get(a);
 };
 const offer=async(first=['castle-pin'],second=['gifts-pin'])=>{
  let t=await start();
  assert.equal(await a.act('offer',t,first),'updated');
  t=await get(b);assert.deepEqual(t.theirs,first);
  assert.equal(await b.act('offer',t,second),'updated');
  return get(a);
 };
 const lock=async t=>assert.deepEqual(await Promise.all([a.act('lock',t),b.act('lock',t)]),['locked','locked']);
 const allowed=await db.query('select p,vk_private.tradeable_pin(p) ok from unnest($1::text[]) p',[Object.keys(pinCatalog)]);
 for(const {p,ok} of allowed.rows)assert.equal(ok,pinCatalog[p].tradeable&&!isRetiredPin(p),p);
 await assert.rejects(a.invite(b),/Trading unavailable/);
 assert.equal((await a.sync()).trading,false);
 await db.query('update vk_private.online_settings set trading_enabled=true');
 const anon=await connect();await anon.query('set role anon');
 await assert.rejects(anon.query("select public.vk_pin_trade('invite')"),/permission denied/);
 await assert.rejects(a.c.query('select * from vk_private.pin_trades'),/permission denied/);
 await a.c.query("set request.jwt.claim.is_anonymous='true'");
 await assert.rejects(a.invite(b),/registered account/);
 await a.c.query("set request.jwt.claim.is_anonymous='false'");
 await b.sync('fireworks-rooftop',{x:0,y:.425,z:-5.6});
 await assert.rejects(b.sync('emporium',{x:440,y:0,z:1},1),/Superseded/);
 assert.equal(await a.invite(b),'unavailable');
 assert.equal((await a.sync()).peers.some(p=>p.id===b.id),false);
 await b.sync();assert.equal(await a.invite(a),'unavailable');
 for(const [who,pins] of [[a,['castle-pin','bakery-pin','arcade-pin']],[b,['gifts-pin','cafe-pin']]]){
  for(const id of pins)assert.equal((await who.buy(id)).status,'purchased');
 }
 await a.rpc('vk_set_favorite_pins',['castle-pin','arcade-pin']);
 assert.equal(await a.invite(b),'invited');
 const invitation=await get(b);
 assert.equal(await a.act('accept',invitation),'invalid');
 assert.equal(await c.act('accept',invitation),'unavailable');
 assert.equal((await get(c)),null);
 assert.equal(await c.invite(b),'busy');
 assert.equal(await b.act('cancel',invitation),'cancelled');
 assert.equal(await a.invite(b),'rate_limited');
 let t=await start();
 assert.equal(await a.act('confirm',t),'conflict');
 assert.equal(await a.act('lock',t),'conflict');
 for(const pins of [['gifts-pin'],['made-up'],['castle-pin','castle-pin'],[null],['vmk-blank-pin'],['castle-pin','bakery-pin','arcade-pin','gifts-pin','cafe-pin','fireworks-pin']])
  assert.equal(await a.act('offer',t,pins),'invalid');
 await db.query("update vk_private.profiles set pins=pins||array['character-master-pin','vmk-blank-pin'],owned_items=owned_items||array['character-master-pin','vmk-blank-pin'] where user_id=$1",[a.uid]);
 for(const id of ['character-master-pin','vmk-blank-pin'])assert.equal(await a.act('offer',t,[id]),'invalid');
 assert.equal(await a.act('cancel',t),'cancelled');
 t=await offer();
 assert.equal(await b.act('confirm',t),'invalid');
 assert(!JSON.stringify(t).includes(b.uid));assert(!JSON.stringify(t).includes('cafe-pin'));
 await lock(t);
 assert.equal(await a.act('confirm',t),'confirmed');
 assert.equal(await a.act('confirm',t),'confirmed');
 assert.equal(await b.act('offer',t,['cafe-pin']),'invalid');
 assert.equal(await b.act('unlock',t),'updated');
 const reset=await get(b);
 assert(!reset.locked&&!reset.peerLocked&&!reset.confirmed&&!reset.peerConfirmed);
 assert.equal(await b.act('confirm',t),'changed');
 assert.equal(await a.act('lock',reset),'locked');
 assert.equal(await b.act('offer',reset,['cafe-pin']),'updated');
 assert(!(await get(a)).locked);
 await b.sync('fireworks-rooftop',{x:0,y:.425,z:-5.6});
 await b.sync();assert.equal(await get(a),null);
 assert.equal(await b.act('confirm',reset),'unavailable');
 t=await start();
 await db.query("update vk_private.pin_trades set expires_at=clock_timestamp()-interval '1 second'");
 assert.equal(await a.act('lock',t),'expired');
 t=await start();await db.query("update vk_private.social_presence set updated_at=clock_timestamp()-interval '20 seconds' where user_id=$1",[b.uid]);
 assert.equal(await a.act('lock',t),'expired');
 t=await start();await b.rpc('vk_social_leave');
 assert.equal(await a.act('lock',t),'unavailable');
 t=await start();await a.rpc('vk_social_friend',b.id,'block');assert.equal(await b.act('lock',t),'unavailable');
 assert.equal(await b.invite(a),'unavailable');
 await db.query('update vk_private.social_players set last_friend_action=null');
 await a.rpc('vk_social_friend',b.id,'unblock');
 t=await start();await db.query('update vk_private.profiles set suspended_at=now() where user_id=$1',[b.uid]);
 await db.query('update vk_private.profiles set suspended_at=null');
 assert.equal(await a.act('lock',t),'unavailable');
 t=await start();await db.query('update vk_private.online_settings set trading_enabled=false');
 await db.query('update vk_private.online_settings set trading_enabled=true');
 assert.equal(await a.act('lock',t),'unavailable');
 console.log('PASS permissions, enable switch, catalogue, privacy, offer revisions, block, timeout, suspension and room changes');
 // Only one incoming invitation can occupy a player, even on distinct connections.
 await cool();await Promise.all([a.sync(),b.sync(),c.sync()]);
 const invites=await Promise.all([a.invite(b),c.invite(b)]);
 assert.deepEqual(invites.sort(),['busy','invited']);
 await b.act('cancel',await get(b));
 t=await offer(['castle-pin','bakery-pin'],['gifts-pin','cafe-pin']);await lock(t);
 const before=await Promise.all([a.profile(),b.profile()]);
 // Force the second transfer to fail. Both inventories and confirmations roll back.
 await db.query(`create function reject_test() returns trigger language plpgsql as $$
 begin if new.user_id='${b.uid}' then raise exception 'fixture rollback';end if;return new;end $$;
 create trigger reject_test before update of pins on vk_private.profiles for each row execute function reject_test()`);
 assert.equal(await a.act('confirm',t),'confirmed');
 await assert.rejects(b.act('confirm',t),/fixture rollback/);
 assert.deepEqual(await Promise.all([a.profile(),b.profile()]),before);
 await db.query('drop trigger reject_test on vk_private.profiles');
 assert.equal(await a.act('unlock',t),'updated');t=await get(a);await lock(t);
 const results=await Promise.all([a.act('confirm',t),b.act('confirm',t)]);
 assert.deepEqual(results.sort(),['completed','confirmed']);
 assert.equal(await a.act('confirm',t),'unavailable');
 const [pa,pb]=await Promise.all([a.profile(),b.profile()]);
 assert.equal((await get(b)).phase,'completed');
 assert.equal((await a.sync()).profileVersion,pa.version);
 assert.equal(pa.activePin,null);assert.deepEqual(pa.displayedPins,['arcade-pin']);assert.deepEqual(pa.favoritePins,['arcade-pin']);
 for(const [i,p] of [pa,pb].entries()){
  assert.equal(p.coins,before[i].coins);assert.equal(p.version,before[i].version+1);
  for(const k of ['pins','ownedItems']){
   for(const pin of ['gifts-pin','cafe-pin'])assert.equal(p[k].includes(pin),i===0);
   for(const pin of ['castle-pin','bakery-pin'])assert.equal(p[k].includes(pin),i===1);
   assert.equal(p[k].length,new Set(p[k]).size);
  }
 }
 t=await start();assert.equal(await a.act('cancel',t),'cancelled');
 assert.equal(await get(b),null,'no previous receipt resurfaced on cancellation');
 // A separate purchase after the first confirmation prevents a duplicate.
 t=await offer(['gifts-pin'],['castle-pin']);await lock(t);
 await a.act('confirm',t);assert.equal((await b.buy('gifts-pin')).status,'purchased');
 const snapshots=await Promise.all([a.profile(),b.profile()]);
 assert.equal(await b.act('confirm',t),'conflict');
 assert.deepEqual(await Promise.all([a.profile(),b.profile()]),snapshots);
 assert.equal((await db.query("select count(*)::int n from vk_private.pin_trades where phase='completed'")).rows[0].n,1);
 console.log('PASS independent PostgreSQL sessions, racing invites and confirmations, rollback, inventory, replay and purchase conflict');
}finally{await close();}
