import assert from 'node:assert/strict';
import {castleFutureApproachContains} from '../models/castle/future-approaches.js';
import {parkBoundaryBlocks} from '../models/main-street/park-boundary.js';
import {atBoundary} from '../perimeter.js';
import {admissionBlocks,stationBlocks,stationPlazaBlocks,gardenBlocks,hotel} from '../models/fantasia-gardens/layout.js';
import {townSquareBlocks} from '../models/town-square/layout.js';
import {castleApproachBlocks} from '../models/castle/plaza-layout.js';
import {townSquareStreetscapeBlocks,storybookStore} from '../models/town-square/streetscape.js';
import {arcadeBlocks,arcadeMap} from '../models/main-street/arcade-layout.js';
import {street,streetGroundBlocks} from '../models/main-street/street-ground.js';
import {mainStreetFacadeBlocks} from '../models/main-street/facade-layout.js';
import {lobbyEntryBlocks,lobbyReturn,roomSpawn,lobbyBlocks} from '../models/hotel-lobby/layout.js';
import {caseysReturn,caseysSpawn,caseysBlocks} from '../models/caseys/layout.js';
import {boxBlocks,circleBlocks,promenadeBoxes,promenadeCircles,promenadeBenches} from '../park-collision.js';
import {meetBlocks} from '../models/meet-greets/meet-greets.js';
const blocked=(x,z)=> atBoundary(x,z)||parkBoundaryBlocks(x,z)||admissionBlocks(x,z)||stationBlocks(x,z)||stationPlazaBlocks(x,z)||gardenBlocks(x,z)
 || townSquareBlocks(x,z)||townSquareStreetscapeBlocks(x,z)||arcadeBlocks(x,z)||streetGroundBlocks(x,z)||mainStreetFacadeBlocks(x,z)||lobbyEntryBlocks(x,z)||meetBlocks(x,z)
 || [...promenadeBoxes,...promenadeBenches].some(b=>boxBlocks(b,x,z))
 || promenadeCircles.some(b=>!(b.x>0&&b.z===30)&&!(Math.abs(b.x)>15&&b.z<25)&&circleBlocks(b,x,z))
 || castleApproachBlocks(x,z);
for(const x of [-40,-35,35,40]){
 for(let z=-96;z<=44;z+=.25)if(!castleFutureApproachContains(x,z))assert(parkBoundaryBlocks(x,z),`outside park x=${x} z=${z}`);
}
for(let x=-40;x<=40;x+=.25)if(!castleFutureApproachContains(x,-73))assert(parkBoundaryBlocks(x,-73),'backstage behind castle remains closed except two precise approach strips');
for(let z=-48;z<12;z+=.25)for(const s of [-1,1])assert(parkBoundaryBlocks(s*32,z),'beyond outer arcade wall');
assert(!blocked(storybookStore.entry.x,storybookStore.entry.z));assert(!blocked(lobbyReturn.x,lobbyReturn.z));assert(!blocked(caseysReturn.x,caseysReturn.z));
assert(!lobbyBlocks(roomSpawn.x,roomSpawn.z));assert(!caseysBlocks(caseysSpawn.x,caseysSpawn.z));
assert(parkBoundaryBlocks(roomSpawn.x,roomSpawn.z)&&parkBoundaryBlocks(caseysSpawn.x,caseysSpawn.z),'room coordinates cannot be reached as outdoors');
for(const a of arcadeMap){
 for(let z=14.8;z>=-55;z-=.25)assert(!blocked(a.x,z),a.name+' straight walk '+z);
 for(let x=Math.sign(a.x)*6;x*Math.sign(a.x)<=Math.abs(a.x);x+=Math.sign(a.x)*.25)assert(!blocked(x,-17),a.name+' cross-passage '+x);
}
assert(!blocked(0,-61));
const q=[[0,53]],seen=new Set(['0,53']);
while(q.length){
 const [x,z]=q.shift();
 for(const [dx,dz] of [[.5,0],[-.5,0],[0,.5],[0,-.5]]){
  const a=x+dx,b=z+dz,k=a+','+b;
  if(Math.abs(a)>40||b>84||b<-96||seen.has(k)||blocked(a,b))continue;seen.add(k);q.push([a,b]);
 }
}
for(const [x,z] of [[0,42],[5.5,30],[18,30.5],[23.5,20],[27.5,13],[-27.5,13],[27.5,-50],[-27.5,-50],[0,-61],[0,-69],[11.5,-45.5],[-33,57]])assert(seen.has(x+','+z),'route reachable '+x+','+z);
for(const k of seen){const [x,z]=k.split(',').map(Number);if(z<hotel.backZ-.34){assert(castleFutureApproachContains(x,z)||(Math.abs(x)<34&&z>-73),'no backward or lateral escape '+k);}}
console.log('PASS arrival gate, Main Street, both arcades and cross streets, City Hall, hotel/Casey thresholds, Plaza and unreachable backdrop; '+seen.size+' connected outdoor grid points.');
