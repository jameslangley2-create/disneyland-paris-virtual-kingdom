import {promenadeLampLayout} from '../../park-collision.js?v=station-immersion2';
import {townLamps} from '../town-square/layout.js?v=station-immersion2';
// Both playable stations use the same train model. Exact visual and movement
// coordinates are exported together, so a stair never becomes an invisible
// teleporter or an unguarded drop from the platform. The existing park
// entrances, castle axis and Small World arrival/exit routes stay open.
const freeze=Object.freeze;
const p=(x,z,y=0,yaw=Math.PI)=>freeze({x,y,z,yaw});
const box=(minX,maxX,minZ,maxZ)=>freeze({minX,maxX,minZ,maxZ});
const middle=5.88*16/33;
const first=freeze({...box(-12.65,-10.85,15.5,21.1),axis:'z',from:21.1,to:15.5,steps:16,startY:0,endY:middle});
const second=freeze({...box(-9.65,-7.55,15.5,21.1),axis:'z',from:15.5,to:21.1,steps:17,startY:middle,endY:5.88});
const courtLanding=freeze({...box(-12.65,-7.55,13.95,15.5),floor:middle});
const main=freeze({
 id:'main-street',theme:'victorian',floor:5.88,platform:box(-10.45,-7.35,21.1,24.12),
 // Two comfortable flights and a turning landing deliberately occupy only
 // the free strip east of Minnie's existing x[-22.2,-13] encounter pad.
 // All character actors, queue rails and photo access remain untouched.
 stair:first,stairs:freeze([first,second]),landing:courtLanding,
 train:freeze({x:-2.64,z:25.82,y:4.91,yaw:Math.PI/2,minX:-15.5,maxX:15.5,gauge:1.72}),
 conductor:p(-9.8,23.43,5.88,Math.PI),board:p(-9.25,22.24,5.88,0),
 arrival:p(-8.05,21.42,5.88,4.1854457532),radius:2.10,
 groundEntry:p(-11.65,22.12,0,Math.PI),
 landingWest:p(-11.65,14.72,middle,Math.PI/2),landingEast:p(-8.60,14.72,middle,0),top:p(-8.60,21.72,5.88,0),
 waySign:freeze({x:-11.65,z:21.63,halfSpacing:1.02,facingNorth:true})
});
// Shift only the stairs into the open promenade: the previous x=-69
// landing directly faced the Imports north wall and collapsed the follow
// camera to 0.9m. Platform, rolling stock, conductor and shop stay put.
const rearFlight=freeze({...box(-62.1,-58.9,-103.26,-101.28),axis:'z',from:-103.26,to:-101.28,steps:6,startY:0,endY:1.02});
const fantasy=freeze({
 id:'fantasyland',theme:'storybook',floor:1.02,platform:box(-76.3,-54.9,-101.28,-97.12),
 stair:rearFlight,stairs:freeze([rearFlight]),landing:null,
 train:freeze({x:-66,z:-95.42,y:.08,yaw:Math.PI/2,minX:-76.8,maxX:-54.4,gauge:1.72}),
 conductor:p(-73.1,-98.04,1.02,Math.PI),
 board:p(-72.4,-99.32,1.02,0),arrival:p(-59.0,-99.8,1.02,Math.PI*1.25),
 radius:2.10,groundEntry:p(-60.5,-103.72,0,0),top:p(-60.5,-100.9,1.02,0),
 waySign:freeze({x:-63.25,z:-103.40,halfSpacing:.55,facingNorth:false}),
 // Decorative building is outside the original public Small World bounds;
 // it cannot widen the playable zone. Tracks and back fence are closed.
 building:box(-76.6,-54.7,-93.38,-90.05)
});
export const RAILROAD_PLATFORM_STATIONS=freeze([main,fantasy]);
export const platformStation=id=>RAILROAD_PLATFORM_STATIONS.find(s=>s.id===id)||null;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const contains=(b,x,z,pad=0)=>x>=b.minX-pad&&x<=b.maxX+pad&&z>=b.minZ-pad&&z<=b.maxZ+pad;
const rectDistance=(b,x,z)=>Math.hypot(Math.max(b.minX-x,x-b.maxX,0),Math.max(b.minZ-z,z-b.maxZ,0));
export const railroadSurfaceRects=s=>[s.platform,...s.stairs,...(s.landing?[s.landing]:[])];
export function railroadStationAt(x,z,pad=0){return RAILROAD_PLATFORM_STATIONS.find(s=>railroadSurfaceRects(s).some(b=>contains(b,x,z,pad)))||null;}
export function railroadFloorY(x,z){
 const s=railroadStationAt(x,z);if(!s)return 0;
 if(contains(s.platform,x,z))return s.floor;
 if(s.landing&&contains(s.landing,x,z))return s.landing.floor;
 const a=s.stairs.find(b=>contains(b,x,z));if(!a)return 0;const t=(a.axis==='x'?x:z)-a.from,run=a.to-a.from;return a.startY+(a.endY-a.startY)*clamp(Math.floor(t/run*a.steps)+1,0,a.steps)/a.steps;
}
export const railroadPlatformLevel=(s,x,z)=>!!s&&contains(s.platform,x,z);
export const railroadConductorNear=(s,position)=>!!s&&railroadPlatformLevel(s,position.x,position.z)&&Math.abs(position.y-s.floor)<.16&&Math.hypot(position.x-s.conductor.x,position.z-s.conductor.z)<=s.radius;
const line=(x0,z0,x1,z1)=>freeze({x0,z0,x1,z1});
const guardsMain=freeze([
 // Flight sides, continuous around the turned landing. Both entrances
 // and the shared turn are intentionally open.
 line(first.minX,first.minZ,first.minX,first.maxZ),
 line(first.maxX,first.minZ,first.maxX,first.maxZ),
 line(second.minX,second.minZ,second.minX,second.maxZ),
 line(second.maxX,second.minZ,second.maxX,second.maxZ),
 line(first.maxX,first.minZ,second.minX,second.minZ),
 line(courtLanding.minX,courtLanding.minZ,courtLanding.maxX,courtLanding.minZ),
 line(courtLanding.minX,courtLanding.minZ,courtLanding.minX,courtLanding.maxZ),
 line(courtLanding.maxX,courtLanding.minZ,courtLanding.maxX,courtLanding.maxZ),
 line(main.platform.minX,main.platform.minZ,second.minX,main.platform.minZ),
 line(second.maxX,main.platform.minZ,main.platform.maxX,main.platform.minZ),
 line(main.platform.minX,main.platform.minZ,main.platform.minX,main.platform.maxZ),
 line(main.platform.maxX,main.platform.minZ,main.platform.maxX,main.platform.maxZ),
 line(main.platform.minX,main.platform.maxZ,main.platform.maxX,main.platform.maxZ)
]);
const guardsFantasy=freeze([
 line(fantasy.platform.minX,fantasy.platform.minZ,fantasy.stair.minX,fantasy.platform.minZ),
 line(fantasy.stair.maxX,fantasy.platform.minZ,fantasy.platform.maxX,fantasy.platform.minZ),
 line(fantasy.stair.minX,fantasy.stair.minZ,fantasy.stair.minX,fantasy.stair.maxZ),
 line(fantasy.stair.maxX,fantasy.stair.minZ,fantasy.stair.maxX,fantasy.stair.maxZ),
 line(fantasy.platform.minX,fantasy.platform.minZ,fantasy.platform.minX,fantasy.platform.maxZ),
 line(fantasy.platform.maxX,fantasy.platform.minZ,fantasy.platform.maxX,fantasy.platform.maxZ),
 line(fantasy.platform.minX,fantasy.platform.maxZ,fantasy.platform.maxX,fantasy.platform.maxZ)
]);
export const railroadGuardLines=id=>id==='main-street'?guardsMain:guardsFantasy;
function lineDistance(l,x,z){const dx=l.x1-l.x0,dz=l.z1-l.z0,t=clamp(((x-l.x0)*dx+(z-l.z0)*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-l.x0-dx*t,z-l.z0-dz*t);}
export const fantasyTrackFootprint=box(-76.8,-54.4,-97.12,-93.25);
export function railroadStationBlocks(id,x,z,pad=.34){
 const s=platformStation(id);if(!s)return false;
 if(id==='fantasyland'&&rectDistance(fantasyTrackFootprint,x,z)<pad)return true;
 if(railroadGuardLines(id).some(l=>lineDistance(l,x,z)<pad+.05))return true;
 const {x:signX,z:signZ,halfSpacing:post}=s.waySign;
 if([-post,post].some(d=>Math.hypot(x-signX-d,z-signZ)<pad+.08))return true;
 return Math.hypot(x-s.conductor.x,z-s.conductor.z)<.38+pad;
}
// The guards are physical, plus a swept step rule denies any accidental
// height snap from outside a stair or platform. Axis movement can cross two
// treads at full sprint (.5m) but cannot vault sideways over a guard.
export function railroadStepBlocked(id,from,to){
 const s=platformStation(id);if(!s)return false;
 if(railroadStationBlocks(id,to.x,to.z))return true;
 const a=railroadFloorY(from.x,from.z),b=railroadFloorY(to.x,to.z),start=railroadStationAt(from.x,from.z),end=railroadStationAt(to.x,to.z);
 if(!start&&!end)return false;
 if(Math.abs(a-b)>.40)return true;
 if(start!==end&&Math.max(a,b)>.36)return true;
 return false;
}
export function railroadCameraActive(id,x,z){
 const s=platformStation(id);if(!s)return false;
 return railroadSurfaceRects(s).some(b=>rectDistance(b,x,z)<3.2);
}
export function railroadCameraOccludes(id,x,y,z,pad=.18){
 const s=platformStation(id);if(!s)return false;
 // The station-specific camera must not revive the old service-strip
 // view merely because its stair temporarily owns the follow boom.
 if(id==='main-street'){
  if(Math.abs(x)>31.60-pad)return true;
  if(z>32.20&&z<44.6&&Math.abs(x)>16.8-pad)return true;
  // The existing Main Street Transportation Co. occupies the western
  // Town Square corner beside the staircase approach.
  if(y<12&&x>-33.50-pad&&x<-25.35+pad&&z>24.40-pad&&z<34.90+pad)return true;
  if(y<4.6+pad&&promenadeLampLayout.some(l=>Math.hypot(x-l.x,z-l.z)<l.r+pad))return true;
  if(y<4.1+pad&&townLamps.some(l=>Math.hypot(x-l.x,z-l.z)<l.r+pad))return true;
 }else if(x<-77.72+pad||z>-93.28-pad)return true;
 const sign=s.waySign,main=id==='main-street',signHeight=main?4.45:2.4,letterHeight=main?4.10:2.15;
 if(y<signHeight+pad&&[-sign.halfSpacing,sign.halfSpacing].some(dx=>Math.hypot(x-sign.x-dx,z-sign.z)<.085+pad))return true;
 if(Math.abs(z-sign.z)<.08+pad&&Math.abs(x-sign.x)<1.13+pad&&Math.abs(y-letterHeight)<.34+pad)return true;
 const floor=railroadFloorY(x,z);
 if(floor>0&&y<floor+.07+pad)return true;
 if(railroadGuardLines(id).some(l=>lineDistance(l,x,z)<pad+.04)&&y>=floor-.05&&y<floor+1.08+pad)return true;
 // The actual locomotive, tender and coach are alongside the rail edge.
 if(x>s.train.x-9.0-pad&&x<s.train.x+9.0+pad&&Math.abs(z-s.train.z)<1.47+pad&&y>s.train.y+.19-pad&&y<s.train.y+4.35+pad)return true;
 if(id==='fantasyland'&&contains(s.building,x,z,pad)&&y<5.30+pad)return true;
 return false;
}
// Wire positions remain within the existing verified indoor/outdoor RPC
// range. Above 3.1m the main platform is exclusive floor space, with no
// guest walk underneath. Lift the valid wire height back to the authored
// floor for updated clients; all ordinary outdoor/indoor coords are unchanged.
export function railroadSocialHeight(x,z,y){
 const floor=railroadFloorY(x,z);return floor>3.0&&Math.abs(floor-y)<.20?3.0:y;
}
export function railroadWorldHeight(x,z,wireY){
 const floor=railroadFloorY(x,z);return floor>3.0&&wireY>=2.97&&wireY<=3.1?floor:wireY;
}
