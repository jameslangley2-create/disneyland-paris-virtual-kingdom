// Explicit, shared, public spaces only. Interior identities come from room
// state, not coordinate guessing: the rooftop has its own scene/coordinates.
// Keep these envelopes in sync with vk_private.social_valid_position.
import {castleGalleryFloorY} from '../models/castle/interior-layout.js?v=roof-portals1';
import {rooftopFloor} from '../models/fireworks/lobby-layout.js?v=walk1';
import {sirMickeysRoom} from '../models/sir-mickeys/layout.js?v=boutique-paris-0050';
import {importsRoom} from '../models/small-world-imports/layout.js?v=1';
import {motorsRoom} from '../models/motors/layout.js?v=motors1';
import {jungleDockWalks} from '../models/jungle-cruise/dock-layout.js?v=roof-portals1';
import {railroadFloorY} from '../models/railroad/station-layout.js?v=station-immersion1';
const box=(x,z,halfW,halfD,maxY=3.1)=>Object.freeze({minX:x-halfW,maxX:x+halfW,minZ:z-halfD,maxZ:z+halfD,maxY});
export const SOCIAL_ROOMS=Object.freeze({
 'hotel-lobby':box(160,0,12.8,11),
 'caseys':box(210,0,10.8,10),
 'storybook':box(260,0,8.5,8.6),
 'castle-gallery':box(310,0,17,18,4.25),
 'castle-cavern':box(365,0,18,15),
 'emporium':box(440,0,10,9),
 'boutique':box(500,0,10,9),
 'disney-co':box(550,0,10,9),
 'candy-palace':box(600,0,10,9),
 'motors':box(motorsRoom.x,motorsRoom.z,motorsRoom.halfW,motorsRoom.halfD),
 'sir-mickeys':box(sirMickeysRoom.x,sirMickeysRoom.z,sirMickeysRoom.halfW,sirMickeysRoom.halfD),
 'small-world-imports':box(importsRoom.x,importsRoom.z,importsRoom.halfW,importsRoom.halfD),
 'pirates-treasure-room':box(660,0,13.35,13.35,4),
 'jungle-cruise-dock':box(730,0,20,19,3.1),
 'fireworks-rooftop':Object.freeze({minX:-9.5,maxX:9.5,minZ:-8.33,maxZ:4.83,maxY:3.1})
});
export const knownRoom=room=>typeof room==='string'&&Object.hasOwn(SOCIAL_ROOMS,room);
export const roomForWorld=world=>world?.jungleDock?.inside?'jungle-cruise-dock':world?.pirates?.inside?'pirates-treasure-room':world?.castleTour?.active==='gallery'?'castle-gallery':world?.castleTour?.active==='cavern'?'castle-cavern':world?.lobby?.inside?'hotel-lobby':world?.caseys?.inside?'caseys':world?.storybook?.inside?'storybook':world?.emporium?.inside?'emporium':world?.boutique?.inside?'boutique':world?.disneyCo?.inside?'disney-co':world?.candy?.inside?'candy-palace':world?.motors?.inside?'motors':world?.imports?.inside?'small-world-imports':world?.sirMickeys?.inside?'sir-mickeys':null;
export const maxSocialY=zone=>knownRoom(zone)?SOCIAL_ROOMS[zone].maxY:3.1;
export function inSocialRoom(p,room){
 const b=knownRoom(room)?SOCIAL_ROOMS[room]:null;
 return !!b&&!!p&&[p.x,p.y,p.z].every(Number.isFinite)&&(room!=='pirates-treasure-room'||Math.hypot(p.x-660,p.z)<=13.55)&&(room!=='jungle-cruise-dock'||jungleDockWalks(p.x,p.z,0))&&p.x>=b.minX&&p.x<=b.maxX&&p.z>=b.minZ&&p.z<=b.maxZ&&p.y>=0&&p.y<=b.maxY;
}
export function socialGroundY(zone,x,z){
 if(zone==='fireworks-rooftop')return rooftopFloor(x,z);
 if(zone==='castle-gallery')return castleGalleryFloorY(x,z);
 if(zone==='park'||zone==null)return railroadFloorY(x,z);
 return 0;
}
export const socialAvatarScale=zone=>zone==='fireworks-rooftop'?.73:1;

// Swept circular body test. A local guest already overlapping a peer may
// always walk out (e.g. two simultaneous arrivals at the shop spawn).
// A normal move cannot pass through the occupied disk even if its endpoint
// lands beyond the other player. Caller resolves axes separately to slide.
export function peerBlocksStep(from,to,peer,radius=.70){
 if(!from||!to||!peer||![from.x,from.y,from.z,to.x,to.y,to.z,peer.x,peer.y,peer.z,radius].every(Number.isFinite)||radius<=0)return false;
 // Only guests sharing the same floor/body-height envelope collide.
 if(Math.min(from.y,to.y)-peer.y>1.5||peer.y-Math.max(from.y,to.y)>1.5)return false;
 const fx=from.x-peer.x,fz=from.z-peer.z,tx=to.x-peer.x,tz=to.z-peer.z,dx=tx-fx,dz=tz-fz,d2=fx*fx+fz*fz,r2=radius*radius,end2=tx*tx+tz*tz;
 const length2=dx*dx+dz*dz;
 if(length2<1e-10)return false;
 if(d2<r2){
  // Strictly escaping, never move deeper or tunnel across the peer centre.
  return end2<d2-1e-8 || fx*dx+fz*dz<-1e-8;
 }
 const t=Math.max(0,Math.min(1,-(fx*dx+fz*dz)/length2));
 return (fx+t*dx)**2+(fz+t*dz)**2<r2-1e-8;
}

// Guests sharing an entrance can otherwise occupy exactly the same point.
// Only step aside on arrival, on the current floor and over walkable ground.
export function freeArrival(room,origin,peers,blocked){
 if(!knownRoom(room)||!inSocialRoom(origin,room)||typeof blocked!=='function')return null;
 const bodies=peers.map(p=>p.position).filter(p=>Math.abs(p.y-origin.y)<1.5);
 if(!bodies.some(p=>Math.hypot(p.x-origin.x,p.z-origin.z)<.28))return null;
 const spacing=1.08*socialAvatarScale(room);
 for(const [dx,dz] of [[1,0],[-1,0],[0,-1],[0,1],[1,-1],[-1,-1],[1,1],[-1,1],[2,0],[-2,0]]){
  let candidate=null;
  for(let i=1;i<=8;i++){
   const x=origin.x+dx*spacing*i/8,z=origin.z+dz*spacing*i/8,y=socialGroundY(room,x,z);
   if(!inSocialRoom({x,y,z},room)||Math.abs(y-origin.y)>.08||blocked(x,z)){candidate=null;break;}
   candidate={x,y,z};
  }
  if(candidate&&bodies.every(p=>Math.hypot(p.x-candidate.x,p.z-candidate.z)>=spacing*.85))return candidate;
 }
 return null;
}
