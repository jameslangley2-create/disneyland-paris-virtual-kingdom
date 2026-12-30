import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {importsRoom,importsEntry,importsReturn,importsSpawn,importsAttendant,importsBoxes,importsExterior,importsExteriorBoxes,nearImportsEntry,nearImportsExit,importsBlocks,importsCameraRadius,importsEntryView} from './layout.js';
import {boxBlocks} from '../../park-collision.js';
const require=createRequire(import.meta.url),B=globalThis.BABYLON=require(resolve(process.env.BABYLON_LOCAL_JS));
const makeContext=()=>new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),measureText:()=>({width:10})},{get(o,k){return o[k]??(()=>{})},set(o,k,v){o[k]=v;return true}});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;this.ctx=makeContext()}getContext(){return this.ctx}};
const engine=new B.NullEngine();engine.createCanvas=(w,h)=>new OffscreenCanvas(w,h);
const scene=new B.Scene(engine);
const {buildImportsExterior}=await import('./exterior.js');const {buildImportsRoom}=await import('./room.js');
const outer=buildImportsExterior(scene),root=buildImportsRoom(scene);assert(outer.isEnabled()&&!root.isEnabled());
assert(nearImportsEntry(importsEntry.x,importsEntry.z));assert(!importsExteriorBoxes.some(b=>boxBlocks(b,importsReturn.x,importsReturn.z,.34)));
assert(!importsBlocks(importsSpawn.x,importsSpawn.z)&&!nearImportsExit(importsSpawn.x,importsSpawn.z));
for(let z=-3.9;z<=9.7;z+=.05)assert(!importsBlocks(importsRoom.x,z),'front counter and exit approach');
assert(nearImportsExit(importsRoom.x,9.7));
assert(Math.hypot(importsAttendant.x-importsRoom.x,importsAttendant.z+3.9)<importsAttendant.range);
assert(importsBlocks(importsAttendant.x,importsAttendant.z));for(const b of importsBoxes)assert(importsBlocks(importsRoom.x+b.x,b.z),'fixture collision');
for(const x of [-10,-8.5,-3,0,3,8.5,10])for(const z of [-3,0,3,6,9])if(!importsBlocks(860+x,z)){
 for(let a=0;a<2*Math.PI;a+=.08){const r=importsCameraRadius(860+x,z,a,13);assert(Math.abs(x+r*Math.cos(a))<=importsRoom.halfW&&Math.abs(z+r*Math.sin(a))<=importsRoom.halfD+4);}
}
let totals={};for(const node of [outer,root]){
 node.setEnabled(true);node.computeWorldMatrix(true);let tris=0,verts=0;
 for(const m of node.getChildMeshes()){
  const p=m.getVerticesData(B.VertexBuffer.PositionKind),idx=m.getIndices(),norm=m.getVerticesData(B.VertexBuffer.NormalKind);assert(p?.length&&p.every(Number.isFinite),m.name);assert(norm?.every(Number.isFinite),m.name);assert(idx?.length&&idx.every(i=>i>=0&&i<m.getTotalVertices()),m.name);tris+=idx.length/3;verts+=m.getTotalVertices();
  if(node===outer){m.computeWorldMatrix(true);const bb=m.getBoundingInfo().boundingBox;assert(bb.minimumWorld.x>=-76.08&&bb.maximumWorld.x<=-65.90&&bb.minimumWorld.z>=-118.07&&bb.maximumWorld.z<=-104.93,m.name+': footprint '+bb.minimumWorld+bb.maximumWorld);}
 }
 assert(tris<100000);totals[node.name]={tris,verts,meshes:node.getChildMeshes().length};
}
console.log('PASS exact doorway, footprint, clear entry-return, room collision, counter interaction, camera bounds, real Babylon geometry',totals);engine.dispose();
