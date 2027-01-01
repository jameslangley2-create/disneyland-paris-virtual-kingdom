// Shared dock navigation. The guest moves over physical plank decks and
// a small tropical landing; the surrounding water is scenic and blocked.
import {boxBlocks,circleBlocks} from "../../park-collision.js?v=2";
import {galleryJunglePortal,galleryJungleReturn,nearGalleryJungle} from "../castle/gallery-portals.js?v=roof-portals1";
export const dock=galleryJunglePortal;
export const dockReturn=galleryJungleReturn;
export const nearDock=nearGalleryJungle;
export const dockBlocks=(x,z,pad=.34)=>boxBlocks(dock,x,z,pad);
export const jungleDockRoom=Object.freeze({x:730,z:0,halfW:20,halfD:19,height:14});
export const jungleDockId="jungle-cruise-dock";
export const jungleDockSpawn=Object.freeze({x:730,z:13.4});
export const jungleDockExit=Object.freeze({x:730,z:15.2});
export const jungleBoarding=Object.freeze({x:739.15,z:-1.35});
export const jungleDockDecks=Object.freeze([
 Object.freeze({id:"landing",x:730,z:12.2,halfW:9.5,halfD:4.5}),
 Object.freeze({id:"rope-bridge",x:730,z:5.7,halfW:2.05,halfD:3.55}),
 Object.freeze({id:"wharf",x:730,z:-2.1,halfW:11.1,halfD:4.75}),
 Object.freeze({id:"upper-dock",x:730,z:-10.0,halfW:8.7,halfD:3.25}),
 Object.freeze({id:"gangway",x:741.65,z:-1.35,halfW:.85,halfD:1.05})
]);
export const jungleDockBuildings=Object.freeze([
 {id:"dispatch-office",x:724.9,z:-8.6,halfW:3.65,halfD:3.15},
 {id:"watch-tower",x:735.2,z:-8.6,halfW:3.2,halfD:3.15},
 {id:"booking-crates",x:721.2,z:1.45,halfW:.64,halfD:.62},
 {id:"supply-casks",x:739.6,z:-5.85,halfW:.61,halfD:.60},
 {id:"landing-sign",x:724.4,z:10.6,halfW:1.51,halfD:.36},
 {id:"board-sign",x:740.3,z:-3.5,halfW:.25,halfD:.25},
 {id:"exit-sign-left",x:726.6,z:15.4,halfW:1.42,halfD:.28},{id:"exit-sign-right",x:733.4,z:15.4,halfW:1.42,halfD:.28}
]);
export const jungleDockStaff=Object.freeze([
 {id:"mara",name:"Mara",x:733.6,z:12.1,r:.57,yaw:Math.PI,gender:"female",skin:"#b97a52",hair:"#3a2822",hairStyle:"bob",eyes:"brown"},
 {id:"arthur",name:"Arthur",x:726.75,z:-.55,r:.57,yaw:0,gender:"male",skin:"#efc9a3",hair:"#50392c",hairStyle:"classic",eyes:"hazel"},
 {id:"louis",name:"Louis",x:738.3,z:-3.1,r:.57,yaw:0,gender:"male",skin:"#896247",hair:"#2b2422",hairStyle:"classic",eyes:"brown"}
].map(Object.freeze));
function deckContains(deck,x,z,pad){return Math.abs(x-deck.x)<=deck.halfW-pad&&Math.abs(z-deck.z)<=deck.halfD-pad;}
export function jungleDockWalks(x,z,pad=.34){
 // Slight overlap of plank platforms and bridge prevents artificial seam
 // gates. At each seam, conservative samples preserve the guest radius.
 const inside=(a,b)=>jungleDockDecks.some(d=>Math.abs(a-d.x)<=d.halfW&&Math.abs(b-d.z)<=d.halfD);
 if(!inside(x,z))return false;
 for(let i=0;i<8;i++){const a=i*Math.PI/4;if(!inside(x+Math.cos(a)*pad,z+Math.sin(a)*pad))return false;}
 return true;
}
export function jungleRoomBlocks(x,z,pad=.34){
 return !jungleDockWalks(x,z,pad)||jungleDockBuildings.some(d=>boxBlocks(d,x,z,pad))||jungleDockStaff.some(d=>circleBlocks(d,x,z,pad));
}
export const nearJungleDockExit=(x,z)=>Math.abs(x-jungleDockExit.x)<2.45&&z>14.1&&z<16.6;
export const nearJungleBoarding=(x,z)=>Math.abs(x-jungleBoarding.x)<1.65&&Math.abs(z-jungleBoarding.z)<1.8;
export function jungleDockCameraRadius(x,z,alpha,beta,desired=12){
 let dx=Math.cos(alpha)*Math.sin(beta),dz=Math.sin(alpha)*Math.sin(beta);
 for(let r=.4;r<=desired;r+=.18){const a=x+dx*r,b=z+dz*r,y=1.94+Math.cos(beta)*r;
  const entrySigns=b>15.10&&b<15.65&&Math.abs(Math.abs(a-730)-3.4)<1.48&&y<2.55;
  if(entrySigns||Math.abs(a-jungleDockRoom.x)>21.5||Math.abs(b)>20.5||jungleDockBuildings.slice(0,2).some(o=>boxBlocks(o,a,b,.14)))return Math.max(.4,r-.23);
 }
 return desired;
}
export function drawJungleDockMap(canvas,p,zoom=1,mini=false){
 const c=canvas.getContext("2d");if(!c)return;const w=canvas.width,h=canvas.height,s=Math.min(w,h)/42;
 const X=x=>w/2-(x-jungleDockRoom.x)*s,Z=z=>h/2+z*s;
 c.clearRect(0,0,w,h);c.fillStyle="#206d78";c.fillRect(0,0,w,h);
 for(const d of jungleDockDecks){c.fillStyle=d.id==="landing"?"#ceae72":"#a88860";c.strokeStyle="#ecd3a0";c.lineWidth=1.3;c.fillRect(X(d.x+d.halfW),Z(d.z-d.halfD),2*d.halfW*s,2*d.halfD*s);c.strokeRect(X(d.x+d.halfW),Z(d.z-d.halfD),2*d.halfW*s,2*d.halfD*s);}
 for(const b of jungleDockBuildings.slice(0,2)){c.fillStyle="#315848";c.fillRect(X(b.x+b.halfW),Z(b.z-b.halfD),2*b.halfW*s,2*b.halfD*s);}
 c.fillStyle="#573928";c.fillRect(X(745.7),Z(-5.0),2.8*s,8.5*s);
 c.textAlign="center";c.font="bold "+Math.max(9,s*.95)+"px sans-serif";c.fillStyle="#fff2c1";c.fillText("BOAT",X(jungleBoarding.x),Z(jungleBoarding.z-2.2));c.fillText("BRIDGE",X(730),Z(6.8));c.fillText("EXIT",X(jungleDockExit.x),Z(jungleDockExit.z));
 c.beginPath();c.arc(X(p.x),Z(p.z),Math.max(3,.40*s),0,Math.PI*2);c.fillStyle="#f6d378";c.fill();c.strokeStyle="#173e49";c.stroke();
}
