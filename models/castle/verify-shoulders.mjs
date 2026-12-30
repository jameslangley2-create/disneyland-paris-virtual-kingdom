import assert from 'node:assert/strict';
import {createRequire} from 'node:module';import {resolve} from 'node:path';
import {onDragonWestPath,dragonWestEntry,dragonWestReturn,castleHall} from './ground-layout.js';
import {fantasylandBlocks,fantasylandBounds} from '../fantasyland/layout.js';
import {piratesReturn,piratesPortalBlocks} from '../pirates-treasure/layout.js';
import {dockReturn,dockBlocks} from '../jungle-cruise/dock-layout.js';
const require=createRequire(import.meta.url),B=globalThis.BABYLON=require(resolve(process.env.BABYLON_LOCAL_JS));
const context=()=>new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),measureText:()=>({width:10})},{get(o,k){return o[k]??(()=>{})},set(o,k,v){o[k]=v;return true;}});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;this.ctx=context()}getContext(){return this.ctx}};
const engine=new B.NullEngine();engine.createCanvas=(w,h)=>new OffscreenCanvas(w,h);
const {buildParisCastle}=await import('./castle.js');
const {buildFantasylandForecourt}=await import('../fantasyland/forecourt.js');
const V=B.Vector3;
function trace(meshes,a,b){
 const A=V.FromArray(a),D=V.FromArray(b).subtract(A),length=D.length(),ray=new B.Ray(A,D.normalize(),length);
 return meshes.map(m=>ray.intersectsMesh(m,false)).filter(h=>h.hit&&h.distance<=length).sort((a,b)=>a.distance-b.distance)[0];
}
for(const mobile of [false,true]){
 globalThis.window={matchMedia:()=>({matches:mobile}),addEventListener(){},removeEventListener(){}};
 const s=new B.Scene(engine),r=buildParisCastle(s,null,{tourReady:true,walkThrough:true,boutiqueReady:true});
 assert(r.metadata.closedShoulders&&r.metadata.rearGallery&&r.metadata.walkThrough);
 const meshes=r.getChildMeshes();for(const m of meshes){m.computeWorldMatrix(true);const p=m.getVerticesData(B.VertexBuffer.PositionKind),n=m.getVerticesData(B.VertexBuffer.NormalKind),idx=m.getIndices();assert(p.every(Number.isFinite)&&n.every(Number.isFinite));assert(idx.every(i=>i>=0&&i<m.getTotalVertices()));}
 const b=r.metadata.bounds;assert(b.minZ>=-91.21&&b.maxZ<=-69.49&&b.minX>=-16&&b.maxX<=16&&b.maxY<43.31,'inside original castle envelope');
 // Ground-level center tunnel remains completely visible in both
 // directions from front to rear; both sides and jump/head clearance.
 for(const x of [-1.7,-.8,0,.8,1.7])for(const y of [.65,1.8,2.8,3.2])assert(!trace(meshes,[x,y,-95],[x,y,-65]),'central through arch');
 // Approaching the existing dragon path stays valid and no new masonry
 // reaches its front-side entry; castle sidewall starts well behind it.
 for(const p of [dragonWestEntry,dragonWestReturn])assert(onDragonWestPath(p.x,p.z)&&!fantasylandBlocks(p.x,p.z));
 // Screenshot direction: from each rear-oblique side toward the stone
 // base below the low pink towers. All samples strike genuine masonry
 // before reaching the former interior open air/unsupported structure.
 const solid=meshes.filter(m=>/paris-castle-(stone|trim)-batch/.test(m.name));
 for(const side of [-1,1]){
  for(const y of [4.3,5.5,6.8,7.65,8.2]){
   const a=[side*16,y,-97],target=[side*8.65,y,-84.4];
   assert(trace(solid,a,target),'closed shoulder sightline '+[side,y]);
  }
  for(const y of [1.3,2.6,4.0,5.0])assert(trace(solid,[side*12,y,-96],[side*12,y,-83]),'closed rear curtain '+[side,y]);
 }
 const glass=meshes.find(m=>m.name==='paris-castle-glass-batch');
 assert(trace([glass],[.875,9.12,-102],[.875,9.12,-78]),'preserved rear gallery');
 assert(r.metadata.triangles<(mobile?132000:180000),'geometry budget '+r.metadata.triangles);
 const court=buildFantasylandForecourt(s,null,()=>true);assert(court.metadata.castleRearCurtain);
 const walls=court.getChildMeshes().filter(m=>/fantasyland-(castleAshlar|castleCoping)-batch/.test(m.name));walls.forEach(m=>m.computeWorldMatrix(true));
 for(const x of [-30,-25,-20,-16,16,20,25,30,38]){
  const hit=trace(walls,[x,1.7,-93],[x,1.7,-89.4]);assert(hit&&hit.pickedPoint.z>=fantasylandBounds.maxZ-.015&&hit.pickedPoint.z<=fantasylandBounds.maxZ+1,'curtain wholly off playable edge '+x);
 }
 assert(!trace(walls,[0,1.7,-93],[0,1.7,-89.4]),'courtyard arch passage remains open');
 for(const p of [piratesReturn,dockReturn])assert(!fantasylandBlocks(p.x,p.z)&&!piratesPortalBlocks(p.x,p.z)&&!dockBlocks(p.x,p.z),'temporary portal return clear');
 console.log('PASS',mobile?'mobile':'desktop',r.metadata.triangles,'triangles; shared castle envelope; both shoulder/courtyard wall ray closures; all tunnel rays clear; Dragon and temporary portal returns preserved');
 s.dispose();
}
delete globalThis.window;engine.dispose();
