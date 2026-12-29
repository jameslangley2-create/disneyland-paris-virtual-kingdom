import {createRequire} from 'node:module';import assert from 'node:assert/strict';const require=createRequire(import.meta.url);const B=globalThis.BABYLON=require("babylonjs");
const {createSnowWhiteRide,SNOW_WHITE_DURATION,sections,trackLength,sampleSnowWhite}=await import('../models/snow-white/ride.js');
const engine=new B.NullEngine(),scene=new B.Scene(engine);let completes=0,aborts=0;
const ride=createSnowWhiteRide(scene,{onComplete:p=>{assert.equal(p.progress,1);completes++},onAbort:()=>aborts++});
assert.equal(ride.root.isEnabled(),false);assert.ok(ride.start());assert.equal(ride.active,true);assert.equal(ride.root.isEnabled(),true);const visited=new Set();let maxJump=0,previous=ride.pose().position;for(let i=0;i<1500;i++){
 ride.update(.1);let p=ride.pose();assert.ok(p.position.asArray().every(Number.isFinite));assert.ok(p.cameraPosition.asArray().every(Number.isFinite));maxJump=Math.max(maxJump,B.Vector3.Distance(previous,p.position));previous=p.position;visited.add(p.sceneId);
}
assert.equal(completes,1);assert.equal(ride.active,false);assert.equal(ride.finished,true);assert.equal(ride.root.isEnabled(),false);assert.equal(visited.size,sections.length);assert.ok(maxJump<1, maxJump);
ride.update(9999);assert.equal(completes,1);ride.start({reduceMotion:true});ride.update(150);assert.ok(ride.elapsed<=.1);assert.ok(ride.abort());assert.equal(aborts,1);assert.equal(completes,1);assert.equal(ride.root.isEnabled(),false);
let vertices=0;for(const mesh of scene.meshes){vertices+=mesh.getTotalVertices();assert.ok(mesh.getVerticesData(B.VertexBuffer.PositionKind)?.every(Number.isFinite),mesh.name);}
console.log("150s route passed:",sections.length,"sections,",Math.round(trackLength),"m; max per-frame movement",maxJump.toFixed(3),"m",scene.meshes.length,"meshes",vertices,"vertices");
ride.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.lights.length,0);console.log("Abort/no early completion, restart, reduced motion, disabled after completion, dispose passed.");engine.dispose();
