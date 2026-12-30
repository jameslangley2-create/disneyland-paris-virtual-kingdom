import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildMainStreetFacades} from '../models/main-street/facades.js';
import {buildMainStreetGround,streetGroundBlocks} from '../models/main-street/street-ground.js';
import {mainStreetBuildings} from '../models/main-street/facade-layout.js';
const require=createRequire(import.meta.url);
globalThis.BABYLON=require(process.env.VKBABYLON||'babylonjs');
const B=BABYLON;
const gradient={addColorStop(){}};
const ctx=new Proxy({}, {get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class {constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
for(const compact of [true,false]){
 globalThis.window={matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){}};
 const e=new B.NullEngine(),s=new B.Scene(e);
 const facade=buildMainStreetFacades(s,null),paving=new B.StandardMaterial('test-paving',s),ground=buildMainStreetGround(s,paving);
 assert.equal(facade.metadata.detailPass,3);assert.equal(facade.metadata.openShopfronts,4);
 assert.equal(facade.metadata.authoredWindowThemes,17);
 assert.equal(ground.metadata.flushStreetDressing,true);
 let v=0,f=0;
 for(const m of facade.getChildMeshes()){
  const positions=m.getVerticesData(B.VertexBuffer.PositionKind),normals=m.getVerticesData(B.VertexBuffer.NormalKind),world=m.computeWorldMatrix(true);
  for(let i=0;i<positions.length;i+=3){
   const vPos=B.Vector3.TransformCoordinates(B.Vector3.FromArray(positions,i),world);const {x,y,z}=vPos;
   assert([x,y,z,...normals.slice(i,i+3)].every(Number.isFinite),m.name+' invalid geometry');
   assert(mainStreetBuildings.some(b=>Math.abs(x-b.x)<b.halfW+.001 && Math.abs(z-b.z)<b.halfD+.001),m.name+' outside solid footprint '+[x,z]);
  }
  v+=m.getTotalVertices();f+=m.getTotalIndices()/3;
 }
 assert(v<(compact?190000:260000),'facades exceed intended complexity '+v);
 for(const m of ground.getChildMeshes())assert(m.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite),m.name+' invalid geometry');
 assert(!streetGroundBlocks(11.7,-45.3),'Casey door approach');
 assert(!streetGroundBlocks(0,-17),'Flower/Market Street approach');
 console.log('PASS',compact?'mobile':'desktop',JSON.stringify(facade.metadata),ground.getChildMeshes().length+' ground meshes; total facade vertices '+v+' triangles '+f);
 s.dispose();e.dispose();
}
