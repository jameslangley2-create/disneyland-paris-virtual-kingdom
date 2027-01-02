import assert from 'node:assert/strict';
import {hubBenches,promenadeBenches,gardenFootprints,gardenFixtures,promenadeBoxes,promenadeCircles,boxBlocks,circleBlocks,parkNewsBoardBlocks,nearestSeat,seatPosition,standPosition,localPoint,worldPoint} from '../park-collision.js';
import {townSquareBlocks,bandstand,bandstandSteps,flagGarden,cityHall,hallPorch,hallApproach,townLamps} from '../models/town-square/layout.js';
import {atBoundary} from '../perimeter.js';
import {amongFlowers} from '../models/esplanade/court.js';
import {pond,floral,sideBeds,parterres,hotel,admissionPosts,admissionLanes,gateLeafBlocks,ticketBooths,stationPiers,station,stationBlocks,fantasiaBlocks,atAdmission} from '../models/fantasia-gardens/layout.js';
const benches=[...hubBenches,...promenadeBenches];
const blocked=(x,z)=>atBoundary(x,z)||townSquareBlocks(x,z)||amongFlowers(x,z)||fantasiaBlocks(x,z)||Math.hypot(x,z-112)<7+.35||
  boxBlocks({x:27,z:91,halfW:1.94,halfD:3.28},x,z)||
  parkNewsBoardBlocks(x,z)||
  (x>-32.9&&x<-21.05&&Math.abs(z-113)<8.45)||
  (x>=-21.05&&x<-20.75&&Math.abs(z-113)<2.05)||
  (x>=-21.05&&x<-19.8&&z>108.6&&z<111.8)||
  [...benches,...gardenFootprints,...promenadeBoxes].some(b=>boxBlocks(b,x,z))||
  [...gardenFixtures,...promenadeCircles].some(b=>!(b.x>0&&b.z===30)&&circleBlocks(b,x,z));
for(const b of benches){
  assert(boxBlocks(b,b.x,b.z),b.id+' centre must collide');
  for(const slot of b.slots){
    const seat=seatPosition(b,slot),stand=standPosition(b,slot),p=localPoint(b,seat.x,seat.z);
    assert(Math.abs(p.u-slot)<1e-8&&Math.abs(p.v)<1e-8);
    assert(blocked(seat.x,seat.z));
    assert(!blocked(stand.x,stand.z),b.id+' safe standing position');
    const result=nearestSeat(benches,stand.x,stand.z,blocked);
    assert.equal(result?.bench.id,b.id,b.id+' prompt at front');
    assert.equal(result?.slot,slot);
    const back=worldPoint(b,slot,-b.halfD-1);
    assert.notEqual(nearestSeat(benches,back.x,back.z,blocked)?.bench.id,b.id,b.id+' cannot sit from behind');
  }
}
for(const b of gardenFootprints)assert(blocked(b.x,b.z),'planter centre must collide');
for(const b of gardenFixtures)assert(blocked(b.x,b.z),'lamp centre must collide');
assert(84.5-(pond.z+pond.rz+.34)>2.5,'clear entry landing before the pool');
for(let z=pond.z+pond.rz+.35;z<103;z+=.25)assert(!blocked(0,z),'gateway path '+z);
for(const b of [pond,floral,...sideBeds,...parterres])assert(blocked(b.x,b.z),'garden feature solid');
for(let x=8;x<=38;x+=1)assert(blocked(x,hotel.z),'hotel wing solid');
for(const b of [...ticketBooths,...admissionPosts,...stationPiers])assert(blocked(b.x,b.z),"admission/station fixture");
for(const lane of admissionLanes){
 const x=lane.x+lane.length/2;assert(gateLeafBlocks(lane,x,lane.z,0));assert(!gateLeafBlocks(lane,x,lane.z,Math.PI/2));assert(!blocked(x,lane.z));
}
for(const x of [-6.8,0,6.8])for(let z=station.z-4;z<=station.z+4;z+=.25)assert(!stationBlocks(x,z),"three station portals remain open");
assert(!blocked(0,hotel.admissionZ+1),'open central passage');
assert(atAdmission(0,53)&&!atAdmission(12,53)&&!atAdmission(0,61.5),'admission prompt only beneath hotel');
// Breadth-first grid check: each path reaches admission without clipping the
// pond, floral mound, seating, flowers or hotel. No crossing into closed park.
for(const side of [-1,1]){
const todo=[[0,83]],seen=new Set(['0,83']);let found=false;
while(todo.length){const [x,z]=todo.shift();if(Math.abs(x)<2&&z===51){found=true;break;}for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=z+dz,key=a+','+b;if(a*side<0||Math.abs(a)>34||b<48||b>84||seen.has(key)||blocked(a,b))continue;seen.add(key);todo.push([a,b]);}}
assert(found,'walkable '+side+' garden route to admission');}

for(let z=121;z<137;z+=.25)assert(!blocked(0,z),'arrival path '+z);
assert(!blocked(-19.5,113),'guest services counter');
assert(!blocked(21.6,91),'pin shop prompt');
console.log('PASS '+benches.length+' benches / '+benches.reduce((n,b)=>n+b.slots.length,0)+' seats, garden fixtures and access routes');

for(const b of [bandstand,...bandstandSteps,flagGarden,cityHall,hallPorch,...townLamps])assert(townSquareBlocks(b.x,b.z),'Town Square solid fixtures');
for(const side of [-1,1]){
 for(let z=10.25;z<29;z+=.25)assert(!blocked(side*5.3,z),'clear Town Square bandstand route '+side+' '+z);
 for(let x=0;x*side<=5.3;x+=side*.25)assert(!blocked(x,28.2),'station to square turn');
}
// Approach City Hall via the preserved shop gap, without clipping a tree,
// doorstep, old shop side wall or gazebo. The walk ends at the porch facade.
for(let x=10.5;x<=23.5;x+=.25)assert(!blocked(x,hallApproach.z),'City Hall approach '+x);
for(let z=31;z<=38;z+=.25)assert(!townSquareBlocks(0,z),'station center remains open');
console.log('PASS both Town Square promenades, City Hall approach and all shared footprints');
