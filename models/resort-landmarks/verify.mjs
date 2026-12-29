import assert from 'node:assert/strict';import fs from 'node:fs';import {loadExplorer} from '../../avatar.js';
const bytes=fs.readFileSync(new URL('./landmarks.glb',import.meta.url));const old=globalThis.fetch;
try{
 globalThis.fetch=async()=>({ok:true,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)});
 const shapes=await loadExplorer(new URL('./landmarks.glb',import.meta.url));let verts=0,tris=0;const zones=new Set();
 for(const [n,p] of Object.entries(shapes)){zones.add(n.split('-')[0]);assert(p.positions.length%3===0&&p.positions.every(Number.isFinite));assert(p.indices.length%3===0&&p.indices.every(i=>i<p.positions.length/3));verts+=p.positions.length/3;tris+=p.indices.length/3;
 for(let i=0;i<p.positions.length;i+=3)assert(Math.abs(p.positions[i])<23&&p.positions[i+1]>=-.06&&p.positions[i+1]<30&&Math.abs(p.positions[i+2])<19,n);}
 assert.deepEqual([...zones].sort(),['daw','village']);assert(tris<100000&&bytes.length<1500000);console.log('PASS '+Object.keys(shapes).length+' finishes; '+verts+' vertices; '+tris+' triangles; '+bytes.length+' bytes');
}finally{globalThis.fetch=old}
