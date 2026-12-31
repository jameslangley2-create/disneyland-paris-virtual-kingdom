// The foreground tree refresh retains the same walking footprints; foliage
// is a two-atlas batched asset rather than hundreds of spherical lumps.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {streetTrees,buildStreetGreenery} from '../models/main-street/street-greenery.js';
import {streetLamps,streetGroundBlocks} from '../models/main-street/street-ground.js';
import {loadShopRoom,unloadShopRoom} from '../models/shops/room-runtime.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const grad={addColorStop(){}};const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>grad:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
for(const compact of [true,false]){
 const engine=new B.NullEngine(),scene=new B.Scene(engine),results=[];
 for(const detailedCrowns of [false,true]){
  let stat;const room={build:()=>{const r=new B.TransformNode('tree-test',scene);stat=buildStreetGreenery(scene,r,streetLamps,compact,{detailedCrowns});return r;}};
  const root=loadShopRoom(scene,room);assert.equal(stat.trees,6);assert.equal(stat.baskets,12);
  assert(root.getChildMeshes().every(m=>!m.isPickable&&m.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite)&&m.getVerticesData(B.VertexBuffer.NormalKind).every(Number.isFinite)));
  assert.equal(scene.lights.length,0);assert.equal(scene.textures.length,detailedCrowns?2:0);
  if(detailedCrowns){assert(stat.authoredCrowns.noNewTreePositions);assert.equal(stat.authoredCrowns.batches,2);}
  results.push(stat);unloadShopRoom(scene,room);assert.equal(scene.meshes.length,0);assert.equal(scene.textures.length,0);assert.equal(scene.materials.length,0);
 }
 assert(results[1].vertices<results[0].vertices);console.log(compact?'compact':'desktop',JSON.stringify(results));engine.dispose();
}
for(const t of streetTrees){assert(streetGroundBlocks(t.x,t.z));assert(!streetGroundBlocks(Math.sign(t.x)*11.7,t.z));}
console.log('PASS 6 unchanged foreground tree footprints, 12 baskets, lower geometry, exact cleanup');
