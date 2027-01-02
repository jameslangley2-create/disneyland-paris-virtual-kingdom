import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {piratesChests,piratesRoom,piratesSpawn,piratesReturn,piratesPortal,piratesPortalBlocks,nearPiratesPortal,nearPiratesExit,piratesRoomBlocks,nearestPiratesChest,piratesCameraRadius,piratesFloorRadius} from "../models/pirates-treasure/layout.js";
import {castleGalleryBlocks,castleGalleryRoom} from "../models/castle/interior-layout.js";
import {inSocialRoom,roomForWorld,peerBlocksStep,socialGroundY} from "../online/social-rooms.js";
import {describePiratesReward,nextPiratesTime} from "../ui/pirates-treasure.js";
assert.equal(piratesChests.length,5);assert.equal(new Set(piratesChests.map(c=>c.id)).size,5);
assert.equal(piratesChests.map(c=>c.roman).join(","),"I,II,III,IV,V");assert.equal(piratesChests[0].x>piratesChests[4].x,true);
assert(!piratesRoomBlocks(piratesSpawn.x,piratesSpawn.z));assert(nearPiratesExit(piratesSpawn.x,12.2));
assert(nearPiratesPortal(piratesReturn.x,piratesReturn.z));assert(!castleGalleryBlocks(piratesReturn.x,piratesReturn.z));assert(!piratesPortalBlocks(piratesReturn.x,piratesReturn.z));assert(piratesPortalBlocks(piratesPortal.x,piratesPortal.z));assert(piratesPortal.x<castleGalleryRoom.x&&!nearPiratesPortal(9.3,-92.8));
assert.equal(roomForWorld({pirates:{inside:true}}),"pirates-treasure-room");assert(inSocialRoom({...piratesSpawn,y:0},"pirates-treasure-room"));assert(!inSocialRoom({x:674,z:0,y:0},"pirates-treasure-room"));
assert(peerBlocksStep({x:660,y:0,z:0},{x:661,y:0,z:0},{x:660.7,y:0,z:0}));assert.equal(socialGroundY("pirates-treasure-room",660,0),0);
const reached=new Set();let queue=[[piratesSpawn.x,piratesSpawn.z]];const seen=new Set();
while(queue.length){const [x,z]=queue.shift(),k=x+","+z;if(seen.has(k)||piratesRoomBlocks(x,z))continue;seen.add(k);
 const c=nearestPiratesChest({x,z,y:0});if(c)reached.add(c.id);
 assert(inSocialRoom({x,z,y:0},"pirates-treasure-room"),"every walkable floor position inside shared server envelope");
 for(const [dx,dz] of [[.5,0],[-.5,0],[0,.5],[0,-.5]])queue.push([x+dx,z+dz]);}
assert.deepEqual([...reached].sort(),[1,2,3,4,5],"all chests reachable from spawn without crossing collision");
for(const c of piratesChests){assert(piratesRoomBlocks(c.x,c.z));assert(!nearestPiratesChest({x:c.x,z:c.z,y:0}));assert(nearestPiratesChest({x:c.x,z:c.z+2.6,y:0})?.id===c.id);}
for(let i=0;i<360;i+=3){const a=i*Math.PI/180;assert(piratesRoomBlocks(660+Math.cos(a)*piratesFloorRadius,Math.sin(a)*piratesFloorRadius));}
assert(piratesCameraRadius(660,10,Math.PI/2,1.35,10)<7);assert(piratesCameraRadius(660,0,Math.PI/2,1.35,10)>9);
assert.equal(describePiratesReward({coins:250,pinId:"pin"},()=>"Rare Pin"),"250 Park Coins + Rare Pin");
assert.equal(describePiratesReward({coins:0,wearId:"pirate-treasure-hat"},undefined,()=>"Pirates Treasure Hat"),"Pirates Treasure Hat");
assert(nextPiratesTime("2026-12-31T00:00:00Z").includes("00:00 UK"));
const game=readFileSync(new URL("../game.js",import.meta.url),"utf8");assert(game.includes("piratesTreasureOpen(id,day)")&&game.includes("piratesTreasureProgress()")&&game.includes("accountFireworksProgress=null;return r"));assert(!game.includes("openChest:fireworksChest"));assert(game.includes("if(world.pirates?.inside)return piratesRoomBlocks(x,z)"));assert(game.includes("roomForWorld(world)"));assert(!game.includes("state.coins+=r.coinsAwarded"));
console.log("PASS: five reachable chests, portal and exit, no walkable bounds leak, server-compatible social/collision, normal camera, account RPC-only reward");
