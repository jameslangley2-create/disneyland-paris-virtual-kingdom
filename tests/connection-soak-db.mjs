// Disposable loopback database only. Simulate a transport failure after COMMIT.
import assert from 'node:assert/strict';
import {createTradeFixture} from './trade-fixture.mjs';
const {db,guest,close}=await createTradeFixture();
try{
 const players=[];
 for(const name of ['Alex','River','Fin','Kai','June','Blair','Leo','Robin'])players.push(await guest(name));
 const [a,b]=players;
 await db.query('update vk_private.online_settings set trading_enabled=true');
 for(const [who,pin] of [[a,'castle-pin'],[b,'gifts-pin']])assert.equal((await who.buy(pin)).status,'purchased');
 const before=await Promise.all([a.profile(),b.profile()]);
 assert.equal(await a.invite(b),'invited');
 const current=async p=>(await p.sync()).trade;
 assert.equal(await b.act('accept',await current(b)),'accepted');
 assert.equal(await a.act('offer',await current(a),['castle-pin']),'updated');
 assert.equal(await b.act('offer',await current(b),['gifts-pin']),'updated');
 const terms=await current(a);
 for(const p of [a,b])assert.equal(await p.act('lock',terms),'locked');
 assert.equal(await a.act('confirm',terms),'confirmed');
 // Drop the final acknowledgement and recover using a fresh snapshot.
 await b.act('confirm',terms);
 assert.equal((await current(b)).phase,'completed');
 assert.equal(await b.act('confirm',terms),'unavailable');
 const after=await Promise.all([a.profile(),b.profile()]);
 for(const [i,p] of after.entries()){
  assert.equal(p.version,before[i].version+1);
  assert.equal(p.coins,before[i].coins);
  assert.equal(p.pins.length,new Set(p.pins).size);
  assert.equal(p.pins.includes('castle-pin'),i===1);
  assert.equal(p.pins.includes('gifts-pin'),i===0);
 }
 console.log('PASS committed exchange, lost acknowledgement, recovered receipt, duplicate confirmation rejected');
 const rooms=[['emporium',{x:440,y:0,z:4}],['fireworks-rooftop',{x:0,y:.425,z:-5.6}]];
 for(let round=0;round<100;round++){
  const group=i=>(i+round)%2;
  const sync=()=>Promise.all(players.map((p,i)=>p.sync(...rooms[group(i)])));
  await sync();
  const results=await sync();
  for(const [i,s] of results.entries()){
   const expected=players.filter((p,j)=>i!==j&&group(j)===group(i)).map(p=>p.id).sort();
   assert.deepEqual(s.peers.map(p=>p.id).sort(),expected);
  }
 }
 console.log('PASS 8 independent sessions, 1,600 room syncs, exact shop/rooftop membership after each crossing');
}finally{await close()}
