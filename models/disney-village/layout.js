// Compressed eastward village promenade, connected continuously to Esplanade.
// Real shops are represented as closed exteriors; no purchase triggers.
import {boxBlocks,circleBlocks} from '../../park-collision.js?v=2';
export const villageGate={x:40.8,z:122,halfD:5.4};
export const villageStreet={minX:40,maxX:124,wideX:48,z:122,neckHalfD:4.9,halfD:9,edgeZ0:113,edgeZ1:131};
export const villageBuildings=[
 {id:'world-of-disney',name:'World of Disney',x:58,z:136,halfW:10,halfD:7,side:1,colour:'#d4bda2'},
 {id:'disney-style',name:'Disney Style',x:77,z:136,halfW:8.6,halfD:7,side:1,colour:'#956654'},
 {id:'disney-glamour',name:'Disney Glamour',x:95,z:136,halfW:8.5,halfD:7,side:1,colour:'#c6b391'},
 {id:'deco-by-disney',name:'Deco by Disney',x:112,z:136,halfW:8,halfD:7,side:1,colour:'#b7794e'},
 {id:'casa-giulia',name:'Casa Giulia',x:56,z:106,halfW:8,halfD:7,side:-1,colour:'#d6b28b'},
 {id:'hard-rock-cafe',name:'Hard Rock Cafe',x:76,z:106,halfW:9,halfD:7,side:-1,colour:'#9b4743'},
 {id:'lego-store',name:'LEGO Store',x:94,z:106,halfW:8.5,halfD:7,side:-1,colour:'#d6b65e'},
 {id:'disney-wonders',name:'Disney Wonders',x:112,z:106,halfW:8,halfD:7,side:-1,colour:'#7899a4'},
];
export const villageRock={x:76,z:106,yaw:Math.PI};
export const villagePlanters=[
 {x:59,z:125.6,r:1.22},{x:69,z:118.3,r:1.22},{x:87.5,z:125.6,r:1.22},{x:103,z:118.3,r:1.22},{x:117.5,z:125.6,r:1.22}
];
export const villageBenches=[
 {id:'village-west-north',x:66.5,z:126.7,yaw:Math.PI,halfW:1.8,halfD:.65,height:.82,slots:[-.75,.75]},
 {id:'village-east-south',x:103,z:115.4,yaw:0,halfW:1.8,halfD:.65,height:.82,slots:[-.75,.75]}
];
export const villageLamps=[{x:45.7,z:125.6,r:.25},{x:54,z:116.3,r:.25},{x:68.7,z:126.5,r:.25},{x:84.5,z:116.0,r:.25},{x:100,z:127.1,r:.25},{x:119,z:116.4,r:.25}];
export function nearVillageGate(x,z,pad=.34){return x>38.5&&Math.abs(z-villageGate.z)<villageGate.halfD-pad-.35;}
export function villageEnvelopeBlocks(x,z,pad=.34){
 const v=villageStreet;
 if(x>v.maxX-pad)return true;
 // Continuous neck and plaza, with a clear turning transition.
 if(x<v.wideX)return Math.abs(z-v.z)>v.neckHalfD-pad;
 return z<113+pad||z>129-pad;
}
export function villageBlocks(x,z,pad=.34){
 return villageBuildings.some(b=>boxBlocks(b,x,z,pad))||villagePlanters.some(b=>circleBlocks(b,x,z,pad))||villageLamps.some(b=>circleBlocks(b,x,z,pad))||villageBenches.some(b=>boxBlocks(b,x,z,pad));
}
// Shorten the outdoor boom before crossing an opposite facade. Keep enough
// distance to see the avatar when close to low street furniture.
export function villageCameraRadius(x,z,alpha,beta,desired=9){
 const dx=Math.cos(alpha)*Math.sin(beta),dz=Math.sin(alpha)*Math.sin(beta);
 let limit=desired;
 for(let r=.5;r<=desired;r+=.25){
  const a=x+dx*r,b=z+dz*r;
  if(villageBuildings.some(o=>boxBlocks(o,a,b,.28))||(a>41.8&&villageEnvelopeBlocks(a,b,.12))){limit=r-.25;break;}
 }
 return Math.max(3.3,Math.min(9,limit));
}
