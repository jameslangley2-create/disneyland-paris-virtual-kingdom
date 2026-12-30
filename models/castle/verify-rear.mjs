import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {resolve} from 'node:path';
const require=createRequire(import.meta.url),B=globalThis.BABYLON=require(resolve(process.env.BABYLON_LOCAL_JS));
const context=()=>new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),measureText:()=>({width:10})},{get(o,k){return o[k]??(()=>{})},set(o,k,v){o[k]=v;return true;}});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;this.ctx=context()}getContext(){return this.ctx}};
const engine=new B.NullEngine();engine.createCanvas=(w,h)=>new OffscreenCanvas(w,h);
const {buildParisCastle}=await import('./castle.js');
for(const mobile of [false,true]){
 globalThis.window={matchMedia:()=>({matches:mobile})};
 const s=new B.Scene(engine),r=buildParisCastle(s,null,{tourReady:true,walkThrough:true,boutiqueReady:true});assert(r.metadata.rearGallery);
 for(const m of r.getChildMeshes()){m.computeWorldMatrix(true);const p=m.getVerticesData(B.VertexBuffer.PositionKind),n=m.getVerticesData(B.VertexBuffer.NormalKind),idx=m.getIndices();assert(p.every(Number.isFinite)&&n.every(Number.isFinite));assert(idx.every(i=>i>=0&&i<m.getTotalVertices()));}
 assert(r.metadata.bounds.minZ>=-91.21&&r.metadata.bounds.maxZ<=-69.49,'approved exterior depth '+JSON.stringify(r.metadata.bounds));assert(r.metadata.bounds.minX>=-16&&r.metadata.bounds.maxX<=16&&r.metadata.bounds.maxY<43.31);
 for(const x of [-1.7,-.8,0,.8,1.7])for(const y of [.65,1.8,2.8,3.2]){
  const ray=new B.Ray(new B.Vector3(x,y,-95),new B.Vector3(0,0,1),30);
  for(const m of r.getChildMeshes())assert(!ray.intersectsMesh(m,false).hit,'clear tunnel '+m.name+' at '+[x,y]);
 }
 const glass=r.getChildMeshes().find(m=>m.name==='paris-castle-glass-batch');
 const hit=new B.Ray(new B.Vector3(.875,9.12,-102),new B.Vector3(0,0,1),25).intersectsMesh(glass,false);
 assert(hit.hit&&hit.pickedPoint.z<-90.8,'rear facing gallery glass visible');
 assert(r.metadata.triangles<(mobile?125000:150000),'budget '+r.metadata.triangles);
 console.log('PASS',mobile?'mobile':'desktop',r.metadata);s.dispose();
}
delete globalThis.window;engine.dispose();
