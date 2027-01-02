import {CHANNEL_HALF,PICKUPS,SPAWNS,pathFrame,rockPattern} from "./route.js?v=17";
import {createJungleArtKit,seededRandom} from "../jungle-cruise/scenery-v2-helpers.js";
import {createPropA} from "../jungle-cruise/wildlife-v2-a.js";
import {buildSafariBoat} from "../jungle-cruise/boat-v2.js";
import {dressSafariLandmarks} from "./props.js?v=6";

export function bankHeight(lat){
 const d=Math.abs(lat)-CHANNEL_HALF;
 if(d<=0)return -.02;
 const shore=Math.min(1,d/1.15);
 return .05+shore*.2+Math.min(.7,Math.max(0,d-1.15)*.028);
}

export function createSafariWorld(canvas,{quality=1,look=null,studio=null,makeAvatar=null}={}){
 const B=globalThis.BABYLON;if(!B)throw Error("Photo safari requires Babylon.js");
 const coarse=typeof matchMedia==="function"&&matchMedia("(pointer:coarse)").matches;
 if(coarse)quality=Math.min(quality,.65);
 const engine=new B.Engine(canvas,true,{preserveDrawingBuffer:true,antialias:!coarse,adaptToDeviceRatio:false,stencil:true});
 const scene=new B.Scene(engine);
 scene.clearColor=new B.Color4(.18,.32,.22,1);
 scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogDensity=coarse?.0074:.0066;scene.fogColor=new B.Color3(.28,.42,.30);
 scene.ambientColor=new B.Color3(.28,.32,.22);
 scene.imageProcessingConfiguration.toneMappingEnabled=true;
 scene.imageProcessingConfiguration.toneMappingType=B.ImageProcessingConfiguration.TONEMAPPING_ACES;
 scene.imageProcessingConfiguration.exposure=1.08;scene.imageProcessingConfiguration.contrast=1.1;

 const camera=new B.FreeCamera("safari-cam",new B.Vector3(0,8,-14),scene);
 camera.minZ=.15;camera.maxZ=460;
 camera.fov=.84;
 const portraitView=()=>{
  const w=canvas.clientWidth||engine.getRenderWidth()||1;
  const h=canvas.clientHeight||engine.getRenderHeight()||1;
  return h>w;
 };
 const sun=new B.DirectionalLight("jungle-sun",new B.Vector3(-.32,-1,.26),scene);
 sun.position.set(36,74,-18);sun.intensity=1.15;sun.diffuse=new B.Color3(1,.94,.8);
 const hemi=new B.HemisphericLight("jungle-fill",new B.Vector3(0,1,0),scene);
 hemi.intensity=.72;hemi.diffuse=new B.Color3(.82,.92,.96);hemi.groundColor=new B.Color3(.24,.34,.18);
 const shadows=quality>=.9?new B.ShadowGenerator(1024,sun):null;
 if(shadows){shadows.usePercentageCloserFiltering=true;shadows.bias=.002;}

 const kit=createJungleArtKit(scene,{quality,name:"photo-safari-art",seed:19,artDirectionExperiment:true});
 const rng=seededRandom(41);

 function placeAt(u,lat,y=null){const f=pathFrame(u);return {x:f.x+f.nx*lat,z:f.z+f.nz*lat,y:y==null?bankHeight(lat):y,yaw:f.yaw,f};}

 const S=B.Effect.ShadersStore;
 if(!S.vkJungleV2WaterVertexShader){
  S.vkJungleV2WaterVertexShader="precision highp float; attribute vec3 position; attribute vec2 uv; uniform mat4 worldViewProjection; uniform mat4 world; varying vec3 wp; varying vec2 uvWater; void main(){wp=(world*vec4(position,1.)).xyz;uvWater=uv;gl_Position=worldViewProjection*vec4(position,1.);}";
  S.vkJungleV2WaterFragmentShader="precision highp float; varying vec3 wp; varying vec2 uvWater; uniform float time; uniform vec3 deepColor; uniform vec3 shallowColor; uniform vec3 glintColor; float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1.,0.)),f.x),mix(H(i+vec2(0.,1.)),H(i+vec2(1.,1.)),f.x),f.y);} void main(){vec2 p=wp.xz; float edge=min(uvWater.y,1.-uvWater.y);float s=1.-smoothstep(.01,.32,edge); float n=N(p*.25+vec2(time*.025,-time*.014));float warp=N(p*.63+vec2(-time*.08,time*.035)); float w1=N(vec2(p.x*2.5+warp*2.-time*.38,p.y*5.7+warp*1.4+time*.13)); float w2=N(vec2(p.x*.77+warp*1.4+time*.18,p.y*4.6-warp*2.2-time*.18));float bright=pow(smoothstep(.52,.94,w1),4.)*.13+pow(smoothstep(.60,.94,w2),3.)*.14; float streak=pow(max(0.,sin(p.x*2.4+sin(p.y*1.6+time*.31)*1.8+warp*2.4)*sin(p.y*3.5+p.x*.64-time*.47)),8.)*.123; float sparkle=pow(smoothstep(.70,.99,N(vec2(p.x*7.+time*.67,p.y*11.-time*.19))),6.)*.102; float shore=(1.-smoothstep(.002,.028,edge))*(.025+.045*N(vec2(p.x*4.+time*.36,p.y*3.))); vec3 c=mix(deepColor,shallowColor,s*.48+n*.17);float sh=N(p*.19+vec2(.8,0.))*.15; float shade=(.5+.5*sin(warp*1.4+p.x*.8))*s; c*=.85+sh-.12*shade; vec3 forest=vec3(.075,.22,.105); c=mix(c,forest,shade*.17); float sunpatch=smoothstep(.37,.76,N(p*.21+vec2(2.4,1.7))); c+=glintColor*((bright+streak+sparkle)*(.62+.58*sunpatch)+shore);gl_FragColor=vec4(c,1.);}";
 }
 const waterMat=new B.ShaderMaterial("safari-live-water",scene,{vertex:"vkJungleV2Water",fragment:"vkJungleV2Water"},{attributes:["position","uv"],uniforms:["world","worldViewProjection","time","deepColor","shallowColor","glintColor"]});
 waterMat.backFaceCulling=false;waterMat.setFloat("time",0);
 waterMat.setColor3("deepColor",B.Color3.FromHexString("#095c6d"));
 waterMat.setColor3("shallowColor",B.Color3.FromHexString("#329c99"));
 waterMat.setColor3("glintColor",B.Color3.FromHexString("#b8e9c9"));

 function groundTex(path,scale=1){
  const tex=new B.Texture(new URL(path,import.meta.url).href,scene,false,true,B.Texture.TRILINEAR_SAMPLINGMODE);
  tex.wrapU=tex.wrapV=B.Texture.WRAP_ADDRESSMODE;tex.uScale=tex.vScale=scale;tex.anisotropicFilteringLevel=coarse?2:4;return tex;
 }
 const bankTex=groundTex("../jungle-cruise/materials/v2-bank.webp",1);
 const forestTex=groundTex("../jungle-cruise/materials/v2-b/forest-bed.webp",1);
 const templeTex=groundTex("../jungle-cruise/materials/v2-b/temple-ground.webp",1);
 const savannaTex=groundTex("../jungle-cruise/materials/v2-b/savanna-bed.webp",1);
 const soilTex=groundTex("../jungle-cruise/materials/soil.webp",1);
 const underTex=groundTex("../jungle-cruise/materials/v2-exp-understory.webp",1);
 const bankMat=kit.material("safari-bank","#ffffff",.03,.02,{twoSided:true});
 bankMat.diffuseTexture=bankTex;bankMat.specularColor.set(.02,.02,.02);bankMat.emissiveColor.set(.055,.070,.044);bankMat.diffuseColor.set(.98,.98,.95);
 const templeBankMat=kit.material("safari-temple-bank","#ffffff",.03,.02,{twoSided:true});
 templeBankMat.diffuseTexture=templeTex;templeBankMat.specularColor.set(.03,.03,.03);templeBankMat.emissiveColor.set(.03,.028,.026);
 const savannaBankMat=kit.material("safari-savanna-bank","#ffffff",.03,.02,{twoSided:true});
 savannaBankMat.diffuseTexture=savannaTex;savannaBankMat.specularColor.set(.02,.02,.02);savannaBankMat.emissiveColor.set(.045,.036,.02);
 const shoreMat=kit.material("safari-shore","#e4d0a8",.03,.02,{twoSided:true});
 shoreMat.diffuseTexture=bankTex;shoreMat.specularColor.set(.02,.02,.02);shoreMat.emissiveColor.set(.04,.032,.02);
 const templeShoreMat=kit.material("safari-temple-shore","#cfc4b0",.03,.02,{twoSided:true});
 templeShoreMat.diffuseTexture=templeTex;templeShoreMat.specularColor.set(.03,.03,.03);templeShoreMat.emissiveColor.set(.03,.028,.026);
 const savannaShoreMat=kit.material("safari-savanna-shore","#e8d3a0",.03,.02,{twoSided:true});
 savannaShoreMat.diffuseTexture=savannaTex;savannaShoreMat.specularColor.set(.02,.02,.02);savannaShoreMat.emissiveColor.set(.045,.036,.02);
 const soilMat=kit.material("safari-soil","#ffffff",.02,.02,{twoSided:true});
 soilMat.diffuseTexture=soilTex;soilMat.specularColor.set(.02,.02,.02);
 const underMat=kit.material("safari-understory","#c4ce9f",.02,.03,{twoSided:true,alpha:1});
 underMat.diffuseTexture=underTex;underMat.transparencyMode=B.Material.MATERIAL_ALPHABLEND;underMat.disableDepthWrite=true;
 const savannaCoverMat=kit.material("safari-savanna-cover","#e2c57a",.02,.03,{twoSided:true,alpha:1});
 savannaCoverMat.diffuseTexture=savannaTex;savannaCoverMat.transparencyMode=B.Material.MATERIAL_ALPHABLEND;savannaCoverMat.disableDepthWrite=true;
 const floorMat=kit.material("safari-floor","#7eaa62",.03,.02,{twoSided:true});
 floorMat.diffuseTexture=forestTex;floorMat.specularColor.set(.02,.02,.02);floorMat.emissiveColor.set(.04,.07,.03);
 const biomeAt=u=>u>.78?"savanna":u>.16&&u<.34?"temple":"jungle";

 function meshFrom(name,pos,idx,uv,colors,material){
  const mesh=new B.Mesh(name,scene),data=new B.VertexData(),normals=[];
  B.VertexData.ComputeNormals(pos,idx,normals);data.positions=pos;data.indices=idx;data.normals=normals;data.uvs=uv;
  if(colors){data.colors=colors;mesh.useVertexColors=true;}
  data.applyToMesh(mesh);mesh.material=material;mesh.isPickable=false;mesh.receiveShadows=true;return mesh;
 }

 // Closed forest floor under the whole cruise so a bank edge can never open onto sky.
 const floor=B.MeshBuilder.CreateGround("safari-forest-floor",{width:260,height:520},scene);
 floor.position.set(0,-.22,165);floor.scaling.x=1.8;floor.scaling.z=1.45;floor.material=floorMat;floor.isPickable=false;floor.receiveShadows=true;
 {
  const pos=floor.getVerticesData(B.VertexBuffer.PositionKind),uv=[];
  for(let i=0;i<pos.length;i+=3)uv.push(pos[i]*floor.scaling.x*.31,pos[i+2]*floor.scaling.z*.31);
  floor.setVerticesData(B.VertexBuffer.UVKind,uv);
 }

 const waterPos=[],waterIdx=[],waterUv=[];
 const waterRows=coarse?100:170,waterHalf=CHANNEL_HALF+.55;
 for(let j=0;j<=waterRows;j++){
  const u=-.08+j/waterRows*1.28,f=pathFrame(u);
  for(let i=0;i<=6;i++){
   const lat=(i/6*2-1)*waterHalf;
   waterPos.push(f.x+f.nx*lat,-.03,f.z+f.nz*lat);waterUv.push(i/6,u*18);
   if(j&&i){const k=j*7+i;waterIdx.push(k-8,k-7,k-1,k-7,k,k-1);}
  }
 }
 meshFrom("safari-water",waterPos,waterIdx,waterUv,null,waterMat);

 function buildBank(side,u0,u1,material,name){
  const span=u1-u0,rows=Math.max(8,Math.round((coarse?96:160)*span/1.36)),cols=coarse?10:14,extent=64,coverBiome=biomeAt((u0+u1)/2);
  const pos=[],idx=[],uv=[],colors=[],under=[],underIdx=[],underUv=[],underColors=[];
  const palettes={
   jungle:{sand:"#e7d0a5",earth:"#c4b38c",grass:"#7da06a"},
   temple:{sand:"#cbb8af",earth:"#b2a098",grass:"#938d84"},
   savanna:{sand:"#f6e3b5",earth:"#ead6a4",grass:"#d9c18e"}
  };
  for(let j=0;j<=rows;j++){
   const u=u0+j/rows*span,f=pathFrame(u),biome=biomeAt(u),palette=palettes[biome];
   const sand=B.Color3.FromHexString(palette.sand),earth=B.Color3.FromHexString(palette.earth),grass=B.Color3.FromHexString(palette.grass);
   for(let i=0;i<=cols;i++){
    const q=i/cols,d=.08+(extent-.08)*Math.pow(q,1.55),lat=side*(CHANNEL_HALF+d);
    const wobble=Math.sin(u*46+side*2.1)*.08+Math.sin(u*19-side)*.05;
    const y=bankHeight(CHANNEL_HALF+d)+wobble*(q>.15?1:0);
    const x=f.x+f.nx*lat,z=f.z+f.nz*lat;
    pos.push(x,y,z);uv.push(x*.31,z*.31);
    const tone=B.Color3.Lerp(sand,B.Color3.Lerp(earth,grass,Math.min(1,Math.max(0,(d-1.5)/3.0))),Math.min(1,Math.max(0,(d-.22)/1.75)));
    const shade=.93+.15*Math.sin(u*30+lat)+.09*Math.sin(lat*2.4);
    colors.push(tone.r*shade,tone.g*shade,tone.b*shade,1);
    under.push(x,y+.025,z);underUv.push(x*.31,z*.31);
    // Keep a readable shore lip, then bring the live understory carpet in early
    // so the chase camera never sees a bare dirt field behind the plants.
    const alpha=biome==="savanna"?Math.min(.78,Math.max(0,(d-.72)/1.9)):biome==="temple"?Math.min(.7,Math.max(0,(d-.7)/1.8)):Math.min(1,Math.max(0,(d-.82)/1.7));
    if(biome==="savanna")underColors.push(.98*shade,.86*shade,.5*shade,alpha*alpha*(3-2*alpha));
    else underColors.push(.86*shade,.94*shade,.78*shade,alpha*alpha*(3-2*alpha));
    if(j&&i){
     const k=j*(cols+1)+i,a=k-cols-2,b=k-cols-1,c=k-1,e=k;
     if(side>0){idx.push(a,e,b,a,c,e);underIdx.push(a,e,b,a,c,e);}
     else{idx.push(a,b,e,a,e,c);underIdx.push(a,b,e,a,e,c);}
    }
   }
  }
  const bank=meshFrom(name,pos,idx,uv,colors,material);
  const cover=meshFrom(name+"-understory",under,underIdx,underUv,underColors,coverBiome==="savanna"?savannaCoverMat:underMat);
  cover.hasVertexAlpha=true;cover.receiveShadows=false;
  return bank;
 }
 const bankSpans=[[-.12,.16,"jungle"],[.16,.34,"temple"],[.34,.78,"jungle"],[.78,1.24,"savanna"]];
 for(const side of [-1,1]){
  for(const [u0,u1,biome] of bankSpans){
   const mat=biome==="savanna"?savannaBankMat:biome==="temple"?templeBankMat:bankMat;
   buildBank(side,u0,u1+(u1<1.24?.01:0),mat,(side<0?"left-":"right-")+biome+"-bank-"+u0);
  }
  for(const [u0,u1,biome] of bankSpans){
   const shorePos=[],shoreIdx=[],shoreUv=[],shoreRows=Math.max(8,Math.round((coarse?90:150)*(u1-u0)/1.36)),shoreCols=4;
   const shoreMaterial=biome==="temple"?templeShoreMat:biome==="savanna"?savannaShoreMat:shoreMat;
   for(let j=0;j<=shoreRows;j++){
    const u=u0+j/shoreRows*(u1-u0),f=pathFrame(u);
    for(let i=0;i<=shoreCols;i++){
     const d=.02+i/shoreCols*(biome==="jungle"?.28:.48),lat=side*(CHANNEL_HALF+d),y=bankHeight(CHANNEL_HALF+d)+.012;
     shorePos.push(f.x+f.nx*lat,y,f.z+f.nz*lat);shoreUv.push((f.x+f.nx*lat)*.31,(f.z+f.nz*lat)*.31);
     if(j&&i){
      const k=j*(shoreCols+1)+i,a=k-shoreCols-2,b=k-shoreCols-1,c=k-1,e=k;
      if(side>0)shoreIdx.push(a,e,b,a,c,e);else shoreIdx.push(a,b,e,a,e,c);
     }
    }
   }
   meshFrom((side<0?"left-":"right-")+biome+"-shore-"+u0,shorePos,shoreIdx,shoreUv,null,shoreMaterial);
  }
 }
 // Close the channel at both ends so the river never opens onto a flat void.
 for(const [u,name] of [[-.16,"safari-start-cap"],[1.28,"safari-end-cap"]]){
  const f=pathFrame(u),pos=[],idx=[],uv=[],half=CHANNEL_HALF+8;
  for(let i=0;i<=8;i++){
   const lat=-half+i/8*half*2,x=f.x+f.nx*lat,z=f.z+f.nz*lat;
   pos.push(x,bankHeight(lat)+.02,z);uv.push(x*.22,z*.22);
   pos.push(x+f.tx*3.2,bankHeight(lat)+.02,z+f.tz*3.2);uv.push((x+f.tx*3.2)*.22,(z+f.tz*3.2)*.22);
   if(i){const k=i*2;idx.push(k-2,k,k-1,k-1,k,k+1);}
  }
  meshFrom(name,pos,idx,uv,null,floorMat);
 }

 const step=coarse?.0062:.0040;
 const animalPads=SPAWNS.flat().filter(spawn=>Math.abs(spawn.lat)>CHANNEL_HALF);
 const clearOfAnimals=(u,lat)=>animalPads.every(spawn=>Math.hypot((u-spawn.u)*320,lat-spawn.lat)>2.15);
 const plantAt=(u,side,lat,size,type)=>{
  if(!clearOfAnimals(u,side*lat))return null;
  const f=pathFrame(u),x=f.x+f.nx*side*lat,z=f.z+f.nz*side*lat;
  kit.plant(x,z,size,{y:bankHeight(lat),type,leaves:coarse?5:7});
  return {x,z,y:bankHeight(lat)};
 };
 for(let u=-.04;u<=1.12;u+=step){
  const f=pathFrame(u),savanna=u>.78,falls=u>.56&&u<.72,temple=u>.16&&u<.32,tick=Math.round(u/step);
  for(const side of [-1,1]){
   // Live V2 packs the near bank: overlapping leaves, shore rocks, flowers,
   // then a second inland row. Phone keeps the same layers with fewer leaves.
   {
    const lip=CHANNEL_HALF+.42+rng()*.62;
    if(savanna){
     plantAt(u,side,lip,(coarse?.92:.84)+rng()*.28,"grass");
     plantAt(u+(rng()-.5)*step,side,lip+.55,(coarse?.86:.78)+rng()*.24,"grass");
     if(tick%2===0)plantAt(u,side,lip+1.05,(coarse?.80:.74)+rng()*.22,"grass");
    }else if(temple){
     const q=placeAt(u,side*lip);
     kit.rock(q.x,q.y+.1,q.z,.34+rng()*.38,{height:.36,moss:true});
     plantAt(u,side,lip+.22,(coarse?.96:.88)+rng()*.28,tick%3===0?"fern":"monstera");
     plantAt(u+(rng()-.5)*step*.5,side,lip+.7,(coarse?.88:.80)+rng()*.24,tick%2===0?"fern":"monstera");
    }else{
     plantAt(u,side,lip,(coarse?1.02:.94)+rng()*.3,tick%5===0?"fern":tick%2===0?"monstera":"grass");
     if(tick%2===0){
      const s=.32+rng()*.42;
      kit.rock(f.x+f.nx*side*lip,bankHeight(lip)+s*.14,f.z+f.nz*side*lip,s,{height:.38+rng()*.18,width:.78+rng()*.4,depth:.64,moss:tick%5!==0});
     }
     plantAt(u+(rng()-.5)*step*.6,side,lip+.52,(coarse?.94:.86)+rng()*.26,tick%3===0?"banana":"monstera");
     if(!coarse||tick%2===0)plantAt(u,side,lip+1.05,(coarse?.86:.80)+rng()*.22,tick%4===0?"fern":"monstera");
    }
   }
   if(!savanna&&!temple){
    plantAt(u+(rng()-.5)*step,side,CHANNEL_HALF+1.55+rng()*2.4,(coarse?1.05:.96)+rng()*.4,tick%7===0?"fern":tick%3===0?"banana":"monstera");
    plantAt(u,side,CHANNEL_HALF+3.3+rng()*2.6,(coarse?1.00:.92)+rng()*.38,tick%4===0?"banana":"monstera");
    plantAt(u+(rng()-.5)*step,side,CHANNEL_HALF+5.2+rng()*2.4,(coarse?.92:.86)+rng()*.34,tick%5===0?"fern":"monstera");
    if(tick%(coarse?3:2)===0){
     const bush=CHANNEL_HALF+3.6+rng()*2.8;
     if(clearOfAnimals(u,side*bush)){
      const q=placeAt(u,side*bush);
      kit.elephantEarPlant(q.x,q.z,1.02+rng()*.40,{y:q.y});
     }
    }
    if(tick%(coarse?5:3)===0){
     const bloom=CHANNEL_HALF+1.7+rng()*2.2,q=placeAt(u,side*bloom);
     kit.flower(q.x,q.y,q.z,.32+rng()*.16,{color:tick%6===0?"flowerRed":"flowerWhite"});
     kit.flower(q.x+.18,q.y,q.z-.14,.28+rng()*.12,{color:"pink"});
     if(tick%4===0)kit.flower(q.x-.16,q.y,q.z+.12,.30,{color:"flowerRed"});
    }
   }
   if(temple){
    plantAt(u+(rng()-.5)*step,side,CHANNEL_HALF+1.45+rng()*2.2,(coarse?1.00:.92)+rng()*.32,tick%3===0?"fern":"monstera");
    plantAt(u,side,CHANNEL_HALF+3.4+rng()*2.2,(coarse?.92:.84)+rng()*.28,"fern");
    if(tick%2===0)plantAt(u+(rng()-.5)*step,side,CHANNEL_HALF+2.3+rng()*1.4,(coarse?.86:.80)+rng()*.22,"monstera");
    if(tick%2===0){
     const lat=CHANNEL_HALF+1.15+rng()*2.4,q=placeAt(u,side*lat);
     kit.rock(q.x,q.y+.14,q.z,.40+rng()*.46,{moss:true});
    }
    if(tick%3===0){
     const q=placeAt(u,side*(CHANNEL_HALF+2.8+rng()*2.0));
     kit.elephantEarPlant(q.x,q.z,.88+rng()*.28,{y:q.y});
     kit.flower(q.x+.22,q.y,q.z,.34,{color:tick%6===0?"flowerRed":"flowerWhite"});
    }
   }
   if(savanna){
    plantAt(u,side,CHANNEL_HALF+.78+rng()*.55,(coarse?.96:.88)+rng()*.26,"grass");
    plantAt(u+(rng()-.5)*step,side,CHANNEL_HALF+1.55+rng()*1.3,(coarse?1.00:.92)+rng()*.26,"grass");
    plantAt(u,side,CHANNEL_HALF+2.9+rng()*1.8,(coarse?1.02:.94)+rng()*.26,"grass");
    plantAt(u+(rng()-.5)*step*.5,side,CHANNEL_HALF+2.15+rng()*.8,(coarse?1.08:1.00)+rng()*.22,"grass");
    plantAt(u,side,CHANNEL_HALF+3.7+rng()*1.1,(coarse?1.02:.96)+rng()*.2,"grass");
    plantAt(u,side,CHANNEL_HALF+4.6+rng()*2.0,(coarse?.96:.88)+rng()*.24,"grass");
    plantAt(u+(rng()-.5)*step,side,CHANNEL_HALF+6.2+rng()*1.8,(coarse?.90:.84)+rng()*.22,"grass");
    if(tick%2===0){
     const lat=CHANNEL_HALF+1.0+rng()*1.5,q=placeAt(u,side*lat);
     kit.rock(q.x,q.y+.14,q.z,.42+rng()*.40,{moss:false});
    }
    if(tick%2===0){
     const lat=CHANNEL_HALF+2.5+rng()*2.8,q=placeAt(u,side*lat);
     kit.rock(q.x,q.y+.16,q.z,.58+rng()*.58,{moss:false});
    }
    if(tick%3===0){
     const lat=CHANNEL_HALF+5.0+rng()*2.4,q=placeAt(u,side*lat);
     kit.rock(q.x,q.y+.18,q.z,.70+rng()*.50,{moss:false});
    }
    if(tick%4===0){
     const q=placeAt(u,side*(CHANNEL_HALF+2.0+rng()*2.0));
     kit.flower(q.x,q.y,q.z,.30+rng()*.12,{color:tick%8===0?"flowerRed":"flowerWhite"});
     kit.flower(q.x+.16,q.y,q.z+.1,.26,{color:"pink"});
    }
    const nearTree=CHANNEL_HALF+3.2+rng()*1.6;
    if(clearOfAnimals(u,side*nearTree)&&(tick%2===0||!coarse)){
     const nq=placeAt(u+(rng()-.5)*step,side*nearTree);
     kit.hardwood(nq.x,nq.z,.96+rng()*.28,{y:nq.y,canopy:1.12+rng()*.16});
    }
   }
   if(savanna||rng()>(coarse?.12:.02)){
    const tree=CHANNEL_HALF+5.6+rng()*3.2,tx=f.x+f.nx*side*tree,tz=f.z+f.nz*side*tree,ty=bankHeight(tree);
    if(clearOfAnimals(u,side*tree)){
     if(savanna)kit.hardwood(tx,tz,1.10+rng()*.3,{y:ty,canopy:1.2});
     else if(temple){
      if(tick%2===0)kit.palm(tx,tz,.90+rng()*.3,{y:ty,kind:rng()>.5?"fan":"coconut"});
     }else if(rng()>.34)kit.palm(tx,tz,1.06+rng()*.34,{y:ty,kind:rng()>.62?"fan":"coconut",lean:(rng()-.5)*.28});
     else kit.hardwood(tx,tz,1.04+rng()*.32,{y:ty,canopy:1.12});
    }
   }
   if(!savanna&&!temple&&tick%2===0){
    const low=CHANNEL_HALF+4.2+rng()*1.6;
    if(clearOfAnimals(u,side*low))kit.palm(f.x+f.nx*side*low,f.z+f.nz*side*low,.68+rng()*.28,{y:bankHeight(low),kind:rng()>.5?"fan":"coconut"});
   }
   for(const far of [CHANNEL_HALF+10.2,CHANNEL_HALF+14.8,CHANNEL_HALF+20,CHANNEL_HALF+28,CHANNEL_HALF+38]){
    if(tick%(coarse?3:2))continue;
    if(coarse&&far>CHANNEL_HALF+20&&rng()>.45)continue;
    if(far>CHANNEL_HALF+28&&tick%2)continue;
    const fx=f.x+f.nx*side*(far+rng()*1.6),fz=f.z+f.nz*side*(far+rng()*1.6),fy=bankHeight(far);
    if(savanna){
     if(far>CHANNEL_HALF+24&&rng()>.35)continue;
     kit.hardwood(fx,fz,1.12+rng()*.28,{y:fy,canopy:1.16+rng()*.2});
     if(rng()>.35)kit.rock(fx+side*.8,fy+.18,fz+.4,.72+rng()*.5,{moss:false});
     continue;
    }
    const crown=2.3+rng()*1.1;
    kit.canopy(fx,fy+2.8+rng()*1.2,fz,crown*2.2,crown*1.4,crown*2.0,rng()>.5?kit.mat.canopyDeep:kit.mat.canopyMid,kit.root,Math.floor(rng()*900));
    kit.canopy(fx+side*.6,fy+1.7,fz+.4,crown*1.5,crown*1.05,crown*1.35,kit.mat.canopyDark,kit.root,Math.floor(rng()*700));
   }
   if(rng()>(savanna?.12:.22))kit.rock(f.x+f.nx*side*(CHANNEL_HALF+7.0+rng()*3.4),bankHeight(CHANNEL_HALF+9)+.16,f.z+f.nz*side*(CHANNEL_HALF+8),.60+rng()*(savanna?.85:.55),{moss:!savanna});
   if(rng()>(falls||u>.36&&u<.58?.18:.42))kit.lily(f.x+f.nx*side*(CHANNEL_HALF-.48-rng()*.55),f.z+f.nz*side*(CHANNEL_HALF-.48-rng()*.55),.26+rng()*.18,{bloom:rng()>.45});
   if(!savanna&&!temple&&rng()>.42){
    const vx=f.x+f.nx*side*(CHANNEL_HALF+3.0),vz=f.z+f.nz*side*(CHANNEL_HALF+3.0);
    kit.vine([[vx,3.2,vz],[vx+.18,2.2,vz+.12],[vx-.12,.95,vz-.1],[vx+.08,.35,vz]],{leafSize:.30});
   }
  }
 }

 dressSafariLandmarks(kit,placeAt,{coarse,rng});
 {
  const p=placeAt(.04,-8.6);
  kit.box("dock",p.x,.18,p.z,4.8,.24,6.4,kit.mat.wood);
 }

 {
  const p=placeAt(.46,0);
  for(let i=0;i<10;i++){
   const side=i%2?1:-1,lat=side*(CHANNEL_HALF-.6-rng()*.8);
   kit.lily(p.x+p.f.nx*lat+(rng()-.5)*2,p.z+p.f.nz*lat+(rng()-.5)*3,.34+rng()*.12,{bloom:i%3===0});
  }
 }

 {
  const p=placeAt(.66,0),f=p.f;
  const ahead=(dist,lat=0)=>({x:p.x+f.tx*dist+f.nx*lat,z:p.z+f.tz*dist+f.nz*lat});
  for(const side of [-1,1]){
   for(let k=0;k<4;k++)for(let j=0;j<4;j++){
    const q=ahead(6.2+k*.55,side*(5.4+j*.85));
    const s=1.15+rng()*.55;
    kit.rock(q.x,.4+k*1.55+rng()*.2,q.z,s,{height:.85,width:1.25,depth:1.15,material:k===0?"rockDark":"rock",moss:j%2===0});
   }
   const lip=ahead(7.4,side*4.2);
   kit.rock(lip.x,6.6,lip.z,1.4,{height:.7,width:1.4,depth:1.1,moss:true});
   kit.plant(lip.x,lip.z,1.15,{y:7.1,type:side<0?"fern":"banana"});
  }
  const crest=ahead(8.1,0);
  for(let i=0;i<5;i++)kit.rock(crest.x+f.nx*(i-2)*1.3,7.3,crest.z+f.nz*(i-2)*1.3,1.05,{height:.55,moss:true});
  const S=B.Effect.ShadersStore;
  if(!S.vkSafariFallsVertexShader){
   S.vkSafariFallsVertexShader="precision highp float;attribute vec3 position;attribute vec2 uv;uniform mat4 worldViewProjection;varying vec2 vUV;void main(){vUV=uv;gl_Position=worldViewProjection*vec4(position,1.);}";
   S.vkSafariFallsFragmentShader="precision highp float;varying vec2 vUV;uniform float time;float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1.,0.)),f.x),mix(H(i+vec2(0.,1.)),H(i+vec2(1.,1.)),f.x),f.y);}void main(){vec2 uv=vUV;float flow=uv.y-time*.55;float warp=N(vec2(uv.x*4.,flow*6.));float streak=N(vec2(uv.x*29.+warp*.75,flow*5.));float froth=N(vec2(uv.x*13.+warp*1.8,flow*24.));float high=smoothstep(.36,.82,streak*.62+froth*.38);float end=smoothstep(.80,1.,uv.y);float foam=clamp(.22+high*.67+end*.19,0.,1.);vec3 c=mix(vec3(.10,.34,.40),vec3(.94,1.,.98),foam);float edge=smoothstep(.0,.115,uv.x)*smoothstep(0.,.115,1.-uv.x);float a=(.47+.45*foam)*edge;gl_FragColor=vec4(c,a);}";
  }
  const fallMat=kit.own(new B.ShaderMaterial("safari-falls",scene,{vertex:"vkSafariFalls",fragment:"vkSafariFalls"},{attributes:["position","uv"],uniforms:["worldViewProjection","time"],needAlphaBlending:true}));
  fallMat.backFaceCulling=false;fallMat.setFloat("time",0);
  for(let sheet=0;sheet<3;sheet++){
   const width=sheet===0?4.6:2.2,height=sheet===0?7.4:5.6,lat=(sheet-1)*1.7;
   const pos=[],idx=[],uv=[],rows=coarse?12:18,cols=coarse?8:12;
   for(let j=0;j<=rows;j++){
    const t=j/rows,y=7.1-t*height,forward=6.6-t*2.4-Math.sin(t*Math.PI)*.35;
    for(let k=0;k<=cols;k++){
     const s=k/cols,shift=(s-.5)*width*(.9+.12*Math.sin(t*3.1));
     const q=ahead(forward,lat+shift);
     pos.push(q.x,y+.04*Math.sin(s*10+t*14),q.z);uv.push(s,t);
     if(j&&k){const a=j*(cols+1)+k;idx.push(a-cols-2,a-1,a-cols-1,a-cols-1,a-1,a);}
    }
   }
   const mesh=meshFrom("safari-fall-sheet-"+sheet,pos,idx,uv,null,fallMat);
   mesh.receiveShadows=false;
  }
  const mist=[];
  for(let i=0;i<(coarse?8:16);i++){
   const q=ahead(4.3+(rng()-.5), (rng()-.5)*3.2);
   const puff=kit.ellipsoid("falls-mist",q.x,.4+rng()*.4,q.z,.35+rng()*.3,.22,.3,kit.mat.foam,kit.root,7);
   kit.markDynamic(puff);
   mist.push({mesh:puff,base:puff.position.clone(),delay:rng(),speed:.2+rng()*.3});
  }
  for(let i=0;i<10;i++){
   const q=ahead(4.1, (i-4.5)*.7);
   kit.rock(q.x,.18,q.z,.5+rng()*.3,{moss:true});
  }
  kit.plant(ahead(4.6,-6.4).x,ahead(4.6,-6.4).z,1.15,{y:.25,type:"fern"});
  kit.plant(ahead(4.4,6.5).x,ahead(4.4,6.5).z,1.1,{y:.25,type:"banana"});
  kit.addAnimation(t=>{
   const s=t/1000;fallMat.setFloat("time",s);
   mist.forEach(item=>{const u=(s*item.speed+item.delay)%1;item.mesh.position.set(item.base.x,item.base.y+Math.sin(Math.PI*u)*.55,item.base.z);item.mesh.visibility=1-u*.75;});
  });
 }

 {
  for(let i=0;i<(coarse?16:28);i++){
   const q=placeAt(.79+i*.008,(i%2?1:-1)*(CHANNEL_HALF+1.5+rng()*2.8));
   kit.plant(q.x,q.z,.9+rng()*.35,{y:q.y,type:"grass"});
   kit.rock(q.x+.45,q.y+.12,q.z,.45+rng()*.4,{moss:false});
   if(i%2===0)kit.flower(q.x-.3,q.y,q.z+.2,.32,{color:i%4?"flowerWhite":"flowerRed"});
  }
 }

 kit.finish?.();

 const boat=buildSafariBoat(scene,{look,studio,makeAvatar,quality});
 boat.root.rotation.y=0;

 let hazardMeshes=[],pickupMeshes=[];
 function clearList(list){list.forEach(item=>item.actor?.dispose?.()||item.mesh?.dispose?.());list.length=0;}
 function setRoundHazards(round){
  clearList(hazardMeshes);clearList(pickupMeshes);
  rockPattern(round,round).forEach((rock,i)=>{
   const p=placeAt(rock.u,rock.lat,.05);
   const actor=createPropA(scene,"rock",{quality,kit,id:"rock-"+round+"-"+i,radius:rock.r});
   actor.root.position.set(p.x,.02,p.z);
   hazardMeshes.push({...rock,actor,mesh:actor.root,x:p.x,z:p.z,hitUntil:0});
  });
  PICKUPS.forEach((item,i)=>{
   const p=placeAt(item.u,item.lat,.1);
   const actor=createPropA(scene,item.kind,{quality,kit,id:item.id});
   actor.root.position.set(p.x,.04,p.z);
   pickupMeshes.push({...item,actor,mesh:actor.root,x:p.x,z:p.z,taken:false});
  });
 }

 let time=0;
 const waterThemes={
  jungle:{deep:"#095c6d",shallow:"#329c99",glint:"#b8e9c9",fog:"#284230"},
  temple:{deep:"#412637",shallow:"#854a37",glint:"#f0ad77",fog:"#342839"},
  savanna:{deep:"#155e67",shallow:"#44a398",glint:"#f6edc7",fog:"#3a3424"}
 };
 function applyWaterTheme(u){
  const theme=u>.78?waterThemes.savanna:u>.16&&u<.34?waterThemes.temple:waterThemes.jungle;
  waterMat.setColor3("deepColor",B.Color3.FromHexString(theme.deep));
  waterMat.setColor3("shallowColor",B.Color3.FromHexString(theme.shallow));
  waterMat.setColor3("glintColor",B.Color3.FromHexString(theme.glint));
  scene.fogColor=B.Color3.FromHexString(theme.fog);
  scene.clearColor=new B.Color4(scene.fogColor.r*.7,scene.fogColor.g*.7,scene.fogColor.b*.7,1);
 }

 function update(dt,state){
  time+=dt;
  waterMat.setFloat("time",time);
  if(state){followCamera.u=state.u??0;applyWaterTheme(state.u??0);}
  kit.update?.(time*1000,state);
  if(state?.boat){
   const yaw=state.boat.root.rotation.y;
   boat.update({x:state.boat.root.position.x,y:.02,z:state.boat.root.position.z,heading:yaw-Math.PI/2,steer:-(state.steerVisual||0)*100,throttle:state.throttle||0,vx:1.2,vz:0},time*1000,dt);
  }
  hazardMeshes.forEach(item=>item.actor.update?.(time*1000));
  pickupMeshes.forEach(item=>{if(!item.taken)item.actor.update?.(time*1000);});
 }

 function followCamera(boatRoot,yaw=boatRoot.rotation.y){
  // Portrait phones used a high overhead camera and a locked horizontal FOV,
  // which shrank the boat to a speck. Use the desktop chase framing there.
  const portrait=portraitView();
  const chase=portrait||!coarse;
  if(chase){camera.fovMode=B.Camera.FOVMODE_VERTICAL_FIXED;camera.fov=.84;}
  else{camera.fovMode=B.Camera.FOVMODE_HORIZONTAL_FIXED;camera.fov=1.18;}
  const back=chase?9.2:9.4,height=chase?8.4:16.8;
  applyWaterTheme(followCamera.u??0);
  let look=chase?5.4:2.2;
  const desired=new B.Vector3(boatRoot.position.x-Math.sin(yaw)*back,height,boatRoot.position.z-Math.cos(yaw)*back);
  // After the boat clears the Tiki bridge, the chase camera can still sit
  // behind the deck and cover the lower view. Lift the camera so it looks
  // over the span until the follow point has cleared the bridge.
  if(chase){
   const bridge=pathFrame(0.075);
   const boatAlong=(boatRoot.position.x-bridge.x)*bridge.tx+(boatRoot.position.z-bridge.z)*bridge.tz;
   const camAlong=(desired.x-bridge.x)*bridge.tx+(desired.z-bridge.z)*bridge.tz;
   if(boatAlong>1.2&&camAlong<1.2){
    desired.y=14.2;
    look=1.6;
   }
  }
  const target=boatRoot.position.add(new B.Vector3(Math.sin(yaw)*look,chase?.38:.08,Math.cos(yaw)*look));
  const snap=followCamera.snap;followCamera.snap=false;
  camera.position=snap?desired.clone():B.Vector3.Lerp(camera.position,desired,.16);
  camera.setTarget(snap?target.clone():B.Vector3.Lerp(camera.getTarget()||target,target,.22));
 }
 followCamera.snap=true;

 function resize(){engine.resize();}
 function render(){scene.render();}
 function dispose(){boat.dispose();kit.dispose?.();bankTex.dispose();forestTex.dispose();templeTex.dispose();savannaTex.dispose();soilTex.dispose();underTex.dispose();shadows?.dispose();scene.dispose();engine.dispose();}

 return {engine,scene,camera,boat,update,followCamera,resize,render,dispose,placeAt,bankHeight,setRoundHazards,getHazards:()=>hazardMeshes,getPickups:()=>pickupMeshes,quality,coarse};
}
