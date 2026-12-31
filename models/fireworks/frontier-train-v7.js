// One deterministic scenic, non-gameplay train circuit shared by the
// Babylon scene and its projected low-GPU backdrop. Distances are world units.
export const FRONTIER_TRAIN_SPEED=4.45;
export const FRONTIER_TRAIN_SPACING=2.05;
export const FRONTIER_TRAIN_CARS=4;
const CONTROL=[
 [-12.0,2.30,39.0],[-9.8,2.4,35.5],[-6.0,2.68,32.6],[-1.5,3.02,31.6],[3.5,3.60,32.4],[8.9,4.40,34.0],[14.1,5.35,36.4],[18.8,5.60,39.0],[22.0,5.30,43.4],[24.1,5.45,48.7],[22.4,6.10,54.1],[16.8,6.50,58.0],[9.2,5.9,59.0],[2.9,4.90,56.2],[-4.5,3.65,51.5],[-10.8,2.6,45.0]
];
const mod=(n,d)=>((n%d)+d)%d;
const lerp=(a,b,t)=>a+(b-a)*t;
function catmull(a,b,c,d,t){return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);}
function makeRoute(){
 const out=[],steps=7,n=CONTROL.length;let distance=0,previous=null;
 for(let seg=0;seg<n;seg++)for(let k=0;k<steps;k++){
  const f=k/steps,a=CONTROL[mod(seg-1,n)],b=CONTROL[seg],c=CONTROL[(seg+1)%n],d=CONTROL[(seg+2)%n],p=[0,1,2].map(i=>catmull(a[i],b[i],c[i],d[i],f));
  if(previous)distance+=Math.hypot(p[0]-previous[0],p[1]-previous[1],p[2]-previous[2]);
  // Hidden inside the two portals and rear island route. The train circles
  // continuously; it emerges visibly into the same front track each lap.
  const visible=seg>0&&seg<8||seg===0&&f>.42||seg===8&&f<.18;
  out.push(Object.freeze({p:Object.freeze(p),d:distance,v:visible}));previous=p;
 }
 const p=out[0].p;distance+=Math.hypot(p[0]-previous[0],p[1]-previous[1],p[2]-previous[2]);out.push(Object.freeze({p,d:distance,v:false}));return Object.freeze(out);
}
export const FRONTIER_ROUTE=makeRoute();
export const FRONTIER_ROUTE_LENGTH=FRONTIER_ROUTE.at(-1).d;
export function frontierTrainHead(time,reduced=false,total=FRONTIER_ROUTE_LENGTH){return reduced?total*.245:mod((Number(time)||0)*.001*FRONTIER_TRAIN_SPEED+10.7,total);}
export function frontierSampleDistance(distance,route=FRONTIER_ROUTE,total=route.at(-1).d){
 let lo=0,hi=route.length-1;const d=mod(distance,total);
 while(hi-lo>1){const m=(lo+hi)>>1;if(route[m].d<=d)lo=m;else hi=m;}
 const a=route[lo],b=route[hi],f=(d-a.d)/Math.max(.0001,b.d-a.d);return {a,b,f,d};
}
export function frontierTrainPose(time,car=0,reduced=false){
 const {a,b,f,d}=frontierSampleDistance(frontierTrainHead(time,reduced)-car*FRONTIER_TRAIN_SPACING);
 const p=a.p.map((v,i)=>lerp(v,b.p[i],f));
 return {p,yaw:Math.atan2(b.p[0]-a.p[0],b.p[2]-a.p[2]),v:a.v&&b.v,d};
}
// Projected path uses normalized screen points captured from exactly the
// same 3D route. Never animate over the rear cliffs or hidden tunnels.
export function validFrontierTrainProjection(v){
 if(!v||!Number.isFinite(v.total)||v.total<40||v.total>240||!Array.isArray(v.route)||v.route.length<30||v.route.length>180)return false;
 let prev=-1;for(const p of v.route){
  if(!p||typeof p.v!=="boolean"||!Number.isFinite(p.d)||p.d<=prev||p.d<0||p.d>v.total||![p.x,p.y,p.h].every(Number.isFinite)||p.x<0||p.x>1||p.y<0||p.y>1||p.h<.002||p.h>.12)return false;
  prev=p.d;
 }
 return v.route[0].d===0&&Math.abs(prev-v.total)<.00001&&v.route.some(p=>p.v);
}
export function projectedTrainPose(meta,time,car,reduced=false){
 if(!meta?.route?.length)return null;
 const {a,b,f,d}=frontierSampleDistance(frontierTrainHead(time,reduced,meta.total)-car*FRONTIER_TRAIN_SPACING,meta.route,meta.total);
 return {x:lerp(a.x,b.x,f),y:lerp(a.y,b.y,f),h:lerp(a.h,b.h,f),dx:b.x-a.x,dy:b.y-a.y,v:a.v&&b.v,d};
}
function path(ctx,p,color){ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=color;ctx.fill();}
function rect(ctx,x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
function dot(ctx,x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
// Draw a tiny projected, brass-trimmed locomotive and ore carts matching
// the actual scenic 3D train. No particles, extra canvas, network or GPU.
export function drawProjectedFrontierTrain(ctx,w,h,meta,time,reduced=false,dx=0,dy=0){
 if(!meta?.route?.length)return;
 ctx.save();ctx.translate(dx,dy);ctx.scale(1.024,1.024);
 for(let car=FRONTIER_TRAIN_CARS-1;car>=0;car--){
  const p=projectedTrainPose(meta,time,car,reduced);if(!p?.v)continue;
  const sign=p.dx<0?-1:1,px=p.x*w,py=p.y*h,scale=Math.max(2.6,Math.min(28,p.h*h/1.80)),tilt=Math.atan2(p.dy*h,Math.max(.001,Math.abs(p.dx*w)));
  ctx.save();ctx.translate(px,py);ctx.rotate(tilt*sign);ctx.scale(scale*sign,scale);
  rect(ctx,-1.0,-.34,1.98,.17,"#241f24");
  for(const x of [-.64,.63]){dot(ctx,x,-.18,.24,"#211e25");dot(ctx,x,-.18,.11,"#967657");}
  if(car===0){
   rect(ctx,-.91,-1.02,.83,.68,"#713b32");rect(ctx,-.84,-.93,.27,.32,"#dfb77b");rect(ctx,-.20,-.82,1.08,.45,"#282a2b");dot(ctx,.86,-.59,.23,"#322b29");rect(ctx,-.97,-1.10,.96,.14,"#4c3028");
   rect(ctx,.42,-1.09,.20,.46,"#282628");rect(ctx,.34,-1.12,.36,.10,"#ac8051");rect(ctx,.02,-.87,.08,.53,"#a07c4e");rect(ctx,.65,-.87,.09,.53,"#ae824a");
   path(ctx,[[.87,-.39],[1.10,-.31],[1.17,-.17],[.83,-.17]],"#9a7144");dot(ctx,1.02,-.65,.13,"#ffe0a0");
  }else{
   path(ctx,[[-.94,-.92],[.94,-.92],[.79,-.35],[-.79,-.35]],"#693b2e");rect(ctx,-.94,-.95,1.88,.12,"#b78955");rect(ctx,-.83,-.48,1.66,.075,"#997348");
   for(const x of [-.55,.0,.55])rect(ctx,x,-.81,.055,.32,"#af8150");
   path(ctx,[[-.82,-.95],[-.54,-1.16],[-.18,-1.23],[.18,-1.17],[.48,-1.25],[.80,-.95]],"#493d35");
  }
  ctx.restore();
 }
 ctx.restore();
}
