import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const B=globalThis.BABYLON=require(process.env.BABYLONJS_PATH||'babylonjs');
const compact=process.env.VK_COMPACT==='1';
if(compact)globalThis.window={matchMedia:()=>({matches:true}),addEventListener:()=>{},removeEventListener:()=>{},devicePixelRatio:1};
const {createSnowWhiteRide,createSnowWhiteRideAsync,SNOW_WHITE_DURATION,sections,trackLength,sampleSnowWhite}=await import('../models/snow-white/ride.js');
const {railSamples,laneX}=await import('../models/snow-white/layout.js');
assert.equal(SNOW_WHITE_DURATION,150);
assert.deepEqual(sections.map(s=>s.id),['boarding','cottage','queen-window','mine','vultures','mirror','dungeon','cauldron','boat','forest','apple','cliff','finale','unload']);
const engine=new B.NullEngine(),scene=new B.Scene(engine);
const initial={meshes:scene.meshes.length,lights:scene.lights.length,materials:scene.materials.length,textures:scene.textures.length,dirty:scene.blockMaterialDirtyMechanism,active:scene.blockfreeActiveMeshesAndRenderingGroups};
let completes=0,aborts=0;const t=performance.now();
const ride=createSnowWhiteRide(scene,{onComplete:p=>{assert.equal(p.progress,1);assert.equal(p.elapsed,150);completes++},onAbort:()=>aborts++});
const buildMs=performance.now()-t;
assert.equal(scene.blockMaterialDirtyMechanism,initial.dirty);assert.equal(scene.blockfreeActiveMeshesAndRenderingGroups,initial.active);
assert.equal(ride.root.isEnabled(),false);assert.equal(scene.lights.filter(l=>l.isEnabled()).length,0);
assert.ok(ride.start());assert.equal(ride.start(),false);assert.equal(ride.active,true);assert.equal(ride.root.isEnabled(),true);
const visited=new Set();let maxJump=0,maxGaze=0,maxGazeDelta=0,previous=ride.pose().position,previousGaze=ride.pose().cameraTarget.y,previousYaw=null,previousId='',revealMaxYawDelta=0,revealCount=0;
const openingMesh=scene.getMeshByName('snow-finale-open-arch');assert.ok(openingMesh,'Paris ride-through bridge is present and separate from the side set');
assert.ok(openingMesh.metadata.snowBridge);
const canopyMesh=scene.getMeshByName('snow-finale-upper-woodland-scenery');assert.ok(canopyMesh?.metadata.snowScenicCanopy);assert.ok(canopyMesh.metadata.clearance>=5.20,'painted upper plane remains above route envelope');assert.equal(openingMesh.metadata.opening,3.76);assert.ok(openingMesh.metadata.apex>2.95);
const bridgeP=openingMesh.getVerticesData(B.VertexBuffer.PositionKind);for(let i=0;i<bridgeP.length;i+=3){if(Math.abs(bridgeP[i])<=1.05)assert.ok(bridgeP[i+1]>2.73,'central ride-through clearance');}
const picks=scene.transformNodes.filter(n=>n.name==='theatrical-pickaxe');assert.ok(picks.length>=8);assert.ok(picks.every(n=>n.parent?.name==='theatrical-hand-1'),'all miners grip props in their hand joint');
assert.ok(scene.transformNodes.some(n=>n.name==='theatrical-blink-1'),'hero eyelids are head-local geometry');
for(let i=0;i<1500;i++){
 const elapsed=(i+1)*.1;
 ride.update(.1);const p=ride.pose();
 assert.ok(p.position.asArray().every(Number.isFinite));assert.ok(p.cameraPosition.asArray().every(Number.isFinite));assert.ok(p.cameraTarget.asArray().every(Number.isFinite));
 const sample=sampleSnowWhite(Math.min(elapsed,150));assert.ok(Math.abs(p.position.x-(760+sample.x))<.001);assert.ok(Math.abs(p.position.z-sample.z)<.001);
 maxJump=Math.max(maxJump,B.Vector3.Distance(previous,p.position));previous=p.position;visited.add(p.sceneId);
 if(p.sceneId==='finale')maxGaze=Math.max(maxGaze,p.cameraTarget.y);
 maxGazeDelta=Math.max(maxGazeDelta,Math.abs(p.cameraTarget.y-previousGaze));previousGaze=p.cameraTarget.y;
 const gazeYaw=Math.atan2(p.cameraTarget.x-p.cameraPosition.x,p.cameraTarget.z-p.cameraPosition.z),angleDiff=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
 if(previousYaw!==null&&previousId===p.sceneId&&['cottage','queen-window','mine'].includes(p.sceneId))revealMaxYawDelta=Math.max(revealMaxYawDelta,angleDiff(gazeYaw,previousYaw));
 if(Math.abs(elapsed-7.7)<.001||Math.abs(elapsed-17.2)<.001||Math.abs(elapsed-24.6)<.001){const hero=elapsed<10?[756,-8.95]:elapsed<20?[764.42,7.78]:[757.36,19.98],bearing=Math.atan2(hero[0]-p.cameraPosition.x,hero[1]-p.cameraPosition.z);assert.ok(angleDiff(gazeYaw,bearing)<.27,'hero figure is centered for portrait first reveal');revealCount++;}
 previousYaw=gazeYaw;previousId=p.sceneId;
 if(i%20===0)for(const n of scene.transformNodes)assert.ok([...n.rotation.asArray(),...n.scaling.asArray()].every(Number.isFinite),'finite animatronic motion: '+n.name);
}
assert.equal(completes,1);assert.equal(ride.active,false);assert.equal(ride.finished,true);assert.equal(ride.root.isEnabled(),false);assert.equal(visited.size,sections.length);assert.ok(maxJump<1,maxJump);assert.ok(maxGaze>3.0&&maxGaze<3.3,maxGaze);assert.ok(maxGazeDelta<.20,maxGazeDelta);assert.equal(revealCount,3);assert.ok(revealMaxYawDelta<.15,revealMaxYawDelta);console.log('Cottage/Queen/miner first reveals centered; max local 0.1s gaze-yaw step',revealMaxYawDelta.toFixed(3),'rad.');
assert.equal(scene.lights.filter(l=>l.isEnabled()).length,0);ride.update(9999);assert.equal(completes,1);
assert.ok(ride.start({reduceMotion:true}));ride.update(150);assert.ok(ride.elapsed<=.1+.0001);assert.ok(ride.abort());assert.equal(ride.abort(),false);assert.equal(aborts,1);assert.equal(completes,1);assert.equal(ride.root.isEnabled(),false);
let vertices=0;
for(const mesh of scene.meshes){vertices+=mesh.getTotalVertices();for(const kind of [B.VertexBuffer.PositionKind,B.VertexBuffer.NormalKind,B.VertexBuffer.UVKind]){const a=mesh.getVerticesData(kind);if(a)assert.ok(a.every(Number.isFinite),mesh.name+' '+kind);}const ix=mesh.getIndices();if(ix)assert.ok(ix.every(i=>i>=0&&i<mesh.getTotalVertices()),mesh.name+' indices');}
assert.ok(vertices<(compact?1100000:1900000),vertices);
assert.ok(scene.meshes.length<1500,scene.meshes.length);
console.log('150s route passed:',sections.length,'sections,',Math.round(trackLength),'m; max per-frame movement',maxJump.toFixed(3),'m;',compact?'compact':'desktop',scene.meshes.length,'meshes,',vertices,'vertices, construction',Math.round(buildMs),'ms');
// Art-only portal wings leave enough clearance for the actual oriented car
// rectangle at all stage boundaries, including its curved seam approaches.
const rail=railSamples(.025),hw=.87,hl=1.38,opening=1.73;let minClear=Infinity;
for(const s of sections)for(const z of [Math.min(s.from,s.to)+.14,Math.max(s.from,s.to)-.14]){
 for(const p of rail){if(Math.abs(p.z-z)>2.5||Math.abs(p.x-laneX(s.lane))>5)continue;
  const fx=Math.sin(p.yaw),fz=Math.cos(p.yaw),rx=fz,rz=-fx,cs=[[-hw,-hl],[hw,-hl],[hw,hl],[-hw,hl]].map(([x,d])=>[p.x+rx*x+fx*d-laneX(s.lane),p.z+rz*x+fz*d]);
  for(const zz of [z-.13,z,z+.13])for(let k=0;k<4;k++){
   const a=cs[k],b=cs[(k+1)%4];if(Math.min(a[1],b[1])<=zz&&Math.max(a[1],b[1])>=zz){const u=(zz-a[1])/(b[1]-a[1]||1e-8),x=Math.abs(a[0]+(b[0]-a[0])*u);minClear=Math.min(minClear,opening-x);}
  }
 }
}
assert.ok(minClear>.20,minClear);console.log('Portal seam clearance:',minClear.toFixed(3),'m minimum.');
// Check actual swept rectangular car footprint through the new bridge. At
// its local z=3.20, world z is 14.5-3.20; all four corners must stay inside
// the stone jambs, even when the original rail curves slightly.
let bridgeClear=Infinity,bridgeSamples=0;for(const p of rail){if(Math.abs(p.z-11.30)>2.4||Math.abs(p.x-39)>3)continue;const fx=Math.sin(p.yaw),fz=Math.cos(p.yaw),rx=fz,rz=-fx;
 for(const [x,d] of [[-hw,-hl],[hw,-hl],[hw,hl],[-hw,hl]]){const X=p.x+rx*x+fx*d-39,Z=p.z+rz*x+fz*d-11.30;if(Math.abs(Z)>1.4)continue;const opening=openingMesh.metadata.opening/2;assert.ok(Math.abs(X)<opening-.22);const roof=2.02+.95*Math.sqrt(1-(X/opening)**2);bridgeClear=Math.min(bridgeClear,roof-1.90);bridgeSamples++;}
}assert.ok(bridgeSamples>0);assert.ok(bridgeClear>.65,bridgeClear);console.log('Paris bridge clearance above seated car envelope:',bridgeClear.toFixed(3),'m; natural smooth raised finale gaze:',maxGaze.toFixed(2));
ride.dispose();assert.equal(ride.start(),false);assert.equal(scene.meshes.length,initial.meshes);assert.equal(scene.lights.length,initial.lights);assert.equal(scene.textures.length,initial.textures);
assert.equal(scene.materials.filter(m=>m.name.startsWith('snow-')).length,0);assert.equal(scene.blockMaterialDirtyMechanism,initial.dirty);assert.equal(scene.blockfreeActiveMeshesAndRenderingGroups,initial.active);
console.log('Exactly-once completion, abort/no early completion, restart, reduced motion, finite geometry and cleanup passed.');
// Progressive preparation: partial scenery and stage-local lights are
// not rendered, progress is monotonic, cancellation cleans only owned assets,
// and the 150s clock is not started while the ride is being built.
const aborter=new AbortController(),progress=[];
await assert.rejects(createSnowWhiteRideAsync(scene,{signal:aborter.signal,onProgress:p=>{
 progress.push(p.completed);assert.equal(scene.lights.filter(l=>l.isEnabled()).length,0);
 const root=scene.getTransformNodeByName('snow-white-ride');if(root)assert.equal(root.isEnabled(),false);
 if(p.completed===4)aborter.abort();
}}),{name:'AbortError'});
assert.deepEqual(progress,[0,1,2,3,4]);assert.equal(scene.meshes.length,initial.meshes);assert.equal(scene.lights.length,initial.lights);assert.equal(scene.textures.length,initial.textures);assert.equal(scene.materials.filter(m=>m.name.startsWith('snow-')).length,0);
if(!compact){const p=[];let asyncCompletions=0;const prepared=await createSnowWhiteRideAsync(scene,{onProgress:e=>{p.push(e.completed);assert.equal(scene.lights.filter(l=>l.isEnabled()).length,0);const r=scene.getTransformNodeByName('snow-white-ride');if(r)assert.equal(r.isEnabled(),false);},onComplete:()=>asyncCompletions++});
 assert.deepEqual(p,Array.from({length:17},(_,i)=>i));assert.equal(prepared.elapsed,0);assert.equal(prepared.active,false);assert.ok(prepared.start());for(let i=0;i<1500;i++)prepared.update(.1);assert.equal(asyncCompletions,1);prepared.dispose();assert.equal(scene.meshes.length,initial.meshes);assert.equal(scene.lights.length,initial.lights);assert.equal(scene.textures.length,initial.textures);}
console.log('Progressive preparation and cancellation cleanup passed.');
if(compact)delete globalThis.window;engine.dispose();
