// Canonical ranked camera projection, mirrored by SQL. This only bounds a
// plausible aim ray; the live mesh/framing/occlusion test must also pass.
// It is deliberately independent from frame rate and Babylon render state.
import {ANIMALS,pathFrame,animalLife} from './route.js?v=build0074';
import {cameraTiming} from './photo-rules.js?v=build0074';
const mag=a=>Math.hypot(...a),norm=a=>{const d=mag(a);return a.map(v=>v/d);};
const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const minus=(a,b)=>a.map((v,i)=>v-b[i]);
const bh=lat=>{const d=Math.abs(lat)-6.2;return d<=0?-.02:.05+Math.min(1,d/1.15)*.2+Math.min(.7,Math.max(0,d-1.15)*.028);};
export function rankedProjection(aspect,u,lat,spawn){
 if(!Number.isFinite(aspect)||aspect<.35||aspect>2.5)return null;
 const f=pathFrame(u),x=f.x+f.nx*lat,z=f.z+f.nz*lat,p=aspect<1;
 const back=p?11.5:9.9,offset=p?2.1:4.8,cam=[x-f.tx*back+f.tz*offset,p?10.8:9.8,z-f.tz*back-f.tx*offset];
 const b=pathFrame(.075),boatAlong=(x-b.x)*b.tx+(z-b.z)*b.tz,camAlong=(cam[0]-b.x)*b.tx+(cam[2]-b.z)*b.tz;
 let look=p?6.5:6.4;if(boatAlong>-.6&&camAlong<1.2){cam[1]=Math.max(cam[1],15.6);look=2.4;}
 const target=[x+f.tx*look-f.tz*.3,.74,z+f.tz*look+f.tx*.3];
 const forward=norm(minus(target,cam)),right=norm(cross([0,1,0],forward)),up=cross(forward,right);
 const a=pathFrame(spawn.u),water=['hippo','crocodile'].includes(spawn.species),height=(water?0:bh(spawn.lat))+(['elephant','rhino'].includes(spawn.species)?1.2:.7);
 const delta=minus([a.x+a.nx*spawn.lat,height,a.z+a.nz*spawn.lat],cam),depth=dot(delta,forward);
 if(depth<=.15||depth>=460)return null;
 const denom=depth*Math.tan((p?1.34:.86)/2);
 const cx=dot(delta,right)/denom/aspect,cy=dot(delta,up)/denom;
 if(Math.abs(cx)>1||Math.abs(cy)>1)return null;
 return {cx,cy,radius:Math.max(.065,ANIMALS[spawn.species].radius*1.25/denom)};
}
export function rankedPhotoPoints({aspect,u,lat,spawn,round,age,x,y}){
 if(!Number.isFinite(x)||!Number.isFinite(y)||Math.abs(x)>1||Math.abs(y)>1)return null;
 const life=animalLife(spawn.species,round),phase=age/life;
 const timing=cameraTiming(phase);if(!timing)return null;
 const p=rankedProjection(aspect,u,lat,spawn);if(!p)return null;
 const dist=Math.hypot((x-p.cx)*aspect,y-p.cy)/p.radius;if(dist>.76)return null;
 // Small centered aim dead zone accommodates animated pose offset without widening the accepted target envelope.
 const rx=p.radius/aspect;
 const coverage=Math.max(0,Math.min(1,p.cx+rx)-Math.max(-1,p.cx-rx))/(2*rx)
   *Math.max(0,Math.min(1,p.cy+p.radius)-Math.max(-1,p.cy-p.radius))/(2*p.radius);
 if(coverage<.30)return null;
 const quality=Math.min(.78*(1-Math.max(0,(dist-.14)/.86))+.22*timing,coverage<.76?.73:coverage<.90?.86:1);
 return {points:Math.max(1,Math.round(ANIMALS[spawn.species].value*quality)),quality};
}
