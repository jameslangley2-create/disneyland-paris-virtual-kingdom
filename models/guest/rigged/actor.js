// Animation-ready model prototype; the existing authored avatar stays as
// a compatibility fallback for appearance options not yet authored.
const instances=new WeakMap();
let loaderPromise;
const VALID_HAIR=new Set(["classic","slick back"]);
const textureURL=new URL("./male-classic.glb?v=1",import.meta.url);
const prefabURL=textureURL.href.slice(0,textureURL.href.lastIndexOf("/")+1);
const isNone=v=>!v||v==="none";
const localKey="vk-wearable-lanyard-v1";
let lanyardOn=true;
try{lanyardOn=localStorage.getItem(localKey)!=="off"}catch{}
export const getLanyardVisible=()=>lanyardOn;
export function setLanyardVisible(visible){lanyardOn=!!visible;try{localStorage.setItem(localKey,lanyardOn?"on":"off")}catch{}return lanyardOn;}
export function compatibleRig(a={}){
  return a.gender==="male"&&VALID_HAIR.has(a.hairStyle)&&a.outfitStyle==="varsity"&&a.bottoms==="jeans"&&a.shoes==="trainers"&&
   ["oval",undefined].includes(a.face)&&["hazel","brown",undefined].includes(a.eyes)&&
   ["athletic",undefined].includes(a.build)&&["almond",undefined].includes(a.eyeShape)&&["medium",undefined].includes(a.eyeSize)&&
   ["natural",undefined].includes(a.brows)&&["classic",undefined].includes(a.nose)&&
   isNone(a.beard)&&isNone(a.glasses)&&isNone(a.earrings)&&(isNone(a.hat)||a.hat==="round ears");
}
function loader(){
 if(BABYLON.SceneLoader.IsPluginForExtensionAvailable(".glb"))return Promise.resolve();
 if(!loaderPromise)loaderPromise=new Promise((resolve,reject)=>{
   const s=document.createElement("script");s.src="https://cdn.babylonjs.com/loaders/babylonjs.loaders.min.js";
   const timeout=setTimeout(()=>reject(new Error("Rigged avatar loader timed out")),10000);
   s.onload=()=>{clearTimeout(timeout);BABYLON.SceneLoader.IsPluginForExtensionAvailable(".glb")?resolve():reject(new Error("glTF loader unavailable"));};
   s.onerror=()=>{clearTimeout(timeout);reject(new Error("glTF loader failed"));};document.head.appendChild(s);
 }).catch(e=>{loaderPromise=null;throw e});
 return loaderPromise;
}
function load(scene){
 if(!instances.has(scene)){
  const task=loader().then(()=>BABYLON.SceneLoader.LoadAssetContainerAsync(prefabURL,"male-classic.glb?v=1",scene));
  instances.set(scene,task);
  task.catch(()=>instances.delete(scene));
 }
 return instances.get(scene);
}
let serial=0;
function color(a,fallback){try{return BABYLON.Color3.FromHexString(a||fallback)}catch{return BABYLON.Color3.FromHexString(fallback)}}
export function attachRiggedGuest(scene,player,legacy,appearance,{enabled=true,remote=false}={}){
 if(!enabled||!legacy?.root)return legacy;
 let look={...appearance},entry=null,host=null,meshList=[],clips={},current=null,previous=null,fade=1,loading=false,disposed=false,failed=false,
     waveTime=0,meetMode=null,meetFrozen=false,baseMeshes=legacy.meshes.slice(),light=null;
 const old={apply:legacy.apply.bind(legacy),pose:legacy.updatePose?.bind(legacy),wave:legacy.wave?.bind(legacy)};
 const canShow=()=>!!entry&&compatibleRig(look)&&!disposed;
 function applyColors(){
  for(const m of meshList){
   const mat=m.material,n=mat?.name||"";
   if(!mat?.albedoColor)continue;
   if(n.includes("VK Swept Hair")||n.includes("VK Natural Eyebrows")){
     const tint=color(look.hair,"#503a32").toLinearSpace();
     mat.albedoColor=tint.scale(n.includes("Eyebrows")?.88:1.35);
   }else if(n.includes("VK Skin")) {
     const a=color(look.skin,"#f1c7a5").toLinearSpace(),b=color("#f1c7a5").toLinearSpace();
     mat.albedoColor=new BABYLON.Color3(Math.min(1.35,a.r/Math.max(.01,b.r)),Math.min(1.35,a.g/Math.max(.01,b.g)),Math.min(1.35,a.b/Math.max(.01,b.b)));
   }else if(n.includes("deep navy wool"))mat.albedoColor=color(look.outfit,"#21395c").toLinearSpace();
   else if(n.includes("dark indigo denim"))mat.albedoColor=color(look.trousers,"#486987").toLinearSpace();
  }
  for(const m of meshList){
   if(m.name.includes("OptionalHat"))m.setEnabled(look.hat==="round ears");
   if(m.name.includes("Accessory"))m.setEnabled(remote||getLanyardVisible());
  }
 }
 function stop(){for(const g of Object.values(clips))g.stop();current=previous=null;}
 function syncVisible(){
   const on=canShow();legacy.root.setEnabled(!on);host?.setEnabled(on);
   if(on){applyColors();if(!current)play("Idle");}
   else if(current)stop();
   legacy.riggedActive=on;legacy.setLanyard=visible=>{setLanyardVisible(visible);if(on)applyColors();};
 }
 function play(name,loop=true){
   if(!clips[name]||current===name)return;
   if(previous&&clips[previous])clips[previous].stop();
   previous=current;current=name;fade=0;
   let g=clips[name];g.start(loop,1,g.from,g.to);
   // No old animation is blending on first appearance.
   if(previous){g.setWeightForAllAnimatables(0);clips[previous].setWeightForAllAnimatables(1);}
   else{fade=1;g.setWeightForAllAnimatables(1);}
 }
 function cleanup(){
   if(!entry)return;
   stop();
   for(const m of meshList){const i=legacy.meshes.indexOf(m);if(i>=0)legacy.meshes.splice(i,1);}
   for(const g of entry.animationGroups)g.dispose();
   for(const s of entry.skeletons)s.dispose();
   const materialList=new Set(meshList.map(m=>m.material).filter(Boolean));
   host?.dispose(false,false);light?.dispose();
   for(const mat of materialList)mat.dispose(false,false);
   entry=host=light=null;meshList=[];
 }
 function ready(){
  if(loading||failed||entry||disposed||!compatibleRig(look))return;
  loading=true;
  load(scene).then(c=>{
   if(disposed||(typeof scene.isDisposed==="function"?scene.isDisposed():scene.isDisposed)||player.isDisposed()||legacy.root.isDisposed())return;
   entry=c.instantiateModelsToScene(n=>"vk-rigged-"+(++serial)+"-"+n,true,{doNotInstantiate:true});
   host=new BABYLON.TransformNode("rigged-guest",scene);host.parent=player;
   // Original authoring is 1.75 metres high; legacy park characters are
   // about 3 scene units. Preserve the established camera/collision scale.
   host.scaling.setAll(1.72);
   for(const node of entry.rootNodes)node.parent=host;
   meshList=host.getChildMeshes();
   const oldAction=baseMeshes.find(m=>m.actionManager)?.actionManager;
   for(const m of meshList){if(m.getTotalVertices()>0){
    legacy.meshes.push(m);m.isPickable=!!oldAction;if(oldAction)m.actionManager=oldAction;
    m.receiveShadows=true;for(const l of scene.lights){const g=l.getShadowGenerator?.();if(g)g.addShadowCaster(m,false);}
   }}
   light=new BABYLON.HemisphericLight("rigged-guest-fill",new BABYLON.Vector3(0,.85,1),scene);light.intensity=.72;light.includedOnlyMeshes=meshList;
   light.groundColor=new BABYLON.Color3(.35,.32,.30);
   clips=Object.fromEntries(entry.animationGroups.map(g=>[g.name.match(/(?:Dance|Idle|Jump|Pose|Run|Sit|Walk|Wave)$/)?.[0]||g.name,g]));
   for(const name of ["Idle","Walk","Run","Jump","Wave","Sit","Dance","Pose"])if(!clips[name])throw Error("Missing avatar clip "+name);
   stop();syncVisible();
  }).catch(error=>{
   failed=true;cleanup();if(!legacy.root.isDisposed())legacy.root.setEnabled(true);legacy.riggedActive=false;
   console.warn("Rigged guest unavailable; using compatible avatar",error);
  }).finally(()=>loading=false);
 }
 legacy.apply=a=>{look={...a};old.apply(a);if(compatibleRig(look))ready();syncVisible();};
 legacy.updatePose=(dt,speed,running,airborne,turn,seatHeight)=>{
   if(!canShow()){old.pose?.(dt,speed,running,airborne,turn,seatHeight);return;}
   waveTime=Math.max(0,waveTime-(dt||0));
   if(!meetMode){
    let action=Number.isFinite(seatHeight)?"Sit":airborne?"Jump":waveTime>0&&speed<.8?"Wave":speed>.6?(running?"Run":"Walk"):"Idle";
    play(action,action!=="Wave");
    host.position.y=action==="Sit"?Number(seatHeight)-.82:0;
   }else{
    play(meetMode==="dance"?"Dance":meetMode==="wave"?"Wave":"Pose");
   }
   if(previous&&fade<1){fade=Math.min(1,fade+(dt||0)/.16);clips[current].setWeightForAllAnimatables(fade);clips[previous].setWeightForAllAnimatables(1-fade);if(fade===1){clips[previous].stop();previous=null;}}
   if(current&&["Walk","Run"].includes(current))clips[current].speedRatio=Math.max(.65,Math.min(1.55,(speed||1)/(current==="Run"?9:5.4)));
   if(meetFrozen&&current)clips[current].pause();
   // Frame-level mirror of the independently wearable lanyard setting.
   for(const m of meshList)if(m.name.includes("Accessory"))m.setEnabled(remote||getLanyardVisible());
 };
 legacy.wave=()=>{old.wave?.();if(waveTime<=0)waveTime=2.7;};
 legacy.setMeetPose=(mode,frozen)=>{const oldMode=meetMode;meetMode=mode;meetFrozen=!!frozen;if(oldMode!==mode&&current){clips[current]?.stop();current=null;}if(canShow()&&current&&!meetFrozen)clips[current].restart();};
 legacy.clearMeetPose=()=>{meetMode=null;meetFrozen=false;};
 legacy.disposeRigged=()=>{disposed=true;cleanup();};
 legacy.riggedActive=false;ready();
 return legacy;
}
