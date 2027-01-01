// Route graph for the first two existing playable lands. This is client
// scenery/transport, not a new entitlement, economy, or multiplayer zone.
const point=(x,z,yaw=Math.PI)=>Object.freeze({x,y:0,z,yaw});
const main=Object.freeze({
 id:'main-street',zone:'main-street',name:'Main Street Station',land:'Main Street, U.S.A.',available:true,
 board:point(-8.35,24.85),arrival:point(-7.75,22.75,1.69),radius:2.65,
 // Reuse the grade-level Town Square entrance of the existing elevated
 // station. Its decorative high track is not a walkable floor.
 platform:Object.freeze({x:-10.2,z:26.65,existing:true}),theme:'victorian'
});
const fantasy=Object.freeze({
 id:'fantasyland',zone:'fantasyland',name:'Fantasyland Station',land:'Fantasyland',available:true,
 board:point(-67,-99.70),arrival:point(-67,-100.35,1.18),radius:2.7,
 // Inside the existing Small World promenade envelope. The north boundary
 // stays closed; the station face looks toward the promenade, not a new land.
 platform:Object.freeze({x:-67,z:-96,halfW:2.25,halfD:1.75,frontZ:-97.75,yaw:Math.PI}),theme:'storybook'
});
const closed=(id,name,land)=>Object.freeze({id,zone:id,name,land,available:false});
export const RAILROAD_STATIONS=Object.freeze([main,fantasy,closed('frontierland','Frontierland Station','Frontierland'),closed('discoveryland','Discoveryland Station','Discoveryland')]);
export const RAILROAD_STATION_BY_ID=Object.freeze(Object.fromEntries(RAILROAD_STATIONS.map(s=>[s.id,s])));
const route=(from,to,scenery)=>Object.freeze({id:from.id+'-to-'+to.id,from:from.id,to:to.id,fromZone:from.zone,toZone:to.zone,scenery,travelSeconds:8.6,tunnelStart:6.65,fadeStart:7.45});
export const RAILROAD_ROUTES=Object.freeze([route(main,fantasy,'gardens'),route(fantasy,main,'woodland')]);
export const railroadStation=id=>typeof id==='string'&&Object.hasOwn(RAILROAD_STATION_BY_ID,id)?RAILROAD_STATION_BY_ID[id]:null;
export function railroadRoute(from,to){return RAILROAD_ROUTES.find(r=>r.from===from&&r.to===to)||null;}
export function railroadDestinations(from){return RAILROAD_STATIONS.filter(s=>s.id!==from).map(s=>({...s,route:railroadRoute(from,s.id),available:!!railroadRoute(from,s.id)}));}
export function nearRailroadStation(position,zone,gateOpened){
 if(!gateOpened||!position||![position.x,position.y,position.z].every(Number.isFinite)||Math.abs(position.y)>.12)return null;
 const s=RAILROAD_STATIONS.find(s=>s.available&&s.zone===zone);
 return s&&Math.hypot(position.x-s.board.x,position.z-s.board.z)<=s.radius?s:null;
}
// Solid pavilion footprint, never the board marker or arrival walkway.
export function railroadPavilionBlocks(x,z,pad=.34){
 const p=fantasy.platform;return Math.hypot(Math.max(Math.abs(x-p.x)-p.halfW,0),Math.max(Math.abs(z-p.z)-p.halfD,0))<pad;
}
export const activeRailroadStation=zone=>RAILROAD_STATIONS.find(s=>s.available&&s.zone===zone)||null;
export function railroadCameraRadius(x,z,alpha,beta,desired){
 const dx=Math.cos(alpha)*Math.sin(beta),dz=Math.sin(alpha)*Math.sin(beta);
 for(let r=.5;r<desired;r+=.18)if(railroadPavilionBlocks(x+dx*r,z+dz*r,.19))return Math.max(.85,r-.30);
 return desired;
}
