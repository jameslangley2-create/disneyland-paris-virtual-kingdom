import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildFantasylandRailroadStation} from '../models/railroad/stations.js';
import {buildRailwayDetail} from '../models/admission/railway-detail.js';
import {platformStation} from '../models/railroad/station-layout.js';
import {loadShopRoom,unloadShopRoom} from '../models/shops/room-runtime.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};globalThis.window={matchMedia:()=>({matches:true}),addEventListener(){},removeEventListener(){}};
const e=new B.NullEngine(),scene=new B.Scene(e),shared=new B.TransformNode('rear',scene),keep=B.MeshBuilder.CreateBox('shared-persistent',{size:1},scene);keep.parent=shared;
const metrics=()=>({meshes:scene.meshes.length,materials:scene.materials.length,textures:scene.textures.length,geometries:scene.geometries.length,transformNodes:scene.transformNodes.length,vertices:scene.meshes.reduce((n,m)=>n+m.getTotalVertices(),0),textureBytes:Math.round(scene.textures.reduce((n,t)=>{const s=t.getSize();return n+s.width*s.height*4*(t._texture?.generateMipMaps?4/3:1)},0))});
const before=metrics();
for(const id of ['main-street','fantasyland']){
 const spec=platformStation(id),room={root:null,build:()=>id==='main-street'?buildRailwayDetail(scene,null,{compact:true,boarding:true}):buildFantasylandRailroadStation(scene,shared,{compact:true})};
 const root=loadShopRoom(scene,room),detail=root.stationDetailController;
 assert(detail.mode==='far'&&!detail.ready);
 assert(root.getDescendants().some(n=>n.metadata?.originalRailroadTrain&&n.metadata.far));
 assert(!root.getDescendants().some(n=>n.metadata?.railroadConductor));
 const far=metrics();assert(detail.vertices>0&&detail.vertices<14000);assert(far.vertices-before.vertices<24000);
 for(let i=0;i<2;i++){
  detail.update(spec.groundEntry);assert(detail.ready&&detail.mode==='near');
  assert(root.getDescendants().some(n=>n.metadata?.railroadConductor&&n.isEnabled()));
  assert(root.getDescendants().some(n=>n.metadata?.originalRailroadTrain&&!n.metadata.far));
  assert(!root.getDescendants().some(n=>n.metadata?.originalRailroadTrain&&n.metadata.far));
  const near=metrics();assert(near.vertices>far.vertices&&near.textureBytes>far.textureBytes);
  detail.update({x:1000,z:1000});assert(detail.mode==='far'&&!detail.ready);assert.deepEqual(metrics(),far);
  console.log('PASS',id,'distance-owned cycle',i+1,{farVertices:far.vertices-before.vertices,nearVertices:near.vertices-before.vertices,farTextureBytes:far.textureBytes-before.textureBytes,nearTextureBytes:near.textureBytes-before.textureBytes});
 }
 assert(detail.ensureNear());unloadShopRoom(scene,room);assert.deepEqual(metrics(),before);assert(!keep.isDisposed());
}
scene.dispose();e.dispose();console.log('PASS actual parked train LOD allocation/disposal, conductor gate, two cycles and zone teardown while full detail active');
