// Exercise the actual game.js arrival camera update block, not a copied
// algorithm. The synthetic camera models Babylon's radius-limit behavior;
// the native WebGL fixture separately renders the real authored scene.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {arrivalCameraRadius,arrivalCameraProfile,arrivalCameraFramingLimit,easeArrivalBoom,arrivalCameraOccludes} from '../models/admission/arrival-camera.js';
import {admissionLanes,gateLeafBlocks,stationPlaza,hotel} from '../models/fantasia-gardens/layout.js';
const source=fs.readFileSync(new URL('../game.js',import.meta.url),'utf8');
const start=source.indexOf('}else if(arrivalCamera){'),end=source.indexOf('}else if(arcade){',start);
assert(start>0&&end>start);
const snippet=source.slice(start+'}else if(arrivalCamera){'.length,end);
const update=new Function('c','p','coveredCamera','dt','world','arrivalCameraProfile','arrivalCameraRadius','arrivalCameraFramingLimit','easeArrivalBoom','admissionLanes','gateLeafBlocks',snippet);
let radius=13;const c={target:{y:1.5},alpha:Math.PI/2,beta:1.35,lowerRadiusLimit:7,upperRadiusLimit:20,lowerBetaLimit:.55,
 get radius(){return radius},set radius(value){radius=Math.max(this.lowerRadiusLimit,Math.min(this.upperRadiusLimit,value));}};
const world={admission:{gates:admissionLanes.map(()=>({rotation:{y:Math.PI/2}}))}},cover={radius:13,lower:7,upper:20,lowerBeta:.55};
function tick(x,z,dt=1/60){c.target.y=1.5;update(c,{x,y:0,z},cover,dt,world,arrivalCameraProfile,arrivalCameraRadius,arrivalCameraFramingLimit,easeArrivalBoom,admissionLanes,gateLeafBlocks);assert(c.lowerRadiusLimit<=c.radius+.001);assert(c.radius<=c.upperRadiusLimit+.001);return c.radius;}
let min=Infinity,previous;let exitRadius,midRadius;
for(let z=56.4;z>25;z-=.045){
 const cur=tick(0,z);min=Math.min(min,cur);
 if(previous!==undefined)assert(Math.abs(cur-previous)<.7,'Abrupt composition at '+z+': '+previous+' -> '+cur);previous=cur;
 if(Math.abs(z-44.8)<.023)exitRadius=cur;
 if(Math.abs(z-39.65)<.023)midRadius=cur;
}
assert(min>=3.7,'Aligned camera collapsed: '+min);assert(exitRadius>=3.7&&exitRadius<=4.05,exitRadius);assert(midRadius>8&&midRadius<10,midRadius);assert.equal(Math.round(c.radius),13);assert.equal(cover.arrivalDesired,13);
assert(44.8+exitRadius*Math.sin(c.beta)<hotel.admissionZ-.50);
c.radius=9;tick(0,39.5);assert(Math.abs(cover.arrivalDesired-9)<.05);assert(Math.abs(c.radius-9)<.05);
// Near an outer planter, rotatable camera must retract when it genuinely
// points through the fence, then recover smoothly rather than cap itself.
c.alpha=0;tick(14.8,38.85);const short=c.radius;assert(short<2.5,short);
c.alpha=Math.PI/2;tick(0,39.5);const recovering=c.radius;assert(recovering>short&&recovering<9);
for(let i=0;i<140;i++)tick(0,39.5);assert(c.radius>8.98&&c.radius<=9);assert.equal(cover.arrivalDesired,9);
const y=c.target.y+c.radius*Math.cos(c.beta),z=39.5+c.radius*Math.sin(c.beta);assert(!arrivalCameraOccludes(0,y,z,.19));
console.log('PASS actual arrival camera update: 60fps scanner-to-Town-Square min '+min.toFixed(2)+'m; entrance '+exitRadius.toFixed(2)+'m, mid-plaza '+midRadius.toFixed(2)+'m, restores 13m, manual zoom retained, genuine obstruction retract and smooth recovery; no spurious Babylon radius clamp');
