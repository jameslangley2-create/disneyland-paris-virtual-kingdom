// Scene order follows Paris's classic dark ride, not Anaheim's 2021
// Enchanted Wish. The track is an original folded approximation, not a
// surveyed blueprint. World coordinates avoid all walkable park interiors.
export const SNOW_WHITE_DURATION=150;
export const SNOW_WHITE_ORIGIN=Object.freeze({x:760,y:0,z:0});
export const sections=Object.freeze([
 {id:"boarding",title:"Boarding",lane:0,direction:1,from:-27,to:-15,look:0},
 {id:"cottage",title:"The dwarfs' cottage",lane:0,direction:1,from:-15,to:2,look:-3.4},
 {id:"queen-window",title:"The Queen watches",lane:0,direction:1,from:2,to:11,look:2.4},
 {id:"mine",title:"The diamond mine",lane:0,direction:1,from:11,to:26,look:-2.0},
 {id:"vultures",title:"The castle approach",lane:1,direction:-1,from:26,to:15,look:2.4},
 {id:"mirror",title:"The magic mirror",lane:1,direction:-1,from:15,to:3,look:-3.45},
 {id:"dungeon",title:"The dungeon",lane:1,direction:-1,from:3,to:-8,look:.5},
 {id:"cauldron",title:"The poisoned apple",lane:1,direction:-1,from:-8,to:-26,look:-3.25},
 {id:"boat",title:"The underground passage",lane:2,direction:1,from:-26,to:-15,look:2.9},
 {id:"forest",title:"The haunted forest",lane:2,direction:1,from:-15,to:1,look:0},
 {id:"apple",title:"The cottage door",lane:2,direction:1,from:1,to:14,look:-3.5},
 {id:"cliff",title:"The cliff",lane:2,direction:1,from:14,to:26,look:2.2},
 {id:"finale",title:"Happily ever after",lane:3,direction:-1,from:26,to:3,look:-3.45},
 {id:"unload",title:"Return to Fantasyland",lane:3,direction:-1,from:3,to:-25,look:0}
]);
export const laneX=lane=>lane*13;
const pts=[
 [0,-26],[0,-18],[0,-8],[.3,1],[0,11],[-.25,19],[0,25],[2,30],[6.5,32],[11,30],[13,25],
 [13,17],[13.35,10],[13,3],[12.65,-6],[13,-16],[13,-25],[15,-30],[19.5,-32],[24,-30],[26,-25],
 [26,-17],[26.25,-9],[25.70,-2],[26,7],[26.30,14],[26,23],[28,29],[32.5,31],[37,29],[39,24],
 [39,15],[39,5],[39,-5],[39,-15],[39,-25]
];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=t=>t*t*(3-2*t);
function cat(t,a,b,c,d){const t2=t*t,t3=t2*t;return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);}
const track=[];let total=0;
for(let i=0;i<pts.length-1;i++){
  const [a,b,c,d]=[pts[Math.max(0,i-1)],pts[i],pts[i+1],pts[Math.min(pts.length-1,i+2)]];
  for(let j=0;j<24;j++){
    const t=j/24,x=cat(t,a[0],b[0],c[0],d[0]),z=cat(t,a[1],b[1],c[1],d[1]);
    if(track.length)total+=Math.hypot(x-track.at(-1).x,z-track.at(-1).z);
    track.push({x,z,s:total});
  }
}
{const [x,z]=pts.at(-1);total+=Math.hypot(x-track.at(-1).x,z-track.at(-1).z);track.push({x,z,s:total});}
export const trackLength=total;
function pointAtDistance(distance){
  const s=clamp(distance,0,total);let lo=0,hi=track.length-1;
  while(hi-lo>1){const mid=(lo+hi)>>1;if(track[mid].s<s)lo=mid;else hi=mid;}
  const a=track[lo],b=track[hi],u=(s-a.s)/(b.s-a.s||1);return {x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u};
}
function identify(x,z){
  const lane=clamp(Math.round(x/13),0,3);
  return sections.find(s=>s.lane===lane&&z>=Math.min(s.from,s.to)&&z<=Math.max(s.from,s.to))||sections.filter(s=>s.lane===lane).sort((a,b)=>Math.abs(z-(a.from+a.to)/2)-Math.abs(z-(b.from+b.to)/2))[0];
}
export function sampleSnowWhite(seconds){
  const progress=clamp(seconds/SNOW_WHITE_DURATION,0,1);
  // Acceleration/deceleration at stations, constant average cruising speed.
  const eased=progress<.025?(.025*(progress/.025)**1.65):progress>.974?1-.026*((1-progress)/.026)**1.65:progress;
  const distance=eased*total,p=pointAtDistance(distance),before=pointAtDistance(distance-.18),after=pointAtDistance(distance+.45);
  const yaw=Math.atan2(after.x-before.x,after.z-before.z),stage=identify(p.x,p.z);
  // Fade attraction-side camera bias at scene thresholds; no abrupt pan.
  const range=Math.abs(stage.to-stage.from),u=clamp(Math.abs(p.z-stage.from)/range,0,1),bias=stage.look*smooth(clamp(Math.min(u,1-u)*4,0,1));
  return {x:p.x,z:p.z,yaw,stage,bias,distance,progress};
}
export function railSamples(step=.60){
  const result=[];for(let d=0;d<total;d+=step){const p=pointAtDistance(d),a=pointAtDistance(d-.15),b=pointAtDistance(d+.15);result.push({...p,yaw:Math.atan2(b.x-a.x,b.z-a.z),distance:d});}
  const p=pointAtDistance(total);result.push({...p,yaw:Math.atan2(p.x-pts.at(-2)[0],p.z-pts.at(-2)[1]),distance:total});return result;
}
