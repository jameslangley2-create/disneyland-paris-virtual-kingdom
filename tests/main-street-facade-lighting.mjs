import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {facadeAmbientFactor,facadeWallBands} from '../models/main-street/facade-lighting.js';
import {buildMainStreetFacades} from '../models/main-street/facades.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const grad={addColorStop(){}};const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>grad:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
const b={side:1,z:0,halfD:4};
const factor=over=>facadeAmbientFactor({x:14.05,z:0,y:3.58,nx:-1,ny:0,nz:0,kind:'plain',building:b,top:7.0,porch:'double',...over});
assert(factor({})<factor({y:4.5}));assert(factor({ny:-1})<factor({ny:1}));assert.equal(factor({kind:'lamp'}),1);assert.equal(factor({kind:'sign'}),1);assert(factor({x:13})>factor({x:14.05}));assert(facadeWallBands(3.45,7,7,'double').length>3);
for(const compact of [true,false]){
 globalThis.window={matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){}};
 const e=new B.NullEngine(),results=[];
 for(const architecturalLighting of [false,true]){
  const s=new B.Scene(e),r=buildMainStreetFacades(s,null,{enhancedArchitecture:true,richMaterials:true,architecturalLighting});
  const meshes=r.getChildMeshes();assert.equal(r.metadata.architecturalLighting,architecturalLighting);assert.equal(r.metadata.shadedVertices>0,architecturalLighting);
  for(const m of meshes){const colors=m.getVerticesData(B.VertexBuffer.ColorKind);if(colors)assert(colors.every(v=>Number.isFinite(v)&&v>=0&&v<=1.035));}
  results.push({vertices:meshes.reduce((v,m)=>v+m.getTotalVertices(),0),draws:meshes.length,textures:s.textures.length,bounds:r.metadata.bounds,shaded:r.metadata.shadedVertices});s.dispose();
 }
 assert.equal(results[0].draws,results[1].draws);assert.equal(results[0].textures,results[1].textures);assert.deepEqual(results[0].bounds,results[1].bounds);
 assert(results[1].vertices<results[0].vertices*1.035);assert(results[1].shaded>25000);
 console.log(compact?'compact':'desktop',JSON.stringify(results));e.dispose();
}
console.log('PASS baked facade shadow shading, unchanged footprints/draws/textures, under 3.5% extra vertices');
