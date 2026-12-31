import assert from 'node:assert/strict';
import {setTimeout as wait,setImmediate as flush} from 'node:timers/promises';
import {createSocialPresence,normalizeSocialData} from '../online/social-presence.js';
import {freeArrival} from '../online/social-rooms.js';
import {rooftopBlocked} from '../models/fireworks/lobby-layout.js';
import {emporiumBlocks} from '../models/emporium/layout.js';

const self={id:'12345678-1234-4123-8123-000000000001',nickname:'River'};
const peer={id:'12345678-1234-4123-8123-000000000002',nickname:'Robin'};
const shop={room:'emporium',position:{x:440,y:0,z:5.8},scene:{},gateOpened:true,blocksArrival:emporiumBlocks};
const roof={room:'fireworks-rooftop',position:{x:0,y:.425,z:-5.6},scene:{},gateOpened:true,blocksArrival:rooftopBlocked};
const response=position=>({data:{self,peers:[{...peer,position,yaw:0}],trading:true,profileVersion:4}});
for(const room of [shop,roof]){
 const peers=[{position:room.position}];
 const p=freeArrival(room.room,room.position,peers,room.blocksArrival);
 assert(p);assert(!room.blocksArrival(p.x,p.z));assert.equal(p.y,room.position.y);
 assert(!freeArrival(room.room,room.position,peers,()=>true));
 assert(!freeArrival(room.room,p,peers,room.blocksArrival));
 const second=freeArrival(room.room,room.position,[...peers,{position:p}],room.blocksArrival);
 assert(second);assert.notDeepEqual(second,p);
}
const calls=[],rigs=[],statuses=[],moves=[];
let time=0,late,blocked=false,deny=false;
const client={rpc(name,args){
 calls.push({name,...args});
 if(calls.length===1)return new Promise(resolve=>late=resolve);
 if(blocked)return new Promise(()=>{});
 if(deny)return {error:{code:'42501'}};
 return response(args.p_position);
}};
const rigFactory=(scene,look,pick)=>{
 const r={scene,pick,root:{position:{set(){}},rotation:{}},step(){},dispose(){r.disposed=true;}};
 rigs.push(r);return r;
};
const opts={world:{scene:{}},roomSync:true,user:self,now:()=>time,rigFactory,client,
 onStatus:s=>statuses.push(s.state),timeoutMs:30};
const m=createSocialPresence(opts);
const frame={...roof,position:{...roof.position},moveArrival:p=>{moves.push(p);frame.position=p;}};
m.update(shop);m.update(frame);await flush();m.update(frame);
assert.equal(calls.length,2);assert.equal(calls[0].p_stream,calls[1].p_stream);
assert(calls[1].p_sequence>calls[0].p_sequence);assert.equal(moves.length,1);
assert.equal(rigs.length,1);assert.equal(rigs[0].scene,roof.scene);
late(response(shop.position));await flush();
assert.equal(m.getState().data.peers[0].position.z,roof.position.z);
assert.equal(m.getState().data.profileVersion,4);
time=699;m.update(frame);assert.equal(calls.length,2);
time=700;m.update(frame);await flush();assert.equal(calls.length,3);
assert.equal(calls[2].p_position.x,Math.round(moves[0].x*100)/100);
assert.equal(moves.length,1);
time=1500;blocked=true;m.update(frame);await wait(65);
assert.equal(statuses.at(-1),'reconnecting');
assert.equal(m.getState().peers,1); // one missed heartbeat does not blink the avatar
assert.equal(m.blocksMove(roof.position,frame.position,{room:roof.room,scene:roof.scene}),false);
assert.equal((await m.tradeAction('invite',{peer:peer.id})).status,'unavailable');
const count=calls.length;
for(let i=0;i<50;i++){time+=10;m.update({...frame,yaw:i});}
assert.equal(calls.length,count,'walking must respect retry backoff');
blocked=false;time=4600;m.update(frame);await flush();assert.equal(statuses.at(-1),'online');
time=19800;blocked=true;m.update(frame);await wait(55);time=22601;m.update(frame);
assert.equal(m.getState().peers,0);assert.equal(m.getState().data.peers.length,0);
assert(rigs[0].disposed);
blocked=false;time=24000;m.update(frame);await flush();assert.equal(statuses.at(-1),'online');
deny=true;time+=3000;m.update(frame);await flush();
assert.equal(statuses.at(-1),'unavailable');assert.equal(m.getState().peers,0);
m.destroy();

const legacyCalls=[];
const old=createSocialPresence({...opts,client:{rpc(name,args){
 legacyCalls.push(name);
 return name==='vk_social_room_sync'?{error:{code:'PGRST202'}}:{data:{self,peers:[]}};
}}});
old.update(shop);await flush();time+=3000;old.update(shop);await flush();
assert.deepEqual(legacyCalls,['vk_social_room_sync','vk_social_sync','vk_social_sync']);
assert.equal(old.getState().data.trading,false);old.destroy();
const bad={...response(shop.position).data,trade:{id:peer.id,phase:'open',peer,mine:['<b>'],theirs:[],seconds:120,revision:1}};
assert.equal(normalizeSocialData(bad,shop.room).trade,null);
console.log('PASS safe shop and rooftop arrivals, stale packets, timeout, movement backoff, recovery, expiry, revocation and legacy fallback');

// When two players load together, both first reads may be empty. Only the
// higher public ID steps aside on a later read, and never after walking.
for(const [local,remote,walk,expect] of [[self,peer,false,0],[peer,self,false,1],[peer,self,true,0]]){
 let n=0,steps=0;time=0;
 const presence=createSocialPresence({...opts,client:{rpc:()=>({data:{self:local,
  peers:n++===0?[]:[{...remote,position:shop.position,yaw:0}]}})}});
 const arrive={...shop,position:{...shop.position},moveArrival(){steps++;}};
 presence.update(arrive);await flush();presence.update(arrive);
 if(walk)arrive.position.x+=.4;
 time=3000;presence.update(arrive);await flush();presence.update(arrive);
 assert.equal(steps,expect);
 presence.destroy();
}
console.log('PASS simultaneous indoor arrivals yield once without repositioning a walking guest');
