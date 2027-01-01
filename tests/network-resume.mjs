import assert from 'node:assert/strict';
import {setImmediate as flush} from 'node:timers/promises';
import {createSocialPresence} from '../online/social-presence.js';

const identity=i=>({id:'12345678-1234-4123-8123-'+String(i).padStart(12,'0'),nickname:'Guest'+i});
const self=identity(1),peer=identity(2);
const shop={room:'emporium',position:{x:440,y:0,z:5.8},scene:{},gateOpened:true};
const roof={room:'fireworks-rooftop',position:{x:0,y:.425,z:-5.6},scene:{},gateOpened:true};
let clock=0,status,mutations=0,late,release,stall=false,completed=false,polls=0;
const live=new Set();
function snapshot(position){
 const peers=Array.from({length:8},(_,i)=>({...identity(i+2),position,yaw:0}));
 const message={id:identity(13).id,senderId:peer.id,text:'Hi',createdAt:'2027-01-01T14:00:00Z'};
 return {data:{self,peers:[...peers,peers[0]],messages:[message,message],trading:true,profileVersion:completed?2:1,
 trade:{id:identity(12).id,peer,revision:3,phase:completed?'completed':'open',seconds:30,mine:[],theirs:[],
 incoming:false,locked:true,peerLocked:true,confirmed:false,peerConfirmed:true}}};
}
const client={rpc(name,args){
 if(name==='vk_pin_trade'){
  mutations++;completed=true;
  return new Promise(()=>{}); // transaction committed, acknowledgement lost
 }
 polls++;
 if(stall){stall=false;return new Promise(resolve=>release=resolve);}
 return snapshot(args.p_position);
}};
const session=createSocialPresence({client,user:self,world:{},compact:true,roomSync:true,autoHeartbeat:false,
 timeoutMs:45,now:()=>clock,onStatus:s=>status=s.state,
 rigFactory:()=>{const rig={root:{position:{set(){}},rotation:{}},step(){},dispose(){live.delete(rig)}};
 live.add(rig);return rig;}});
session.update(shop);await flush();
assert.equal(session.getState().data.messages.length,1);
clock+=2700;stall=true;session.update(shop);late=release;
const stale=snapshot(shop.position);stall=true;
const request={id:identity(12).id,revision:3};
assert.equal((await session.tradeAction('confirm',request)).status,'unknown');
assert.equal(status,'reconnecting');
late(stale);await flush();
assert.equal((await session.tradeAction('confirm',request)).status,'unavailable');
release(snapshot(shop.position));await flush();assert.equal(status,'online');
assert.equal(session.getState().data.trade.phase,'completed');
assert.equal((await session.tradeAction('confirm',request)).status,'changed');
assert.equal(mutations,1);
for(let i=0;i<1200;i++){
 const room=i%2?shop:roof;
 clock+=3000;session.update(room);await flush();
 for(let n=0;n<10;n++)session.update(room);
 assert.equal(live.size,8);assert.equal(session.getState().peers,8);
 if(i%10===0){
  session.networkChanged(false);assert.equal(status,'reconnecting');
  const count=polls;session.update(room);assert.equal(polls,count);
  session.networkChanged(true);await flush();assert.equal(status,'online');
  assert.equal(polls,count+1);
 }
}
session.destroy();assert.equal(live.size,0);
const count=polls;session.networkChanged(true);assert.equal(polls,count);
console.log('PASS lost confirmation, stale response, one mutation, 1,200 room changes, 120 reconnects, eight unique peers, all rigs disposed');

// Reversing the distance order of equally close players should not constantly
// tear down and rebuild the avatars on the mobile detail boundary.
let builds=0;
const crowd=createSocialPresence({user:self,world:{},compact:true,autoHeartbeat:false,now:()=>clock,
 client:{rpc(){
  const peers=Array.from({length:9},(_,i)=>({...identity(i+2),yaw:0,
    position:{x:(Math.floor(clock/3000)%2?i:9-i)*.09,y:0,z:90}}));
  return {data:{self,peers}};
 }},
 rigFactory:(_,look,pick,{highDetail})=>{
  builds++;
  return {highDetail,root:{position:{set(){}},rotation:{}},step(){},dispose(){}};
 }});
const park={position:{x:0,y:0,z:90},scene:{}};
for(let i=0;i<100;i++){
 clock+=3000;crowd.update(park);await flush();
 for(let n=0;n<12;n++)crowd.update(park);
}
assert.equal(builds,8);
crowd.destroy();
console.log('PASS 100 close-distance rank changes, eight mobile avatar builds');
