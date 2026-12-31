import assert from 'node:assert/strict';
import {createSocialPresence,socialZone,normalizeSocialData} from '../online/social-presence.js';
const A='12345678-1234-4123-8123-000000000001',B='12345678-1234-4123-8123-000000000002';
let t=0;const players=new Map(),messages=[],friends=new Set(),rigs=[];
const me=id=>({id,nickname:id===A?'Guest A':'Guest B'});
const fakeClient=id=>({rpc:async(name,args)=>{
 if(name==='vk_social_sync'){
  if(args.p_zone)players.set(id,{...me(id),zone:args.p_zone,position:args.p_position,yaw:args.p_yaw,wave:args.p_wave,look:{}});
  else players.delete(id);
  return {data:{self:me(id),peers:[...players.values()].filter(p=>p.id!==id&&args.p_zone&&p.zone===args.p_zone),messages:args.p_zone?messages:[],friends:friends.has(id)?[{...me(id===A?B:A),status:'accepted',online:true}]:[]}};
 }
 if(name==='vk_social_chat'){messages.push({id:'12345678-1234-4123-8123-000000000003',senderId:id,nickname:me(id).nickname,text:args.p_text,createdAt:new Date().toISOString()});return {data:{status:'sent'}}}
 if(name==='vk_social_friend'){friends.add(A);friends.add(B);return {data:{status:'accepted'}}}
 if(name==='vk_social_report')return {data:{status:'reported'}};
 return {data:true};
}});
const rigFactory=(_s,_l,onPick)=>{const rig={root:{position:{set(x,y,z){rig.position={x,y,z}}},rotation:{}},step(_dt,moving,wave){rig.wave=wave},dispose(){rig.disposed=true},applyLook(){},onPick};rigs.push(rig);return rig;};
const views={};const make=id=>createSocialPresence({client:fakeClient(id),user:{id},world:{scene:{}},now:()=>t,rigFactory,onData:d=>views[id]=d});
const a=make(A),b=make(B),frame=(x=0,z=110,visible=true)=>({position:{x,y:0,z},visible,gateOpened:true,yaw:0,dt:.016});
const flush=()=>new Promise(r=>setImmediate(r));
assert.equal(socialZone({x:50,y:0,z:120},false), 'village');assert.equal(socialZone({x:0,y:0,z:50},false),null);assert.equal(socialZone({x:0,y:0,z:50},true),'park');
a.update(frame());await flush();b.update(frame(2));await flush();assert.equal(views[B].peers[0].id,A);t+=3000;a.update(frame());await flush();a.update(frame());assert.equal(views[A].peers[0].id,B);assert(rigs.length>0);
assert.equal((await b.sendChat('Hi!')).status,'sent');t+=3000;a.update(frame());await flush();assert.equal(views[A].messages[0].text,'Hi!');
assert.equal((await a.friendAction(B,'accept')).status,'accepted');a.update(frame());await flush();assert.equal(views[A].friends[0].status,'accepted');
assert.equal((await a.reportMessage(messages[0].id)).status,'reported');
t+=3000;b.update(frame(2,0));await flush();a.update(frame());await flush();assert.equal(views[A].peers.length,0);assert(rigs.some(r=>r.disposed));
a.update({visible:false});await flush();assert(!players.has(A));assert.equal(views[A].messages.length,0);
assert.equal(normalizeSocialData({self:me(A),peers:[{...me(B),position:{x:0,y:0,z:-99},yaw:0}]},'esplanade').peers.length,0);
a.destroy();b.destroy();console.log('PASS two-client presence, safe normalized packets, quick chat, friends, reporting, zone isolation, indoor leave and proxy disposal');
assert.equal(socialZone({x:8,y:0,z:-119.5},true),'park');
assert.equal(socialZone({x:8,y:0,z:-131.5},true),'park');
assert.equal(socialZone({x:8,y:0,z:-132.01},true),null);
assert.equal(socialZone({x:40.1,y:0,z:-131},true),null);

// Park directory has its own safe identity-only projection and never creates peers.
const C='12345678-1234-4123-8123-000000000009';
const directory=normalizeSocialData({self:me(A),directory:[{...me(B),position:{x:99,z:99},email:'private@example.test',user_id:'private',token:'secret'},me(A),me(B),me(C),{id:'not a player'}],friends:[{...me(C),status:'blocked'}]},null);
assert.deepEqual(directory.directory,[me(B)]);assert.deepEqual(directory.peers,[]);assert.deepEqual(directory.messages,[]);
console.log('PASS safe identity-only directory projection, block/self filtering and deduplication independent of same-room transport');
