import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../models/fireworks/vistas');
for(const [name,expectedVertices,expectedTriangles,max] of [['castle',26800,36237,700000],['carousel',14866,20579,400000]]){
 const data=fs.readFileSync(path.join(root,name+'-lod.bin')),meta=JSON.parse(fs.readFileSync(path.join(root,name+'-lod.json'),'utf8'));assert.ok(data.length<=max&&data.length>0);
 let vertices=0,triangles=0;
 for(const g of meta.groups){
  function view(k,size,Type){
   const [start,len]=g[k];assert.ok(Number.isInteger(start)&&Number.isInteger(len)&&start>=0&&len>=0&&start+len<=data.length&&start%size===0&&len%size===0);return new Type(data.buffer,data.byteOffset+start,len/size);
  }
  const p=view('p',2,Int16Array),n=view('n',1,Int8Array),u=view('u',2,Int16Array),c=view('c',1,Uint8Array),i=g.index32?view('i',4,Uint32Array):view('i',2,Uint16Array);
  assert.equal(p.length,g.count*3);assert.equal(n.length,p.length);assert.equal(u.length,g.count*2);assert.equal(c.length,g.count*4);assert.equal(i.length,g.triangles*3);
  for(const index of i)assert.ok(index<g.count);
  for(let j=3;j<c.length;j+=4)assert.ok(c[j]>=248,'authored material alpha preserved');
  for(const q of n)assert.ok(Math.abs(q)<=124,'packed unit normals');
  if(g.texture)assert.ok(fs.statSync(path.join(root,g.texture)).size<100000);
  vertices+=g.count;triangles+=g.triangles;
 }
 assert.equal(vertices,expectedVertices);assert.equal(triangles,expectedTriangles);console.log(name,'authored distance geometry',vertices,'vertices',triangles,'triangles',data.length,'bytes');
}
console.log('PASS exact authored LOD mesh bounds, topology indices, normal and paint ranges, textures and geometry budget');
let fallbackBytes=0;
for(const variant of ['wide','portrait'])for(const id of [0,1,2,3,4,'balcony']){
 const buffer=fs.readFileSync(path.join(root,'backdrops',variant+'-'+id+'.webp'));fallbackBytes+=buffer.length;
 assert.equal(buffer.toString('ascii',0,4),'RIFF');assert.equal(buffer.toString('ascii',8,12),'WEBP');assert.equal(buffer.toString('ascii',12,16),'VP8X');assert.ok(buffer[20]&0x10,'transparent fallback layer');
 const width=1+buffer.readUIntLE(24,3),height=1+buffer.readUIntLE(27,3);
 assert.deepEqual([width,height],variant==='wide'?[1280,550]:[640,880]);
}
assert.ok(fallbackBytes<450000);console.log('PASS twelve original transparent fallback layers',fallbackBytes,'bytes; alpha and dimensions verified');
