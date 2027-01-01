// Real timers, no network. Exercise idle heartbeats, a suspended renderer,
// and a browser that fails to deliver an online event after reconnecting.
import assert from 'node:assert/strict';
import {setTimeout as sleep} from 'node:timers/promises';
import {createSocialPresence} from '../online/social-presence.js';
const self={id:'12345678-1234-4123-8123-000000000001',nickname:'River'};
let status,fail=false,requests=0,overlap=0;
const frame={position:{x:0,y:0,z:89},gateOpened:true,scene:{}};
const client={async rpc(){
 requests++;overlap++;
 try{
  await sleep(60);
  if(fail)throw Error('Simulated outage');
  return {data:{self,peers:[]}};
 }finally{overlap--;}
}};
const session=createSocialPresence({client,user:self,world:{},autoHeartbeat:true,onStatus:s=>status=s.state});
const rendering=()=>setInterval(()=>session.update(frame),80);
let timer=rendering();
try{
 await sleep(7000);
 assert.equal(status,'online');
 assert(requests>=2);
 clearInterval(timer);
 const first=requests;
 await sleep(21000);
 assert(requests>first,'idle heartbeat missing');
 assert.equal(status,'reconnecting','abandoned frame renewed');
 const retired=requests;
 await sleep(4000);
 assert.equal(requests,retired);
 timer=rendering();
 await sleep(1500);
 assert.equal(status,'online');
 fail=true;session.networkChanged(false);
 await sleep(22000);
 assert.equal(status,'reconnecting');
 fail=false; // No online event. Retry must still resynchronise.
 await sleep(5000);assert.equal(status,'online');
 for(let i=0;i<6;i++){
  await sleep(4200);
  session.networkChanged(false);assert.equal(status,'reconnecting');
  await sleep(1200);
  session.networkChanged(true);await sleep(600);assert.equal(status,'online');
 }
}finally{clearInterval(timer);session.destroy();}
const last=requests;
await sleep(3200);
assert.equal(requests,last);assert.equal(overlap,0);
console.log('PASS real-time heartbeat, idle expiry, 22s outage, silent recovery, six reconnects and timer disposal',last,'requests');
