// Continuous, height-aware camera clearance for the hotel, open Station
// Plaza and the authentic railway arches. Coordinates come from shared
// navigation geometry and the existing authored model, not guessed meshes.
import {hotel,station,stationPiers,stationPlaza,stationPlazaHalfWidth,stationPlazaPlanters,admissionPosts,canopyPosts,ticketBooths,ellipseBlocks,boxFootprint} from '../fantasia-gardens/layout.js?v=arrival2';
import {bandstand,townLamps,cityHall} from '../town-square/layout.js?v=station-immersion2';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
export const arrivalCameraZone=(x,z)=>z>=station.z-14.2&&z<=hotel.canopyFrontZ+.12&&Math.abs(x)<(z>stationPlaza.z1?7.5:z>=stationPlaza.z0?stationPlaza.halfW+.40:12.2);
const portalPiers=[-10.2,-3.5,3.5,10.2];
// The authored station's elliptical underside is at 3.49m at the pier
// and 4.28m in the centre. The railway deck extends to the Town Square side.
export function stationArchClearance(x){
 for(let i=0;i<portalPiers.length-1;i++){
  const a=portalPiers[i],b=portalPiers[i+1],mid=(a+b)/2,w=(b-a)/2-.26,u=(x-mid)/w;
  if(Math.abs(u)<=1)return 3.49+.79*Math.sqrt(Math.max(0,1-u*u));
 }
 return 0;
}
function pillarHit(list,x,y,z,pad,top){return y<top+pad&&list.some(b=>Math.hypot(x-b.x,z-b.z)<b.r+pad);}
export function arrivalCameraOccludes(x,y,z,pad=.20,extraBlocked=()=>false){
 if(!Number.isFinite(x+y+z)||y<.13)return true;
 const a=Math.abs(x);
 // The open facade plane is not a wall: a camera can remain inside
 // the actual hotel opening while a guest emerges into the forecourt.
 if(z>=hotel.backZ-pad&&z<=hotel.frontZ+pad){
  if(a>hotel.openingHalf-.17-pad||y>5.82-pad)return true;
 }
 if(z>hotel.frontZ-pad&&z<hotel.canopyFrontZ+.20&&a<8.25+pad){
  const glassRoof=4.48+1.08*(1-(Math.min(8.2,a)/8.2)**2);
  if(y>glassRoof-pad)return true;
 }
 if(pillarHit(admissionPosts,x,y,z,pad,2.0)||pillarHit(canopyPosts,x,y,z,pad,4.52))return true;
 if(y<3.34+pad&&ticketBooths.some(b=>boxFootprint(b,x,z,pad+.16)))return true;
 if(y>=4.84-pad&&y<=5.85+pad&&[47.5,49.4,51.3,53.2].some(zz=>[-4.70,0,4.70].some(xx=>Math.hypot(x-xx,z-zz)<.62+pad)))return true;
 // Above a low planting island is valid. Its slender real lantern remains
 // a camera obstruction, as does the fence line at the genuine paved edge.
 if(z>stationPlaza.z0+pad&&z<stationPlaza.z1-pad){
  if(a>stationPlazaHalfWidth(z)-pad)return true;
  if(stationPlazaPlanters.some(b=>(y<.95+pad&&ellipseBlocks(b,x,z,pad))||(y<3.9+pad&&Math.hypot(x-b.x,z-b.z)<.24+pad)))return true;
 }
 if(z>=station.z-station.halfD-pad&&z<=station.z+station.halfD+pad&&a<=station.halfW+pad){
  const clearance=stationArchClearance(x);
  if(clearance<=0||y>clearance-pad)return true;
  if(pillarHit(stationPiers,x,y,z,pad,4.40))return true;
 }
 // Southern overhanging high rail deck and iron bracing. No ground-level
 // supports have been introduced and all three walk-through lanes remain.
 if(z>=station.z-4.65-pad&&z<=station.z-2.34+pad&&a<15.5+pad&&y>=3.50-pad)return true;
 if(z<station.z-station.halfD&&y<7.05+pad&&Math.hypot(x-bandstand.x,z-bandstand.z)<bandstand.r+pad)return true;
 if(y<4.1+pad&&pillarHit(townLamps,x,y,z,pad,4.1))return true;
 if(y<12+pad&&boxFootprint(cityHall,x,z,pad))return true;
 return !!extraBlocked(x,y,z,pad);
}
// Ray sample starts near the avatar, not at a fixed four-metre boom.
// The height test permits looking safely through actual architectural
// openings, rather than collapsing the radius at arbitrary zone seams.
export function arrivalCameraRadius(x,z,alpha,beta,desired=13,targetY=1.5,extraBlocked=()=>false){
 desired=clamp(desired,.80,20);
 const dx=Math.cos(alpha)*Math.sin(beta),dz=Math.sin(alpha)*Math.sin(beta),dy=Math.cos(beta);
 for(let r=.23;r<desired+.08;r+=.105){
  const R=Math.min(r,desired);
  if(arrivalCameraOccludes(x+dx*R,targetY+dy*R,z+dz*R,.19,extraBlocked))return Math.max(.12,R-.14);
  if(R===desired)break;
 }
 return desired;
}
// Smooth, modest outdoor framing lift; it is zero beneath either roof.
// Pitch preference is softly limited near the low iron arches only.
export function arrivalCameraProfile(z){
 const d=Math.max(0,Math.min(z-stationPlaza.z0,stationPlaza.z1-z));
 const outside=smooth(d/2.2),stationDistance=Math.abs(z-station.z),arch=smooth((5.3-stationDistance)/2.55);
 return {lift:.25*outside,lowerBeta:.82+.35*arch};
}
// Composition, not collision: the large overhead entrance board may not
// intersect the boom ray yet can still fill the player's view. Approach
// the scanners with a compact third-person boom, then hold the rearward
// camera just park-side of the ticket/wayfinding signage as the guest
// emerges. Each metre walked into the open plaza releases more boom.
// Oblique/forward orbits retain their ordinary clearance and user zoom.
export function arrivalCameraFramingLimit(z,alpha,beta,max=16){
 const rear=Math.max(0,Math.sin(alpha)*Math.sin(beta)),weight=smooth((rear-.36)/.49);
 const preferred=z>hotel.admissionZ
  ?3.8+(max-3.8)*smooth((z-hotel.admissionZ)/(hotel.canopyFrontZ-hotel.admissionZ))
  :Math.max(3.8,(hotel.admissionZ-.55-z)/Math.max(.01,rear));
 return max+(clamp(preferred,3.8,max)-max)*weight;
}
export function easeArrivalBoom(current,target,dt){
 if(!Number.isFinite(current)||current<target-.01)return target>current?current+(target-current)*(1-Math.exp(-Math.max(0,dt)*8)):target;
 return target; // retract instantly to prevent collision, recover gradually
}
