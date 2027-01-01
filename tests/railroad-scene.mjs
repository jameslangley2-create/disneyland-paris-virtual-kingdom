// Deterministic Babylon geometry/pose/resource regression; actual canvas
// renders are separate tests. No production account, no audio/media network.
import assert from 'node:assert/strict';import {createRequire} from 'node:module';import fs from 'node:fs';import {fileURLToPath} from 'node:url';
import {buildFantasylandRailroadStation} from '../models/railroad/stations.js';
import {createRailroadRide,railroadRideDistance} from '../models/railroad/ride-scene.js';
import {railroadRoute,railroadStation,railroadPavilionBlocks} from '../models/railroad/routes.js';
import {railroadTravelFrame} from '../models/railroad/journey.js';
import {createFantasylandStreaming} from '../models/fantasyland/zone-runtime.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const originalFetch=globalThis.fetch;globalThis.fetch=async u=>{const url=new URL(u);if(url.protocol==='file:')return new Response(fs.readFileSync(fileURLToPath(url)));return originalFetch(u);};
const {createExplorer}=await import('../avatar.js?v=vintage1');const studio=await import('../models/guest/stylised.js');
const g={addColorStop(){}};const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>g:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
const engine=new B.NullEngine();engine.getCaps().maxTextureSize=4096;
const baseline=new B.Scene(engine),shared=new B.TransformNode('shared-park-root',baseline),common=new B.StandardMaterial('shared-park-material',baseline),keep=B.MeshBuilder.CreateBox('shared-park-mesh',{size:1},baseline);keep.material=common;keep.parent=shared;
const count=()=>({scenes:engine.scenes.length,meshes:baseline.meshes.length,materials:baseline.materials.length,textures:baseline.textures.length});
const before=count();
for(const compact of [true,false]){
 globalThis.window={matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){}};
 const station=buildFantasylandRailroadStation(baseline,shared,{compact});const spec=railroadStation('fantasyland');assert.equal(station.parent,shared);assert(station.metadata.operational&&!station.metadata.gradeLevel&&station.metadata.physicalStairs);
 assert(station.metadata.vertices<(compact?65000:110000));assert(!railroadPavilionBlocks(spec.board.x,spec.board.z));
 for(const mesh of station.getChildMeshes()){assert(mesh.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite));mesh.computeWorldMatrix(true);const b=mesh.getBoundingInfo().boundingBox;assert(b.minimumWorld.x>=-77.1&&b.maximumWorld.x<=-53.8&&b.minimumWorld.z>=-104&&b.maximumWorld.z<=-89.6,mesh.name+JSON.stringify({min:b.minimumWorld.asArray(),max:b.maximumWorld.asArray()}));}
 // In the real game, staged shop/land ownership disposes materials/textures;
 // this fixture uses explicit resource counts to prove the root is owned.
 station.dispose(false,true);assert(keep.isEnabled()&&!keep.isDisposed());assert.equal(count().meshes,before.meshes);
 for(const route of [railroadRoute('main-street','fantasyland'),railroadRoute('fantasyland','main-street')]){
  const look={...studio.defaults,starter:'park',name:'Synthetic railway guest',gender:'female',face:'oval',hairStyle:'classic',hair:'#503a32',skin:'#f1c7a5',eyes:'hazel',outfitStyle:'varsity',outfit:'#21395c',bottoms:'jeans',trousers:'#486987',shoes:'trainers',hat:'none',glasses:'none',beard:'none'};
  const ride=createRailroadRide(engine,{route,compact,makeAvatar:(s,a)=>createExplorer(s,a,look,compact,studio,{lanyard:false})});
  assert(ride.parts.canSit&&ride.train.root.metadata.originalRailroadTrain);assert.equal(ride.train.wheels.length,8);assert.equal(ride.scene.metadata.railroadRide,true);
  const m=ride.metrics;console.log('counts',JSON.stringify(m));assert(m.vertices<(compact?235000:320000),'scene incl current avatar budget '+m.vertices);assert(m.sceneryVertices+m.train.vertices<(compact?95000:135000),'rail-only geometry budget');assert(m.sceneMeshes<550,'mesh budget '+m.sceneMeshes);
  const marks=[0,.45,1.10,3.4,6.65,8.6];let wheel0=null;
  for(const t of marks){const f=railroadTravelFrame(route,t);ride.update(f);assert(Number.isFinite(ride.camera.position.x)&&Number.isFinite(ride.camera.position.z));assert(Math.abs(ride.actor.position.z-ride.train.seat.z)<.12);assert.equal(ride.seatPose,t>=1.10);if(t===0)wheel0=ride.train.wheels[0].node.rotation.x;if(t===3.4)assert.notEqual(ride.train.wheels[0].node.rotation.x,wheel0);assert.equal(ride.train.root.position.z,-10+railroadRideDistance(f));}
  assert(ride.insideTunnel,'camera enters actual tunnel before loading');assert(ride.actor.parent===ride.train.root&&ride.actor.isEnabled());assert(ride.train.root.position.z>70);assert(Math.abs(ride.actor.position.x-ride.train.seat.x)<.00001);
  ride.dispose();ride.dispose();assert(ride.disposed&&ride.scene.isDisposed);assert.equal(engine.scenes.length,before.scenes);assert(!keep.isDisposed());
  console.log(compact?'compact':'desktop',route.id,JSON.stringify({vertices:m.vertices,triangles:m.triangles,meshes:m.sceneMeshes,materials:m.materials,textures:m.textures,train:m.train.vertices}));
 }
}
// Exact explicit zone API and staged station ownership, including failure
// during a later stage. No resources of an unrelated park mesh may change.
const enabled=()=>keep.isEnabled(),ownedCounts=()=>Object.fromEntries(['meshes','materials','geometries','textures','transformNodes','lights'].map(k=>[k,baseline[k].length]));
const original=ownedCounts(),events=[],room={root:null,buildStages:()=>[
 {label:'rear root',build:()=>new B.TransformNode('rear-root',baseline)},
 {label:'rail station',build:r=>buildFantasylandRailroadStation(baseline,r,{compact:true})}
]};
let fail=false;const stream=createFantasylandStreaming(baseline,room,{resume:()=>keep.setEnabled(true),suspend:()=>keep.setEnabled(false),hiddenCount:1},{
 before:(rear,ctx)=>events.push(['before',rear,ctx.via]),after:(rear,loaded,ctx)=>events.push(['after',rear,loaded,ctx.via]),
 validate:()=>{if(fail)throw Error('simulated real context failure')},failed:(err,rear,ctx)=>events.push(['failed',rear,ctx.via]),paint:()=>Promise.resolve()
});
const zoneContext={via:'railroad',paint:()=>Promise.resolve()};
assert.equal(await stream.transitionTo(true,zoneContext),true);assert(stream.loaded&&!enabled());assert(ownedCounts().meshes>original.meshes);
assert.equal(await stream.transitionTo(false,zoneContext),true);assert(!stream.loaded&&enabled());assert.deepEqual(ownedCounts(),original);
fail=true;assert.equal(await stream.transitionTo(true,zoneContext),false);assert(!stream.loaded&&enabled());assert.deepEqual(ownedCounts(),original);
assert(events.some(e=>e[0]==='failed'&&e[2]==='railroad'));
console.log('PASS explicit Railroad destination context uses exact streamed station ownership with successful return and context-loss rollback');
baseline.dispose();engine.dispose();
console.log('PASS original station inside existing land, both rail routes and real articulating seated avatar, turning/lifecycle track, tunnel, bounded geometry and exact scene disposal.');
