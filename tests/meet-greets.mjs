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
 assert(g.meshes.length>6&&g.meshes.length<=16);
 let verts=0,tri=0;
 for(const mesh of g.meshes){
  verts+=mesh.getTotalVertices();tri+=mesh.getTotalIndices()/3;
  assert(mesh.isPickable&&mesh.actionManager&&mesh.metadata.meetGreet===g.id);
  assert(mesh.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite));
  mesh.computeWorldMatrix(true);
  const box=mesh.getBoundingInfo().boundingBox;
  assert(Math.abs(box.centerWorld.x-g.x)<2&&Math.abs(box.centerWorld.z-g.z)<2);
 }
 assert(tri<28000);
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
console.log("PASS three original Babylon models, pick actions, safe photo positions, 100-coin one-time rewards, reload/invalid ID guards");
