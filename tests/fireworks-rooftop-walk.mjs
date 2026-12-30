import assert from 'node:assert/strict';
import {rooftopSpawn,rooftopMosaic,rooftopStairs,rooftopBlocked,rooftopFloor,nearRooftopDoor,rooftopPath} from '../models/fireworks/lobby-layout.js';
assert(!rooftopBlocked(rooftopSpawn.x,rooftopSpawn.z));
assert(rooftopFloor(rooftopMosaic.x,rooftopMosaic.z)>.6);
function verifyPath(a,b){const path=rooftopPath(a,b);assert(path,JSON.stringify(b)+' reachable');let from=a;for(const p of path){const n=Math.ceil(Math.hypot(p.x-from.x,p.z-from.z)/.08);for(let i=0;i<=n;i++){const k=n?i/n:1;assert(!rooftopBlocked(from.x+(p.x-from.x)*k,from.z+(p.z-from.z)*k),'continuous unblocked path');}from=p;}return from;}
for(const stair of rooftopStairs){const end=verifyPath(rooftopSpawn,stair.goal);assert.equal(nearRooftopDoor(end.x,end.z).id,stair.id);assert(rooftopFloor(end.x,end.z)>=stair.landing);verifyPath(end,rooftopSpawn);}
for(const point of [{x:0,z:0},{x:-4,z:-4},{x:5,z:-4},{x:3,z:2}])verifyPath(rooftopSpawn,point);
assert(rooftopBlocked(10,-4));assert(rooftopBlocked(0,-9));assert(rooftopBlocked(8,1));assert(rooftopBlocked(4.7,3));assert(!nearRooftopDoor(0,0));
console.log('PASS continuous rooftop walk routes, three elevated numbered doors, safe railing and deck limits, return routes');
