// The real fascia sign must be in front of the actual Blender arch and
// pendant geometry, not merely present in a mesh hidden behind them.
import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
import {buildMainStreetFacades} from '../models/main-street/facades.js';import {streetFacadeY} from '../models/shopfront/display.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs'),rootPath=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const grad={addColorStop(){}};const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>grad:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};globalThis.fetch=async(url)=>{const p=fileURLToPath(url);assert(p.startsWith(rootPath));const b=fs.readFileSync(p);return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};};
for(const compact of [true,false]){
 globalThis.window={matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){}};const engine=new B.NullEngine(),scene=new B.Scene(engine),root=buildMainStreetFacades(scene,null,{enhancedArchitecture:true,richMaterials:true,architecturalLighting:true});assert(await root.caseysHeroReady);
 const sign=scene.getMeshByName('main-street-caseys-hero-sign-sign-batch');assert(sign,'Dedicated front and side art mesh missing');const p=sign.getVerticesData(B.VertexBuffer.PositionKind),n=sign.getVerticesData(B.VertexBuffer.NormalKind),uv=sign.getVerticesData(B.VertexBuffer.UVKind);assert.equal(p.length,24,'exactly two sign faces');assert(n.every(Number.isFinite)&&uv.every(v=>Number.isFinite(v)&&v>=0&&v<=1));
 const expected=[{label:'street',x:13.026,z:-45.3,w:4.75,out:[-1,0,0]},{label:'plaza',x:18.40,z:-48.985,w:4.8,out:[0,0,-1]}];
 const playerY=streetFacadeY(3.55);let clear=0;
 const meshSet=root.getChildMeshes().filter(m=>m.isEnabled()&&m.getTotalVertices()>0);for(const mesh of meshSet)mesh.computeWorldMatrix(true);
 for(let face=0;face<2;face++){
  const e=expected[face],start=face*12,pp=[0,1,2,3].map(i=>B.Vector3.FromArray(p,start+3*i));
  assert(pp.every(v=>v.x>=13-1e-5&&v.x<=23+1e-5&&v.z>=-49-1e-5&&v.z<=-41.6+1e-5));
  assert(pp.every(v=>Math.abs(face===0?v.x-e.x:v.z-e.z)<.002));
  const nominal=new B.Vector3(e.x,playerY,e.z),out=B.Vector3.FromArray(e.out),span=B.Vector3.Cross(B.Vector3.Up(),out);
  for(const angle of [-2.4,0,2.4])for(const eye of [2.2,3.8,5.4])for(const ux of [-.35,-.175,0,.175,.35])for(const vy of [-.20,0,.20]){
   const target=nominal.add(span.scale(ux*e.w));target.y+=vy;
   const origin=nominal.add(out.scale(8.2)).add(span.scale(angle));origin.y=eye;
   const delta=target.subtract(origin),len=delta.length(),ray=new B.Ray(origin,delta.scale(1/len),len+.025);
   const hit=scene.pickWithRay(ray,m=>meshSet.includes(m));
   assert(hit.hit&&hit.pickedMesh===sign,e.label+' sign obstructed by '+hit.pickedMesh?.name+' at '+[angle,eye,ux,vy]);clear++;
  }
 }
 const door=scene.getTransformNodeByName('open-shopfront-caseys');assert(door.metadata.openDoor&&door.metadata.realWindowDisplays===2); console.log(compact?'compact':'desktop',clear,'unobstructed actual mesh sign sightlines, original atlas, both within existing footprint and door retained');scene.dispose();engine.dispose();
}
