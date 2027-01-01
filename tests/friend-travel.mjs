import assert from 'node:assert/strict';
import {roomLabel,travelRule,freeMeetingPoint} from '../online/friend-travel.js';
import {SOCIAL_ROOMS} from '../online/social-rooms.js';
import {nearDragonWestEntry,dragonWestEntry,nearGroundGallery,galleryStairReturn} from '../models/castle/ground-layout.js';
import {nearFireworksStair,fireworksGalleryReturn} from '../models/castle-boutique/layout.js';
import {nearEmporiumEntry,emporiumEntry} from '../models/emporium/layout.js';
import {nearCaseysEntry,caseysReturn,facingCaseysExit,caseysExitGoals} from '../models/caseys/layout.js';
import {nearLobbyEntry,lobbyReturn} from '../models/hotel-lobby/layout.js';
import {nearDock,dockReturn,nearJungleDockExit,jungleDockExit} from '../models/jungle-cruise/dock-layout.js';
import {nearPiratesPortal,piratesReturn,nearPiratesExit,piratesExit} from '../models/pirates-treasure/layout.js';

for(const area of [...Object.keys(SOCIAL_ROOMS),'esplanade','village','park','fantasyland']){
 const location={area,room:area==='fantasyland'?'park':area};
 assert(roomLabel(location));
 assert.equal(!!travelRule(location,false),['esplanade','village','hotel-lobby'].includes(area));
 assert.equal(travelRule(location,true).rear,['fantasyland','small-world-imports','sir-mickeys','jungle-cruise-dock','pirates-treasure-room'].includes(area));
}
for(const invalid of [null,{}, {area:'__proto__',room:'__proto__'},{area:'hotel-lobby',room:'park'},{area:'esplanade',room:'emporium'}]){
 assert.equal(travelRule(invalid,false),null);
}
for(const [check,{x,z}] of [
 [nearLobbyEntry,lobbyReturn],[nearEmporiumEntry,emporiumEntry],[nearCaseysEntry,caseysReturn],
 [nearDragonWestEntry,dragonWestEntry],[nearGroundGallery,galleryStairReturn],[nearFireworksStair,fireworksGalleryReturn],
 [nearDock,dockReturn],[nearJungleDockExit,jungleDockExit],[nearPiratesPortal,piratesReturn],[nearPiratesExit,piratesExit]
])assert(check(x,z),check.name);
assert(facingCaseysExit(caseysExitGoals[0].x,caseysExitGoals[0].z,0));
const origin={x:0,z:0};
const p=freeMeetingPoint(origin,[],()=>true);
const q=freeMeetingPoint(origin,[{position:p}],point=>point.z>0);
assert(q&&q.z>0&&Math.hypot(q.x-p.x,q.z-p.z)>=.85);
assert.equal(freeMeetingPoint(origin,[],()=>false),null);
console.log('PASS friend admission, permitted rooms, public entrances and collision-safe meeting points');
