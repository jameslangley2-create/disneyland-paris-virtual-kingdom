import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {sampleSmallWorld,SMALL_WORLD_CHAPTERS,SMALL_WORLD_DURATION} from '../models/small-world/ride-layout.js';
import {createSmallWorldRide} from '../models/small-world/ride.js';
import {smallWorldBoarding,smallWorldExit,smallWorldWalks} from '../models/small-world/layout.js';
const require=createRequire(import.meta.url);
const B=globalThis.BABYLON=require(process.env.BABYLONJS_PATH||process.env.VKBABYLON||'babylonjs');
const engine=new B.NullEngine({renderWidth:390,renderHeight:844}),park=new B.Scene(engine);
assert(smallWorldWalks(smallWorldBoarding.x,smallWorldBoarding.z));
assert(smallWorldWalks(smallWorldExit.x,smallWorldExit.z));
assert.equal(SMALL_WORLD_DURATION,227);
assert.equal(SMALL_WORLD_CHAPTERS.length,9);
for(let n=0;n<=SMALL_WORLD_DURATION*10;n++){
 const p=sampleSmallWorld(n/10);assert(Math.abs(p.x)<.90&&p.z>=-15.5&&p.z<=15.5&&p.fade>=0&&p.fade<=1);
 assert(Math.abs(p.x)+.88*1.13*Math.abs(Math.cos(p.yaw))+.88*2.7*Math.abs(Math.sin(p.yaw))<2.90);
 assert(Number.isFinite(p.yaw)&&Number.isFinite(p.look)&&Number.isFinite(p.bob));
 const reduced=sampleSmallWorld(n/10,{reducedMotion:true});assert.equal(reduced.bob,0);
}
for(const compact of [true,false,true]){
 const ride=createSmallWorldRide(engine,{compact,B});assert.equal(engine.scenes.length,2);
 ride.render();let prior=ride.pose().index,visited=new Set([prior]),peakVertices=0,peakMeshes=0;
 ride.lookBy(.8);let p=ride.update(.1);assert(p.look>0);ride.lookAt(0);
 const audit=()=>{
  const m=ride.chapterMetrics;
  assert.equal(ride.scene.transformNodes.filter(n=>n.name.startsWith('sw-chapter-')).length,1);
  peakVertices=Math.max(peakVertices,m.vertices);peakMeshes=Math.max(peakMeshes,m.meshCount);
  assert(m.vertices<(compact?130000:280000),m.vertices);assert(m.dolls>=12&&m.totalFigures>=24);assert.equal(m.heroTableaux.length,6);assert(new Set(m.heroTableaux).size>=(p.chapter.id==="finale"?2:3));assert(m.meshCount<(compact?115:155));
  for(const mesh of ride.scene.meshes){
   const xyz=mesh.getVerticesData(B.VertexBuffer.PositionKind),norm=mesh.getVerticesData(B.VertexBuffer.NormalKind),cs=mesh.getVerticesData(B.VertexBuffer.ColorKind),ix=mesh.getIndices();
   assert(xyz.every(Number.isFinite)&&norm.every(Number.isFinite)&&cs.every(Number.isFinite));
   assert(ix.every(n=>n>=0&&n<xyz.length/3));assert(!mesh.isPickable);
  }
 };
 audit();
 while(!p.finished){p=ride.update(.12);if(p.index!==prior){ride.render();visited.add(p.index);prior=p.index;audit();}}
 assert.equal(visited.size,9);assert.equal(p.progress,1);assert.equal(p.elapsed,SMALL_WORLD_DURATION);
 ride.dispose();ride.dispose();assert.equal(engine.scenes.length,1);assert(!park.isDisposed);
 console.log('PASS '+(compact?'compact':'desktop')+' 227 second boat trip, 9 chapters, peak '+peakVertices+' vertices / '+peakMeshes+' meshes, complete disposal/replay');
}
park.dispose();engine.dispose();
