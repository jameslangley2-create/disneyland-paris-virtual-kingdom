import {CHANNEL_HALF,PICKUPS,pathFrame,rockPattern} from "./route.js";
import {createJungleArtKit,seededRandom} from "../jungle-cruise/scenery-v2-helpers.js";
import {createPropA} from "../jungle-cruise/wildlife-v2-a.js";
import {buildSafariBoat} from "../jungle-cruise/boat-v2.js";

const TAU=Math.PI*2;

export function createSafariWorld(canvas,{quality=1,look=null,studio=null,makeAvatar=null}={}){
 const B=globalThis.BABYLON;if(!B)throw Error("Photo safari requires Babylon.js");
 const coarse=typeof matchMedia==="function"&&matchMedia("(pointer:coarse)").matches;
 if(coarse)quality=Math.min(quality,.65);
 const engine=new B.Engine(canvas,true,{preserveDrawingBuffer:true,antialias:!coarse,adaptToDeviceRatio:false,stencil:true});
 const scene=new B.Scene(engine);
 scene.clearColor=new B.Color4(.46,.7,.74,1);
 scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogDensity=coarse?.006:.008;scene.fogColor=new B.Color3(.42,.6,.48);
 scene.ambientColor=new B.Color3(.28,.32,.22);
 scene.imageProcessingConfiguration.toneMappingEnabled=true;
 scene.imageProcessingConfiguration.toneMappingType=B.ImageProcessingConfiguration.TONEMAPPING_ACES;
 scene.imageProcessingConfiguration.exposure=1.08;scene.imageProcessingConfiguration.contrast=1.1;

 const camera=new B.FreeCamera("safari-cam",new B.Vector3(0,8,-14),scene);
 camera.minZ=.15;camera.maxZ=460;camera.fov=.88;
 const sun=new B.DirectionalLight("jungle-sun",new B.Vector3(-.32,-1,.26),scene);
 sun.position.set(36,74,-18);sun.intensity=1.15;sun.diffuse=new B.Color3(1,.94,.8);
 const hemi=new B.HemisphericLight("jungle-fill",new B.Vector3(0,1,0),scene);
 hemi.intensity=.72;hemi.diffuse=new B.Color3(.82,.92,.96);hemi.groundColor=new B.Color3(.24,.34,.18);
 const shadows=quality>=.9?new B.ShadowGenerator(1024,sun):null;
 if(shadows){shadows.usePercentageCloserFiltering=true;shadows.bias=.002;}

 const kit=createJungleArtKit(scene,{quality,name:"photo-safari-art",seed:19,artDirectionExperiment:true});
 const rng=seededRandom(41);

 function placeAt(u,lat,y=0){const f=pathFrame(u);return {x:f.x+f.nx*lat,z:f.z+f.nz*lat,y,yaw:f.yaw,f};}

 // Layered banks and a continuous river ribbon using the live water colours.
 const S=B.Effect.ShadersStore;
 if(!S.vkJungleV2WaterVertexShader){
  S.vkJungleV2WaterVertexShader="precision highp float; attribute vec3 position; attribute vec2 uv; uniform mat4 worldViewProjection; uniform mat4 world; varying vec3 wp; varying vec2 uvWater; void main(){wp=(world*vec4(position,1.)).xyz;uvWater=uv;gl_Position=worldViewProjection*vec4(position,1.);}";
  S.vkJungleV2WaterFragmentShader="precision highp float; varying vec3 wp; varying vec2 uvWater; uniform float time; uniform vec3 deepColor; uniform vec3 shallowColor; uniform vec3 glintColor; float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1.,0.)),f.x),mix(H(i+vec2(0.,1.)),H(i+vec2(1.,1.)),f.x),f.y);} void main(){vec2 p=wp.xz; float edge=min(uvWater.y,1.-uvWater.y);float s=1.-smoothstep(.01,.32,edge); float n=N(p*.25+vec2(time*.025,-time*.014));float warp=N(p*.63+vec2(-time*.08,time*.035)); float w1=N(vec2(p.x*2.5+warp*2.-time*.38,p.y*5.7+warp*1.4+time*.13)); float w2=N(vec2(p.x*.77+warp*1.4+time*.18,p.y*4.6-warp*2.2-time*.18));float bright=pow(smoothstep(.52,.94,w1),4.)*.13+pow(smoothstep(.60,.94,w2),3.)*.14; float streak=pow(max(0.,sin(p.x*2.4+sin(p.y*1.6+time*.31)*1.8+warp*2.4)*sin(p.y*3.5+p.x*.64-time*.47)),8.)*.123; float sparkle=pow(smoothstep(.70,.99,N(vec2(p.x*7.+time*.67,p.y*11.-time*.19))),6.)*.102; float shore=(1.-smoothstep(.002,.028,edge))*(.025+.045*N(vec2(p.x*4.+time*.36,p.y*3.))); vec3 c=mix(deepColor,shallowColor,s*.48+n*.17);float sh=N(p*.19+vec2(.8,0.))*.15; float shade=(.5+.5*sin(warp*1.4+p.x*.8))*s; c*=.85+sh-.12*shade; vec3 forest=vec3(.075,.22,.105); c=mix(c,forest,shade*.17); float sunpatch=smoothstep(.37,.76,N(p*.21+vec2(2.4,1.7))); c+=glintColor*((bright+streak+sparkle)*(.62+.58*sunpatch)+shore);gl_FragColor=vec4(c,1.);}";
 }
 const waterMat=new B.ShaderMaterial("safari-live-water",scene,{vertex:"vkJungleV2Water",fragment:"vkJungleV2Water"},{attributes:["position","uv"],uniforms:["world","worldViewProjection","time","deepColor","shallowColor","glintColor"]});
 waterMat.backFaceCulling=false;waterMat.setFloat("time",0);
 waterMat.setColor3("deepColor",B.Color3.FromHexString("#08707d"));
 waterMat.setColor3("shallowColor",B.Color3.FromHexString("#39b6ac"));
 waterMat.setColor3("glintColor",B.Color3.FromHexString("#c9f6e2"));
 const bankMat=kit.mat.earth||kit.mat.grass;
 function ribbon(name,rows,cols,place,material){
  const pos=[],idx=[],uv=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){const p=place(i/cols,j/rows);pos.push(p[0],p[1],p[2]);uv.push(i/cols,j/rows*16);}
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i,b=a+cols+1;idx.push(a,b,a+1,a+1,b,b+1);}
  const mesh=new B.Mesh(name,scene),data=new B.VertexData(),normals=[];
  B.VertexData.ComputeNormals(pos,idx,normals);data.positions=pos;data.indices=idx;data.normals=normals;data.uvs=uv;data.applyToMesh(mesh);
  mesh.material=material;mesh.isPickable=false;mesh.receiveShadows=true;return mesh;
 }
 ribbon("safari-water",coarse?90:160,6,(x,u)=>{const f=pathFrame(u),lat=(x*2-1)*(CHANNEL_HALF+1.5);return [f.x+f.nx*lat,-.03,f.z+f.nz*lat];},waterMat);
 ribbon("left-bank",coarse?80:140,7,(q,u)=>{const f=pathFrame(u),lat=-(CHANNEL_HALF-.1+q*18),rise=.12+q*2.6;return [f.x+f.nx*lat,rise,f.z+f.nz*lat];},bankMat);
 ribbon("right-bank",coarse?80:140,7,(q,u)=>{const f=pathFrame(u),lat=CHANNEL_HALF-.1+q*18,rise=.12+q*2.6;return [f.x+f.nx*lat,rise,f.z+f.nz*lat];},bankMat);

 const plantCount=coarse?70:120;
 for(let i=0;i<plantCount;i++){
  const u=i/Math.max(1,plantCount-1),f=pathFrame(u),side=i%2?1:-1;
  const lat=side*(CHANNEL_HALF+2.8+rng()*8);
  const x=f.x+f.nx*lat,z=f.z+f.nz*lat;
  if(u>.78&&i%2===0)kit.hardwood(x,z,.85+rng()*.35,{y:.2});
  else if(i%3===0)kit.palm(x,z,.9+rng()*.4,{y:.15,lean:(rng()-.5)*.2});
  else kit.hardwood(x,z,.8+rng()*.45,{y:.18});
  kit.plant(f.x+f.nx*side*(CHANNEL_HALF+1.2+rng()*1.4),f.z+f.nz*side*(CHANNEL_HALF+1.2+rng()*1.4),1+rng()*.5,{y:.15,type:i%3===0?"fern":i%3===1?"banana":"monstera"});
  kit.plant(f.x+f.nx*side*(CHANNEL_HALF+3.4+rng()*2),f.z+f.nz*side*(CHANNEL_HALF+3.4+rng()*2),.9+rng()*.4,{y:.25,type:"fern"});
  if(i%2===0)kit.hardwood(f.x+f.nx*side*(CHANNEL_HALF+9+rng()*5),f.z+f.nz*side*(CHANNEL_HALF+9+rng()*5),.75+rng()*.3,{y:.3});
  if(!coarse&&i%2===0){const vx=f.x+f.nx*side*(CHANNEL_HALF+2.2),vz=f.z+f.nz*side*(CHANNEL_HALF+2.2);kit.vine([[vx,2.4,vz],[vx+.2,1.6,vz+.1],[vx-.1,.8,vz-.15]]);}
 }

 // Tiki landing
 {
  const p=placeAt(.04,-8.4);
  kit.box("dock",p.x,.16,p.z,4.6,.22,6.2,kit.mat.wood);
  kit.box("hut",p.x-2.2,1.3,p.z,3.2,2.2,3.3,kit.mat.wood);
  kit.cylinder("thatch",p.x-2.2,2.7,p.z,1.1,4.2,.4,kit.mat.thatch,kit.root,10);
  for(const lat of [-6.8,6.9]){
   const t=placeAt(.08,lat);
   kit.cylinder("tiki-post",t.x,1.25,t.z,2.5,.5,.42,kit.mat.wood);
   kit.ellipsoid("tiki-face",t.x,2.65,t.z,.55,.48,.42,kit.mat.woodDark);
  }
 }

 // Temple ruin
 {
  const p=placeAt(.24,-8.2);
  kit.box("temple-base",p.x,.2,p.z+1.2,9.4,.4,4.2,kit.mat.stone);
  for(let i=0;i<6;i++)kit.cylinder("column",p.x+i*1.4-3.5,i===2?1.1:1.8,p.z,i===2?2.2:3.6,.52,.46,kit.mat.stone,kit.root,10);
  kit.box("lintel",p.x,3.7,p.z,7.6,.38,.7,kit.mat.stoneLight);
  kit.box("stair",p.x,.42,p.z+3.1,4.2,.46,1.5,kit.mat.stone);
 }

 // Waterfall
 {
  const p=placeAt(.66,0);
  kit.box("cliff-l",p.x-10,5.8,p.z+7,9,11.5,7,kit.mat.rock);
  kit.box("cliff-r",p.x+10,5.8,p.z+7,9,11.5,7,kit.mat.rockDark);
  kit.box("cliff-top",p.x,12,p.z+7,12,2.8,7,kit.mat.rock);
  const fall=B.MeshBuilder.CreatePlane("waterfall",{width:8.6,height:10.8,sideOrientation:B.Mesh.DOUBLESIDE},scene);
  fall.position.set(p.x,5.4,p.z+3.2);fall.material=kit.mat.foam;fall.isPickable=false;
 }

 // Savanna edge
 {
  const p=placeAt(.86,8.4);
  const grass=B.MeshBuilder.CreateGround("savanna-patch",{width:15,height:16},scene);
  grass.position.set(p.x,.1,p.z);grass.material=kit.mat.sand;grass.isPickable=false;
 }

 kit.finish?.();

 const boat=buildSafariBoat(scene,{look,studio,makeAvatar,quality});
 // Live boat faces +X. The river path faces +Z at yaw 0.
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
 function update(dt,state){
  time+=dt;
  waterMat.setFloat("time",time);
  kit.update?.(time*1000,state);
  if(state?.boat){
   const yaw=state.boat.root.rotation.y;
   boat.update({x:state.boat.root.position.x,y:.02,z:state.boat.root.position.z,heading:yaw-Math.PI/2,steer:(state.steerVisual||0)*100,throttle:state.throttle||0,vx:1.2,vz:0},time*1000,dt);
  }
  hazardMeshes.forEach(item=>item.actor.update?.(time*1000));
  pickupMeshes.forEach(item=>{if(!item.taken)item.actor.update?.(time*1000);});
 }

 function followCamera(boatRoot){
  const yaw=boatRoot.rotation.y,back=8.4,height=5.1;
  const target=boatRoot.position.add(new B.Vector3(Math.sin(yaw)*6.4,1.15,Math.cos(yaw)*6.4));
  const desired=new B.Vector3(boatRoot.position.x-Math.sin(yaw)*back,height,boatRoot.position.z-Math.cos(yaw)*back);
  const snap=followCamera.snap;followCamera.snap=false;
  camera.position=snap?desired.clone():B.Vector3.Lerp(camera.position,desired,.16);
  camera.setTarget(snap?target.clone():B.Vector3.Lerp(camera.getTarget()||target,target,.22));
 }
 followCamera.snap=true;

 function resize(){engine.resize();}
 function render(){scene.render();}
 function dispose(){boat.dispose();kit.dispose?.();shadows?.dispose();scene.dispose();engine.dispose();}

 return {engine,scene,camera,boat,update,followCamera,resize,render,dispose,placeAt,setRoundHazards,getHazards:()=>hazardMeshes,getPickups:()=>pickupMeshes,quality};
}
