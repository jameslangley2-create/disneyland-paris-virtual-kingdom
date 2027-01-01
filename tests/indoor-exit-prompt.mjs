import assert from 'node:assert/strict';
import {facingRoomExit,roomExitPose,exitDoors} from '../models/shops/exit-prompt.js';
import {lobbyBlocks} from '../models/hotel-lobby/layout.js';
import {emporiumBlocks} from '../models/emporium/layout.js';
import {storyBlocks} from '../models/storybook/layout.js';
import {boutiqueBlocks} from '../models/castle-boutique/layout.js';
import {disneyCoBlocks} from '../models/disney-co/layout.js';
import {candyBlocks} from '../models/candy-palace/layout.js';
import {motorsBlocks} from '../models/motors/layout.js';
import {importsBlocks} from '../models/small-world-imports/layout.js';
import {sirMickeysBlocks} from '../models/sir-mickeys/layout.js';
import {caseysBlocks} from '../models/caseys/layout.js';
import {castleGalleryBlocks,dragonCavernBlocks} from '../models/castle/interior-layout.js';
import {jungleRoomBlocks} from '../models/jungle-cruise/dock-layout.js';
import {piratesRoomBlocks} from '../models/pirates-treasure/layout.js';
const blocks={'hotel-lobby':lobbyBlocks,emporium:emporiumBlocks,storybook:storyBlocks,boutique:boutiqueBlocks,disneyCo:disneyCoBlocks,candy:candyBlocks,motors:motorsBlocks,imports:importsBlocks,sirMickeys:sirMickeysBlocks,caseys:caseysBlocks,'castle-gallery':castleGalleryBlocks,'castle-cavern':dragonCavernBlocks,'jungle-cruise-dock':jungleRoomBlocks,'pirates-treasure-room':piratesRoomBlocks};
for(const [id,blocked] of Object.entries(blocks)){
 const p=roomExitPose(id);assert(p,id+' missing exit pose');assert(!blocked(p.x,p.z),id+' exit pose blocked');
 assert(facingRoomExit(id,p,p.yaw),id+' facing exit');assert(!facingRoomExit(id,p,p.yaw+Math.PI),id+' back to exit');assert(!facingRoomExit(id,p,p.yaw+Math.PI/2),id+' sideways');assert(!facingRoomExit(id,{x:p.x,z:0},p.yaw),id+' away from door');assert(!facingRoomExit(id,p,NaN),id+' invalid heading');
}
const side=exitDoors['castle-gallery'][1].approach;assert(!castleGalleryBlocks(side.x,side.z));assert(facingRoomExit('castle-gallery',side,Math.PI/2));assert(!facingRoomExit('castle-gallery',side,-Math.PI/2));
console.log('PASS all 14 interior exit poses, correct heading, wrong heading, distance, side gallery door and collision reachability');
