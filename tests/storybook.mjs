import assert from 'node:assert/strict';
import {storyRoom,storySpawn,storyBlocks,storyCameraRadius,storyBookseller} from '../models/storybook/layout.js';
assert(!storyBlocks(storySpawn.x,storySpawn.z));assert(storyCameraRadius(storySpawn.x,storySpawn.z,Math.PI/2,3.8)>=3.75,'spawn frames whole avatar');
assert(storyBlocks(storyBookseller.x,storyBookseller.z),'counter restricts behind');
assert(storyBlocks(storyRoom.x,1.1),'central book table solid');
for(const [x,z] of [[storyRoom.x+9,0],[storyRoom.x-9,0],[storyRoom.x,9],[storyRoom.x,-9]])assert(storyBlocks(x,z));
const seen=new Set(),queue=[[260,5.5]];let counter=false;
while(queue.length){const [x,z]=queue.shift(),key=x+','+z;if(seen.has(key)||storyBlocks(x,z))continue;seen.add(key);if(Math.hypot(x-storyBookseller.x,z-storyBookseller.z)<4.7)counter=true;
for(const [u,v] of [[.5,0],[-.5,0],[0,.5],[0,-.5]])if(!seen.has((x+u)+','+(z+v)))queue.push([x+u,z+v]);
for(const a of [0,Math.PI/2,Math.PI,3*Math.PI/2])assert(storyCameraRadius(x,z,a,4.6)>=1&&storyCameraRadius(x,z,a,4.6)<=4.6);
}
assert(counter,'counter reachable');assert(seen.size>300);console.log('PASS Storybook collision, camera, loop around displays and bookseller access',seen.size);

const {storybookPin,purchaseStorybookPin}=await import('../models/storybook/attendant.js');
const inventory={coins:100,pins:[],ownedItems:[],displayedPins:Array.from({length:15},(_,i)=>'pin'+i),activePin:'pin0'};
assert.deepEqual(purchaseStorybookPin(inventory),{status:'purchased',displayed:false});
assert.equal(inventory.coins,0);assert(inventory.pins.includes(storybookPin.id));assert.equal(inventory.displayedPins.length,15);assert.equal(inventory.activePin,'pin0');
assert.equal(purchaseStorybookPin(inventory).status,'owned');
console.log('PASS full lanyard places new collectible in backpack; no duplicate charge');
