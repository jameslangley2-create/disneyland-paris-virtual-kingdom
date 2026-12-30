import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {OPEN_SHOP_IDS,SHOP_FLOOR_FACTOR,streetFacadeY,scaleStreetFacadeVertices,buildOpenShopfront} from '../models/shopfront/display.js';
const require=createRequire(import.meta.url);globalThis.BABYLON=require(process.env.VKBABYLON||'babylonjs');const B=BABYLON;
const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:100}):t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
assert.equal(SHOP_FLOOR_FACTOR,1.50);assert(streetFacadeY(2.59)>3.7);assert(streetFacadeY(3.55)>5.1);
assert(Math.abs((streetFacadeY(7)-streetFacadeY(5))-2)<1e-8);assert.equal(streetFacadeY(.1),.1);
const p=[1,1,5,1,8,5],n=[0,1,0,0,1,0];scaleStreetFacadeVertices(p,n);assert.equal(p[0],1);assert.equal(p[2],5);assert(p[1]>1);assert(n.every(Number.isFinite));
for(const compact of [true,false]){
 globalThis.window={matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){}};const e=new B.NullEngine(),s=new B.Scene(e),parent=new B.TransformNode('test-shop',s);
 for(const id of [...OPEN_SHOP_IDS,'floras']){
  const closed=id==='floras',r=buildOpenShopfront(s,parent,{id,x:0,z:0,yaw:0,width:7.3,doorW:1.95,doorDepth:closed?.72:1.82,windowOnly:closed});
  assert.equal(r.metadata.realWindowDisplays,2);assert.equal(r.metadata.openDoor,!closed);assert(r.metadata.products.length===6);
  const ms=r.getChildMeshes();assert(ms.some(m=>m.name.endsWith('product-batch')));assert(ms.some(m=>m.name.endsWith('glass-batch')));assert.equal(ms.some(m=>m.name==='shopfront-open-'+id),!closed);
  assert(r.metadata.vertices>1000&&r.metadata.vertices<40000);
  for(const m of ms){const pos=m.getVerticesData(B.VertexBuffer.PositionKind),normals=m.getVerticesData(B.VertexBuffer.NormalKind);assert(pos.every(Number.isFinite)&&normals.every(Number.isFinite));const world=m.computeWorldMatrix(true);for(let i=0;i<pos.length;i+=3){const P=B.Vector3.TransformCoordinates(B.Vector3.FromArray(pos,i),world);assert(Math.abs(P.x)<3.7&&P.z<.55&&P.z>-2.1,id+' extends outside frontage');}}
 }
 console.log('PASS',compact?'mobile':'desktop','seven distinct 3D shopfronts, six open plaques, closed Flora, height and footprint');s.dispose();e.dispose();
}
