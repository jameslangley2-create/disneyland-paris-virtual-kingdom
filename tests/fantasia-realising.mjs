import assert from 'node:assert/strict';
import {pond,floral,sideBeds,entryBeds,parterres,streamGardens,viewGazebos,gardenBlocks,admissionBlocks,ellipseBlocks,gardenCameraRadius} from '../models/fantasia-gardens/layout.js';
import {gardenFootprints,gardenFixtures,promenadeBoxes,promenadeCircles,boxBlocks,circleBlocks} from '../park-collision.js';
const blocked=(x,z)=>gardenBlocks(x,z)||admissionBlocks(x,z)||[...gardenFootprints,...promenadeBoxes].some(b=>boxBlocks(b,x,z))||[...gardenFixtures,...promenadeCircles].some(b=>circleBlocks(b,x,z));
for(const b of [pond,floral,...sideBeds,...entryBeds,...parterres,...streamGardens,...viewGazebos])assert(gardenBlocks(b.x,b.z),'solid garden fixture');
for(const b of [...streamGardens,...viewGazebos]){
  assert(ellipseBlocks(b,b.x+b.rx-.10,b.z),'new scenic footprint edge blocks');
  assert(!ellipseBlocks(b,b.x+b.rx+.42,b.z),'new scenic footprint outer edge clear');
}
for(const s of [-1,1]){
  for(let z=58;z<=82;z+=.15)assert(!blocked(s*10.5,z),'principal promenade '+s+' '+z);
  for(let x=0;x<=10.5;x+=.15)assert(!blocked(s*x,57.25),'approach convergence '+s+' '+x);
}
// Preserve old and current proposed guide locations and hotel entrance spur.
for(const [x,z] of [[-10.7,81.7],[-4,82],[4.4,55.9],[-6.1,30.2]])assert(!gardenBlocks(x,z),'guide '+x+' '+z);
for(let z=55.75;z<=65;z+=.15)assert(!blocked(-33.2,z),'hotel-side path '+z);
console.log('PASS new garden footprints, both main walking loops, admission convergence, guide locations and hotel approach');

const nearPond=gardenCameraRadius(0,78.85,-Math.PI/2,1.32,8.5);
assert(nearPond===4.25,"camera shortens before pond without entering the avatar");
assert(gardenCameraRadius(11,76,Math.PI/2,1.32,8.5)<=8.5);
assert(gardenCameraRadius(11,76,Math.PI/2,1.32,8.5 ,(x,z)=>z>77.5)===4.25);
console.log("PASS constrained garden camera");
