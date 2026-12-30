import {staffStyle,staffVariant,staffAssetVariant,staffAccessoryVisible} from './styles.js?v=2';
// Independent miniature asset containers for the two sculpted cast variants.
// Load only when the existing nearby actor is built. Keep its legacy visuals
// and interaction alive until a complete clone with both clips is loaded.
const scenes=new WeakMap();let loaderPromise,serial=0;
function gltf(){
 if(BABYLON.SceneLoader.IsPluginForExtensionAvailable(".glb"))return Promise.resolve();
 if(!loaderPromise)loaderPromise=new Promise((resolve,reject)=>{
  // Share the guest script if its dynamic request has already started.
  const url="https://cdn.babylonjs.com/loaders/babylonjs.loaders.min.js";
  const script=[...document.scripts].find(s=>s.src===url)||document.createElement("script");
  const finish=()=>{clearTimeout(timer);BABYLON.SceneLoader.IsPluginForExtensionAvailable(".glb")?resolve():reject(Error("Cast glTF loader unavailable"));};
  const timer=setTimeout(()=>reject(Error("Cast glTF loader timeout")),15000);
  script.addEventListener("load",finish,{once:true});script.addEventListener("error",()=>{clearTimeout(timer);reject(Error("Cast glTF failed"));},{once:true});
  if(!script.parentElement){script.src=url;document.head.appendChild(script);}
 }).catch(e=>{loaderPromise=null;throw e});
 return loaderPromise;
}
function context(scene){
 if(!scenes.has(scene)){
  const ctx={assets:new Map(),light:null};
  scenes.set(scene,ctx);
  scene.onDisposeObservable.addOnce(()=>{scenes.delete(scene);for(const p of ctx.assets.values())p.then(c=>c?.dispose()).catch(()=>{});});
 }
 return scenes.get(scene);
}
function asset(scene,variant){
 const ctx=context(scene),file=variant+"-staff.glb?v=1";
 if(!ctx.assets.has(file)){
  const root=new URL("./",import.meta.url).href;
  const p=gltf().then(()=>BABYLON.SceneLoader.LoadAssetContainerAsync(root,file,scene));
  ctx.assets.set(file,p);p.catch(()=>ctx.assets.delete(file));
 }
 return ctx.assets.get(file);
}
function isDisposed(scene){return typeof scene.isDisposed==="function"?scene.isDisposed():scene.isDisposed}
const rgb=(value,fallback)=>{try{return BABYLON.Color3.FromHexString(value||fallback).toLinearSpace()}catch{return BABYLON.Color3.FromHexString(fallback).toLinearSpace()}};
function colourMeshes(meshes,p){
 const style=staffStyle(p),look=p.look||{},materials=new Set(meshes.flatMap(m=>m.material?.subMaterials||[m.material]).filter(Boolean));
 const skin=rgb(look.skin,"#f1c7a5"),base=rgb("#f1c7a5","#f1c7a5"),hair=rgb(look.hair,"#503a32");
 for(const m of materials){
  if(!m.albedoColor)continue;
  const n=m.name;
  if(n.includes("VK Skin"))m.albedoColor=new BABYLON.Color3(Math.min(1.35,skin.r/Math.max(.01,base.r)),Math.min(1.35,skin.g/Math.max(.01,base.g)),Math.min(1.35,skin.b/Math.max(.01,base.b)));
  else if(n.includes("Swept Hair")||n.includes("Natural Eyebrows"))m.albedoColor=hair.scale(n.includes("Eyebrows")?.88:1.35);
  else if(n.includes("sculpted hair relief")||n.includes("swept gathered hair"))m.albedoColor=hair.scale(n.includes("relief")?1.48:1.15);
  else if(n.includes("VK Iris")&&look.eyes==="blue")m.albedoColor=new BABYLON.Color3(.49,.88,1.8);
  else if(n.includes("VK Iris")&&look.eyes==="green")m.albedoColor=new BABYLON.Color3(.64,1.27,.75);
  else if(n.includes("VK Iris")&&look.eyes==="hazel")m.albedoColor=new BABYLON.Color3(1.05,1.08,.82);
  else if(n.includes("CAST | coat"))m.albedoColor=rgb(style.coat,"#255e67");
  else if(n.includes("CAST | trim"))m.albedoColor=rgb(style.trim,"#173e4a");
  else if(n.includes("CAST | trousers"))m.albedoColor=rgb(look.bottoms==="skirt"?"#36313b":style.trousers,"#26364b");
  else if(n.includes("CAST | skirt"))m.albedoColor=rgb(style.trousers,"#26364b");
  else if(n.includes("CAST | scarf"))m.albedoColor=rgb(style.scarf,"#c8a45d");
  else if(n.includes("CAST | shirt"))m.albedoColor=rgb(style.shirt,"#f3e6c7");
  else if(n.includes("CAST | apron"))m.albedoColor=rgb(p.caseys?"#efe0c2":"#e9b7ad","#efe0c2");
 }
 for(const mesh of meshes)mesh.setEnabled(staffAccessoryVisible(mesh.name,p));
}
export function attachCastMember(scene,root,placement,{legacyMeshes=[],legacyRoot=null,action=null,onReady=null,enabled=true}={}){
 if(!enabled||!staffStyle(placement)||!root||typeof document==="undefined")return null;
 const ctx=context(scene);let cloned=null,host=null,meshes=[],clips={},disposed=false,active=false,current=null,waveRequested=false,frozen=false,ready=false,failed=false;
 function revert(){if(legacyRoot&&!legacyRoot.isDisposed())legacyRoot.setEnabled(true);for(const m of legacyMeshes)if(!m.isDisposed())m.setEnabled(true);}
 function clean(){
  for(const a of Object.values(clips))a.dispose();clips={};
  for(const s of cloned?.skeletons||[])s.dispose();
  if(ctx.light)ctx.light.includedOnlyMeshes=ctx.light.includedOnlyMeshes.filter(m=>!meshes.includes(m));
  const materials=new Set(meshes.flatMap(m=>m.material?.subMaterials||[m.material]).filter(Boolean));
  host?.dispose(false,false);for(const mat of materials)mat.dispose(false,false);
  host=null;cloned=null;meshes=[];
 }
 function play(name,loop=true){
  if(current===name)return;
  clips[current]?.stop();
  current=name;const clip=clips[name];if(clip)clip.start(loop,1,clip.from,clip.to);
 }
 function update(visible,talking=false,reduceMotion=false){
  if(!ready||disposed)return;
  if(!visible){if(active)clips[current]?.pause();active=false;frozen=false;return;}
  if(!active){active=true;if(current)clips[current]?.restart();else play("Idle");}
  if(reduceMotion){if(!frozen){play("Idle");clips.Idle.goToFrame(clips.Idle.from);clips.Idle.pause();frozen=true;}return;}
  if(frozen){clips[current]?.restart();frozen=false;}
  if(waveRequested||talking&&!lastTalking){waveRequested=false;play("Wave",false);}
  if(current==="Wave"&&!clips.Wave.isPlaying)play("Idle");
  lastTalking=talking;
 }
 let lastTalking=false;
 Promise.resolve().then(()=>asset(scene,staffAssetVariant(placement))).then(c=>{
  if(disposed||isDisposed(scene)||root.isDisposed())return;
  cloned=c.instantiateModelsToScene(n=>"vk-cast-"+(++serial)+"-"+n,true,{doNotInstantiate:true});
  host=new BABYLON.TransformNode("cast-rig-"+placement.id,scene);host.parent=root;if(staffVariant(placement.look)==="female")host.scaling.set(1.39,1.64,1.54);else host.scaling.setAll(1.72);
  for(const n of cloned.rootNodes)n.parent=host;
  meshes=host.getChildMeshes().filter(m=>m.getTotalVertices()>0);
  clips=Object.fromEntries(cloned.animationGroups.map(g=>[g.name.match(/(?:Idle|Wave)$/)?.[0]||g.name,g]));
  if(!clips.Idle||!clips.Wave||!meshes.length)throw Error("Incomplete cast rig");
  [clips.Idle,clips.Wave].forEach(g=>g.stop());colourMeshes(meshes,placement);
  for(const m of meshes){m.isPickable=!!action;if(action)m.actionManager=action;m.receiveShadows=true;}
  if(!ctx.light){ctx.light=new BABYLON.HemisphericLight("cast-member-fill",new BABYLON.Vector3(0,.85,1),scene);ctx.light.intensity=.66;ctx.light.groundColor=new BABYLON.Color3(.35,.32,.30);}
  ctx.light.includedOnlyMeshes=[...new Set([...ctx.light.includedOnlyMeshes,...meshes])];
  if(legacyRoot)legacyRoot.setEnabled(false);
  else for(const m of legacyMeshes)m.setEnabled(false);
  ready=true;onReady?.(meshes);update(root.isEnabled());
 }).catch(err=>{
  if(!disposed){failed=true;clean();if(!isDisposed(scene)&&!root.isDisposed())revert();console.warn("Using compact cast fallback:",placement.id,err);}
 });
 root.onDisposeObservable.addOnce(()=>{disposed=true;if(!isDisposed(scene))clean();});
 return {update,wave(){waveRequested=true;},get ready(){return ready},get failed(){return failed},get meshes(){return meshes},get active(){return active}};
}
