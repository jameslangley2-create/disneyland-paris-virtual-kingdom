import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {disneyCoRoom,disneyCoSpawn,disneyCoEntry,disneyCoReturn,disneyCoKeeper,disneyCoCatalog,disneyCoBlocks,disneyCoCameraRadius,nearDisneyCoEntry,nearDisneyCoExit} from '../models/disney-co/layout.js';
import {mainStreetFacadeBlocks} from '../models/main-street/facade-layout.js';
import {streetGroundBlocks} from '../models/main-street/street-ground.js';
import {clothing} from '../wardrobe.js';
import {shopOverviewFrame,setShopCutaway} from '../models/shop-camera/overview.js';
assert.equal(disneyCoCatalog.pinIds[0],'disney-co-toy-pin');
assert(disneyCoCatalog.clothingIds.every(id=>clothing[id]?.[3]>0));
for(const p of [disneyCoEntry,disneyCoReturn]){assert(!mainStreetFacadeBlocks(p.x,p.z));assert(!streetGroundBlocks(p.x,p.z));assert(nearDisneyCoEntry(p.x,p.z));}
assert(!nearDisneyCoEntry(-11.7,-37.25));assert(nearDisneyCoExit(550,7.5));assert(!disneyCoBlocks(disneyCoKeeper.x,disneyCoKeeper.z));assert(!disneyCoBlocks(disneyCoSpawn.x,disneyCoSpawn.z));
assert(disneyCoBlocks(550,9));assert(disneyCoBlocks(560,0));assert(disneyCoBlocks(550,-3.55));assert(disneyCoBlocks(553.7,.45));
const start=[2200,22],key=(x,z)=>x+','+z,queue=[start],seen=new Set([key(...start)]);
while(queue.length){const [x,z]=queue.shift();for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=z+dz,k=key(a,b);if(seen.has(k)||disneyCoBlocks(a/4,b/4))continue;seen.add(k);queue.push([a,b]);}}
for(const [x,z] of [[550,7.5],[550,-2.25],[546,-1.5],[553.7,2.5],[550,-5.05]])assert(seen.has(key(Math.round(x*4),Math.round(z*4))),`unreachable ${x},${z}`);
for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5])assert(disneyCoCameraRadius(disneyCoSpawn.x,disneyCoSpawn.z,a,6.5)>=.85);
for(const aspect of [1280/820,390/844,844/390]){const f=shopOverviewFrame(disneyCoRoom,aspect);assert(f.halfWidth>0&&f.halfHeight>0);assert(Math.abs(f.halfWidth/f.halfHeight-aspect)<.001);}
console.log('PASS Disney & Co. exterior entry, catalog, room grid, exit and overview framing',seen.size);
// Optional real mesh/geometry suite, as in the other Babylon room tests.
if(process.env.VKBABYLON){
 globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON);
 globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return new Proxy({canvas:this},{get(t,k){if(k in t)return t[k];if(k==='measureText')return ()=>({width:20});if(k==='createLinearGradient'||k==='createRadialGradient')return ()=>({addColorStop(){}});return ()=>{}},set(t,k,v){t[k]=v;return true;}});}};
 const {buildDisneyCoRoom}=await import('../models/disney-co/room.js'),B=BABYLON;
 for(const mobile of [false,true]){
  globalThis.window={matchMedia:()=>({matches:mobile}),addEventListener(){},removeEventListener(){}};const engine=new B.NullEngine(),scene=new B.Scene(engine),root=buildDisneyCoRoom(scene);
  assert(!root.isEnabled());root.setEnabled(true);let vertices=0,triangles=0;
  for(const m of root.getChildMeshes()){const p=m.getVerticesData(B.VertexBuffer.PositionKind);assert(p.every(Number.isFinite));assert(m.getIndices().every(i=>i>=0&&i<p.length/3));m.computeWorldMatrix(true);const b=m.getBoundingInfo().boundingBox,{minimumWorld:min,maximumWorld:max}=b;assert(min.x>=539.5&&max.x<=560.5&&min.z>=-9.5&&max.z<=9.5&&max.y<8.05,m.name);vertices+=m.getTotalVertices();triangles+=m.getTotalIndices()/3;}
  const original=root.getChildMeshes().map(m=>[m,m.getTotalIndices(),m.isVisible]),hidden=root.getChildMeshes().filter(m=>m.metadata?.classicHide);assert(hidden.length>=4);
  setShopCutaway(root,{...disneyCoRoom,id:'disneyco'},true);assert(hidden.every(m=>!m.isVisible));setShopCutaway(root,{...disneyCoRoom,id:'disneyco'},false);assert(original.every(([m,n,vis])=>m.getTotalIndices()===n&&m.isVisible===vis));
  assert(scene.lights.length===3&&scene.lights.every(l=>l.includedOnlyMeshes.length>0));root.setEnabled(false);assert(scene.lights.every(l=>!l.isEnabled()));
  console.log('PASS actual Babylon',mobile?'mobile':'desktop',{vertices,triangles,batches:root.metadata.staticBatches});scene.dispose();engine.dispose();
 }
}
