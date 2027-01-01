import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {buildImportedCourse,verifyImportedGeometry} from './imported-course.mjs';
// Original circle fixture only, no commercial level geometry.
const n=80,points=Array.from({length:n},(_,i)=>{let a=i*2*Math.PI/n;return [14*Math.cos(a),Math.sin(a)*1.8,9*Math.sin(a)]});
const m={cyclic:true,points,provenance:{synthetic:true}};
const route=buildImportedCourse(m,{width:6,originIndex:13});assert(route.trackLength>60&&route.trackLength<80);assert.equal(route.pointCount,n);assert.equal(route.halfWidth,3);assert(route.requiresSurfaceValidation);
for(let s=0;s<route.trackLength;s+=.6)for(const lane of [-2,0,2])assert(Object.values(route.trackAt(s,lane)).every(Number.isFinite));
const start=route.trackAt(0),end=route.trackAt(route.trackLength);assert.deepEqual(start,end);assert(Math.abs(route.signedTrackDelta(1,route.trackLength-1)-2)<1e-6);
const rev=buildImportedCourse(m,{width:6,originIndex:13,reverse:true});assert(Math.abs(rev.trackLength-route.trackLength)<1e-7);assert(Math.abs(Math.atan2(Math.sin(start.yaw-rev.trackAt(0).yaw),Math.cos(start.yaw-rev.trackAt(0).yaw)))>3);
for(const bad of [{...m,cyclic:false},{...m,points:[[0,1,2]]},{...m,points:points.map((p,i)=>i===4?[2000,0,0]:p)}])assert.throws(()=>buildImportedCourse(bad,{width:6}));
const b=new Uint8Array(20);let d=new DataView(b.buffer);d.setUint32(0,0x46546c67,true);d.setUint32(4,2,true);d.setUint32(8,20,true);
const sha=createHash('sha256').update(b).digest('hex');assert.equal((await verifyImportedGeometry(b,{glbSha256:sha})).sha256,sha);await assert.rejects(()=>verifyImportedGeometry(b,{glbSha256:'0'.repeat(64)}));
console.log('PASS synthetic route arc length, seam, reverse, slope, lane width and exact geometry hash; original course awaits owner supplied data');
