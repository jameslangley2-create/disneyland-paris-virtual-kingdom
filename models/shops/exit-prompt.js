// A return prompt is a door interaction, never a persistent room overlay.
// Heading is the avatar's Babylon yaw (+Z at zero), not camera orbit.
import {room as lobbyRoom,nearLobbyExit} from '../hotel-lobby/layout.js?v=map2';
import {emporiumRoom} from '../emporium/layout.js?v=vmk2';
import {storyRoom} from '../storybook/layout.js?v=price50';
import {boutiqueRoom,nearBoutiqueExit} from '../castle-boutique/layout.js?v=hall1';
import {disneyCoRoom,nearDisneyCoExit} from '../disney-co/layout.js?v=1';
import {candyRoom,nearCandyExit} from '../candy-palace/layout.js?v=1';
import {motorsRoom,nearMotorsExit} from '../motors/layout.js?v=motors1';
import {importsRoom,nearImportsExit} from '../small-world-imports/layout.js?v=1';
import {sirMickeysRoom,nearSirMickeysExit} from '../sir-mickeys/layout.js?v=boutique-paris-0050';
import {castleGalleryRoom,dragonCavernRoom,nearCastleGalleryExit,nearCastleGalleryRearExit,nearDragonCavernExit} from '../castle/interior-layout.js?v=roof-portals1';
import {jungleDockRoom,nearJungleDockExit} from '../jungle-cruise/dock-layout.js?v=roof-portals1';
import {piratesRoom,nearPiratesExit} from '../pirates-treasure/layout.js?v=roof-portals1';
import {caseysExitGoals,facingCaseysExit} from '../caseys/layout.js?v=photoref1';
const front=(room,z,approach,near)=>({door:{x:room.x,z},approach:{x:room.x,z:approach,yaw:0},near});
const centered=(room,min,max,width)=>(x,z)=>Math.abs(x-room.x)<width&&z>=min&&z<=max;
export const exitDoors=Object.freeze({
 'hotel-lobby':[front(lobbyRoom,10.4,8.25,nearLobbyExit)],
 emporium:[front(emporiumRoom,8.4,7.2,centered(emporiumRoom,6.35,8.1,2.45))],
 storybook:[front(storyRoom,8.2,6.7,centered(storyRoom,5.8,7.3,2.45))],
 boutique:[front(boutiqueRoom,8.4,7.3,nearBoutiqueExit)],
 disneyCo:[front(disneyCoRoom,8.5,7.3,nearDisneyCoExit)],
 candy:[front(candyRoom,8.6,7.0,nearCandyExit)],
 motors:[front(motorsRoom,12.15,10,nearMotorsExit)],
 imports:[front(importsRoom,14.1,9,nearImportsExit)],
 sirMickeys:[front(sirMickeysRoom,12.3,10,nearSirMickeysExit)],
 'castle-gallery':[front(castleGalleryRoom,17.4,15.5,nearCastleGalleryExit),{door:{x:326.4,z:-10.5},approach:{x:324.8,z:-10.5,yaw:Math.PI/2},near:nearCastleGalleryRearExit}],
 'castle-cavern':[front(dragonCavernRoom,14.45,13,nearDragonCavernExit)],
 'jungle-cruise-dock':[front(jungleDockRoom,16.6,15.2,nearJungleDockExit)],
 'pirates-treasure-room':[front(piratesRoom,13.45,12.45,nearPiratesExit)]
});
export function facingDoor(x,z,yaw,door,near){
 if(![x,z,yaw].every(Number.isFinite)||!near(x,z))return false;
 const dx=door.x-x,dz=door.z-z,d=Math.hypot(dx,dz);
 // About 50 degrees of forgiving approach; never sideways or back-facing.
 return d>.001&&(Math.sin(yaw)*dx+Math.cos(yaw)*dz)/d>=.64;
}
export function facingRoomExit(id,p,yaw){
 if(!p)return false;
 if(id==='caseys')return facingCaseysExit(p.x,p.z,yaw);
 return (exitDoors[id]||[]).some(d=>facingDoor(p.x,p.z,yaw,d.door,d.near));
}
// Explicit social travel uses the proper exit pose before invoking the same
// normal room transition. The manual prompt never gains a bypass.
export function roomExitPose(id){return id==='caseys'?{...caseysExitGoals[0],yaw:0}:exitDoors[id]?.[0]?.approach??null;}
