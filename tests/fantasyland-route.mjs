import assert from 'node:assert/strict';
import {castleApproachBlocks} from '../models/castle/plaza-layout.js';
import {parkBoundaryBlocks} from '../models/main-street/park-boundary.js';
import {fantasylandBounds,fantasylandBlocks,snowWhiteEntrance,snowWhiteReturn,nearSnowWhiteEntrance,fantasylandCameraRadius,castlePassageCameraRadius} from '../models/fantasyland/layout.js';
import {mainStreetFacadeBlocks} from '../models/main-street/facade-layout.js';
import {arcadeBlocks} from '../models/main-street/arcade-layout.js';
const blocked=(x,z)=>castleApproachBlocks(x,z,.34,true)||parkBoundaryBlocks(x,z,.34,true)||fantasylandBlocks(x,z)||mainStreetFacadeBlocks(x,z)||arcadeBlocks(x,z);
for(let z=-64;z>=-97;z-=.25)assert(!blocked(0,z),'uninterrupted castle to courtyard route '+z);
assert(blocked(0,-100.5),'Excalibur plinth solid');for(let z=-101.5;z>=-104.5;z-=.25)assert(!blocked(2,z),'walk around central sword');
assert(!blocked(snowWhiteEntrance.x,snowWhiteEntrance.z));assert(!blocked(snowWhiteReturn.x,snowWhiteReturn.z));assert(nearSnowWhiteEntrance(snowWhiteEntrance.x,snowWhiteEntrance.z));
assert(parkBoundaryBlocks(0,-96));assert(castleApproachBlocks(0,-70));
assert(!blocked(-31,-105));assert(blocked(-31,-95));assert(blocked(40,-101));for(let x=-30;x<=39;x++)assert(blocked(x,-132));
for(const z of [-71,-89])for(const x of [-3,3])assert(blocked(x,z));
const q=[[0,-65]],seen=new Set(['0,-65']);while(q.length){const [x,z]=q.shift();for(const [dx,dz] of [[.25,0],[-.25,0],[0,.25],[0,-.25]]){const a=x+dx,b=z+dz,key=a+','+b;if(a< -32||a>fantasylandBounds.maxX||b< fantasylandBounds.minZ||b> -64||seen.has(key)||blocked(a,b))continue;seen.add(key);q.push([a,b]);}}
for(const p of [snowWhiteEntrance,snowWhiteReturn])assert(seen.has(Math.round(p.x*4)/4+','+Math.round(p.z*4)/4));assert(seen.has('0,-65'));assert(castlePassageCameraRadius(0,-89,0,1.4,9)<3);console.log('PASS continuous bridge, passage, Fantasyland entrance/return, camera clearance and perimeter',seen.size);

assert(fantasylandCameraRadius(snowWhiteEntrance.x,snowWhiteEntrance.z,0,1.32,10)<2);assert(fantasylandCameraRadius(snowWhiteReturn.x,snowWhiteReturn.z,-Math.PI/2,1.32,7)>6.9);console.log("PASS camera stays outside attraction walls and return framing is clear");
