import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {resolve} from "node:path";
import {meetLocations,buildMeetGreets,grantMeetGreeting,greetingIds,meetBlocks,nearestMeet} from "../models/meet-greets/meet-greets.js";
import {townSquareBlocks} from "../models/town-square/layout.js";
import {mainStreetFacadeBlocks} from "../models/main-street/facade-layout.js";
import {arcadeBlocks} from "../models/main-street/arcade-layout.js";
const require=createRequire(import.meta.url);
globalThis.BABYLON=require(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):"babylonjs");
const B=globalThis.BABYLON,engine=new B.NullEngine(),scene=new B.Scene(engine);
const picks=[],actors=buildMeetGreets(scene,g=>picks.push(g.id));
assert.equal(actors.length,3);assert.equal(new Set(actors.map(g=>g.id)).size,3);
for(const g of actors){
 assert.equal(g.root.position.x,g.x);assert.equal(g.root.position.z,g.z);
 assert(g.meshes.length>6&&g.meshes.length<=70);
 let verts=0,tri=0;
 for(const mesh of g.meshes){
  verts+=mesh.getTotalVertices();tri+=mesh.getTotalIndices()/3;
  assert(mesh.isPickable&&mesh.actionManager&&mesh.metadata.meetGreet===g.id);
  assert(mesh.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite));
  mesh.computeWorldMatrix(true);
  const box=mesh.getBoundingInfo().boundingBox;
  assert(Math.abs(box.centerWorld.x-g.x)<2&&Math.abs(box.centerWorld.z-g.z)<2);
 }
 assert(tri<58000);
 assert(g.poseJoints?.neck&&g.poseJoints?.arms.length===2);
 const snapshot=()=>[g.poseJoints.torso.rotation.z,g.poseJoints.neck.rotation.y,g.poseJoints.neck.rotation.z,...g.poseJoints.arms.map(a=>a.upper.rotation.z)];
 g.updatePose(0,{player:{x:g.x+2,z:g.z+1}});
 const before=snapshot();for(let i=0;i<90;i++)g.updatePose(.05,{player:{x:g.x+2,z:g.z+1}});
 assert.notDeepEqual(snapshot(),before,"idle articulation");
 g.updatePose(0,{photo:true});const photoPose=snapshot();
 for(let i=0;i<90;i++)g.updatePose(.05,{photo:true});assert.deepEqual(snapshot(),photoPose,"stable photo pose");
 g.updatePose(0,{reduceMotion:true});const motionOff=snapshot();
 for(let i=0;i<90;i++)g.updatePose(.05,{reduceMotion:true});assert.deepEqual(snapshot(),motionOff,"static reduced motion");
 assert(g.meshes.some(m=>m.parent===g.poseJoints.neck),"head meshes batched under neck");
 assert(g.meshes.some(m=>g.poseJoints.arms.some(a=>m.parent===a.upper||m.parent===a.lower)),"arm meshes have joint-local batches");
 assert(meetBlocks(g.x,g.z)&&!meetBlocks(g.poseX,g.poseZ));
 for(const pos of [{x:g.x,z:g.z},{x:g.poseX,z:g.poseZ}]){
  assert(!townSquareBlocks(pos.x,pos.z)&&!mainStreetFacadeBlocks(pos.x,pos.z)&&!arcadeBlocks(pos.x,pos.z));
 }
 assert.equal(nearestMeet({x:g.poseX,z:g.poseZ}).id,g.id);
 console.log(g.name,verts,"vertices",tri,"triangles",g.meshes.length,"material batches");
 g.meshes[0].actionManager.processTrigger(B.ActionManager.OnPickTrigger,{});
}
assert.deepEqual(picks,["mickey","minnie","donald"]);
const state={coins:250,meetGreetings:new Set()};
for(const g of meetLocations){assert.equal(grantMeetGreeting(state,g.id),100);assert.equal(grantMeetGreeting(state,g.id),0);}
assert.equal(state.coins,550);
const save=JSON.stringify({coins:state.coins,meetGreetings:[...state.meetGreetings],ownedItems:["old-pin"]}),loaded=JSON.parse(save);
loaded.meetGreetings=greetingIds(loaded.meetGreetings);
assert.equal(grantMeetGreeting(loaded,"mickey"),0);assert.equal(grantMeetGreeting(loaded,"fake"),0);assert.equal(loaded.coins,550);assert.equal(loaded.ownedItems[0],"old-pin");
assert.equal(greetingIds(["mickey","fake","mickey"]).size,1);
assert.equal(nearestMeet({x:0,z:123}),null);
console.log("PASS three original articulated Babylon costumes, stable photo/reduced-motion poses, pick actions, safe photo positions, 100-coin one-time rewards, reload/invalid ID guards");
// Simulate a coarse-pointer device, but run the real Babylon tessellation and
// joint batches rather than estimating mesh complexity.
globalThis.window={matchMedia:()=>({matches:true})};
const compactScene=new B.Scene(engine),compact=buildMeetGreets(compactScene);
let compactTotal=0;
for(const g of compact){
 const verts=g.meshes.reduce((v,m)=>v+m.getTotalVertices(),0),tri=g.meshes.reduce((v,m)=>v+m.getTotalIndices()/3,0);
 compactTotal+=tri;
 assert(tri<33500);assert(g.meshes.every(m=>m.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite)));
 console.log("Coarse-pointer",g.name,verts,"vertices",tri,"triangles");
}
assert(compactTotal<77500);delete globalThis.window;compactScene.dispose();scene.dispose();engine.dispose();
console.log("PASS compact mobile geometry budget",compactTotal,"triangles combined");
