// Isolated interior coordinate contracts shared with movement, camera, and maps.
// The existing game uses a flat player floor, so the scenic stair and central
// gallery overlook are carefully rail-blocked, never represented as walkable.
import {boxBlocks,circleBlocks} from '../../park-collision.js?v=2';
import {galleryPortalBoxes,galleryPortalBlocks,galleryJunglePortal,galleryTreasurePortal} from './gallery-portals.js?v=roof-portals1';
export const castleGalleryRoom={x:310,z:0,halfW:17,halfD:18,height:12.5};
export const castleGallerySpawn={x:310,z:12.0};
export const castleGalleryReturnFromCavern={x:322.4,z:-10.8};
export const dragonCavernRoom={x:365,z:0,halfW:18,halfD:15,height:12};
export const dragonCavernSpawn={x:365,z:8.5};
export const nearCastleGalleryExit=(x,z)=>Math.abs(x-castleGalleryRoom.x)<2.5&&z>14.65&&z<=17.1;
export const nearCastleGalleryRearExit=(x,z)=>x>323.5&&x<=326.2&&Math.abs(z+10.5)<2.3;
export const nearDragonCavernExit=(x,z)=>Math.abs(x-dragonCavernRoom.x)<2.5&&z>12.0&&z<=14.1;
export const galleryStair={x:0,z:-10.5,halfW:4.65,halfD:6.5};
export const galleryStairFlight=Object.freeze({startZ:-4.5,endZ:-14.1,landingZ:-16.70,halfWalk:3.93,steps:20,tread:.48,rise:.205,landingHeight:4.245});
export function galleryStairLane(x,z,pad=.34){
 return Math.abs(x-castleGalleryRoom.x)<=galleryStairFlight.halfWalk-pad&&z>=galleryStairFlight.landingZ&&z<=-4+pad;
}
// The actual flight is now a traversable stepped floor rather than a flat
// blocked prop. The rail footprint keeps players on the central treads.
export function castleGalleryFloorY(x,z){
 if(!galleryStairLane(x,z,.12)||z>galleryStairFlight.startZ)return 0;
 if(z<=galleryStairFlight.endZ)return galleryStairFlight.landingHeight;
 return Math.min(galleryStairFlight.steps,1+Math.floor((galleryStairFlight.startZ-z)/galleryStairFlight.tread))*galleryStairFlight.rise;
}
export const galleryOverlook={x:0,z:3.6,rx:4.55,rz:4.65};
export const galleryColumns=[-1,1].flatMap(s=>[-9.5,0,9.5].map(z=>({x:s*11.5,z,r:.91})));
export const galleryLecterns=[-1,1].flatMap(s=>[-3.3,6.8].map(z=>({x:s*14.0,z,halfW:.52,halfD:.58})));
export const dragonEnclosure={x:0,z:-7.60,halfW:11.9,halfD:7.15};
export function castleGalleryBlocks(x,z,pad=.34){
 const u=x-castleGalleryRoom.x,v=z-castleGalleryRoom.z;
 if(!Number.isFinite(u)||!Number.isFinite(v)||Math.abs(u)>castleGalleryRoom.halfW-.65-pad||Math.abs(v)>castleGalleryRoom.halfD-.65-pad)return true;
 return galleryPortalBlocks(x,z,pad)||(boxBlocks(galleryStair,u,v,pad)&&!galleryStairLane(x,z,pad))||((u-galleryOverlook.x)/(galleryOverlook.rx+pad))**2+((v-galleryOverlook.z)/(galleryOverlook.rz+pad))**2<1||galleryColumns.some(b=>circleBlocks(b,u,v,pad))||galleryLecterns.some(b=>boxBlocks(b,u,v,pad));
}
export function dragonCavernBlocks(x,z,pad=.34){
 const u=x-dragonCavernRoom.x,v=z-dragonCavernRoom.z;
 if(!Number.isFinite(u)||!Number.isFinite(v)||Math.abs(u)>dragonCavernRoom.halfW-1.0-pad||Math.abs(v)>dragonCavernRoom.halfD-.85-pad)return true;
 return boxBlocks(dragonEnclosure,u,v,pad);
}
function cameraRadius(room,x,z,alpha,desired,m=.72,limit=8.0){
 const u=x-room.x,v=z-room.z,dx=Math.cos(alpha),dz=Math.sin(alpha);let max=Math.min(limit,desired);
 if(Math.abs(dx)>.001)max=Math.min(max,(dx>0?room.halfW-m-u:-room.halfW+m-u)/dx);
 if(Math.abs(dz)>.001)max=Math.min(max,(dz>0?room.halfD-m-v:-room.halfD+m-v)/dz);
 return Math.max(.65,max);
}
function clipBoxRadius(x,z,dx,dz,box,radius){
 let lo=0,hi=radius;
 for(const [p,d,min,max] of [[x,dx,box.x-box.halfW-.18,box.x+box.halfW+.18],[z,dz,box.z-box.halfD-.18,box.z+box.halfD+.18]]){
  if(Math.abs(d)<.001){if(p<min||p>max)return radius;continue;}
  let a=(min-p)/d,b=(max-p)/d;if(a>b)[a,b]=[b,a];lo=Math.max(lo,a);hi=Math.min(hi,b);if(lo>hi)return radius;
 }return Math.max(.65,Math.min(radius,lo-.15));
}
function clipCircleRadius(x,z,dx,dz,c,radius){const px=x-c.x,pz=z-c.z,b=px*dx+pz*dz,h=b*b-(px*px+pz*pz-(c.r+.18)**2);if(h<0)return radius;const t=-b-Math.sqrt(h);return t>0?Math.max(.65,Math.min(radius,t-.15)):radius;}
export function castleGalleryCameraRadius(x,z,alpha,desired=8.0){const u=x-castleGalleryRoom.x,v=z-castleGalleryRoom.z,dx=Math.cos(alpha),dz=Math.sin(alpha);
 let r=cameraRadius(castleGalleryRoom,x,z,alpha,desired);
 if(!galleryStairLane(x,z,.12))r=clipBoxRadius(u,v,dx,dz,galleryStair,r);
 for(const p of galleryColumns)r=clipCircleRadius(u,v,dx,dz,p,r);
 for(const p of galleryPortalBoxes)r=clipBoxRadius(u,v,dx,dz,{...p,x:p.x-castleGalleryRoom.x,z:p.z-castleGalleryRoom.z},r);
 // View above the low balustrade is intentional; only stone columns/stairs
 // clip the camera, never the projected stained-glass light.
 return r;
}
export function dragonCavernCameraRadius(x,z,alpha,desired=8.0){const u=x-dragonCavernRoom.x,v=z-dragonCavernRoom.z,r=cameraRadius(dragonCavernRoom,x,z,alpha,desired,.95,8.0);return clipBoxRadius(u,v,Math.cos(alpha),Math.sin(alpha),dragonEnclosure,r);}
function drawInteriorMap(canvas,p,zoom,mini,room,isCavern){const c=canvas.getContext('2d');if(!c)return;const w=canvas.width,h=canvas.height,scale=Math.min(w/(room.halfW*2+4),h/(room.halfD*2+4))*(mini?1:Math.max(.92,Math.min(1.35,zoom||1)));
 const sx=x=>w/2-x*scale,sy=z=>h/2+z*scale;
 const rect=(x,z,W,D,color)=>{c.fillStyle=color;c.fillRect(sx(x+W/2),sy(z-D/2),W*scale,D*scale);};
 const dot=(x,z,r,color)=>{c.beginPath();c.ellipse(sx(x),sy(z),Math.max(2,r*scale),Math.max(2,r*scale),0,0,Math.PI*2);c.fillStyle=color;c.fill();};
 const text=(s,x,z,size=12)=>{c.font='bold '+(mini?12:size)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.strokeStyle='#242922';c.fillStyle='#fff1cc';c.lineWidth=2.2;const width=c.measureText(s).width,tx=Math.max(width/2+3,Math.min(w-width/2-3,sx(x))),ty=Math.max(8,Math.min(h-8,sy(z)));c.strokeText(s,tx,ty);c.fillText(s,tx,ty);};
 c.fillStyle=isCavern?'#263c39':'#4b3f48';c.fillRect(0,0,w,h);rect(0,0,room.halfW*2,room.halfD*2,isCavern?'#716e60':'#bba389');
 if(isCavern){rect(dragonEnclosure.x,dragonEnclosure.z,dragonEnclosure.halfW*2,dragonEnclosure.halfD*2,'#36564b');text(mini?'DRAGON':'DRAGON’S LAIR',0,-7.6,14);text(mini?'VIEWING':'VIEWING WALK',0,4.4,12);text(mini?'WEST EXIT':'WEST CASTLE EXIT',0,12.6,12);}
 else{rect(galleryStair.x,galleryStair.z,galleryStair.halfW*2,galleryStair.halfD*2,'#94816c');c.fillStyle='#655e5a';c.beginPath();c.ellipse(sx(galleryOverlook.x),sy(galleryOverlook.z),galleryOverlook.rx*scale,galleryOverlook.rz*scale,0,0,Math.PI*2);c.fill();for(const a of galleryColumns)dot(a.x,a.z,a.r,'#6e6358');for(const a of galleryLecterns)rect(a.x,a.z,a.halfW*2,a.halfD*2,'#755044');for(const [p,label] of [[galleryJunglePortal,'JUNGLE CRUISE'],[galleryTreasurePortal,'TREASURE ROOM']]){rect(p.x-room.x,p.z,p.halfW*2,p.halfD*2,'#94754e');text(label,p.x-room.x,p.z+2.3,11);}
 text('FIREWORKS STAIRS',0,-10.5,12);text('GALLERY',0,10.2,13);text(mini?'EXIT':'FANTASYLAND EXIT',11.1,-10.5,12);text('↓ DOWNSTAIRS',0,15.6,12);}
 dot(p.x-room.x,p.z-room.z,.50,'#f7dc8a');dot(p.x-room.x,p.z-room.z,.22,'#fff9df');
}
export const drawCastleGalleryMap=(canvas,p,zoom=1,mini=false)=>drawInteriorMap(canvas,p,zoom,mini,castleGalleryRoom,false);
export const drawDragonCavernMap=(canvas,p,zoom=1,mini=false)=>drawInteriorMap(canvas,p,zoom,mini,dragonCavernRoom,true);
