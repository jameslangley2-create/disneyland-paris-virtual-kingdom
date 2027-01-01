// Deterministic station geometry and routes. This covers real model coordinates,
// exclusive height projection, platform presence/collision, stair traversal
// in every direction and old landmarks without production account writes.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createPeerAvatar} from '../online/peer-avatar.js';
import {platformStation,railroadStationBlocks,railroadStepBlocked,railroadFloorY,railroadStationAt,railroadSurfaceRects,railroadGuardLines,railroadSocialHeight,railroadWorldHeight} from '../models/railroad/station-layout.js';
import {parkBoundaryBlocks} from '../models/main-street/park-boundary.js';
import {stationBlocks,stationPlazaBlocks} from '../models/fantasia-gardens/layout.js';
import {townSquareBlocks,townLamps} from '../models/town-square/layout.js';
import {townSquareStreetscapeBlocks} from '../models/town-square/streetscape.js';
import {smallWorldObstacleBlocks,smallWorldContains,smallWorldBoarding,smallWorldExit,smallWorldBeds} from '../models/small-world/layout.js';
import {importsExteriorBoxes} from '../models/small-world-imports/layout.js';
import {boxBlocks,circleBlocks,promenadeBoxes,promenadeCircles,promenadeLampLayout,gardenFixtures,gardenFootprints,promenadeBenches,hubBenches} from '../park-collision.js';
import {mainStreetFacadeBlocks} from '../models/main-street/facade-layout.js';
import {streetGroundBlocks} from '../models/main-street/street-ground.js';
import {arcadeBlocks} from '../models/main-street/arcade-layout.js';
import {guideLayout,guideBlocks} from '../models/park-guides/layout.js';
import {castleApproachBlocks} from '../models/castle/plaza-layout.js';
import {fantasylandCameraRadius} from '../models/fantasyland/layout.js';
import {arrivalCameraRadius,arrivalCameraZone} from '../models/admission/arrival-camera.js';
import {importsEntry} from '../models/small-world-imports/layout.js';
import {meetQueueBlocks,meetHandlers} from '../models/meet-greets/queues.js';
import {meetQueues,encounterPads} from '../models/meet-greets/encounter-layout.js';
import {nearRailroadStation,railroadCameraRadius} from '../models/railroad/routes.js';
import {socialZone,normalizeSocialData,createSocialPresence} from '../online/social-presence.js';
import {socialGroundY} from '../online/social-rooms.js';
import {HIDDEN_MICKEY_TARGETS} from '../models/hidden-mickey/targets.js';
const blocked=(id,x,z)=>parkBoundaryBlocks(x,z,.34,true)||stationBlocks(x,z)||stationPlazaBlocks(x,z)||townSquareBlocks(x,z)||townSquareStreetscapeBlocks(x,z)||railroadStationBlocks(id,x,z)||(id==='fantasyland'&&(smallWorldObstacleBlocks(x,z)||importsExteriorBoxes.some(b=>boxBlocks(b,x,z))));
const lerp=(a,b,t)=>a+(b-a)*t;
function segment(id,a,b){const N=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.09);let previous={...a};for(let i=1;i<=N;i++){const x=lerp(a.x,b.x,i/N),z=lerp(a.z,b.z,i/N),p={x,z,y:railroadFloorY(x,z)};assert(!worldBlocks(id,x,z),id+' collision at '+JSON.stringify(p));assert(!railroadStepBlocked(id,previous,p));previous=p;}return previous;}
for(const id of ['main-street','fantasyland']){
 const s=platformStation(id);
 const path=s.landing?[s.groundEntry,s.landingWest,s.landingEast,s.top]:[s.groundEntry,s.top];
 let prev=path[0];for(const next of path.slice(1)){prev=segment(id,prev,next);}assert.equal(prev.y,s.floor);
 segment(id,s.top,s.board);segment(id,s.top,s.arrival);segment(id,s.arrival,s.top);
 prev=s.top;for(const next of path.slice(0,-1).reverse()){prev=segment(id,prev,next);}assert.equal(prev.y,0);
 assert(!nearRailroadStation(s.groundEntry,id,true));assert(!nearRailroadStation({...s.board,y:0},id,true));assert.equal(nearRailroadStation(s.board,id,true).id,id);assert(!nearRailroadStation(s.board,id,false));
 for(const q of [s.board,s.arrival])assert.equal(socialZone(q,true),'park');
 for(const l of railroadGuardLines(id)){const dx=l.x1-l.x0,dz=l.z1-l.z0,h=Math.hypot(dx,dz);
  const x=(l.x0+l.x1)/2,z=(l.z0+l.z1)/2;
  assert(railroadStationBlocks(id,x,z));const out={x:x+dz/h*.4,z:z-dx/h*.4},inside={x:x-dz/h*.05,z:z+dx/h*.05};assert(railroadStepBlocked(id,out,inside));
 }
 const cam=railroadCameraRadius(s.board.x,s.board.z,1.5*Math.PI-s.board.yaw,1.358,9,id,s.floor+1.5);assert(cam>=3,id+' expected clear conductor view '+cam);
 console.log('PASS physical',id,'stairs',s.stairs.reduce((n,f)=>n+f.steps,0),'risers',s.floor,'platform board',s.board,'arrival',s.arrival,'camera',cam);
}
for(const t of HIDDEN_MICKEY_TARGETS)assert(!railroadStationBlocks(t.anchor[2]<-90?'fantasyland':'main-street',t.surfaceAnchor[0],t.surfaceAnchor[2]),t.id);
for(const p of [smallWorldBoarding,smallWorldExit])assert(!blocked('fantasyland',p.x,p.z));
for(const b of smallWorldBeds)for(const t of importsExteriorBoxes)assert(!((Math.max(0,Math.abs(b.x-t.x)-t.halfW)/b.rx)**2+(Math.max(0,Math.abs(b.z-t.z)-t.halfD)/b.rz)**2<1),'planted bed intersects Imports');
for(const x of [-6.7,0,6.7])for(let z=20.7;z<32.5;z+=.1)assert(!railroadStationBlocks('main-street',x,z),'old station walkway');
// Flood-fill actual public terrain, not merely station footprints. This
// verifies that the existing visible park walkway can physically reach
// every staircase, conductor and both Small World shop/ride approaches.
function worldBlocks(id,x,z){
 return blocked(id,x,z)||mainStreetFacadeBlocks(x,z)||streetGroundBlocks(x,z)||arcadeBlocks(x,z)||castleApproachBlocks(x,z,.34,true)||
 guideBlocks([...guideLayout,...meetHandlers],x,z)||meetQueueBlocks(x,z)||meetQueues.some(q=>Math.hypot(x-q.actor.x,z-q.actor.z)<1.02)||promenadeBoxes.some(b=>boxBlocks(b,x,z))||promenadeCircles.some(b=>!(Math.abs(b.x)>15&&b.z<25)&&circleBlocks(b,x,z))||
 gardenFootprints.some(b=>boxBlocks(b,x,z))||gardenFixtures.some(b=>circleBlocks(b,x,z))||[...promenadeBenches,...hubBenches].some(b=>boxBlocks(b,x,z));
}
function flood(id,from,targets,rect){
 const R=.25,K=(x,z)=>Math.round(x/R)+','+Math.round(z/R),Q=[[Math.round(from.x/R)*R,Math.round(from.z/R)*R]],seen=new Set([K(...Q[0])]);
 let curs=0;while(curs<Q.length){const [x,z]=Q[curs++];for(const [dx,dz] of [[R,0],[-R,0],[0,R],[0,-R]]){const X=x+dx,Z=z+dz,k=K(X,Z);if(X<rect[0]||X>rect[1]||Z<rect[2]||Z>rect[3]||seen.has(k)||worldBlocks(id,X,Z)||railroadStepBlocked(id,{x,z},{x:X,z:Z}))continue;seen.add(k);Q.push([X,Z]);}}
 for(const [label,q] of targets)assert(Q.some(([x,z])=>Math.hypot(q.x-x,q.z-z)<.4),id+' inaccessible target '+label+' '+JSON.stringify(q));
 console.log('PASS',id,'connected public terrain',Q.length,'cells',targets.map(([a])=>a));
}
const mainSpec=platformStation('main-street'),rearSpec=platformStation('fantasyland');
// Real initial approach and actual fixture footprints. The old x=-12,z=16
// globe physically blocked a straight joystick climb; both shifted lamps
// now use their shared rendered placements and remain outside stair/meet.
segment('main-street',{x:-11.65,z:24.55},mainSpec.groundEntry);
assert(promenadeLampLayout.some(l=>l.x===-13.55&&l.z===16));assert(townLamps.some(l=>l.x===-12.40&&l.z===24.60));
for(const b of railroadSurfaceRects(mainSpec))for(const l of [...promenadeLampLayout,...townLamps])assert(Math.hypot(Math.max(b.minX-l.x,l.x-b.maxX,0),Math.max(b.minZ-l.z,l.z-b.maxZ,0))>=l.r+.05,`lamp overlaps actual stair footprint ${JSON.stringify(l)}`);
for(const b of railroadSurfaceRects(mainSpec))for(const m of encounterPads.filter(p=>p.id.startsWith('town-'))){
 assert(!(b.maxX>m.x-m.halfW&&b.minX<m.x+m.halfW&&b.maxZ>m.z-m.halfD&&b.minZ<m.z+m.halfD),'station surface intersects existing meet pad '+m.id);
}

flood('main-street',{x:0,z:24.5},[['main stairs',mainSpec.groundEntry],['main conductor',mainSpec.board],['main exit',mainSpec.arrival],['west arch',{x:-6.7,z:28.5}],['middle arch',{x:0,z:28.5}],['east arch',{x:6.7,z:28.5}],['west arcade',{x:-27.5,z:12.5}],['east arcade',{x:27.5,z:12.5}],...meetQueues.filter(q=>q.site.startsWith('town-')).flatMap(q=>[[q.id+' queue entry',q.entry],[q.id+' queue front',q.front],[q.id+' photo position',{x:q.actor.poseX,z:q.actor.poseZ}]])],[ -31.3,31.3,11.5,36.5]);
flood('fantasyland',{x:-30.75,z:-106},[['rear stairs',rearSpec.groundEntry],['rear conductor',rearSpec.board],['rear exit',rearSpec.arrival],['Small World ride entrance',smallWorldBoarding],['Small World ride exit',smallWorldExit],['Small World Imports',importsEntry]],[-77.5,-29.5,-149.5,-93.5]);
const M=platformStation('main-street'),F=platformStation('fantasyland');
const entryBoom=railroadCameraRadius(M.groundEntry.x,M.groundEntry.z,Math.PI/2,1.35,11,M.id,1.5);assert(entryBoom>=5.0&&entryBoom<6.0,'lower stair camera leaves visitor visible without wide old deck obstruction');
const westBoom=railroadCameraRadius(M.groundEntry.x,M.groundEntry.z,Math.PI,1.35,11,M.id,1.5);assert(M.groundEntry.x-westBoom*Math.sin(1.35)>-31.61);assert(westBoom>=.55);
const rearBoom=railroadCameraRadius(-75.7,-99.7,Math.PI,1.35,11,F.id,F.floor+1.5);assert(-75.7-rearBoom*Math.sin(1.35)>-77.73);
// Actual arrival orientation is forward toward the staircase, with the
// camera now clearing both the existing train and Imports facade. The rear
// exit ground camera no longer sits inside the avatar (old radius 0.9m).
const aM=1.5*Math.PI-M.arrival.yaw,aF=1.5*Math.PI-F.arrival.yaw;
const mainArrivalBoom=Math.min(railroadCameraRadius(M.arrival.x,M.arrival.z,aM,1.358,11,M.id,M.floor+1.5),arrivalCameraZone(M.arrival.x,M.arrival.z)?arrivalCameraRadius(M.arrival.x,M.arrival.z,aM,1.358,11,M.floor+1.5):11);
const rearArrivalBoom=Math.min(railroadCameraRadius(F.arrival.x,F.arrival.z,aF,1.358,11,F.id,F.floor+1.5),fantasylandCameraRadius(F.arrival.x,F.arrival.z,aF,1.358,11));
const rearGroundBoom=Math.min(railroadCameraRadius(F.groundEntry.x,F.groundEntry.z,-Math.PI/2,1.35,9,F.id,1.5),fantasylandCameraRadius(F.groundEntry.x,F.groundEntry.z,-Math.PI/2,1.35,9));
assert(mainArrivalBoom>=5&&rearArrivalBoom>=5.5&&rearGroundBoom>=8,'clear real camera on both arrival points and rear approach');
for(const b of railroadSurfaceRects(F))for(const shop of importsExteriorBoxes)assert(!(b.minX<shop.x+shop.halfW&&b.maxX>shop.x-shop.halfW&&b.minZ<shop.z+shop.halfD&&b.maxZ>shop.z-shop.halfD));
console.log('PASS authored station camera visibility and exits',mainArrivalBoom,rearArrivalBoom,rearGroundBoom);

assert.equal(railroadSocialHeight(M.board.x,M.board.z,M.board.y),3);
assert.equal(railroadWorldHeight(M.board.x,M.board.z,3),M.floor);
assert.equal(railroadSocialHeight(0,0,6),6);assert.equal(railroadWorldHeight(0,0,3),3);
assert.equal(railroadSocialHeight(F.board.x,F.board.z,F.board.y),F.floor);assert.equal(railroadWorldHeight(F.board.x,F.board.z,F.floor),F.floor);
assert.equal(socialZone({x:0,y:5.5,z:0},true),null);
assert.equal(socialZone({...M.board,y:M.floor+1},true),null);
assert.equal(socialZone({...M.board,y:M.floor},false),null);
assert.equal(socialGroundY('park',M.board.x,M.board.z),M.floor);
const ids=['dca01111-0000-4000-8000-000000000001','dca01111-0000-4000-8000-000000000002'];
let now=1000;const records=new Map(),sent=[];
// Independent client worlds use the actual Babylon peer avatar builder,
// not a synthetic rig or a proxy capsule. NullEngine exercises ownership
// and transform/pose while the separate real Chromium test covers WebGL.
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const grad={addColorStop(){}};const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>grad:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};globalThis.window={matchMedia:()=>({matches:true}),addEventListener(){},removeEventListener(){}};
const engines=[new B.NullEngine(),new B.NullEngine()],scenes=engines.map((e,i)=>{
 const s=new B.Scene(e);new B.HemisphericLight('test-light',new B.Vector3(0,1,0),s);const camera=new B.FreeCamera('observer',new B.Vector3(M.board.x+1,M.floor+2.3,M.board.z-3),s);camera.setTarget(new B.Vector3(M.board.x,M.floor+1.5,M.board.z));return s;});

const client=id=>({rpc:async(name,args)=>{
 assert(['vk_social_sync','vk_social_room_sync'].includes(name));
 if(args.p_zone){assert(args.p_zone==='park');assert(args.p_position.y>=0&&args.p_position.y<=3.1);records.set(id,args.p_position);sent.push({id,pos:args.p_position});}else records.delete(id);
 return{data:{self:{id,nickname:id===ids[0]?'Henri test':'Second test'},peers:[...records].filter(([i])=>i!==id).map(([id,position])=>({id,position,yaw:0,nickname:'Other test',look:{gender:'male'}})),messages:[],friends:[],directory:[]},error:null};
}});
const rigs=[new Map(),new Map()];const make=(i)=>createSocialPresence({client:client(ids[i]),user:{id:ids[i]},world:{scene:scenes[i]},now:()=>now,rigFactory:(scene,look,onPick,options)=>{const rig=createPeerAvatar(scene,look,onPick,options);rigs[i].set('peer',rig);return rig;}});
const a=make(0),b=make(1),frame=(pos,i)=>({position:pos,gateOpened:true,visible:true,dt:.1,scene:scenes[i],yaw:0});
let A={...M.board},C={...M.board,x:M.board.x+.90};const tick=async()=>{now+=3000;a.update(frame(A,0));b.update(frame(C,1));await new Promise(r=>setTimeout(r,0));a.update(frame(A,0));b.update(frame(C,1));await new Promise(r=>setTimeout(r,0));};
for(let i=0;i<3;i++)await tick();
assert(sent.length>=4&&sent.every(({pos})=>pos.y===3));
for(const p of [a,b]){assert.equal(p.getState().zone,'park');assert.equal(p.getState().data.peers.length,1);assert.equal(p.getState().data.peers[0].position.y,M.floor);}
assert.equal(rigs[0].get('peer').root.position.y,M.floor);assert.equal(rigs[1].get('peer').root.position.y,M.floor);
for(const [i,rig] of rigs.map((r,i)=>[i,r.get('peer')])){assert(rig.root.metadata.remoteAvatar&&rig.root.getChildMeshes().some(m=>m.getTotalVertices()>100));scenes[i].render();assert(scenes[i].getFrameId()>0);}
assert(a.blocksMove(A,{...A,x:A.x+1.2},{room:null,gateOpened:true,scene:scenes[0]}));
assert(!a.blocksMove(A,{...A,x:A.x-.2},{room:null,gateOpened:true,scene:scenes[0]}));
// Repeat at the low rear station: no elevated height projection is applied.
A={...F.board};C={...F.board,x:F.board.x+1.2};for(let i=0;i<4;i++)await tick();
assert(sent.slice(-4).every(({pos})=>pos.y===F.floor));
for(const p of [a,b])assert.equal(p.getState().data.peers[0].position.y,F.floor);
for(const r of rigs)assert(Math.abs(r.get('peer').root.position.y-F.floor)<.001);
a.destroy();b.destroy();for(const s of scenes){assert(!s.transformNodes.some(n=>n.metadata?.remoteAvatar));assert.equal(s.meshes.length,0);s.dispose();}for(const e of engines)e.dispose();
console.log('PASS two independent authenticated mock transport clients: bounded server wire heights, actual Babylon peer avatar meshes and poses on both station platforms, collision and exact disposal, no database migration');
