import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildTownSquareStreetscape,townSquareStreetscapeBuildings,townSquareStreetscapeBlocks,storybookStore,transportationCompany} from '../models/town-square/streetscape.js';
import {cityHall,townSquareBlocks} from '../models/town-square/layout.js';
import {arcadeBlocks} from '../models/main-street/arcade-layout.js';
import {parkBoundaryBlocks} from '../models/main-street/park-boundary.js';
import {stationBlocks} from '../models/fantasia-gardens/layout.js';
const clear=(x,z)=>!townSquareStreetscapeBlocks(x,z)&&!townSquareBlocks(x,z)&&!arcadeBlocks(x,z)&&!parkBoundaryBlocks(x,z)&&!stationBlocks(x,z);
assert(storybookStore.z+storybookStore.halfD<cityHall.z-cityHall.halfD);
for(const b of townSquareStreetscapeBuildings)assert(townSquareStreetscapeBlocks(b.x,b.z));
assert(clear(storybookStore.entry.x,storybookStore.entry.z));
for(let x=12.2;x<=23.8;x+=.2)assert(clear(x,20.2),'Store approach '+x);
for(let x=12.2;x<=27.5;x+=.2)assert(clear(x,14.8),'Liberty arcade cross route '+x);
for(let z=12.2;z<=15.65;z+=.15)assert(clear(27.5,z),'Liberty arcade end '+z);
for(let x=-12.2;x>=-27.5;x-=.2)assert(clear(x,14.8),'Discovery arcade cross route '+x);
for(let z=12.2;z<=24.0;z+=.15)assert(clear(-27.5,z),'Discovery arcade end '+z);
for(let z=25;z<=29.8;z+=.15)assert(clear(-23.8,z),'Transportation frontage '+z);
const require=createRequire(import.meta.url);globalThis.BABYLON=require(process.env.VKBABYLON||'babylonjs');const B=BABYLON;
const gradient={addColorStop(){}},ctx=new Proxy({}, {get:(t,k)=>k==='createLinearGradient'?()=>gradient:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
for(const compact of [true,false]){
 globalThis.window={matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){}};
 const e=new B.NullEngine(),s=new B.Scene(e),root=buildTownSquareStreetscape(s,null);
 let v=0;
 for(const m of root.getChildMeshes()){
  const p=m.getVerticesData(B.VertexBuffer.PositionKind);
  m.computeWorldMatrix(true);assert(p.every(Number.isFinite),m.name);
  for(let j=0;j<p.length;j+=3){const a=B.Vector3.TransformCoordinates(B.Vector3.FromArray(p,j),m.getWorldMatrix());
   if(a.y<=.14)continue; // flush ground/rails not physical blockers
   assert(townSquareStreetscapeBuildings.some(b=>Math.abs(a.x-b.x)<=b.halfW+.001&&Math.abs(a.z-b.z)<=b.halfD+.001),m.name+' outside solid footprint '+a.asArray());
  }
  v+=m.getTotalVertices();
 }
 assert(v<53000,'model is too heavy '+v);
 console.log('PASS',compact?'mobile':'desktop',JSON.stringify(root.metadata),'portal and arcade approaches clear'); s.dispose();e.dispose();
}
