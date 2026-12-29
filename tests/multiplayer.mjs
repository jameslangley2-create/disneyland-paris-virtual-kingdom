import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {resolve} from "node:path";
import {createMultiplayer,buildOnlineRig,publicNickname,publicLook,worldZone} from "../online/multiplayer.js";
const require=createRequire(import.meta.url);
globalThis.BABYLON=require(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):"babylonjs");
const B=globalThis.BABYLON;
class LocalRealtime {
 constructor(){this.channels=new Set();this.traffic=[];this.tracks=[];}
 client(id,authenticated=true){
  return {auth:{getSession:async()=>({data:{session:authenticated?{user:{id},access_token:"test-only-token"}:null}})},realtime:{setAuth:async()=>{}},
    channel:(topic,options)=>{
     assert(options.config.private===true);assert(!options.config.broadcast.self);
     assert.match(options.config.presence.key,/^vk-/);const hub=this;
     const c={topic,options,key:options.config.presence.key,handlers:{},active:false,meta:null,
      on(kind,filter,fn){this.handlers[kind+":"+filter.event]=fn;return this;},
      subscribe(fn){this.active=true;this.status=fn;hub.channels.add(this);queueMicrotask(()=>{if(this.active)fn("SUBSCRIBED")});return this;},
      presenceState(){const all={};for(const item of hub.channels)if(item.active&&item.topic===this.topic&&item.meta)all[item.key]=[{...item.meta,presence_ref:"local-ref"}];return all;},
      async track(payload){this.meta=structuredClone(payload);hub.tracks.push({topic,key:this.key,payload});hub.sync(this.topic);return "ok";},
      async untrack(){this.meta=null;hub.sync(this.topic);return "ok";},
      async unsubscribe(){this.active=false;this.meta=null;hub.channels.delete(this);hub.sync(this.topic);return "ok";},
      async send(msg){hub.traffic.push({topic,key:this.key,payload:structuredClone(msg.payload)});for(const item of hub.channels)if(item.active&&item.topic===this.topic&&item!==this)item.handlers["broadcast:motion"]?.({payload:msg.payload});return "ok";}
     };return c;
    },removeChannel:c=>c.unsubscribe()};
 }
 sync(topic){for(const c of this.channels)if(c.active&&c.topic===topic)c.handlers["presence:sync"]?.();}
}
let t=0;const now=()=>t,hub=new LocalRealtime(),engine=new B.NullEngine();
const sceneA=new B.Scene(engine),sceneB=new B.Scene(engine);
const statusA=[],statusB=[];
const online=(id,scene,status,authenticated=true)=>createMultiplayer({client:hub.client(id,authenticated),user:{id},world:{scene},onStatus:s=>status.push(s),now});
const a=online("a-account-uuid",sceneA,statusA),b=online("b-account-uuid",sceneB,statusB);
const avatarA={name:"Alice",skin:"#f1c7a5",hair:"#503a32",outfit:"#b02132",trousers:"#303b4a",hat:"round ears"},avatarB={name:"Bob",skin:"#865238",hair:"#241b18",outfit:"#207577",trousers:"#486987"};
const frame=(x,z=109,extra={})=>({zone:z>54?"esplanade":"park",position:{x,y:0,z},yaw:0,avatar:avatarA,visible:true,gateOpened:true,dt:.05,...extra});
const flush=async()=>{for(let i=0;i<10;i++)await new Promise(r=>setImmediate(r));};
a.update(frame(-2));b.update(frame(2,109,{avatar:avatarB}));await flush();
assert.equal(hub.channels.size,2);assert.equal(a.status.peers,1);assert.equal(b.status.peers,1);
a.update(frame(-2));b.update(frame(2,109,{avatar:avatarB}));assert(sceneA.getTransformNodeByName("online-guest"));assert(sceneB.getTransformNodeByName("online-guest"));
const peerA=sceneA.getTransformNodeByName("online-guest"),peerB=sceneB.getTransformNodeByName("online-guest");
assert.equal(peerA.position.x,2);assert.equal(peerB.position.x,-2);
for(const payload of hub.tracks.map(v=>v.payload)){assert(!JSON.stringify(payload).includes("account-uuid"));assert(!JSON.stringify(payload).includes("test-only-token"));assert(!("email" in payload));}
const start=hub.traffic.length;
for(let i=1;i<=60;i++){t+=16;const bx=2+i*.1;b.update(frame(bx,109,{avatar:avatarB}));a.update(frame(-2));}
assert(hub.traffic.length-start<=4,"motion exceeds 4 Hz");assert(peerA.position.x>3&&peerA.position.x<8,"peer interpolated toward new positions");
console.log("PASS authenticated private two-client join, movement, interpolation and 4 Hz throttle");
const stationary=8;const stopTraffic=hub.traffic.length;
t+=260;b.update(frame(stationary,109,{avatar:avatarB}));a.update(frame(-2));
for(let i=0;i<20;i++){t+=200;b.update(frame(stationary,109,{avatar:avatarB}));a.update(frame(-2));}
assert(hub.traffic.length-stopTraffic<=1,"idle broadcast spam");
assert.equal(b.wave(),true);assert.equal(b.wave(),false);t+=260;b.update(frame(stationary,109,{avatar:avatarB}));a.update(frame(-2));
console.log("PASS idle quiet, rate-limited wave");
const bChannel=[...hub.channels].find(c=>c.meta?.nickname==="Bob"),aChannel=[...hub.channels].find(c=>c.meta?.nickname==="Alice");
assert(bChannel&&aChannel);const prior=peerA.position.x;
t+=260;aChannel.handlers["broadcast:motion"]({payload:{v:1,key:bChannel.key,seq:999999,position:{x:900,y:0,z:109},yaw:0}});a.update(frame(-2));assert(peerA.position.x<10,"out-of-range motion accepted");
aChannel.handlers["broadcast:motion"]({payload:{v:1,key:"vk-00000000000000000000000000000000",seq:1,position:{x:12,y:0,z:109},yaw:0}});a.update(frame(-2));assert.equal(a.status.peers,1);
t+=47000;a.update(frame(-2));assert.equal(a.status.peers,0);assert(!sceneA.getTransformNodeByName("online-guest"),"expired rig remained");
console.log("PASS malformed/unknown peer rejected, stale peer expires");
b.update(frame(stationary,109,{avatar:avatarB}));await flush();a.update(frame(-2));assert.equal(a.status.peers,1,"heartbeat restores expired presence");
b.update(frame(1,40,{avatar:avatarB,gateOpened:false}));await flush();a.update(frame(-2));assert.equal(a.status.peers,0);assert.equal(b.status.zone,null);assert.equal(hub.channels.size,1);
b.update(frame(1,40,{avatar:avatarB}));await flush();assert.equal(b.status.zone,"park");assert.equal(a.status.peers,0);
a.update(frame(4,35));await flush();a.update(frame(4,35));b.update(frame(1,40,{avatar:avatarB}));assert.equal(a.status.peers,1);assert.equal(b.status.peers,1);
a.update(frame(210,0,{visible:false}));await flush();b.update(frame(1,40,{avatar:avatarB}));assert.equal(b.status.peers,0);assert(!sceneA.getTransformNodeByName("online-guest"));
console.log("PASS gate guard, zone switching, interior/photo invisibility, remote leave cleanup");
await a.destroy();await b.destroy();assert.equal(hub.channels.size,0);
const guest=createMultiplayer({client:hub.client("guest"),world:{scene:sceneA},now});guest.update(frame(0));await flush();assert.equal(hub.channels.size,0);
const signedOut=online("missing",sceneA,[],false);signedOut.update(frame(0));await flush();assert.equal(hub.channels.size,0);await signedOut.destroy();
assert.equal(publicNickname("<img onerror=x>"),"Park Guest");assert.equal(publicNickname("private@example.com"),"Park Guest");assert.equal(publicNickname("Alice"),"Alice");assert.equal(publicLook({skin:"url(https://other.example/x)",outfit:"#ff0000"}).skin,"#f1c7a5");assert.equal(worldZone({x:160,z:0},true),null);assert.equal(worldZone({x:0,z:50},false),null);
console.log("PASS guest/auth guard, nickname/appearance allowlist, cleanup");
const standalone=buildOnlineRig(sceneA,publicLook(avatarA));const meshes=standalone.root.getChildMeshes();assert(meshes.length<30);for(const mesh of meshes)assert(mesh.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite));standalone.step(.05,true,true);standalone.dispose();assert(!sceneA.getTransformNodeByName("online-guest"));
console.log("PASS lightweight Babylon remote rig geometry and disposal; transport mocked in-memory, live Supabase two-device test still required");
sceneA.dispose();sceneB.dispose();engine.dispose();
