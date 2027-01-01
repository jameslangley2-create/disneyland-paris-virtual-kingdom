import assert from 'node:assert/strict';
import {challenge,replay,award,DURATION} from '../models/jungle-cruise/rules.js';
export function perfect(seed){
 const c=challenge(seed);let lane=2;const events=c.animals.map(a=>({kind:'photo',t:a.t,x:a.x,y:a.y}));
 const navig=[...c.rocks.map(r=>({...r,rock:true})),...c.pickups].sort((a,b)=>a.t-b.t);
 for(const r of navig){
  const target=r.rock?(r.lane===lane?(lane===0?1:lane-1):lane):r.lane;
  const n=Math.abs(target-lane);let t=r.t-750-(n-1)*250;
  while(lane!==target){lane+=Math.sign(target-lane);events.push({kind:'steer',t,lane});t+=250;}
 }
 return events.sort((a,b)=>a.t-b.t);
}
for(const seed of [1,2,3,1337,2147483646,...Array.from({length:100},(_,i)=>i*129056+7)]){
 const events=perfect(seed);const r=replay(seed,events);assert.equal(r.score,45000);assert.equal(r.collisions.length,0);assert(r.film>=0&&r.film<=21);assert(r.fuel>0&&r.fuel<=100);assert.equal(award(r.score),100);
 assert.equal(replay(seed,[{kind:'photo',t:5,x:-1,y:100}]),null);
 assert.equal(replay(seed,[{kind:'steer',t:5,lane:1},{kind:'steer',t:6,lane:2}]),null);
 assert.equal(replay(seed,[{kind:'photo',t:5,x:10,y:10,score:100000}]),null);
}
assert.deepEqual([0,5999,6000,10000,14000].map(award),[0,25,50,75,100]);
console.log('Jungle rules: 105 deterministic five-scene, three-round courses, steering and replay validation passed');
const {dock,dockBlocks,nearDock}=await import('../models/jungle-cruise/dock.js');
const {castleGalleryRoom,castleGallerySpawn,castleGalleryBlocks}=await import('../models/castle/interior-layout.js');
assert(dockBlocks(dock.x,dock.z));const {dockReturn}=await import('../models/jungle-cruise/dock-layout.js');assert(nearDock(dockReturn.x,dockReturn.z));assert(!castleGalleryBlocks(dockReturn.x,dockReturn.z));
const q=[[castleGallerySpawn.x,castleGallerySpawn.z]],seen=new Set();let reachable=false;
for(let i=0;i<q.length;i++){const [x,z]=q[i],k=x+','+z;if(seen.has(k)||castleGalleryBlocks(x,z))continue;seen.add(k);if(nearDock(x,z))reachable=true;for(const [dx,dz] of [[.5,0],[-.5,0],[0,.5],[0,-.5]])q.push([x+dx,z+dz]);}
assert(reachable,'Safari entrance reachable from upstairs Gallery');assert(!nearDock(17,-92.5),'old outdoor trigger removed');console.log('Safari dock: upstairs gallery route and former outdoor trigger removal validated.');
{
 const s=321,c=challenge(s);const p=c.pickups[0];let lane=2;const events=[];
 while(lane!==p.lane){lane+=Math.sign(p.lane-lane);events.push({kind:'steer',lane,t:100+events.length*250});}
 const pickup=replay(s,events,p.t+500);assert(pickup.supplies.includes(p.kind));assert(pickup.picked.includes(0));assert(pickup.fuel>0);
 const row=replay(s,[{kind:'row',row:0,t:300},{kind:'row',row:1,t:800}],1000);assert.equal(row.row,1);
 assert.equal(replay(s,[{kind:'row',row:0,t:300},{kind:'row',row:1,t:301}],1000),null);
 console.log('Forward/back input, timed fuel pickup and replay validation passed.');
}
