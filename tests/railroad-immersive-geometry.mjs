import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildRailwayDetail} from '../models/admission/railway-detail.js';
import {buildFantasylandRailroadStation} from '../models/railroad/stations.js';
import {platformStation,railroadFloorY,railroadPlatformLevel} from '../models/railroad/station-layout.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};globalThis.window={matchMedia:()=>({matches:true}),addEventListener(){},removeEventListener(){}};
const e=new B.NullEngine(),scene=new B.Scene(e),parent=new B.TransformNode('rear',scene);
for(const compact of [true,false])for(const id of ['main-street','fantasyland']){
 const spec=platformStation(id),root=id==='main-street'?buildRailwayDetail(scene,null,{compact,boarding:true,deferDetails:false}):buildFantasylandRailroadStation(scene,parent,{compact,deferDetails:false});
 const train=root.getDescendants().find(x=>x.metadata?.originalRailroadTrain),conductor=root.getDescendants().find(x=>x.metadata?.railroadConductor);assert(train&&conductor);
 assert(train.metadata.parked&&train.metadata.coaches===1&&train.metadata.wheelAxles===8);
 assert.deepEqual(train.position.asArray(),[spec.train.x,spec.train.y,spec.train.z]);assert.equal(train.rotation.y,Math.PI/2);
 assert.deepEqual(conductor.position.asArray(),[spec.conductor.x,spec.floor,spec.conductor.z]);
 // Same actual coach boarding geometry transforms to the platform on
 // both stations. The cast member stands beside the opening, not in it.
 train.computeWorldMatrix(true);const seat=train.metadata.seat,p=B.Vector3.TransformCoordinates(new B.Vector3(seat.boardingX,seat.boardingY,seat.boardingZ),train.getWorldMatrix());
 assert(railroadPlatformLevel(spec,p.x,p.z));assert(Math.abs(p.y-spec.floor)<.09);assert(Math.hypot(p.x-spec.conductor.x,p.z-spec.conductor.z)>.82);
 assert(conductor.getChildMeshes().some(m=>m.isPickable&&m.actionManager));
 const deck=root.getChildMeshes().filter(m=>!/conductor|railroad-train/.test(m.name));deck.forEach(m=>m.computeWorldMatrix(true));
 const hits=[];
 for(const flight of spec.stairs)for(let i=0;i<flight.steps;i++){
  const t=(i+.50)/flight.steps,x=flight.axis==='x'?flight.from+t*(flight.to-flight.from):(flight.maxX+flight.minX)/2,z=flight.axis==='z'?flight.from+t*(flight.to-flight.from):(flight.maxZ+flight.minZ)/2;
  const ray=new B.Ray(new B.Vector3(x,spec.floor+3,z),new B.Vector3(0,-1,0),spec.floor+4);
  const hit=scene.pickWithRay(ray,m=>deck.includes(m));
  assert(hit?.hit&&Math.abs(hit.pickedPoint.y-railroadFloorY(x,z))<.018,id+' visible stair '+i+' mismatch: '+hit?.pickedPoint?.asArray());
  hits.push(hit.pickedPoint.y);
 }
 if(spec.landing)for(const point of [spec.landingWest,spec.landingEast]){
  const hit=scene.pickWithRay(new B.Ray(new B.Vector3(point.x,point.y+2,point.z),new B.Vector3(0,-1,0),3),m=>deck.includes(m));
  assert(hit?.hit&&Math.abs(hit.pickedPoint.y-point.y)<.02,'real turning landing');
 }
 for(const point of [spec.board,spec.arrival]){
  const ray=new B.Ray(new B.Vector3(point.x,point.y+2,point.z),new B.Vector3(0,-1,0),3),hit=scene.pickWithRay(ray,m=>deck.includes(m));assert(hit.hit&&Math.abs(hit.pickedPoint.y-spec.floor)<.03);
 }
 for(const m of root.getChildMeshes()){const v=m.getVerticesData(B.VertexBuffer.PositionKind),i=m.getIndices();assert(v?.every(Number.isFinite)&&i?.every(x=>x>=0&&x<m.getTotalVertices()));}
 const verts=root.metadata.vertices;assert(verts<(compact?45000:115000),id+' station exceeds explicit model budget '+verts);
 console.log('PASS actual model',id,compact?'compact':'desktop','ray-matched treads',hits.length,'coach door on platform',p.asArray(),'conductor',conductor.position.asArray(),'vertices',verts);root.dispose(false,true);
}
scene.dispose();e.dispose();
