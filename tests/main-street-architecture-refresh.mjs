import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildMainStreetFacades} from '../models/main-street/facades.js';
import {mainStreetBuildings,mainStreetFacadeBlocks} from '../models/main-street/facade-layout.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const grad={addColorStop(){}};const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>grad:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
for(const compact of [true,false]){
 globalThis.window={matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){}};
 const engine=new B.NullEngine(),results=[];
 for(const enhancedArchitecture of [false,true]){
  const s=new B.Scene(engine),r=buildMainStreetFacades(s,null,{enhancedArchitecture});
  assert.equal(r.metadata.facades,17);assert.equal(r.metadata.openShopfronts,4);
  let v=0,tri=0,bytes=0;
  for(const m of r.getChildMeshes()){
   const p=m.getVerticesData(B.VertexBuffer.PositionKind),norm=m.getVerticesData(B.VertexBuffer.NormalKind),world=m.computeWorldMatrix(true);
   for(let i=0;i<p.length;i+=3){const vPos=B.Vector3.TransformCoordinates(B.Vector3.FromArray(p,i),world);const {x,y,z}=vPos;assert([x,y,z,...norm.slice(i,i+3)].every(Number.isFinite));assert(mainStreetBuildings.some(b=>Math.abs(x-b.x)<b.halfW+.001&&Math.abs(z-b.z)<b.halfD+.001),m.name+' outside footprint '+[x,z]);}
   for(const k of [B.VertexBuffer.PositionKind,B.VertexBuffer.NormalKind,B.VertexBuffer.ColorKind,B.VertexBuffer.UVKind]){const a=m.getVerticesData(k);if(a)bytes+=a.length*4;}
   v+=m.getTotalVertices();tri+=m.getTotalIndices()/3;bytes+=m.getTotalIndices()*(m.getTotalVertices()>65535?4:2);
  }
  const metrics={vertices:v,tri,bytes,meshes:r.getChildMeshes().length,textureCount:s.textures.length,architecture:r.metadata.architecture};results.push(metrics);console.log(compact?'compact':'desktop',enhancedArchitecture?'enhanced':'baseline',JSON.stringify(metrics));s.dispose();
 }
 const [base,after]=results;assert(after.architecture.windowReveals>50);assert(after.architecture.profiledCornices>50);assert(after.architecture.verandahBays>20);assert(after.architecture.roofCrests>20);assert.equal(after.architecture.landmarkTowers,4);
 assert(after.textureCount===base.textureCount);assert(after.meshes===base.meshes);
 assert(after.vertices<=base.vertices*(compact?1.12:1.16),'architecture vertex budget');assert(after.bytes<=base.bytes*(compact?1.13:1.17),'architecture raw buffer budget');
 assert(!mainStreetFacadeBlocks(11.7,-45.3));assert(!mainStreetFacadeBlocks(0,-17));engine.dispose();
}
console.log('PASS all 17 original footprints, new sculpted profiles, stable textures/draw batches and mobile geometry budgets');
