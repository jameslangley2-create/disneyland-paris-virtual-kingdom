// Magical Shuttle coach. The authored GLB is the arrival model; the
// older procedural hull remains only if that file cannot be loaded.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));

export const SHUTTLE_LENGTH=12.4;
export const SHUTTLE_WIDTH=2.56;
export const SHUTTLE_HEIGHT=3.66;
export const DOOR_LOCAL={x:1.30,z:-2.15};
export const WHEEL_RADIUS=.54;

const MODEL_URL=new URL("./magical-shuttle.glb?v=shuttle7",import.meta.url);
let loaderPromise=null;
const containers=new WeakMap();

function ensureLoader(){
  if(BABYLON.SceneLoader?.IsPluginForExtensionAvailable?.(".glb"))return Promise.resolve();
  if(!loaderPromise)loaderPromise=new Promise((resolve,reject)=>{
    const url="https://cdn.babylonjs.com/loaders/babylonjs.loaders.min.js";
    const script=[...document.scripts].find(s=>s.src===url)||document.createElement("script");
    const timer=setTimeout(()=>reject(Error("Shuttle glTF loader timeout")),15000);
    const finish=()=>{clearTimeout(timer);BABYLON.SceneLoader.IsPluginForExtensionAvailable(".glb")?resolve():reject(Error("Shuttle glTF loader unavailable"));};
    script.addEventListener("load",finish,{once:true});
    script.addEventListener("error",()=>{clearTimeout(timer);reject(Error("Shuttle glTF failed"));},{once:true});
    if(!script.parentElement){script.src=url;document.head.appendChild(script);}
  }).catch(error=>{loaderPromise=null;throw error;});
  return loaderPromise;
}

export function preloadMagicalShuttle(scene){
  if(!scene)return Promise.resolve(null);
  if(!containers.has(scene)){
    const pending=ensureLoader()
      .then(()=>BABYLON.SceneLoader.LoadAssetContainerAsync("",MODEL_URL.href,scene))
      .catch(error=>{console.warn("Magical Shuttle model unavailable",error);containers.delete(scene);return null;});
    containers.set(scene,pending);
    scene.onDisposeObservable?.addOnce?.(()=>containers.delete(scene));
  }
  return containers.get(scene);
}

function paint(scene,name,hex,shine=.18,power=64){
  const m=new BABYLON.StandardMaterial(name,scene);
  m.diffuseColor=BABYLON.Color3.FromHexString(hex);
  m.specularColor=new BABYLON.Color3(shine,shine,shine);
  m.specularPower=power;
  return m;
}

function polish(container){
  for(const material of container.materials||[]){
    material.backFaceCulling=false;
    if(material.albedoColor&&material.name&&/glass|screen/i.test(material.name)){
      material.alpha=Math.min(material.alpha??1,.72);
      material.transparencyMode=BABYLON.Material.MATERIAL_ALPHABLEND;
    }
  }
  for(const mesh of container.meshes||[]){
    mesh.isPickable=false;
    mesh.receiveShadows=true;
  }
}

function bindCoach(scene,container){
  const B=BABYLON;
  const root=new B.TransformNode("magical-shuttle",scene);
  const bodyRoot=new B.TransformNode("magical-shuttle-body",scene);
  bodyRoot.parent=root;
  const instance=container.instantiateModelsToScene(name=>name,false,{doNotInstantiate:true});
  for(const node of instance.rootNodes)node.parent=bodyRoot;
  const meshes=instance.rootNodes.flatMap(node=>[node,...(node.getChildMeshes?.(false)||[])]);
  polish({materials:[...new Set(meshes.map(mesh=>mesh.material).filter(Boolean))],meshes});

  const leafA=scene.getTransformNodeByName("door-leaf-a")||scene.getMeshByName("door-leaf-a");
  const leafB=scene.getTransformNodeByName("door-leaf-b")||scene.getMeshByName("door-leaf-b");
  const doorBits=["door-leaf-a","door-leaf-b","door-frame-a","door-frame-b","door-rail-a","door-rail-b"]
    .map(name=>scene.getTransformNodeByName(name)||scene.getMeshByName(name))
    .filter(Boolean);
  const closed=doorBits.map(node=>({node,x:node.position.x,y:node.position.y,z:node.position.z}));
  const span=leafA&&leafB?{
    x:leafB.position.x-leafA.position.x,
    y:leafB.position.y-leafA.position.y,
    z:leafB.position.z-leafA.position.z
  }:{x:0,y:0,z:1};
  const slide=Math.abs(span.z)>=Math.abs(span.x)&&Math.abs(span.z)>=Math.abs(span.y)?"z":Math.abs(span.y)>=Math.abs(span.x)?"y":"x";
  const slideSign=Math.sign(span[slide]||1)||1;
  const inside=scene.getTransformNodeByName("door-inside");
  const outside=scene.getTransformNodeByName("door-outside");
  const wheels=["wheel-fl","wheel-fr","wheel-rl","wheel-rr","wheel-rl2","wheel-rr2"]
    .map(name=>scene.getTransformNodeByName(name))
    .filter(Boolean);
  root.metadata={doorOpen:0,wheelSpin:0,brake:0};

  function setDoor(amount){
    const t=clamp(amount,0,1);
    root.metadata.doorOpen=t;
    for(const item of closed){
      const side=item.node.name.endsWith("-a")?-1:1;
      item.node.position[slide]=item[slide]+side*slideSign*.68*t;
    }
  }
  function setWheelSpin(distance){
    root.metadata.wheelSpin=distance;
    const angle=distance/WHEEL_RADIUS;
    for(const wheel of wheels){
      wheel.rotationQuaternion=null;
      wheel.rotation.x=angle;
    }
  }
  function setBrake(amount){
    const t=clamp(amount,0,1);
    root.metadata.brake=t;
    bodyRoot.rotation.x=-.034*t;
    bodyRoot.rotation.z=.012*t;
    bodyRoot.position.y=-.02*t;
  }
  function dispose(){
    instance.dispose();
    root.dispose(false,true);
  }
  setDoor(0);setBrake(0);
  return {root,bodyRoot,inside,outside,setDoor,setWheelSpin,setBrake,dispose,length:SHUTTLE_LENGTH,width:SHUTTLE_WIDTH,height:SHUTTLE_HEIGHT,authored:true};
}

function anchorPoint(node){
  if(!node)return null;
  const point=node.getAbsolutePosition();
  return {x:point.x,y:point.y,z:point.z};
}

function buildFallback(scene){
  const B=BABYLON,M=B.MeshBuilder;
  const root=new B.TransformNode("magical-shuttle",scene);
  const bodyRoot=new B.TransformNode("magical-shuttle-body",scene);bodyRoot.parent=root;
  const red=paint(scene,"shuttle-fallback-red","#d0162c",.46,84);
  const yellow=paint(scene,"shuttle-fallback-yellow","#f0b429",.4,78);
  const cream=paint(scene,"shuttle-fallback-cream","#f7f3ea",.24,48);
  const glass=paint(scene,"shuttle-fallback-glass","#1b2830",.8,110);
  glass.alpha=.7;glass.transparencyMode=B.Material.MATERIAL_ALPHABLEND;
  const black=paint(scene,"shuttle-fallback-black","#14161a",.12,28);
  const body=M.CreateBox("shuttle-fallback-body",{width:SHUTTLE_WIDTH,height:2.5,depth:SHUTTLE_LENGTH-1.4},scene);
  body.position.set(0,1.85,-.2);body.material=red;body.parent=bodyRoot;
  const rear=M.CreateBox("shuttle-fallback-rear",{width:SHUTTLE_WIDTH-.04,height:2.4,depth:3.2},scene);
  rear.position.set(0,1.8,-4.2);rear.material=yellow;rear.parent=bodyRoot;
  const roof=M.CreateBox("shuttle-fallback-roof",{width:SHUTTLE_WIDTH-.2,height:.16,depth:SHUTTLE_LENGTH-1.6},scene);
  roof.position.set(0,3.2,-.15);roof.material=cream;roof.parent=bodyRoot;
  const band=M.CreateBox("shuttle-fallback-glass",{width:SHUTTLE_WIDTH+.02,height:.95,depth:8.2},scene);
  band.position.set(0,2.55,-.4);band.material=glass;band.parent=bodyRoot;
  const nose=M.CreateSphere("shuttle-fallback-nose",{diameterX:2.3,diameterY:2.2,diameterZ:1.6,segments:12},scene);
  nose.position.set(0,1.7,5.3);nose.material=red;nose.parent=bodyRoot;
  const screen=M.CreateBox("shuttle-fallback-screen",{width:2.05,height:1.15,depth:.08},scene);
  screen.position.set(0,2.45,5.85);screen.rotation.x=-.28;screen.material=glass;screen.parent=bodyRoot;
  for(const mesh of bodyRoot.getChildMeshes())mesh.isPickable=false;
  root.metadata={doorOpen:0,wheelSpin:0,brake:0};
  return {
    root,bodyRoot,
    setDoor(){},setWheelSpin(){},
    setBrake(amount){bodyRoot.rotation.x=-.03*clamp(amount,0,1);},
    dispose(){root.dispose(false,true);},
    length:SHUTTLE_LENGTH,width:SHUTTLE_WIDTH,height:SHUTTLE_HEIGHT,authored:false
  };
}

export async function buildMagicalShuttle(scene){
  const container=await preloadMagicalShuttle(scene);
  if(container){
    try{return bindCoach(scene,container);}
    catch(error){console.warn("Magical Shuttle bind failed",error);}
  }
  return buildFallback(scene);
}

export function shuttleDoorFrame(bus){
  const inside=anchorPoint(bus?.inside);
  const outside=anchorPoint(bus?.outside);
  if(inside&&outside){
    const dx=outside.x-inside.x,dz=outside.z-inside.z;
    const len=Math.hypot(dx,dz)||1;
    return {inside,outside,ox:dx/len,oz:dz/len};
  }
  const fallback=shuttleDoorWorld(bus,0);
  return {inside:{...fallback,y:.95},outside:{...fallback,y:0},ox:0,oz:-1};
}

export function shuttleDoorWorld(bus,outward=.0){
  const frame=bus?.inside&&bus?.outside?shuttleDoorFrame(bus):null;
  if(frame){
    return {
      x:frame.outside.x+frame.ox*outward,
      z:frame.outside.z+frame.oz*outward,
      y:Math.max(0,frame.outside.y)
    };
  }
  const root=bus.root,yaw=root.rotation.y;
  const localX=DOOR_LOCAL.x+outward,localZ=DOOR_LOCAL.z;
  return {
    x:root.position.x+Math.cos(yaw)*localX+Math.sin(yaw)*localZ,
    z:root.position.z-Math.sin(yaw)*localX+Math.cos(yaw)*localZ,
    y:0
  };
}

export function shuttleClearWorld(bus,distance=4.2){
  return shuttleDoorWorld(bus,distance);
}
