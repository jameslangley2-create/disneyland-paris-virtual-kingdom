import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {resolve} from "node:path";
import {meetLocations,buildMeetGreets,applyGuestMeetPose,grantMeetGreeting} from "../models/meet-greets/meet-greets.js";
import {meetQueues,meetQueueProgress,meetEntryInside,meetAtFront} from "../models/meet-greets/queues.js";
const require=createRequire(import.meta.url);globalThis.BABYLON=require(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):"babylonjs");
const B=BABYLON,engine=new B.NullEngine(),scene=new B.Scene(engine),actors=buildMeetGreets(scene);
for(const q of meetQueues){
 assert.equal(meetQueueProgress(q.id,{x:q.x,z:q.z1}),0);assert.equal(meetQueueProgress(q.id,{x:q.x,z:q.z0}),1);
 assert.equal(meetQueueProgress(q.id,{x:q.x,z:(q.z0+q.z1)/2}),.5);
 assert(meetEntryInside(q.id,{x:q.x,z:q.z1}));assert(!meetEntryInside(q.id,{x:q.x,z:q.z0}));
 assert.equal(meetQueueProgress(q.id,{x:q.x+q.halfW,z:q.z1}),null);
 assert(meetAtFront(q.id,{x:q.x,z:q.z0}));assert(!meetAtFront(q.id,{x:q.x+q.halfW,z:q.z0}));
}
for(const actor of actors){
 const snapshot=()=>JSON.stringify([actor.poseJoints.torso.position.asArray(),actor.poseJoints.torso.rotation.asArray(),actor.poseJoints.neck.rotation.asArray(),...actor.poseJoints.arms.map(a=>a.upper.rotation.asArray()),...actor.poseJoints.feet.map(f=>f.position.asArray())]);
 const root=actor.root.position.clone();
 actor.updatePose(0,{photo:true,mode:"dance",time:.1});const dance=snapshot();actor.updatePose(0,{photo:true,mode:"dance",time:.7});
 assert.notEqual(snapshot(),dance);assert(actor.root.position.equals(root));assert(actor.poseJoints.feet.some(f=>f.position.y>0));
 actor.updatePose(0,{photo:true,mode:"dance",time:.1,reduceMotion:true});const frozen=snapshot();actor.updatePose(0,{photo:true,mode:"dance",time:4,reduceMotion:true});assert.equal(snapshot(),frozen);
 actor.updatePose(0,{photo:true,mode:"dance",time:.1,capture:true});const captured=snapshot();actor.updatePose(0,{photo:true,mode:"dance",time:5,capture:true});assert.equal(snapshot(),captured);
 actor.updatePose(0,{photo:false});assert(actor.poseJoints.feet.every(f=>f.position.asArray().every(n=>n===0)));
}
const rigNode=()=>new B.TransformNode("test-rig",scene),pair=()=>[rigNode(),rigNode()];let syncs=0;
const fake={root:rigNode(),torsoRig:rigNode(),head:rigNode(),armPivots:pair(),elbowPivots:pair(),wrists:pair(),legPivots:pair(),kneePivots:pair(),ankles:pair(),syncPoseJoints:()=>syncs++};
const readGuest=()=>JSON.stringify([fake.root.position.asArray(),fake.torsoRig.rotation.asArray(),fake.armPivots[0].rotation.asArray(),fake.legPivots[0].rotation.asArray()]);
applyGuestMeetPose(fake,meetLocations[0],"dance",.1);const d=readGuest();applyGuestMeetPose(fake,meetLocations[0],"dance",.7);assert.notEqual(readGuest(),d);
applyGuestMeetPose(fake,meetLocations[0],"dance",.1,{reduceMotion:true});const f=readGuest();applyGuestMeetPose(fake,meetLocations[0],"dance",.7,{reduceMotion:true});assert.equal(readGuest(),f);assert.equal(syncs,4);
let state={coins:250,meetGreetings:new Set()};for(const g of meetLocations){assert.equal(grantMeetGreeting(state,g.id),100);assert.equal(grantMeetGreeting(state,g.id),0);}assert.equal(state.coins,550);
console.log("PASS both queue directions, safe lane checkpoints, character/guest dance movement, stationary collision roots, capture and reduced motion, bone sync, once-per-character reward");
scene.dispose();engine.dispose();
