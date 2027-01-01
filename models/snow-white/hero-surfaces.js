// Original, reference-led painted surfaces for the Snow White show sets.
// All maps are locally authored, deterministic and tileable, with dimensional
// height detail (no photo/source downloads and no dependency on Canvas/Image).
// Only two small stone/mineral maps receive normals on compact devices; others retain the
// sculpted pigment/geometry with dramatically lower texture and shader cost.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const fract=x=>x-Math.floor(x),wrap=(x,n)=>((x%n)+n)%n;
function hash(x,y,seed=0){let q=Math.imul(x+7919,0x1b873593)^Math.imul(y+104729,0x85ebca6b)^Math.imul(seed+17,0xc2b2ae35);q=Math.imul(q^(q>>>15),0x2c1b3c6d);q=Math.imul(q^(q>>>12),0x297a2d39);return ((q^(q>>>15))>>>0)/4294967296;}
function noise(u,v,nx,ny,seed=0){const X=u*nx,Y=v*ny,x=Math.floor(X),y=Math.floor(Y),a=X-x,b=Y-y,A=a*a*(3-2*a),B=b*b*(3-2*b),at=(i,j)=>hash(wrap(i,nx),wrap(j,ny),seed);return mix(mix(at(x,y),at(x+1,y),A),mix(at(x,y+1),at(x+1,y+1),A),B);}
const pDist=(u,v)=>{const d=Math.abs(u-v);return Math.min(d,1-d);};
function cellular(u,v,nx,ny,seed){const X=u*nx,Y=v*ny,x=Math.floor(X),y=Math.floor(Y);let a=99,b=99,value=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const xx=x+i,yy=y+j,ix=wrap(xx,nx),iy=wrap(yy,ny),px=xx+.18+.64*hash(ix,iy,seed),py=yy+.18+.64*hash(ix,iy,seed+1),d=(px-X)**2+(py-Y)**2;if(d<a){b=a;a=d;value=hash(ix,iy,seed+3);}else if(d<b)b=d;}return [Math.sqrt(a),Math.sqrt(b)-Math.sqrt(a),value];}
function sample(kind,u,v,i,j){
 const n=noise(u,v,7,7,27),fine=noise(u,v,43,43,91),grain=hash(i,j,88),f=noise(u,v,17,19,29);
 let tone=.82,h=.5,red=1,green=1,blue=1;
 if(kind==='oak'){
  // Old carved oak: longitudinal grain flows around actual asymmetrical
  // knots, with dark annual rings, hairline splits and lighter ridge lips.
  let flow=u+(.020*Math.sin(TAU*v*2)+.015*Math.sin(TAU*v*5))+noise(u,v,6,4,12)*.072;
  let knot=0,knotRing=0;
  for(const [kx,ky,rx,ry] of [[.22,.26,.115,.22],[.74,.68,.095,.18],[.47,.88,.064,.135]]){
   const du=pDist(u,kx),dv=pDist(v,ky),r=Math.hypot(du/rx,dv/ry),g=Math.exp(-r*r*1.35);
   flow+=Math.sign(u-kx)*g*.085;knot=Math.max(knot,Math.exp(-r*r*7.0));knotRing+=Math.exp(-r*r*.52)*Math.pow(.5+.5*Math.cos(r*TAU*4.8),6);
  }
  const streak=Math.pow(.5+.5*Math.cos(TAU*(flow*34+noise(u,v,12,3,15)*.8)),9),fineStreak=Math.pow(.5+.5*Math.sin(TAU*(flow*83+noise(u,v,14,4,16)*.45)),13),split=Math.pow(.5+.5*Math.cos(TAU*(flow*11+noise(u,v,3,4,17)*.27)),27)*(.35+.65*n);
  tone=.82+.13*n+.08*f-.22*streak-.11*fineStreak-.12*split-.20*knot-.12*knotRing+.035*(grain-.5);
  h=.61+.11*f-.10*streak-.055*fineStreak-.10*split-.13*knot-.05*knotRing;
  red=1.045;green=.975;blue=.91+.06*n;
 }else if(kind==='ashlar'){
  // Pitted lime-bound stone and rubbed chisel facets; tile is one stone,
  // not a repeated grid of miniature bricks. Irregular veins and tiny
  // natural pore shadows read in close-up from the mine car.
  const nn=noise(u,v,13,13,42),[d,edge,block]=cellular(u+.037*(n-.5),v+.045*(f-.5),8,7,52),cleft=Math.max(0,1-edge/.070),ridge=Math.max(0,1-Math.abs(edge-.115)/.065);
  const pore=Math.pow(Math.max(0,1-d/.18),2.5),lichen=Math.pow(Math.max(0,(n-.56)*2.25),1.4);
  const wisps=.5+.5*Math.sin(TAU*(u*2.1+v*.85+noise(u,v,7,5,54)*.65)),chisel=noise(u+.011*Math.sin(v*TAU*2),v,54,83,56);
  // Mineral pores and worn limestone pigment, not oversized cracks
  // repeating on every dressed stone.
  tone=.87+.17*(n-.5)+.12*(nn-.5)+.095*(fine-.5)+.055*(grain-.5)-.043*cleft+.018*ridge-.11*pore+.045*(wisps-.5)+.045*(chisel-.5);
  h=.53+.17*(nn-.5)+.14*(fine-.5)+.08*(grain-.5)-.040*cleft+.025*ridge-.18*pore+.078*(chisel-.5);
  red=1.025+.022*block;green=.985+.07*lichen;blue=.99-.03*lichen;
 }else if(kind==='bark'){
  // Dark woodland's bark has deep vertical meandering furrows and
  // scale-like splitting along the grain, not stone texture on cylinders.
  const warp=noise(u,v,5,3,61)*.105+.014*Math.sin(v*TAU*3),x=u+warp,c0=Math.abs(Math.sin(TAU*(x*13+noise(u,v,9,3,62)*.31))),c1=Math.abs(Math.sin(TAU*(x*31+noise(u,v,14,5,63)*.23))),furrow=Math.pow(Math.max(0,1-c0/.38),2),secondary=Math.pow(Math.max(0,1-c1/.22),2);
  const split=(1-Math.abs(2*noise(u,v,18,8,64)-1))*Math.pow(.5+.5*Math.cos(TAU*(v*11+x*3)),14),moss=Math.pow(Math.max(0,(n-.56)*2.2),1.8);
  tone=.78+.17*n+.12*f-.29*furrow-.11*secondary-.10*split+.055*(grain-.5);
  h=.61+.18*f-.33*furrow-.12*secondary-.08*split;red=1.03-.10*moss;green=.95+.13*moss;blue=.91+.09*moss;
 }else if(kind==='mineral'){
  // Volcanic/limestone mineral strata. Jagged branching faults, fractured
  // crystal grains with sharp shadowed boundaries and broad angular shelves.
  const warp=noise(u,v,5,5,71),[d,edge,cell]=cellular(u+.065*(warp-.5),v+.035*(n-.5),10,9,73),layer=fract(v*8+u*2+(.35*noise(u,v,6,3,74))),fault=Math.max(0,1-edge/.065),rib=Math.max(0,1-Math.abs(layer-.68)/.12),vein=Math.pow(Math.max(0,1-Math.abs(layer-.20)/.11),2);
  const glint=Math.pow(Math.max(0,1-d/.14),3)*(.35+.65*cell);
  tone=.76+.18*n+.16*(cell-.5)+.085*(fine-.5)-.22*fault+.095*rib+.07*vein+.10*glint+.045*(grain-.5);
  h=.54+.16*(cell-.5)+.18*(f-.5)-.25*fault+.10*rib+.055*vein+.08*glint;
  red=.97+.06*cell;green=.98+.035*n;blue=1.045+.018*glint;
 }else if(kind==='folkCeramic'){
  // Blue hand-painted folk porcelain: broad cream glaze, two cobalt
  // bands and little individually shaped leaf flourishes around the cup.
  const wave=Math.sin(TAU*u*7),leaf=Math.exp(-Math.pow((v-.50-.12*wave)/.043,2))*Math.pow(.5+.5*Math.sin(TAU*u*14),3),dot=Math.exp(-Math.pow((v-.52)/.085,2))*Math.pow(.5+.5*Math.sin(TAU*u*7+.9),14),band=Math.max(Math.exp(-Math.pow((v-.18)/.018,2)),Math.exp(-Math.pow((v-.82)/.018,2)),.65*Math.exp(-Math.pow((v-.25)/.011,2)),.65*Math.exp(-Math.pow((v-.75)/.011,2))),p=clamp(Math.max(leaf,dot,band));
  const v0=.93+.035*(grain-.5)+.025*(fine-.5);
  return [mix(v0,.21,p),mix(v0*.94,.42,p),mix(v0*.83,.66,p),.5];
 }else if(kind==='grotto'){
  // Natural uncut cave limestone with irregular layered fissures,
  // mineral dust and speckled chert, not a repeated paving-cell grid.
  const warp=noise(u,v,6,5,131),long=noise(u+.13*warp,v,17,9,133),fine2=noise(u,v,57,43,135),
   cleft=Math.abs(Math.sin(TAU*(v*4.7+u*.75+warp*.95+.21*long))),
   crossFault=Math.abs(Math.sin(TAU*(u*3.2-v*.8+noise(u,v,5,9,137)*.82))),
   a=Math.pow(Math.max(0,1-cleft/.13),1.5),b=Math.pow(Math.max(0,1-crossFault/.075),2.2),
   shelf=Math.pow(Math.max(0,1-Math.abs(cleft-.34)/.18),1.2);
  tone=.78+.18*(n-.5)+.16*(long-.5)+.10*(fine2-.5)+.045*(grain-.5)-.12*a-.065*b+.07*shelf;
  h=.55+.18*(long-.5)+.11*(fine2-.5)-.15*a-.065*b+.055*shelf;red=.99;green=1.0;blue=1.03;
 }else if(kind==='thatch'){
  // Overlapping straw bundles laid in the curved roof flow.
  const wave=noise(u,v,9,4,83)*.077+.016*Math.sin(v*TAU*3),q=u+wave,
   strand=Math.pow(.5+.5*Math.cos(TAU*(q*77+noise(u,v,14,5,84)*.7)),9),
   finer=Math.pow(.5+.5*Math.sin(TAU*(q*112+.25*f)),10),
   lay=fract(v*9+noise(u,v,10,5,85)*.34),joint=Math.pow(Math.max(0,1-Math.abs(lay-.09)/.09),1.5);
  tone=.84+.16*(n-.5)+.12*(f-.5)-.18*strand-.08*finer-.17*joint+.055*(grain-.5);
  h=.55+.16*(f-.5)-.13*strand-.09*joint;red=1.06;green=.96;blue=.83+.08*n;
 }else if(kind==='stucco'){
  // Age-softened lime plaster, hand-trowel mottling and tiny pores.
  const a=noise(u,v,29,29,101),b=noise(u,v,61,57,103),[d,edge]=cellular(u+.012*n,v+.015*f,16,13,105),
   pore=Math.pow(Math.max(0,1-d/.20),2),crease=Math.max(0,1-edge/.055)*(n>.52?.45:.08);
  tone=.91+.10*(n-.5)+.09*(f-.5)+.07*(a-.5)+.045*(b-.5)-.10*pore-.046*crease+.025*(grain-.5);
  h=.52+.10*(a-.5)+.08*(b-.5)-.15*pore-.03*crease;red=1.04;green=.99;blue=.94+.04*n;
 }else if(kind==='water'){
  // Original dark pool ripple pigments, no reflection render target.
  const flow=noise(u,v,6,9,121),f2=noise(u,v,14,19,123),
   a=Math.abs(Math.sin(TAU*(v*9+u*1.1+flow*.7))),
   b=Math.abs(Math.sin(TAU*(v*13-u*.9+f2*.45))),
   ribbon=Math.pow(Math.max(0,1-a/.26),4),secondary=Math.pow(Math.max(0,1-b/.21),5);
  const q=.32+.30*flow+.16*f2+.18*ribbon+.07*secondary;
  return [clamp(q*.49),clamp(q*.78),clamp(q*1.01),.5];
 }else if(kind==='linen'){
  const a=Math.pow(.5+.5*Math.cos(TAU*u*64),6),b=Math.pow(.5+.5*Math.cos(TAU*v*64),6),thread=((Math.floor(u*64)+Math.floor(v*64))%2===0?a:b);
  tone=.83+.12*n+.095*thread-.10*Math.max(a,b)+.035*(grain-.5);h=.52+.095*thread;red=1.035;green=.99;blue=.96;
 }
 return [clamp(tone*red),clamp(tone*green),clamp(tone*blue),clamp(h)];
}
export function createHeroScenicSurfaces(scene,{compact=false,textures=[]}={}){
 const B=BABYLON,maps={};
 for(const kind of ['oak','ashlar','bark','mineral','folkCeramic','linen','thatch','stucco','water','grotto']){
  const detailed=['oak','bark','mineral'].includes(kind),N=compact?(detailed?192:128):(detailed?384:256),px=new Uint8Array(N*N*4),heights=new Float32Array(N*N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const q=sample(kind,x/N,y/N,x,y),i=y*N+x;px[4*i]=Math.round(q[0]*255);px[4*i+1]=Math.round(q[1]*255);px[4*i+2]=Math.round(q[2]*255);px[4*i+3]=255;heights[i]=q[3];}
  function upload(data,type){const t=B.RawTexture.CreateRGBATexture(data,N,N,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);t.name='snow-hero-'+kind+'-'+type;t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=compact?1:4;t.metadata={snowHeroSurface:true,kind,type,width:N,height:N};textures.push(t);return t;}
  const albedo=upload(px,'albedo'),repeat=kind==='oak'?1.0:kind==='mineral'?1.35:kind==='bark'?1.0:kind==='ashlar'?1.0:kind==='linen'?1.0:1.0;
  albedo.uScale=albedo.vScale=repeat;let normal=null;
  if((!compact&&['oak','ashlar','bark','mineral','thatch','stucco','grotto'].includes(kind))||(compact&&['mineral','ashlar'].includes(kind))){
   const data=new Uint8Array(N*N*4),at=(x,y)=>heights[wrap(y,N)*N+wrap(x,N)],strength=(kind==='mineral'?6.0:kind==='bark'?4.6:3.0);
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){let dx=(at(x+1,y)-at(x-1,y))*strength,dy=(at(x,y+1)-at(x,y-1))*strength,l=Math.hypot(dx,dy,1),i=(y*N+x)*4;data[i]=Math.round(127.5*(1-dx/l));data[i+1]=Math.round(127.5*(1-dy/l));data[i+2]=Math.round(127.5*(1+1/l));data[i+3]=255;}
   normal=upload(data,'normal');normal.uScale=normal.vScale=repeat;normal.level=kind==='mineral'?.62:kind==='bark'?.45:.34;
  }
  maps[kind]={albedo,normal};
 }
 return maps;
}
export function applyHeroSurface(m,map,{specular=.065,power=36}={}){
 if(!m||!map)return;m.diffuseTexture=map.albedo;m.specularColor.set(specular,specular,specular);m.specularPower=power;if(map.normal)m.bumpTexture=map.normal;
}
