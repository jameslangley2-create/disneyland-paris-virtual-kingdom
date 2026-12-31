import assert from 'node:assert/strict';
import {createRequire} from 'node:module';import {resolve} from 'node:path';
import {dragonWestPath,dragonWestEntry,dragonWestReturn,nearDragonWestEntry,onDragonWestPath} from '../models/castle/ground-layout.js';
import {castleApproachBlocks} from '../models/castle/plaza-layout.js';
import {castleTourAction} from '../models/castle/tour-navigation.js';
import {buildParisCastle} from '../models/castle/castle.js';
import {buildCastleGroundFloor} from '../models/castle/ground-floor.js';
import {buildCastlePlaza} from '../models/castle/plaza.js';
const req=createRequire(import.meta.url),B=globalThis.BABYLON=req(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):'babylonjs');
const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),measureText:()=>({width:10})},{get(o,k){return o[k]??(()=>{})},set(o,k,v){o[k]=v;return true;}});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
const V=B.Vector3;function ray(meshes,a,b){const A=V.FromArray(a),d=V.FromArray(b).subtract(A),r=new B.Ray(A,d.normalizeToNew(),d.length());return meshes.map(m=>r.intersectsMesh(m,false)).filter(h=>h.hit&&h.distance<d.length()).sort((a,b)=>a.distance-b.distance)[0];}
for(const compact of [true,false]){
 globalThis.window={matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){}};
 const engine=new B.NullEngine();engine.createCanvas=(w,h)=>new OffscreenCanvas(w,h);const s=new B.Scene(engine),castle=buildParisCastle(s,null,{tourReady:true,walkThrough:true,boutiqueReady:true}),ground=buildCastleGroundFloor(s,null),plaza=buildCastlePlaza(s,null),r=s.getTransformNodeByName('dragon-west-carved-grotto');
 assert(r?.metadata.carvedGrotto&&r.metadata.mouthDepth===2.91);const meshes=r.getChildMeshes(),full=castle.getChildMeshes().concat(plaza.getChildMeshes(),meshes);for(const m of full)m.computeWorldMatrix(true);
 let verts=0,tris=0;for(const m of meshes){assert(!m.isPickable);assert(m.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite));assert(m.getVerticesData(B.VertexBuffer.NormalKind).every(Number.isFinite));assert(m.getIndices().every(i=>i>=0&&i<m.getTotalVertices()));verts+=m.getTotalVertices();tris+=m.getTotalIndices()/3;}
 // Every sample in the existing playable corridor stays free at avatar
 // heights, and the actual visible entrance extends >1 metre into the cliff.
 for(const x of [13.3,13.65,14,14.35,14.7])for(const y of [.7,1.3,2.0]){
   assert(!ray(full,[x,y,-65.9],[x,y,-70.07]),'clear path '+[x,y]);const hit=ray(full,[x,y,-69.5],[x,y,-75]);assert(hit&&hit.pickedPoint.z<-71.1,'deep hole closure '+[x,y,hit?.pickedPoint.z]);
 }
 // The visible cave floor touches the approach and spans its tapered
 // throat. No old moat boulder crosses the floor or obscures the mouth.
 for(const z of [-70.25,-70.65,-71.15,-71.75,-72.30])for(const x of [13.35,14,14.65]){
  const hit=ray(full,[x,.48,z],[x,-.1,z]);assert(hit&&hit.pickedMesh.name.includes('floor')&&hit.pickedPoint.y>.12&&hit.pickedPoint.y<.20,'flush cave threshold '+[x,z,hit?.pickedPoint.y,hit?.pickedMesh.name]);
 }
 // The broad rock shoulders around the hole, rather than backdrop scenery,
 // terminate multiple lateral eye-height gaze rays from the old route.
 for(const x of [11.2,11.8,16.2,16.8])for(const y of [.8,1.75,2.6]){const hit=ray(meshes,[x,y,-68.6],[x,y,-76.0]);assert(hit,'solid shoulder '+[x,y]);}
 assert(r.getChildMeshes().some(m=>m.name==='dragon-west-cave-label'));assert(r.getChildMeshes().some(m=>m.name==='dragon-west-wayfinding'));
 for(const p of [dragonWestEntry,dragonWestReturn])assert(onDragonWestPath(p.x,p.z)&&!castleApproachBlocks(p.x,p.z,.34,true));
 assert(nearDragonWestEntry(dragonWestEntry.x,dragonWestEntry.z));assert.equal(castleTourAction({active:null,available:true,gateOpened:true,position:dragonWestEntry}), 'cavern');
 for(let z=-65;z>=-69.7;z-=.2)assert(!castleApproachBlocks(dragonWestPath.x,z,.34,true),'preserved west route');
 assert(verts<(compact?11000:15000),'new grotto geometry bounded '+verts);assert(s.lights.length===0,'no additional real lights');
 console.log('PASS',compact?'mobile':'desktop',verts,'grotto vertices',tris,'triangles, avatar path/head height clear, 2.91m tunnel visually closed, shoulder rays solid, exact trigger/return unchanged');
 s.dispose();engine.dispose();
}
