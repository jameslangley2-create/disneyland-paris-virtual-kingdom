import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildRailwayDetail,railwayDetailLayout} from '../models/admission/railway-detail.js';
import {station,stationPiers,stationBlocks} from '../models/fantasia-gardens/layout.js';
const require=createRequire(import.meta.url);
globalThis.BABYLON=require(process.env.VKBABYLON||'babylonjs');
const B=BABYLON;
const ctx=new Proxy({}, {get:(t,k)=>t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
globalThis.window={matchMedia:()=>({matches:true}),addEventListener(){},removeEventListener(){}};
const e=new B.NullEngine(),s=new B.Scene(e);
const root=buildRailwayDetail(s,null),positions=[];
assert.equal(root.metadata.operational,false);assert.equal(root.metadata.staticTrain,true);
for(const m of root.getChildMeshes()){
 assert.equal(m.isPickable,false);
 m.computeWorldMatrix(true);
 const p=m.getVerticesData(B.VertexBuffer.PositionKind);
 for(let i=0;i<p.length;i+=3){
  const v=B.Vector3.TransformCoordinates(B.Vector3.FromArray(p,i),m.getWorldMatrix());
  assert(v.asArray().every(Number.isFinite),m.name+' nonfinite');
  if(v.y<railwayDetailLayout.clearanceY)assert(stationPiers.some(p=>Math.hypot(v.x-p.x,v.z-p.z)<p.r+.09),m.name+' outside existing pier below head clearance '+v.asArray());
  positions.push(v);
 }
}
for(const x of [-6.7,0,6.7])for(let z=station.z-3.25;z<station.z+3.25;z+=.1)assert(!stationBlocks(x,z), 'existing portal obstruction '+x+','+z);
assert(root.metadata.vertices<35000, 'mobile scenery too complex '+root.metadata.vertices);
console.log('PASS Original railway detail, all low vertices on existing piers, three portals clear, ',JSON.stringify(root.metadata));s.dispose();e.dispose();
