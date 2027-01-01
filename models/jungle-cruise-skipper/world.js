import {CHANNEL_HALF,PICKUPS,pathFrame,rockPattern} from "./route.js";

const TAU=Math.PI*2;
const rand=(seed=11)=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

export function createSafariWorld(canvas,{quality=1}={}){
 const B=globalThis.BABYLON;if(!B)throw Error("Photo safari requires Babylon.js");
 const engine=new B.Engine(canvas,true,{preserveDrawingBuffer:true,antialias:true,adaptToDeviceRatio:false,stencil:true});
 engine.setHardwareScalingLevel(Math.max(1,1/quality));
 const scene=new B.Scene(engine);
 scene.clearColor=new B.Color4(.45,.7,.78,1);
 scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogDensity=.0085;scene.fogColor=new B.Color3(.48,.66,.55);
 scene.ambientColor=new B.Color3(.2,.24,.16);
 scene.imageProcessingConfiguration.toneMappingEnabled=true;
 scene.imageProcessingConfiguration.toneMappingType=B.ImageProcessingConfiguration.TONEMAPPING_ACES;
 scene.imageProcessingConfiguration.exposure=1.12;scene.imageProcessingConfiguration.contrast=1.14;

 const camera=new B.FreeCamera("safari-cam",new B.Vector3(0,8,-14),scene);
 camera.minZ=.15;camera.maxZ=460;camera.fov=.88;
 const sun=new B.DirectionalLight("jungle-sun",new B.Vector3(-.32,-1,.26),scene);
 sun.position.set(36,74,-18);sun.intensity=1.12;sun.diffuse=new B.Color3(1,.94,.8);
 const hemi=new B.HemisphericLight("jungle-fill",new B.Vector3(0,1,0),scene);
 hemi.intensity=.68;hemi.diffuse=new B.Color3(.8,.92,.96);hemi.groundColor=new B.Color3(.24,.34,.18);

 const mat=(name,hex,spec=.04,em=0)=>{const m=new B.StandardMaterial("safari-"+name,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor=new B.Color3(spec,spec,spec);m.emissiveColor=m.diffuseColor.scale(em);return m;};
 const tex=(file)=>{
  const t=new B.Texture(new URL("../jungle-cruise/materials/"+file,import.meta.url).href,scene);
  t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=4;return t;
 };
 const mats={
  bank:mat("bank","#6d7a45"),soil:mat("soil","#5a4a32"),sand:mat("sand","#c2ae78"),savanna:mat("savanna","#b7a15a"),
  leaf:[mat("leaf-a","#2d6a32"),mat("leaf-b","#3f7d34"),mat("leaf-c","#24582c"),mat("leaf-d","#5a8a38")],
  bark:mat("bark","#6a4a2c"),palm:mat("palm","#3d7a34"),
  rock:[mat("rock-a","#7d7a68"),mat("rock-b","#6a7058"),mat("rock-c","#8a8470")],
  ruin:mat("ruin","#b7a06a"),ruinDark:mat("ruin-dark","#8a7548"),
  wood:mat("wood","#8a5a32"),thatch:mat("thatch","#c4a05a"),paint:mat("paint","#c45a32"),
  waterFall:mat("fall","#9ad4e8",.2,.18),mist:mat("mist","#e8f4f0",0,.2),
  fuel:mat("fuel","#d24a32",.2,.08),film:mat("film","#e8c85a",.18,.06),
  torch:mat("torch","#ffb14a",.1,.55)
 };
 mats.waterFall.alpha=.86;mats.mist.alpha=.28;mats.mist.disableLighting=true;mats.mist.backFaceCulling=false;
 mats.leaf.forEach(m=>{m.backFaceCulling=false;});
 try{
  mats.bank.diffuseTexture=tex("v2-bank.webp");
  mats.bark.diffuseTexture=tex("v2-bark.webp");
  mats.leaf[0].diffuseTexture=tex("leaf.webp");
  mats.rock[0].diffuseTexture=tex("rock.webp");
  mats.ruin.diffuseTexture=tex("v2-exp-stone.webp");
  mats.wood.diffuseTexture=tex("wood.webp");
  mats.thatch.diffuseTexture=tex("v2-thatch.webp");
  mats.savanna.diffuseTexture=tex("v2-b/savanna-bed.webp");
 }catch{}

 B.Effect.ShadersStore.safariRiverVertexShader="precision highp float;attribute vec3 position;uniform mat4 worldViewProjection;uniform mat4 world;varying vec3 vPos;void main(){vPos=(world*vec4(position,1.)).xyz;gl_Position=worldViewProjection*vec4(position,1.);}";
 B.Effect.ShadersStore.safariRiverFragmentShader="precision highp float;varying vec3 vPos;uniform float time;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}void main(){vec2 p=vPos.xz;float broad=noise(p*.16+vec2(time*.02,-time*.03));float warp=noise(p*.5+vec2(time*.04,-time*.05));float v=noise(vec2(p.x*.8+warp*2.,p.y*3.4+warp-time*.26));float wave=smoothstep(.66,.94,v)*.16;float caust=pow(max(0.,sin(p.x*1.5+sin(p.y*1.2+time*.22)*1.4+warp*2.4)*sin(p.y*1.8+p.x*.55-time*.24)),4.)*.09;vec3 c=mix(vec3(.03,.24,.26),vec3(.14,.5,.4),broad);c+=(wave+caust)*vec3(.58,.84,.64);float fog=clamp(length(vPos.xz)*.0016,0.,.32);c=mix(c,vec3(.48,.64,.56),fog);gl_FragColor=vec4(c,1.);}";
 const riverMat=new B.ShaderMaterial("safari-river",scene,{vertex:"safariRiver",fragment:"safariRiver"},{attributes:["position"],uniforms:["world","worldViewProjection","time"]});
 riverMat.backFaceCulling=false;

 function ribbonMesh(name,rows,cols,place,material){
  const pos=[],idx=[],uv=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){const p=place(i/cols,j/rows);pos.push(p[0],p[1],p[2]);uv.push(i/cols,j/rows*18);}
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i,b=a+cols+1;idx.push(a,b,a+1,a+1,b,b+1);}
  const mesh=new B.Mesh(name,scene),data=new B.VertexData(),normals=[];
  B.VertexData.ComputeNormals(pos,idx,normals);data.positions=pos;data.indices=idx;data.normals=normals;data.uvs=uv;data.applyToMesh(mesh);
  mesh.material=material;mesh.isPickable=false;mesh.receiveShadows=true;return mesh;
 }
 ribbonMesh("safari-water",200,7,(x,u)=>{const f=pathFrame(u),lat=(x*2-1)*(CHANNEL_HALF+1.8);return [f.x+f.nx*lat,-.04,f.z+f.nz*lat];},riverMat);
 ribbonMesh("left-bank",180,8,(q,u)=>{const f=pathFrame(u),lat=-(CHANNEL_HALF-.1+q*20),rise=.16+q*3.1+Math.sin(u*34+q*4)*.16;return [f.x+f.nx*lat,rise,f.z+f.nz*lat];},mats.bank);
 ribbonMesh("right-bank",180,8,(q,u)=>{const f=pathFrame(u),lat=CHANNEL_HALF-.1+q*20,rise=.16+q*3.1+Math.sin(u*30+q*3)*.16;return [f.x+f.nx*lat,rise,f.z+f.nz*lat];},mats.bank);

 const floor=B.MeshBuilder.CreateGround("jungle-floor",{width:280,height:460,subdivisions:2},scene);
 floor.position.set(0,-.6,165);floor.material=mats.bank;floor.isPickable=false;

 const add=(mesh,material,parent=null)=>{mesh.material=material;mesh.isPickable=false;mesh.receiveShadows=true;if(parent)mesh.parent=parent;return mesh;};
 const box=(n,x,y,z,w,h,d,m,p)=>{const q=add(B.MeshBuilder.CreateBox(n,{width:w,height:h,depth:d},scene),m,p);q.position.set(x,y,z);return q;};
 const cyl=(n,x,y,z,h,d,m,p,top=d)=>{const q=add(B.MeshBuilder.CreateCylinder(n,{height:h,diameterBottom:d,diameterTop:top,tessellation:10},scene),m,p);q.position.set(x,y,z);return q;};
 const sph=(n,x,y,z,sx,sy,sz,m,p)=>{const q=add(B.MeshBuilder.CreateSphere(n,{diameter:1,segments:10},scene),m,p);q.position.set(x,y,z);q.scaling.set(sx,sy,sz);return q;};

 function palm(x,z,scale=1,lean=0){
  const root=new B.TransformNode("palm",scene);root.position.set(x,0,z);root.rotation.z=lean;root.scaling.setAll(scale);
  cyl("trunk",0,2.2,0,4.4,.3,mats.bark,root,.16);
  for(let i=0;i<10;i++){
   const leaf=box("frond",0,4.35,0,.34,.07,2.6,mats.leaf[i%4],root);
   leaf.rotation.y=i/10*TAU;leaf.rotation.x=-.68;leaf.position.x=Math.sin(i/10*TAU)*.38;leaf.position.z=Math.cos(i/10*TAU)*.38;
  }
  sph("crown",0,4.25,0,.72,.42,.72,mats.palm,root);
 }
 function canopyTree(x,z,scale=1){
  const root=new B.TransformNode("tree",scene);root.position.set(x,0,z);root.scaling.setAll(scale);
  cyl("bole",0,2.6,0,5.2,.5,mats.bark,root,.32);
  sph("canopy-a",0,5.4,0,2.8,1.7,2.5,mats.leaf[1],root);
  sph("canopy-b",1.05,4.9,.35,1.9,1.25,1.7,mats.leaf[0],root);
  sph("canopy-c",-.95,5.05,-.45,1.8,1.2,1.6,mats.leaf[2],root);
  sph("canopy-d",.2,6.15,-.2,1.5,1.05,1.4,mats.leaf[3],root);
  for(let i=0;i<5;i++){
   const leaf=box("hang",Math.sin(i*1.3)*.7,4.3,Math.cos(i*1.3)*.7,.18,.9,.55,mats.leaf[i%4],root);
   leaf.rotation.z=(i-2)*.18;
  }
 }
 function bush(x,z,s=1){sph("bush",x,.55*s,z,1.35*s,.95*s,1.25*s,mats.leaf[Math.abs(Math.floor(x+z))%4]);}
 function rockMesh(x,y,z,s,tint=0){const r=sph("rock",x,y,z,s,.64*s,.8*s,mats.rock[tint%3]);r.rotation.y=x+z;return r;}

 const rng=rand(311);
 for(let i=0;i<110;i++){
   const u=i/109,f=pathFrame(u),side=i%2?1:-1,lat=side*(CHANNEL_HALF+2.6+rng()*10);
  const savanna=u>.78;
  if(savanna&&i%3===0){
   const root=new B.TransformNode("acacia",scene);root.position.set(f.x+f.nx*lat,0,f.z+f.nz*lat);
   cyl("acacia-trunk",0,1.8,0,3.6,.22,mats.bark,root,.14);
   sph("acacia-top",0,3.7,0,2.6,.45,2.4,mats.leaf[3],root);
  }else if(i%2)palm(f.x+f.nx*lat,f.z+f.nz*lat,.95+rng()*.7,(rng()-.5)*.18);
  else canopyTree(f.x+f.nx*lat,f.z+f.nz*lat,.9+rng()*.55);
  canopyTree(f.x+f.nx*side*(CHANNEL_HALF+7+rng()*6),f.z+f.nz*side*(CHANNEL_HALF+7+rng()*6),.7+rng()*.4);
  bush(f.x+f.nx*side*(CHANNEL_HALF+1.4+rng()*2.2),f.z+f.nz*side*(CHANNEL_HALF+1.4+rng()*2.2),.85+rng()*.55);
  if(i%2===0)bush(f.x+f.nx*side*(CHANNEL_HALF+3.4+rng()*2),f.z+f.nz*side*(CHANNEL_HALF+3.4+rng()*2),1.05+rng()*.4);
  if(i%4===0)rockMesh(f.x+f.nx*side*(CHANNEL_HALF+.7),.32,f.z+f.nz*side*(CHANNEL_HALF+.7),.55+rng()*.4,i);
 }

 function placeAt(u,lat,y=0){const f=pathFrame(u);return {x:f.x+f.nx*lat,z:f.z+f.nz*lat,y,yaw:f.yaw,f};}

 // Tiki island
 {
  const p=placeAt(.04,-8.2);
  box("dock",p.x,.18,p.z,4.4,.22,6.6,mats.wood).rotation.y=p.yaw;
  box("hut",p.x-2.4,1.35,p.z,3.3,2.3,3.5,mats.wood);
  const roof=box("hut-roof",p.x-2.4,2.7,p.z,4.1,.28,4.2,mats.thatch);roof.rotation.z=.08;
  box("hut-roof-b",p.x-2.4,3.15,p.z,3.2,.22,3.3,mats.thatch);
  for(const dz of [-2.6,2.6])cyl("dock-post",p.x+Math.cos(p.yaw)*dz,.7,p.z-Math.sin(p.yaw)*dz,1.4,.16,mats.bark);
  for(const lat of [-7.2,7.4]){
   const t=placeAt(.08,lat);
   cyl("tiki",t.x,1.3,t.z,2.6,.55,mats.wood);
   sph("tiki-head",t.x,2.7,t.z,.7,.55,.55,mats.paint);
   cyl("torch",t.x+.7,1.1,t.z,.9,.08,mats.bark);
   sph("flame",t.x+.7,1.65,t.z,.16,.22,.16,mats.torch);
  }
 }

 // Temple ruin
 {
  const p=placeAt(.24,-8.1);
  for(let i=0;i<6;i++){
   const col=cyl("column",p.x+i*1.45-3.4,i===2?1.15:1.85,p.z,i===2?2.3:3.7,.58,mats.ruin,null,.5);
   col.rotation.z=(i-2.5)*.05;
  }
  box("temple-base",p.x,.22,p.z+1.5,10,.42,4.4,mats.ruinDark);
  box("lintel",p.x,3.75,p.z,8,.42,.75,mats.ruin);
  box("stair",p.x,.48,p.z+3.3,4.4,.52,1.7,mats.ruin);
  sph("idol",p.x,1.55,p.z+1.25,1.15,1.7,.95,mats.ruinDark);
 }

 // Hippo pool reeds
 {
  for(let i=0;i<18;i++){
   const p=placeAt(.42+(i%6)*.012,(i%2?1:-1)*(5.4+(i%3)*.3));
   cyl("reed",p.x,.7,p.z,1.4,.06,mats.leaf[2]);
  }
 }

 // Waterfall
 {
  const p=placeAt(.66,0);
  box("cliff-l",p.x-11,6.2,p.z+7,11,12.4,8,mats.rock[1]);
  box("cliff-r",p.x+11,6.2,p.z+7,11,12.4,8,mats.rock[0]);
  box("cliff-top",p.x,12.4,p.z+7,13,3.1,8,mats.rock[2]);
  const fall=B.MeshBuilder.CreatePlane("waterfall",{width:9.4,height:11.6,sideOrientation:B.Mesh.DOUBLESIDE},scene);
  fall.position.set(p.x,5.7,p.z+3.4);fall.material=mats.waterFall;fall.isPickable=false;
  const fall2=fall.clone("waterfall-2");fall2.position.z+=.16;
  sph("mist",p.x,1.5,p.z+3.1,7.2,2.3,4.1,mats.mist);
 }

 // Savanna bank
 {
  const p=placeAt(.86,8.6);
  const grass=B.MeshBuilder.CreateGround("savanna-patch",{width:16,height:18},scene);
  grass.position.set(p.x,.12,p.z);grass.material=mats.savanna;grass.isPickable=false;
  box("termite",p.x+2,.7,p.z+1,.7,1.4,.7,mats.soil);
 }

 const spray=new B.ParticleSystem("fall-spray",420,scene);
 const puffTex=new B.DynamicTexture("spray-tex",{width:32,height:32},scene,false);
 const pc=puffTex.getContext();const g=pc.createRadialGradient(16,16,1,16,16,15);g.addColorStop(0,"rgba(255,255,255,.9)");g.addColorStop(1,"rgba(180,220,230,0)");pc.fillStyle=g;pc.fillRect(0,0,32,32);puffTex.update();
 spray.particleTexture=puffTex;
 const fallPos=placeAt(.66,0);spray.emitter=new B.Vector3(fallPos.x,1.2,fallPos.z+3.2);
 spray.minEmitBox=new B.Vector3(-3.4,0,-.4);spray.maxEmitBox=new B.Vector3(3.4,.4,.4);
 spray.color1=new B.Color4(.85,.95,1,.45);spray.color2=new B.Color4(.7,.88,.9,.2);
 spray.minSize=.12;spray.maxSize=.4;spray.minLifeTime=.4;spray.maxLifeTime=1.1;
 spray.emitRate=40;spray.direction1=new B.Vector3(-.4,1.2,-.2);spray.direction2=new B.Vector3(.4,2.2,.4);
 spray.minEmitPower=.4;spray.maxEmitPower=1.4;spray.updateSpeed=.02;spray.start();

 let hazardMeshes=[],pickupMeshes=[];
 function clearList(list){list.forEach(item=>item.mesh.dispose());list.length=0;}
 function setRoundHazards(round){
  clearList(hazardMeshes);clearList(pickupMeshes);
  rockPattern(round,round).forEach((rock,i)=>{
   const p=placeAt(rock.u,rock.lat,.12);
   const mesh=rockMesh(p.x,.28,p.z,rock.r*1.15,i+round);
   hazardMeshes.push({...rock,mesh,x:p.x,z:p.z,hitUntil:0});
  });
  PICKUPS.forEach(item=>{
   const p=placeAt(item.u,item.lat,.2);
   const root=new B.TransformNode(item.id,scene);root.position.set(p.x,.28,p.z);
   if(item.kind==="fuel"){
    cyl("can",0,0,0,.55,.38,mats.fuel,root);
    box("cap",0,.32,0,.16,.08,.16,mats.rock[0],root);
   }else{
    cyl("roll",0,0,0,.28,.42,mats.film,root).rotation.z=Math.PI/2;
   }
   pickupMeshes.push({...item,mesh:root,x:p.x,z:p.z,taken:false});
  });
 }

 let time=0;
 function update(dt,state){
  time+=dt;riverMat.setFloat("time",time);
  if(state?.boat){
   state.boat.root.position.y=Math.sin(time*2.1)*.045;
   state.boat.wheel.rotation.z=-(state.steerVisual||0)*.8;
   state.boat.wake.scaling.x=1+Math.sin(time*6)*.05;
  }
  pickupMeshes.forEach((item,i)=>{
   if(item.taken)return;
   item.mesh.position.y=.28+Math.sin(time*2.4+i)*.08;
   item.mesh.rotation.y=time*.8;
  });
 }

 function followCamera(boat){
  const yaw=boat.rotation.y,back=6.3,height=4.15;
  const target=boat.position.add(new B.Vector3(Math.sin(yaw)*5.4,1.15,Math.cos(yaw)*5.4));
  const desired=new B.Vector3(boat.position.x-Math.sin(yaw)*back,height+boat.position.y,boat.position.z-Math.cos(yaw)*back);
  const snap=followCamera.snap;followCamera.snap=false;
  camera.position=snap?desired.clone():B.Vector3.Lerp(camera.position,desired,.16);
  camera.setTarget(snap?target.clone():B.Vector3.Lerp(camera.getTarget()||target,target,.22));
 }
 followCamera.snap=true;

 function instanceAsset(template,name,x,z,yaw,scale){
  const B=globalThis.BABYLON,root=new B.TransformNode(name,scene);
  root.position.set(x,0,z);root.rotation.y=yaw;root.scaling.setAll(scale);
  template.getChildMeshes().forEach((mesh,i)=>{
   if(!mesh.getTotalVertices||mesh.getTotalVertices()===0)return;
   const inst=mesh.createInstance(name+"-"+i);
   inst.parent=root;inst.position.copyFrom(mesh.position);inst.rotation.copyFrom(mesh.rotation);inst.scaling.copyFrom(mesh.scaling);
   inst.isPickable=false;
  });
  return root;
 }
 function plantGlb(assets){
  if(!assets)return;
  const rng2=rand(77);
  for(let i=0;i<56;i++){
   const u=i/55,f=pathFrame(u),side=i%2?1:-1;
   const lat=side*(CHANNEL_HALF+3.2+rng2()*8);
   const template=u>.8?assets.palm:i%3?assets["jungle-tree"]:assets.palm;
   if(!template)continue;
   instanceAsset(template,"plant-"+i,f.x+f.nx*lat,f.z+f.nz*lat,rng2()*TAU,.9+rng2()*.4);
  }
  if(assets.tiki){
   for(const [u,lat] of [[.05,-6.6],[.07,6.8],[.11,-6.9]]){
    const p=placeAt(u,lat);
    instanceAsset(assets.tiki,"tiki-glb-"+u,p.x,p.z,p.yaw+(lat>0?Math.PI:0),1.15);
   }
  }
  Object.values(assets).forEach(template=>{if(template)template.setEnabled(false);});
 }

 function resize(){engine.resize();}
 function render(){scene.render();}
 function dispose(){spray.dispose();scene.dispose();engine.dispose();}

 return {engine,scene,camera,update,followCamera,resize,render,dispose,placeAt,setRoundHazards,plantGlb,getHazards:()=>hazardMeshes,getPickups:()=>pickupMeshes,mats};
}
