import {boxBlocks,circleBlocks} from "../../park-collision.js?v=2";
export const piratesRoom=Object.freeze({x:660,z:0,halfW:18,halfD:18,height:15});
export const piratesRoomId="pirates-treasure-room";
export const piratesSpawn=Object.freeze({x:660,z:10});
export const piratesExit=Object.freeze({x:660,z:12.45});
import {galleryTreasurePortal,galleryTreasureReturn,nearGalleryTreasure} from "../castle/gallery-portals.js?v=roof-portals1";
export const piratesPortal=galleryTreasurePortal;
export const piratesReturn=galleryTreasureReturn;
export const piratesChests=Object.freeze([
 {id:1,roman:"I",x:669.6,z:-1.55},{id:2,roman:"II",x:665.6,z:-6.75},{id:3,roman:"III",x:660,z:-8.4},{id:4,roman:"IV",x:654.4,z:-6.75},{id:5,roman:"V",x:650.4,z:-1.55}
].map(c=>Object.freeze({...c,r:1.83,yaw:Math.atan2(piratesRoom.x-c.x,1.6-c.z)})));
export const piratesFloorRadius=13.35;
export const nearPiratesPortal=nearGalleryTreasure;
export const nearPiratesExit=(x,z)=>Math.abs(x-piratesExit.x)<2.6&&z>10.65&&z<13.35;
export const piratesPortalBlocks=(x,z,pad=.34)=>boxBlocks(piratesPortal,x,z,pad);
export const piratesRoomBlocks=(x,z,pad=.34)=>Math.hypot(x-piratesRoom.x,z)>piratesFloorRadius-pad||piratesChests.some(c=>circleBlocks(c,x,z,pad));
export function nearestPiratesChest(p,range=3.45){
 if(!p||p.y>.55)return null;
 let best=null;for(const chest of piratesChests){const d=Math.hypot(p.x-chest.x,p.z-chest.z);if(d<=range&&d>chest.r-.2&&(!best||d<best.distance))best={...chest,distance:d};}return best;
}
export function piratesCameraRadius(x,z,alpha,beta,desired=10){
 const dx=Math.cos(alpha)*Math.sin(beta),dz=Math.sin(alpha)*Math.sin(beta);
 for(let r=.35;r<=desired;r+=.16){
   const X=x+dx*r,Z=z+dz*r;if(Math.hypot(X-piratesRoom.x,Z)>16.0||piratesChests.some(c=>circleBlocks(c,X,Z,.07)))return Math.max(.3,r-.18);
 }
 return desired;
}
export function drawPiratesMap(canvas,p,zoom=1,mini=false){
  const c=canvas.getContext("2d");if(!c)return;const w=canvas.width,h=canvas.height,s=Math.min(w,h)/31;
  const X=x=>w/2-(x-660)*s,Z=z=>h/2+z*s;
  c.clearRect(0,0,w,h);c.fillStyle="#125660";c.fillRect(0,0,w,h);c.fillStyle="#b19978";c.strokeStyle="#efca83";c.lineWidth=2;c.beginPath();c.arc(X(660),Z(0),piratesFloorRadius*s,0,Math.PI*2);c.fill();c.stroke();
  c.fillStyle="#503521";c.font="bold "+Math.max(10,s)+"px Georgia";c.textAlign="center";c.textBaseline="middle";
  for(const a of piratesChests){c.fillStyle="#684326";c.fillRect(X(a.x)-1.6*s,Z(a.z)-s,3.2*s,2*s);c.fillStyle="#f5cf83";c.fillText(a.roman,X(a.x),Z(a.z));}
  c.fillStyle="#f9d290";c.fillText("EXIT",X(piratesExit.x),Z(piratesExit.z));c.beginPath();c.arc(X(p.x),Z(p.z),Math.max(3,.44*s),0,Math.PI*2);c.fill();c.strokeStyle="#123b4c";c.stroke();
}
