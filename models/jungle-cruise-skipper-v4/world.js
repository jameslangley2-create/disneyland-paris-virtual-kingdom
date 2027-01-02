import {CHANNEL_HALF,PICKUPS,SPAWNS,pathFrame,rockPattern} from "./route.js?v=build0074";
import {createJungleArtKit,seededRandom} from "../jungle-cruise/scenery-v2-helpers.js";
import {createPropA} from "../jungle-cruise/wildlife-v2-a.js";
import {buildSafariBoat} from "./boat-hero.js?v=build0074";
import {dressRiverBanks} from "./river-banks.js?v=build0074";
import {dressSafariLandmarks} from "./props.js?v=build0074";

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
 scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogDensity=coarse?.010:.009;scene.fogColor=new B.Color3(.28,.42,.30);
 scene.ambientColor=new B.Color3(.28,.32,.22);
 scene.imageProcessingConfiguration.toneMappingEnabled=true;
 scene.imageProcessingConfiguration.toneMappingType=B.ImageProcessingConfiguration.TONEMAPPING_ACES;
 scene.imageProcessingConfiguration.exposure=1.04;scene.imageProcessingConfiguration.contrast=1.18;

 const camera=new B.FreeCamera("safari-cam",new B.Vector3(0,8,-14),scene);
 camera.minZ=.15;camera.maxZ=460;
 camera.fov=.84;
 const portraitView=()=>{
  const w=canvas.clientWidth||engine.getRenderWidth()||1;
  const h=canvas.clientHeight||engine.getRenderHeight()||1;
  return h>w;
 };
 const sun=new B.DirectionalLight("jungle-sun",new B.Vector3(-.32,-1,.26),scene);
 sun.position.set(36,74,-18);sun.intensity=1.42;sun.diffuse=new B.Color3(1,.91,.71);
 const hemi=new B.HemisphericLight("jungle-fill",new B.Vector3(0,1,0),scene);
 hemi.intensity=.94;hemi.diffuse=new B.Color3(.76,.91,.96);hemi.groundColor=new B.Color3(.29,.28,.16);
 const shadows=quality>=.9?new B.ShadowGenerator(512,sun):null;
 if(shadows){shadows.usePercentageCloserFiltering=true;shadows.bias=.002;}

 // Real camera-independent atmosphere: a very low-poly sky shell with
 // horizon colors and subtle cloud bands. No texture memory or post-process.
 const skyShaders=B.Effect.ShadersStore;
 if(!skyShaders.vkSafariScenicSkyVertexShader){
  skyShaders.vkSafariScenicSkyVertexShader="precision highp float;attribute vec3 position;uniform mat4 worldViewProjection;varying vec3 dir;void main(){dir=position;gl_Position=worldViewProjection*vec4(position,1.);}";
  skyShaders.vkSafariScenicSkyFragmentShader="precision highp float;varying vec3 dir;uniform vec3 horizon;uniform vec3 zenith;uniform vec3 cloud;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}void main(){vec3 d=normalize(dir);float y=clamp(d.y,0.,1.);vec3 c=mix(horizon,zenith,smoothstep(-.04,.60,y));float a=atan(d.z,d.x);vec2 p=vec2(a*5.3,y*19.);float noise=n(p)*.58+n(p*2.7)*.29+n(p*5.1)*.13;float haze=smoothstep(.43,.69,noise)*smoothstep(.04,.17,y)*(1.-smoothstep(.20,.57,y));c=mix(c,cloud,haze*.36);gl_FragColor=vec4(c,1.);}";
 }
 const skyMaterial=new B.ShaderMaterial("safari-scenic-sky",scene,{vertex:"vkSafariScenicSky",fragment:"vkSafariScenicSky"},{attributes:["position"],uniforms:["worldViewProjection","horizon","zenith","cloud"]});
 skyMaterial.backFaceCulling=false;skyMaterial.disableDepthWrite=true;
 const sky=B.MeshBuilder.CreateSphere("safari-atmospheric-sky",{diameter:700,segments:12},scene);sky.material=skyMaterial;sky.infiniteDistance=true;sky.isPickable=false;sky.metadata={noPhotoOcclusion:true,noShadow:true};sky.alwaysSelectAsActiveMesh=true;
 const kit=createJungleArtKit(scene,{quality,name:"photo-safari-art",seed:19,artDirectionExperiment:true});
 const rng=seededRandom(41);

 function placeAt(u,lat,y=null){const f=pathFrame(u);return {x:f.x+f.nx*lat,z:f.z+f.nz*lat,y:y==null?bankHeight(lat):y,yaw:f.yaw,f};}

 const S=B.Effect.ShadersStore;
 if(!S.vkSafariV4ScenicWaterVertexShader){
  S.vkSafariV4ScenicWaterVertexShader="precision highp float; attribute vec3 position; attribute vec2 uv; uniform mat4 worldViewProjection; uniform mat4 world; varying vec3 wp; varying vec2 uvWater; void main(){wp=(world*vec4(position,1.)).xyz;uvWater=uv;gl_Position=worldViewProjection*vec4(position,1.);}";
  S.vkSafariV4ScenicWaterFragmentShader="precision highp float; varying vec3 wp; varying vec2 uvWater; uniform float time; uniform vec3 deepColor; uniform vec3 shallowColor; uniform vec3 glintColor; float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1.,0.)),f.x),mix(H(i+vec2(0.,1.)),H(i+vec2(1.,1.)),f.x),f.y);} void main(){vec2 p=wp.xz; float edge=min(uvWater.x,1.-uvWater.x);float s=1.-smoothstep(.01,.32,edge); float n=N(p*.25+vec2(time*.025,-time*.014));float warp=N(p*.63+vec2(-time*.08,time*.035)); float w1=N(vec2(p.x*2.5+warp*2.-time*.38,p.y*5.7+warp*1.4+time*.13)); float w2=N(vec2(p.x*.77+warp*1.4+time*.18,p.y*4.6-warp*2.2-time*.18));float bright=pow(smoothstep(.52,.94,w1),4.)*.13+pow(smoothstep(.60,.94,w2),3.)*.14; float streak=pow(max(0.,sin(p.x*2.4+sin(p.y*1.6+time*.31)*1.8+warp*2.4)*sin(p.y*3.5+p.x*.64-time*.47)),8.)*.123; float sparkle=pow(smoothstep(.70,.99,N(vec2(p.x*7.+time*.67,p.y*11.-time*.19))),6.)*.102; float shore=(1.-smoothstep(.004,.052,edge))*(.034+.068*N(vec2(p.x*3.+time*.24,p.y*2.4))); vec3 c=mix(deepColor,shallowColor,s*.48+n*.17);float sh=N(p*.125+vec2(.8,0.))*.18; float shade=(.5+.5*sin(warp*1.4+p.x*.8))*s; c*=.85+sh-.12*shade; vec3 forest=vec3(.075,.22,.105); c=mix(c,forest,shade*.17); float sunpatch=smoothstep(.37,.76,N(p*.21+vec2(2.4,1.7))); float reflect=pow(smoothstep(.34,.69,N(p*.095+vec2(.8,1.6))),2.)*.075; c+=glintColor*((bright+streak+sparkle)*(.60+.65*sunpatch)+shore+reflect);gl_FragColor=vec4(c,1.);}";
 }
 const waterMat=new B.ShaderMaterial("safari-live-water",scene,{vertex:"vkSafariV4ScenicWater",fragment:"vkSafariV4ScenicWater"},{attributes:["position","uv"],uniforms:["world","worldViewProjection","time","deepColor","shallowColor","glintColor"]});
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
 const tikiShore=kit.material("safari-tiki-ivory-sand","#efcf9a",.025,.04,{twoSided:true});tikiShore.diffuseTexture=bankTex;
 const hippoShore=kit.material("safari-hippo-damp-bank","#a1b291",.035,.025,{twoSided:true});hippoShore.diffuseTexture=bankTex;
 const fallsShore=kit.material("safari-falls-wet-slate","#afc4b7",.04,.035,{twoSided:true});fallsShore.diffuseTexture=bankTex;
 const floorMat=kit.material("safari-floor","#7eaa62",.03,.02,{twoSided:true});
 floorMat.diffuseTexture=forestTex;floorMat.specularColor.set(.02,.02,.02);floorMat.emissiveColor.set(.04,.07,.03);
 const biomeAt=u=>u<.185?"tiki":u<.385?"temple":u<.585?"hippo":u<.785?"falls":"savanna";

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
   tiki:{sand:"#f8dfab",earth:"#d9c593",grass:"#98bf74"},
   temple:{sand:"#cab39c",earth:"#aa978b",grass:"#8d9a84"},
   hippo:{sand:"#c5c8a3",earth:"#aab387",grass:"#77aa71"},
   falls:{sand:"#afc6b9",earth:"#a4b6aa",grass:"#7aa99c"},
   savanna:{sand:"#f8dda1",earth:"#e6bd80",grass:"#d7b46a"}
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
    else{const tint=biome==="tiki"?[.96,.98,.76]:biome==="temple"?[.78,.88,.84]:biome==="falls"?[.78,.96,.92]:[.86,.94,.78];underColors.push(tint[0]*shade,tint[1]*shade,tint[2]*shade,alpha*alpha*(3-2*alpha));}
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
 const bankSpans=[[-.12,.185,"tiki"],[.185,.385,"temple"],[.385,.585,"hippo"],[.585,.785,"falls"],[.785,1.24,"savanna"]];
 for(const side of [-1,1]){
  for(const [u0,u1,biome] of bankSpans){
   const mat=biome==="savanna"?savannaBankMat:biome==="temple"?templeBankMat:bankMat;
   buildBank(side,u0,u1+(u1<1.24?.01:0),mat,(side<0?"left-":"right-")+biome+"-bank-"+u0);
  }
  for(const [u0,u1,biome] of bankSpans){
   const shorePos=[],shoreIdx=[],shoreUv=[],shoreRows=Math.max(8,Math.round((coarse?90:150)*(u1-u0)/1.36)),shoreCols=4;
   const shoreMaterial=biome==="temple"?templeShoreMat:biome==="savanna"?savannaShoreMat:biome==="tiki"?tikiShore:biome==="hippo"?hippoShore:fallsShore;
   for(let j=0;j<=shoreRows;j++){
    const u=u0+j/shoreRows*(u1-u0),f=pathFrame(u);
    for(let i=0;i<=shoreCols;i++){
     const d=.02+i/shoreCols*(biome==="tiki"?.48:biome==="hippo"?.26:biome==="falls"?.29:.48),lat=side*(CHANNEL_HALF+d),y=bankHeight(CHANNEL_HALF+d)+.012;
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

 const bankMetrics=dressRiverBanks(kit,placeAt,{coarse,rng});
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
  // A single thick, closed geological arch connects both river banks.
  // The vertical entrance remains >=6.5 units either side up to canopy
  // clearance, with the arch crown overhead at y=7.1. No decorative
  // geometry or rock strip spans the navigable water at boat height.
  {
   const inner=[[-6.55,-.4],[-6.55,1.4],[-6.55,3.7],[-6.15,5.2],[-5.25,6.15],[-3.6,6.83],[-1.8,7.12],[0,7.18],[1.8,7.1],[3.6,6.82],[5.25,6.15],[6.15,5.2],[6.55,3.7],[6.55,1.4],[6.55,-.4]];
   const outer=[[-14.4,-.5],[-14.0,2.55],[-13.7,5.4],[-12.6,7.8],[-10.7,9.24],[-8.0,9.76],[-4.1,10.27],[0,10.0],[4.3,10.18],[8.1,9.67],[10.6,9.18],[12.8,7.5],[13.9,5.32],[14.5,2.4],[14.7,-.5]];
   const pieces=coarse?2:3,steps=(inner.length-1)*pieces,radial=coarse?3:5,pos=[],ix=[],uv=[],colors=[];
   const interpolate=(arr,i)=>{const j=Math.min(arr.length-2,Math.floor(i)),t=i-j;return[arr[j][0]+(arr[j+1][0]-arr[j][0])*t,arr[j][1]+(arr[j+1][1]-arr[j][1])*t];};
   for(let layer=0;layer<2;layer++)for(let j=0;j<=steps;j++){
    const t=j/steps,p0=interpolate(inner,j/pieces),p1=interpolate(outer,j/pieces);
    for(let k=0;k<=radial;k++){
     const v=k/radial,lat=p0[0]+(p1[0]-p0[0])*v+Math.sin(t*37+v*5)*.22*v,y=p0[1]+(p1[1]-p0[1])*v+(Math.sin(t*43+v*8)+.55*Math.sin(t*21))*v*.23;
     const forward=5.85+layer*3.25+.38*Math.sin(t*24+v*7)+.19*Math.sin(t*54-v*8)+v*.5,q=ahead(forward,lat);
     const seam=.82+.14*Math.sin(t*57+v*8)+.09*Math.cos(y*3.8+v*1.6),moss=Math.max(0,.28*v+.20*Math.sin(t*28+v*5));
     pos.push(q.x,y,q.z);uv.push(t*5+y*.03,v*3+y*.16);colors.push(seam*(1-.29*moss),seam*(1+.17*moss),seam*(1-.38*moss),1);
     if(j&&k){const n=layer*(steps+1)*(radial+1)+j*(radial+1)+k;ix.push(n-radial-2,n-radial-1,n-1,n-1,n-radial-1,n);}
    }
   }
   const stride=radial+1,N=(steps+1)*stride;
   for(let j=1;j<=steps;j++)for(const k of [0,radial]){const x=(j-1)*stride+k,y=j*stride+k;ix.push(x,y,N+x,y,N+y,N+x);}
   for(const j of [0,steps])for(let k=1;k<=radial;k++){const x=j*stride+k-1,y=x+1;ix.push(x,N+x,y,y,N+x,N+y);}
   const arch=meshFrom("safari-contiguous-waterfall-natural-rock-arch",pos,ix,uv,colors,kit.mat.rock);arch.material.backFaceCulling=false;arch.isPickable=false;
  }
  // Moss, ferns and broken rock strata are anchored around the outer rock
  // face. The waterfall's actual animated curtain falls from its crown.
  for(const side of [-1,1]){
   for(let j=0;j<4;j++){const q=ahead(6.45+j*.36,side*(7.6+j*1.0)),h=1.1+j*1.65;kit.rock(q.x,h,q.z,1.05+j*.15,{height:.31,width:1.48,depth:.85,moss:true});if(j%2===0)kit.plant(q.x,q.z,1.1,{y:h+.22,type:j?"banana":"fern"});}
   for(let j=0;j<3;j++){const q=ahead(7.6,side*(6.8+j*1.6)),h=9.55-(j*.45);kit.plant(q.x,q.z,1.12,{y:h,type:j%2?"fern":"banana"});}
  }
  const S=B.Effect.ShadersStore;
  if(!S.vkSafariV4ScenicFallsVertexShader){
   S.vkSafariV4ScenicFallsVertexShader="precision highp float;attribute vec3 position;attribute vec2 uv;uniform mat4 worldViewProjection;varying vec2 vUV;void main(){vUV=uv;gl_Position=worldViewProjection*vec4(position,1.);}";
   S.vkSafariV4ScenicFallsFragmentShader="precision highp float;varying vec2 vUV;uniform float time;float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1.,0.)),f.x),mix(H(i+vec2(0.,1.)),H(i+vec2(1.,1.)),f.x),f.y);}void main(){vec2 uv=vUV;float flow=uv.y-time*.55;float warp=N(vec2(uv.x*4.,flow*6.));float streak=N(vec2(uv.x*29.+warp*.75,flow*5.));float froth=N(vec2(uv.x*13.+warp*1.8,flow*24.));float high=smoothstep(.36,.82,streak*.62+froth*.38);float end=smoothstep(.80,1.,uv.y);float lace=pow(max(0.,sin(uv.x*95.+warp*5.)),5.)*smoothstep(.1,.8,froth);float foam=clamp(.16+high*.56+lace*.16+end*.29,0.,1.);vec3 c=mix(vec3(.13,.38,.46),vec3(.90,.98,1.),foam);float edge=smoothstep(.0,.115,uv.x)*smoothstep(0.,.115,1.-uv.x);float a=(.38+.58*foam)*edge;gl_FragColor=vec4(c,a);}";
  }
  const fallMat=kit.own(new B.ShaderMaterial("safari-falls",scene,{vertex:"vkSafariV4ScenicFalls",fragment:"vkSafariV4ScenicFalls"},{attributes:["position","uv"],uniforms:["worldViewProjection","time"],needAlphaBlending:true}));
  fallMat.backFaceCulling=false;fallMat.setFloat("time",0);
  for(let sheet=0;sheet<3;sheet++){
   const width=sheet===0?5.40:1.78,height=sheet===0?7.4:7.12,lat=sheet===0?0:(sheet===1?-2.22:2.15);
   const pos=[],idx=[],uv=[],rows=coarse?12:18,cols=coarse?8:12;
   for(let j=0;j<=rows;j++){
    const t=j/rows,y=7.06-t*height+.05*Math.sin(t*18),forward=6.62-t*2.40-Math.sin(t*Math.PI)*.48;
    for(let k=0;k<=cols;k++){
     const s=k/cols,shift=(s-.5)*width*(.82+.15*Math.sin(t*3.1)+.08*Math.sin(t*13+sheet));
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
  // Foam is actual animated/non-solid surface geometry; decorative rocks
  // formerly spanning the whole channel falsely looked like game hazards.
  const splashMat=kit.material("waterfall-basin-foam","#c5e9e7",0,.64,{twoSided:true,alpha:.58});splashMat.disableDepthWrite=true;splashMat.backFaceCulling=false;
  const wash=[];
  for(let j=0;j<(coarse?9:14);j++){
   const q=ahead(4.0+(j%3)*.19,(j-(coarse?4:6.5))*.38),p=[],ix=[],uv=[],N=10;
   for(let k=0;k<=N;k++){const a=k/N*Math.PI*1.4-.7,x=q.x+f.nx*Math.cos(a)*(.40+j%3*.13)+f.tx*Math.sin(a)*.18,z=q.z+f.nz*Math.cos(a)*(.40+j%3*.13)+f.tz*Math.sin(a)*.18;p.push(x,.009+j*.0002,z,x+f.tx*.07,.013+j*.0002,z+f.tz*.07);uv.push(k/N,0,k/N,1);if(k){let n=k*2;ix.push(n-2,n-1,n,n-1,n+1,n);}}
   const strip=meshFrom("safari-waterfall-foam-surface-"+j,p,ix,uv,null,splashMat);strip.metadata={noPhotoOcclusion:true,noShadow:true};strip.receiveShadows=false;wash.push(strip);
  }
  kit.addAnimation(t=>{for(let i=0;i<wash.length;i++)wash[i].visibility=.46+.44*Math.sin(t*.0035+i*.95)*Math.sin(t*.0035+i*.95);});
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
 // Guest review: enlarge the fully detailed visual rig by 20% so the
 // canopy, fittings and seated avatar read on phones. Mechanics continue
 // using the unscaled path anchor and unchanged route/hazard radii.
 boat.root.scaling.setAll(1.20);

 let hazardMeshes=[],pickupMeshes=[];
 function clearList(list){list.forEach(item=>item.actor?.dispose?item.actor.dispose():item.mesh?.dispose?.());list.length=0;}
 function setRoundHazards(round){
  clearList(hazardMeshes);clearList(pickupMeshes);
  rockPattern(round%2,round%2).forEach((rock,i)=>{
   const p=placeAt(rock.u,rock.lat,.05);
   const actor=createPropA(scene,"rock",{quality,kit,id:"rock-"+round+"-"+i,radius:rock.r});
   actor.root.position.set(p.x,.02,p.z);
   hazardMeshes.push({...rock,actor,mesh:actor.root,x:p.x,z:p.z,hit:false});
  });
  PICKUPS.filter(item=>item.kind!=="fuel"||round<2).forEach((item,i)=>{
   const p=placeAt(item.u,item.lat,.1);
   const actor=createPropA(scene,item.kind,{quality,kit,id:item.id});
   actor.root.position.set(p.x,.04,p.z);
   pickupMeshes.push({...item,actor,mesh:actor.root,x:p.x,z:p.z,taken:false});
  });
 }

 let time=0;
 const sceneThemes=[
  {at:0,deep:"#0b7881",shallow:"#5dbba0",glint:"#f6edb5",fog:"#98c6af",zenith:"#5898bb",horizon:"#b7d5b1",cloud:"#fff0c8",sun:"#ffe0a3",fill:"#a8d6e0",ground:"#776443",density:.0090,intensity:1.55,hemi:.96},
  {at:.20,deep:"#342e46",shallow:"#97665a",glint:"#f2b788",fog:"#79687a",zenith:"#555b83",horizon:"#ab8b80",cloud:"#e9bfaa",sun:"#ffd3a0",fill:"#b1bfd7",ground:"#594551",density:.0110,intensity:1.25,hemi:.88},
  {at:.40,deep:"#085b68",shallow:"#49aa9c",glint:"#d5f4d7",fog:"#78a9a3",zenith:"#649eb3",horizon:"#b3d2ba",cloud:"#e2eedb",sun:"#eaf3bf",fill:"#a2d9da",ground:"#506d48",density:.0100,intensity:1.42,hemi:.96},
  {at:.60,deep:"#27596b",shallow:"#66aeb5",glint:"#e3faff",fog:"#a4c9d3",zenith:"#6c9cb9",horizon:"#c7dbd8",cloud:"#f1f7f4",sun:"#e3f3ed",fill:"#bbdfef",ground:"#607b76",density:.0145,intensity:1.21,hemi:1.02},
  {at:.80,deep:"#316b6f",shallow:"#71ab8c",glint:"#fff0b5",fog:"#c3ad86",zenith:"#8aa9b9",horizon:"#e2c795",cloud:"#ffe9b8",sun:"#ffe1a1",fill:"#bbd2d9",ground:"#9b784b",density:.0075,intensity:1.55,hemi:.98}
 ];
 const themeKeys=["deep","shallow","glint","fog","zenith","horizon","cloud","sun","fill","ground"];
 sceneThemes.forEach(theme=>themeKeys.forEach(k=>theme[k]=B.Color3.FromHexString(theme[k])));
 let lastThemeU=Infinity;
 function applyWaterTheme(u){
  if(Math.abs(u-lastThemeU)<.00065)return;lastThemeU=u;
  let a=sceneThemes[0],b=a,t=0;
  for(let i=1;i<sceneThemes.length;i++){
   const next=sceneThemes[i],begin=next.at-.025,end=next.at+.025;
   if(u<begin)break;
   if(u<=end){b=next;t=Math.max(0,Math.min(1,(u-begin)/(end-begin)));t=t*t*(3-2*t);break;}
   a=next;b=a;
  }
  const mix=k=>B.Color3.Lerp(a[k],b[k],t),lerp=k=>a[k]+(b[k]-a[k])*t;
  waterMat.setColor3("deepColor",mix("deep"));waterMat.setColor3("shallowColor",mix("shallow"));waterMat.setColor3("glintColor",mix("glint"));
  scene.fogColor=mix("fog");scene.fogDensity=lerp("density")*(coarse?1.03:1);
  const horizon=mix("horizon");scene.clearColor=new B.Color4(horizon.r,horizon.g,horizon.b,1);
  skyMaterial.setColor3("horizon",horizon);skyMaterial.setColor3("zenith",mix("zenith"));skyMaterial.setColor3("cloud",mix("cloud"));
  sun.diffuse=mix("sun");sun.intensity=lerp("intensity");hemi.diffuse=mix("fill");hemi.groundColor=mix("ground");hemi.intensity=lerp("hemi");
 }

 function update(dt,state){
  time+=dt;
  waterMat.setFloat("time",time);
  if(state){followCamera.u=state.u??0;applyWaterTheme(state.u??0);}
  kit.update?.(time*1000,state);
  if(state?.boat){
   const yaw=state.boat.root.rotation.y;
   const impact=state.stun>0?Math.sin(state.stun*2.3)*(.06+.018*state.stun):0;
   const movement=(state.speed||0)/.0118;
   boat.update({x:state.boat.root.position.x+Math.cos(yaw)*impact,y:.02+Math.abs(impact)*.10,z:state.boat.root.position.z-Math.sin(yaw)*impact,heading:yaw-Math.PI/2+impact*.20,steer:-(state.steerVisual||0)*100,throttle:state.throttle||0,vx:movement*1.2,vz:0},time*1000,dt);
  }
  hazardMeshes.forEach(item=>item.actor.update?.(time*1000));
  pickupMeshes.forEach(item=>{if(!item.taken)item.actor.update?.(time*1000);});
 }

 function followCamera(boatRoot,yaw=boatRoot.rotation.y){
  // A compact elevated rear-quarter view shows the playable channel and
  // both shores. Keep the same world scale; widen the portrait frustum rather
  // than cropping animals/shore out of a landscape camera.
  const portrait=portraitView();
  camera.fovMode=B.Camera.FOVMODE_VERTICAL_FIXED;
  camera.fov=portrait?1.34:.86;
  const back=portrait?11.5:9.9,height=portrait?10.8:9.8;
  const offset=portrait?2.1:4.8;
  applyWaterTheme(followCamera.u??0);
  let look=portrait?6.5:6.4;
  const desired=new B.Vector3(boatRoot.position.x-Math.sin(yaw)*back+Math.cos(yaw)*offset,height,boatRoot.position.z-Math.cos(yaw)*back-Math.sin(yaw)*offset);
  const bridge=pathFrame(.075);
  const boatAlong=(boatRoot.position.x-bridge.x)*bridge.tx+(boatRoot.position.z-bridge.z)*bridge.tz;
  const camAlong=(desired.x-bridge.x)*bridge.tx+(desired.z-bridge.z)*bridge.tz;
  if(boatAlong>-.6&&camAlong<1.2){desired.y=Math.max(desired.y,15.6);look=2.4;}
  const target=boatRoot.position.add(new B.Vector3(Math.sin(yaw)*look-Math.cos(yaw)*.3,.7,Math.cos(yaw)*look+Math.sin(yaw)*.3));
  const snap=followCamera.snap;followCamera.snap=false;
  camera.position=snap?desired.clone():B.Vector3.Lerp(camera.position,desired,.16);
  camera.setTarget(snap?target.clone():B.Vector3.Lerp(camera.getTarget()||target,target,.22));
 }
 followCamera.snap=true;

 function resize(){engine.resize();}
 function render(){scene.render();}
 function dispose(){clearList(hazardMeshes);clearList(pickupMeshes);boat.dispose();kit.dispose?.();bankTex.dispose();forestTex.dispose();templeTex.dispose();savannaTex.dispose();soilTex.dispose();underTex.dispose();shadows?.dispose();skyMaterial.dispose(false,false);scene.dispose();engine.dispose();}

 return {engine,scene,camera,boat,update,followCamera,resize,render,dispose,placeAt,bankHeight,setRoundHazards,getHazards:()=>hazardMeshes,getPickups:()=>pickupMeshes,quality,coarse,bankMetrics};
}
