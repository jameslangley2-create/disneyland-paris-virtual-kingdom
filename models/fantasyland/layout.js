// Initial visitor-facing courtyard beyond Sleeping Beauty Castle.
// +x is the guest's LEFT when walking toward Fantasyland (-z).
import {groundHallBlocks,hallHalfWidth,onDragonWestPath,galleryStairSolid,merlinDisplays} from '../castle/ground-layout.js?v=hall1';
import {smallWorldContains,smallWorldObstacleBlocks} from '../small-world/layout.js?v=1';
import {importsExteriorBoxes} from '../small-world-imports/layout.js?v=1';
import {boxBlocks,circleBlocks} from '../../park-collision.js?v=2';
export const fantasylandBounds=Object.freeze({minX:-31,maxX:31,minZ:-120,maxZ:-91});
export const castlePassage=Object.freeze({halfW:2.55,startZ:-69.45,endZ:-91.0,spring:3.45,crown:6.15});
export const snowWhiteBuilding=Object.freeze({x:19.75,z:-104.5,halfW:9.75,halfD:9,frontX:10});
export const snowWhiteEntrance=Object.freeze({x:8.1,z:-103.8});
export const snowWhiteReturn=Object.freeze({x:6,z:-102});
export const nearSnowWhiteEntrance=(x,z)=>Math.abs(x-snowWhiteEntrance.x)<1.6&&Math.abs(z-snowWhiteEntrance.z)<1.85;
export const fantasylandBuildings=[
 snowWhiteBuilding,
 {id:'seven-dwarfs-cottage',x:13.7,z:-93.3,halfW:5.4,halfD:2.0},
 {id:'chateau-boutique',x:-14.9,z:-96.4,halfW:8.3,halfD:5.2},
 {id:'inn-scenic',x:-23.2,z:-116.3,halfW:6.6,halfD:3.2},
 {id:'storybook-end',x:-2.7,z:-118.4,halfW:10.5,halfD:1.55},
 {id:'storybook-end-left',x:20.5,z:-118.4,halfW:9.4,halfD:1.55}
];
export const fantasylandBeds=[
 {x:3.8,z:-94.8,r:1.19},{x:-4.0,z:-95.0,r:1.20},
 {id:"sword",x:0,z:-99.3,r:1.36},{x:-10.7,z:-110.6,r:1.72}
];
export const fantasylandCarousel=Object.freeze({x:0,z:-109.5,r:3.38});
export const fantasylandBenches=Object.freeze([{id:"fantasy-court-east",x:8.2,z:-115.2,yaw:0,halfW:1.35,halfD:.48,height:.80,slots:[-.62,.62]},{id:"fantasy-court-west",x:-8.1,z:-107.6,yaw:Math.PI,halfW:1.35,halfD:.48,height:.80,slots:[-.62,.62]}]);
export const fantasylandFixtures=[
 {x:8.75,z:-98.6,r:.29},{x:8.75,z:-109.9,r:.29},{x:-6.65,z:-103.5,r:.24},
 {x:14.5,z:-115.25,r:.36},{x:-12.5,z:-115.3,r:.27}
];
export function fantasylandEnvelopeContains(x,z,pad=.34){
 const court=x>=fantasylandBounds.minX+pad&&x<=fantasylandBounds.maxX-pad&&z>=fantasylandBounds.minZ+pad&&z<=fantasylandBounds.maxZ+pad;
 return court||smallWorldContains(x,z,pad);
}
export function fantasylandBlocks(x,z,pad=.34){
 if(onDragonWestPath(x,z,pad))return false;
 if(z>castlePassage.startZ)return false;
 if(z>=castlePassage.endZ)return groundHallBlocks(x,z,pad);
 if(!fantasylandEnvelopeContains(x,z,pad))return true;
 if(smallWorldContains(x,z,pad)&&(smallWorldObstacleBlocks(x,z,pad)||importsExteriorBoxes.some(b=>boxBlocks(b,x,z,pad))))return true;
 return fantasylandBuildings.some(b=>boxBlocks(b,x,z,pad))||fantasylandBeds.some(b=>circleBlocks(b,x,z,pad))||fantasylandFixtures.some(b=>circleBlocks(b,x,z,pad))||circleBlocks(fantasylandCarousel,x,z,pad)||fantasylandBenches.some(b=>boxBlocks(b,x,z,pad));
}
// Seam-aware camera: the outdoor camera can be wide, but the tunnel is narrow.
export function castlePassageCameraRadius(x,z,alpha,beta,desired){
 if(z>castlePassage.startZ+1||z<castlePassage.endZ-1)return desired;
 const dx=Math.cos(alpha)*Math.sin(beta),dy=Math.cos(beta),dz=Math.sin(alpha)*Math.sin(beta),margin=.30;
 for(let r=.85;r<=desired;r+=.15){const X=x+dx*r,Z=z+dz*r,Y=2.2+dy*r;
  if(Math.abs(X)>hallHalfWidth(Z)-margin||Y>castlePassage.crown-margin||[galleryStairSolid,...merlinDisplays].some(b=>boxBlocks(b,X,Z,.12)))return Math.max(.72,r-.24);
 }
 return desired;
}

// Avoid placing the follow camera inside tall façades or the rear castle wall.
export function fantasylandCameraRadius(x,z,alpha,beta,desired){
 const dx=Math.cos(alpha)*Math.sin(beta),dz=Math.sin(alpha)*Math.sin(beta);
 for(let r=.5;r<=desired;r+=.20){
  const px=x+dx*r,pz=z+dz*r;
  if((pz<castlePassage.endZ&&!fantasylandEnvelopeContains(px,pz,.25))||
    (pz>=castlePassage.endZ+.15&&Math.abs(px)>castlePassage.halfW-.25)||
    fantasylandBuildings.some(b=>boxBlocks(b,px,pz,.27))||circleBlocks(fantasylandCarousel,px,pz,.12)||smallWorldObstacleBlocks(px,pz,.12)||importsExteriorBoxes.some(b=>boxBlocks(b,px,pz,.22)))return Math.max(.9,r-.35);
 }
 return desired;
}
