import assert from 'node:assert/strict';
import {mainStreetBuildings,mainStreetFacadeBlocks,mainStreetCrossing} from '../models/main-street/facade-layout.js';
assert.equal(mainStreetBuildings.length,17);
assert.equal(new Set(mainStreetBuildings.map(b=>b.id)).size,17);
for(const b of mainStreetBuildings){
 assert.equal(Math.abs(b.x),18);
 assert.equal(b.halfW,5);
 assert(mainStreetFacadeBlocks(b.x,b.z),'closed facade body '+b.id);
 assert(mainStreetFacadeBlocks(b.side*13,b.z),'front solid wall '+b.id);
 assert(mainStreetFacadeBlocks(b.side*23,b.z),'rear solid wall '+b.id);
 for(const x of [11.7,12.5,23.6,27.5,31])assert(!mainStreetFacadeBlocks(b.side*x,b.z),'clear walkway '+b.id+' '+x);
 assert(b.z0>=-49&&b.z1<=12);
 assert(b.z0>=mainStreetCrossing.z1||b.z1<=mainStreetCrossing.z0,'cross-street clearance '+b.id);
}
for(const s of [-1,1]){
 const side=mainStreetBuildings.filter(b=>b.side===s).sort((a,b)=>a.z0-b.z0);
 assert.equal(side[0].z0,-49);assert.equal(side.at(-1).z1,12);
 for(let i=1;i<side.length;i++)assert(side[i-1].z1<=side[i].z0,'overlap '+side[i].id);
 for(let z=-19.6;z<=-14.4;z+=.10)for(let x=0;x<=31;x+=.25)assert(!mainStreetFacadeBlocks(x*s,z),'Flower/Market Street path '+s+','+x+','+z);
 for(let z=-54;z<-49.36;z+=.2)assert(!mainStreetFacadeBlocks(27.5*s,z),'Central Plaza arcade end');
 for(let z=12.4;z<22;z+=.2)assert(!mainStreetFacadeBlocks(27.5*s,z),'Town Square arcade end');
}
console.log('PASS 17 closed frontages, clear road and rear arcade walks, Flower/Market crossing and both ends');
