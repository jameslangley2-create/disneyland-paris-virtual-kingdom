// Independent first-person photograph geometry. All coordinates are world
// space; projection matches the fixed vertical FOV of the real photo camera.
// This is a gameplay test, not authoritative server proximity evidence.
export const PHOTO_FOV=.92;
export const MIN_PHOTO_DISTANCE=1.1;
export const MAX_PHOTO_DISTANCE=6.5;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const len=v=>Math.hypot(...v);
const unit=v=>{const n=len(v);return n>1e-7?v.map(c=>c/n):[0,0,0];};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const photoDirection=(yaw,elevation)=>[Math.sin(yaw)*Math.cos(elevation),Math.sin(elevation),Math.cos(yaw)*Math.cos(elevation)];
// The marks must face the guest and all three lobes need to fit in the
// viewfinder, even on a narrow portrait screen. Extreme zooms and back-side
// / through-wall shots cannot count.
export function evaluatePhoto(mark,{eye,forward,aspect,fov=PHOTO_FOV,visible=()=>true}={}){
 if(!mark||!Array.isArray(mark.center)||!Array.isArray(mark.normal)||!Array.isArray(mark.samples)||mark.samples.length<3||!Array.isArray(eye)||!Array.isArray(forward)||![...eye,...forward,aspect,fov].every(Number.isFinite)||aspect<=0||fov<=0||fov>=Math.PI)return {valid:false,reason:'invalid'};
 const diff=sub(mark.center,eye),distance=len(diff);
 if(distance<MIN_PHOTO_DISTANCE||distance>MAX_PHOTO_DISTANCE)return {valid:false,reason:'distance'};
 if(dot(mark.normal,unit(sub(eye,mark.center)))<.24)return {valid:false,reason:'angle'};
 const f=unit(forward),right=unit(cross([0,1,0],f)),up=unit(cross(f,right)),tan=Math.tan(fov/2);
 if(len(right)<.5)return {valid:false,reason:'invalid'};
 function project(p){const v=sub(p,eye),depth=dot(v,f);return depth>0?{x:dot(v,right)/(depth*tan*aspect),y:dot(v,up)/(depth*tan)}:null;}
 const center=project(mark.center);
 if(!center||Math.abs(center.x)>.26||Math.abs(center.y)>.23)return {valid:false,reason:'frame'};
 const samples=mark.samples.map(project);
 if(samples.some(p=>!p||Math.abs(p.x)>.64||Math.abs(p.y)>.56))return {valid:false,reason:'frame'};
 // Three lobe-centres must each land in visible 3D space. The screen
 // silhouette is never recognised from a UI overlay or only distance.
 if(!mark.samples.slice(0,3).every(p=>visible(eye,p,mark)))return {valid:false,reason:'blocked'};
 const score=Math.hypot(center.x,center.y)+distance*.015;
 return {valid:true,reason:'framed',distance,score};
}
export function choosePhoto(marks,view){
 let winner=null;
 for(const mark of marks||[]){const result=evaluatePhoto(mark,view);if(result.valid&&(!winner||result.score<winner.result.score))winner={mark,result};}
 return winner;
}
