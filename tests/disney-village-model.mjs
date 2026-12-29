import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildDisneyVillage} from '../models/disney-village/village.js';
import {villageBuildings} from '../models/disney-village/layout.js';
const require=createRequire(import.meta.url);globalThis.BABYLON=require(process.env.VKBABYLON||'babylonjs');const B=BABYLON;
const gradient={addColorStop(){}},ctx=new Proxy({}, {get:(t,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
for(const compact of [true,false]){
 globalThis.window={matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){}};
 const e=new B.NullEngine(),s=new B.Scene(e),root=buildDisneyVillage(s,null);
 assert.equal(root.metadata.storefronts,7);assert.equal(root.metadata.closedInteriors,true);assert.equal(root.metadata.hardRockExternal,true);
 const buildings=villageBuildings.filter(b=>!b.name.toLowerCase().includes('hard rock'));
 for(const m of root.getChildMeshes()){
  const positions=m.getVerticesData(B.VertexBuffer.PositionKind),normals=m.getVerticesData(B.VertexBuffer.NormalKind);
  assert(positions.every(Number.isFinite)&&normals.every(Number.isFinite));assert.equal(m.isPickable,false);
  for(let j=0;j<positions.length;j+=3){const x=positions[j],z=positions[j+2];assert(buildings.some(b=>Math.abs(x-b.x)<=b.halfW+.001&&Math.abs(z-b.z)<=b.halfD+.001),m.name+' outside shell '+[x,z]);}
 }
 assert(root.metadata.vertices<72000,'detail budget '+root.metadata.vertices);
 console.log('PASS',compact?'mobile':'desktop',JSON.stringify(root.metadata));s.dispose();e.dispose();
}
