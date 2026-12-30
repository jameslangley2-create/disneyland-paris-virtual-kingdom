import assert from 'node:assert/strict';
import {challenge,replay,award,DURATION} from '../models/jungle-cruise/rules.js';
export function perfect(seed){
 const c=challenge(seed);let lane=1;const events=c.animals.map(a=>({kind:'photo',t:a.t,x:a.x,y:a.y}));
 for(const r of c.rocks){if(r.lane===lane){lane=lane===0?1:lane-1;events.push({kind:'steer',t:r.t-500,lane});}}
 return events.sort((a,b)=>a.t-b.t);
}
for(const seed of [1,2,3,1337,2147483646,...Array.from({length:100},(_,i)=>i*129056+7)]){
 const events=perfect(seed);const r=replay(seed,events);assert.equal(r.score,18000);assert.equal(r.collisions.length,0);assert.equal(r.film,3);assert.equal(r.fuel,60);assert.equal(award(r.score),100);
 assert.equal(replay(seed,[{kind:'photo',t:5,x:-1,y:100}]),null);
 assert.equal(replay(seed,[{kind:'steer',t:5,lane:0},{kind:'steer',t:6,lane:1}]),null);
 assert.equal(replay(seed,[{kind:'photo',t:5,x:10,y:10,score:100000}]),null);
}
assert.deepEqual([0,5999,6000,10000,14000].map(award),[0,25,50,75,100]);
console.log('Jungle rules: 105 deterministic courses, steering and replay validation passed');
const {dock,dockBlocks,nearDock}=await import('../models/jungle-cruise/dock.js');
const {fantasylandBlocks}=await import('../models/fantasyland/layout.js');
const {piratesPortalBlocks}=await import('../models/pirates-treasure/layout.js');
const {parkBoundaryBlocks}=await import('../models/main-street/park-boundary.js');
const blocked=(x,z)=>dockBlocks(x,z)||fantasylandBlocks(x,z)||piratesPortalBlocks(x,z)||parkBoundaryBlocks(x,z,.34,true);
assert(dockBlocks(dock.x,dock.z));assert(nearDock(-4.8,-111.9));assert(!blocked(-4.8,-111.9));
const q=[[0,-93]],seen=new Set(['0,-93']);let reachable=false;
while(q.length){const[x,z]=q.shift();if(nearDock(x,z))reachable=true;for(const[dx,dz]of [[.5,0],[-.5,0],[0,.5],[0,-.5]]){const a=x+dx,b=z+dz,k=a+','+b;if(a< -31||a>31||b< -120||b> -91||seen.has(k)||blocked(a,b))continue;seen.add(k);q.push([a,b]);}}
assert(reachable,'Safari board reachable from castle passage without overlapping other attractions');
console.log('Safari dock: physical footprint, approach and complete fantasyland route validated.');
