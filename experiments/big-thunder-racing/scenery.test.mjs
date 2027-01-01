import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {resolve} from 'node:path';
const require=createRequire(import.meta.url),B=globalThis.BABYLON=require(process.env.BABYLON_JS?resolve(process.env.BABYLON_JS):'babylonjs');
const {buildThunderScenery,islandY,pathProbes}=await import('./scenery.mjs');
const {trackAt,TRACK_LENGTH}=await import('./track.mjs');
const engine=new B.NullEngine();for(const compact of [true,false]){
 const scene=new B.Scene(engine),world=buildThunderScenery(scene,{compact}),m=world.root.getChildMeshes();
 assert(world.counts.rockStacks>100);assert.equal(world.counts.tunnels,2);assert(m.length<40);assert(world.counts.triangles<(compact?115000:175000));
 for(const mesh of m){const p=mesh.getVerticesData(B.VertexBuffer.PositionKind);assert(p?.length&&Array.from(p).every(Number.isFinite));const i=mesh.getIndices();assert(Array.from(i).every(k=>k>=0&&k<mesh.getTotalVertices()));}
 const track=m.find(q=>q.name.includes('racing surface')),terrain=m.find(q=>q.name.includes('continuous terrain'));assert(track.getVerticesData(B.VertexBuffer.NormalKind)[1]>.8);assert(terrain.getVerticesData(B.VertexBuffer.NormalKind)[1]>.8);
 for(let s=0;s<TRACK_LENGTH;s+=3)for(const lane of [-4,-2,0,2,4]){const p=trackAt(s,lane);assert(islandY(p.x,p.z)<=p.y+.15,'terrain covers track '+s+' lane '+lane);}
 const stone=m.find(q=>q.name.includes('sandstone mesas'));const pts=stone.getVerticesData(B.VertexBuffer.PositionKind);let minRockClearance=Infinity;for(let n=0;n<pts.length;n+=3){const x=pts[n],y=pts[n+1],z=pts[n+2];for(const t of pathProbes){if(y<t.y-.6||y>t.y+7.7)continue;const d2=(x-t.x)**2+(z-t.z)**2;if(d2<minRockClearance*minRockClearance)minRockClearance=Math.sqrt(d2);}}assert(minRockClearance>4.4,'new stone intrudes on racing lane: '+minRockClearance);
 console.log('PASS geometry, correct face normals and course ground clearance',compact?'mobile':'desktop',world.counts);scene.dispose();
}
engine.dispose();
