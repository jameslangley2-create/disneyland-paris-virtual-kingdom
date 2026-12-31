// Original authored Pirate Treasure Room scenery, in game metres. The cave
// is a closed, sculpted rock vault, not repeated isolated low-poly balls.
// All terrain below head height is outside the existing playable stone disk.
// Material artwork is deterministic and locally generated; no external media.
const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const wrap=(x,n)=>((x%n)+n)%n;
function hash(x,y,seed=1){let a=Math.imul(x+1871,0x1b873593)^Math.imul(y+1511,0x85ebca6b)^Math.imul(seed,0xc2b2ae35);a=Math.imul(a^(a>>>15),0x2c1b3c6d);a=Math.imul(a^(a>>>12),0x297a2d39);return ((a^(a>>>15))>>>0)/4294967296;}
function noise(u,v,nx,ny,s){const x=u*nx,y=v*ny,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,A=a*a*(3-2*a),C=b*b*(3-2*b),h=(X,Y)=>hash(wrap(X,nx),wrap(Y,ny),s);return mix(mix(h(i,j),h(i+1,j),A),mix(h(i,j+1),h(i+1,j+1),A),C);}
function edges(u,v,nx,ny,s){const x=u*nx,y=v*ny,i=Math.floor(x),j=Math.floor(y);let a=99,b=99,tone=0;for(let n=-1;n<=1;n++)for(let m=-1;m<=1;m++){const X=i+m,Y=j+n,ix=wrap(X,nx),iy=wrap(Y,ny),p=X+.18+.64*hash(ix,iy,s),q=Y+.18+.64*hash(ix,iy,s+3),d=(p-x)**2+(q-y)**2;if(d<a){b=a;a=d;tone=hash(ix,iy,s+7);}else if(d<b)b=d;}return [Math.sqrt(a),Math.sqrt(b)-Math.sqrt(a),tone];}
function sample(kind,u,v,x,y){
 const n=noise(u,v,6,6,13),fine=noise(u,v,37,39,18),mid=noise(u,v,14,13,19),grain=hash(x,y,73),r=noise(u,v,9,4,41);
 let color=[.70,.70,.70],h=.5;
 if(kind==='rock'){
  const [d,edge,tone]=edges(u+.065*(n-.5),v+.09*(r-.5),6,5,55);
  const split=Math.pow(Math.max(0,1-edge/.067),2)*(.40+.60*mid),lip=Math.max(0,1-Math.abs(edge-.10)/.08);
  const beds=v*5+.12*Math.sin(TAU*u)+.47*noise(u,v,5,4,82)+.16*Math.sin(TAU*u*3);
  const stratum=Math.pow(.5+.5*Math.sin(TAU*beds),9),vein=Math.pow(.5+.5*Math.cos(TAU*(beds*2.2+mid*.32)),16);
  const pits=Math.pow(Math.max(0,1-d/.16),3),wet=Math.max(0,n-.48)*1.6;
  const t=clamp(.66+.22*(tone-.5)+.19*(n-.5)+.12*(fine-.5)+.065*(grain-.5)-.145*split-.09*pits+.07*lip+.08*stratum-.085*vein,.28,.91);
  color=[t*(.92+.05*wet),t*(.96+.05*wet),t*(1.02+.015*wet)];h=.55+.17*(tone-.5)+.16*(mid-.5)-.15*split-.085*pits+.10*stratum-.10*vein;
 }else if(kind==='stone'){
  // Sand-worn limestone on the architectural chest plinths and island
  // trim: broad granular patches without geological grid seams.
  const [d,edge]=edges(u+.027*(n-.5),v+.031*(mid-.5),11,10,117),pore=Math.max(0,1-d/.17),fineCrack=Math.pow(Math.max(0,1-edge/.036),2)*(.25+.75*n);
  const t=clamp(.82+.13*(n-.5)+.10*(mid-.5)+.08*(fine-.5)-.09*pore-.055*fineCrack+.065*(grain-.5),.61,.95);
  color=[t,t*.96,t*.88];h=.56+.15*(fine-.5)-.09*pore-.06*fineCrack;
 }else if(kind==='wood'){
  // Longitudinal grain bends round low-contrast knots; tile is one piece
  // of oak, not a repeating set of brightly alternating painted boards.
  let q=v+.042*Math.sin(TAU*u*2)+.035*noise(u,v,4,7,38);
  let knot=0,ring=0;
  for(const [X,Y,rx,ry] of [[.28,.22,.21,.10],[.76,.66,.20,.08]]){const dx=Math.min(Math.abs(u-X),1-Math.abs(u-X)),dy=Math.min(Math.abs(v-Y),1-Math.abs(v-Y)),d=Math.hypot(dx/rx,dy/ry);q+=Math.sign(v-Y)*Math.exp(-d*d*2)*.05;knot=Math.max(knot,Math.exp(-d*d*8));ring+=Math.exp(-d*d*.68)*Math.pow(.5+.5*Math.cos(TAU*d*5),12);}
  const grain1=Math.pow(.5+.5*Math.sin(TAU*(q*32+.4*noise(u,v,3,14,42))),10),grain2=Math.pow(.5+.5*Math.cos(TAU*(q*71+.28*mid)),17),split=Math.pow(.5+.5*Math.sin(TAU*(v*9+.13*r)),30);
  const t=clamp(.86+.14*(n-.5)+.11*(fine-.5)-.18*grain1-.07*grain2-.19*knot-.09*ring-.10*split+.035*(grain-.5),.44,.98);
  color=[t,t*.95,t*.86];h=.62-.15*grain1-.045*grain2-.20*knot-.10*split+.07*(mid-.5);
 }else if(kind==='metal'){
  const tarnish=Math.pow(Math.max(0,(n-.37)*1.5),2),scratch=Math.pow(.5+.5*Math.sin(TAU*(u*61+v*17+.21*noise(u,v,11,9,67))),26);
  const t=clamp(.94-.21*tarnish-.15*scratch+.11*(fine-.5)+.07*(grain-.5),.62,.99);
  color=[t,t*.965,t*.90];h=.60-.13*scratch+.06*(fine-.5);
 }else if(kind==='sail'){
  const a=Math.pow(.5+.5*Math.cos(TAU*u*70),5),b=Math.pow(.5+.5*Math.cos(TAU*v*70),5),thread=(Math.floor(u*70)+Math.floor(v*70))%2===0?a:b;
  const stain=Math.pow(Math.max(0,(n-.54)*2.1),2),seam=Math.pow(.5+.5*Math.cos(TAU*u*4),48);
  const t=clamp(.87+.08*(mid-.5)+.055*thread-.11*Math.max(a,b)-.13*stain-.09*seam,.63,.97);color=[t,t*.95,t*.83];h=.6+.09*thread;
 }else if(kind==='water'){
  // Connected curved ripples and broader moving caustic nets, not straight
  // luminous lines over a flat cyan rectangle. The existing update scrolls it.
  const warp=.05*noise(u,v,6,6,71)+.023*Math.sin(TAU*u*3),v0=v+warp;
  const wav=Math.pow(.5+.5*Math.sin(TAU*(v0*12+.23*Math.sin(TAU*u*3))),18);
  const wave2=Math.pow(.5+.5*Math.cos(TAU*(v0*19+u*3+.32*r)),15);
  const [,edge]=edges(u+.028*(mid-.5),v+.05*(n-.5),12,10,77),caust=Math.pow(Math.max(0,1-edge/.052),2);
  const t=.17+.19*n+.065*mid+.12*wav+.07*wave2+.10*caust;
  color=[t*.23+.035,t*.76+.105,t*.92+.12];h=.50+.15*wav+.08*wave2;
 }
 return [...color.map(x=>clamp(x)),clamp(h)];
}
export function createPiratesSurfaceMaps(scene,{compact=false,track=()=>{}}={}){
 const B=BABYLON,maps={};
 for(const kind of ['rock','stone','wood','metal','sail','water']){
  const detailed=kind==='rock'||kind==='water'||kind==='wood',w=compact?(detailed?256:128):(detailed?512:256),h=w;
  const px=new Uint8Array(w*h*4),height=new Float32Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,q=sample(kind,x/w,y/h,x,y);for(let k=0;k<3;k++)px[i*4+k]=Math.round(q[k]*255);px[i*4+3]=255;height[i]=q[3];}
  const upload=(bytes,label)=>{const t=B.RawTexture.CreateRGBATexture(bytes,w,h,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);t.name='pirates-hero-'+kind+'-'+label;t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=compact?1:4;t.metadata={pirateHeroSurface:true,kind,label,width:w,height:h};track(t);return t;};
  const diffuse=upload(px,'albedo');let normal=null;
  if(kind==='rock'||(!compact&&(kind==='wood'||kind==='water'))){
   const bytes=new Uint8Array(w*h*4),at=(x,y)=>height[wrap(y,h)*w+wrap(x,w)],power=kind==='rock'?5.1:kind==='wood'?3.8:2.2;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(at(x+1,y)-at(x-1,y))*power,dy=(at(x,y+1)-at(x,y-1))*power,len=Math.hypot(dx,dy,1),i=(y*w+x)*4;bytes[i]=Math.round(127.5*(1-dx/len));bytes[i+1]=Math.round(127.5*(1-dy/len));bytes[i+2]=Math.round(127.5*(1+1/len));bytes[i+3]=255;}
   normal=upload(bytes,'normal');normal.level=kind==='rock'?.65:kind==='wood'?.31:.26;
  }
  maps[kind]={diffuse,normal};
 }
 return maps;
}
export function applyPiratesMap(material,map,repeat=1){
 if(!map)return;material.diffuseTexture=map.diffuse;
 if(map.normal)material.bumpTexture=map.normal;
 // Texture repetitions come from authored UV coordinates where materials
 // are shared. Water is the single independently animated texture.
 if(repeat!==1){map.diffuse.uScale=map.diffuse.vScale=repeat;if(map.normal)map.normal.uScale=map.normal.vScale=repeat;}
}
// A sculpted rocky vault: layered concave and convex strata, closed ceiling,
// multi-rib stalactites and sediment ledges. Vertices all stay safely outside
// the playable cylinder up to head level. Profiles were authored specifically
// for the existing 13.35m island, avoiding its camera and collision envelope.
export function buildPirateCavern(scene,parent,{material,compact=false}={}){
 const B=BABYLON,n=compact?72:112;
 const rings=[[-1.30,23.5],[.12,21.6],[.80,20.2],[1.90,20.6],[2.75,22.0],[3.35,21.2],[4.75,19.75],[5.65,20.1],[6.36,21.7],[7.46,20.6],[8.22,19.98],[9.0,20.7],[10.2,21.7],[11.15,19.8],[12.25,18.6],[13.15,16.9],[14.25,14.4],[15.4,10.2],[16.3,5.2],[16.6,.18]];
 const points=[],uv=[],colors=[],indices=[];
 function radii(a,j,r,y){const bay=1.22*Math.sin(a*5+.7)+.85*Math.cos(a*9-.5)+.55*Math.sin(a*17+j*.64)+.33*Math.sin(a*31-j*.52);const scale=Math.min(1,r/10);return y<10.4?Math.max(17.8,r+bay):r+bay*scale;}
 for(let j=0;j<rings.length;j++)for(let i=0;i<=n;i++){
   const [Y,R]=rings[j],a=(i%n)*TAU/n,rr=radii(a,j,R,Y);
   const jitter=(.33*Math.sin(a*8+j*.84)+.23*Math.cos(a*16-j*.64)+.145*Math.sin(a*27+j*.56))*Math.min(1,R/9);
   const y=Y+jitter*(j===0?0:1);
   const angle=a+(.014*Math.sin(a*7+j*.7)+.009*Math.cos(a*19-j*.54))*Math.min(1,R/8);
   points.push(Math.sin(angle)*rr,y,Math.cos(angle)*rr);
   uv.push(i/n*9,y/4.2+(j%3)*.016);
   const vein=.09*Math.sin(a*9+j*.7)+.05*Math.cos(a*18-j*.64)+.07*Math.sin(j*1.9),damp=y<2.75?mix(.76,1,clamp(y/2.75)):.99,
     top=y>10?mix(1,.79,clamp((y-10)/6)):1,lum=clamp((.92+vein)*damp*top,.57,1.12);
   colors.push(lum*.96,lum,lum*1.02,1);
   if(j&&i<n){const q=(j-1)*(n+1)+i,r=q+n+1;if((i+j)%2)indices.push(q,r,q+1,q+1,r,r+1);else indices.push(q,r,r+1,q,r+1,q+1);}
 }
 function mesh(name,positions,indices,uvs,colors){const no=[];B.VertexData.ComputeNormals(positions,indices,no);const vd=new B.VertexData();vd.positions=positions;vd.indices=indices;vd.normals=no;vd.uvs=uvs;vd.colors=colors;const m=new B.Mesh(name,scene);vd.applyToMesh(m);m.parent=parent;m.material=material;m.isPickable=false;m.receiveShadows=false;m.hasVertexAlpha=false;return m;}
 const wall=mesh('pirates-hero-geological-vault',points,indices,uv,colors);
 material.backFaceCulling=false;material.twoSidedLighting=true;
 // Long multi-faceted speleothems rise or hang on outer ledges only,
 // connected to the vault top rather than floating isolated cones.
 const p=[],u=[],c=[],ind=[];let count=0;
 function stone(x,z,y,lo,hi,rx,rz,seed,up=false){
  const levels=compact?5:7,sides=compact?8:11,start=p.length/3,twist=hash(seed,1)*.8-.4;
  for(let j=0;j<levels;j++){
   const t=j/(levels-1),shape=up?Math.pow(1-t,.72):Math.pow(1-t,.82);
   for(let i=0;i<=sides;i++){
    const a=i*TAU/sides+t*twist,wobble=(1+.12*Math.sin(a*3+seed)+.08*Math.cos(a*5+j*.71));
    const X=x+Math.cos(a)*(.07+rx*shape)*wobble+.22*Math.sin(t*2)*Math.sin(seed),Z=z+Math.sin(a)*(.07+rz*shape)*wobble+.20*Math.sin(t*2)*Math.cos(seed);
    p.push(X,up?y+lo+(hi-lo)*t:y-lo-(hi-lo)*t,Z);u.push(i/sides*1.2,t*1.3);
    const lum=.68+.16*hash(seed,i,17)+.06*Math.sin(j*1.7);c.push(lum*.88,lum,lum*1.07,1);
    if(j&&i<sides){const q=start+(j-1)*(sides+1)+i,r=q+sides+1;ind.push(q,q+1,r,q+1,r+1,r);}
   }
  }count++;
 }
 for(let i=0,N=compact?21:34;i<N;i++){
  const a=i*TAU/N+.10*Math.sin(i*3.21),r=17.7+hash(i,17)*1.85,x=Math.sin(a)*r,z=Math.cos(a)*r;
  stone(x,z,14.4+hash(i,12)*.9,0,2.8+hash(i,9)*3.1,.55+hash(i,4)*1.0,.55+hash(i,6)*.9,i);
  if(i%2===0){const rr=19.0+hash(i,7)*1.05;stone(Math.sin(a)*rr,Math.cos(a)*rr,-.7,0,2.0+hash(i,11)*2.6,.86+hash(i,8)*.90,.78+hash(i,5)*.76,i+888,true);}
 }
 const ribs=mesh('pirates-hero-sculpted-cave-ribs',p,ind,u,c);
 const cap= B.MeshBuilder.CreateDisc('pirates-hero-vault-dark-cap',{radius:.65,tessellation:16,sideOrientation:B.Mesh.DOUBLESIDE},scene);cap.parent=parent;cap.rotation.x=Math.PI/2;cap.position.y=16.6;cap.material=material;cap.isPickable=false;
 return {wall,ribs,cap,metadata:{continuousRings:rings.length,segments:n,speleothems:count,minimumFloorClearance:17.8,triangles:wall.getTotalIndices()/3+ribs.getTotalIndices()/3+cap.getTotalIndices()/3}};
}
