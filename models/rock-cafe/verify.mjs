import assert from 'node:assert/strict';
import fs from 'node:fs';
import {loadExplorer} from '../../avatar.js';
const bytes=fs.readFileSync(new URL('./rock-cafe.glb',import.meta.url));const old=globalThis.fetch;
try{globalThis.fetch=async()=>({ok:true,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)});
const p=await loadExplorer(new URL('./rock-cafe.glb',import.meta.url));const expected=['stone','stoneLight','brick','bricklight','brickdark','roof','bronze','gold','steel','shadow','red','glass','guitar','wood','bulb','hoarding'];assert.deepEqual(Object.keys(p).sort(),expected.sort());
let verts=0,tris=0;for(const [key,{positions,indices}] of Object.entries(p)){assert(positions.length%3===0&&positions.every(Number.isFinite),key);assert(indices.length%3===0&&indices.every(i=>i<positions.length/3),key);verts+=positions.length/3;tris+=indices.length/3;for(let i=0;i<positions.length;i+=3)assert(Math.abs(positions[i])<8&&positions[i+1]>-.06&&positions[i+1]<13&&Math.abs(positions[i+2])<7.3,key);}
assert(bytes.length<1_000_000&&tris<65_000);console.log('PASS '+verts+' vertices, '+tris+' triangles, '+bytes.length+' bytes');
}finally{globalThis.fetch=old}
