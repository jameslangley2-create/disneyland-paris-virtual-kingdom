import assert from 'node:assert/strict';
import {createSocialPresence,socialZone,normalizeSocialData} from '../online/social-presence.js';
import {SOCIAL_ROOMS,roomForWorld,peerBlocksStep,socialGroundY,socialAvatarScale} from '../online/social-rooms.js';
import {room as hotel} from '../models/hotel-lobby/layout.js';
import {caseysRoom} from '../models/caseys/layout.js';
import {storyRoom} from '../models/storybook/layout.js';
import {emporiumRoom} from '../models/emporium/layout.js';
import {boutiqueRoom} from '../models/castle-boutique/layout.js';
import {disneyCoRoom} from '../models/disney-co/layout.js';
import {motorsRoom} from "../models/motors/layout.js";
import {candyRoom} from '../models/candy-palace/layout.js';
import {castleGalleryRoom,dragonCavernRoom} from '../models/castle/interior-layout.js';
import {rooftopDeck,rooftopSpawn,rooftopFloor} from '../models/fireworks/lobby-layout.js';
const rooms={'hotel-lobby':hotel,caseys:caseysRoom,storybook:storyRoom,emporium:emporiumRoom,boutique:boutiqueRoom,'disney-co':disneyCoRoom,'candy-palace':candyRoom,motors:motorsRoom,'castle-gallery':castleGalleryRoom,'castle-cavern':dragonCavernRoom};
for(const [name,r] of Object.entries(rooms)){
 const b=SOCIAL_ROOMS[name],pos={x:r.x,y:0,z:r.z};
 assert.equal(b.minX,r.x-r.halfW,name);assert.equal(b.maxX,r.x+r.halfW,name);
 assert.equal(b.minZ,r.z-r.halfD,name);assert.equal(b.maxZ,r.z+r.halfD,name);
 assert.equal(socialZone(pos,true,true,name),name);
 assert.equal(socialZone(pos,false,true,name),name==='hotel-lobby'?name:null);
 assert.equal(socialZone(pos,true,true,'unrecognised'),null);
 assert.equal(socialZone({...pos,x:pos.x+1000},true,true,name),null);
 assert.equal(socialZone(pos,true,false,name),null);
}
assert.equal(SOCIAL_ROOMS['fireworks-rooftop'].maxZ,rooftopDeck.maxZ);
assert.equal(roomForWorld({caseys:{inside:true}}),'caseys');
assert.equal(roomForWorld({motors:{inside:true}}),'motors');
assert.equal(roomForWorld({castleTour:{active:'gallery'}}),'castle-gallery');
assert.equal(roomForWorld({}),null);
assert.equal(socialZone({x:310,y:4.245,z:-15},true,true,'castle-gallery'),'castle-gallery');
const roofPos={...rooftopSpawn,y:rooftopFloor(rooftopSpawn.x,rooftopSpawn.z)};
assert.equal(socialZone(roofPos,true,true,'fireworks-rooftop'),'fireworks-rooftop');
assert.equal(socialZone(roofPos,true,true),'park');
assert.equal(socialGroundY('fireworks-rooftop',roofPos.x,roofPos.z),roofPos.y);
assert.equal(socialAvatarScale('fireworks-rooftop'),.73);
// Collision: stop in front, swept crossing also blocked, slide around edge,
// walk away from an existing overlap; distant vertical levels not blocked.
const f=(x,z,y=0)=>({x,y,z});
assert(peerBlocksStep(f(-.9,0),f(-.4,0),f(0,0)));
assert(peerBlocksStep(f(-1,0),f(1,0),f(0,0)));
assert(!peerBlocksStep(f(-.75,0),f(-.75,.5),f(0,0)));
assert(!peerBlocksStep(f(-.3,0),f(-.6,0),f(0,0)));
assert(!peerBlocksStep(f(0,0),f(.2,0),f(0,0)));
assert(peerBlocksStep(f(-.3,0),f(-.1,0),f(0,0)));
assert(!peerBlocksStep(f(-.9,0,3),f(-.4,0,3),f(0,0)));

const A='12345678-1234-4123-8123-000000000001',B='12345678-1234-4123-8123-000000000002';
const parkScene={name:'park'},roofScene={name:'rooftop'},players=new Map(),rigs=[],views={};let t=0;
const meta=id=>({id,nickname:id===A?'Guest A':'Guest B'});
const fakeClient=id=>({rpc:async(name,args)=>{
 if(name!=='vk_social_sync')return {data:{status:'sent'}};
 if(args.p_zone)players.set(id,{...meta(id),zone:args.p_zone,position:args.p_position,yaw:args.p_yaw,wave:args.p_wave,look:{}});
 else players.delete(id);
 return {data:{self:meta(id),peers:[...players.values()].filter(p=>p.id!==id&&args.p_zone&&p.zone===args.p_zone),messages:[],friends:[]}};
}});
function rigFactory(scene,_look,onPick,opts){const rig={scene,root:{position:{set(x,y,z){rig.position={x,y,z};}},rotation:{},scaling:{setAll(s){rig.scale=s;}}},step(){},applyLook(){},dispose(){rig.disposed=true;},opts,onPick};rigs.push(rig);return rig;}
const make=id=>createSocialPresence({client:fakeClient(id),user:{id},world:{scene:parkScene},now:()=>t,rigFactory,onData:d=>views[id]=d});
const a=make(A),b=make(B),flush=()=>new Promise(r=>setImmediate(r));
const frame=(room,x=440,z=5,scene=parkScene,y=0)=>({room,gateOpened:true,scene,position:{x,y,z},dt:.05,yaw:0,visible:true});
async function updateBoth(af,bf){t+=3000;a.update(af);await flush();b.update(bf);await flush();t+=3000;a.update(af);await flush();a.update(af);b.update(bf);}
await updateBoth(frame('emporium',438),frame('emporium',440));assert.equal(views[A].peers[0].id,B);
assert.equal(rigs.filter(r=>!r.disposed).length,2);
assert(a.blocksMove(f(439,5),f(439.6,5),{room:'emporium',scene:parkScene}));
assert(!a.blocksMove(f(439,5),f(439,5.5),{room:'emporium',scene:parkScene}));
assert(!a.blocksMove(f(439.6,5),f(439,5),{room:'emporium',scene:parkScene}));
assert(!a.blocksMove(f(439,5),f(439.6,5),{room:'emporium',scene:roofScene}));
await updateBoth(frame('emporium',438),frame('caseys',210));assert.equal(views[A].peers.length,0);
assert(!a.blocksMove(f(439,5),f(439.6,5),{room:'emporium',scene:parkScene}));
await updateBoth(frame('fireworks-rooftop',-2,-5.6,roofScene,.425),frame('fireworks-rooftop',0,-5.6,roofScene,.425));
assert.equal(views[A].peers[0].id,B);assert(rigs.filter(r=>!r.disposed).every(r=>r.scene===roofScene&&r.scale===.73));
assert(a.blocksMove(f(-.6,-5.6,.425),f(-.3,-5.6,.425),{room:'fireworks-rooftop',scene:roofScene}));
assert(!a.blocksMove(f(-.6,-5.6,.425),f(-.3,-5.6,.425),{room:null,scene:parkScene}));
assert.equal(rigs.find(r=>!r.disposed).opts.groundAt(0,-5.6),.425);
await updateBoth(frame('fireworks-rooftop',-2,-5.6,roofScene,.425),frame(null,0,-5.6,parkScene,.425));
assert.equal(views[A].peers.length,0);assert(rigs.every(r=>r.disposed));
assert.equal(normalizeSocialData({self:meta(A),peers:[{...meta(B),position:f(440,5),yaw:0}]},'fireworks-rooftop').peers.length,0);
a.update({visible:false});await flush();assert(!players.has(A));assert.equal(a.getState().zone,null);a.destroy();b.destroy();
console.log('PASS shared indoor coordinates, scoped two-client presence in actual rooftop scene, scene cleanup, collision stop/slide/overlap escape, solo leave');
