import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {atBoundary} from '../perimeter.js';
import {villageGate} from '../models/disney-village/layout.js';
import {disneyVillageOpen,buildVillageClosure,buildAdventureWorldClosure} from '../models/disney-village/closure.js';
import {buildDisneyVillage} from '../models/disney-village/village.js';
import {buildVillageRoute} from '../models/disney-village/route.js';
const req=createRequire(import.meta.url);globalThis.BABYLON=req('babylonjs');const B=BABYLON;
const gradient={addColorStop(){}},ctx=new Proxy({}, {get:(t,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
assert.equal(disneyVillageOpen,false);
for(let z=112;z<=132;z+=.25)assert(atBoundary(-40,z,false)&&atBoundary(40,z,false),'closed edge '+z);
for(let z=117;z<=127;z+=.25)assert(!atBoundary(38,z,false),'walkable Esplanade approach '+z);
for(const compact of [true,false]){
 globalThis.window={matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){}};
 const e=new B.NullEngine(),s=new B.Scene(e);
 const west=buildVillageClosure(s,null,{compact}),east=buildAdventureWorldClosure(s,null,{compact});
 assert.equal(west.metadata.variant,"disney-village");assert.equal(east.metadata.variant,"adventure-world");
 assert.equal(west.rotation.y,Math.PI/2);assert.equal(east.rotation.y,-Math.PI/2);
 for(const root of [west,east]){
 assert.equal(root.metadata.closed,true);
 let minZ=Infinity,maxZ=-Infinity,maxY=-Infinity,verts=0,triangles=0;
 for(const mesh of root.getChildMeshes()){
  mesh.computeWorldMatrix(true);const bounds=mesh.getBoundingInfo().boundingBox;
  minZ=Math.min(minZ,bounds.minimumWorld.z);maxZ=Math.max(maxZ,bounds.maximumWorld.z);maxY=Math.max(maxY,bounds.maximumWorld.y);
  verts+=mesh.getTotalVertices();triangles+=mesh.getTotalIndices()/3;
 }
 assert(minZ<villageGate.z-villageGate.halfD);assert(maxZ>villageGate.z+villageGate.halfD);assert(maxY>2.8);
 assert(!s.getTransformNodeByName('disney-village-architecture'));
 assert(!s.getTransformNodeByName('disney-village-route'));
 const previous={v:0,t:0};for(const object of [buildDisneyVillage(s,null),buildVillageRoute(s,null)]){for(const m of object.getChildMeshes()){previous.v+=m.getTotalVertices();previous.t+=m.getTotalIndices()/3;}object.dispose(false,true);}
 assert(verts<previous.v*.1);
 console.log('PASS',compact?'compact':'desktop',JSON.stringify({hoardingVertices:verts,hoardingTriangles:triangles,formerVillageVertices:previous.v,formerVillageTriangles:previous.t,netVerticesSaved:previous.v-verts,netTrianglesSaved:previous.t-triangles,minZ,maxZ,maxY}));
 }
 s.dispose();e.dispose();
}
