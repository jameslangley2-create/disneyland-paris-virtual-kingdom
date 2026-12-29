import assert from 'node:assert/strict';
import {hubBenches,promenadeBenches,gardenFootprints,gardenFixtures,promenadeBoxes,promenadeCircles,boxBlocks,circleBlocks,nearestSeat,seatPosition,standPosition,localPoint,worldPoint} from '../park-collision.js';
import {atBoundary} from '../perimeter.js';
import {amongFlowers} from '../models/esplanade/court.js';
const benches=[...hubBenches,...promenadeBenches];
const blocked=(x,z)=>atBoundary(x,z)||amongFlowers(x,z)||Math.hypot(x,z-112)<7+.35||
  boxBlocks({x:27,z:91,halfW:1.94,halfD:3.28},x,z)||
  (Math.abs(x-27)<.73&&Math.abs(z-113)<5.58)||
  (x>-32.9&&x<-21.05&&Math.abs(z-113)<8.45)||
  (x>=-21.05&&x<-20.75&&Math.abs(z-113)<2.05)||
  (x>=-21.05&&x<-19.8&&z>108.6&&z<111.8)||
  [...benches,...gardenFootprints,...promenadeBoxes].some(b=>boxBlocks(b,x,z))||
  [...gardenFixtures,...promenadeCircles].some(b=>circleBlocks(b,x,z));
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
for(let z=49;z<103;z+=.25)assert(!blocked(0,z),'central path '+z);
for(let z=121;z<137;z+=.25)assert(!blocked(0,z),'arrival path '+z);
assert(!blocked(-19.5,113),'guest services counter');
assert(!blocked(21.6,91),'pin shop prompt');
console.log('PASS '+benches.length+' benches / '+benches.reduce((n,b)=>n+b.slots.length,0)+' seats, garden fixtures and access routes');
