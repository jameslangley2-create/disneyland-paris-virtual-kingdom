// The real game calls the enhanced front and horizon belts. This visual
// iteration must not expand the map or perturb the existing navigation/scenery
// seed. Two texture atlases and batched leaf planes replace faceted crowns.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildLandscapeBelts,frontLandscape,horizonLandscape} from '../models/park-landscape/landscape.js';
import {loadShopRoom,unloadShopRoom} from '../models/shops/room-runtime.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const grad={addColorStop(){}};const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>grad:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
for(const compact of [true,false]){
 for(const kind of ['front','horizon']){
  const engine=new B.NullEngine(),scene=new B.Scene(engine);
  const results=[];
  for(const enhancedCanopies of [false,true]){
   const room={build:()=>buildLandscapeBelts(scene,kind,{compact,lowMemory:compact,enhancedCanopies})};
   const root=loadShopRoom(scene,room);const m=root.metadata;
   let verts=0,tri=0,bytes=0;
   for(const x of root.getChildMeshes()){assert.equal(x.isPickable,false);verts+=x.getTotalVertices();tri+=x.getTotalIndices()/3;for(const k of [B.VertexBuffer.PositionKind,B.VertexBuffer.NormalKind,B.VertexBuffer.ColorKind,B.VertexBuffer.UVKind]){const v=x.getVerticesData(k);if(v){assert(v.every(Number.isFinite));bytes+=v.length*4;}}assert(x.getIndices().every(i=>i>=0&&i<x.getTotalVertices()));bytes+=x.getTotalIndices()*(x.getTotalVertices()>65535?4:2);}
   if(enhancedCanopies){assert(m.scenicCanopy.noNewTreePositions);assert.equal(m.scenicCanopy.batches,2*(kind==='front'?frontLandscape.length-6:horizonLandscape.length));assert.equal(scene.textures.length,2);}
   results.push({verts,tri,bytes,trees:m.trees,bushes:m.bushes,tex:scene.textures.length});
   unloadShopRoom(scene,room);assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);assert.equal(scene.textures.length,0);
  }
  const [base,after]=results;assert.equal(after.trees,base.trees);assert.equal(after.bushes,base.bushes);
  // At most the baseline raw vertices, and a small UV overhead only.
  assert(after.verts<=base.verts,JSON.stringify(results));assert(after.bytes<=base.bytes*1.08,JSON.stringify(results));
  console.log(compact?'compact':'desktop',kind,JSON.stringify({base,after}));scene.dispose();engine.dispose();
 }
}
console.log('PASS both resident belts, preserved locations, atlas ceilings, geometry budget and exact cleanup');
