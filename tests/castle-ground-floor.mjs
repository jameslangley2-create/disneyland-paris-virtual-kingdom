import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {castleHall,groundHallBlocks,nearGroundGallery,nearGroundBoutique,nearDragonWestEntry,dragonWestReturn,dragonWestPath,castleRearReturn,galleryStairReturn,groundBoutiqueReturn,westPathCameraRadius} from '../models/castle/ground-layout.js';
import {castleTourAction} from '../models/castle/tour-navigation.js';
import {castleApproachBlocks} from '../models/castle/plaza-layout.js';
import {parkBoundaryBlocks} from '../models/main-street/park-boundary.js';
import {fantasylandBlocks,castlePassageCameraRadius} from '../models/fantasyland/layout.js';
import {mainStreetFacadeBlocks} from '../models/main-street/facade-layout.js';
import {arcadeBlocks} from '../models/main-street/arcade-layout.js';
import {buildCastleGroundFloor} from '../models/castle/ground-floor.js';
const blocked=(x,z)=>castleApproachBlocks(x,z,.34,true)||parkBoundaryBlocks(x,z,.34,true)||fantasylandBlocks(x,z)||mainStreetFacadeBlocks(x,z)||arcadeBlocks(x,z);
const paths=[[0,-64.5]],seen=new Set(['0,-64.5']);
for(let i=0;i<paths.length;i++){const [x,z]=paths[i];for(const [dx,dz] of [[.25,0],[-.25,0],[0,.25],[0,-.25]]){const X=x+dx,Z=z+dz,key=X+','+Z;if(X<-32||X>32||Z>-61||Z<-98||seen.has(key)||blocked(X,Z))continue;seen.add(key);paths.push([X,Z]);}}
for(const [label,goal] of [['stairs',nearGroundGallery],['boutique',nearGroundBoutique],['west dragon',nearDragonWestEntry],['Merlin', (x,z)=>x>2.7&&x<4.1&&z<-84&&z>-85.5],['Fantasyland',(x,z)=>Math.abs(x)<.2&&z<-92]])assert(paths.some(([x,z])=>goal(x,z)),label+' reachable');
for(const p of [dragonWestReturn,castleRearReturn,galleryStairReturn,groundBoutiqueReturn])assert(!blocked(p.x,p.z),'return point clear '+JSON.stringify(p));
for(const x of [5.0,9,11.5,16.3,18])assert(blocked(x,-68.5),'moat remains solid except west path');
assert(groundHallBlocks(4.4,-80.2),'stair solid');assert(groundHallBlocks(5.72,-83.8),'Merlin counter solid');
const action=(x,z,active=null,more={})=>castleTourAction({active,available:true,gateOpened:true,position:{x,z},...more});
assert.equal(action(0,-67.8),null);assert.equal(action(4.4,-77.15),'gallery');assert.equal(action(14,-69.4),'cavern');assert.equal(action(325,-10.5,'gallery'),'outdoor');assert.equal(action(310,15.3,'gallery'),'outdoor');assert.equal(action(365,13.1,'cavern'),'outdoor');assert.equal(action(14,-69.4,null,{gateOpened:false}),null);
assert(westPathCameraRadius(14,-69.4,0,1.4,7)<2);
assert(castlePassageCameraRadius(0,-80,Math.PI,1.4,7)>4);
console.log('PASS connected hall, three return routes, independent west cave, shop/stair prompts, terrain bounds',paths.length);
const require=createRequire(import.meta.url);globalThis.BABYLON=require('babylonjs');const B=BABYLON;
const ctx=new Proxy({}, {get:(t,k)=>t[k]??((k==='createLinearGradient'||k==='createRadialGradient')?()=>({addColorStop(){}}):()=>{}),set:(t,k,v)=>(t[k]=v,true)});globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
for(const compact of [true,false]){globalThis.window={matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){}};const e=new B.NullEngine(),s=new B.Scene(e),r=buildCastleGroundFloor(s,null);assert(r.metadata.stairs&&r.metadata.westDragonEntrance);let vertices=0;for(const m of r.getChildMeshes()){assert(m.getVerticesData(B.VertexBuffer.PositionKind)?.every(Number.isFinite));vertices+=m.getTotalVertices();}assert(vertices<60000);console.log('PASS hall and west cave geometry',compact,vertices);s.dispose();e.dispose();}
