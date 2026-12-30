import assert from 'node:assert/strict';
import {lobbyEntry,lobbyReturn,lobbyEntryBlocks,nearLobbyEntry,room,roomSpawn,lobbyBlocks,lobbyBoxes,lobbyCircles,nearLobbyExit,indoorCameraRadius,drawLobbyMap} from '../models/hotel-lobby/layout.js';
import {hotel,gardenBlocks,admissionBlocks,stationBlocks} from '../models/fantasia-gardens/layout.js';
import {hubBenches,promenadeBenches,gardenFootprints,gardenFixtures,promenadeBoxes,promenadeCircles,boxBlocks,circleBlocks} from '../park-collision.js';
import {atBoundary} from '../perimeter.js';

function externalBlocked(x,z){
 return z<hotel.admissionZ+.5||atBoundary(x,z)||gardenBlocks(x,z)||admissionBlocks(x,z)||stationBlocks(x,z)||lobbyEntryBlocks(x,z)||
 [...hubBenches,...promenadeBenches,...gardenFootprints,...promenadeBoxes].some(b=>boxBlocks(b,x,z))||
 [...gardenFixtures,...promenadeCircles].some(b=>circleBlocks(b,x,z));
}
// Entry is not an opening through the hotel shell and cannot bypass gates.
assert(nearLobbyEntry(lobbyReturn.x,lobbyReturn.z));assert(!externalBlocked(lobbyReturn.x,lobbyReturn.z));
assert(externalBlocked(lobbyEntry.x,lobbyEntry.z));assert(!nearLobbyEntry(0,52.5));
assert(admissionBlocks(lobbyEntry.x,49.5));
assert(!lobbyBlocks(roomSpawn.x,roomSpawn.z));assert(nearLobbyExit(roomSpawn.x,roomSpawn.z));
for(const b of [...lobbyBoxes,...lobbyCircles])assert(lobbyBlocks(room.x+b.x,room.z+b.z),b.id+' collision');
for(const s of [-1,1]){
 assert(lobbyBlocks(room.x+s*room.halfW,room.z));
 assert(lobbyBlocks(room.x,room.z+s*room.halfD));
}
// Grid search includes body padding through all relevant geometry. Test from
// the central garden path to the separate hotel entry, and inside from spawn
// to both lounges/reception, library and exit, without passing through props.
function reachable(from,goal,blocked,bounds,step=.25){
 const [minX,maxX,minZ,maxZ]=bounds,near=(x,z)=>Math.hypot(x-goal.x,z-goal.z)<step*.84;
 const key=(x,z)=>Math.round(x/step)+':'+Math.round(z/step);
 const start={x:Math.round(from.x/step)*step,z:Math.round(from.z/step)*step};
 if(blocked(start.x,start.z))return false;
 const queue=[start],seen=new Set([key(start.x,start.z)]);
 for(let i=0;i<queue.length;i++){
  const {x,z}=queue[i];if(near(x,z))return true;
  for(const [dx,dz] of [[step,0],[-step,0],[0,step],[0,-step]]){
   const a=x+dx,b=z+dz,k=key(a,b);if(a<minX||a>maxX||b<minZ||b>maxZ||seen.has(k)||blocked(a,b))continue;
   seen.add(k);queue.push({x:a,z:b});
  }
 }return false;
}
assert(reachable({x:0,z:80},lobbyReturn,externalBlocked,[-39,10,55,84]),'walk to hotel from gardens with gates shut');
for(const target of [{x:room.x-8.5,z:.75},{x:room.x+4.0,z:5.8},{x:room.x,z:-8.0},{x:room.x,z:8.25}]){
 assert(reachable(roomSpawn,target,lobbyBlocks,[room.x-room.halfW,room.x+room.halfW,-room.halfD,room.halfD]),'interior route '+JSON.stringify(target));
}
for(let x=-10.75;x<=10.75;x+=.25)for(let z=-8.9;z<=8.9;z+=.25){
 if(lobbyBlocks(room.x+x,z))continue;
 for(let a=0;a<2*Math.PI;a+=Math.PI/8){const r=indoorCameraRadius(room.x+x,z,a,4.6);assert(r>=1.2&&r<=4.6);
 assert(Math.abs(x+Math.cos(a)*r)<room.halfW-.6);assert(Math.abs(z+Math.sin(a)*r)<room.halfD-.6);}
}
const labels=[],ctx=new Proxy({fillText(t){labels.push(t)}},{get(o,k){return o[k]??(()=>{})},set(o,k,v){o[k]=v;return true;}});
drawLobbyMap({width:760,height:650,getContext:()=>ctx},roomSpawn,1,false);assert(labels.includes('HOTEL LOBBY')&&labels.includes('Reception')&&labels.includes('EXIT'));
drawLobbyMap({width:180,height:180,getContext:()=>ctx},roomSpawn,.7,true);
console.log('PASS exterior hotel reachability, physical interior walkability/obstacles/exit, camera containment and lobby maps');
