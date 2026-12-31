// Jungle Cruise V2 private-playtest scenery: authored, in-world 3D tableaux.
// The protocol's river/animal coordinates are authoritative. All large scenery
// lives on the banks; no baked reference screenshots, audio, or static backdrops.
import {createJungleArtKit} from "./scenery-v2-helpers.js";

const PI=Math.PI, TAU=PI*2;
const layouts={
 temple:{length:32,bends:[0,-2.1,-1,1.2,0],halfWidth:4.3,bankPalette:"temple"},
 tent:{length:32,bends:[0,1.7,.8,-1.5,0],halfWidth:5,bankPalette:"tent"},
 safari:{length:32,bends:[0,-1.2,.8,2,0],halfWidth:5.2,bankPalette:"safari"},
};
// Theme light suggestions, to be applied by the renderer, not duplicate lights.
export const sceneryBLighting=Object.freeze({
 temple:{ambient:"#bc9d9d",sun:"#efb28a",ground:"#645048",river:"#72584a",fog:"#342839",intensity:.79},
 tent:{ambient:"#9bc1df",sun:"#b8c5d8",ground:"#3e604d",river:"#237d82",fog:"#233751",intensity:.78},
 safari:{ambient:"#e5d3ad",sun:"#ffe2a5",ground:"#8b6a3f",river:"#2b9c91",fog:"#a38061",intensity:1.10},
});
function random(seed){let s=seed;return()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);}
function centreAt(x,L){const p=Math.max(0,Math.min(3.9999,4*x/L.length));const i=Math.floor(p);return L.bends[i]+(L.bends[i+1]-L.bends[i])*(p-i);}
function sceneThemeName(n){return n==="temple"||n==="tent"||n==="safari"?n:null;}

export function buildSceneB(scene,name,options={}){
 name=sceneThemeName(name);
 if(!name)throw Error("Unknown Jungle scenery B scene");
 const B=globalThis.BABYLON,quality=options.quality??1,compact=quality===false||quality==="low"||Number(quality)<.9||options.compact===true;
 const L=options.layout&&options.layout.bends?.length===5?{...layouts[name],...options.layout}:layouts[name],seed=options.seed??{temple:527,tent:761,safari:419}[name];
 const rng=random(seed);
 const k=createJungleArtKit(scene,{quality,name:"jungle-v2-"+name,seed});
 const {root,mat,node,V,box,ellipsoid,cylinder,tube,custom}=k;
 const Anim=k.addAnimation,extraTextures=new Map(),accentLights=[];
 // The scene renderer owns actual lights; these world positions describe
 // scenery accents, without creating additional lights in the art kit.
 const accent=(position,color,intensity,range)=>accentLights.push({position,color,intensity,range});
 function material(n,hex,{texture,spec=.06,emit=0,alpha=1,backFace=true}={}){
  const m=k.material(n,hex,spec,emit,{alpha,twoSided:!backFace});
  if(texture){
   const shared={rock:mat.rock.diffuseTexture,wood:mat.wood.diffuseTexture,soil:mat.earth.diffuseTexture,leaf:mat.leafMid.diffuseTexture}[texture];
   if(shared)m.diffuseTexture=shared;
   else {try{let tex=extraTextures.get(texture);if(!tex){tex=k.ownTexture(new B.Texture(new URL("./materials/"+texture+".webp",import.meta.url).href,scene));tex.anisotropicFilteringLevel=compact?2:4;extraTextures.set(texture,tex);}m.diffuseTexture=tex;}catch{}}
  }
  return m;
 }
 const sandstone=[
  material("weathered-grey-stone","#a3917a",{texture:"rock",spec:.06}),
  material("sunset-stone","#b38f69",{texture:"rock",spec:.05}),
  material("charcoal-stone","#776d69",{texture:"rock",spec:.04}),
  material("mossy-stone","#6e7755",{texture:"rock",spec:.045}),
  material("rose-stone","#b08b75",{texture:"rock",spec:.05}),
 ];
 const warm=[material("saffron-rock","#b99a69",{texture:"rock"}),material("clay-rock","#97734b",{texture:"rock"}),material("granite-warm","#b6b3a0",{texture:"rock"})];
 const stucco=material("abas-stone","#5b4034",{texture:"rock",spec:.04});
 const timber=material("field-teak","#97774b",{texture:"wood",spec:.08});
 const fadedTimber=material("faded-teak","#c19c61",{texture:"wood",spec:.07});
 const canvas=material("khaki-canvas","#e1be7b",{texture:"v2-b/canvas",spec:.045,backFace:false});
 const canvasShade=material("dark-canvas","#88764c",{texture:"v2-b/canvas",spec:.03,backFace:false});
 const canvasLight=material("ivory-canvas-seam","#e1c58e",{spec:.07});
 const ochre=material("ochre-clay","#ae885d",{texture:"soil"});
 const goldGrass=material("savanna-grass","#d4b56b",{spec:.027,emit:.12,backFace:false});
 const paleGrass=material("pale-grass","#e8c985",{spec:.035,emit:.15,backFace:false});
 const deepGrass=material("green-grass-blades","#76934e",{spec:.04,emit:.08,backFace:false});
 const copper=material("bronze-copper","#986542",{spec:.38});
 const brass=mat.brass,wood=mat.wood,woodDark=mat.woodDark,rope=mat.rope;
 const flameAmber=material("amber-lantern-glass","#ffbc59",{spec:.08,emit:.75});
 const flameCore=material("lantern-fire","#ffeb95",{spec:.06,emit:1});
 const lanternGlass=material("field-glass","#ffc36c",{alpha:.83,emit:.28,backFace:false});
 const navy=material("blue-field-blanket","#557d81",{texture:"v2-b/canvas"});
 const paper=material("old-field-map","#dfc790",{spec:.025});
 const iron=mat.iron,black=material("deep-shadow","#262721",{spec:.02});
 const waterFall=name==="temple"?material("amber-falling-water","#e88d57",{alpha:.71,emit:.14,backFace:false})
 :material("cascade-blue","#89ddd1",{alpha:.83,emit:.25,backFace:false});
 const ffoam=material("foamy-cascade","#e4f2dd",{alpha:.64,emit:.22,backFace:false});
 const leafGold=mat.leafGold||goldGrass,leafMid=mat.leafMid,leafLight=mat.leafLight,leafDeep=mat.leafDeep;
 const stoneTex=mat.rock;
 const canopyDeep=mat.canopyDeep||leafDeep,canopyMid=mat.canopyMid||leafMid,canopyDark=mat.canopyDark||leafDeep;
 const canopyGold=material("sunlit golden acacia crown","#edd0a0",{spec:.035});canopyGold.diffuseTexture=canopyMid.diffuseTexture;
 const dryTrail=material("worn winding trail","#e1d2ac",{texture:name!=="temple"?"v2-b/savanna-bed":null,spec:.035,alpha:.88,backFace:false});dryTrail.transparencyMode=B.Material.MATERIAL_ALPHABLEND;dryTrail.disableDepthWrite=true;
 const paving=material("broken flagstone terrace surface","#c7b8aa",{texture:name==="temple"?"v2-b/temple-paving":null,spec:.035,alpha:.98,backFace:false});paving.transparencyMode=B.Material.MATERIAL_ALPHABLEND;paving.disableDepthWrite=true;
 const Y=(x,z)=>k.bankY(x,z,L);
 const Z=(x,side,dist)=>centreAt(x,L)+side*(L.halfWidth+dist);
 function block(n,x,y,z,w,h,d,i=0,p=root,yaw=0){
  const b=Math.min(.065,w*.17,h*.16,d*.17),v=[[-w/2+b,-h/2],[w/2-b,-h/2],[w/2,-h/2+b],[w/2,h/2-b],[w/2-b,h/2],[-w/2+b,h/2],[-w/2,h/2-b],[-w/2,-h/2+b]],pp=[],uv=[],ix=[],cc=[];
  for(let side of [-1,1])for(let j=0;j<v.length;j++){const a=v[j][0],yy=v[j][1],rough=.022*Math.sin(x*11+z*3+j*2.1);pp.push(a*(1+rough),yy*(1+rough),side*d*.5*(1+rough*.4));uv.push((a+w/2)/w,(yy+h/2)/h);const tone=.94+.045*Math.sin(j*2.7+x*.3)+.045*(yy/h+.5);cc.push(tone,tone,tone,1);}
  for(let j=1;j<7;j++)ix.push(0,j+1,j,8,8+j,9+j);
  for(let j=0;j<8;j++){let t=(j+1)%8;ix.push(j,t,t+8,j,t+8,j+8);}
  const q=custom(n,pp,ix,sandstone[(i+5)%5],p,uv,cc);q.position.set(x,y,z);q.rotation.y=yaw;return q;
 }
 function setRotation(m,rx=0,ry=0,rz=0){m.rotation.set(rx,ry,rz);return m;}
 function group(n,x,y,z){const p=node(n,root);p.position.set(x,y,z);return p;}
 function bankNode(n,x,side,offset){let z=Z(x,side,offset);return group(n,x,Y(x,z),z);}
 // Ribbons and curved solid panels; both sides receive actual lighting.
 function ribbon(n,path,width,material,p=root,axis="x"){
  const pp=[],uv=[],ix=[];
  for(let j=0;j<path.length;j++){const [x,y,z]=path[j],w=(typeof width==="number"?width:width[j])/2;
   if(axis==="z")pp.push(x,y,z-w,x,y,z+w);else pp.push(x-w,y,z,x+w,y,z);
   uv.push(0,j/(path.length-1),1,j/(path.length-1));if(j){let a=j*2-2,b=j*2;ix.push(a,b,a+1,a+1,b,b+1);}}
  return custom(n,pp,ix,material,p,uv);
 }
 function groundPatch(n,x,z,w,d,material,color=1){
  const points=[],idx=[],uv=[],rows=5,cols=5;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){let px=x+(i/cols-.5)*w,pz=z+(j/rows-.5)*d;
   points.push(px,Y(px,pz)+.022,pz);uv.push(px*.28,pz*.28);}
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){let a=j*(cols+1)+i,b=a+cols+1;idx.push(a,b,a+1,a+1,b,b+1);}
  return custom(n,points,idx,material,root,uv);
 }
 function lantern(n,x,y,z,p,scale=1,stone=false){
  const q=node(n,p);q.position.set(x,y,z);q.scaling.setAll(scale);
  const m=stone?copper:iron;
  cylinder("lantern-bottom",0,.10,0,.11,.37,.29,m,q,10);
  cylinder("glass-amber",0,.32,0,.39,.25,.23,lanternGlass,q,12);
  cylinder("lantern-cap",0,.58,0,.15,.33,.09,m,q,10);
  const loop=tube("carry-handle",[[0,.65,-.08],[0,.80,-.10],[0,.87,0],[0,.80,.10],[0,.65,.08]],.025,m,q,{sides:6});
  for(let j=0;j<4;j++){let a=j*PI/2;box("lantern-frame",Math.cos(a)*.14,.33,Math.sin(a)*.14,.038,.42,.038,m,q);}
  ellipsoid("glowing wick",0,.27,0,.12,.19,.12,flameCore,q,9);
  return q;
 }
 function fieldLamp(x,z,h=1.65){
  const p=group("field-lantern",x,Y(x,z),z);
  tube("bent-pole",[[0,0,0],[0,h,0],[.13,h+.10,0],[.42,h+.1,0]],.052,woodDark,p,{sides:7});
  lantern("hanging-camp-lamp",.40,h-.58,0,p,.81);
 }
 function crate(x,y,z,w=.65,h=.53,d=.54,p=root,yaw=0){
  const q=node("expedition wooden crate",p);q.position.set(x,y,z);q.rotation.y=yaw;
  box("crate-core",0,h/2,0,w,h,d,timber,q);
  for(let side of [-1,1]){
   for(let j=0;j<2;j++){let yy=.075+j*(h-.15);box("crate-timber-band",0,yy,side*(d*.5+.015),w+.04,.10,.055,woodDark,q);}
   for(let i=0;i<2;i++){let xx=(-.5+i)*w*.83;box("crate-upright-band",xx,h*.5,side*(d*.5+.025),.10,h+.03,.06,fadedTimber,q);}
   const m=box("diag-crate-strut",0,h*.5,side*(d*.5+.036),.08,Math.hypot(w*.80,h*.7),.065,woodDark,q);m.rotation.z=side*.68;
  }
  for(let j=0;j<4;j++)box("crate-planked-lid",0,h+.02,-d*.37+j*d*.25,w+.015,.045,d*.22,fadedTimber,q);
  return q;
 }
 function trunk(x,y,z,w=.8,p=root,yaw=0){
  const q=node("field luggage",p);q.position.set(x,y,z);q.rotation.y=yaw;
  box("travel-trunk",0,.25,0,w,.43,.49,woodDark,q);
  ellipsoid("leather-domed-cap",0,.49,0,w,.22,.48,timber,q,10);
  for(let x of [-w*.33,w*.33])box("leather-strap",x,.28,-.258,.095,.47,.04,brass,q);
  box("brass-latch",0,.30,-.274,.16,.16,.08,brass,q);
  tube("carry-loop",[[-.14,.32,-.30],[-.1,.21,-.32],[.1,.21,-.32],[.14,.32,-.30]],.03,woodDark,q,{sides:6});
 }
 // Soft radial reflection on top of the river near warm lantern cascades.
 // A procedural blended-in light pool works with the stylised water shader
 // even on mobile where no dynamic shadow/reflection renderer is active.
 function coloredReflection(x,z,radius,color){
  const m=material("river lantern reflection-"+x,color,{emit:.92,alpha:.65,backFace:false});
  m.disableLighting=true;m.transparencyMode=B.Material.MATERIAL_ALPHABLEND;
  const p=[x,.009,z],idx=[],uv=[.5,.5],cols=[1,1,1,.54],steps=6,segs=30;
  for(let j=1;j<=steps;j++)for(let i=0;i<=segs;i++){
   let a=i*TAU/segs,r=j/steps,xx=x+Math.cos(a)*radius*r,zz=z+Math.sin(a)*radius*.73*r;
   p.push(xx,.009,zz);uv.push(.5+.5*Math.cos(a)*r,.5+.5*Math.sin(a)*r);
   cols.push(1,1,1,.54*Math.pow(1-r,1.6));
   if(i){let k=1+(j-1)*(segs+1)+i;if(j===1)idx.push(0,k-1,k);else idx.push(k-segs-2,k-1,k,k-segs-2,k,k-segs-1);}
  }
  const mesh=custom("warm reflected light on river",p,idx,m,root,uv,cols);mesh.hasVertexAlpha=true;mesh.receiveShadows=false;mesh.metadata={noBatch:true,noShadow:true};mesh.alphaIndex=6;
 }
 // Actual curved turbulent water streams with moving translucent glints,
 // uneven edge turbulence and individual spray/impact ripple meshes.
 function cascade(x,z,height,width,side=1){
  const p=group("layered flowing cascade",x,0,z);k.markDynamic(p);
  const S=B.Effect.ShadersStore;
  if(!S.vkJungleV2BFallVertexShader){S.vkJungleV2BFallVertexShader="precision highp float;attribute vec3 position;attribute vec2 uv;uniform mat4 worldViewProjection;varying vec2 vUV;void main(){vUV=uv;gl_Position=worldViewProjection*vec4(position,1.);}";
   S.vkJungleV2BFallFragmentShader=`precision highp float;varying vec2 vUV;uniform float time;uniform vec3 flowColor;uniform vec3 foamColor;
float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1.,0.)),f.x),mix(H(i+vec2(0.,1.)),H(i+vec2(1.,1.)),f.x),f.y);}
void main(){vec2 uv=vUV;float v=uv.y-time*.78;float warp=N(vec2(uv.x*5.,v*6.));float t1=N(vec2(uv.x*25.+warp*1.25,v*4.));float t2=N(vec2(uv.x*9.+warp*2.,v*22.));float f=smoothstep(.31,.84,.61*t1+.39*t2);float impact=smoothstep(.75,1.,uv.y);float spray=smoothstep(.58,.90,N(vec2(uv.x*23.,v*27.)));float foam=clamp(.12+.81*f+.35*impact+spray*.14,0.,1.);float left=smoothstep(.02,.15+.055*warp,uv.x),right=smoothstep(.02,.16+.055*warp,1.-uv.x);float a=(.32+.51*foam)*left*right;vec3 col=mix(flowColor,foamColor,foam);gl_FragColor=vec4(col,a);}`;}
  const shader=k.own(new B.ShaderMaterial("flowing mist and turbulent cascade",scene,{vertex:"vkJungleV2BFall",fragment:"vkJungleV2BFall"},{attributes:["position","uv"],uniforms:["worldViewProjection","time","flowColor","foamColor"],needAlphaBlending:true}));shader.backFaceCulling=false;shader.disableDepthWrite=true;shader.setFloat("time",0);
  shader.setColor3("flowColor",B.Color3.FromHexString(name==="temple"?"#a35024":"#2b697e"));shader.setColor3("foamColor",B.Color3.FromHexString(name==="temple"?"#ffdda0":"#e6f7f9"));
  const streams=name==="temple"?4:2;
  for(let j=0;j<streams;j++){
    const xx=(j-(streams-1)/2)*(width/streams),ww=width/(streams+0.35)*(name==="temple"?.78:1.20),hh=height*(name==="temple"?(.93+.035*Math.sin(j*2)):j===0?1:.81),pp=[],ix=[],uv=[],R=compact?13:22,C=compact?8:12;
    const way=[[hh,.10],[hh-.12,-.15],[hh*.82,-.28],[hh*.54,-.61],[hh*.30,-.83],[hh*.12,-1.11],[.035,-1.56]];
    for(let i=0;i<=R;i++){let u=i/R,t=u*(way.length-1),idx=Math.min(way.length-2,Math.floor(t)),f=t-idx,y=way[idx][0]+(way[idx+1][0]-way[idx][0])*f,zz=way[idx][1]+(way[idx+1][1]-way[idx][1])*f;
     for(let k0=0;k0<=C;k0++){let v=k0/C,w=(v-.5)*ww*(.75+.35*Math.sin(u*PI)+.27*u),rag=.026*Math.sin(v*14+u*17+j);pp.push(xx+w+.04*Math.sin(u*20+v*8+j),y+rag,side*(zz+.028*Math.sin(v*12+u*17)));uv.push(v,u);if(i&&k0){let k=i*(C+1)+k0;ix.push(k-C-2,k-1,k-C-1,k-C-1,k-1,k);}}
    }
    const m=custom("curved flowing cascade spout",pp,ix,shader,p,uv);m.metadata={noShadow:true,noBatch:true};m.receiveShadows=false;
  }
  const droplets=[],rings=[];
  for(let j=0;j<(compact?10:21);j++){
   const xx=(rng()-.5)*width*.91,a=rng()*TAU,s=.045+rng()*.075;
   const m=ellipsoid("water mist droplet",xx,.12,-side*1.43,s,s*.87,s,ffoam,p,7);m.receiveShadows=false;m.metadata={noShadow:true};droplets.push({m,xx,a,s,phase:rng()});
  }
  for(let j=0;j<3;j++){
    const m=B.MeshBuilder.CreateTorus("cascade impact foamy ripple",{diameter:.9,thickness:.045,tessellation:compact?16:24},scene);m.parent=p;m.material=ffoam;m.position.set(0,.033,-side*1.51);m.isPickable=false;m.receiveShadows=false;m.metadata={noShadow:true};rings.push(m);
  }
  const froth=[];for(let j=0;j<3;j++){let xx=(j-1)*width*.33,q=ellipsoid("spreading churned cascade foam",xx,.025,-side*1.43,width*.37,.06,.56,ffoam,p,8);q.receiveShadows=false;q.metadata={noShadow:true};froth.push([q,xx]);}
  Anim(t=>{const secs=t/1000;shader.setFloat("time",secs);for(const d of droplets){let q=(secs*.91+d.phase)%1,rad=q*.54;d.m.position.set(d.xx+Math.cos(d.a)*rad,.07+.52*Math.sin(PI*q),-side*(1.45+q*.49)+Math.sin(d.a)*rad*.6);d.m.visibility=.79*(1-q);d.m.scaling.y=d.s*(.55+.34*Math.sin(PI*q));}
   for(let j=0;j<rings.length;j++){const q=(secs*.51+j/rings.length)%1;const m=rings[j],scale=.50+q*1.36;m.scaling.set(scale*width*.94,.72,scale*.66);m.visibility=(1-q)*.62;}
   for(const [m,xx] of froth){m.position.x=xx+.06*Math.sin(secs*2.3+xx);m.visibility=.45+.15*Math.sin(secs*2.4+xx);}
  });
  return p;
 }
 // Common bank composition, high jungle layers behind the staging beaches.
 const themes={
  temple:{deepWater:"#412637",shallowWater:"#854a37",glint:"#f0ad77",sand:"#cbb8af",earth:"#b2a098",grass:"#938d84"},
  tent:{deepWater:"#124a65",shallowWater:"#328884",glint:"#b9e3c6",sand:"#e8e2c1",earth:"#c9ddae",grass:"#a8d696"},
  safari:{deepWater:"#155e67",shallowWater:"#44a398",glint:"#f6edc7",sand:"#f6e3b5",earth:"#ead6a4",grass:"#d9c18e"}
 };
 k.terrain(L,{palette:themes[name],extent:18});
 const landTex=k.ownTexture(new B.Texture(new URL("./materials/v2-b/"+({temple:"temple-ground",tent:"forest-bed",safari:"savanna-bed"}[name])+".webp",import.meta.url).href,scene));landTex.anisotropicFilteringLevel=compact?2:4;
 for(const m of root.getChildMeshes().filter(m=>m.name.startsWith("sculpted shaded bank"))){m.material.diffuseTexture=landTex;m.material.specularColor.set(.04,.04,.04);}
 const moundMat=material("sculpted raised river embankment",themes[name].grass,{spec:.03,emit:.015,backFace:false});moundMat.diffuseTexture=landTex;
 // Reserve actual architecture fronts; tall generic flora cannot overlap
 // the guardian's portal, canvas tent openings or safari relics.
 const heroClear=(x,side)=>side>0&&(name==="temple"?(x>10.9&&x<24.7):name==="tent"?(x>4.6&&x<16.6):(x>14.5&&x<23.0));
 for(const side of [-1,1]){
  // Background vegetation is denser on the far / positive-z bank; modest
  // foreground cover sits below the camera sightline to animal locations.
  for(let j=0;j<(compact?26:38);j++){
   const x=-3+j*38/(compact?25:37)+(rng()-.5)*.6, z=Z(x,side,.25+rng()*.5);
   if(j%4===0)k.rock(x,Y(x,z)+.05,z,.27+rng()*.37,{moss:true,seed:j+471});
   else k.plant(x,z,.24+rng()*.22,{y:Y(x,z),seed:seed+j*17+side,type:j%3===0?"fern":"monstera",leaves:j%3===0?(compact?4:7):null});
  }
  for(let j=0;j<(compact?17:26);j++){
   const x=-3+j*38/(compact?16:25)+(rng()-.5)*.9;
   const offset=(side>0?5.0:6.8)+rng()*2.5,z=Z(x,side,offset);
   if(heroClear(x,side)){if(j%2===0&&name!=="safari")k.plant(x,z,.34,{y:Y(x,z),seed:seed+j*73,type:"monstera",leaves:4});continue;}
   if(name==="safari"){if(j%3===0)acacia(x,z,.78+rng()*.30,side>0);}
   else if(side>0&&j%3===0)k.hardwood(x,z,.98+rng()*.38,{y:Y(x,z),seed:seed+j*31});
   else if(j%2===0&&(side>0||x<1||x>31))k.palm(x,z,(side>0?1.10:.48)+rng()*.22,{y:Y(x,z),seed:seed+j*51});
   else k.plant(x,z,.55+rng()*.72,{y:Y(x,z),seed:seed+j*73,type:j%3===0?"banana":"monstera",leaves:compact?5:null});
  }
  // Edge-to-bank clusters remain low and leave good shot lanes toward x≈3,7...
  for(let j=0;j<(compact?19:30);j++){
   const x=-2+j*36/(compact?18:29)+(rng()-.5)*.8, z=Z(x,side,3.7+rng()*1.2);
   if(heroClear(x,side)&&j%3!==0)continue;
   if(j%5===0)k.rock(x,Y(x,z)+.06,z,.70+rng()*.7,{moss:name!=="safari",seed:seed+j});
   else if(name!=="safari")k.plant(x,z,.48+rng()*.45,{y:Y(x,z),seed:seed+j*11,type:j%5===0?"fern":"monstera",leaves:j%5===0?(compact?4:6):null});
   if(name==="safari")grassTuft(x,Y(x,z),z,.35+rng()*.45,true);
  }
 }
 // Foreground flower clusters, water-margin lilies. Neither blocks movement.
 if(name!=="temple")for(let i=0;i<(compact?7:13);i++){
  let x=1+i*30/(compact?6:12),z=Z(x,i%2?1:-1,-.06-rng()*.22);
  k.lily(x,z,.42+rng()*.24,{seed:seed+i,bloom:i%4===0});
 }
 buildOutskirts();bankDetail();buildBankRelief();groundCover();
 if(name==="temple")buildTemple();
 if(name==="tent")buildCamp();
 if(name==="safari")buildSavanna();
 // Real, short perching branches exactly beneath the protocol's toucan origins.
 const perches=name==="temple"?[[16,6.3,1.2]]:name==="tent"?[[11,7,1.2],[30,7,1.4]]:[];
 for(const [x,d,y] of perches){const z=centreAt(x,L)+d,ground=Y(x,z);
  tube("weathered toucan perch",[[x-.48,ground,z+.36],[x-.39,ground+.32,z+.20],[x-.26,y-.03,z+.06],[x+.48,y-.035,z-.01]],.067,woodDark,root,{radii:[.14,.10,.075,.035],sides:8});
 }
 const metrics=k.finish();
 root.metadata={...(root.metadata||{}),jungleScene:name,canonicalLayout:L,artVersion:"v2-b"};
 return {root,kit:k,layout:L,metrics,lighting:sceneryBLighting[name],accentLights,shadowCasters:k.shadowCasters,update:(t,state)=>k.update(t,state),dispose(){k.dispose();}};

 // Distant terrain is filled with low-LOD vegetation and cliffs, never a
 // visible flat square or exposed sky/clear-color corners at full-room zoom.
 // All masses are outside canonical wildlife beaches and the play channel.
 // Dramatic hero-border foliage at coherent clumps, not scattered tiny props.
 function bankDetail(){
  const slots={temple:{1:[4,16,23],'-1':[8,27]},tent:{1:[4,11,20,23,30],'-1':[7,16,27]},safari:{1:[4,12,16,27],'-1':[8,24,30]}}[name];
  for(const side of [-1,1]){
   const arr=slots[side];for(let j=0;j<(compact?21:30);j++){
    const x=-2+j*36/(compact?20:29),d=Math.min(...arr.map(a=>Math.abs(a-x)));
    if(d<1.15)continue;
    // Shore edge clusters overlap naturally, keeping known wildlife aim lanes clear.
    const z=Z(x,side,.70+rng()*.45),y=Y(x,z);
    if(name==="safari"){
      for(let b=0;b<3;b++){let xx=x+(b-1)*.39,zz=Z(xx,side,.65+rng()*.45);grassTuft(xx,Y(xx,zz),zz,.60+rng()*.56,true);}
      if(j%3===1)k.rock(x,y+.10,z,.44+rng()*.28,{moss:false,seed:seed+j+80,material:"rock"});
    }else if(name==="temple"){
      if(j%2===0){ k.rock(x,y+.08,z,.48+rng()*.36,{moss:true,seed:seed+j*13});k.plant(x+.30,z+side*.21,.52,{y:Y(x+.30,z+side*.21),seed:seed+j+30,type:"monstera",leaves:compact?4:6}); }
      else {const q=block("worn riverside stone block",x,y+.15,z,.67,.26,.48,j%5);q.rotation.y=Math.sin(j)*.45;}
    }else{
      k.plant(x,z,.80+rng()*.34,{y,seed:seed+j*71,type:j%4===0?"fern":"monstera",leaves:compact?4:6});
      if(j%3===0)for(let t=0;t<2;t++)k.flower(x+.24*t,y+.025,z+side*.20,.26+rng()*.10,{seed:seed+j*17+t,color:j%6===0?"flowerRed":"pink"});
      if(j%2===0)k.rock(x-.28,y+.10,z+side*.30,.45+rng()*.23,{moss:true,seed:seed+j});
    }
   }
   // Foreground framing plants (beyond the route entry/exit near bank) give
   // a lush readable silhouette even in the wide canonical camera view.
   if(side<0&&name!=="safari")for(let i=0;i<4;i++){
      const x=i<2?-2+i*1.9:L.length+1+(i-2)*1.8,z=Z(x,-1,3.4+i%2*1.0),y=Y(x,z);
      k.plant(x,z,1.34,{y,seed:seed+i*77,type:i%2?"banana":"monstera",leaves:compact?5:7});
      if(name==="tent")k.flower(x+.3,y,z-.1,.43,{seed:seed+i*85,color:"flowerRed"});
   }
  }
  if(name==="tent")for(const x of [-2.2,32.8]){
    const z=Z(x,-1,5.15),y=Y(x,z);k.elephantEarPlant(x,z,1.42,{y,seed:seed+Math.round(x*19)});k.plant(x+.9,z-.25,1.0,{y:Y(x+.9,z-.25),type:"fern",leaves:compact?4:7,seed:seed+Math.round(x*41)});for(let j=0;j<2;j++)k.flower(x+.32*j,y,z-.22,.40,{color:"flowerRed",seed:seed+j*53});
  }
  if(name!=="temple"){
   // Meandering explorer trail: feathered worn edges blend into the ground.
   const pp=[],uv=[],ix=[],cc=[],N=64,C=6,side=-1;
   for(let j=0;j<=N;j++){
    const x=-14+j*60/N,d=3.9+.40*Math.sin(x*.42)+.18*Math.sin(x*1.05),z=Z(x,side,d),w=.72+.14*Math.sin(x*.63)+.075*Math.sin(x*2.6);
    for(let i=0;i<=C;i++){let f=i/C,q=(f*2-1),zz=z+q*w*(1+.065*Math.sin(j*1.6+i));pp.push(x,outerY(x,zz)+.038,zz);uv.push(x*.40,zz*.40);cc.push(1,1,1,Math.min(1,(1-Math.abs(q))*2.35));if(j&&i){let k=j*(C+1)+i;ix.push(k-C-2,k-1,k,k-C-2,k,k-C-1);}}
   }
   const m=custom("blended worn expedition walking trail",pp,ix,dryTrail,root,uv,cc);m.hasVertexAlpha=true;m.receiveShadows=false;m.metadata={noBatch:true,noShadow:true};
  }else{
    // Isolated irregular patches of ruin paving; never tile the entire ground.
    for(const [x,side,d,w,l] of [[17.6,1,6.15,10.3,5.4],[6.1,1,2.9,5.6,3.5],[26.2,1,3.2,4.0,2.9],[9.4,-1,3.7,6.1,3.5],[23.5,-1,4.1,4.9,3.3]])pavingPatch(x,Z(x,side,d),w,l);
  }
 }
 function pavingPatch(x,z,w,d){
  const pp=[x,outerY(x,z)+.038,z],ix=[],uv=[x*.31,z*.31],cc=[1,1,1,.98],N=6,C=30;
  for(let j=1;j<=N;j++)for(let i=0;i<=C;i++){const a=i/C*TAU,r=j/N,rag=1+.11*Math.sin(a*3+x)+.09*Math.cos(a*7+z),xx=x+Math.cos(a)*w*.5*r*rag,zz=z+Math.sin(a)*d*.5*r*rag;pp.push(xx,outerY(xx,zz)+.038,zz);uv.push(xx*.31,zz*.31);cc.push(1,1,1,Math.min(1,(1-r)*4.2));if(i){let k=1+(j-1)*(C+1)+i;if(j===1)ix.push(0,k-1,k);else ix.push(k-C-2,k-1,k,k-C-2,k,k-C-1);}}
  const q=custom("irregular surviving ancient flagstones",pp,ix,paving,root,uv,cc);q.hasVertexAlpha=true;q.receiveShadows=false;q.metadata={noBatch:true,noShadow:true};
 }
 // Natural elevation behind animal beaches and footpaths. These softly
 // sculpted knolls and layered banks give the game world real depth without
 // changing any authoritative navigation or wildlife coordinates.
 function mound(x,z,rx,rz,h){
  const shade0=.875+.13*Math.sin(x*.95+z*.62)+.08*Math.sin(z*3.09+x*1.81),pp=[x,outerY(x,z)+h,z],ix=[],uv=[x*.31,z*.31],cc=[shade0,shade0,shade0,1],N=compact?5:8,C=compact?20:32;
  for(let j=1;j<=N;j++)for(let i=0;i<=C;i++){const a=i/C*TAU,r=j/N,rag=1+.09*Math.sin(a*3+x)+.065*Math.cos(a*7+z),xx=x+Math.cos(a)*rx*r*rag,zz=z+Math.sin(a)*rz*r*rag;
   let high=h*Math.pow(Math.max(0,1-r*r),1.65)*(1+.13*Math.sin(a*4+x)*r),yy=outerY(xx,zz)+high-.025*r*r;
   pp.push(xx,yy,zz);uv.push(xx*.31,zz*.31);let shade=.83+.13*Math.sin(xx*.95+zz*.62)+.08*Math.sin(zz*3.09+xx*1.81)+.045*(1-r);cc.push(shade,shade,shade,1);
   if(i){let k=1+(j-1)*(C+1)+i;if(j===1)ix.push(0,k-1,k);else ix.push(k-C-2,k-1,k,k-C-2,k,k-C-1);}}
  return custom("soft raised natural bank relief",pp,ix,moundMat,root,uv,cc);
 }
 function buildBankRelief(){
  for(let side of [-1,1])for(let j=0;j<(compact?5:7);j++){
   const x=1.5+j*29/(compact?4:6)+.7*Math.sin(j*3),d=side<0?7.2+.65*Math.sin(j*2.1):7.9+.82*Math.sin(j*1.7),z=Z(x,side,d),h=(side<0?.49:.78)+rng()*.30;
   if(heroClear(x,side))continue;
   mound(x,z,2.10+rng()*.60,1.7+rng()*.43,h);
   const y=outerY(x,z)+h-.05;
   if(name==="safari"){
    for(let k0=0;k0<4;k0++)grassTuft(x+(k0-1.5)*.45,y-.15*Math.abs(k0-1.5),z+.15*Math.sin(k0),.75+rng()*.42,true);
    if(j%2===1)k.rock(x-.55,y-.08,z,.55,{height:.45,width:1.13,depth:.88,moss:false,material:warm[j%3],seed:seed+j*59});
   }else if(name==="temple"){
    for(let k0=0;k0<2;k0++)k.rock(x+(k0-.5)*.74,y-.05,z,.61+rng()*.17,{height:.44,width:1.0,depth:.82,moss:true,material:sandstone[(j+k0)%5],seed:seed+j*43+k0});
    if(j%2===0)k.plant(x+.45,z-.35,.58,{y:y-.12,seed:seed+j*11,type:"fern",leaves:4});
   }else{
    const plant=(k.elephantEarPlant||k.plant);plant(x,z,.96,{y,seed:seed+j*31});
    k.plant(x+.77,z+.24,.66,{y:y-.26,seed:seed+j*41,type:"monstera",leaves:compact?4:6});
    if(j%2===1)k.flower(x-.46,y-.12,z+.23,.34,{color:"flowerRed",seed:seed+j*83});
   }
  }
 }
 // The game camera can crop/zoom but never rotate or reveal outside the
 // authoritative full 40m room. Avoid building giant off-screen scenery so
 // recovered mobile geometry goes into lush leaves visitors actually see.
 function visibleFrame(x,y,z,rx,ry,rz){
  const hx=(35/37)*(x-L.length/2)-(12/37)*z,vy=(36/185)*(x-L.length/2)+(.8)*(y-1.1)+(105/185)*z;
  const ex=(35/37)*rx+(12/37)*rz,ey=(36/185)*rx+.8*ry+(105/185)*rz;
  return Math.abs(hx)<20+ex+1.3&&Math.abs(vy)<11.25+ey+1.3;
 }
 function groundCover(){
  const batches=new Map(),dryCoverDark=name==="safari"?material("sun-burnished ochre ground grass","#846d3e",{spec:.018,backFace:false}):null,dryCoverLight=name==="safari"?material("pale dry grass shade","#ae965a",{spec:.018,backFace:false}):null,speciesSlots={temple:{1:[4,16,23],'-1':[8,27]},tent:{1:[4,11,20,23,30],'-1':[7,16,27]},safari:{1:[4,12,16,27],'-1':[8,24,30]}}[name];
  function leaflet(mt,x,y,z,a,len,width,h){
   let q=batches.get(mt);if(!q){q={pp:[],uv:[],ix:[],cc:[]};batches.set(mt,q);}
   let base=q.pp.length/3,dx=Math.cos(a),dz=Math.sin(a),sx=-dz,sz=dx;
   // Five-to-seven vertex hand-folded leaf. A raised midrib and bent tip
   // cast natural-facing normals, with real textured leaf veins.
   const pts=[[x,y,z],[x+dx*len*.32+sx*width*.49,y+h*.49,z+dz*len*.32+sz*width*.49],[x+dx*len*.48,y+h*.82,z+dz*len*.48],[x+dx*len*.32-sx*width*.49,y+h*.44,z+dz*len*.32-sz*width*.49],[x+dx*len*.74+sx*width*.34,y+h*.59,z+dz*len*.74+sz*width*.34],[x+dx*len*.74-sx*width*.34,y+h*.56,z+dz*len*.74-sz*width*.34],[x+dx*len,y+h*.36,z+dz*len]];
   for(let i=0;i<pts.length;i++){q.pp.push(...pts[i]);const tone=(.83+rng()*.14)+(i===2?.13:0);q.cc.push(tone,tone,tone,1);}
   q.uv.push(.5,0,1,.33,.5,.5,0,.33,1,.76,0,.76,.5,1);q.ix.push(base,base+2,base+1,base,base+3,base+2,base+1,base+2,base+4,base+4,base+2,base+6,base+2,base+5,base+6,base+2,base+3,base+5);
  }
  for(const side of [-1,1])for(let layer=0;layer<3;layer++){
   const N=compact?(layer===0?34:layer===1?24:20):(layer===0?48:layer===1?38:33);
   for(let i=0;i<N;i++){
    const x=-2+i*36/(N-1)+(rng()-.5)*.64,d=(layer===0?.82:layer===1?2.75:5.7)+rng()*.50,z=Z(x,side,d),y=outerY(x,z);
    if(!visibleFrame(x,y+.2,z,.8,.25,.8))continue;
    const nearest=Math.min(...speciesSlots[side].map(a=>Math.abs(a-x)));
    if(layer<=1&&nearest<.70)continue; // wildlife origin remains unobstructed
    if(name==="temple"&&(rng()>.63||heroClear(x,side)&&layer>0))continue;
    if(name==="tent"&&heroClear(x,side)&&layer===2)continue;
    if(name==="safari"&&rng()>.78)continue;
    const radius=name==="safari"?.45+(.25*rng()):.55+.38*rng(),count=compact?(name==="tent"?10:7):(name==="tent"?16:12),start=rng()*TAU;
    for(let j=0;j<count;j++){
     const a=start+j*2.39996+(rng()-.5)*.48,rr=radius*(.10+.55*rng()),xx=x+Math.cos(a)*rr,zz=z+Math.sin(a)*rr,yy=outerY(xx,zz)+.025;
     const len=(name==="safari"?.24:.29)+rng()*(name==="safari"?.38:.48),height=(name==="safari"?.16:.13)+rng()*(layer===0?.22:.32);
     const mat0=name==="safari"?(j%3===0?dryCoverLight:dryCoverDark):[leafDeep,leafMid,leafLight,leafMid][j%4];
     leaflet(mat0,xx,yy,zz,a,len,name==="safari"?len*.13:len*.36,height);
    }
    if(name==="tent"&&layer===1&&i%5===0&&nearest>1.15){for(let j=0;j<2;j++)k.flower(x+.22*j,y,z-.18*side,.23+.12*rng(),{color:i%3===0?"flowerRed":i%3===1?"pink":"flowerWhite",seed:seed+i*19+j});}
   }
  }
  for(const [m,q] of batches){const me=custom("dense textured low-growing riverbank leaves",q.pp,q.ix,m,root,q.uv,q.cc);me.isPickable=false;me.receiveShadows=true;}
 }
 function outerY(x,z){const d=Math.abs(z-centreAt(x,L))-L.halfWidth,side=Math.sign(z-centreAt(x,L));return Y(x,z)+(d>3.5?Math.min(.4,(d-3.5)*.032)*Math.sin(x*.47+side*1.43)*Math.sin(z*.65):0);}
 function outerTree(x,z,s,canopyHeight=1){
  const y=outerY(x,z),h=3.8*s*canopyHeight;if(!visibleFrame(x,y+h*.55,z,2.0*s,h*.58+1.05*s,1.9*s))return;const p=group("distant layered forest silhouette",x,y,z);
  tube("tapered distant trunk",[[0,0,0],[.12*s,h*.52,.06*s],[.34*s,h*.95,.09*s]],.15*s,woodDark,p,{radii:[.26*s,.17*s,.075*s],sides:6});
  const base=k.canopy(.21*s,h*.87,0,2.85*s,1.75*s,2.60*s,canopyDark,p,seed+x*17);base.rotation.y=rng()*TAU;k.shadeStamp(x+.75*s,z+.5*s,2.2*s,1.7*s,.27);
  for(let j=0;j<3;j++){const a=j*TAU/3+rng()*.35,px=Math.cos(a)*.89*s,pz=Math.sin(a)*.78*s;
   const q=k.canopy(px,h+(j%2)*.43*s,pz,2.05*s,1.25*s,2.0*s,j%2?canopyMid:canopyDeep,p,seed+j*27+x);q.rotation.y=a;}
  k.canopy(-.13*s,h+.78*s,.10*s,1.34*s,.77*s,1.55*s,name==="safari"?canopyGold:canopyMid,p,seed+x*9);
 }
 function outerBush(x,z,s,gold=false){
  const y=outerY(x,z);if(!visibleFrame(x,y+s*.35,z,s*.9,s*.57,s*.9))return;const p=group("low layered understory",x,y,z);k.shadeStamp(x,z,s*.74,s*.74,.18);for(let j=0;j<3;j++){
   const a=j*TAU/3,q=k.canopy(Math.cos(a)*s*.34,.35*s+(.13*s*(j%2)),Math.sin(a)*s*.34,s*(.87+rng()*.4),s*.69,s*(.83+rng()*.3),gold?canopyGold:j%2?canopyMid:canopyDeep,p,seed+x+j*7);q.rotation.y=a;
  }
 }
 function buildOutskirts(){
  const outerN=compact?(name==="tent"?12:15):20;
  // Dense background ridge in two staggered, low-poly rows. The layered
  // crowns/rock shelves visually cover the terrain beyond the hero scenery.
  for(let j=0;j<outerN;j++){
   const x=-20+j*72/(outerN-1)+(rng()-.5)*1.2,farZ=Z(x,1,12.2+rng()*2.8),yy=outerY(x,farZ),s=.79+rng()*.63;
   if(name==="temple"){
    const h=2.4+rng()*3.4,w=2.7+rng()*1.6;
    if(!visibleFrame(x,yy+h*.40,farZ,w*.65,h*.58,2.2))continue;k.rock(x,yy+h*.40,farZ,1,{height:h*.52,width:w*.54,depth:1.55+rng()*.85,moss:true,material:sandstone[j%3],seed:seed+j*131});
    if(j%3!==1)outerTree(x+.7,farZ+1.7,s*.74,1.0);
   }else if(name==="safari"){
    const h=1.5+rng()*2.5;if(!visibleFrame(x,yy+h*.38,farZ,2.6,h*.6,1.7))continue;k.rock(x,yy+h*.38,farZ,1,{height:h*.51,width:1.95+rng()*.85,depth:1.55,moss:false,material:warm[j%3],seed:seed+j*115});
    if(j%3===0)acacia(x+.6,farZ-2.0,s*.87,true);else outerBush(x+1.0,farZ-2.7,s*.93,true);
   }else{
    outerTree(x,farZ,s*1.27,1.0);if(!compact||j%3===0)outerTree(x+1.7,farZ+4.0,s*.85,1.20);
   }
   outerBush(x+(rng()-.5),farZ-3.9,s*.78,name==="safari");
  }
  // Frame the lower foreground by genuine foliage so camera crop/zoom never
  // reveals only a flat plane. Taller masses are outside the route’s ends.
  for(let j=0;j<(compact?16:31);j++){
   const x=-18+j*68/(compact?15:30)+(rng()-.5)*1.0,z=Z(x,-1,10.2+rng()*3.9),yy=outerY(x,z),s=.55+rng()*.53;if(!visibleFrame(x,yy+.5*s,z,1.4*s,.8*s,1.2*s)&&!(j%5===0&&(x<0||x>34)))continue;
   if(name==="temple"&&j%4===0){const q=ellipsoid("low ravine foreground slab",x,yy+.50,z,1.9*s,1.25*s,1.4*s,sandstone[j%3],root,6);q.rotation.y=rng()*TAU;}
   else if(name==="safari")grassTuft(x,yy,z,s*.95,true);
   else outerBush(x,z,s,name==="safari");
   if(j%5===0&&(x<0||x>34)){if(name==="safari")acacia(x,z,1.05,true);else outerTree(x,z,1.05,1.0);}
  }
  // River entry/exit bank extensions: wooded silhouette and rich low cover
  // on either side, no objects inside the water or change to route geometry.
  for(let end of [-1,1])for(let j=0;j<5;j++){
   let x=end<0?-4-j*3.1:L.length+4+j*3.1;
   for(let side of [-1,1]){
    let z=Z(x,side,2.5+rng()*2.5),y=outerY(x,z),s=.63+rng()*.38;
    if(name==="temple"){
     let q=ellipsoid("ravine river-mouth stone",x,y+.32*s,z,1.9*s,1.13*s,1.5*s,sandstone[j%3],root,6);q.rotation.y=rng()*TAU;
    }else if(name==="safari")grassTuft(x,y,z,s,true);
    else outerBush(x,z,s,false);
    if(side>0&&j%2===0)outerTree(x,z+4,s,1.0);
   }
  }
 }
 function templeColumn(p,x,z,h=3.4){
  block("squared-column-plinth",x,.12,z,.90,.24,.96,2,p);
  block("column-base-moulding",x,.33,z,.76,.18,.80,0,p);
  for(let j=0;j<6;j++){block("column-shaft-ashlar",x,.56+j*(h-.66)/6,z,.54,(h-.72)/6,.62,j%2,p);if(j%2===1)block("shaft-carved-line",x,.56+j*(h-.66)/6,z-.323,.41,.045,.035,2,p);}
  block("column-capital",x,h-.18,z,.78,.24,.78,1,p);
  for(let s of [-1,1])block("column-capital-detail",x+s*.2,h-.25,z-.41,.16,.14,.10,0,p);
 }
 function carvedFace(p,x,y,z,s=1){
  // Original stylised guardian bas-relief, sculptural depth rather than decal.
  const q=node("carved river guardian",p);q.position.set(x,y,z);q.scaling.setAll(s);
  block("relief-tablet",0,0,0,1.45,1.88,.27,0,q);
  for(let i=0;i<3;i++)block("crown-banded-headdress",0,.77+i*.12,-.18,1.44-i*.14,.10,.13,1,q);
  ellipsoid("guardian-cheek-volume",0,-.05,-.20,1.0,1.17,.32,sandstone[1],q,14);
  for(let sgn of [-1,1]){
   ellipsoid("guardian-outer-eyes",sgn*.29,.20,-.38,.33,.21,.10,sandstone[2],q,10);
   block("heavy-brow",sgn*.29,.35,-.38,.48,.11,.18,0,q);
   block("ear-ornament",sgn*.61,-.12,-.28,.17,.40,.18,1,q);
  }
  ellipsoid("bridge-of-nose",0,-.03,-.42,.24,.42,.24,sandstone[0],q,12);
  ellipsoid("split-mouth",0,-.42,-.40,.56,.12,.10,sandstone[2],q,12);
  ellipsoid("guardian-lower-lip",0,-.49,-.40,.49,.12,.13,sandstone[1],q,12);
  for(let j=0;j<3;j++)block("neck-relief-band",0,-.67-j*.09,-.23,1.01-j*.07,.055,.10,j%2,q);
 }
 function buildTemple(){
  // Tiered plinth with arcaded doorway, crumbling flanks and warm sconces.
  const tx=17.6,baseZ=Z(tx,1,7.5),p=group("Forbidden Temple - stepped sanctuary",tx,Y(tx,baseZ),baseZ);p.scaling.setAll(.88);k.shadeStamp(tx+.35,baseZ+.25,5.0,3.75,.30);
  for(let j=0;j<4;j++){
   const w=10.0-j*.68,d=6.5-j*.50,y=.27+j*.36;
   block("temple-stepped-terrace",0,y,.15,w,.38,d,j%3,p);
   const num=Math.ceil(w/.78);
   for(let i=0;i<num;i++)block("terrace-individual-edge-block",-w/2+(i+.5)*w/num,y,-d*.5+.09,w/num-.024,.30,.28,(i+j)%5,p);
  }
  const temY=1.55,doorWidth=1.80;
  // Don't put a solid front face across the doorway: stone wings and reveal.
  for(let side of [-1,1]){
   block("sanctuary-wing",side*2.25,temY+1.20,.4,2.64,2.4,3.8,2,p);
   for(let row=0;row<5;row++)for(let j=0;j<5;j++){const x=side*(.99+j*.52)+(row%2-.5)*.11;
    block("ashlar-frontage",x,temY+.27+row*.46,-1.51,.48,.42,.37,(row+j+1)%5,p);}
   templeColumn(p,side*3.05,-1.94,temY+2.8);
  }
  block("interior rear wall",0,temY+1.16,.87,2.05,2.38,.27,2,p);
  box("darkened chamber",0,temY+1.11,.69,doorWidth,2.19,.05,black,p);
  // Lintel and layered corbel arch.
  for(let j=0;j<6;j++){let width=3.15-j*.30;block("corbelled-portal-lintel",0,temY+2.35+j*.18,-1.69,width,.22,.70,j%5,p);}
  for(let s of [-1,1]){
   block("portal jamb",s*1.06,temY+1.12,-1.76,.39,2.20,.51,0,p); carvedFace(p,s*2.45,temY+1.35,-1.66,.73);
   lantern("ritual wall lantern",s*1.38,temY+.93,-2.06,p,1.18,true);
  }
  block("heavy-entablature",0,temY+3.10,.28,7.90,.33,4.26,1,p);
  // Stepped tower, recessed triangles and relief band.
  for(let j=0;j<5;j++){
   const w=6.85-j*.92,d=3.9-j*.48,y=temY+3.38+j*.36;
   block("stepped roof-tower",0,y,.37,w,.36,d,j%5,p);
   for(let x=-w/2+.28;x<w/2-.10;x+=.56)block("roof-coping-relief",x,y+.08,-d*.5+.36,.27,.16,.16,(j+1)%4,p);
  }
  carvedFace(p,0,temY+3.59,-1.70,.85);
  // Wide entrance steps, stop inland behind the dynamic wildlife beach.
  for(let j=0;j<8;j++){
   const h=.19*(8-j);block("weathered approach-step",0,h*.5,-2.00-j*.31,2.8+j*.07,h,.33,(j+3)%5,p);
   for(let q of [-1,1])block("step-cheek",q*(1.56+j*.035),h*.5+.06,-2.00-j*.31,.17,h+.14,.31,(j+1)%4,p);
  }
  // Wing retaining walls are broken offset stonework, not identical cliffs.
  for(let i=0;i<17;i++){
   const x=tx-11.8+i*1.44,z=Z(x,1,5.4+.57*Math.sin(i*.71)),yy=Y(x,z);
   if(x>14.7&&x<20.6)continue;
   const courses=1+(i%4!==0?1:0)+(i%6===2?1:0);for(let j=0;j<courses;j++){const q=block("weathered collapsed retaining-wall ashlar",x+(j%2)*.13+.06*Math.sin(j*4+i),yy+.26+j*.49,z+(j%2)*.04,1.35-.09*(j===courses-1),.455+.025*Math.sin(i+j),.78,(i+j)%5);q.rotation.y=.07*Math.sin(i*2+j);if(j===courses-1&&i%3===1)q.rotation.z=.10;}
   if(i%4===1)block("partially surviving wall cope",x,yy+.49*courses+.08,z,1.37,.18,.94,0);
   if(i%4===2)k.vine([[x,yy+.49*courses,z-.42],[x-.18,yy+.65,z-.50],[x+.10,yy+.12,z-.59]],{seed:i+seed,leafSize:.34});
   if(i%3===0)k.plant(x+.31,z-.51,.61,{y:Y(x+.31,z-.51),type:"fern",leaves:4,seed:i+seed*3});
  }
  // Left bank terrace and active spouts. Water only cascades to edge.
  const cx=6.3,cz=Z(cx,1,1.45),gy=Y(cx,cz),ledge=group("temple waterfall rockwork",cx,gy,cz);
  for(let i=0;i<5;i++)block("cascade ledge stone",(-2+i)*.62,.58+(i%2)*.23,.58,.63,1.28+(i%2)*.44,1.04,(i+1)%5,ledge);
  for(let i=0;i<4;i++){block("old carved water-spout",(-1.5+i)*.66,1.22,.01,.47,.44,.45,i%5,ledge);const x=(-1.5+i)*.66;block("spout carved dark opening",x,1.25,-.235,.25,.12,.04,2,ledge);block("ritual spout lip",x,1.14,-.25,.36,.09,.18,1,ledge);}
  for(let i=0;i<3;i++){const xx=cx+(i-1)*1.1,zz=cz+.82; k.rock(xx,gy+.26,zz,.72,{height:.5,width:.91,depth:.67,moss:true,seed:seed+i*71});}
  cascade(cx,cz,gy+1.48,2.55,1);
  accent([cx,gy+1.86,cz-.84],"#ff7134",1.35,9.5);
  coloredReflection(cx,centreAt(cx,L)+L.halfWidth-1.57,2.55,"#ff753a");
  accent([tx,Y(tx,baseZ)+temY+1.66,baseZ-3.6],"#ffc16c",.84,8.2);
  // Lit ritual urns with dimensional coals and carved stone shoulders.
  for(let j=0;j<2;j++){
   const x=25.2+j*1.55,z=Z(x,1,3.7),y=Y(x,z),q=group("smouldering ceremonial brazier",x,y,z);
   block("brazier squat base",0,.26,0,.57,.52,.58,2,q);
   cylinder("bronze flared fire bowl",0,.68,0,.30,.42,.83,copper,q,14);
   cylinder("charcoal inner bowl",0,.83,0,.055,.77,.77,black,q,14);
   const fire=node("small temple braziers",q);k.markDynamic(fire);const fs=[];
   for(let i=0;i<6;i++){const a=i*TAU/6,f=ellipsoid("orange ember tongues",Math.cos(a)*.19,.98,Math.sin(a)*.19,.15,.44,.13,i%3?flameAmber:flameCore,fire,9);fs.push([f,f.scaling.y]);}
   Anim(t=>fs.forEach(([f,sy],i)=>f.scaling.y=sy*(.77+.22*Math.sin(t*.014+i)+.11*Math.cos(t*.029+i*2))));
  }
  // Broken near-bank wall fragments and fallen engraved pillars; keep low.
  for(let i=0;i<5;i++){const x=3+i*6.6,z=Z(x,-1,4.15),yy=Y(x,z);k.shadeStamp(x,z,1.32,.78,.22);let q=block("fallen temple stone",x,yy+.23,z,.95,.44,.64,i);q.rotation.y=.31*i;q.rotation.z=(i%2?1:-1)*.16;for(let j=0;j<3;j++){let xx=x+(j-1)*.69,zz=z-.30+.11*Math.sin(j*3+i),q=block("scattered eroded ruin block",xx,Y(xx,zz)+.15,zz,.61,.27,.5,(i+j)%5);q.rotation.y=.3*Math.sin(i*4+j);q.rotation.z=.09*Math.sin(j+i);}if(i%2===0){k.plant(x+.3,z-.4,.55,{y:Y(x+.3,z-.4),type:"fern",leaves:5});k.vine([[x,yy+.48,z],[x+.37,yy+.3,z-.34],[x+.65,yy+.03,z-.50]],{seed:seed+i,leafSize:.29});}}
  // Temple flagstone clearing in front of portal.
  const pathZ=Z(tx,-1,4.4);
  for(let i=0;i<12;i++){const x=tx-5.6+i*.98,z=pathZ+.30*Math.sin(i*.8),y=Y(x,z);const tile=block("broken riverside paving slab",x,y+.06,z,.89,.095,.75,i%5);tile.rotation.y=.10*Math.sin(i);}
  // Root-and-vine overgrowth around the structure.
  for(let i=0;i<7;i++){const x=tx-4+i*1.35,z=baseZ-2.13; k.vine([[x,Y(x,z)+3.8,z],[x+.35,Y(x,z)+2.55,z-.14],[x-.15,Y(x,z)+1.80,z-.21]],{seed:seed+i*11});}
 }
 function tent(p,x,z,w=3.8,length=3.2,h=2.65,angle=0,start=0){
  const q=node("expedition canvas tent",p);q.position.set(x,start,z);q.rotation.y=angle;
  // 3D raised canvas ridge, sagging sides, double layer with seams and rolls.
  const pp=[],ii=[],uv=[],N=12,M=6;
  for(let side of [-1,1]){
   const base=pp.length/3;
   for(let j=0;j<=N;j++)for(let i=0;i<=M;i++){
    const u=i/M,v=j/N,zz=(v-.5)*length,xx=side*u*(w/2),yy=h-(h-.10)*u+.13*Math.sin(PI*u)-.11*Math.sin(PI*v)*Math.sin(PI*u);
    pp.push(xx,yy,zz);uv.push(u,v);
    if(i&&j){const a=base+(j-1)*(M+1)+i-1,b=a+(M+1);ii.push(a,b,a+1,a+1,b,b+1);}
   }
  }
  custom("stitched weathered canvas roof",pp,ii,canvas,q,uv);
  // Closed rear fabric panel with slight shading and open split front.
  custom("canvas-back-gable",[-w/2,.10,length/2,0,h,length/2,w/2,.10,length/2], [0,1,2],canvasShade,q,[0,0,.5,1,1,0]);
  for(const side of [-1,1]){
   const a=side*w/2, mid=side*w*.22, zFront=-length/2-.02;
   custom("open tent flap",[a,.10,zFront,0,h,zFront,mid,.32,zFront-.24,a*.72,.04,zFront-.14],[0,1,2,0,2,3],canvasShade,q,[0,0,.5,1,.65,.15,1,0]);
   tube("folded hem of flap",[[0,h,zFront],[side*.65,h*.63,zFront-.04],[mid,.34,zFront-.23]],.037,canvasLight,q,{sides:6});
   tube("tie-back cord",[[mid,.33,zFront-.23],[side*1.18,.64,zFront+.02],[side*1.38,.49,zFront+.03]],.026,rope,q,{sides:6});
  }
  // Roof seam lines and corner rope.
  for(let j=0;j<=5;j++){let zz=-length/2+j*length/5;for(let side of [-1,1])tube("canvas sewn seam",[[0,h+.012,zz],[side*w*.25,h*.58+.09,zz],[side*w*.5,.12,zz]],.016,canvasLight,q,{sides:5});}
  for(let z of [-length/2,length/2])cylinder("campaign pole",0,h/2,z,h,.085,.075,timber,q,9);
  tube("ridge pole",[[0,h-.035,-length/2-.18],[0,h-.035,length/2+.18]],.06,fadedTimber,q,{sides:7});
  for(let side of [-1,1])for(let zz of [-length/2,length/2]){
   tube("guy-rope",[[side*w*.41,.38,zz],[side*w*.65,.035,zz+Math.sign(zz)*.55]],.020,rope,q,{sides:5});
   const peg=cylinder("guy-rope-peg",side*w*.65,.10,zz+Math.sign(zz)*.54,.22,.075,.054,timber,q,6);peg.rotation.z=side*.23;
  }
  box("folding camp floor",0,.07,0,w*.86,.12,length*.93,woodDark,q);
  for(let j=0;j<10;j++)box("camp floor plank",0,.143,-length*.44+j*length*.088,w*.84,.03,.13,fadedTimber,q);
  box("travel blanket",-w*.21,.22,.48,.69,.18,1.35,navy,q);
  box("folding camp bunk",-w*.21,.16,.48,.78,.14,1.49,timber,q);
  ellipsoid("folded pillow",-w*.21,.35,.99,.59,.18,.48,canvasLight,q,12);
  crate(w*.25,.16,.68,.54,.49,.54,q,.06);
  lantern("tent entrance lamp",w*.24,1.10,-length*.48,q,.78);
  // A rolled canvas valance and sturdy hem create actual thick fabric edges.
  for(let side of [-1,1]){tube("rolled canvas flap hem",[[side*w*.30,.22,-length/2-.09],[side*w*.44,.20,-length/2-.04],[side*w*.49,.19,-length/2]],.062,canvasLight,q,{sides:8});}
  box("folded tan bedroll straps",-w*.21,.38,.30,.68,.07,.45,timber,q);
  tube("rolled expedition blanket",[[w*.21,.28,.23],[w*.21,.28,.84]],.17,navy,q,{sides:13});
  for(let j=0;j<2;j++)tube("bedroll tie strap",[[w*.21-.13,.28,.40+j*.27],[w*.21,.45,.40+j*.27],[w*.21+.13,.28,.40+j*.27]],.024,rope,q,{sides:6});
  return q;
 }
 function buildCamp(){
  // Expedition encampment on positive-z bank, visible below the canopies.
  const x=10.8,z=Z(x,1,5.05),yy=Y(x,z),p=group("Explorer expedition camp",x,yy,z);
  groundPatch("camp weathered clearing",x,z,8.1,4.3,ochre);k.shadeStamp(x-.9,z+.1,4.1,2.25,.25);
  tent(p,-1.65,0,4.0,3.4,2.75,.10,.05);
  tent(p,2.6,1.45,2.5,2.7,1.90,-.17,.15);
  // Folding field table with map, camp stool and trunks.
  const table=node("cartographer field table",p);table.position.set(.8,.05,-1.65);
  box("table-top",0,.86,0,1.24,.075,.78,fadedTimber,table);
  for(let sx of [-1,1])for(let sz of [-1,1])tube("folding-table-leg",[[sx*.48,.02,sz*.26],[sx*.52,.43,-sz*.23],[sx*.48,.85,sz*.24]],.046,woodDark,table,{sides:7});
  box("unrolled expedition chart",-.18,.907,.02,.67,.018,.48,paper,table);
  for(let j=0;j<3;j++)tube("map contour ink",[[-.48,.92,-.14+j*.10],[-.15,.92,-.18+j*.10],[.12,.92,.09+j*.08]],.012,woodDark,table,{sides:4});
  tube("rolled chart",[[.27,.95,-.21],[.27,.95,.28]],.073,paper,table,{sides:10});
  lantern("map-table oil lamp",.43,.89,-.13,table,.57);
  for(let i=0;i<2;i++){const q=node("campaign stool",table);q.position.set(i?-.65:.62,0,-.66);box("canvas seat",0,.45,0,.42,.06,.36,canvas,q);
   for(let s of [-1,1])tube("crossed stool leg",[[s*.17,.01,-.14],[-s*.15,.44,.14]],.043,timber,q,{sides:6});}
  for(let i=0;i<3;i++)crate(2.95+i*.58,0,-.80,.50,.46,.51,p,i*.13);
  trunk(-3.2,0,-1.18,.92,p,.20);
  trunk(-2.9,0,-1.73,.73,p,-.12);
  // Small field fire in surrounded stone ring, with warm glowing flames.
  const fire=node("campfire ash ring",p);fire.position.set(-.80,.06,-2.06);
  for(let i=0;i<10;i++)ellipsoid("fire-ring ash stone",Math.cos(i*TAU/10)*.44,.09,Math.sin(i*TAU/10)*.44,.25,.18,.22,stoneTex,fire,8);
  for(let i=0;i<4;i++){let a=i*PI/4;tube("burnt branches",[[-Math.cos(a)*.38,.08,-Math.sin(a)*.38],[Math.cos(a)*.38,.15,Math.sin(a)*.38]],.063,woodDark,fire,{sides:6});}
  fire.metadata={noBatch:true};
  const flames=[];
  for(let i=0;i<5;i++){let a=i*TAU/5;let m=ellipsoid("campfire orange flame",.14*Math.cos(a),.21,.14*Math.sin(a),.15,.40+.12*rng(),.15,i%2?flameAmber:flameCore,fire,8);flames.push([m,m.scaling.y]);}
  if(Anim)Anim(t=>{flames.forEach(([m,y],i)=>{m.scaling.y=y*(.78+.23*Math.sin(t*.012+i*3)+.13*Math.sin(t*.027+i));});});
  // Field camp equipment around the fire: wrought tripod kettle, enamel
  // mugs and compass/binoculars. The little scene reads as an active camp.
  const cook=node("expedition kettle and tripod",fire);
  for(let j=0;j<3;j++){let a=j*TAU/3;tube("folding steel cook tripod",[[Math.cos(a)*.53,.01,Math.sin(a)*.53],[.045,1.08,0]],.033,iron,cook,{sides:6});}
  tube("kettle hanging wire",[[.045,1.08,0],[.055,.66,0]],.018,iron,cook,{sides:6});
  ellipsoid("dark cast-iron camp kettle",.055,.54,0,.34,.33,.34,iron,cook,13);tube("kettle curved handle",[[-.11,.57,0],[-.08,.76,0],[.055,.83,0],[.19,.70,0],[.21,.57,0]],.022,copper,cook,{sides:7});
  tube("kettle side spout",[[.16,.52,0],[.32,.56,0],[.35,.64,0]],.036,iron,cook,{sides:7});
  for(let i=0;i<2;i++){const mug=node("enamel camp cup",table);mug.position.set(.18+i*.19,.94,.21);cylinder("enamel field mug",0,.09,0,.15,.15,.15,canvasLight,mug,10);cylinder("dark mug rim",0,.168,0,.019,.154,.154,navy,mug,10);tube("small mug handle",[[.072,.07,0],[.14,.075,0],[.14,.13,0],[.072,.14,0]],.015,navy,mug,{sides:6});}
  const bino=node("pair of brass field binoculars",table);bino.position.set(.26,.951,-.24);bino.rotation.y=.45;for(let s of [-1,1])tube("brass binocular optic barrel",[[-.09,.03,s*.05],[.08,.03,s*.05]],.037,brass,bino,{sides:8});box("binocular cross-brace",-.01,.03,0,.06,.045,.09,iron,bino);
  accent([x-.80,yy+1.06,z-2.06],"#ffd184",1.72,9.5);
  fieldLamp(x-4.8,Z(x-4.8,1,3.65));fieldLamp(x+3.7,Z(x+3.7,1,3.52));
  // Waterfall behind clearing, blue-white moving water against mossy rocks.
  for(let tier=0;tier<3;tier++)for(let i=0;i<5;i++){const sx=26.4+(i-2)*(.79-tier*.08)+.12*Math.sin(tier+i),sz=Z(sx,1,2.15+.35*tier+.08*Math.sin(i*3)),y=Y(sx,sz);
   k.rock(sx,y+.40+tier*.61,sz,1.10-tier*.12,{height:.71,width:.95,depth:.95,moss:true,seed:seed+23+i+tier*37});}
  for(let j=0;j<3;j++){let sx=26.4+(j-1)*.72,sz=Z(sx,1,2.8),y=Y(sx,sz);k.plant(sx,sz,.72,{y:y+1.65,seed:seed+j*33,type:"monstera",leaves:4});}
  const fallx=26.4,fallz=Z(fallx,1,1.33);cascade(fallx,fallz,Y(fallx,fallz)+2.15,2.1,1);accent([fallx,Y(fallx,fallz)+1.85,fallz-.9],"#76cbee",.62,7.5);
  // Small abandoned tributary lookout and field equipment.
  const nx=25.6,nz=Z(nx,-1,4.55),n=group("supply lookout",nx,Y(nx,nz),nz);
  box("timber lookout platform",0,.17,0,2.1,.22,1.33,timber,n);
  for(let side of [-1,1])for(let sz of [-1,1])cylinder("lookout posts",side*.90,.47,sz*.56,.94,.15,.15,woodDark,n,7);
  box("lookout rail",0,.86,-.56,1.95,.10,.105,fadedTimber,n);
  for(let x of [-.89,0,.89])cylinder("rail posts",x,.62,-.56,.55,.10,.10,timber,n,7);
  crate(-.50,.29,.14,.60,.50,.48,n,.15);trunk(.40,.29,.14,.72,n,-.10);lantern("lookout light",.65,.28,-.28,n,.64);
 }
 function grassTuft(x,y,z,s,gold=true){
  const pp=[],ix=[],uv=[],n=compact?5:9;
  for(let i=0;i<n;i++){
   let a=rng()*TAU,len=s*(.5+rng()*.63),w=s*.072,base=pp.length/3;const px=x+(rng()-.5)*s*.24,pz=z+(rng()-.5)*s*.24;
   const dx=Math.cos(a),dz=Math.sin(a),sideX=-dz*w,sideZ=dx*w;
   pp.push(px-sideX,y,pz-sideZ,px+sideX,y,pz+sideZ,px+dx*len*.25+sideX*.42,y+len*.64,pz+dz*len*.25+sideZ*.42,px+dx*len*.25-sideX*.42,y+len*.64,pz+dz*len*.25-sideZ*.42,px+dx*len*.59,y+len*.94,pz+dz*len*.59);
   uv.push(0,0,1,0,1,.65,0,.65,.5,1);ix.push(base,base+1,base+2,base,base+2,base+3,base+3,base+2,base+4);
  }
  custom("sculpted tapered savanna grass blades",pp,ix,gold?(rng()>.45?goldGrass:paleGrass):deepGrass);
 }
 function acacia(x,z,s,far=true){
  const yy=Y(x,z),p=group("savanna umbrella thorn acacia",x,yy,z);p.scaling.setAll(s);
  const h=far?3.40:2.05;
  const lean=(rng()-.5)*.50;
  tube("acacia trunk with tapered forks",[[0,0,0],[lean*.45,h*.43,0],[lean,h*.76,.12],[lean+.2,h,.10]],.17,woodDark,p,{radii:[.25,.19,.13,.07],sides:10});
  k.shadeStamp(x+.65*s,z+.39*s,2.45*s,1.72*s,.29);
  for(let i=0;i<5;i++){
   const a=i*TAU/5+rng()*.33,r=1.16+rng()*.39,xx=Math.cos(a)*r,zz=Math.sin(a)*r;
   tube("twisted outward umbrella branch",[[lean,h*.57,0],[xx*.39,h*.76,zz*.47],[xx,h+(.10*(i%3)),zz]],.086,timber,p,{radii:[.15,.10,.037],sides:7});
   k.canopy(xx,h+.12,zz,1.92,.67,1.60,i%2?canopyMid:canopyGold,p,seed+i*9+x);
  }
  k.canopy(lean+.13,h+.29,.13,3.12,.86,2.72,canopyDeep,p,seed+x*3);
  k.canopy(lean+.23,h+.54,.06,2.5,.67,2.20,canopyGold,p,seed+x*11);
 }
 function buildSavanna(){
  // Golden open river and farther sandstone ridgeline, bright expedition
  // party traces tell the environment's story without crowding animal zones.
  for(let i=0;i<(compact?17:25);i++){
   let x=-3+i*38/(compact?16:24),z=Z(x,1,6.1+rng()*2.6),yy=Y(x,z);
   const h=1.5+rng()*2.15;
   k.rock(x,yy+h*.33,z,1,{height:h*.50,width:1.1+rng()*.70,depth:.95+rng()*.6,moss:false,material:warm[i%3],seed:seed+i*147});
   // Earthy sandstone band crosses the sculpted rock, and smaller weathered
   // shelves overlap its base to make a natural eroded silhouette.
   if(i%3===1)k.rock(x-.18,yy+h*.32,z-.12,1,{height:.14,width:1.24,depth:.84,moss:false,material:warm[(i+1)%3],seed:seed+i*67});
   if(i%4===0)k.rock(x+.55,yy+.28,z-.65,.65,{height:.48,width:1.1,depth:.83,moss:false,material:warm[(i+1)%3],seed:seed+i*17});
  }
  for(let side of [-1,1])for(let j=0;j<(compact?55:95);j++){
   const x=-2+rng()*36,z=Z(x,side,.52+rng()*3.7),yy=Y(x,z);
   // Sparse grasses never conceal shore animals; some tall behind them.
   const size=.22+rng()*.44+(Math.abs(z-centreAt(x,L))-L.halfWidth>3?.15:0);
   grassTuft(x,yy,z,size,true);
  }
  for(let j=0;j<(compact?22:37);j++){const x=-2+j*36/(compact?21:36),side=j%2?1:-1,z=Z(x,side,3.0+.44*Math.sin(j*4)),y=Y(x,z),size=.50+rng()*.44;grassTuft(x,y,z,size,true);if(j%4===1)outerBush(x+.35,z+side*.27,size*.57,true);if(j%5===0)k.rock(x-.26,y+.10,z,.41+rng()*.33,{height:.57,width:1.08,depth:.82,moss:false,material:warm[j%3],seed:seed+j*81});}
  // Fallen expedition equipment, trunk stacks, torn canvas and an old
  // wheelbarrow cart on the far bank (asymmetrical original reconstruction).
  const x=18.4,z=Z(x,1,7.2),p=group("Lost Safari Party abandoned trail",x,Y(x,z),z);k.shadeStamp(x+.2,z+.8,3.65,2.6,.25);
  // Large sandstone arch framing a dark, overgrown recess.
  for(let j=0;j<11;j++){
   const a=j*PI/10,xx=2.10*Math.cos(a),yy=.66+2.04*Math.sin(a),q=k.rock(xx,yy,1.18,1,{height:.51+(j%2)*.07,width:.51+(j%3)*.025,depth:.67,moss:false,material:warm[j%3],parent:p,seed:seed+j*31});q.rotation.z=.14*Math.sin(j*2);
  }
  // Rounded dark rock recess follows arch contour; no black rectangular box.
  {const pp=[0,.35,1.91],uv=[.5,.03],ix=[];for(let j=0;j<=22;j++){const a=j/22*PI;pp.push(Math.cos(a)*1.81,.35+2.02*Math.sin(a),1.91);uv.push(.5+.5*Math.cos(a),Math.sin(a));if(j)ix.push(0,j,j+1);}custom("deep natural arched rock recess",pp,ix,black,p,uv);}
  for(let side of [-1,1]){k.rock(side*2.08,.64,1.5,1,{height:.83,width:.89,depth:.92,moss:false,material:warm[1],parent:p,seed:seed+side*91});k.rock(side*2.49,.28,.79,.66,{height:.42,width:.98,depth:1.0,moss:false,material:warm[2],parent:p,seed:seed+side*31});}
  // A timber-and-canvas shelter from the lost exploration party.
  const q=node("abandoned shelter",p);q.position.set(-2.05,0,-.65);q.rotation.y=.14;
  for(let i=0;i<3;i++)cylinder("shelter post",i*.74-1,.82,i%2*.03,1.64,.10,.09,sandstone[1],q,7);
  custom("slanted torn canvas roof",[-1.1,1.75,0,1.15,1.58,0,1.05,1.42,-1.23,.27,1.50,-1.10,.05,1.45,-1.27,-1.1,1.57,-1.3],[0,1,2,0,2,3,0,3,4,0,4,5],canvasShade,q,[0,0,1,0,1,1,.58,.92,.48,1,0,1]);
  for(let i=0;i<3;i++){let w=.39+i*.07;crate(-.67+i*.69,0,-.50,w,.40+i*.04,.42,q,i*.13);}
  trunk(-.18,0,-1.13,.74,q,.20);
  // Original two-wheel handcart, overturned axle, loose rope and packs.
  const cart=node("overturned luggage cart",p);cart.position.set(1.45,.07,-.8);cart.rotation.y=-.48;cart.rotation.z=-.17;
  box("cart-deck",0,.35,0,1.10,.17,1.42,fadedTimber,cart);
  for(let side of [-1,1]){
   for(let j=0;j<3;j++)box("cart-panel",side*.46,.52,(j-1)*.43,.12,.31,.40,timber,cart);
   tube("cart-pull-shaft",[[side*.37,.34,-.55],[side*.40,.30,-1.38],[side*.43,.25,-1.58]],.049,woodDark,cart,{sides:6});
   const wheel=node("cart-wheel",cart);wheel.position.set(side*.66,.35,.17);wheel.rotation.z=PI/2;
   const rim=B.MeshBuilder.CreateTorus("weathered iron-rim",{diameter:.66,thickness:.055,tessellation:compact?14:22},scene);rim.material=iron;rim.parent=wheel;rim.isPickable=false;
   cylinder("wooden wheel-hub",0,0,0,.13,.15,.15,woodDark,wheel,8);
   for(let j=0;j<8;j++){let a=j*TAU/8;tube("spoke",[[0,0,0],[.30*Math.cos(a),0,.30*Math.sin(a)]],.020,fadedTimber,wheel,{sides:5});}
  }
  crate(2.74,0,-1.20,.48,.45,.46,p,-.28);trunk(3.17,0,-.30,.67,p,.15);
  fieldLamp(x-3.5,Z(x-3.5,1,3.66));
  // Foreground expedition rope rail, ground basket and grass clusters.
  for(let i=0;i<5;i++){const px=7.6+i*1.26,pz=Z(px,-1,4.05),yy=Y(px,pz);cylinder("weathered safari trail marker",px,yy+.32,pz,.64,.11,.10,woodDark,root,7);if(i<4){const nx=px+1.26,nz=Z(nx,-1,4.05);tube("sagging trail rope",[[px,yy+.55,pz],[(px+nx)/2,yy+.39,(pz+nz)/2],[nx,Y(nx,nz)+.55,nz]],.025,rope,root,{sides:6});}}
 }
}
