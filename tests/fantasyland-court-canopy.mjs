// Low-memory woodland finishing must not move any trees or increase raw
// resident geometry, and must preserve the existing front/east/horizon
// scene layout and the Small World district's clear perimeter.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildLandscapeBelts,courtLandscape,eastLandscape} from '../models/park-landscape/landscape.js';
import {loadShopRoom,unloadShopRoom} from '../models/shops/room-runtime.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const grad={addColorStop(){}};const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>grad:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
const originalCourt={compact:{vertices:7812,geometryBytes:335112,trees:35,bushes:35},desktop:{vertices:94872,geometryBytes:3994752,trees:55,bushes:165}};
function metrics(scene){
 let vertices=0,geometryBytes=0,triangles=0;
 for(const m of scene.meshes){
  for(const k of [B.VertexBuffer.PositionKind,B.VertexBuffer.NormalKind,B.VertexBuffer.ColorKind,B.VertexBuffer.UVKind]){
   const a=m.getVerticesData(k);if(a){assert(a.every(Number.isFinite));geometryBytes+=a.length*4;}
  }
  const idx=m.getIndices();if(idx){assert(idx.every(i=>i>=0&&i<m.getTotalVertices()));geometryBytes+=idx.length*(m.getTotalVertices()>65535?4:2);}
  vertices+=m.getTotalVertices();triangles+=m.getTotalIndices()/3;
 }
 return {vertices,geometryBytes,triangles,meshes:scene.meshes.length,textures:scene.textures.length};
}
for(const compact of [true,false]){
 const e=new B.NullEngine(),s=new B.Scene(e),room={build(){return buildLandscapeBelts(s,'court',{compact,lowMemory:compact});}};
 const root=loadShopRoom(s,room),expect=originalCourt[compact?'compact':'desktop'],m=metrics(s);
 assert.equal(root.metadata.trees,expect.trees);assert.equal(root.metadata.bushes,expect.bushes);
 assert(m.vertices<expect.vertices);assert(m.geometryBytes<expect.geometryBytes);
 assert.equal(root.metadata.courtyardCanopy.noNewTreePositions,true);assert.equal(root.metadata.courtyardCanopy.sharedOriginalAtlas,true);
 assert.equal(root.metadata.courtyardCanopy.batches,4);assert.equal(m.textures,2);
 for(let j=0;j<2;j++){assert(s.getMeshByName('landscape-court-'+j+'-leaf-finish-core'));const leaf=s.getMeshByName('landscape-court-'+j+'-leaf-finish-leaf');assert(leaf.material.diffuseTexture.hasAlpha);assert.equal(leaf.material.transparencyMode,B.Material.MATERIAL_ALPHATEST);assert.equal(leaf.isPickable,false);assert.equal(leaf.receiveShadows,false);assert(!s.getMeshByName('landscape-court-'+j+'-growth'));}
 // The East / Small World outer belt remains on the original untouched
 // geometry and receives no extra individual tree materials or cameras.
 const n=courtLandscape.filter(x=>!x.courtOnly).length;
 for(let j=n;j<n+eastLandscape.length;j++)assert(s.getMeshByName('landscape-court-'+j+'-growth'));
 console.log(compact?'compact':'desktop',JSON.stringify(m));
 unloadShopRoom(s,room);assert.equal(s.meshes.length,0);assert.equal(s.textures.length,0);assert.equal(s.materials.length,0);assert.equal(s.transformNodes.length,0);
 for(const kind of ['front','horizon']){const r={build:()=>buildLandscapeBelts(s,kind,{compact,lowMemory:compact})};const unchanged=loadShopRoom(s,r);assert(!unchanged.metadata.courtyardCanopy);assert.equal(s.textures.length,0);unloadShopRoom(s,r);}
 s.dispose();e.dispose();
}
console.log('PASS textured backdrop only replaces the two existing court belts, with lower geometry and exact cleanup.');
