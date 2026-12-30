import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {decodeBespokeGLB,buildBespokeMeshes,installBespokeAsset,bespokeAssets} from '../models/bespoke/assets.js';
import {streetLamps,streetGroundBlocks} from '../models/main-street/street-ground.js';
import {townLamps,bandstand,townSquareBlocks,bandstandSteps} from '../models/town-square/layout.js';
import {castlePlazaBenches,castlePlazaLamps,castleApproachBlocks} from '../models/castle/plaza-layout.js';
import {station,stationPiers} from '../models/fantasia-gardens/layout.js';
import {seatPosition,standPosition} from '../park-collision.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const bounds=parts=>{const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(const p of parts)for(let i=0;i<p.positions.length;i+=3)for(let j=0;j<3;j++){min[j]=Math.min(min[j],p.positions[i+j]);max[j]=Math.max(max[j],p.positions[i+j]);}return {min,max};};
const parts={};
for(const [key,name] of Object.entries(bespokeAssets)){
 const bytes=await readFile(new URL('../models/bespoke/'+name,import.meta.url));const buf=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
 parts[key]=decodeBespokeGLB(buf);
 assert(parts[key].length>=5&&parts[key].length<=18);assert.throws(()=>decodeBespokeGLB(buf.slice(0,50)));
 let total=parts[key].reduce((n,p)=>n+p.indices.length/3,0);assert(total<({lantern:4600,bench:5600,bandstand:42000,station:67000}[key]));
 assert(parts[key].every(p=>p.color.every(n=>n>=0&&n<=1)));
 const {min,max}=bounds(parts[key]);console.log('PASS GLB',key,'bytes',bytes.length,'triangles',total,'bounds',min,max);
 if(key==='lantern'){assert(min[1]>=0&&max[1]<4.02&&max[1]>3.9);assert(Math.max(...parts[key].flatMap(p=>Array.from(p.positions).filter((_,i)=>i%3===1)))<=4.02);}
 if(key==='bench'){assert(min[0]>=-1.8&&max[0]<=1.8&&min[2]>=-.58&&max[2]<=.58&&max[1]<1.65);const board=parts[key].find(p=>p.key==='wood');assert(Array.from(board.positions).some((y,i)=>i%3===1&&Math.abs(y-.8)<.003));}
 if(key==='station'){assert(max[1]>=9.9&&max[1]<=10.05);assert(min[0]>=-10.85&&max[0]<=10.85);for(const p of parts[key])for(let i=0;i<p.positions.length;i+=3){const [x,y,z]=p.positions.slice(i,i+3);if(y<3.45)assert(stationPiers.some(q=>Math.hypot(x-q.x,z+station.z-q.z)<q.r+.015),'solid low station geometry outside pier');}}
 if(key==='bandstand'){assert(max[1]>7&&max[1]<7.2);assert(min[2]>-3.61&&max[2]<3.61);assert(min[0]>-2.92&&max[0]<2.92);}
}
const engine=new B.NullEngine(),scene=new B.Scene(engine),root=new B.TransformNode('asset-test-root',scene);
const test=[['lantern',streetLamps],['lantern',townLamps.map(l=>({...l,scale:[.84,.96,.84]}))],['bench',castlePlazaBenches],['bandstand',[bandstand]],['station',[{x:0,z:station.z}]]];
for(const [key,placement] of test){
 const meshes=buildBespokeMeshes(scene,root,key,parts[key],placement,null);
 assert.equal(meshes.length,parts[key].length);
 assert(meshes.every(m=>m.isEnabled()&&!m.isPickable&&m.metadata.blenderAuthored&&m.getVerticesData(B.VertexBuffer.NormalKind).every(Number.isFinite)));
 for(const m of meshes){assert(m.getTotalIndices()%3===0);m.dispose(false,false);}
}
for(const p of streetLamps){assert(streetGroundBlocks(p.x,p.z));assert(!streetGroundBlocks(Math.sign(p.x)*11.7,p.z));}
for(const p of townLamps)assert(townSquareBlocks(p.x,p.z));
assert(townSquareBlocks(bandstand.x,bandstand.z));for(const p of bandstandSteps)assert(townSquareBlocks(p.x,p.z));
for(const b of castlePlazaBenches)for(const slot of b.slots){const s=seatPosition(b,slot),p=standPosition(b,slot);assert(castleApproachBlocks(s.x,s.z));assert(!castleApproachBlocks(p.x,p.z));}
for(const l of castlePlazaLamps)assert(castleApproachBlocks(l.x,l.z));
const old=B.MeshBuilder.CreateBox('old-model',{},scene);
globalThis.fetch=async(url)=>{const bytes=await readFile(url);return new Response(bytes);};
assert(await installBespokeAsset(scene,root,'lantern',streetLamps,[old],null));assert(old.isDisposed());assert(root.metadata.bespoke[0].instances===6);
globalThis.fetch=async()=>new Response('not found',{status:404});
const fail=B.MeshBuilder.CreateBox('fallback',{},scene);assert.equal(await installBespokeAsset(scene,root,'bench',castlePlazaBenches,[fail],null),false);assert(!fail.isDisposed());
scene.dispose();engine.dispose();console.log('PASS actual Babylon mesh batches, unchanged seats and routes, atomic replacement, missing-file fallback');
