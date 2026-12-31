import assert from 'node:assert/strict';
import {hotel,station,stationPiers,stationPlaza,stationPlazaEdge,stationPlazaPlanters,stationPlazaBlocks,stationPlazaHalfWidth,stationPlazaCameraRadius,stationBlocks,admissionBlocks,admissionLanes,gateLeafBlocks} from '../models/fantasia-gardens/layout.js';
import {arrivalCameraZone,arrivalCameraOccludes,arrivalCameraRadius,arrivalCameraProfile,arrivalCameraFramingLimit,easeArrivalBoom,stationArchClearance} from '../models/admission/arrival-camera.js';
import {townSquareBlocks,townLamps,bandstand} from '../models/town-square/layout.js';
import {parkBoundaryBlocks} from '../models/main-street/park-boundary.js';
import {guideLayout,guideBlocks} from '../models/park-guides/layout.js';
import {mapZoneName} from '../models/park-map.js';
const near=(a,b)=>Math.abs(a-b)<.001;
assert(near(hotel.admissionZ-stationPlaza.z0,16.95));
assert(near(stationPlaza.z1-stationPlaza.z0,13.15));
assert(near(stationPlazaHalfWidth(40),16.8));
assert.equal(station.z,29.5);assert.equal(station.halfW,10.8);assert.equal(station.halfD,2.75);
assert.equal(stationPiers.length,8);assert.equal(hotel.admissionZ,49.2);assert.equal(hotel.backZ,45.4);
for(const b of stationPlazaPlanters){
 assert(stationPlazaBlocks(b.x,b.z));
 for(let a=0;a<Math.PI*2;a+=Math.PI/16){
  const x=b.x+Math.cos(a)*(b.rx+.35),z=b.z+Math.sin(a)*(b.rz+.35);
  assert(Math.abs(x)<stationPlazaHalfWidth(z)-.34);
 }
}
for(const z of [35.3,36,37,38,39,40,41,42]){
 assert(!parkBoundaryBlocks(15.9,z));assert(parkBoundaryBlocks(17.1,z));
}
// Clear centre ticket lane, three station passages, and side routes into
// Town Square. City Hall, the bandstand, and side fixtures remain collision checked.
const guide=guideLayout.filter(g=>g.id==='station');
const permitted=(x,z)=>!admissionBlocks(x,z)&&!stationBlocks(x,z)&&!stationPlazaBlocks(x,z)&&!townSquareBlocks(x,z)&&!guideBlocks(guide,x,z)&&!parkBoundaryBlocks(x,z)&&!admissionLanes.some(l=>gateLeafBlocks(l,x,z,Math.PI/2));
for(let z=hotel.admissionZ+.85;z>station.z-4.7;z-=.1)assert(permitted(0,z),JSON.stringify([0,z]));
for(const x of [-6.8,6.8])for(let z=hotel.backZ-.2;z>bandstand.z-4;z-=.10)assert(permitted(x,z),JSON.stringify([x,z]));
for(const x of [-6.8,0,6.8])assert(stationArchClearance(x)>4.2);
for(const x of [-10.2,-3.5,3.5,10.2])assert.equal(stationArchClearance(x),0);
assert(townLamps.filter(l=>l.z===24.2).length===2);
// Actual centre-line camera remains comfortably third person through
// both open portals, including the previous problem seam at hotel.backZ.
let min=Infinity,max=0,n=0;
for(let z=station.z-4.45;z<hotel.canopyFrontZ-.3;z+=.10){
 if(!permitted(0,z))continue;
 const y=1.5+arrivalCameraProfile(z).lift,r=arrivalCameraRadius(0,z,Math.PI/2,1.35,13,y);
 assert(r>=6,'centre-line camera collapsed '+JSON.stringify([z,r]));
 min=Math.min(min,r);max=Math.max(max,r);n++;
}
assert(n>200);assert(max>=12);
let rays=0,minRay=Infinity;
for(const x of [-14.9,-10,-6.8,-2,0,2,6.8,10,14.9])for(let z=station.z-4.0;z<hotel.canopyFrontZ;z+=.65){
 if(!permitted(x,z)||!arrivalCameraZone(x,z))continue;
 for(let a=0;a<Math.PI*2-.01;a+=Math.PI/8)for(const beta of [1.12,1.34,1.48]){
  const {lift,lowerBeta}=arrivalCameraProfile(z),v=Math.max(beta,lowerBeta),y=1.5+lift,r=arrivalCameraRadius(x,z,a,v,13,y);
  const dx=Math.cos(a)*Math.sin(v),dy=Math.cos(v),dz=Math.sin(a)*Math.sin(v);
  assert(r>=.12&&r<=13);minRay=Math.min(minRay,r);
  // Exclude the initial 12cm near plane if the player hugs an obstacle.
  if(r>.22)assert(!arrivalCameraOccludes(x+dx*r,y+dy*r,z+dz*r,.19),JSON.stringify([x,z,a,v,r]));
  rays++;
 }
}
assert(rays>5000);
const reveal=arrivalCameraFramingLimit(44.8,Math.PI/2,1.35);
assert(reveal>=3.8&&reveal<=4.05);assert(44.8+reveal*Math.sin(1.35)<hotel.admissionZ-.50);
assert(arrivalCameraFramingLimit(39.65,Math.PI/2,1.35)>8.8);
assert(arrivalCameraFramingLimit(35.5,Math.PI/2,1.35)>=13);
assert.equal(arrivalCameraFramingLimit(44.8,0,1.35),16);
assert.equal(arrivalCameraFramingLimit(44.8,-Math.PI/2,1.35),16);
assert(easeArrivalBoom(10,5,.016)===5);assert(easeArrivalBoom(5,10,.016)>5&&easeArrivalBoom(5,10,.016)<6);
assert.equal(arrivalCameraProfile(stationPlaza.z0).lift,0);assert.equal(arrivalCameraProfile(stationPlaza.z1).lift,0);assert(arrivalCameraProfile(40).lift>0);
assert.equal(mapZoneName({player:{position:{x:0,z:40}}}),'STATION PLAZA');assert.equal(mapZoneName({player:{position:{x:0,z:32}}}),'TOWN SQUARE');
console.log('PASS gate-to-station 16.95m, outdoor plaza 13.15m deep / 33.6m wide, all three arches and Town Square paths; centre-line camera '+min.toFixed(2)+'–'+max.toFixed(2)+'m, '+rays+' safe orbit rays including side lanes, smooth recovery and map labels');