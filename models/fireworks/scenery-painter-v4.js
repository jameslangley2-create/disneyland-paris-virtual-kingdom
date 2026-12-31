// Original deterministic surface and atmospheric pigment. No photographs,
// image downloads, target-dependent particles, or per-frame texture uploads.
// Texture seams wrap explicitly; the compact renderer receives only the
// diffuse maps, whilst desktop may use the matching modest normal maps.
const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=x=>x*x*(3-2*x);
const fract=x=>x-Math.floor(x);
const mod=(x,n)=>((x%n)+n)%n;
function hash(x,y,seed){
 let v=Math.imul(x+37,374761393)^Math.imul(y+113,668265263)^Math.imul(seed+73,1274126177);
 v=Math.imul(v^(v>>>13),1274126177);return((v^(v>>>16))>>>0)/4294967295;
}
function value(u,v,nx,ny,seed){
 const x=u*nx,y=v*ny,i=Math.floor(x),j=Math.floor(y),fx=smooth(fract(x)),fy=smooth(fract(y));
 const a=hash(mod(i,nx),mod(j,ny),seed),b=hash(mod(i+1,nx),mod(j,ny),seed);
 const c=hash(mod(i,nx),mod(j+1,ny),seed),d=hash(mod(i+1,nx),mod(j+1,ny),seed);
 return lerp(lerp(a,b,fx),lerp(c,d,fx),fy);
}
function fbm(u,v,nx,ny,seed){return .53*value(u,v,nx,ny,seed)+.27*value(u,v,nx*2,ny*2,seed+14)+.13*value(u,v,nx*4,ny*4,seed+29)+.07*value(u,v,nx*8,ny*8,seed+73);}
function stripe(t,bias=.09){const x=fract(t),d=Math.min(x,1-x);return Math.exp(-((d/bias)**2));}
// Coarse natural fracture cells: irregular Voronoi boundary, with
// each segment faded by the separate macro pigment (not a tiled brick grid).
function fracture(u,v,nx,ny,seed){
 const x=u*nx,y=v*ny,ix=Math.floor(x),iy=Math.floor(y);let first=Infinity,second=Infinity;
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
  const xx=ix+i,yy=iy+j,wx=mod(xx,nx),wy=mod(yy,ny),cx=xx+.12+.76*hash(wx,wy,seed),cy=yy+.12+.76*hash(wx,wy,seed+119);
  const d=(x-cx)**2+(y-cy)**2;if(d<first){second=first;first=d;}else if(d<second)second=d;
 }
 return Math.exp(-(((Math.sqrt(second)-Math.sqrt(first))/.053)**2));
}
function channels(style,u,v){
 const fine=value(u,v,53,57,921),grain=fbm(u,v,8,10,402),macro=fbm(u,v,3,4,701),ridge=fbm(u,v,9,5,862),freckle=value(u,v,88,76,105);
 if(style==='sandstone'){
  const warpv=v+(fbm(u,v,3,4,88)-.5)*.105+(value(u,v,15,8,92)-.5)*.023;
  const stripeMask=.50+.50*value(u,v,3,13,70),bedding=stripe(warpv*7.0+.26*Math.sin(u*Math.PI*2),.095)*stripeMask,thin=stripe(warpv*18.0+.15*Math.sin(u*Math.PI*6),.06)*stripeMask, fissure=fracture(u,v,6,5,72)*clamp((value(u,v,5,7,43)-.27)*2.2);
  const layer=.5+.5*Math.sin(warpv*10*Math.PI+macro*1.9),rough=(grain-.5)*.36+(fine-.5)*.20+(freckle-.5)*.055;
  const h=clamp(.50+layer*.15-bedding*.26-thin*.10-fissure*.13+rough);
  const shade=.92+(layer-.5)*.29+(grain-.5)*.42-bedding*.28-thin*.13-fissure*.17+(fine-.5)*.20+(freckle-.5)*.055;
  return [h,clamp((223*shade+macro*12)/255),clamp((198*shade+grain*7)/255),clamp((159*shade+layer*13)/255)];
 }
 if(style==='wet-cliff'){
  const y=v+(fbm(u,v,4,3,106)-.5)*.12,stria=stripe(y*9+.24*Math.sin(u*Math.PI*4),.083)*(.25+.75*value(u,v,4,11,170)),crack=fracture(u,v,7,6,83)*clamp((value(u,v,7,8,94)-.25)*2.4);
  const moss=clamp((fbm(u,v,5,6,78)-.45)*4)*(1-stria*.6),damp=clamp((ridge-.48)*3.2);
  const h=clamp(.54+(grain-.5)*.49-stria*.19-crack*.20+(fine-.5)*.20+(freckle-.5)*.05+moss*.08);
  const lit=.91+(macro-.5)*.30+(grain-.5)*.45-stria*.20-crack*.24-damp*.10+(fine-.5)*.17;
  return [h,clamp((198*lit-moss*21)/255),clamp((204*lit+moss*7)/255),clamp((196*lit-moss*27+damp*16)/255)];
 }
 if(style==='copper'||style==='verdigris'){
  const panel=stripe(v*4,.035)+stripe(u*4+.04*Math.sin(v*Math.PI*2),.025),oxid=clamp((fbm(u,v,6,5,723)-.42)*3.4),pit=Math.max(0,(freckle-.73)*3.7),rivet=Math.exp(-(((fract(u*4)-.085)/.045)**2+((fract(v*4)-.085)/.045)**2));
  const h=clamp(.55-panel*.13+(grain-.5)*.12-pit*.027+rivet*.13);
  const shade=.91+(macro-.5)*.25+(grain-.5)*.25-panel*.17-pit*.115+rivet*.13,green=style==='verdigris';
  return [h,clamp(((green?214:231)*shade-oxid*(green?16:26))/255),clamp(((green?226:216)*shade+oxid*(green?9:1))/255),clamp(((green?221:189)*shade+oxid*(green?13:8))/255)];
 }
 if(style==='pave'){
  const uu=u*8+(Math.floor(v*16)%2)*.47+(value(u,v,8,16,1009)-.5)*.14,vv=v*16+(value(u,v,13,17,121)-.5)*.11;
  const cellX=mod(Math.floor(uu),8),cellY=mod(Math.floor(vv),16),a=fract(uu),b=fract(vv);
  const edge=Math.min(a,1-a,b,1-b),joint=clamp((.09-edge)/.065),bevel=clamp(edge/.12),tile=.65+hash(cellX,cellY,901)*.31;
  const h=clamp(tile*.22+bevel*.54-joint*.18+(grain-.5)*.06),shade=tile+(.15*bevel)-(joint*.38)+(fine-.5)*.14;
  return [h,clamp((220*shade)/255),clamp((205*shade+5)/255),clamp((189*shade+10)/255)];
 }
 if(style==='limestone'){
  const u1=u*4+(Math.floor(v*8)%2)*.5+(value(u,v,5,11,19)-.5)*.07,v1=v*8+(value(u,v,8,10,44)-.5)*.055;
  const a=fract(u1),b=fract(v1),e=Math.min(a,1-a,b,1-b),j=clamp((.048-e)/.038),tile=.85+hash(mod(Math.floor(u1),4),mod(Math.floor(v1),8),34)*.15,bevel=clamp(e/.08);
  const h=clamp(.42+bevel*.21-j*.09+(grain-.5)*.13),shade=.96+(tile-.92)*.27+(grain-.5)*.22+(fine-.5)*.06-j*.18;
  return [h,clamp((223*shade)/255),clamp((215*shade)/255),clamp((199*shade+5)/255)];
 }
 if(style==='soil'){
  const vein=stripe((v+(macro-.5)*.17)*6+.2*Math.sin(u*Math.PI*2),.07),gravel=.45*freckle+.55*fine,damp=clamp((grain-.40)*2.6);
  const h=clamp(.45+(grain-.5)*.42+(gravel-.5)*.18-vein*.09),shade=.84+(macro-.5)*.22+(gravel-.5)*.24-vein*.12;
  return [h,clamp((207*shade-damp*15)/255),clamp((197*shade+damp*9)/255),clamp((172*shade+damp*4)/255)];
 }
 return [.5,grain,grain,grain];
}
export function paintSurfaceMap(ctx,w,h,style,{normalCtx=null,strength=2.4}={}){
 const height=new Float32Array(w*h),pixels=ctx.createImageData(w,h),data=pixels.data;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x,[z,r,g,b]=channels(style,(x+.5)/w,(y+.5)/h);height[i]=z;data[i*4]=Math.round(r*255);data[i*4+1]=Math.round(g*255);data[i*4+2]=Math.round(b*255);data[i*4+3]=255;
 }
 ctx.putImageData(pixels,0,0);
 if(!normalCtx)return;const n=normalCtx.createImageData(w,h),out=n.data;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x,nx=(height[y*w+mod(x-1,w)]-height[y*w+mod(x+1,w)])*strength,ny=(height[mod(y-1,h)*w+x]-height[mod(y+1,h)*w+x])*strength,nz=1,d=Math.hypot(nx,ny,nz);
  out[i*4]=Math.round(127.5*(1+nx/d));out[i*4+1]=Math.round(127.5*(1+ny/d));out[i*4+2]=Math.round(127.5*(1+nz/d));out[i*4+3]=255;
 }normalCtx.putImageData(n,0,0);
}
// A coherent stratified thin cloud veil: deliberately low luminance, no
// bright twinkles or sparks in the target sky. Existing UI stars remain live.
export function paintCloudVeil(ctx,w,h,index){
 const pixels=ctx.createImageData(w,h),d=pixels.data,seed=8381+index*31;
 const col=index===2?[179,78,112]:index===1?[79,129,146]:[98,113,164];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=(x+.5)/w,v=(y+.5)/h;
  const wave=.45+.13*Math.sin(u*Math.PI*2+.4*index),vertical=clamp(1-Math.abs(v-wave)/.30);
  const a=fbm(u,v,3,18,seed),b=fbm(u,v,5,29,seed+307),ribbon=clamp((a*.76+b*.24-.46)*3.7)*vertical;
  const cloud=ribbon*ribbon*36;
  // Discovery sky is darkest at the edges; a local ember-colored horizon
  // behind the dome echoes the original show's warm silhouette.
  const glow=index===2?Math.exp(-(((u-.57)/.28)**2+((v-.84)/.17)**2))*62:0,alpha=Math.min(255,cloud+glow),i=(y*w+x)*4;
  if(alpha>0){d[i]=Math.round((col[0]*cloud+218*glow)/alpha);d[i+1]=Math.round((col[1]*cloud+102*glow)/alpha);d[i+2]=Math.round((col[2]*cloud+43*glow)/alpha);d[i+3]=Math.round(alpha);}
 }
 ctx.putImageData(pixels,0,0);
}
