import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {meetQueues,meetHandlers,meetQueueBlocks,meetAtFront,meetHandlerInRange,meetQueueProgress,queuePoint,buildMeetQueues} from '../models/meet-greets/queues.js';
import {meetLocations,meetBlocks} from '../models/meet-greets/meet-greets.js';
import {townSquare,townSquareBlocks,bandstand,flagGarden} from '../models/town-square/layout.js';
import {parkBoundaryBlocks} from '../models/main-street/park-boundary.js';
import {stationBlocks} from '../models/fantasia-gardens/layout.js';
import {mainStreetFacadeBlocks} from '../models/main-street/facade-layout.js';
import {arcadeBlocks} from '../models/main-street/arcade-layout.js';
import {townSquareStreetscapeBlocks} from '../models/town-square/streetscape.js';
import {castleApproachBlocks} from '../models/castle/plaza-layout.js';
import {streetGroundBlocks} from '../models/main-street/street-ground.js';
import {terraceBlocks,terraceSeats} from '../models/caseys/terrace-layout.js';
import {boxBlocks,circleBlocks,promenadeCircles,promenadeBoxes,promenadeBenches} from '../park-collision.js';
import {guideLayout} from '../models/park-guides/layout.js';
const existing=(x,z)=>townSquareBlocks(x,z)||parkBoundaryBlocks(x,z,.34,true)||stationBlocks(x,z)||mainStreetFacadeBlocks(x,z)||arcadeBlocks(x,z)||townSquareStreetscapeBlocks(x,z)||castleApproachBlocks(x,z,.34,true)||streetGroundBlocks(x,z)||terraceBlocks(x,z)||terraceSeats.some(b=>boxBlocks(b,x,z))||promenadeBoxes.some(b=>boxBlocks(b,x,z))||promenadeBenches.some(b=>boxBlocks(b,x,z))||promenadeCircles.some(b=>!(b.z===40&&Math.abs(b.x)===12)&&!(b.x>0&&b.z===30)&&!(Math.abs(b.x)>15&&b.z<25)&&circleBlocks(b,x,z))||guideLayout.some(g=>g.inside&&Math.hypot(g.x-x,g.z-z)<(g.r||.42)+.34);
const solid=(x,z)=>existing(x,z)||meetBlocks(x,z)||meetHandlers.some(g=>Math.hypot(x-g.x,z-g.z)<g.r+.34);
assert.equal(townSquare.halfW,23.2);assert.equal(bandstand.z,20);assert.equal(flagGarden.z,13.7);
for(const q of meetQueues){
 const g=meetLocations.find(g=>g.id===q.id),h=meetHandlers.find(a=>a.meetId===q.id);
 assert(h&&meetHandlerInRange(q.id,{x:h.x,z:h.z,y:0}));assert(!meetHandlerInRange(q.id,{x:0,z:120,y:0}));
 assert(!meetAtFront(q.id,{...q.entry,y:0}));assert(meetAtFront(q.id,{...q.front,y:0}));assert(!meetAtFront(q.id,{...q.front,y:2}));
 assert(!existing(h.x,h.z)&&!meetQueueBlocks(h.x,h.z),h.name+' attendant free');
 assert(!solid(g.poseX,g.poseZ),g.name+' photo safe');assert(!existing(g.x,g.z)&&!meetQueueBlocks(g.x,g.z),g.name+' actor safe');
 for(let t=0;t<=1.001;t+=.035)for(const offset of [-.63,0,.63]){
  const {x,z}=queuePoint(q,Math.min(t,1),offset);assert(!solid(x,z),q.id+' queue lane clear '+x+','+z);
 }
 for(const s of [-1,1]){const {x,z}=queuePoint(q,.5,s*q.halfW);assert(meetQueueBlocks(x,z));}
 assert(meetQueueProgress(q.id,q.entry)===0);assert(meetQueueProgress(q.id,q.front)===1);
 const approach=queuePoint(q,-.15),after=queuePoint(q,1.07);assert(!solid(approach.x,approach.z),q.id+' open entrance');assert(!solid(after.x,after.z),q.id+' open exit');
 // Ensure each lane is accessible from exterior space: flood its whole local
 // region, including entrance and both outer sides.
 const step=.25,minX=q.id==='donald'?3:-24,maxX=q.id==='donald'?19:24,minZ=q.id==='donald'?-65:12,maxZ=q.id==='donald'?-51:32;
 const start=q.id==='donald'?{x:4,z:-58.5}:{x:5,z:28},key=(x,z)=>Math.round(x/step)+','+Math.round(z/step),q2=[start],seen=new Set([key(start.x,start.z)]);
 for(let i=0;i<q2.length;i++){const p=q2[i];for(const [dx,dz] of [[step,0],[-step,0],[0,step],[0,-step]]){const x=p.x+dx,z=p.z+dz,k=key(x,z);if(x<minX||x>maxX||z<minZ||z>maxZ||solid(x,z)||seen.has(k))continue;seen.add(k);q2.push({x,z});}}
 for(const p of [q.entry,q.front,approach,after,{x:g.poseX,z:g.poseZ}])assert(seen.has(key(p.x,p.z)),q.id+' reachable '+JSON.stringify(p));
}
const req=createRequire(import.meta.url);globalThis.BABYLON=req(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):'babylonjs');const B=BABYLON;
const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
const e=new B.NullEngine();e.createCanvas=(w,h)=>new OffscreenCanvas(w,h);const s=new B.Scene(e),root=buildMeetQueues(s);
assert(root.metadata.queues===3&&root.metadata.parisLocationRefresh);for(const q of meetQueues){assert(s.getMeshByName('meet-queue-sign-'+q.id));}
const rope=s.getTransformNodeByName('meet-ropes-and-signs');root.setQueueVisible(false);assert(!rope.isEnabled());assert(root.isEnabled()&&s.getMeshByName('caseys-meet-gazebo-roof').isEnabled());root.setQueueVisible(true);assert(rope.isEnabled());
let verts=0,tris=0;for(const m of root.getChildMeshes()){assert(m.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite));assert(m.getIndices().every(i=>i>=0&&i<m.getTotalVertices()));verts+=m.getTotalVertices();tris+=m.getTotalIndices()/3;}
assert(verts<100000&&tris<100000);console.log('PASS widened Town Square, all three queue lanes/entry/exits, actual Casey terrace/arcade/park collisions and photo positions, visible venue/hidden photo ropes, actual mesh geometry',{verts,tris});s.dispose();e.dispose();
