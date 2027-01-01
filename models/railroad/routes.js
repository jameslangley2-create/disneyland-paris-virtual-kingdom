// Route graph for the first two existing playable lands. This is client
// scenery/transport, not a new entitlement, economy, or multiplayer zone.
import {platformStation,railroadConductorNear,railroadStationBlocks,railroadCameraOccludes} from './station-layout.js?v=station-immersion1';
const station=(id,name,land,zone)=>{const spec=platformStation(id);return Object.freeze({...spec,id,zone,name,land,available:true});};
const main=station('main-street','Main Street Station','Main Street, U.S.A.','main-street');
const fantasy=station('fantasyland','Fantasyland Station','Fantasyland','fantasyland');
const closed=(id,name,land)=>Object.freeze({id,zone:id,name,land,available:false});
export const RAILROAD_STATIONS=Object.freeze([main,fantasy,closed('frontierland','Frontierland Station','Frontierland'),closed('discoveryland','Discoveryland Station','Discoveryland')]);
export const RAILROAD_STATION_BY_ID=Object.freeze(Object.fromEntries(RAILROAD_STATIONS.map(s=>[s.id,s])));
const route=(from,to,scenery)=>Object.freeze({id:from.id+'-to-'+to.id,from:from.id,to:to.id,fromZone:from.zone,toZone:to.zone,scenery,travelSeconds:8.6,tunnelStart:6.65,fadeStart:7.45});
export const RAILROAD_ROUTES=Object.freeze([route(main,fantasy,'gardens'),route(fantasy,main,'woodland')]);
export const railroadStation=id=>typeof id==='string'&&Object.hasOwn(RAILROAD_STATION_BY_ID,id)?RAILROAD_STATION_BY_ID[id]:null;
export function railroadRoute(from,to){return RAILROAD_ROUTES.find(r=>r.from===from&&r.to===to)||null;}
export function railroadDestinations(from){return RAILROAD_STATIONS.filter(s=>s.id!==from).map(s=>({...s,route:railroadRoute(from,s.id),available:!!railroadRoute(from,s.id)}));}
export function nearRailroadStation(position,zone,gateOpened){
 if(!gateOpened||!position||![position.x,position.y,position.z].every(Number.isFinite))return null;
 const s=RAILROAD_STATIONS.find(s=>s.available&&s.zone===zone);
 return s&&railroadConductorNear(s,position)?s:null;
}
export function railroadPavilionBlocks(x,z,pad=.34){return railroadStationBlocks('fantasyland',x,z,pad);}
export const activeRailroadStation=zone=>RAILROAD_STATIONS.find(s=>s.available&&s.zone===zone)||null;
export function railroadCameraRadius(x,z,alpha,beta,desired,id='fantasyland',targetY=1.5){
 const dx=Math.cos(alpha)*Math.sin(beta),dz=Math.sin(alpha)*Math.sin(beta),dy=Math.cos(beta);
 // The low staircase approach faces away from the old rail deck first.
 // Keep its rearward camera park-side of the iron deck, then naturally
 // release the boom as the guest climbs. Side orbits stay user controlled.
 if(id==='main-street'&&targetY<4.6&&Math.abs(x-main.groundEntry.x)<1.1&&z>=15.0&&z<23.0&&dz>.45){
  const weight=Math.min(1,Math.max(0,(dz-.45)/.43));
  const cap=Math.max(5.25,(24.35-z)/dz);desired=Math.min(desired,desired+(Math.min(desired,cap)-desired)*weight);
 }
 for(let r=.35;r<desired;r+=.13)if(railroadCameraOccludes(id,x+dx*r,targetY+dy*r,z+dz*r,.17))return Math.max(.55,r-.24);
 return desired;
}
