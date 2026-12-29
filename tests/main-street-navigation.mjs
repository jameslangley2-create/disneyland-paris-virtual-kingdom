import assert from 'node:assert/strict';
import {mainStreetBuildings,mainStreetFacadeBlocks} from '../models/main-street/facade-layout.js';
import {arcadeBlocks,arcadeAt,arcadeMap,arcadeCameraRadius} from '../models/main-street/arcade-layout.js';
import {street,streetGroundBlocks,streetLamps} from '../models/main-street/street-ground.js';
import {hubBenches,promenadeBenches,gardenFixtures,gardenFootprints,promenadeBoxes,promenadeCircles,boxBlocks,circleBlocks} from '../park-collision.js';
import {townSquareBlocks} from '../models/town-square/layout.js';
import {castleApproachBlocks} from '../models/castle/plaza-layout.js';
import {townSquareStreetscapeBlocks,storybookStore} from '../models/town-square/streetscape.js';
const blocked=(x,z)=>townSquareBlocks(x,z)||townSquareStreetscapeBlocks(x,z)||mainStreetFacadeBlocks(x,z)||arcadeBlocks(x,z)||streetGroundBlocks(x,z)
 || [...hubBenches,...promenadeBenches,...gardenFootprints,...promenadeBoxes].some(b=>boxBlocks(b,x,z))
 || [...gardenFixtures,...promenadeCircles].some(b=>!(b.x>0&&b.z===30)&&!(Math.abs(b.x)>15&&b.z<25)&&circleBlocks(b,x,z))
 ||castleApproachBlocks(x,z);
for(const b of mainStreetBuildings){assert(blocked(b.x,b.z),b.name+' solid');assert(!blocked(b.side*11.7,b.z),b.name+' street approach');}
for(const b of streetLamps)assert(blocked(b.x,b.z),'solid street lamppost');
assert.equal(arcadeMap.find(a=>a.x>0)?.name,'Liberty Arcade');assert.equal(arcadeMap.find(a=>a.x<0)?.name,'Discovery Arcade');
for(const a of arcadeMap){
 for(let z=14.8;z>=-55;z-=.25) assert(!blocked(a.x,z),a.name+' full straight walk at '+z);
 for(let x=Math.sign(a.x)*6;x*Math.sign(a.x)<=Math.abs(a.x);x+=Math.sign(a.x)*.25)assert(!blocked(x,-17),a.name+' cross-passage '+x);
 for(let z=11;z>-49;z-=3)assert.equal(arcadeAt(a.x,z)?.name,a.name);
 for(const alpha of [0,Math.PI/2,Math.PI,3*Math.PI/2])assert(arcadeCameraRadius(a.x,-25,alpha,4.6)<=4.6);
 // Continuous grid traversal from main station and bandstand to arcade mouth.
 const todo=[[0,29]],seen=new Set(['0,29']);let ok=false;
 while(todo.length){const [x,z]=todo.shift();if(Math.abs(x-a.x)<=.51&&z===13){ok=true;break;}
  for(const [dx,dz] of [[.5,0],[-.5,0],[0,.5],[0,-.5]]){const xx=x+dx,zz=z+dz,k=xx+','+zz;if(Math.abs(xx)>32||zz>32||zz<13||seen.has(k)||blocked(xx,zz))continue;seen.add(k);todo.push([xx,zz]);}}
 assert(ok,a.name+' accessible from Town Square');
}
assert(!blocked(0,-61),'Central Plaza castle approach');assert(!blocked(0,-69),'castle bridge accessible');assert(blocked(0,-75),'castles walls closed');
console.log('PASS '+mainStreetBuildings.length+' solid shop facades; continuous arcade paths, cross-alley paths, camera bounds, and Town Square approach');
