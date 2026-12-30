import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {smallWorldBounds,smallWorldConnection,smallWorldImportsReserve,smallWorldFacade,smallWorldBoarding,smallWorldExit,smallWorldGlobe,smallWorldWater,smallWorldCanopies,smallWorldBeds,smallWorldPosts,smallWorldLamps,smallWorldQueueRails,smallWorldPaths,smallWorldWalks,smallWorldContains,smallWorldObstacleBlocks,nearSmallWorldBoarding,nearSmallWorldExit,smallWorldCameraRadius} from '../models/small-world/layout.js';
import {buildSmallWorldDistrict} from '../models/small-world/builder.js';
const require=createRequire(import.meta.url),B=globalThis.BABYLON=require(process.env.VKBABYLON||'babylonjs');
const canvas=require('@napi-rs/canvas');globalThis.OffscreenCanvas=class{constructor(w,h){return canvas.createCanvas(w,h);}};
assert.deepEqual(smallWorldBounds,{minX:-78,maxX:-31,minZ:-150,maxZ:-93});
assert.deepEqual(smallWorldConnection,{x:-31,z:-105,minZ:-111,maxZ:-99});
for(const pos of [smallWorldFacade,smallWorldGlobe,smallWorldWater,...smallWorldBeds,...smallWorldPosts,...smallWorldLamps,...smallWorldQueueRails])assert(smallWorldObstacleBlocks(pos.x,pos.z),JSON.stringify(pos));
assert(nearSmallWorldBoarding(smallWorldBoarding.x,smallWorldBoarding.z));assert(nearSmallWorldExit(smallWorldExit.x,smallWorldExit.z));
assert(smallWorldWalks(smallWorldBoarding.x,smallWorldBoarding.z));assert(smallWorldWalks(smallWorldExit.x,smallWorldExit.z));
assert(!smallWorldContains(-78.2,-120));assert(!smallWorldContains(-31,-95));assert(smallWorldContains(-31,-105));
for(const [name,route] of Object.entries(smallWorldPaths))for(let i=0;i<route.length-1;i++){const [x,z]=route[i],[X,Z]=route[i+1];for(let t=0;t<=1;t+=.02)assert(smallWorldWalks(x+(X-x)*t,z+(Z-z)*t),name+' clear route '+i+' '+t);}
for(let x=smallWorldImportsReserve.minX;x<=smallWorldImportsReserve.maxX;x+=.20)for(let z=smallWorldImportsReserve.minZ;z<=smallWorldImportsReserve.maxZ;z+=.20)assert(!smallWorldObstacleBlocks(x,z),'Imports plot occupied');
assert(smallWorldCameraRadius(-54,-132,-Math.PI/2,1.3,14)<4);assert.equal(smallWorldCameraRadius(-50,-113,Math.PI/2,1.3,14),14);
const todo=[[-31,-105]],seen=new Set(['-31,-105']);let reachedBoard=false,reachedExit=false;
while(todo.length){const [x,z]=todo.shift();if(nearSmallWorldBoarding(x,z))reachedBoard=true;if(nearSmallWorldExit(x,z))reachedExit=true;for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=z+dz,k=a+','+b;if(!seen.has(k)&&smallWorldWalks(a,b)){seen.add(k);todo.push([a,b]);}}}
assert(reachedBoard&&reachedExit,'both actual paths reachable from seam');
for(const mobile of [true,false]){
 globalThis.window={matchMedia:q=>({matches:q==='(pointer: coarse)'&&mobile}),addEventListener(){},removeEventListener(){}};
 const e=new B.NullEngine(),s=new B.Scene(e);
 const r=buildSmallWorldDistrict(s,null);const m=r.metadata;assert(m.authored&&!m.rideAvailable&&m.movingDecorations===9&&m.queueShelters===2);
 console.log("main metrics",m.vertices,m.triangles);assert(m.vertices<180000&&m.triangles<170000);let v=0,t=0;
 for(const mesh of r.getChildMeshes()){
  const p=mesh.getVerticesData(B.VertexBuffer.PositionKind),n=mesh.getVerticesData(B.VertexBuffer.NormalKind),idx=mesh.getIndices();
  assert(p?.every(Number.isFinite)&&n?.every(Number.isFinite),mesh.name+' invalid geometry');assert(idx?.every(i=>i>=0&&i<p.length/3));assert(!mesh.isPickable);assert(mesh.material,mesh.name+' missing material');v+=p.length/3;t+=idx.length/3;
 }
 const clock=s.getTransformNodeByName('small-world-moving-sun-moon');m.clockState(3,false);assert(Math.abs(clock.rotation.z)>.001);m.clockState(3,true);assert.equal(clock.rotation.z,0);
 assert(s.transformNodes.filter(n=>n.name==='small-world-flower-pivot').length===6);
 console.log('PASS '+(mobile?'mobile':'desktop')+' geometry '+r.getChildMeshes().length+' meshes '+v+' vertices '+t+' triangles, celestial movement and reduced motion');
 s.dispose();e.dispose();
}
console.log('PASS east Fantasyland shared seam, visitor routes, isolated Imports reservation, precise collision and camera clearance');
