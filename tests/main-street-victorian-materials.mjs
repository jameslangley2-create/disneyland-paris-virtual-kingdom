import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {glazingAtlasPixels,glazingUV,glazingVariant,limestonePixels,slatePixels} from '../models/main-street/victorian-materials.js';
import {buildMainStreetFacades} from '../models/main-street/facades.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const grad={addColorStop(){}};const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>grad:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
for(const size of [256,512]){
 let p=glazingAtlasPixels(size);assert.equal(p.length,size*size*4);
 assert.deepEqual(p,glazingAtlasPixels(size));
 const centers=[];
 for(let i=0;i<4;i++){
  let [u,v]=glazingUV(.5,.5,i,size),at=(Math.floor(v*size)*size+Math.floor(u*size))*4;centers.push([...p.slice(at,at+3)].join(','));
  for(const U of [0,1])for(const V of [0,1]){let [x,y]=glazingUV(U,V,i,size);assert.equal(Math.floor(x*2),i%2);assert.equal(Math.floor(y*2),Math.floor(i/2));}
 }
 assert.equal(new Set(centers).size,4,'glazing has four meaningfully different tiles');
}
assert.equal(limestonePixels().length,128*128*4);assert.equal(slatePixels().length,256*256*4);
assert.equal(glazingVariant(-14,23,6),glazingVariant(-14,23,6));
for(const compact of [true,false]){
 globalThis.window={matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){}};
 const e=new B.NullEngine(),results=[];
 for(const richMaterials of [false,true]){
  const s=new B.Scene(e),r=buildMainStreetFacades(s,null,{enhancedArchitecture:true,richMaterials});
  const meshes=r.getChildMeshes();const glass=meshes.filter(m=>m.material?.name==='main-street-glass');
  assert(glass.length>0);
  if(richMaterials){assert(s.textures.some(t=>t.name==='ms-victorian-glazing-atlas'));assert(!s.textures.some(t=>t.name==='street-glazing'));for(const m of glass){const uv=m.getVerticesData(B.VertexBuffer.UVKind);assert(uv.every(x=>Number.isFinite(x)&&x>0&&x<1));}}
  results.push({vertices:meshes.reduce((v,m)=>v+m.getTotalVertices(),0),draws:meshes.length,textures:s.textures.length});s.dispose();
 }
 assert.deepEqual(results[0],results[1]);console.log(compact?'compact':'desktop',JSON.stringify(results));e.dispose();
}
console.log('PASS four deterministic pane textures, safe atlas UVs, unchanged facade geometry/draws and texture count');
