import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {galleryJunglePortal,galleryTreasurePortal,nearGalleryJungle,nearGalleryTreasure,galleryJungleReturn} from '../models/castle/gallery-portals.js';
import {buildRefinedJunglePortal} from '../models/jungle-cruise/portal-refined.js';
const req=createRequire(import.meta.url),B=req(process.env.VK_BABYLON||'babylonjs');globalThis.BABYLON=B;
for(const lowMemory of [true,false]){
 const e=new B.NullEngine(),s=new B.Scene(e);let activated=0;
 const root=buildRefinedJunglePortal(s,()=>activated++,{lowMemory});
 assert.deepEqual(root.position.asArray(),[galleryJunglePortal.x,0,galleryJunglePortal.z]);assert.equal(root.rotation.y,galleryJunglePortal.yaw);
 const meshes=root.getChildMeshes();let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity],triangles=0;
 for(const m of meshes){
  m.computeWorldMatrix(true);const b=m.getBoundingInfo().boundingBox,v=m.getVerticesData(B.VertexBuffer.PositionKind),ix=m.getIndices();
  assert(v.every(Number.isFinite));assert(ix.every(n=>n>=0&&n<v.length/3));const a=b.minimumWorld.subtract(root.position).asArray(),z=b.maximumWorld.subtract(root.position).asArray();
  min=min.map((x,i)=>Math.min(x,a[i]));max=max.map((x,i)=>Math.max(x,z[i]));triangles+=m.getTotalIndices()/3;
 }
 assert(min[0]>=-galleryJunglePortal.halfW-.01&&max[0]<=galleryJunglePortal.halfW+.01);
 assert(min[2]>=-galleryJunglePortal.halfD-.01&&max[2]<=galleryJunglePortal.halfD+.01);assert(max[1]<4.5&&min[1]>=-.01);
 assert(meshes.length<=20&&triangles<7500);
 const picks=meshes.filter(m=>m.isPickable);assert.equal(picks.length,3);
 const doorway=picks.find(m=>m.name==='jungle-portal-doorway-pick-surface');assert(doorway);doorway.actionManager.processTrigger(B.ActionManager.OnPickTrigger);assert.equal(activated,1);
 assert(nearGalleryJungle(galleryJungleReturn.x,galleryJungleReturn.z));assert(!nearGalleryTreasure(galleryJungleReturn.x,galleryJungleReturn.z));
 assert(Math.abs(galleryJunglePortal.x-galleryTreasurePortal.x)>16);
 console.log(JSON.stringify({lowMemory,meshes:meshes.length,triangles,min,max,pickSurfaces:picks.length}));
 s.dispose();e.dispose();
}
console.log('PASS both memory modes, exact existing collision envelope, portal orientation, action and neighbouring portal separation');
