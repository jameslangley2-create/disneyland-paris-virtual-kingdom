import assert from 'node:assert/strict';
import {emporiumRoom,emporiumSpawn,emporiumEntry,esmeralda,emporiumKeeper,emporiumBlocks,emporiumCameraRadius,nearEmporiumEntry} from '../models/emporium/layout.js';
import {claimGuestFortune,FORTUNE_INTERVAL,fortuneCopy} from '../models/emporium/fortune.js';
import {mapZoneName} from '../models/park-map.js';
const now=Date.UTC(2026,11,29,22),state={coins:250,pins:[],displayedPins:[],ownedItems:[],activePin:null,esmeraldaVisitAt:null};
let x=claimGuestFortune(state,now);assert.equal(x.status,'first');assert.equal(state.coins,300);assert.deepEqual(state.pins,['esmeralda-pin']);assert.deepEqual(state.displayedPins,state.pins);assert.equal(state.activePin,'esmeralda-pin');
x=claimGuestFortune(state,now+FORTUNE_INTERVAL-1);assert.equal(x.status,'cooldown');assert.equal(state.coins,300);assert(fortuneCopy(x,now).includes('12h'));
x=claimGuestFortune(state,now+FORTUNE_INTERVAL,()=>1);assert.equal(x.status,'returned');assert.equal(state.coins,350);assert.equal(state.pins.length,1);
const full={coins:250,pins:Array.from({length:15},(_,i)=>'pin-'+i),displayedPins:Array.from({length:15},(_,i)=>'pin-'+i),ownedItems:[],activePin:'pin-0'};
claimGuestFortune(full,now);assert.equal(full.displayedPins.length,15);assert(full.pins.includes('esmeralda-pin'));
assert(nearEmporiumEntry(emporiumEntry.x,emporiumEntry.z));assert(!nearEmporiumEntry(0,123));assert(!emporiumBlocks(emporiumSpawn.x,emporiumSpawn.z));
assert(emporiumBlocks(449,0));assert(emporiumBlocks(440,9));assert(emporiumBlocks(435.1,-3.55));assert(emporiumBlocks(esmeralda.x,esmeralda.z));assert(emporiumBlocks(447.8,-3.7));
assert.equal(mapZoneName({player:{position:emporiumSpawn},emporium:{inside:true}}),'EMPORIUM');
// Flood-fill the walkable grid to ensure both customer interaction positions
// connect to the entrance without clipping furniture or boundary walls.
const step=.25,key=(x,z)=>x+','+z,queue=[[0,23]],seen=new Set([key(0,23)]);
while(queue.length){const [u,v]=queue.shift();for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=u+dx,b=v+dz,k=key(a,b);if(seen.has(k)||emporiumBlocks(emporiumRoom.x+a*step,b*step))continue;seen.add(k);queue.push([a,b]);}}
assert(seen.has(key(0,4))&&seen.has(key(-20,-9)));for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){const r=emporiumCameraRadius(emporiumSpawn.x,emporiumSpawn.z,a,4.6);assert(r>=1&&r<=4.6);}
console.log('PASS Emporium guest fortune, full lanyard, cooldown, room entry/exit, walkability to both counters, camera and map');
