import assert from 'node:assert/strict';
import {atBoundary} from '../perimeter.js';
import {parkBoundaryBlocks} from '../models/main-street/park-boundary.js';
import {villageBuildings,villageGate,villageStreet,villageBlocks,villagePlanters,villageBenches,villageLamps,villageCameraRadius} from '../models/disney-village/layout.js';
import {gardenFootprints,gardenFixtures,hubBenches,promenadeBenches,promenadeBoxes,promenadeCircles,boxBlocks,circleBlocks,parkNewsBoardBlocks} from '../park-collision.js';
const blocked=(x,z)=>atBoundary(x,z,true)||parkBoundaryBlocks(x,z)||villageBlocks(x,z)||
 [...gardenFootprints,...hubBenches,...promenadeBenches,...promenadeBoxes].some(b=>boxBlocks(b,x,z))||
 [...gardenFixtures,...promenadeCircles].some(b=>circleBlocks(b,x,z))||
 parkNewsBoardBlocks(x,z);
for(let x=0;x<=123.5;x+=.25)assert(!blocked(x,122),'continuous village route '+x);
assert(atBoundary(41,122,false),'fallback gate remains closed');
for(const b of villageBuildings){assert(villageBlocks(b.x,b.z),b.name+' closed');assert(!blocked(b.x,121),b.name+' visible approach');}
for(const p of [...villagePlanters,...villageBenches,...villageLamps])assert(villageBlocks(p.x,p.z),'furniture collision');
for(let x=40.01;x<124;x+=.5)for(const z of [-90,30,50,70,100,111,133,143])assert(atBoundary(x,z,true),'prevent unrelated resort escape '+x+','+z);
for(let z=113;z<=129;z+=.25)assert(atBoundary(124,z,true),'stop at lake preview');
for(const z of [115,116,128,130])assert(atBoundary(40.4,z,true),'no crossing through wall '+z);
const q=[[0,122]],seen=new Set(['0,122']);
while(q.length){const [x,z]=q.shift();for(const [dx,dz] of [[.5,0],[-.5,0],[0,.5],[0,-.5]]){const xx=x+dx,zz=z+dz,k=xx+','+zz;if(xx< -40||xx>130||zz<84||zz>146||seen.has(k)||blocked(xx,zz))continue;seen.add(k);q.push([xx,zz]);}}
for(const p of [0,38,40.5,48,76,94,120,123.5])assert(seen.has(p+',122'),'reachable both directions '+p);
for(const k of seen){const [x,z]=k.split(',').map(Number);if(x>40.5)assert(x<124&&z>113&&z<129,'no backdrop reachable '+k);}
console.log('PASS closed shop and furniture footprints, signed gate, return route, lake boundary, '+seen.size+' reachable grid positions.');

assert(villageCameraRadius(76,121,Math.PI/2,1.35,9)<9,"opposite shop blocks camera before facade");assert(villageCameraRadius(76,121,0,1.35,9)===9,"unobstructed avenue zoom");
