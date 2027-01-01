// Real Paris circulation: upstairs from the ground-floor stair; subterranean
// dragon entrance from the western path. They are independent attractions.
import {nearCastleGalleryExit,nearCastleGalleryRearExit,nearDragonCavernExit} from './interior-layout.js?v=roof-portals1';
import {nearGroundGallery,nearDragonWestEntry} from './ground-layout.js?v=hall1';
export const castleExteriorReturn={x:0,z:-64.8};
export function nearCastleEntrance(x,z){return Math.abs(x)<2.8&&z>=-69.15&&z<=-66.65;}
export function castleTourAction({active=null,available=false,gateOpened=false,position,otherIndoor=false,walkThrough=true}){
 if(!available||!gateOpened||otherIndoor||!position)return null;
 const {x,z}=position;
 if(active==='gallery')return nearCastleGalleryExit(x,z)||nearCastleGalleryRearExit(x,z)?'outdoor':null;
 if(active==='cavern')return nearDragonCavernExit(x,z)?'outdoor':null;
 if(!walkThrough)return nearCastleEntrance(x,z)?'gallery':null;
 if(nearGroundGallery(x,z))return 'gallery';
 return nearDragonWestEntry(x,z)?'cavern':null;
}
