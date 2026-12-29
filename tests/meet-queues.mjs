import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {meetQueues,meetHandlers,meetQueueBlocks,meetAtFront,meetHandlerInRange,buildMeetQueues} from '../models/meet-greets/queues.js';
import {meetLocations,meetBlocks} from '../models/meet-greets/meet-greets.js';
import {townSquareBlocks} from '../models/town-square/layout.js';
import {parkBoundaryBlocks} from '../models/main-street/park-boundary.js';
import {stationBlocks} from '../models/fantasia-gardens/layout.js';
import {mainStreetFacadeBlocks} from '../models/main-street/facade-layout.js';
import {arcadeBlocks} from '../models/main-street/arcade-layout.js';
import {townSquareStreetscapeBlocks} from '../models/town-square/streetscape.js';
const solid=(x,z)=>townSquareBlocks(x,z)||parkBoundaryBlocks(x,z)||stationBlocks(x,z)||mainStreetFacadeBlocks(x,z)||arcadeBlocks(x,z)||townSquareStreetscapeBlocks(x,z)||meetBlocks(x,z);
for(const q of meetQueues){
 const g=meetLocations.find(g=>g.id===q.id),h=meetHandlers.find(a=>a.meetId===q.id);
 assert(h&&meetHandlerInRange(q.id,{x:h.x,z:h.z,y:0}));
 assert(!meetHandlerInRange(q.id,{x:0,z:120,y:0}));
 assert(!meetAtFront(q.id,{x:q.entry.x,z:q.entry.z,y:0}));
 assert(meetAtFront(q.id,{x:q.front.x,z:q.front.z,y:0}));
 assert(!meetAtFront(q.id,{x:q.front.x,z:q.front.z,y:2}));
 assert(!solid(h.x,h.z),h.name+' attendant free');
 assert(!solid(g.poseX,g.poseZ),g.name+' photo safe');
 const lo=Math.min(q.z0,q.z1),hi=Math.max(q.z0,q.z1);
 for(let z=lo;z<=hi;z+=.25)assert(!solid(q.x,z),q.id+' queue center walk '+z);
 assert(meetQueueBlocks(q.x+q.halfW,(lo+hi)/2));
 assert(meetQueueBlocks(q.x-q.halfW,(lo+hi)/2));
}
const req=createRequire(import.meta.url);globalThis.BABYLON=req('babylonjs');const B=BABYLON;
const ctx=new Proxy({}, {get:(t,k)=>t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
const e=new B.NullEngine(),s=new B.Scene(e),root=buildMeetQueues(s);
assert(root.metadata.queues===3);for(const q of meetQueues){assert(s.getMeshByName('meet-queue-sign-'+q.id));assert(s.getMeshByName('meet-queue-front-'+q.id));}
let verts=0;for(const m of root.getChildMeshes()){assert(m.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite));verts+=m.getTotalVertices();}
assert(verts<40000);console.log('PASS three queue paths, solid ropes, handler reach, free poses and Babylon geometry',verts);s.dispose();e.dispose();
