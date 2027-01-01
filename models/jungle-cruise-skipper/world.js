import {CHANNEL_HALF,JOURNAL_PAGES,OBSTACLES,PATH_POINTS,SCENES,WILDLIFE,pathFrame,samplePath} from "./route.js";

const TAU=Math.PI*2;
const rand=(seed=11)=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

export function createSkipperWorld(canvas,{quality=1}={}){
 const B=globalThis.BABYLON;if(!B)throw Error("Skipper demo requires Babylon.js");
 const engine=new B.Engine(canvas,true,{preserveDrawingBuffer:true,antialias:true,adaptToDeviceRatio:false,stencil:true});
 engine.setHardwareScalingLevel(Math.max(1,1/quality));
 const scene=new B.Scene(engine);
 scene.clearColor=new B.Color4(.42,.68,.78,1);
 scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogDensity=.011;scene.fogColor=new B.Color3(.42,.62,.52);
 scene.ambientColor=new B.Color3(.18,.22,.16);
 scene.imageProcessingConfiguration.toneMappingEnabled=true;
 scene.imageProcessingConfiguration.toneMappingType=B.ImageProcessingConfiguration.TONEMAPPING_ACES;
 scene.imageProcessingConfiguration.exposure=1.08;scene.imageProcessingConfiguration.contrast=1.12;

 const camera=new B.FreeCamera("skipper-cam",new B.Vector3(0,6,-12),scene);
 camera.minZ=.15;camera.maxZ=420;camera.fov=.92;
 const sun=new B.DirectionalLight("jungle-sun",new B.Vector3(-.35,-1,.28),scene);
 sun.position.set(40,70,-20);sun.intensity=1.05;sun.diffuse=new B.Color3(1,.93,.78);
 const hemi=new B.HemisphericLight("jungle-fill",new B.Vector3(0,1,0),scene);
 hemi.intensity=.62;hemi.diffuse=new B.Color3(.78,.9,.95);hemi.groundColor=new B.Color3(.22,.32,.18);
 const grottoLight=new B.PointLight("grotto-glow",new B.Vector3(0,6,308),scene);
 grottoLight.intensity=.55;grottoLight.diffuse=new B.Color3(.55,.85,.8);grottoLight.range=40;

 const mat=(name,hex,spec=.04,em=0)=>{const m=new B.StandardMaterial("skipper-"+name,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor=new B.Color3(spec,spec,spec);m.emissiveColor=m.diffuseColor.scale(em);return m;};
 const mats={
  bank:mat("bank","#6d7a45"),soil:mat("soil","#5a4a32"),sand:mat("sand","#c2ae78"),
  leaf:[mat("leaf-a","#2d6a32"),mat("leaf-b","#3f7d34"),mat("leaf-c","#24582c"),mat("leaf-d","#5a8a38")],
  bark:mat("bark","#6a4a2c"),palm:mat("palm","#3d7a34"),
  rock:[mat("rock-a","#7d7a68"),mat("rock-b","#6a7058"),mat("rock-c","#8a8470")],
  ruin:mat("ruin","#b7a06a"),ruinDark:mat("ruin-dark","#8a7548"),
  wood:mat("wood","#8a5a32"),thatch:mat("thatch","#c4a05a"),canvas:mat("tent","#d8c48a"),
  hide:mat("hide","#6b6a58"),hippo:mat("hippo","#6d6a72"),croc:mat("croc","#3f5a32"),
  elephant:mat("elephant","#8a8680"),gorilla:mat("gorilla","#2c2a28"),silver:mat("silver","#8a8680"),
  bird:mat("bird","#d24a3a"),egret:mat("egret","#f2efe4"),frog:mat("frog","#e0c03a"),
  ivory:mat("ivory","#f0e2c0"),eye:mat("eye","#1c1814",.3),waterFall:mat("fall","#9ad4e8",.2,.18),
  mist:mat("mist","#e8f4f0",0,.2),dock:mat("dock","#9a7040")
 };
 mats.waterFall.alpha=.88;mats.waterFall.emissiveColor=B.Color3.FromHexString("#7ec8dc");mats.mist.alpha=.28;mats.mist.disableLighting=true;mats.mist.backFaceCulling=false;
 mats.leaf.forEach(m=>{m.backFaceCulling=false;});

 const tex=(w,h,paint)=>{const t=new B.DynamicTexture("skipper-tex-"+Math.random(),{width:w,height:h},scene,false);paint(t.getContext(),w,h);t.update();t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;return t;};
 const bankTex=tex(256,256,(c,w,h)=>{const r=rand(91);c.fillStyle="#6f7d48";c.fillRect(0,0,w,h);for(let i=0;i<1800;i++){c.fillStyle=r()>.5?"rgba(48,70,32,.25)":"rgba(180,170,90,.18)";c.fillRect(r()*w,r()*h,1+r()*3,1+r()*2);}});
 mats.bank.diffuseTexture=bankTex;mats.soil.diffuseTexture=bankTex;
 const barkTex=tex(64,128,(c,w,h)=>{c.fillStyle="#6a4a2c";c.fillRect(0,0,w,h);for(let x=0;x<w;x+=6){c.fillStyle=x%12?"#5a3c22":"#7a5834";c.fillRect(x,0,3,h);}});
 mats.bark.diffuseTexture=barkTex;

 B.Effect.ShadersStore.skipperRiverVertexShader="precision highp float;attribute vec3 position;uniform mat4 worldViewProjection;uniform mat4 world;varying vec3 vPos;void main(){vPos=(world*vec4(position,1.)).xyz;gl_Position=worldViewProjection*vec4(position,1.);}";
 B.Effect.ShadersStore.skipperRiverFragmentShader="precision highp float;varying vec3 vPos;uniform float time;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}void main(){vec2 p=vPos.xz;float broad=noise(p*.18+vec2(time*.02,-time*.03));float warp=noise(p*.55+vec2(time*.04,-time*.05));float v=noise(vec2(p.x*.8+warp*2.,p.y*3.6+warp-time*.28));float wave=smoothstep(.68,.94,v)*.14;float caust=pow(max(0.,sin(p.x*1.6+sin(p.y*1.3+time*.22)*1.4+warp*2.6)*sin(p.y*1.9+p.x*.6-time*.26)),4.)*.08;vec3 c=mix(vec3(.03,.22,.24),vec3(.12,.46,.38),broad);c+=(wave+caust)*vec3(.55,.82,.62);float fog=clamp(length(vPos.xz)*.0018,0.,.35);c=mix(c,vec3(.45,.62,.55),fog);gl_FragColor=vec4(c,1.);}";
 const riverMat=new B.ShaderMaterial("skipper-river",scene,{vertex:"skipperRiver",fragment:"skipperRiver"},{attributes:["position"],uniforms:["world","worldViewProjection","time"]});
 riverMat.backFaceCulling=false;
 function waterRibbon(){
  const pos=[],idx=[],uv=[],rows=180,cols=6;
  for(let j=0;j<=rows;j++){
   const u=j/rows,f=pathFrame(u);
   for(let i=0;i<=cols;i++){
    const lat=((i/cols)*2-1)*(CHANNEL_HALF+1.6);
    pos.push(f.x+f.nx*lat,-.04,f.z+f.nz*lat);uv.push(i/cols,u*22);
   }
  }
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i,b=a+cols+1;idx.push(a,b,a+1,a+1,b,b+1);}
  const mesh=new B.Mesh("skipper-water",scene),data=new B.VertexData(),normals=[];
  B.VertexData.ComputeNormals(pos,idx,normals);data.positions=pos;data.indices=idx;data.normals=normals;data.uvs=uv;data.applyToMesh(mesh);
  mesh.material=riverMat;mesh.isPickable=false;return mesh;
 }
 waterRibbon();

 const add=(mesh,material,parent=null)=>{mesh.material=material;mesh.isPickable=false;mesh.receiveShadows=true;if(parent)mesh.parent=parent;return mesh;};
 const box=(n,x,y,z,w,h,d,m,p)=>{const q=add(B.MeshBuilder.CreateBox(n,{width:w,height:h,depth:d},scene),m,p);q.position.set(x,y,z);return q;};
 const cyl=(n,x,y,z,h,d,m,p,top=d)=>{const q=add(B.MeshBuilder.CreateCylinder(n,{height:h,diameterBottom:d,diameterTop:top,tessellation:10},scene),m,p);q.position.set(x,y,z);return q;};
 const sph=(n,x,y,z,sx,sy,sz,m,p)=>{const q=add(B.MeshBuilder.CreateSphere(n,{diameter:1,segments:10},scene),m,p);q.position.set(x,y,z);q.scaling.set(sx,sy,sz);return q;};

 function ribbon(name,side){
  const pos=[],idx=[],uv=[],rows=160,cols=8;
  for(let j=0;j<=rows;j++){
   const u=j/rows,f=pathFrame(u);
   for(let i=0;i<=cols;i++){
    const q=i/cols,lat=side*(CHANNEL_HALF-0.15+q*18),rise=.18+q*2.8+Math.sin(u*36+i)*.18;
    pos.push(f.x+f.nx*lat,rise,f.z+f.nz*lat);uv.push(q,u*18);
   }
  }
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i,b=a+cols+1;if(side<0)idx.push(a,b,a+1,a+1,b,b+1);else idx.push(a,a+1,b,a+1,b+1,b);}
  const mesh=new B.Mesh(name,scene),data=new B.VertexData(),normals=[];
  B.VertexData.ComputeNormals(pos,idx,normals);data.positions=pos;data.indices=idx;data.normals=normals;data.uvs=uv;data.applyToMesh(mesh);
  mesh.material=mats.bank;mesh.isPickable=false;mesh.receiveShadows=true;return mesh;
 }
 ribbon("left-bank",-1);ribbon("right-bank",1);

 const floor=B.MeshBuilder.CreateGround("jungle-floor",{width:260,height:420,subdivisions:2},scene);
 floor.position.set(0,-.55,150);floor.material=mats.bank;floor.isPickable=false;

 function palm(x,z,scale=1,lean=0){
  const root=new B.TransformNode("palm",scene);root.position.set(x,0,z);root.rotation.z=lean;root.scaling.setAll(scale);
  cyl("trunk",0,2.1,0,4.2,.28,mats.bark,root,.16);
  for(let i=0;i<9;i++){
   const leaf=box("frond",0,4.2,0,.38,.08,2.4,mats.leaf[i%4],root);
   leaf.rotation.y=i/9*TAU;leaf.rotation.x=-.72;leaf.position.x=Math.sin(i/9*TAU)*.35;leaf.position.z=Math.cos(i/9*TAU)*.35;
  }
  sph("crown",0,4.15,0,.7,.45,.7,mats.palm,root);
  return root;
 }
 function bush(x,z,s=1){
  sph("bush",x,.55*s,z,1.3*s,.9*s,1.2*s,mats.leaf[Math.abs(Math.floor(x+z))%4]);
 }
 function rock(x,y,z,s,tint=0){
  const r=sph("rock",x,y,z,s,.62*s,.78*s,mats.rock[tint%3]);r.rotation.y=x+z;return r;
 }

 const rng=rand(204);
 for(let i=0;i<140;i++){
  const u=i/139,f=pathFrame(u),side=i%2?1:-1,lat=side*(CHANNEL_HALF+2.4+rng()*9);
  palm(f.x+f.nx*lat,f.z+f.nz*lat,.85+rng()*.7,(rng()-.5)*.16);
  bush(f.x+f.nx*side*(CHANNEL_HALF+1.3+rng()*2),f.z+f.nz*side*(CHANNEL_HALF+1.3+rng()*2),.75+rng()*.55);
  if(i%2===0)bush(f.x+f.nx*side*(CHANNEL_HALF+4+rng()*5),f.z+f.nz*side*(CHANNEL_HALF+4+rng()*5),1+rng()*.6);
  if(i%3===0)rock(f.x+f.nx*side*(CHANNEL_HALF+.8),.35,f.z+f.nz*side*(CHANNEL_HALF+.8),.65+rng()*.55,i);
 }

 function placeAt(u,lat,y=0){const f=pathFrame(u);return {x:f.x+f.nx*lat,z:f.z+f.nz*lat,y,yaw:f.yaw,f};}

 // Dock
 {
  const p=placeAt(0.01,-7.4);
  box("dock",p.x,.18,p.z,4.2,.22,6.4,mats.dock).rotation.y=p.yaw;
  for(const dz of [-2.4,2.4])cyl("post",p.x+Math.cos(p.yaw)*dz,.7,p.z-Math.sin(p.yaw)*dz,1.4,.18,mats.bark);
  box("hut",p.x-2.2,1.3,p.z,3.2,2.2,3.4,mats.wood);
  const roof=cyl("hut-roof",p.x-2.2,2.7,p.z,1.1,4.2,mats.thatch,null,0.2);roof.rotation.z=0;
 }

 // Temple ruins
 {
  const p=placeAt(0.14,-7.4);
  for(let i=0;i<5;i++){
   const col=cyl("column",p.x+i*1.5-3,.05+ (i===2?1.1:1.8),p.z,i===2?2.2:3.6,.55,mats.ruin,null,.48);
   col.rotation.z=(i-2)*.04;
  }
  box("temple-base",p.x,0.2,p.z+1.4,9.2,.4,4.2,mats.ruinDark);
  box("lintel",p.x,3.7,p.z,7.4,.4,.7,mats.ruin);
  box("stair",p.x,0.45,p.z+3.2,4.2,.5,1.6,mats.ruin);
  sph("idol",p.x,1.5,p.z+1.2,1.1,1.6,.9,mats.ruinDark);
 }

 // Hippo pool markers
 {
  const p=placeAt(0.31,8.4);
  sph("bank-hippo",p.x,.55,p.z,2.1,1.1,1.5,mats.hippo);
  sph("bank-hippo-head",p.x+1.1,.7,p.z+.2,.9,.7,.8,mats.hippo);
 }

 // Elephant bathing
 {
  function elephant(u,lat,scale=1){
   const p=placeAt(u,lat),root=new B.TransformNode("elephant",scene);root.position.set(p.x,0,p.z);root.rotation.y=p.yaw+(lat>0?Math.PI:0);root.scaling.setAll(scale);
   sph("body",0,1.5,0,2.2,1.7,2.8,mats.elephant,root);
   sph("head",0,1.9,1.5,1.3,1.2,1.3,mats.elephant,root);
   cyl("trunk",0,1.1,2.3,1.6,.28,mats.elephant,root,.16).rotation.x=.7;
   sph("ear-l",-.85,2.05,1.35,.15,1.1,.9,mats.elephant,root);sph("ear-r",.85,2.05,1.35,.15,1.1,.9,mats.elephant,root);
   for(const [x,z] of [[-.6,-.7],[.6,-.7],[-.6,.7],[.6,.7]])cyl("leg",x,.55,z,1.1,.38,mats.elephant,root);
   cyl("tusk-l",-.22,1.45,2.05,.7,.08,mats.ivory,root).rotation.x=1.1;
   cyl("tusk-r",.22,1.45,2.05,.7,.08,mats.ivory,root).rotation.x=1.1;
   return root;
  }
  elephant(0.45,-7.1,1.05);elephant(0.48,-8.0,.78);
  const pool=placeAt(0.46,-6.2);
  const puddle=B.MeshBuilder.CreateDisc("bath-pool",{radius:3.4,tessellation:20},scene);puddle.rotation.x=Math.PI/2;puddle.position.set(pool.x,.06,pool.z);puddle.material=riverMat;puddle.isPickable=false;
 }

 // Gorilla camp
 {
  const p=placeAt(0.62,-7.3);
  function tent(x,z,tilt){const t=box("tent",x,1.05,z,2.4,1.8,2.6,mats.canvas);t.rotation.z=tilt;const pole=cyl("pole",x,1.3,z,2.4,.08,mats.bark);}
  tent(p.x,p.z,.35);tent(p.x+3.1,p.z+1.2,-.5);tent(p.x-2.6,p.z+.6,.7);
  box("crate",p.x+1.2,.4,p.z+2.2,.8,.7,.8,mats.wood);
  box("crate2",p.x-1.4,.35,p.z+2.4,.7,.6,.7,mats.wood);
  function gorilla(u,lat,silver=false){
   const q=placeAt(u,lat),root=new B.TransformNode("gorilla",scene);root.position.set(q.x,0,q.z);root.rotation.y=q.yaw+(lat>0?Math.PI:0);
   sph("g-body",0,1.15,0,1.3,1.4,1.1,silver?mats.silver:mats.gorilla,root);
   sph("g-head",0,2.05,.25,.7,.7,.7,mats.gorilla,root);
   sph("g-arm-l",-.75,1.1,.2,.35,1.1,.35,mats.gorilla,root);sph("g-arm-r",.75,1.1,.2,.35,1.1,.35,mats.gorilla,root);
   return root;
  }
  gorilla(0.61,-6.9,true);gorilla(0.635,-8.0,false);
 }

 // Waterfall and grotto
 const fallsRoot=new B.TransformNode("falls",scene);
 {
  const p=placeAt(0.88,0);
  box("cliff-l",p.x-10,6,p.z+8,10,12,8,mats.rock[1],fallsRoot);
  box("cliff-r",p.x+10,6,p.z+8,10,12,8,mats.rock[0],fallsRoot);
  box("cliff-top",p.x,12.2,p.z+8,12,3,8,mats.rock[2],fallsRoot);
  const fall=B.MeshBuilder.CreatePlane("waterfall",{width:9.2,height:11.4,sideOrientation:B.Mesh.DOUBLESIDE},scene);
  fall.parent=fallsRoot;fall.position.set(p.x,5.6,p.z+3.6);fall.rotation.y=p.f?0:0;fall.material=mats.waterFall;fall.isPickable=false;
  const fall2=fall.clone("waterfall-2");fall2.position.z+=.18;fall2.scaling.x=1.02;
  sph("mist",p.x,1.4,p.z+3.2,7,2.2,4,mats.mist,fallsRoot);
  const grotto=placeAt(0.97,0);
  box("grotto-left",grotto.x+grotto.f.nx*-9,4.2,grotto.z+grotto.f.nz*-9,3.2,8.4,16,mats.rock[1]).rotation.y=grotto.yaw;
  box("grotto-right",grotto.x+grotto.f.nx*9,4.2,grotto.z+grotto.f.nz*9,3.2,8.4,16,mats.rock[0]).rotation.y=grotto.yaw;
  box("grotto-back",grotto.x+grotto.f.tx*12,4.6,grotto.z+grotto.f.tz*12,16,9.2,3.2,mats.rock[2]).rotation.y=grotto.yaw;
  sph("grotto-pool-glow",grotto.x,0.12,grotto.z,7,.16,7,mats.waterFall);
 }

 const obstacleMeshes=OBSTACLES.map((o,i)=>{
  const p=placeAt(o.u,o.lat,.12);let mesh;
  if(o.kind==="rock")mesh=rock(p.x,.28,p.z,o.r*1.15,i);
  else if(o.kind==="log"){mesh=cyl("log-"+o.id,p.x,.22,p.z,.38,o.r*1.7,mats.bark);mesh.rotation.z=Math.PI/2;mesh.rotation.y=p.yaw+.4;}
  else{
   const root=new B.TransformNode("croc-"+o.id,scene);root.position.set(p.x,.12,p.z);root.rotation.y=p.yaw;
   sph("croc-body",0,.12,0,.55,.28,1.5,mats.croc,root);
   sph("croc-head",0,.14,.85,.32,.2,.5,mats.croc,root);
   mesh=root;
  }
  return {def:o,mesh,hit:false};
 });

 const wildlifeMeshes=WILDLIFE.map(animal=>{
  const p=placeAt(animal.u,animal.lat,0),root=new B.TransformNode("wild-"+animal.id,scene);
  root.position.set(p.x,0,p.z);root.rotation.y=p.yaw+(animal.lat>0?Math.PI:0);
  const rare=animal.rare;
  if(animal.id.includes("ibis")||animal.id.includes("egret")||animal.id.includes("hornbill")||animal.id.includes("kingfisher")){
   const body=sph("bird-body",0,1.4,0,.28,.22,.4,animal.id.includes("egret")?mats.egret:mats.bird,root);
   sph("bird-head",0,1.62,.22,.16,.16,.16,animal.id.includes("egret")?mats.egret:mats.bird,root);
   cyl("bird-leg",0,.7,0,1.3,.05,mats.bark,root);
   body.metadata={wildlife:animal.id};
  }else if(animal.id.includes("macaque")){
   sph("monkey",0,1.3,0,.45,.55,.4,mats.hide,root);sph("monkey-head",0,1.75,.1,.28,.28,.28,mats.hide,root);
  }else if(animal.id.includes("hippo")){
   sph("photo-hippo",0,.5,0,1.6,.8,1.2,mats.hippo,root);
  }else if(animal.id.includes("croc")){
   sph("photo-croc",0,.2,0,.5,.25,1.4,mats.croc,root);
  }else if(animal.id.includes("elephant")){
   sph("photo-ele",0,1.4,0,1.5,1.2,1.9,mats.elephant,root);
  }else if(animal.id.includes("gorilla")){
   sph("photo-gor",0,1.1,0,1.1,1.2,1,mats.silver,root);
  }else if(animal.id.includes("frog")){
   sph("frog",0,.25,0,.28,.18,.32,mats.frog,root);
  }
  root.getChildMeshes().forEach(m=>{m.isPickable=true;m.metadata={wildlife:animal.id};});
  if(rare){
   const glow=sph("rare-"+animal.id,0,2.3,0,.18,.18,.18,mat("rare-"+animal.id,"#ffe08a",.1,.55),root);
   glow.material.alpha=.85;
  }
  return {animal,root};
 });

 const hippoActors=[];
 function ensureHippos(plan){
  if(hippoActors.length)return hippoActors;
  plan.forEach((win,i)=>{
   const root=new B.TransformNode("surf-hippo-"+win.id,scene);
   sph("h-body",0,0,0,2.3,1.15,1.8,mats.hippo,root);
   sph("h-head",0,.35,1.05,1.25,.85,1.1,mats.hippo,root);
   sph("h-ear-l",-.35,.7,.7,.18,.22,.12,mats.hippo,root);sph("h-ear-r",.35,.7,.7,.18,.22,.12,mats.hippo,root);
   root.setEnabled(false);hippoActors.push({win,root,phase:"idle"});
  });
  return hippoActors;
 }

 const spray=new B.ParticleSystem("fall-spray",400,scene);
 spray.particleTexture=tex(32,32,(c,w,h)=>{const g=c.createRadialGradient(16,16,1,16,16,15);g.addColorStop(0,"rgba(255,255,255,.9)");g.addColorStop(1,"rgba(180,220,230,0)");c.fillStyle=g;c.fillRect(0,0,w,h);});
 const fallPos=placeAt(0.88,0);spray.emitter=new B.Vector3(fallPos.x,1.2,fallPos.z+3.4);
 spray.minEmitBox=new B.Vector3(-3.4,0,-.4);spray.maxEmitBox=new B.Vector3(3.4,.4,.4);
 spray.color1=new B.Color4(.85,.95,1,.45);spray.color2=new B.Color4(.7,.88,.9,.2);
 spray.minSize=.12;spray.maxSize=.38;spray.minLifeTime=.4;spray.maxLifeTime=1.1;
 spray.emitRate=80;spray.direction1=new B.Vector3(-.4,1.2,-.2);spray.direction2=new B.Vector3(.4,2.2,.4);
 spray.minEmitPower=.4;spray.maxEmitPower=1.4;spray.updateSpeed=.02;spray.start();

 let time=0;
 function update(dt,state){
  time+=dt;riverMat.setFloat("time",time);
  if(state?.boat){
   const bob=Math.sin(time*2.1)*.04+(state.rock||0);
   state.boat.root.position.y=bob;
   state.boat.wheel.rotation.z=-(state.steerVisual||0)*.8;
   state.boat.wake.scaling.x=1+Math.sin(time*6)*.05;
  }
  hippoActors.forEach(actor=>{
   if(!actor.root.isEnabled())return;
   actor.root.position.y=-.55+Math.min(1,actor.rise||0)*1.05+Math.sin(time*3)*.04;
  });
  wildlifeMeshes.forEach((w,i)=>{w.root.position.y=Math.sin(time*1.4+i)*.04;});
 }

 function followCamera(boat,lookLat=0){
  const yaw=boat.rotation.y,back=5.4,height=2.55;
  const target=boat.position.add(new B.Vector3(Math.sin(yaw)*4.4,1.15,Math.cos(yaw)*4.4));
  const desired=new B.Vector3(boat.position.x-Math.sin(yaw)*back+lookLat,height+boat.position.y,boat.position.z-Math.cos(yaw)*back);
  const snap=followCamera.snap;followCamera.snap=false;
  camera.position=snap?desired.clone():B.Vector3.Lerp(camera.position,desired,.18);
  camera.setTarget(snap?target.clone():B.Vector3.Lerp(camera.getTarget()||target,target,.24));
 }
 followCamera.snap=true;

 function resize(){engine.resize();}
 function render(){scene.render();}
 function dispose(){spray.dispose();scene.dispose();engine.dispose();}

 return {engine,scene,camera,update,followCamera,resize,render,dispose,obstacleMeshes,wildlifeMeshes,ensureHippos,hippoActors,placeAt,mats};
}
