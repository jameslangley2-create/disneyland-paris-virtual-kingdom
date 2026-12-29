import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
const require=createRequire(import.meta.url),B=globalThis.BABYLON=require(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):'babylonjs');
const makeContext=()=>new Proxy({createLinearGradient:()=>({addColorStop(){}}),measureText:()=>({width:10})},{get(o,k){return o[k]??(()=>{})},set(o,k,v){o[k]=v;return true;}});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;this.ctx=makeContext();}getContext(){return this.ctx;}};
const engine=new B.NullEngine();engine.createCanvas=(w,h)=>new OffscreenCanvas(w,h);
const scene=new B.Scene(engine);
const {buildHotelLobby,buildLobbyEntrance}=await import('./lobby.js');
const lobby=buildHotelLobby(scene),entry=buildLobbyEntrance(scene);
assert.equal(lobby.isEnabled(),false);assert(entry.isEnabled());
assert(lobby.metadata.authored&&lobby.metadata.walkable&&lobby.metadata.royalLibrary&&lobby.metadata.crystalCascade);
assert(entry.metadata.authored&&entry.metadata.hotelLobbyEntrance);
let total=0,verts=0;for(const root of [lobby,entry]){
 const meshes=root.getChildMeshes();assert(meshes.length>5&&meshes.length<40,'material-batched geometry budget');
 for(const mesh of meshes){
  const pos=mesh.getVerticesData(B.VertexBuffer.PositionKind);
  assert(pos?.length&&Array.from(pos).every(Number.isFinite),mesh.name);
  assert(Array.from(mesh.getIndices()||[]).every(i=>i>=0&&i<mesh.getTotalVertices()),mesh.name);
  total+=mesh.getTotalIndices()/3;verts+=mesh.getTotalVertices();
 }
}
assert(total<150000,'triangle budget');lobby.setEnabled(true);assert(lobby.isEnabled());lobby.setEnabled(false);assert(!lobby.isEnabled());
console.log('PASS lobby and portal geometry', {lobby:lobby.getChildMeshes().length,entrance:entry.getChildMeshes().length,verts,triangles:total});
engine.dispose();
