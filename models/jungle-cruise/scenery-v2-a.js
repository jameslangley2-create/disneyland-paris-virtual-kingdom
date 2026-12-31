// Jungle Cruise V2: first trio of fully sculpted orthographic river rooms.
// These are genuine world meshes. Canonical dynamic rocks, supplies and wildlife
// are mounted by the game renderer, never faked as scenery or labels.
import {createJungleArtKit,seededRandom,centre,bankY} from './scenery-v2-helpers.js';
export const JUNGLE_SCENE_A_LAYOUTS=Object.freeze({
 dock:Object.freeze({length:12,bends:[0,0,0,0,0],halfWidth:4.8}),
 elephant:Object.freeze({length:32,bends:[0,-1.5,-1.3,.5,0],halfWidth:5.4}),
 tiki:Object.freeze({length:32,bends:[0,1.5,2.2,-.7,0],halfWidth:4.7})
});
const TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const idFor=n=>{let s=String(n).toLowerCase();return s.includes('dock')||s==='0'?'dock':s.includes('tiki')||s==='2'?'tiki':s.includes('elephant')||s==='1'?'elephant':null;};
function stoneBlock(K,n,x,y,z,w,h,d,mt=K.mat.stone,p=K.root,bevel=.07){
 // An eight-sided, beveled carved sandstone solid with physical edges.
 const b=Math.min(bevel,w*.22,h*.22),v=[[-w/2+b,-h/2],[w/2-b,-h/2],[w/2,-h/2+b],[w/2,h/2-b],[w/2-b,h/2],[-w/2+b,h/2],[-w/2,h/2-b],[-w/2,-h/2+b]];
 const positions=[],uv=[],ix=[];for(let s of [-1,1])for(const [a,k] of v){positions.push(x+a,y+k,z+s*d/2);uv.push((a+w/2)/w,(k+h/2)/h);}
 for(let j=1;j<7;j++){ix.push(0,j+1,j,8,8+j,9+j);}
 for(let j=0;j<8;j++){const k=(j+1)%8;ix.push(j,k,k+8,j,k+8,j+8);}
 return K.custom(n,positions,ix,mt,p,uv);
}
function plankedWall(K,p,x,y,z,w,h,d,horiz=false,mt=K.mat.woodLight){
 const n=Math.ceil((horiz?h:w)/.22);
 for(let j=0;j<n;j++){
  if(horiz)K.box('individual weathered siding plank',x,y-h/2+(j+.5)*h/n,z,w,h/n-.009,d,mt,p);
  else K.box('individual weathered siding plank',x-w/2+(j+.5)*w/n,y,z,w/n-.009,h,d,mt,p);
 }
}
function barrel(K,x,y,z,size=.55,parent=K.root){
 const {mat,box,cylinder,tube}=K,R=size*.48;
 const body=cylinder('curved oak barrel body',x,y+size*.47,z,size*.92,size*.78,size*.83,mat.woodDark,parent,15);
 // A bulging hooped barrel, real staves and tapered top. The central hoop
 // covers the two slightly expanded middle courses.
 cylinder('oak barrel belly',x,y+size*.46,z,size*.48,size*.93,size*.93,mat.wood,parent,15);
 cylinder('barrel oak lid',x,y+size*.935,z,size*.07,size*.78,size*.78,mat.woodLight,parent,15);
 for(let i=0;i<3;i++)cylinder('black iron barrel hoop',x,y+size*(.17+i*.30),z,size*.065,size*(i===1?.958:.87),size*(i===1?.958:.87),mat.iron,parent,15);
 for(let j=0;j<10;j++){const a=j*TAU/10;tube('barrel stave seam',[[x+Math.cos(a)*R*.89,y+size*.1,z+Math.sin(a)*R*.89],[x+Math.cos(a)*R,y+size*.48,z+Math.sin(a)*R],[x+Math.cos(a)*R*.87,y+size*.9,z+Math.sin(a)*R*.87]],.009*size,mat.woodDark,parent,{sides:5});}
 return body;
}
function crate(K,x,y,z,size=.56,parent=K.root){
 const {mat,box,tube}=K;box('expedition crate',x,y+size*.5,z,size,size,size,mat.wood,parent);
 for(const a of [-1,1]){
  const zz=z+a*(size/2+.022);
  for(const k of [-1,1]){
   box('crate edging',x+k*size*.40,y+size*.5,zz,size*.13,size*.94,.05,mat.woodDark,parent);
   box('crate edging',x,y+size*(.5+k*.41),zz,size*.94,size*.13,.05,mat.woodDark,parent);
  }
  tube('crate diagonal strap',[[x-size*.39,y+size*.10,zz],[x+size*.39,y+size*.88,zz]],.048*size,mat.woodDark,parent,{sides:5});
 }
}
function lantern(K,x,y,z,size=.26,parent=K.root,glow=null){
 const {mat,box,cylinder,ellipsoid,tube}=K,g=glow||K.material('warm-lantern-glass','#dca25b',.025,.38,{unlit:true});
 cylinder('bronze lantern base',x,y-size*.40,z,size*.12,size*.61,size*.64,mat.brass,parent,9);
 box('glowing amber lantern casing',x,y,z,size*.53,size*.72,size*.53,g,parent);
 cylinder('bronze lantern roof',x,y+size*.40,z,size*.19,size*.82,size*.15,mat.woodDark,parent,10);
 for(const dx of [-1,1])for(const dz of [-1,1])tube('lantern corner frame',[[x+dx*size*.3,y-size*.39,z+dz*size*.3],[x+dx*size*.3,y+size*.39,z+dz*size*.3]],size*.035,mat.brass,parent,{sides:5});
 ellipsoid('lantern finial',x,y+size*.51,z,size*.15,size*.14,size*.15,mat.brass,parent,6);
 return g;
}
function leafLitter(K,L,side,r,count){
 const {mat}=K;
 for(let i=0;i<count;i++){
  const x=-2+r()*(L+4),z=K.centre(x)+side*((L===12?4.8:5.4)+.45+r()*3.0),y=K.bankY(x,z)+.015;
  K.leaf([x,y,z],r()*TAU,.14+r()*.18,.039+r()*.025,.025,mat.leafGold,{steps:3,drop:0,twist:0});
 }
}
function lushBanks(K,layout,{seed=11,style='pool',exclusions=[],foreground=1,background=1}={}){
 const r=seededRandom(seed),L=layout.length,W=layout.halfWidth,low=K.low;
 const excluded=(x,z,pad=.55)=>exclusions.some(q=>Math.abs(x-q.x)<q.rx+pad&&Math.abs(z-q.z)<q.rz+pad);
 const shore=(x,s,d)=>K.centre(x)+s*(W+d);
 // Cover the cut edges first with tall layered forest well beyond the
 // playable wildlife strip on the far (+z) bank.
 const backCount=Math.round((L===12?9:18)*background*(low?.68:1));
 for(let j=0;j<backCount;j++){
  const x=-3.2+j*(L+6.4)/Math.max(1,backCount-1)+(r()-.5)*2.3,z=shore(x,1,5.5+r()*5.0),s=.92+r()*.64;
  if(excluded(x,z,1.6))continue;
  if(j%3===0)K.hardwood(x,z,s,{seed:seed*100+j,canopy:.87});
  else K.palm(x,z,s,{seed:seed*100+j,kind:j%4===0?'fan':'coconut'});
 }
 // A second lower canopy tier between close foliage and back jungle.
 for(let j=0;j<Math.round((L===12?8:17)*background*(low?.54:1));j++){
  const x=-2+r()*(L+4),z=shore(x,1,4+r()*4.8);if(excluded(x,z,1))continue;
  K.palm(x,z,.50+r()*.36,{seed:seed*300+j,kind:j%3===0?'fan':'coconut'});
 }
 // Far bank medium and understory. The first three metres inland remain
 // visible for protocol wildlife's feet, with only tiny clumps on the margin.
 for(let j=0;j<Math.round((L===12?42:92)*background*(low?.62:1));j++){
  const x=-2+r()*(L+5),z=shore(x,1,3.5+r()*7.5);if(excluded(x,z,.7))continue;
  K.plant(x,z,.56+r()*.88,{type:j%8===0?'fern':j%3===0?'banana':'monstera',leaves:low?5:7,seed:seed*700+j});
 }
 // Near-bank low silhouette, bright red ginger and glossy lush groundcover.
 // Camera comes from -z; tall leaves never hide an animal at its target slots.
 for(let j=0;j<Math.round((L===12?35:85)*foreground*(low?.64:1));j++){
  const x=-2.5+r()*(L+5),z=shore(x,-1,1.8+r()*5.0);if(excluded(x,z,.72))continue;
  K.plant(x,z,.68+r()*.75,{type:j%16===0?'fern':j%3===0?'banana':'monstera',leaves:low?6:7,seed:seed*900+j});
  if(j%9===0)for(let k=0;k<2;k++){const xx=x+.16*k,zz=z-.19*k;K.flower(xx,K.bankY(xx,zz),zz,.29+r()*.18,{color:j%18===0?'flowerRed':'flowerWhite',seed:seed*13+j+k});}
 }
 // Layered broad-leaf silhouettes, red ginger, and elephant-ear greens
 // form a lush near-bank frame rather than leaving an exposed field.
 for(let i=0;i<(L===12?6:12);i++){
  const cluster=Math.floor(i/2),n=Math.ceil((L===12?6:12)/2),anchor=-2.0+cluster*(L+4)/Math.max(1,n-1),x=anchor+(i%2?1:-1)*(.29+r()*.52)+(r()-.5)*1.05,z=shore(x,-1,3.9+r()*3.2);
  if(excluded(x,z,1.1))continue;K.elephantEarPlant(x,z,.94+r()*.48,{seed:seed*27+i});
  if(i%3===0){const xx=x+.28,zz=z-.21;K.flower(xx,K.bankY(xx,zz),zz,.48,{seed:seed*20+i,color:'flowerRed'});}
 }
 // Edge grass and individually sculpted rounded mossy boulders. Leave the
 // animals' habitat anchors and navigable width exactly as the sim expects.
 for(const side of [-1,1]){
  const n=low?22:31;
  for(let j=0;j<n;j++){
   const cluster=Math.floor(j/3),groups=Math.ceil(n/3),anchor=-2+cluster*(L+4)/Math.max(1,groups-1),x=anchor+(j%3-1)*(.36+r()*.42)+(r()-.5)*1.15,z=shore(x,side,.49+r()*.70);
   if(excluded(x,z,.75))continue;
   const s=.25+r()*.42;K.rock(x,K.bankY(x,z)+s*.14,z,s,{height:.37+r()*.20,width:.72+r()*.53,depth:.60+r()*.27,seed:seed*18+j+side*101,moss:j%5!==0});
   if(j%2===0)K.plant(x+.22,z+side*.55,.45+r()*.24,{type:j%4===0?'monstera':'grass',leaves:7,seed:seed*17+j});
  }
  for(let j=0;j<(low?9:20);j++){
   const x=-2+r()*(L+4),z=shore(x,side,3.5+r()*4.4);if(excluded(x,z,1.2))continue;
   const s=.43+r()*.78;K.rock(x,K.bankY(x,z)+s*.23,z,s,{height:.55+r()*.22,seed:seed*101+j+side*33});
   if(j%4===0)K.plant(x+.35,z+side*.4,.65,{type:'monstera',seed:seed*20+j});
  }
  // Lily pads outside the useful central water; no phantom obstacle bodies.
  for(let j=0;j<(low?9:14);j++){
   const x=-1+r()*(L+2),z=shore(x,side,-.12-r()*.32);if(excluded(x,z,.7))continue;
   K.lily(x,z,.18+r()*.19,{seed:seed*12+j,bloom:j%4===0});
  }
 }
 // Tree trunks frame the distant lateral edges of the viewport without
 // hiding the near-bank wildlife. Vines hang off the outer jungle canopy.
 for(const dx of [-3.2,L+3.2]){
  const z=shore(dx,1,7.2);if(!excluded(dx,z,1.2)){
   K.hardwood(dx,z,1.38,{seed:seed*9+Math.round(dx+10),canopy:1.1});
   for(let j=0;j<4;j++){const xx=dx+(j-1.5)*.48,zz=z-.45;K.vine([[xx,5.1,zz],[xx+.08,4.4,zz-.13],[xx-.11,3.55,zz+.06],[xx+.13,2.9-j*.19,zz]],{seed:seed*7+j,leafSize:.33});}
  }
 }
}
function cascade(K,x,z,{width=3.05,height=3.6,seed=121}={}){
 const B=globalThis.BABYLON,{mat,root}=K,r=seededRandom(seed),baseY=K.bankY(x,z);
 // Sculpted stacked bedrock, crevices and mossy cap; not cubes or tubes.
 for(let k=0;k<3;k++)for(let j=0;j<5;j++){
  const xx=x+(j-2)*width*.24+(r()-.5)*.25,zz=z+.50+k*.09+(r()-.5)*.36,y=baseY+.46+k*height*.27+r()*.20,s=(.85+r()*.35)*(1-k*.10);
  K.rock(xx,y,zz,s,{height:.69+height*.045,width:1.1,depth:1.2,seed:seed*71+k*10+j,material:k===0?'rockDark':'rock',moss:j%3!==0});
 }
 for(let i=0;i<5;i++){const s=.4+r()*.41;K.rock(x+(i-2)*width*.33,baseY+height*.72+r()*.18,z+.50,s,{height:.4,width:1.25,depth:.8,seed:seed*12+i});}
 for(const side of [-1,1]){const xx=x+side*width*.63,zz=z+.25;K.rock(xx,K.bankY(xx,zz)+.35,zz,.74,{height:.65,depth:1.3,seed:seed+side,moss:false});K.plant(xx,zz+.41,.67,{type:'monstera',seed:seed+181+side,leaves:5});}
 K.shadeStamp(x,z+.5,width*.6,width*.48,.35);
 const shader=B.Effect.ShadersStore;
 if(!shader.vkJungleV2FallsVertexShader){
  shader.vkJungleV2FallsVertexShader='precision highp float;attribute vec3 position;attribute vec2 uv;uniform mat4 worldViewProjection;varying vec2 vUV;void main(){vUV=uv;gl_Position=worldViewProjection*vec4(position,1.);}';
  shader.vkJungleV2FallsFragmentShader=`precision highp float;varying vec2 vUV;uniform float time;float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1.,0.)),f.x),mix(H(i+vec2(0.,1.)),H(i+vec2(1.,1.)),f.x),f.y);}void main(){vec2 uv=vUV;float flow=uv.y-time*.55;float warp=N(vec2(uv.x*4.,flow*6.));float streak=N(vec2(uv.x*29.+warp*.75,flow*5.));float froth=N(vec2(uv.x*13.+warp*1.8,flow*24.));float high=smoothstep(.36,.82,streak*.62+froth*.38);float end=smoothstep(.80,1.,uv.y);float foam=clamp(.22+high*.67+end*.19,0.,1.);vec3 c=mix(vec3(.10,.34,.40),vec3(.94,1.,.98),foam);float edge=smoothstep(.0,.115,uv.x)*smoothstep(0.,.115,1.-uv.x);float a=(.47+.45*foam)*edge;gl_FragColor=vec4(c,a);}`;
 }
 const fl=K.own(new B.ShaderMaterial('authored scrolling waterfall sheets',K.root.getScene(),{vertex:'vkJungleV2Falls',fragment:'vkJungleV2Falls'},{attributes:['position','uv'],uniforms:['worldViewProjection','time'],needAlphaBlending:true}));fl.backFaceCulling=false;fl.setFloat('time',0);
 for(let side=0;side<2;side++){
  const u=side===0?1:.64,xx=x+(side===0?-.31:.76),w=width*(side===0?.55:.27),hh=height*(side===0?.90:.72),p=[],ix=[],uv=[],R=16,C=12;
  const path=[[baseY+hh,z+.37],[baseY+hh-.20,z-.02],[baseY+hh*.72,z-.19],[baseY+hh*.58,z-.58],[baseY+hh*.43,z-.67],[baseY+hh*.30,z-1.04],[.07,z-1.70]];
  for(let j=0;j<=R;j++){
   const t=j/R,jj=t*(path.length-1),i=Math.min(path.length-2,Math.floor(jj)),f=jj-i,y=path[i][0]+(path[i+1][0]-path[i][0])*f,zz=path[i][1]+(path[i+1][1]-path[i][1])*f;
   for(let k=0;k<=C;k++){const s=k/C,shift=(s-.5)*w*(.92+.17*Math.sin(t*3.14));p.push(xx+shift+.04*Math.sin(t*13+k*.7),y+.055*Math.sin(s*12+t*18),zz+.028*Math.sin(k*1.7+j));uv.push(s,t);
    if(j&&k){const a=j*(C+1)+k;ix.push(a-C-2,a-1,a-C-1,a-C-1,a-1,a);}
   }
  }
  const q=K.custom('cascading sculpted water sheet',p,ix,fl,root,uv);q.metadata={noBatch:true,noShadow:true};q.receiveShadows=false;
 }
 const mist=K.markDynamic(K.node('cascade spray particles')),particles=[];
 for(let j=0;j<(K.low?13:27);j++){
  const a=r()*TAU,s=.06+r()*.14,d=K.ellipsoid('cascade atomised spray',0,0,0,s,s*.64,s,mat.foam,mist,7);d.receiveShadows=false;particles.push({mesh:d,baseY:s*.64,a,delay:r(),speed:.15+r()*.32,off:(r()-.5)*width*.69});
 }
 // Low pool ripples around the fall's base.
 const rip=K.markDynamic(K.node('cascade impact ripples')),rings=[];
 for(let j=0;j<4;j++){const q=B.MeshBuilder.CreateTorus('impact concentric foam',{diameter:1,thickness:.028,tessellation:K.low?18:30},K.root.getScene());q.parent=rip;q.material=mat.foam;q.position.set(x,.025,z-1.71);q.scaling.z=.6;q.isPickable=false;rings.push(q);}
 K.addAnimation(t=>{const s=t/1000;fl.setFloat('time',s);for(const p of particles){const u=(s*p.speed+p.delay)%1,aa=p.a,rad=u*.60;p.mesh.position.set(x+p.off+Math.cos(aa)*rad,.10+Math.sin(Math.PI*u)*.60,z-1.69+Math.sin(aa)*rad*.70);p.mesh.scaling.y=p.baseY*(.55+u*.55);p.mesh.visibility=1-u*.80;}
 for(let j=0;j<rings.length;j++){const u=(s*.55+j/rings.length)%1,m=rings[j],q=.65+u*1.65;m.scaling.set(q,.7,q*.64);m.visibility=(1-u)*.63;}
 });
}
function ancientRelief(K,layout){
 const x=6.0,z=centre(x,layout)+layout.halfWidth+4.30,y=bankY(x,z,layout),{mat,root}=K,r=seededRandom(8190);
 // Weathered temple garden relic integrated into an old, partly
 // vine-covered ruined pavilion. Broken sandstone columns, layered cornices
 // and a deep inset carved face are true world geometry.
 for(let i=0;i<3;i++){const w=5.3-i*.42,dd=1.48-i*.23;stoneBlock(K,'ancient three-tier weathered plinth',x,y+.09+i*.16,z+.03,w,.17,dd,i%2?mat.stoneLight:mat.rock,root,.075);}
 for(const side of [-1,1]){
  const cx=x+side*2.0;
  for(let row=0;row<(side<0?7:5);row++){
   const h=.37+(r()-.5)*.06,xx=cx+(r()-.5)*.05,zz=z+.05+(r()-.5)*.07;
   stoneBlock(K,'broken sculpted sandstone colonnade',xx,y+.52+row*.39,zz,.62+(row%2)*.09,h,.79,mat.stone,root,.055);
   if(row%2===0)stoneBlock(K,'recessed weathered masonry join',xx,y+.51+row*.39,zz-.41,.49,.06,.05,mat.rockDark,root,.018);
  }
  for(let j=0;j<2;j++){
   const yy=y+.47+(side<0?7:5)*.39+j*.13;
   stoneBlock(K,'fragmented carved column capital',cx,yy,z+.06,.86-j*.1,.13,.90-j*.1,j%2?mat.stone:mat.stoneLight,root,.07);
  }
  K.plant(cx+side*.42,z-.30,.77,{type:'monstera',seed:690+side,leaves:5});
  K.rock(cx+side*.51,y+.16,z-.35,.34,{height:.51,seed:181+side,moss:false});
 }
 for(let j=0;j<7;j++)for(let i=0;i<4;i++){
  const xx=x+(i-1.5)*.75+(j%2)*.13,yy=y+.25+j*.44;
  stoneBlock(K,'chamfered hand-cut sandstone block',xx,yy,z,.72,.40,.70,j%3===0?mat.rock:mat.stone,root,.065);
 }
 const xx=x+.02,front=z-.405,cy=y+1.79;
 const carve=K.material('weathered sculpture mellow carved sandstone','#d0c3a8',.025,.025),crease=K.material('dark recessed carved facial grooves','#807561',.015,.010);
 carve.diffuseTexture=mat.stoneLight.diffuseTexture;crease.diffuseTexture=mat.rockDark.diffuseTexture;
 stoneBlock(K,'ancient sculpted relic central panel',xx,cy,z-.28,1.44,1.72,.27,mat.stoneLight,root,.20);
 // A generic weathered architectural face relief, original sculpt geometry.
 K.ellipsoid('carved jaw relief',xx,cy-.32,front-.06,.90,.53,.26,carve,root,12);
 for(const s of [-1,1]){
  K.ellipsoid('weathered protruding cheek',xx+s*.36,cy+.01,front-.09,.45,.59,.27,carve,root,12);
  K.tube('brow carving arch',[[xx+s*.69,cy+.45,front],[xx+s*.43,cy+.57,front-.08],[xx+s*.19,cy+.48,front-.09 ]],.084,carve,root,{radii:[.06,.108,.060],sides:8});
  const q=K.ellipsoid('sunken stone eye',xx+s*.35,cy+.24,front-.155,.34,.11,.055,crease,root,9);q.rotation.z=-s*.10;
 }
 const p=[xx-.13,cy+.15,front-.14,xx+.13,cy+.15,front-.14,xx,cy+.41,front-.07,xx,cy-.14,front-.19,xx-.18,cy-.09,front-.05,xx+.18,cy-.09,front-.05],ix=[0,2,1,0,1,3,0,3,4,1,5,3,3,5,4];K.custom('beveled relief nose',p,ix,carve,root);
 K.tube('smile carved in aged stone',[[xx-.38,cy-.38,front-.11],[xx-.19,cy-.43,front-.14],[xx+.13,cy-.43,front-.13],[xx+.36,cy-.36,front-.11 ]],.051,crease,root,{sides:7});
 stoneBlock(K,'flared weathered top cornice',x,y+3.15,z,3.22,.27,1.03,mat.stone,root,.08);
 stoneBlock(K,'layered carved lintel band',x,y+3.34,z+.025,3.42,.16,1.06,mat.stoneLight,root,.06);
 for(let i=0;i<7;i++)stoneBlock(K,'individual recessed lintel ornament',x+(i-3)*.43,y+3.17,z-.55,.22,.16,.09,mat.rock,root,.04);
 for(let i=0;i<6;i++){const side=i<3?-1:1,vx=x+side*(.88+(i%3)*.37),top=y+3.30,zz=z-.42;K.vine([[vx,top,zz],[vx+.07,top-.37,zz-.14],[vx-.07,top-.74,zz-.16],[vx+.11,top-1.15-r()*.32,zz-.15]],{seed:99+i,leafSize:.20});}
}
function pool(K,layout){
 const ex=[{x:6,z:centre(6,layout)+layout.halfWidth+4.2,rx:2.1,rz:1.0},{x:30.0,z:centre(31.6,layout)+layout.halfWidth+3.3,rx:3.0,rz:2.0}];
 // Avoid all near/far animal habitat patches for large static decoration.
 for(const [x,offset] of [[4,7.0],[17,6.2],[22,-6.6],[26,7.8]])ex.push({x,z:centre(x,layout)+offset,rx:1.3,rz:.9});
 lushBanks(K,layout,{seed:9167,exclusions:ex});
 ancientRelief(K,layout);
 const fx=31.6,fz=centre(fx,layout)+layout.halfWidth+1.80;cascade(K,fx,fz,{width:3.4,height:3.65,seed:14});
 // A few asymmetrically grouped stones and ferns frame the far-bank
 // bathing lawn without occupying the protocol animal anchors.
 for(const [x,scale] of [[1.7,.65],[7.9,.70],[12.9,.52],[20.1,.68],[24.0,.52]]){
  const z=centre(x,layout)+layout.halfWidth+1.55,y=K.bankY(x,z);K.rock(x,y+.18,z,scale,{height:.53,width:1.12,depth:.81,seed:501+Math.floor(x*10),moss:false});
  K.rock(x+.46,y+.10,z+.17,scale*.43,{height:.55,seed:734+Math.floor(x*8)});
  K.plant(x+.23,z+.42,.56,{type:'monstera',seed:619+Math.floor(x*7),leaves:4});
 }
 // Bright ginger clusters and broadleaf islands on the far-bank edge.
 for(const [x,s] of [[1,.72],[7,.87],[11,.70],[20,.9],[24,.64],[31,.70]]){
  const z=centre(x,layout)+layout.halfWidth+3.7;
  K.plant(x,z,s,{type:'banana',seed:340+x,leaves:6});for(let i=0;i<3;i++){const xx=x+(i-1)*.21,zz=z-.18;K.flower(xx,K.bankY(xx,zz),zz,.32+i*.07,{seed:18+x+i,color:'flowerRed'});}
 }
}
function roofPanel(K,p,x,y,z,w,d,rise,{material=K.mat.thatch,layers=true}={}){
 // Pitched straw roof, real curved staggered shingle-like courses and
 // layered eaves rather than a single flat box.
 const n=K.low?8:13,dx=w/2;
 for(let side of [-1,1]){
  const pp=[],ix=[],uv=[],R=8,C=12;
  for(let j=0;j<=R;j++){const t=j/R,xx=x+side*dx*t,yy=y+rise*(1-t)+.10*Math.sin(t*Math.PI);
   for(let k=0;k<=C;k++){const s=k/C,zz=z-d/2+d*s;pp.push(xx,yy+.021*Math.sin(s*TAU*3+j*.8),zz);uv.push(t*2.4,s*4.4);if(j&&k){const q=j*(C+1)+k;ix.push(q-C-2,q-C-1,q-1,q-1,q-C-1,q);}}
  }
  const q=K.custom('curved woven roof surface',pp,ix,material,p,uv);q.material.backFaceCulling=false;
  if(layers){
   for(let j=0;j<n;j++){const t=(j+.5)/n,xx=x+side*dx*t,yy=y+rise*(1-t)+.10*Math.sin(t*Math.PI)+.025,pts=[];
    for(let k=0;k<8;k++){let s=k/7;pts.push([xx+.014*Math.sin(k*3),yy+.02*Math.sin(k*1.6+j),z-d/2+d*s]);}
    K.tube('layered thatch woven roof course',pts,.032,j%3===0?K.mat.thatch:K.mat.rope,p,{sides:6});
   }
  }
  K.tube('overhanging carved eave',[[x+side*dx,y,z-d/2],[x+side*dx,y-.02,z+d/2]],.095,K.mat.woodDark,p,{sides:8});
 }
 K.tube('bound wooden pitched roof ridge',[[x,y+rise+.055,z-d/2-.03],[x,y+rise+.055,z+d/2+.03]],.09,K.mat.rope,p,{sides:10});
}
function tikiShelter(K,x,z,{size=1,y=K.bankY(x,z),seed=74}={}){
 const {mat,root}=K,p=K.node('raised expedition tiki shelter');p.position.set(x,y,z);p.scaling.setAll(size);
 const W=3.45,D=2.6,deck=.68;
 for(const a of [-1,1])for(const b of [-1,1]){
  K.box('timber stilt',a*W*.42,deck*.49,b*D*.40,.17,deck,.17,mat.woodDark,p);
  K.cylinder('rounded support post',a*W*.42,deck+1.06,b*D*.40,2.10,.22,.19,mat.wood,p,10);
 }
 for(let i=0;i<14;i++)K.box('individual hardwood decking board',-W/2+(i+.5)*W/14,deck,0,W/14-.014,.11,D,mat.woodLight,p);
 plankedWall(K,p,0,deck+.88,D*.43,W*.88,1.60,.09,true,mat.woodLight);
 for(let side of [-1,1]){
  for(let j=0;j<3;j++)K.tube('lashings on support posts',[[side*W*.42-.11,deck+.15+j*.035,-D*.40],[side*W*.42+.11,deck+.15+j*.035,-D*.40]],.023,mat.rope,p,{sides:6});
  K.box('carved timber eave beam',side*W*.47,deck+2.11,0,.16,.16,D+.34,mat.woodDark,p);
  K.box('gabled transverse eave beam',0,deck+1.95,side*D*.48,W+.26,.14,.18,mat.woodDark,p);
 }
 roofPanel(K,p,0,deck+2.10,0,W+.56,D+.56,.92);
 const glow=lantern(K,-W*.32,deck+1.75,-D*.46,.35,p);lantern(K,W*.32,deck+1.75,-D*.46,.35,p,glow);
 barrel(K,-W*.28,deck+.07,D*.15,.48,p);crate(K,W*.25,deck+.09,D*.11,.43,p);
 for(let j=0;j<5;j++)K.box('short timber stair tread',0,.12+j*.12,-D*.58-(4-j)*.17,.95,.13,.20,mat.woodLight,p);
 // Folded tiny fabric awning at the visitor-facing side.
 for(let j=0;j<7;j++){const xx=-W*.42+j*(W*.84/6);K.box('woven welcome awning stripe',xx,deck+1.94,-D*.55,.22,.10,.28,j%2?mat.cream:mat.red,p);}
}
function archedBridge(K,layout,x=15.55){
 const {mat,root}=K,cen=centre(x,layout),W=layout.halfWidth,span=W+1.05,z0=cen-span,z1=cen+span,bridgeW=1.54,
  h=z=>2.91+.74*(1-Math.pow((z-cen)/span,2));
 // Stone piers stand outside the safe water channel. The deck bottom
 // clears at least 2.7m on the full navigable width.
 for(let side of [-1,1]){
  const z=cen+side*(W+.68),y=bankY(x,z,layout);
  for(let j=0;j<6;j++)stoneBlock(K,'cut stone bridge abutment',x,y+.22+j*.42,z,bridgeW+.36,.38,.63,j%2?mat.stone:mat.rock,root,.07);
  stoneBlock(K,'carved stone abutment cap',x,y+2.63,z,bridgeW+.61,.31,.91,mat.stoneLight,root,.06);
  // Stairways rise on land; first stair beyond water line.
  const n=12,k0=cen+side*(W+1.09);
  for(let j=0;j<n;j++){
   const zz=k0+side*(j*.19),yy=h(k0)-(j+.6)*.18;
   K.box('walk-up bridge timber stair',x,Math.max(.52,yy-.08),zz,bridgeW,.16,.225,mat.woodLight);
   for(let s of [-1,1])if(j%3===0)K.cylinder('bridge stair upright',x+s*(bridgeW*.48),Math.max(.9,yy+.32),zz,.68,.095,.090,mat.woodDark,root,8);
  }
 }
 const pts=[],N=32;for(let j=0;j<=N;j++){const z=z0+(z1-z0)*j/N;pts.push([x,h(z)-.12,z]);}
 for(let side of [-1,1]){
  const q=pts.map(v=>[v[0]+side*(bridgeW*.47),v[1]-.12,v[2]]);
  K.tube('full curved bridge timber beam',q,.16,mat.woodDark,root,{sides:12});
  K.tube('golden capped bridge support beam',q.map(v=>[v[0],v[1]+.17,v[2]]),.067,mat.woodLight,root,{sides:8});
 }
 const decks=Math.ceil((z1-z0)/.175);
 for(let j=0;j<decks;j++){const z=z0+(j+.5)*(z1-z0)/decks,q=K.box('rippled individually planked bridge deck',x,h(z),z,bridgeW,.095,(z1-z0)/decks-.007,j%3===0?mat.woodLight:mat.wood);q.rotation.x=Math.atan2(h(z+.08)-h(z-.08),.16);}
 let glow=null;
 for(let s of [-1,1]){
  const rail=[],bottom=[],jcount=12;
  for(let j=0;j<=jcount;j++){
   const z=z0+(z1-z0)*j/jcount,xx=x+s*(bridgeW*.47),yy=h(z);
   K.cylinder('bridge carved upright rail post',xx,yy+.43,z,.90,.13,.10,mat.woodDark,root,8);
   K.ellipsoid('bridge round post cap',xx,yy+.92,z,.19,.13,.19,mat.brass,root,9);
   rail.push([xx,yy+.78,z]);bottom.push([xx,yy+.34,z]);
   if(j%4===0)glow=lantern(K,xx,yy+.59,z,.20,root,glow);
   if(j<jcount){
    const next=z0+(z1-z0)*(j+1)/jcount,mid=(z+next)/2;
    K.tube('bridge scalloped twisted rope handrail',[[xx,yy+.56,z],[xx,h(mid)+.41,mid],[xx,h(next)+.56,next]],.039,mat.rope,root,{sides:7});
   }
  }
  K.tube('arched wooden bridge rail',rail,.067,mat.wood,root,{sides:8});
  K.tube('bridge lower rope rail',bottom,.038,mat.rope,root,{sides:6});
 }
}
function tikiTotem(K,x,y,z,p=K.root){
 const {mat}=K;
 // Original wooden explorer-route marker carved into a tapering post,
 // decorative stylised geometry independently authored (not a texture card).
 K.cylinder('carved timber marker base',x,y+.12,z,.24,.64,.54,mat.woodDark,p,11);
 K.cylinder('faceted timber marker shaft',x,y+1.05,z,1.85,.51,.46,mat.wood,p,11);
 K.cylinder('marker top cap',x,y+2.02,z,.18,.57,.39,mat.woodDark,p,11);
 for(let i=0;i<3;i++){
  const yy=y+.46+i*.57;
  for(const s of [-1,1])K.box('engraved zigzag band',x+s*.16,yy,z-.237,.17,.065,.04,mat.woodDark,p,s*.38);
  K.ellipsoid('carved round wooden detail',x,yy+.17,z-.23,.19,.18,.075,mat.brass,p,8);
 }
}
function tiki(K,layout){
 const ex=[{x:15.55,z:centre(15.55,layout),rx:2.25,rz:10.5},{x:5.2,z:centre(5.2,layout)+layout.halfWidth+5.0,rx:2.50,rz:2.0},{x:24.1,z:centre(24.1,layout)+layout.halfWidth+5.3,rx:2.0,rz:2.0}];
 for(const [x,offset] of [[4,6.2],[8,-5.9],[18,6.5],[22,5.6],[26,6.7],[30,-5.9]])ex.push({x,z:centre(x,layout)+offset,rx:1.15,rz:.75});
 lushBanks(K,layout,{seed:5882,exclusions:ex,style:'tiki'});
 archedBridge(K,layout,15.55);
 for(const [x,sc] of [[5.2,1.05],[24.1,.90]]){
  const z=centre(x,layout)+layout.halfWidth+5.0;
  tikiShelter(K,x,z,{size:sc});tikiTotem(K,x-2.3,K.bankY(x-2.3,z-1.55),z-1.55);
 }
 // Exact toucan perches extend from small sandstone/wood plinths. Height
 // matches protocol anchor y=1.3 and y=1.4, with clear red-reticle sightline.
 for(const [x,off,h] of [[4,6.2,1.3],[26,6.7,1.4]]){
  const z=centre(x,layout)+off,y=bankY(x,z,layout),farZ=z+.77;
  K.tube('tropical bird perch branch',[[x-.32,y,farZ+.25],[x+.12,y+.52,farZ],[x-.02,h-.08,z+.18],[x-.40,h-.08,z-.14]],.075,K.mat.bark,K.root,{radii:[.12,.09,.055,.03],sides:8});
  K.plant(x+.24,farZ+.35,.60,{type:'monstera',seed:342+x,leaves:5});
 }
 // Three carved, colourful stone flower planters viewed just beyond river.
 for(const x of [10,20.5,30.8]){
  const z=centre(x,layout)+layout.halfWidth+3.45,y=K.bankY(x,z);
  for(let j=0;j<4;j++)K.rock(x+(j-1.5)*.18,y+.10,z,.24,{width:1.1,height:.48,seed:410+Math.floor(x)*4+j});
  for(let j=0;j<3;j++)K.flower(x+(j-1)*.15,y+.18,z,.40,{color:j===1?'flowerWhite':'pink',seed:34+j});
 }
}
function sign(K,p,x,y,z,w,h,text){
 const B=globalThis.BABYLON,scene=K.root.getScene(),mat=K.mat;
 K.box('layered painted route sign board',x,y,z,w,h,.11,mat.woodDark,p);
 K.box('warm brass sign edging',x,y,z-.067,w-.12,h-.10,.024,mat.brass,p);
 let sm=mat.wood;
 // Browser sign paint is an original small, crisp raster surface. NullEngine
 // tests use a material fallback; do not fail scene construction sans Canvas.
 try{
  if(typeof document==='undefined'&&typeof OffscreenCanvas==='undefined')throw new Error('No sign-paint canvas');
  const tex=K.ownTexture(new B.DynamicTexture('jungle expedition sign lettering',{width:512,height:128},scene,false));const c=tex.getContext();
  c.fillStyle='#3d6747';c.fillRect(0,0,512,128);c.strokeStyle='#dfc18a';c.lineWidth=4;c.strokeRect(7,7,498,114);c.fillStyle='#ffeec7';c.textAlign='center';c.textBaseline='middle';c.font='bold 45px Georgia';c.fillText(text,256,65,464);tex.update();
  sm=K.material('sign lettering','#ffffff',.025,.03);sm.diffuseTexture=tex;sm.backFaceCulling=false;
 }catch{}
 const q=K.custom('painted expedition sign face',[x-w/2+.10,y-h/2+.09,z-.087,x+w/2-.10,y-h/2+.09,z-.087,x+w/2-.10,y+h/2-.09,z-.087,x-w/2+.10,y+h/2-.09,z-.087],[0,2,1,0,3,2],sm,p,[0,0,1,0,1,1,0,1]);
 return q;
}
function buildDock(K,layout){
 const L=layout.length,W=layout.halfWidth,x=6.05,z=centre(x,layout)+W+4.05,y=bankY(x,z,layout),{mat,root}=K;
 const ex=[{x:6,z:W+4.0,rx:5.5,rz:4.5}];
 lushBanks(K,layout,{seed:9272,exclusions:ex,background:.83,foreground:.86});
 // Main dock building: wooden two-storey tropical boathouse, broad overhangs,
 // ticket/expedition porch and authentic queue rails. All structures sit
 // beyond the canonical dock channel to keep steering collision-safe.
 const p=K.node('Jungle Cruise expedition wharf');p.position.set(x,y,z);
 const ww=7.6,dd=4.3,deck=.42;
 for(let j=0;j<35;j++)K.box('wide individual wharf decking board',(j-17)*.225,deck,0,.215,.075,dd+.7,mat.woodLight,p);
 for(const s of [-1,1]){
  K.box('boathouse foundation cross beam',s*3.55,deck-.17,0,.22,.36,dd+.64,mat.woodDark,p);
  for(let j=0;j<4;j++)K.box('tall hardwood dock foundation pile',s*3.47,.15,(j-1.5)*1.21,.22,.65,.22,mat.woodDark,p);
  for(let j=0;j<3;j++)K.box('tall boathouse front support column',s*(1.12+j*1.18),deck+1.46,-dd*.36,.20,2.90,.20,mat.woodDark,p);
  plankedWall(K,p,s*ww*.47,deck+1.35,dd*.16,.13,2.55,dd*.66,true,mat.wood);
  K.box('structural corner trim',s*ww*.47,deck+1.35,dd*.48,.21,2.60,.22,mat.woodDark,p);
 }
 plankedWall(K,p,0,deck+1.35,dd*.46,ww*.93,2.54,.14,true,mat.woodLight);
 K.box('rear expedition ledgers shelf',0,deck+1.15,dd*.35,4.3,.20,.65,mat.woodDark,p);
 for(let i=0;i<8;i++)K.box('wooden map portfolio',-1.78+i*.48,deck+1.32,dd*.30,.33,.09,.43,i%2?mat.cream:mat.woodLight,p);
 K.box('ticket window counter',-1.87,deck+.92,-dd*.29,2.55,.18,.65,mat.woodLight,p);
 for(let j=0;j<12;j++)K.box('paneled ticket counter front slat',-3.02+(j+.5)*2.3/12,deck+.45,-dd*.37,2.3/12-.013,.73,.12,j%2?mat.wood:mat.woodLight,p);
 K.box('navigation office front lintel',0,deck+2.81,-dd*.38,ww-.19,.22,.25,mat.woodDark,p);
 K.box('low central boathouse horizontal beam',0,deck+2.89,dd*.13,ww+.19,.22,.25,mat.woodDark,p);
 // A small raised upper office, sash windows and pitched roof.
 const uw=4.3,ud=2.75,uy=deck+3.15;
 K.box('upper office timber floor',.6,uy,dd*.12,uw,.22,ud,mat.woodDark,p);
 plankedWall(K,p,.6,uy+.66,dd*.12+ud/2,uw,1.25,.12,true,mat.woodLight);
 plankedWall(K,p,.6,uy+.66,dd*.12-ud/2,uw,1.25,.12,true,mat.wood,p);
 for(const s of [-1,1])K.box('upper office plaster/wood gable side',.6+s*uw*.48,uy+.70,dd*.12,.12,1.38,ud,mat.woodLight,p);
 const glass=K.material('warm glass window panes','#b7cfa8',.30,.14);
 for(let i=0;i<3;i++){const xx=-.70+i*1.28,zz=dd*.12-ud/2-.08;K.box('period upper office window casing',xx,uy+.73,zz,.74,.87,.08,mat.woodDark,p);K.box('glowing glass behind sash',xx,uy+.73,zz-.05,.62,.73,.025,glass,p);K.box('window center stile',xx,uy+.73,zz-.075,.065,.74,.037,mat.woodLight,p);K.box('window center horizontal bar',xx,uy+.73,zz-.075,.62,.065,.037,mat.woodLight,p);}
 roofPanel(K,p,.60,uy+1.42,dd*.12,uw+.58,ud+.65,.78,{material:mat.thatch});
 // Lower pitched veranda awning lies across x, striped khaki canvas.
 const aw=ww+.76;for(let i=0;i<24;i++){
  const xx=-aw/2+(i+.5)*aw/24,q=K.box('striped expedition canvas awning',xx,deck+2.61,-dd*.52,aw/24+.005,.07,1.35,i%2?mat.cream:mat.red,p);q.rotation.x=.20;
  K.box('scalloped awning valance',xx,deck+2.48,-dd*.82,aw/24+.005,.14,.045,i%2?mat.cream:mat.red,p);
 }
 K.tube('front expediton awning support rod',[[-aw/2,deck+2.55,-dd*.79],[aw/2,deck+2.55,-dd*.79]],.045,mat.brass,p,{sides:7});
 sign(K,p,0,deck+3.00,-dd*.52,4.10,.67,'JUNGLE CRUISE');
 const glow=lantern(K,-3.40,deck+2.39,-dd*.60,.34,p);lantern(K,3.40,deck+2.39,-dd*.60,.34,p,glow);
 for(const [xx,zz,sc] of [[3.20,1.10,.62],[2.57,1.03,.49],[-3.10,1.38,.65]])barrel(K,xx,deck+.06,zz,sc,p);
 for(const [xx,zz,sc] of [[1.80,.94,.61],[2.21,.19,.42],[-2.70,.88,.44]])crate(K,xx,deck+.06,zz,sc,p);
 // Loading boardwalk extension towards shore (still outside water width).
 const wharfNear=-(z-(W+.10));const dz0=-dd/2,dz1=wharfNear;
 const start=Math.min(dz0,dz1),end=Math.max(dz0,dz1),steps=Math.max(1,Math.ceil((end-start)/.20));
 for(let j=0;j<steps;j++){const zz=start+(j+.5)*(end-start)/steps;K.box('shore loading walkway plank',0,deck,zz,5.7,.10,(end-start)/steps-.008,mat.woodLight,p);}
 for(const xx of [-2.71,2.71]){
  const pts=[];for(let j=0;j<=6;j++){const zz=start+j*(end-start)/6;
   K.cylinder('loading pier carved bollard',xx,deck+.40,zz,.82,.13,.12,mat.woodDark,p,9);
   K.ellipsoid('brass mooring bollard cap',xx,deck+.84,zz,.19,.12,.19,mat.brass,p,8);pts.push([xx,deck+.66,zz]);
  }if(pts.length>1)K.tube('loading pier rope queue rail',pts,.041,mat.rope,p,{sides:7});
 }
 for(let i=0;i<8;i++)K.box('shore access stair tread',0,.10+i*.095,dd*.83+i*(-.15),1.5,.12,.19,mat.woodLight,p);
 // Small old cloth flag blowing gently; safe dynamic subtree.
 const flag=K.markDynamic(K.node('dock expedition flag',p));flag.position.set(3.75,deck+2.44,-dd*.50);
 const pole=K.cylinder('wooden flagstaff',0,.88,0,1.76,.065,.06,mat.woodDark,flag,8);
 const cloth=K.box('scarlet expedition flag',.32,1.51,0,.64,.37,.045,mat.red,flag);cloth.rotation.y=.35;
 K.addAnimation(t=>{cloth.rotation.y=.35+.18*Math.sin(t/470);});
 // Tiny shore flowers, rail vines, and expedition-themed details frame the view.
 for(const [xx,zz] of [[-4.4,-1.4],[4.45,-1.1],[-3.8,2.5],[4.0,2.7]]){
  const ax=x+xx,az=z+zz;K.plant(ax,az,.74,{type:'monstera',seed:319+Math.round(ax*7),leaves:6});K.flower(ax+.21,K.bankY(ax+.21,az),az,.37,{color:'flowerRed'});
 }
}
// Low-cost distant sculpted tree groups obscure the river room's outer edge.
// Each cluster is a compact shaded crown instead of hundreds of tiny leaves.
// Actual near-bank detail and dynamic habitat silhouettes remain separate.
function distantFringe(K,layout,id){
 const r=seededRandom(id==='dock'?942:id==='tiki'?395:614),L=layout.length,ext=L<=12?9.5:11.2,W=layout.halfWidth;
 const palette=[K.mat.canopyDark,K.mat.canopyDeep,K.mat.canopyMid];
 // Irregular clustered crowns and curved, partly hidden stems make one
 // continuous rainforest silhouette, with overlapping depth tiers instead
 // of evenly spaced round "lollipop" trees on bare ground.
 for(let x=-ext+1.1;x<L+ext-1;x+=2.35+r()*2.20){
  const xx=x+(r()-.5)*1.18,inRoom=xx>=-2&&xx<=L+2,z0=centre(xx,layout),z=z0+(inRoom?W+7.9:W+4.3)+r()*3.0;
  const h=3.3+r()*2.0,base=K.bankY(xx,z),sz=1.75+r()*.9,lean=(r()-.5)*.90;
  const c=[xx+lean,base+h,z+(r()-.5)*.6];
  K.tube('curving distant rainforest stem',[[xx,base,z],[xx+lean*.29,base+h*.45,z],[c[0],c[1],c[2]]],.15,K.mat.bark,K.root,{radii:[.22,.16,.095],sides:7});
  K.shadeStamp(xx+.8,z+.65,sz*1.35,sz*1.17,.36);
  for(let k=0;k<3;k++){
   const f=k===0?1:k===1?.78:.63,ox=c[0]+(k-1)*(.7+r()*.5),oy=c[1]+(k===0?.50:k===1?.10:-.45),oz=c[2]+(r()-.5)*1.4;
   const q=K.canopy(ox,oy,oz,sz*1.82*f,sz*1.18*f,sz*1.71*f,palette[(k+Math.round(r()*2))%3],K.root,Math.floor(r()*918));q.rotation.y=r()*TAU;
  }
  if(r()>.42){const bx=xx+(r()-.5)*1.8,bz=z-1.15-r()*.72,by=K.bankY(bx,bz);K.canopy(bx,by+.75,bz,sz*1.18,1.24,sz*.91,palette[0],K.root,725+Math.round(xx*5));}
 }
 // Foreground outskirts: interwoven groups of broad shapes and undergrowth,
 // varying distance and silhouette, with room for clear animal sightlines.
 for(let x=-ext+1.5;x<L+ext-1;x+=2.5+r()*2.8){
  const xx=x+(r()-.5)*1.25,z=centre(xx,layout)-W-(xx>=0&&xx<=L?7.7:4.0)-r()*3.6,base=K.bankY(xx,z);
  const group=r()>.52?3:2;
  for(let k=0;k<group;k++){const a=r()*TAU,s=.95+r()*.71;K.canopy(xx+Math.cos(a)*.75,base+.30+s*.18,z+Math.sin(a)*.70,s*1.72,.79*s,s*1.47,palette[(k+Math.round(r()*2))%3],K.root,Math.floor(r()*752));}
  K.shadeStamp(xx,z,1.50,1.12,.31);
  if(r()>.52)K.elephantEarPlant(xx-.48,z+.62,.88,{seed:351+Math.round((xx+50)*4)});
 }
}
export function buildSceneA(scene,name,options={}){
 const id=idFor(name);if(!id)throw Error('Unknown Jungle scene A: '+name);
 const layout=options.layout||JUNGLE_SCENE_A_LAYOUTS[id],K=createJungleArtKit(scene,{name:'jungle-v2-room-'+id,quality:options.quality??1,seed:options.seed||727,artDirectionExperiment:true});
 // Distinct ambience in each room, keeping the water route and geometry in sync.
 const palette=id==='tiki'?{deepWater:'#214974',shallowWater:'#467e86',glint:'#e4d8bb',sand:'#e7c9ac',earth:'#c8a68d',grass:'#8aab6d'}:id==='dock'?{deepWater:'#145e60',shallowWater:'#559b7f',glint:'#d3efd0',sand:'#f4d4a2',earth:'#c8b393',grass:'#8aa578'}:{deepWater:'#095c6d',shallowWater:'#329c99',glint:'#b8e9c9',sand:'#e7d0a5',earth:'#c4b38c',grass:'#7da06a'};
 K.terrain(layout,{palette,extent:id==='dock'?16.5:18.5});
 distantFringe(K,layout,id);if(id==='elephant')pool(K,layout);else if(id==='tiki')tiki(K,layout);else buildDock(K,layout);
 const metrics=K.finish();
 return {root:K.root,kit:K,layout,metrics,shadowCasters:K.shadowCasters(),update:K.update,dispose:K.dispose};
}
