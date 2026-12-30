// Coordinates follow the Paris guest-facing convention: +x is west/left
// when approaching from Main Street. The hall and cave route are separate.
import {boxBlocks} from '../../park-collision.js?v=2';
export const castleHall=Object.freeze({startZ:-73.55,endZ:-87.65,halfW:6.20,ceiling:7.15});
export const galleryStairFoot=Object.freeze({x:4.36,z:-77.15});
export const galleryStairReturn=Object.freeze({x:3.45,z:-77.25});
export const galleryStairSolid=Object.freeze({x:4.40,z:-80.2,halfW:1.36,halfD:2.05});
export const merlinDisplays=Object.freeze([
 {x:5.72,z:-83.8,halfW:.45,halfD:2.35},
 {x:4.37,z:-86.82,halfW:1.22,halfD:.42},
 {x:3.66,z:-84.35,halfW:.58,halfD:.52}
]);
export const groundBoutiqueEntry=Object.freeze({x:-5.34,z:-81.45});
export const groundBoutiqueReturn=Object.freeze({x:-4.60,z:-81.45});
export const nearGroundGallery=(x,z)=>x>=2.70&&x<=5.75&&z>=-78.20&&z<=-76.15;
export const nearGroundBoutique=(x,z)=>x<-4.45&&x>-5.90&&Math.abs(z-groundBoutiqueEntry.z)<1.40;
export function hallHalfWidth(z){return z<=castleHall.startZ&&z>=castleHall.endZ?castleHall.halfW:2.55;}
export function groundHallBlocks(x,z,pad=.34){
 if(Math.abs(x)>hallHalfWidth(z)-pad)return true;
 // Prevent stepping diagonally through the stone shoulders at either end.
 if((Math.abs(z-castleHall.startZ)<pad||Math.abs(z-castleHall.endZ)<pad)&&Math.abs(x)>2.55-pad)return true;
 return boxBlocks(galleryStairSolid,x,z,pad)||merlinDisplays.some(b=>boxBlocks(b,x,z,pad));
}
export const dragonWestPath=Object.freeze({x:14.0,halfW:1.85,z0:-64.45,z1:-70.10});
export const dragonWestEntry=Object.freeze({x:14.0,z:-69.38});
export const dragonWestReturn=Object.freeze({x:14.0,z:-68.18});
export const castleRearReturn=Object.freeze({x:0,z:-92.15});
export const nearDragonWestEntry=(x,z)=>Math.abs(x-dragonWestEntry.x)<1.40&&Math.abs(z-dragonWestEntry.z)<.90;
export function onDragonWestPath(x,z,pad=.34){return Math.abs(x-dragonWestPath.x)<=dragonWestPath.halfW-pad&&z>=dragonWestPath.z1+pad&&z<=dragonWestPath.z0+pad;}
export function westPathCameraRadius(x,z,alpha,beta,desired=7){
 const dx=Math.cos(alpha)*Math.sin(beta),dz=Math.sin(alpha)*Math.sin(beta);
 for(let r=.9;r<=desired;r+=.16){const X=x+r*dx,Z=z+r*dz;
  if(Z<-65.9&&!onDragonWestPath(X,Z,.08))return Math.max(.78,r-.27);
 }
 return desired;
}
