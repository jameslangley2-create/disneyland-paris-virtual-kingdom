import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {buildCastlePlaza} from '../models/castle/plaza.js';
import {buildLandscapeBelts} from '../models/park-landscape/landscape.js';
import {fantasylandBlocks,fantasylandEnvelopeContains} from '../models/fantasyland/layout.js';
import {castleFutureApproachAt} from '../models/castle/future-approaches.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):'babylonjs');
const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),measureText:()=>({width:10})},{get(o,k){return o[k]??(()=>{})},set(o,k,v){o[k]=v;return true;}});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
for(const compact of [true,false]){
 globalThis.window={matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){}};
 const e=new B.NullEngine();e.createCanvas=(w,h)=>new OffscreenCanvas(w,h);
 const s=new B.Scene(e),r=buildLandscapeBelts(s,'front',{compact,lowMemory:compact,enhancedCanopies:true,village:false});
 let v=0;
 for(const m of r.getChildMeshes()){
  m.computeWorldMatrix(true);const a=m.getVerticesData(B.VertexBuffer.PositionKind),T=m.getWorldMatrix();
  for(let i=0;i<a.length;i+=3){const p=B.Vector3.TransformCoordinates(B.Vector3.FromArray(a,i),T);
   assert(p.y>=2.6||!castleFutureApproachAt(p.x,p.z,.06),m.name+' inside new public branch: '+p.asArray());
   assert(p.y>=2.6||!fantasylandEnvelopeContains(p.x,p.z,.06)||fantasylandBlocks(p.x,p.z,.06),m.name+' inside existing Fantasyland walkway: '+p.asArray());v++;}
 }
 // Verify newly batched privacy and rear closure hedges themselves stay
 // strictly outside both branch collision strips and Casey’s terrace.
 const plaza=buildCastlePlaza(s,null);let hedgeVerts=0;
 for(const m of plaza.getChildMeshes().filter(m=>m.name.includes('branchHedge'))){
  m.computeWorldMatrix(true);const a=m.getVerticesData(B.VertexBuffer.PositionKind),T=m.getWorldMatrix();
  for(let i=0;i<a.length;i+=3){const p=B.Vector3.TransformCoordinates(B.Vector3.FromArray(a,i),T);
   assert(!castleFutureApproachAt(p.x,p.z,.06),m.name+' visual hedge crosses public path '+p.asArray());
   assert(!(p.x>17&&p.x<31&&p.z>-63.75&&p.z<-51.45),m.name+' terrace interference');hedgeVerts++;}
 }
 assert(hedgeVerts>100);
 console.log('PASS',compact?'compact':'desktop',v,'actual landscape vertices and',hedgeVerts,'screen hedge vertices, no visible intrusion,',r.metadata.triangles,'landscape triangles');s.dispose();e.dispose();
}
