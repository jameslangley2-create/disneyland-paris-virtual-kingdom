import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {caseysRoom,caseysVisual,caseysSpawn,caseysReturn,caseysCashier,caseysBlocks,nearCaseysEntry,nearCaseysExit,facingCaseysExit,caseysCameraRadius,caseysTables,caseysExitGoals,caseysCounterSections,caseysQueueRails} from './layout.js';
const require=createRequire(import.meta.url),B=globalThis.BABYLON=require(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):'babylonjs');
const makeContext=()=>new Proxy({createLinearGradient:()=>({addColorStop(){}}),measureText:()=>({width:10})},{get(o,k){return o[k]??(()=>{})},set(o,k,v){o[k]=v;return true;}});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;this.ctx=makeContext()}getContext(){return this.ctx}};
if(process.env.VK_COMPACT==='1')globalThis.matchMedia=()=>({matches:true});
const engine=new B.NullEngine();engine.createCanvas=(w,h)=>new OffscreenCanvas(w,h);
const scene=new B.Scene(engine),{buildCaseysRoom}=await import('./room.js');
const root=buildCaseysRoom(scene);assert(!root.isEnabled());assert(root.metadata.caseysCorner);
const meshes=root.getChildMeshes();assert(meshes.length>=12&&meshes.length<70);
let triangles=0,verts=0;
for(const mesh of meshes){
 assert(Array.from(mesh.getVerticesData(B.VertexBuffer.PositionKind)).every(Number.isFinite),mesh.name);
 assert(Array.from(mesh.getIndices()).every(i=>i>=0&&i<mesh.getTotalVertices()),mesh.name);
 triangles+=mesh.getTotalIndices()/3;verts+=mesh.getTotalVertices();
}
assert(triangles<(process.env.VK_COMPACT==='1'?45000:100000));assert(root.metadata.photoRefined&&root.metadata.photoMenuSign&&root.metadata.curvedCounter&&root.metadata.octagonalFloor);assert(root.getChildMeshes().some(m=>m.metadata?.providedPhoto&&m.material?.diffuseTexture?.hasAlpha));assert(!caseysBlocks(caseysSpawn.x,caseysSpawn.z));assert(!nearCaseysExit(caseysSpawn.x,caseysSpawn.z));assert(!facingCaseysExit(caseysSpawn.x,caseysSpawn.z,Math.PI));for(const g of caseysExitGoals){assert(!caseysBlocks(g.x,g.z)&&nearCaseysExit(g.x,g.z));assert(facingCaseysExit(g.x,g.z,Math.atan2(caseysRoom.x-g.x,caseysVisual.exitZ-g.z)));assert(!facingCaseysExit(g.x,g.z,Math.PI));}assert(nearCaseysEntry(caseysReturn.x,caseysReturn.z));
for(let z=-.6;z<=8;z+=.1)assert(!caseysBlocks(210,z),'center aisle');
assert(caseysBlocks(caseysCashier.x,caseysCashier.z),'staff area restricted');assert(caseysBlocks(210,-2),'counter');
for(const b of [...caseysCounterSections,...caseysQueueRails])assert(caseysBlocks(caseysRoom.x+b.x,b.z),'counter/queue collider');
for(const t of caseysTables)assert(caseysBlocks(caseysRoom.x+t.x,t.z),'table');
for(const x of [-8,-4,0,4,8])for(const z of [0,4,8])if(!caseysBlocks(210+x,z)){
 for(let a=0;a<Math.PI*2;a+=.09){const r=caseysCameraRadius(210+x,z,a,8);assert(Math.abs(x+r*Math.cos(a))<caseysRoom.halfW&&z+r*Math.sin(a)>caseysVisual.backZ&&z+r*Math.sin(a)<caseysVisual.frontZ,'camera wall');}
}
root.setEnabled(true);assert(root.isEnabled());root.setEnabled(false);assert(!root.isEnabled());
console.log('PASS Casey’s exact model, walkable aisle, doorway, counter, tables, staff exclusion and camera', {meshes:meshes.length,triangles,verts});
engine.dispose();
