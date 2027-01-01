// Foreground connection must recover without a single additional WebGL frame.
import assert from 'node:assert/strict';
import {setTimeout as wait} from 'node:timers/promises';
import {createSocialPresence} from '../online/social-presence.js';
const self={id:'12345678-1234-4123-8123-000000000001',nickname:'River'};
const peer={id:'12345678-1234-4123-8123-000000000002',nickname:'Robin'};
const scene={},frame={position:{x:0,y:0,z:110},scene,gateOpened:true};
const calls=[],states=[];
let fail=true,active=0,maxActive=0;
const m=createSocialPresence({autoHeartbeat:true,timeoutMs:80,user:self,world:{scene},onStatus:s=>states.push(s.state),
 client:{async rpc(name,args){
  calls.push({name,args});active++;maxActive=Math.max(active,maxActive);
  try{
   await wait(5);
   if(fail&&calls.length===2)throw Error('Temporary outage');
   return {data:{self,peers:[],directory:[peer],friends:[]}};
  }finally{active--;}
 }}});
try{
 m.update(frame);
 await wait(100);
 assert.equal(states.at(-1),'online');
 await wait(2850);
 assert.equal(states.at(-1),'reconnecting');
 assert.equal(m.getState().data.directory[0].id,peer.id,'brief failure preserves last safe identity snapshot');
 fail=false;
 await wait(3100);
 assert.equal(states.at(-1),'online');
 assert.equal(calls.length,3,'retry works without rendered frames');
 assert.equal(maxActive,1,'no overlapping heartbeat');
 m.update({visible:false});
 await wait(100);
 assert.equal(calls.at(-1).args.p_zone,null,'hide immediately leaves visible presence');
}finally{m.destroy();}
const before=calls.length;
await wait(100);
assert.equal(calls.length,before,'destroy cancels timer');
console.log('PASS independent desktop heartbeat, recovery, single flight, immediate leave and teardown');
