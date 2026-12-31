// The actual Main Street vista at x=0,z=7 exposed a flagstaff in the center
// of the camera. A narrow 3D visibility envelope only limits a genuine hit.
import assert from 'node:assert/strict';
import {landscapeCameraRadius} from '../models/park-landscape/landscape.js';
import {flagGarden} from '../models/town-square/layout.js';
const beta=1.36,r=landscapeCameraRadius(0,7,Math.PI/2,beta,11);
assert(r>5.9&&r<6.5);assert(7+r*Math.sin(beta)<flagGarden.z-.22);
assert.equal(landscapeCameraRadius(1.5,7,Math.PI/2,beta,11),11);assert.equal(landscapeCameraRadius(0,7,-Math.PI/2,beta,11),11);assert.equal(landscapeCameraRadius(0,7,Math.PI/2,beta,4),4);
assert.equal(landscapeCameraRadius(0,7,Math.PI/2,beta,11,{rear:true}),11);
assert.equal(landscapeCameraRadius(0,7,Math.PI/2,.6,11),11,'ray well over flagstaff is untouched');
for(let x=-3;x<=3;x+=.1)for(let a=0;a<2*Math.PI;a+=.07){const limit=landscapeCameraRadius(x,7,a,beta,11);assert(limit>=.8&&limit<=11);if(limit<11)assert(Math.hypot(x+Math.cos(a)*Math.sin(beta)*limit,7+Math.sin(a)*Math.sin(beta)*limit-flagGarden.z)>.22);}
console.log('PASS flagstaff camera visibility at actual arrival-to-Main-Street vista, unaffected side views and rear zone');
