import assert from 'node:assert/strict';
import {castleFutureApproaches,castleFutureApproachAt,castleFutureApproachContains,castleFutureApproachRailLines,castleFutureApproachCameraRadius,frontierlandTeaserPlacement} from '../models/castle/future-approaches.js';
import {frontierlandTeaserBlocks,frontierlandTeaserWorldBounds} from '../models/bespoke/frontierland/hoarding.js';
import {parkBoundaryBlocks} from '../models/main-street/park-boundary.js';
import {castleApproachBlocks} from '../models/castle/plaza-layout.js';
import {fantasylandBlocks} from '../models/fantasyland/layout.js';
import {terraceBounds,terraceBlocks,terraceSeats} from '../models/caseys/terrace-layout.js';
import {caseysReturn} from '../models/caseys/layout.js';
import {planCaseysWalk,caseysTerraceRoutes} from '../models/caseys/challenge-walk.js';
import {dragonWestPath,onDragonWestPath} from '../models/castle/ground-layout.js';
import {mainStreetFacadeBlocks} from '../models/main-street/facade-layout.js';
import {streetGroundBlocks} from '../models/main-street/street-ground.js';
import {arcadeBlocks} from '../models/main-street/arcade-layout.js';
import {meetBlocks} from '../models/meet-greets/meet-greets.js';
import {boxBlocks,standPosition} from '../park-collision.js';
import {mapZoneName} from '../models/park-map.js';
import {zoneSeam,desiredFantasylandZone} from '../models/fantasyland/zone-runtime.js';
const pad=.34,p=frontierlandTeaserPlacement,b=frontierlandTeaserWorldBounds();
assert(p.z<-78&&b.frontZ<-77&&b.frontZ>zoneSeam.enterZ+9);
assert(!frontierlandTeaserBlocks(30,-58.75),'old entrance behind Casey’s removed');
const nearBranch=(x,z)=>castleFutureApproachContains(x,z,pad);
const blocks=(x,z,open=true)=>parkBoundaryBlocks(x,z,pad,open,true)||castleApproachBlocks(x,z,pad,open)||
 (open&&!nearBranch(x,z)&&fantasylandBlocks(x,z,pad))||mainStreetFacadeBlocks(x,z)||streetGroundBlocks(x,z)||arcadeBlocks(x,z)||terraceBlocks(x,z)||meetBlocks(x,z)||terraceSeats.some(s=>boxBlocks(s,x,z));
for(const open of [true,false]){
 const seen=new Set(),todo=[[0,-50]],k=(x,z)=>x+','+z;seen.add(k(0,-50));
 for(let i=0;i<todo.length;i++){const [x,z]=todo[i];for(const [dx,dz] of [[.25,0],[-.25,0],[0,.25],[0,-.25]]){
  const a=x+dx,c=z+dz,id=k(a,c);if(Math.abs(a)>40||c>-48||c<-86||seen.has(id)||blocks(a,c,open))continue;seen.add(id);todo.push([a,c]);}}
 for(const target of [[31.5,-77.5],[-31,-75.75],[0,-65],[23,-64.75]])assert(seen.has(k(...target)),JSON.stringify({open,target}));
 if(open)assert(seen.has(k(14,-69.25)),'preserve independent dragon entrance');
 for(const [x,z] of todo){
  if(z<-66.17&&Math.abs(x)>17.5)assert(nearBranch(x,z),'no backstage reach '+k(x,z));
  if(nearBranch(x,z))assert(!desiredFantasylandZone(z,false,false),'branch cannot stream Fantasyland');
 }
 // End walls and every gap behind them are blocked, independent of asset load.
 for(let z=-87;z<=-79;z+=.25)for(let x=20;x<=40;x+=.25)assert(blocks(x,z,open),'west closed '+k(x,z));
 for(let z=-87;z<=-77.1;z+=.25)for(let x=-40;x<=-20;x+=.25)assert(blocks(x,z,open),'east closed '+k(x,z));
 console.log('PASS',open?'Fantasyland available':'castle closed',seen.size,'connected public samples, both exact paths and no backstage escape');
}
// Every original terrace seat approach remains reachable using the actual
// game A* route planner (no furniture, queue, guest or chair relocated).
for(const bench of terraceSeats){
 const stand=standPosition(bench,0,.72),goal={...stand,bench};
 const plan=planCaseysWalk(caseysReturn,[goal],(x,z)=>blocks(x,z),{minX:5,maxX:32,minZ:-65,maxZ:-38},{maxPath:46,preferred:caseysTerraceRoutes});
 assert(plan,'Casey’s preserved '+bench.id);
}
for(const q of castleFutureApproaches){
 const rows=q.rows,last=rows.at(-1);
 for(const row of rows.slice(1,-1))assert(castleFutureApproachContains(q.side*(row.inner+row.outer)/2,row.z,pad));
 assert(!castleFutureApproachContains(q.side*(last.inner+last.outer)/2,last.z-.2,pad));
 assert(castleFutureApproachRailLines(q).length=== (q.side===1?6:7));
 for(const r of castleFutureApproachRailLines(q)){
  const mid=[(r[0][0]+r[1][0])/2,(r[0][1]+r[1][1])/2];assert(!castleFutureApproachContains(...mid,pad),'rail footprint matches collision');
 }
 const x=q.side*(last.inner+last.outer)/2,z=last.z+1.8;
 assert(castleFutureApproachCameraRadius(x,z,-Math.PI/2,1.3,12)<2.2,'camera stays in front of closure');
 assert(castleFutureApproachCameraRadius(x,z,Math.PI/2,1.3,12)>7,'camera may look back to plaza');
 assert(mapZoneName({castlePlaza:true,player:{position:{x,z}}}).startsWith(q.side===1?'FRONTIERLAND':'DISCOVERYLAND'));
}
assert(castleFutureApproachCameraRadius(0,-60,0,1.3,12)===12);
assert(!parkBoundaryBlocks(31,-75,.34,true,true)&&parkBoundaryBlocks(31,-75,.34,true,false),'fallback never opens unbuilt branch');
console.log('PASS all eight Casey terrace seat approaches, independent dragon/castle routes, map branch names, camera boundaries, no new land streaming');
