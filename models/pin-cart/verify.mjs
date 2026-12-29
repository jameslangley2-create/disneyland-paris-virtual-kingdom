import assert from 'node:assert/strict';
import fs from 'node:fs';
import {loadExplorer} from '../../avatar.js';
const bytes=fs.readFileSync(new URL('./pin-cart.glb',import.meta.url));
const oldFetch=globalThis.fetch;
try{
 globalThis.fetch=async()=>({ok:true,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)});
 const parts=await loadExplorer(new URL('./pin-cart.glb',import.meta.url));
 const finishes=['cream','red','gold','wood','canvas','canvasDark','navy','rubber','iron','lanyard'];
 assert.deepEqual(Object.keys(parts).sort(),finishes.sort());let vertices=0,tris=0;
 for(const [name,{positions,indices}] of Object.entries(parts)){
   assert(positions.length%3===0&&positions.every(Number.isFinite),name);
   assert(indices.length%3===0&&indices.every(i=>i<positions.length/3),name);
   vertices+=positions.length/3;tris+=indices.length/3;
   for(let i=0;i<positions.length;i+=3){assert(Math.abs(positions[i])<=3.55&&positions[i+1]>=-.08&&positions[i+1]<=5.6&&Math.abs(positions[i+2])<=2.1,name);}
 }
 assert(bytes.length<500_000&&tris<35_000);console.log('PASS: '+vertices+' vertices, '+tris+' triangles, '+bytes.length+' bytes');
}finally{globalThis.fetch=oldFetch;}
