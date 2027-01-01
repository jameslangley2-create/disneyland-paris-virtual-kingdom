import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {castleApproachBlocks,castleBridge,castlePlazaBeds,castlePlazaBenches,castlePlazaLamps} from '../models/castle/plaza-layout.js';
import {buildCastlePlaza} from '../models/castle/plaza.js';
import {parkBoundaryBlocks} from '../models/main-street/park-boundary.js';
import {mainStreetFacadeBlocks} from '../models/main-street/facade-layout.js';
import {arcadeBlocks} from '../models/main-street/arcade-layout.js';
import {meetBlocks,meetLocations} from '../models/meet-greets/meet-greets.js';
import {meetQueues,meetHandlers} from '../models/meet-greets/queues.js';
const blocks=(x,z)=>castleApproachBlocks(x,z)||parkBoundaryBlocks(x,z)||mainStreetFacadeBlocks(x,z)||arcadeBlocks(x,z)||meetBlocks(x,z);
for(let z=-48;z>=-69.0;z-=.25)assert(!blocks(0,z),'central plaza and bridge walk '+z);
for(const x of [-16.5,-12,-5,5,12,16.5])assert(castleApproachBlocks(x,-67),'no moat entry '+x);
assert(castleApproachBlocks(0,-69.3),'closed castle doorway');
for(const b of [...castlePlazaBeds,...castlePlazaBenches,...castlePlazaLamps])assert(castleApproachBlocks(b.x,b.z));
for(const h of meetHandlers)assert(!castleApproachBlocks(h.x,h.z));
for(const q of meetQueues)for(let i=0;i<=12;i++)assert(!castleApproachBlocks(q.x,q.z0+(q.z1-q.z0)*i/12));
for(const g of meetLocations)assert(!castleApproachBlocks(g.poseX,g.poseZ),'existing photo safe');
const q=[[0,-48]],seen=new Set(['0,-48']);
while(q.length){const [x,z]=q.shift();for(const [dx,dz] of [[.5,0],[-.5,0],[0,.5],[0,-.5]]){const a=x+dx,b=z+dz,k=a+','+b;if(a< -40||a>40||b> -47||b< -88||seen.has(k)||blocks(a,b))continue;seen.add(k);q.push([a,b]);}}
for(const [x,z] of [[0,-69],[27.5,-50],[-27.5,-50],[-17.5,-62],[-20,-65],[31.5,-77],[-30,-76]])assert(seen.has(x+','+z),'walkable plaza point '+x+','+z);
const req=createRequire(import.meta.url);globalThis.BABYLON=req('babylonjs');const B=BABYLON;
const gradient={addColorStop(){}};const ctx=new Proxy({}, {get:(t,k)=>(k==='createLinearGradient'||k==='createRadialGradient')?()=>gradient:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
for(const compact of [true,false]){globalThis.window={matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){}};const e=new B.NullEngine(),s=new B.Scene(e),root=buildCastlePlaza(s,null);assert(root.metadata.bridge&&root.metadata.moat);let v=0,t=0;
 for(const m of root.getChildMeshes()){assert(m.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite));v+=m.getTotalVertices();t+=m.getTotalIndices()/3;}
 console.log('PASS',compact?'mobile':'desktop','original plaza/bridge geometry',v,'vertices',t,'triangles,',seen.size,'connected points');assert(v<115000);s.dispose();e.dispose();}
