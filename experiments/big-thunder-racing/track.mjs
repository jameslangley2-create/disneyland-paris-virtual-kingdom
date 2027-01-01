// Original loop. +z forward at the grid. The island comprises distinct
// elevations and curved sections, including a long bridge crossing the lake.
export const controlPoints=Object.freeze([
 [0,1,-74],[0,1,-48],[2,1,-20],[13,3,4],[38,7,17],[59,10,38],
 [55,12,61],[32,15,78],[6,17,74],[-12,19,58],[-21,21,33],[-18,24,9],
 [-3,27,-5],[19,28,-15],[40,26,-34],[49,20,-53],[37,15,-70],
 [22,11,-81],[25,8,-101],[11,5,-118],[-13,3,-121],[-38,3,-107],
 [-54,4,-83],[-55,6,-54],[-45,9,-35],[-32,11,-42],[-30,8,-66],
 [-22,3,-87],[-11,1,-92]
]);
export const TRACK_WIDTH=8.8, HALF_WIDTH=TRACK_WIDTH/2, LAPS=3;
const lerp=(a,b,t)=>a+(b-a)*t;
const cat=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
const cp=i=>controlPoints[(i+controlPoints.length)%controlPoints.length];
const samples=[];let length=0;const N=controlPoints.length*28;
for(let k=0;k<=N;k++){
 const i=Math.floor(k/28)%controlPoints.length,t=(k%28)/28;
 const p=[0,1,2].map(a=>cat(cp(i-1)[a],cp(i)[a],cp(i+1)[a],cp(i+2)[a],t));
 if(k)length+=Math.hypot(...p.map((v,a)=>v-samples[k-1].p[a]));
 samples.push({p,s:length});
}
export const TRACK_LENGTH=length;
export const wrap=s=>((s%length)+length)%length;
function indexAt(s){let lo=0,hi=N;while(hi-lo>1){const m=(hi+lo)>>1;if(samples[m].s<=s)lo=m;else hi=m;}return lo;}
function posAt(s){s=wrap(s);const i=indexAt(s),a=samples[i],b=samples[i+1],t=(s-a.s)/(b.s-a.s);return a.p.map((v,k)=>lerp(v,b.p[k],t));}
export function trackAt(distance,offset=0){
 const s=wrap(distance),p=posAt(s),a=posAt(s-1),b=posAt(s+1);
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],h=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz),pitch=-Math.atan2(dy,h);
 const aa=posAt(s-5),bb=posAt(s+5),headA=Math.atan2(p[0]-aa[0],p[2]-aa[2]),headB=Math.atan2(bb[0]-p[0],bb[2]-p[2]);
 const curvature=Math.atan2(Math.sin(headB-headA),Math.cos(headB-headA))/5,bank=Math.max(-.20,Math.min(.20,-curvature*3.1));
 return {x:p[0]+Math.cos(yaw)*offset,y:p[1]+offset*Math.sin(bank),z:p[2]-Math.sin(yaw)*offset,yaw,pitch,bank,curvature,s};
}
export const CHECKPOINTS=Object.freeze([.25,.5,.75,1].map(f=>f*TRACK_LENGTH));
export const SECTIONS=Object.freeze([
 {id:'town',name:'Thunder Mesa',start:0,end:.09},{id:'canyon',name:'Copper Canyon',start:.09,end:.31},
 {id:'mine',name:'The Lost Mine',start:.31,end:.46},{id:'ridge',name:'Lightning Ridge',start:.46,end:.64},
 {id:'lake',name:'Rivers of the Far West',start:.64,end:.81},{id:'trestle',name:'Prospector’s Run',start:.81,end:1}
]);
export const BOOSTS=Object.freeze([{s:TRACK_LENGTH*.12,lane:-2.25},{s:TRACK_LENGTH*.40,lane:2.25},{s:TRACK_LENGTH*.67,lane:-2.25},{s:TRACK_LENGTH*.88,lane:2.25}]);
export const sectionAt=s=>SECTIONS.find(r=>wrap(s)/TRACK_LENGTH<r.end)??SECTIONS[0];
export const signedTrackDelta=(a,b)=>{let d=wrap(a)-wrap(b);return d>length/2?d-length:d<-length/2?d+length:d;};
