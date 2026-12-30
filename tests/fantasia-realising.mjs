import assert from 'node:assert/strict';
import {pond,floral,hotel,hotelApron,gardenApproachPaths,sideGalleryPaths,sideBeds,entryBeds,parterres,streamGardens,viewGazebos,gardenBlocks,admissionBlocks,ellipseBlocks,gardenCameraRadius} from '../models/fantasia-gardens/layout.js';
import {gardenFootprints,gardenFixtures,promenadeBoxes,promenadeCircles,promenadeBenches,hubBenches,boxBlocks,circleBlocks} from '../park-collision.js';
const blocked=(x,z)=>gardenBlocks(x,z)||admissionBlocks(x,z)||[...gardenFootprints,...promenadeBoxes,...promenadeBenches,...hubBenches].some(b=>boxBlocks(b,x,z))||[...gardenFixtures,...promenadeCircles].some(b=>circleBlocks(b,x,z));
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

const nearPond=gardenCameraRadius(0,pond.z+pond.rz+.8,-Math.PI/2,1.32,8.5);
assert(nearPond===4.25,"camera shortens before pond without entering the avatar");
assert(gardenCameraRadius(11,76,Math.PI/2,1.32,8.5)<=8.5);
assert(gardenCameraRadius(11,76,Math.PI/2,1.32,8.5 ,(x,z)=>z>77.5)===4.25);
console.log("PASS constrained garden camera");

// The floral portrait no longer practically touches the hotel canopy.
assert(floral.z-floral.rz-hotel.canopyFrontZ>6,"clear distance from floral bed to canopy");
assert(pond.z-pond.rz-(floral.z+floral.rz)>2,"distinct paths between pond and flower bed");
for(let x=-8;x<=8;x+=.25)for(let z=hotelApron.z0+.25;z<=hotelApron.z1-.25;z+=.25)
  assert(!blocked(x,z),"unobstructed admission apron "+x+","+z);
for(const path of gardenApproachPaths)for(let i=0;i<path.length-1;i++){
 const [x,z]=path[i],[X,Z]=path[i+1];
 for(let t=0;t<=1;t+=.05)assert(!blocked(x+(X-x)*t,z+(Z-z)*t),"shared garden route remains walkable");
}
console.log("PASS separate pool/portrait, broad photo apron, and shared walking paths");

// Larger visitor-scale formal axis and quiet side gardens, without moving
// any previously saved player coordinates or the gateway/admission contract.
assert.equal(hotel.admissionZ,49.2);assert.equal(hotel.canopyFrontZ,56.5);
assert(pond.rx*pond.rz>8.65*3.45*1.15,'reflecting pool area increased at least 15%');
assert(floral.rx*floral.rz>5.25*3.85*1.15,'portrait area increased at least 15%');
assert(floral.z-floral.rz-hotel.canopyFrontZ>7,'greater than seven units of photo forecourt');
for(const path of sideGalleryPaths)for(let i=0;i<path.length-1;i++){
 const [x,z]=path[i],[X,Z]=path[i+1];
 for(let t=0;t<=1;t+=.04)assert(!blocked(x+(X-x)*t,z+(Z-z)*t),'side walking loop stays connected');
}
for (let x=-11.2;x<=11.2;x+=.15)assert(!blocked(x,73.2),'cross-axis between pool and floral portrait');
console.log('PASS enlarged pool and floral footprints, isolated gate contract, two side routes and cross-axis');
