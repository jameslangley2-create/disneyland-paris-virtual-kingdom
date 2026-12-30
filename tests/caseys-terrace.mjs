import assert from 'node:assert/strict';
import fs from 'node:fs';
import {terraceBounds,terraceTables,terraceSeats,terracePosts,terraceRails,terraceBlocks,terraceSeatAt,peerAtTerraceSeat,terraceSeatLoser} from '../models/caseys/terrace-layout.js';
import {nearestSeat,standPosition,seatPosition,boxBlocks,circleBlocks} from '../park-collision.js?v=caseysterrace1';
import {mainStreetFacadeBlocks} from '../models/main-street/facade-layout.js';
import {arcadeBlocks} from '../models/main-street/arcade-layout.js';
import {caseysEntry,caseysReturn,caseysSpawn,caseysCashier,caseysBlocks,nearCaseysEntry} from '../models/caseys/layout.js';
const oldObstacles=[{x:14.7,z:-53.8,yaw:Math.PI,halfW:1.8,halfD:.58},{x:13.6,z:-57.5,r:.25},{x:26,z:-60.9,r:.24},{x:9.8,z:-54.4,r:3.1},{x:9.7,z:-62.1,r:2.6}];
const blocked=(x,z)=>x>31.65||x<0||z<-65.81||z>-39||mainStreetFacadeBlocks(x,z)||arcadeBlocks(x,z)||terraceBlocks(x,z)||terraceSeats.some(b=>boxBlocks(b,x,z))||oldObstacles.some(b=>b.r?circleBlocks(b,x,z):boxBlocks(b,x,z));
assert.equal(terraceTables.length,4);assert.equal(terraceSeats.length,8);assert.equal(new Set(terraceSeats.map(x=>x.id)).size,8);
assert.ok(!blocked(caseysReturn.x,caseysReturn.z));assert.ok(nearCaseysEntry(caseysEntry.x,caseysEntry.z));
assert.ok(!caseysBlocks(caseysSpawn.x,caseysSpawn.z));assert.deepEqual(caseysCashier,{x:210,z:-4});
const points=terraceSeats.map(b=>({b,p:standPosition(b,0)}));
for(const {b,p} of points){
 assert.ok(!blocked(p.x,p.z),'accessible standing position '+b.id);
 assert.equal(nearestSeat(terraceSeats,p.x,p.z,blocked)?.bench.id,b.id,'correct chair '+b.id);
 const sit=seatPosition(b,0),peer={id:'a',position:{...sit,y:0,x:Math.round(sit.x*100)/100,z:Math.round(sit.z*100)/100},yaw:b.yaw};
 assert.equal(terraceSeatAt(peer.position,peer.yaw)?.id,b.id);
 assert.equal(terraceSeatAt({...peer.position,z:peer.position.z+.3},peer.yaw),null);
 assert.equal(terraceSeatAt(peer.position,peer.yaw+Math.PI),null);
 assert.equal(peerAtTerraceSeat([peer],b)?.id,'a');
 assert.equal(terraceSeatLoser([peer],b,'b'),true);assert.equal(terraceSeatLoser([peer],b,'0'),false);
}
const step=.25,origin={x:8,z:-46},key=(x,z)=>Math.round(x/step)+','+Math.round(z/step);
const q=[origin],visited=new Set([key(origin.x,origin.z)]);
for(let i=0;i<q.length;i++){const {x,z}=q[i];for(const [dx,dz] of [[step,0],[-step,0],[0,step],[0,-step]]){const xx=x+dx,zz=z+dz,k=key(xx,zz);if(!visited.has(k)&&!blocked(xx,zz)){visited.add(k);q.push({x:xx,z:zz});}}}
for(const {b,p} of points)assert.ok(visited.has(key(p.x,p.z)),b.id+' reachable from Main Street');
assert.ok(visited.has(key(27.5,-49.5)),'Liberty Arcade exit unobstructed');
assert.ok(visited.has(key(3,-64)),'castle route open');
const source=fs.readFileSync(new URL('../game.js',import.meta.url),'utf8');assert.match(source,/buildCaseysTerrace\(scene,shadows\)/);assert.match(source,/benches.push\(\.\.\.terraceSeats\)/);assert.match(source,/terraceSeatLoser\(multiplayer/);assert.match(source,/SIT AT TABLE/);assert.match(source,/room\.inside=true;room\.root\.setEnabled\(true\)/);
console.log('PASS 4 tables, 8 independently reachable chair access points, chair occupancy inference and tie-break, original entry/cashier, arcade and castle route');
