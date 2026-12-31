import {drawDiscoveryCache,validateDiscoveryCache} from "./discoveryland-cache-v7.js?v=disc1";
import {drawProjectedFrontierTrain,validFrontierTrainProjection} from "./frontier-train-v7.js?v=thunder1";
// Low-GPU V4 Fireworks fallback. The three new middle-land layers are
// transparent captures of our original WebGL scenery, not unrelated art.
// All simulation, hit tests, sky twinkle, flowing water and firework light
// remain live. Castle and balcony use the existing verified authored assets.
import {paintCloudVeil} from './scenery-painter-v4.js?v=vmk4art';
import {LAND_SKIES} from "./land-scenery-v4.js?v=vistas0045";
const oldBase=new URL('./vistas/backdrops/',import.meta.url),base=new URL('./vistas/backdrops-v4/',import.meta.url),images=new Map();
let landMeta=null,metaPromise=null,glowLayer=null,glowKey=null;
const cloudVeils=new Map(),cloudPending=new Set();
function scheduleCloud(index){if(!LAND_SKIES[index]||cloudVeils.has(index)||cloudPending.has(index))return;cloudPending.add(index);const build=()=>{try{const c=document.createElement('canvas');c.width=256;c.height=128;paintCloudVeil(c.getContext('2d'),256,128,index);cloudVeils.set(index,c);}finally{cloudPending.delete(index);}};if(typeof requestIdleCallback==='function')requestIdleCallback(build,{timeout:600});else setTimeout(build,40);}
const variantFor=(w,h)=>w/h<1.02?'portrait':'wide';
const finite=n=>Number.isFinite(n),validPoint=p=>p&&finite(p.x)&&finite(p.y)&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1;
function preloadMeta(){
 if(!metaPromise)metaPromise=fetch(new URL('land-meta.json?v=vistas0045',base)).then(r=>{if(!r.ok)throw Error('V4 glow metadata unavailable');return r.json();}).then(meta=>{
  if(!meta||meta.version!==4)throw Error('Invalid V4 backdrop metadata');
  for(const v of ['wide','portrait']){
   if(!Array.isArray(meta[v])||meta[v].length!==5)throw Error('Invalid V4 backdrop variant');
   for(const row of meta[v]){
    if(!row||!Array.isArray(row.glows)||row.glows.length>130||row.glows.some(p=>!validPoint(p)||!finite(p.r)||p.r<=0||p.r>.04))throw Error('Invalid V4 glow points');
    if(!Array.isArray(row.falls)||row.falls.length>3||row.falls.some(q=>!Array.isArray(q)||q.length!==4||q.some(p=>!validPoint(p))))throw Error('Invalid waterfall geometry');
    if(!Array.isArray(row.river)||row.river.length>16||row.river.some(p=>!validPoint(p)))throw Error('Invalid river geometry');
    if(row.train!==undefined&&!validFrontierTrainProjection(row.train))throw Error('Invalid Frontierland train projection');
   }
  }
  landMeta=meta;
 }).catch(()=>{});
 return metaPromise;
}
function load(variant,id){
 const key=variant+'-'+id;if(!images.has(key)){
  const img=new Image();img.decoding='async';
  const fromNew=Number.isInteger(id)&&id>=0&&id<4;
  img.src=new URL(key+'.webp?v='+(id===0?'court3':id===1?'isle1':id===2?'disc1':id===3?'thunder1':'2'),fromNew?base:oldBase).href;images.set(key,img);
 }return images.get(key);
}
const ready=im=>im?.complete&&im.naturalWidth>0;
export function preloadCachedNightBackdrops(w,h){
 try{preloadMeta();const variant=variantFor(Math.max(1,w),Math.max(1,h));for(let i=0;i<5;i++){load(variant,i);scheduleCloud(i);}load(variant,'balcony');}catch{}
}
function glowCanvas(variant,index,w,h){
 const row=landMeta?.[variant]?.[index];if(!row){preloadMeta();return null;}
 const key=variant+'-'+index+'-'+w+'-'+h;if(key===glowKey)return glowLayer;
 const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');if(!ctx)return null;ctx.globalCompositeOperation='screen';
 for(const p of row.glows){
  const x=p.x*w,y=p.y*h,r=Math.max(2.5,p.r*Math.min(w,h)*1.5),g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'#ffeebd78');g.addColorStop(.3,'#ffcf7a38');g.addColorStop(1,'#ffb75b00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
 }
 glowKey=key;glowLayer=c;return c;
}
function drawFlash(ctx,w,h,time,bursts,reduced,index){
 if(reduced)return;
 const b=bursts.filter(b=>b.grade?.points>0&&time-(b.wallNow??b.now)>=0&&time-(b.wallNow??b.now)<1050).at(-1);if(!b)return;
 const age=(time-(b.wallNow??b.now))/1050,col=/^#[0-9a-f]{6}$/i.test(b.color||'')?b.color:'#a5c9ff',x=w*.28+b.x*.44,y=h*.80,r=Math.max(w*.65,h*.38),g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col+'78');g.addColorStop(.45,col+'25');g.addColorStop(1,col+'00');ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=(index>0&&index<4?.60:.48)*Math.pow(1-age,1.3);ctx.fillStyle=g;ctx.fillRect(0,h*.43,w,h*.57);ctx.restore();
}
function poly(ctx,points,w,h){ctx.beginPath();for(let i=0;i<points.length;i++){const p=points[i];if(i===0)ctx.moveTo(p.x*w,p.y*h);else ctx.lineTo(p.x*w,p.y*h);}ctx.closePath();}
const lerp=(a,b,f)=>a+(b-a)*f;
function lerpPoint(a,b,f){return{x:lerp(a.x,b.x,f),y:lerp(a.y,b.y,f)};}
function rand(i){const v=Math.imul(i+1,2654435761)>>>0;return(v%100079)/100079;}
function quad(q,u,v){const a=lerpPoint(q[0],q[1],u),b=lerpPoint(q[3],q[2],u);return lerpPoint(a,b,v);}
function animateWater(ctx,w,h,row,time,index,dx,dy,reduced){
 if(reduced||!row)return;
 ctx.save();ctx.translate(dx,dy);ctx.scale(1.024,1.024);
 // Projected river polygon comes directly from the original 3D river.
 // Thin reflection lines flow inside it, never across the dark sky.
 if(row.river?.length>=3){
  ctx.save();poly(ctx,row.river,w,h);ctx.clip();ctx.globalCompositeOperation='screen';const n=w<560?16:28,seconds=time*.001;
  for(let i=0;i<n;i++){const x=w*(.04+.91*rand(i*7+112)),y=h*(.76+.22*rand(i*7+223)),len=Math.max(3,w*(.003+.018*rand(i*7+711))),alpha=(.045+.075*rand(i*7+992))*(.65+.35*Math.sin(seconds*1.27+i*.72));ctx.strokeStyle=index===1?'#a8e7ed':'#ffdca4';ctx.globalAlpha=alpha;ctx.lineWidth=Math.max(.7,h*.0009);ctx.beginPath();const offset=Math.sin(seconds*.72+i*.8)*w*.005;ctx.moveTo(x-len*.5+offset,y);ctx.lineTo(x+len*.5+offset,y);ctx.stroke();}
  ctx.restore();
 }
 // Captured cascades keep their baked highlights; independent falling fine
 // streaks and foam drift make the cached version visibly animated on phones
 // without allocating a new GPU texture or generating particles per frame.
 for(const q of row.falls||[]){
  ctx.save();poly(ctx,q,w,h);ctx.clip();ctx.globalCompositeOperation='screen';ctx.strokeStyle='#d5f9ff';ctx.lineCap='round';const n=w<560?19:29;
  for(let i=0;i<n;i++){
   const u=.035+.93*rand(i*17+15),start=(time*.00021+rand(i*13+451))%1,length=.08+.21*rand(i*7+883),end=Math.min(1,start+length),a=quad(q,u,start),b=quad(q,u+(rand(i*17+313)-.5)*.012,end);
   ctx.globalAlpha=.12+.23*rand(i*29+918);ctx.lineWidth=Math.max(.7,w*(.00055+.0010*rand(i*3+22)));ctx.beginPath();ctx.moveTo(a.x*w,a.y*h);ctx.lineTo(b.x*w,b.y*h);ctx.stroke();
  }
  ctx.restore();
 }
 ctx.restore();
}
const oldPalette=['#050c28','#111c42','#282c56','#403251','#523756'];
function paintSky(ctx,w,h,index,time,reduced){
 const pal=LAND_SKIES[index]||oldPalette,stops=LAND_SKIES[index]?[0,.33,.60,.82,1]:[0,.56,.72,.90,1],g=ctx.createLinearGradient(0,0,0,h);
 for(let i=0;i<stops.length;i++)g.addColorStop(stops[i],pal[i]);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 const veil=cloudVeils.get(index);if(veil){const shift=reduced?0:Math.sin(time*.00007+index*.6)*w*.008;ctx.drawImage(veil,-w*.012+shift,0,w*1.024,h);}else scheduleCloud(index);
 // Broad low-contrast haze drifts independently of the anchored balcony.
 const hx=w*(.43+(reduced?0:.12*Math.sin(time*.00013+index))),hy=h*(index===2?.75:.43),rad=Math.max(w,h)*.54,z=ctx.createRadialGradient(hx,hy,0,hx,hy,rad),hue=index===2?'#df834c17':index===1?'#82c9df19':'#7c89bd14';
 z.addColorStop(0,hue);z.addColorStop(.46,index===2?'#ce569710':'#596fa309');z.addColorStop(1,'#6f7eac00');ctx.fillStyle=z;ctx.fillRect(0,0,w,h);
}
export function drawCachedNightBackdrop(ctx,w,h,index,time,bursts=[],reduced=false){
 const variant=variantFor(w,h),scape=load(variant,index),frame=index===4?load(variant,'balcony'):null;if(!ready(scape)||(frame&&!ready(frame)))return false;
 paintSky(ctx,w,h,index,time,reduced);
 const drift=reduced?0:Math.sin(time*.00030+index*.72)*Math.min(4.5,w*.009),rise=reduced?0:Math.cos(time*.00021+index)*Math.min(2.1,h*.003),dx=-w*.012+drift,dy=-h*.012+rise;
 ctx.drawImage(scape,dx,dy,w*1.024,h*1.024);
 const row=landMeta?.[variant]?.[index];animateWater(ctx,w,h,row,time,index,dx,dy,reduced);
 const glow=glowCanvas(variant,index,w,h);if(glow){ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=reduced?.80:.80+Math.sin(time*.0009+index)*.07;ctx.drawImage(glow,dx,dy,w*1.024,h*1.024);ctx.restore();}
 if(index===2&&validateDiscoveryCache(row?.discovery))drawDiscoveryCache(ctx,w,h,row.discovery,time,dx,dy,reduced);
 if(index===3&&row?.train)drawProjectedFrontierTrain(ctx,w,h,row.train,time,reduced,dx,dy);
 if(frame)ctx.drawImage(frame,0,0,w,h);
 drawFlash(ctx,w,h,time,bursts,reduced,index);return true;
}
