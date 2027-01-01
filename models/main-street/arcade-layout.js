// Paris covered passages run behind Main Street's shop rows. Visitors
// approach the castle facing -z: their left (+x) is west / Liberty.
import {boxBlocks,circleBlocks} from '../../park-collision.js?v=2';
import {station} from '../fantasia-gardens/layout.js?v=arrival2';
import {cityHall} from '../town-square/layout.js?v=1';
import {storybookStore,transportationCompany} from '../town-square/streetscape.js?v=arcade-boundary-0051a';
export const arcadeLimits={x:27.5,halfW:4.3,inner:23.2,outer:31.8,zStart:12,zEnd:-49,crossMin:-20,crossMax:-14};
const A=arcadeLimits;
const northCameraFacades=Object.freeze([storybookStore,transportationCompany,cityHall]);
// The arcade walls stop at their portal planes, but the public edge must not
// suddenly widen into the unmodelled service strip behind them. The north
// rail runs to the existing solid Town Square facades. At the south the
// 2.7m tiled apron blends into the existing 32m Central Plaza perimeter.
export const arcadeClosure=Object.freeze({
 northZ:station.z+station.halfD,
 northRailEnd:Object.freeze({'1':storybookStore.z-storybookStore.halfD,'-1':transportationCompany.z-transportationCompany.halfD}),
 southApronZ:A.zEnd-2.7, southPlazaZ:-66.15, plazaOuter:32
});
export function arcadePublicHalfWidth(z){
 if(!Number.isFinite(z)||z>arcadeClosure.northZ||z<arcadeClosure.southPlazaZ)return null;
 if(z>=A.zEnd)return A.outer;
 if(z>=arcadeClosure.southApronZ)return A.outer+(arcadeClosure.plazaOuter-A.outer)*(A.zEnd-z)/(A.zEnd-arcadeClosure.southApronZ);
 return arcadeClosure.plazaOuter;
}
export function arcadeBackstage(x,z,pad=.34){
 const w=arcadePublicHalfWidth(z);
 return Number.isFinite(x)&&w!==null&&Math.abs(x)>w-pad+1e-6;
}
// Return only a confirmed, public collision-free point. The center of the
// arcade is open, but its north approaches meet occupied Town Square shops
// and the south approach meets Casey's furniture, so check actual colliders
// with several nearby candidates before using the central street.
export function arcadeSafeReturn(x,z,blocked){
 if(!arcadeBackstage(x,z)||typeof blocked!=='function')return null;
 const side=x<0?-1:1, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const candidates=[
  {x:side*A.x,z:clamp(z,A.zEnd+.8,A.zStart-.8)},
  {x:side*A.x,z:A.zStart+1.35},{x:side*A.x,z:A.zEnd-.9},
  {x:side*22,z:clamp(z,13.2,31.5)},
  {x:side*21,z:A.zEnd-1.3},{x:side*19,z:-17},
  {x:side*8,z:clamp(z,A.zEnd-1,A.zStart+6)},
  {x:0,z:-17}
 ];
 candidates.sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z));
 return candidates.find(p=>!arcadeBackstage(p.x,p.z)&&!blocked(p.x,p.z))??null;
}
// Bound the actual orbit-camera eye, not just the avatar's center. The
// radius is measured on the camera boom; beta determines horizontal travel.
// Sample the shared, piecewise-straight public edge to handle diagonal rays
// entering through either end of an arcade, or from an adjacent public area.
function edgeRayRadius(x,z,alpha,beta,desired){
 const dx=Math.cos(alpha)*Math.sin(beta),dz=Math.sin(alpha)*Math.sin(beta);
 // North arcade aprons adjoin two tall solid facades. A legal camera must
 // not pass through those backs when a guest stands at the end portal.
 const nearNorth=Math.abs(x)>=A.inner-.8&&z>=A.zStart-2.7&&z<=arcadeClosure.northZ;
 // Skip promptly for the vast majority of the park, keeping the per-frame
 // work limited to a camera which can actually cross the arcade perimeter.
 if(z+Math.abs(dz)*desired<arcadeClosure.southPlazaZ||z-Math.abs(dz)*desired>arcadeClosure.northZ||
    (!nearNorth&&Math.abs(x)+Math.abs(dx)*desired<=A.outer-.16))return desired;
 const forbidden=t=>{
  const xx=x+dx*t,zz=z+dz*t,w=arcadePublicHalfWidth(zz);
  return (w!==null&&Math.abs(xx)>w-.16)||
   (nearNorth&&(northCameraFacades.some(b=>boxBlocks(b,xx,zz,.12))||arcadeWalls.some(b=>boxBlocks(b,xx,zz,.08))));
 };
 if(forbidden(0))return Math.min(desired,.12);
 // This is a camera-only test: no allocation, no scene picks, and at most
 // 101 sample points for the normal 20m boom.
 let prior=0;
 for(let t=Math.min(.20,desired);t<=desired+1e-7; t=Math.min(desired,t+.20)){
  if(forbidden(t)){let lo=prior,hi=t;for(let i=0;i<7;i++){const m=(lo+hi)*.5;if(forbidden(m))hi=m;else lo=m;}return Math.max(.12,Math.min(desired,lo-.07));}
  if(t>=desired-1e-7)break;
  prior=t;
 }
 return desired;
}
export function arcadeEdgeCameraRadius(x,z,alpha,beta,desired=20,alphaMotion=0,betaMotion=0){
 if(![x,z,alpha,beta,desired].every(Number.isFinite)||desired<=0)return desired;
 let r=edgeRayRadius(x,z,alpha,beta,desired);
 // Babylon applies its inertial drag on the subsequent render. Test the
 // next angle as well (both directions support inverted/handed controls).
 if(Math.abs(alphaMotion)+Math.abs(betaMotion)>1e-5)for(const sign of [-1,1]){
  const b=Math.max(.1,Math.min(Math.PI-.1,beta+sign*betaMotion));
  r=Math.min(r,edgeRayRadius(x,z,alpha+sign*alphaMotion,b,r));
 }
 return r;
}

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
