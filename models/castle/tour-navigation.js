// The public castle portal ends at the exterior boundary; moving through
// the arch uses an explicit room transition, never an out-of-bounds walk.
import {nearCastleGalleryExit,nearDragonCavernEntry,nearDragonCavernExit} from './interior-layout.js?v=1';
export const castleExteriorReturn={x:0,z:-64.8};
export function nearCastleEntrance(x,z){return Math.abs(x)<2.8&&z>=-69.15&&z<=-66.65;}
export function castleTourAction({active=null,available=false,gateOpened=false,position,otherIndoor=false}){
 if(!available||!gateOpened||otherIndoor||!position)return null;
 const {x,z}=position;
 if(active==='gallery'){
   if(nearDragonCavernEntry(x,z))return 'cavern';
   if(nearCastleGalleryExit(x,z))return 'outdoor';
   return null;
 }
 if(active==='cavern')return nearDragonCavernExit(x,z)?'gallery':null;
 return nearCastleEntrance(x,z)?'gallery':null;
}
