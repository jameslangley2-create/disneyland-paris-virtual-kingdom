// Paris covered passages run behind Main Street's shop rows. Visitors
// approach the castle facing -z: their left (+x) is west / Liberty.
import {boxBlocks,circleBlocks} from '../../park-collision.js?v=2';
export const arcadeLimits={x:27.5,halfW:4.3,inner:23.2,outer:31.8,zStart:12,zEnd:-49,crossMin:-20,crossMax:-14};
const A=arcadeLimits;
export const arcadeMap=[
 {id:'liberty-arcade',name:'Liberty Arcade',theme:'France & America',x:A.x,z:(A.zStart+A.zEnd)/2,zStart:A.zStart,zEnd:A.zEnd,halfW:A.halfW,halfD:(A.zStart-A.zEnd)/2,cross:{zMin:A.crossMin,zMax:A.crossMax}},
 {id:'discovery-arcade',name:'Discovery Arcade',theme:'The Golden Age of Invention',x:-A.x,z:(A.zStart+A.zEnd)/2,zStart:A.zStart,zEnd:A.zEnd,halfW:A.halfW,halfD:(A.zStart-A.zEnd)/2,cross:{zMin:A.crossMin,zMax:A.crossMax}}
];
// Each side contains a long wall and a divided shop-side wall; the opening
// aligns with the facade agent's cross street at z -20..-14. No blockers
// cross the longitudinal passage at the entrances or at the central junction.
export const arcadeWalls=[];
export const arcadePiers=[];
export const arcadeCases=[];
export const arcadePortals=[];
export const arcadeCourtPanels=[-1,1].map(side=>({side,x:side*31.48,z:-17,halfW:.33,halfD:2.74}));
export const arcadeBays=[11.3,5.8,.3,-5.2,-10.7,-16.2,-21.7,-27.2,-32.7,-38.2,-43.7,-48.3];
export const arcadeExhibits=[
 {z:7.7,title:'The first idea',kind:'tablet'},
 {z:-2.5,title:'The monument takes shape',kind:'wheel'},
 {z:-11.9,title:'Liberty enlightened',kind:'liberty'},
 {z:-25.2,title:'Across the Atlantic',kind:'balloon'},
 {z:-36.2,title:'A golden age',kind:'engine'},
 {z:-45.5,title:'A new century',kind:'bulb'}
];
// The smaller exhibits alternate sides in the two passages, always against
// walls. Point markers and colliders correspond exactly to visible plinths.
for(const side of [-1,1]){
 for(const z of [A.zStart,A.zEnd])for(const edge of [-1,1]){
  arcadePortals.push({side,edge,x:side*(A.x+edge*3.91),z,halfW:.36,halfD:.24});
 }
 arcadeWalls.push({id:'outer-wall',side,x:side*A.outer,z:(A.zStart+A.zEnd)/2,halfW:.21,halfD:(A.zStart-A.zEnd)/2});
 for(const [lo,hi] of [[A.zEnd,A.crossMin],[A.crossMax,A.zStart]])arcadeWalls.push({id:'inner-wall',side,x:side*A.inner,z:(lo+hi)/2,halfW:.21,halfD:(hi-lo)/2});
 for(const z of arcadeBays)for(const edge of [-1,1]){
  // Central passage has no columns or display furniture on its inner edge.
  if(edge===-1&&z>A.crossMin&&z<A.crossMax)continue;
  arcadePiers.push({side,edge,x:side*(A.x+edge*3.88),z,r:.24});
 }
 const zs=[7.7,-2.5,-11.9,-25.2,-36.2,-45.5];
 for(let j=0;j<zs.length;j++){
  const edge=j%2===0?1:-1;
  // Inner wall gap remains entirely unobstructed.
  arcadeCases.push({id:'exhibit-'+j,side,edge,index:j,x:side*(A.x+edge*3.79),z:zs[j],halfW:.40,halfD:1.32});
 }
}
export function arcadeBlocks(x,z,pad=.34){
 return [...arcadeWalls,...arcadePortals,...arcadeCourtPanels].some(b=>boxBlocks(b,x,z,pad))||
        arcadePiers.some(b=>circleBlocks(b,x,z,pad))||
        arcadeCases.some(b=>boxBlocks(b,x,z,pad));
}
export function arcadeAt(x,z){
 if(z>A.zStart||z<A.zEnd||Math.abs(x)<A.inner+.14||Math.abs(x)>A.outer-.14)return null;
 return arcadeMap[x>0?0:1];
}
export const arcadeCovered=(x,z)=>!!arcadeAt(x,z);
// Clamp a short orbit camera against arcade side walls, except through the
// at the end portals. Keep the camera inside until the player has crossed
// the gap, preventing a diagonal camera ray from entering an adjacent shop. Radius is measured
// conservatively as a horizontal ray; the caller may allow .45m minimum.
export function arcadeCameraRadius(x,z,alpha,desired=4.25){
 if(!arcadeAt(x,z))return desired;
 const side=Math.sign(x),u=Math.abs(x),dx=Math.cos(alpha)*side,dz=Math.sin(alpha);
 if(Math.abs(dx)<.001)return desired;
 const wall=dx>0?A.outer-.23:A.inner+.23,t=(wall-u)/dx;
 if(t<=0)return Math.min(desired,.45);
 const crossZ=z+t*dz;
 if(crossZ<A.zEnd-.05||crossZ>A.zStart+.05)return desired;
 return Math.max(.45,Math.min(desired,t-.05));
}
