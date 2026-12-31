import {SNOW_WHITE_DURATION,SNOW_WHITE_ORIGIN,trackLength,sections,sampleSnowWhite,railSamples} from "./layout.js";
import {buildSnowWhiteScenery} from "./scenery.js?v=transition1";
import {buildSnowTransitions} from "./transitions.js?v=1";
export {SNOW_WHITE_DURATION,SNOW_WHITE_ORIGIN,sections,sampleSnowWhite,trackLength};

// Construction takes place only when the player boards. Synchronous
// construction remains useful for tests/older callers; the live game can
// instead await the same art stages one by one and paint actual progress.
function withBatch(scene,fn){
  const oldDirty=scene.blockMaterialDirtyMechanism,oldActive=scene.blockfreeActiveMeshesAndRenderingGroups;
  scene.blockMaterialDirtyMechanism=true;scene.blockfreeActiveMeshesAndRenderingGroups=true;
  try{return fn();}finally{scene.blockfreeActiveMeshesAndRenderingGroups=oldActive;scene.blockMaterialDirtyMechanism=oldDirty;}
}
function snapshot(scene){return {meshes:new Set(scene.meshes),nodes:new Set(scene.transformNodes),lights:new Set(scene.lights),materials:new Set(scene.materials),textures:new Set(scene.textures)};}
function cleanupNew(scene,before){
  // Used only after a failed synchronous step; scoped to assets created
  // during that step, never unrelated work that happened during an await.
  for(const m of [...scene.meshes])if(!before.meshes.has(m))m.dispose(false,false);
  for(const n of [...scene.transformNodes])if(!before.nodes.has(n))n.dispose(false,false);
  for(const l of [...scene.lights])if(!before.lights.has(l))l.dispose();
  for(const m of [...scene.materials])if(!before.materials.has(m))m.dispose(false,false);
  for(const t of [...scene.textures])if(!before.textures.has(t))t.dispose();
}
function disposeScenery(root,S){
  root?.dispose(false,false);
  if(S){for(const l of new Set([...S.lights,...S.extraLights]))l.dispose();for(const m of new Set(S.materials))m.dispose(false,false);for(const t of new Set(S.textures))t.dispose();}
}
function createRoot(scene){const root=new BABYLON.TransformNode("snow-white-ride",scene);root.setEnabled(false);return root;}
function checkAbort(signal){if(signal?.aborted){const e=new Error("Snow White preparation cancelled");e.name="AbortError";throw e;}}
function yieldForPaint(){
  return new Promise(resolve=>{if(typeof requestAnimationFrame==="function")requestAnimationFrame(()=>setTimeout(resolve,0));else setTimeout(resolve,0);});
}
export function createSnowWhiteRide(scene,options={}){
  const before=snapshot(scene);return withBatch(scene,()=>{
    const root=createRoot(scene);
    try{const S=buildSnowWhiteScenery(scene,root);return assembleRide(scene,root,S,options);}
    catch(error){cleanupNew(scene,before);throw error;}
  });
}
export async function createSnowWhiteRideAsync(scene,options={}){
  const {signal,onProgress=()=>{},...rideOptions}=options,total=sections.length+2;
  let root=null,S=null,completed=0;
  const report=(phase,title)=>onProgress({completed,total,progress:completed/total,phase,title});
  function step(fn){checkAbort(signal);const before=snapshot(scene);return withBatch(scene,()=>{try{return fn();}catch(error){cleanupNew(scene,before);throw error;}});}
  try{
    checkAbort(signal);report("initializing","Preparing scenic materials");await yieldForPaint();checkAbort(signal);
    step(()=>{root=createRoot(scene);S=buildSnowWhiteScenery(scene,root,{defer:true});});completed++;report("scenery","The show begins");await yieldForPaint();
    for(let i=0;i<sections.length;i++){
      checkAbort(signal);const section=step(()=>S.buildNext());completed++;report("scenery",section.title);await yieldForPaint();
    }
    checkAbort(signal);const controller=step(()=>assembleRide(scene,root,S,rideOptions));completed=total;report("ready","Ready to board");checkAbort(signal);return controller;
  }catch(error){disposeScenery(root,S);throw error;}
}
// Assembly has no economy, entry or account responsibilities.
function assembleRide(scene,root,S,{reducedMotion=false,onComplete=()=>{},onAbort=()=>{}}={}){
  const B=BABYLON,V=B.Vector3,{M,mat,box,ell,cylinder,tube,beam,node,sign}=S;
  // Outer black-box floor/ceiling and side walls, including all 3 connecting turns.
  const shell=node("ride-shell",root);
  box(shell,M.black,19.5,-.20,0,53.5,.23,70);
  box(shell,M.black,19.5,5.64,0,53.5,.25,70);
  for(const x of [-6.55,45.55])box(shell,M.black,x,2.7,0,.40,5.5,70);
  for(const z of [-34.8,34.8])box(shell,M.black,19.5,2.7,z,53.5,5.5,.38);
  const turnLights=buildSnowTransitions(scene,shell,S);
  // Curved rail ribbons and timber ties are original procedural geometry.
  const railMaterial=mat("running-rail","#74747e",.15,.26),guideRail=mat("guide-rail","#343945",.12,.20),tieMaterial=M.darkWood;
  function trackRibbon(offset,width,height,name,material){
    const samples=railSamples(.45),pos=[],indices=[],normals=[],uv=[];
    for(let i=0;i<samples.length;i++){
      const q=samples[i],nx=Math.cos(q.yaw),nz=-Math.sin(q.yaw);
      for(const k of [-1,1]){pos.push(q.x+nx*(offset+k*width/2),height,q.z+nz*(offset+k*width/2));uv.push((k+1)/2,i/8);}
      if(i){const a=(i-1)*2,b=a+1,c=a+2,d=a+3;indices.push(a,c,b,b,c,d);}
    }
    B.VertexData.ComputeNormals(pos,indices,normals);
    const data=new B.VertexData();Object.assign(data,{positions:pos,indices,normals,uvs:uv});const mesh=new B.Mesh(name,scene);data.applyToMesh(mesh);mesh.parent=shell;mesh.material=material;mesh.isPickable=false;material.backFaceCulling=false;
  }
  trackRibbon(-.58,.09,.055,"snow-running-rail-left",railMaterial);trackRibbon(.58,.09,.055,"snow-running-rail-right",railMaterial);trackRibbon(0,.08,.034,"snow-center-guide-rail",guideRail);
  const ties=[];
  for(const p of railSamples(.86)){const q=box(shell,tieMaterial,p.x,.015,p.z,1.53,.035,.13,p.yaw);ties.push(q);}
  if(ties.length>1){for(const q of ties)q.computeWorldMatrix(true);const batch=B.Mesh.MergeMeshes(ties,true,true);if(batch){batch.name="snow-batched-track-ties";batch.parent=shell;batch.isPickable=false;batch.material=tieMaterial;}}
  // Real Paris cars have three rows, a carved wooden hull and a dwarf name.
  const cart=node("ride-mine-car",root),carWood=mat("car-oak","#95683e",.18),carTrim=mat("car-dark-wood","#5a3423",.18),seat=mat("seat-leather","#422d36",.16,.10);carWood.diffuseTexture=M.wood.diffuseTexture;carTrim.diffuseTexture=M.darkWood.diffuseTexture;
  box(cart,carTrim,0,.28,0,1.57,.28,2.67);
  box(cart,carWood,0,.47,1.24,1.63,.64,.18);box(cart,carWood,0,.47,-1.24,1.63,.64,.18);
  for(const s of [-1,1]){
    box(cart,carWood,s*.76,.57,0,.13,.69,2.62);
    for(let i=0;i<7;i++){const z=-1.11+i*.37;box(cart,M.darkWood,s*.835,.58,z,.025,.58,.038);for(const y of [.34,.81])ell(cart,M.brass,s*.86,y,z,.038,.038,.038,0,5);}
    box(cart,carTrim,s*.81,.94,0,.14,.12,2.75);
    for(const z of [-.86,.83])cylinder(cart,M.iron,s*.76,.18,z,.25,.25,.18,0,Math.PI/2,12);
  }
  for(const z of [-.79,0,.78]){
    box(cart,seat,0,.56,z,1.35,.14,.58);box(cart,seat,0,.85,z-.29,1.35,.53,.15);
    tube(cart,M.iron,[[-.66,.99,z+.25],[-.66,1.08,z+.37],[.66,1.08,z+.37],[.66,.99,z+.25]],.038,9);
  }
  box(cart,M.brass,0,.98,1.28,1.60,.10,.20);
  // Rounded protective trim and authentic painted carved wood, confined to
  // the existing vehicle body (no changes to its seated camera or path).
  for(const s of [-1,1]){
    tube(cart,carTrim,[[s*.81,.96,-1.31],[s*.83,.96,0],[s*.81,.96,1.31]],.065,10);
    tube(cart,M.brass,[[s*.84,.87,-1.28],[s*.845,.87,0],[s*.84,.87,1.28]],.019,8);
  }
  for(const z of [-1.31,1.31]){tube(cart,carTrim,[[-.81,.94,z],[-.65,.98,z],[.65,.98,z],[.81,.94,z]],.048,10);for(let j=0;j<9;j++)ell(cart,M.brass,-.68+j*.17,.89,z,.033,.033,.024,0,8);}
  sign(cart,"SIMPLET",0,.64,1.35,1.04,.37,carTrim);
  // Local fill hits the vehicle even in dark scenes and is never global.
  const cartLight=new B.HemisphericLight("snow-cart-fill",new V(.3,1,.1),scene);
  cartLight.diffuse.set(.92,.85,.73);cartLight.intensity=.85;cartLight.includedOnlyMeshes=cart.getChildMeshes();S.extraLights.push(cartLight);
  root.position.set(SNOW_WHITE_ORIGIN.x,SNOW_WHITE_ORIGIN.y,SNOW_WHITE_ORIGIN.z);
  for(const l of S.lights){l.position.x+=SNOW_WHITE_ORIGIN.x;l.position.y+=SNOW_WHITE_ORIGIN.y;l.position.z+=SNOW_WHITE_ORIGIN.z;l.setEnabled(false);}
  cartLight.setEnabled(false);root.setEnabled(false);
  let active=false,elapsed=0,finished=false,disposed=false,current=null,lastMask="",reduced=!!reducedMotion;
  const getPose=()=>{
    const q=sampleSnowWhite(elapsed),x=SNOW_WHITE_ORIGIN.x+q.x,z=SNOW_WHITE_ORIGIN.z+q.z,y=SNOW_WHITE_ORIGIN.y;
    const fx=Math.sin(q.yaw),fz=Math.cos(q.yaw),rx=fz,rz=-fx;
    // Middle row's seated, first-person perspective, gentle side composition.
    const cameraPosition=new V(x-fx*.19,y+1.61,z-fz*.19);
    // The 2026 Paris finale places Snow White above the track on the
    // ride-through stone bridge. Gently lift the seated gaze during the
    // approach, then return to the original forward gaze before passing
    // underneath. The seat, vehicle timing/route and station camera stay fixed.
    const u=Math.max(0,Math.min(1,(q.z-q.stage.from)/(q.stage.to-q.stage.from)));
    const smooth=v=>{const n=Math.max(0,Math.min(1,v));return n*n*(3-2*n);};
    const bell=(a,b,c,d)=>smooth((u-a)/(b-a))*(1-smooth((u-c)/(d-c)));
    let lift=0,look=q.bias;
    // Briefly centre the elevated figures in portrait too: the old
    // forward-facing bias cropped Snow White on the left in the first
    // cottage reveal. Smooth cubic entry/exit blends keep the camera's
    // actual seat fixed and do not alter the rail trajectory or timing.
    if(q.stage.id==="cottage"){
      lift=.62*bell(.03,.15,.32,.47);
      look=Math.min(q.bias,-4.40*bell(.025,.145,.28,.46));
    }
    if(q.stage.id==="queen-window"){
      lift=.58*bell(.04,.18,.55,.85);
      look=Math.max(q.bias,3.95*bell(.035,.20,.51,.82));
    }
    if(q.stage.id==="mine"){
      // Glance toward the left worker when approaching his workstation,
      // then blend back into the ride's original forward tunnel view.
      look=Math.min(q.bias,-4.0*bell(.16,.35,.52,.78));
    }
    if(q.stage.id==="finale"){
      const bridge=bell(.10,.32,.48,.70);lift=1.42*bridge;look=q.bias*(1-.76*bridge);
    }
    if(reduced){lift*=.38;look*=.60;}
    // At curved inter-room links, look into the actual rail bend rather than
    // straight into the outer wall. Blend smoothly at the existing stage
    // boundary so the scripted hero reveals remain exactly as authored.
    const onTurn=(q.z>24&&((q.x<13.1)||(q.x>25.9)))||q.z<-24&&q.x>12.9&&q.x<26.1;
    const turnBlend=onTurn?smooth((Math.abs(q.z)-24.2)/2.0):0,lead=sampleSnowWhite(Math.min(SNOW_WHITE_DURATION,elapsed+1.6));
    const a=Math.atan2(lead.x-q.x,lead.z-q.z),delta=Math.atan2(Math.sin(a-q.yaw),Math.cos(a-q.yaw));
    const viewYaw=q.yaw+delta*turnBlend,viewX=Math.sin(viewYaw),viewZ=Math.cos(viewYaw);
    const cameraTarget=new V(x+viewX*4.8+Math.cos(viewYaw)*look,y+1.75+lift,z+viewZ*4.8-Math.sin(viewYaw)*look);
    return {position:new V(x,y+.68,z),yaw:q.yaw,cameraPosition,cameraTarget,sceneId:q.stage.id,sceneTitle:q.stage.title,progress:q.progress,elapsed,duration:SNOW_WHITE_DURATION};
  };
  function place(){
    current=sampleSnowWhite(elapsed);for(const t of turnLights)t.light.setEnabled(active&&current.z*t.sign>22.5&&current.x>t.minX-1&&current.x<t.maxX+1);cart.position.set(current.x,0,current.z);cart.rotation.y=current.yaw;
    const idx=sections.findIndex(s=>s.id===current.stage.id);
    // Neighboring stage preload prevents a pop at each curtain/turn. Other
    // show rooms remain disabled while the guest is elsewhere.
    const mask=S.stages.map((s,i)=>Math.abs(i-idx)<=1||Math.hypot(laneX(s.lane)-current.x,(s.from+s.to)/2-current.z)<13?"1":"0").join("");
    if(mask!==lastMask){lastMask=mask;S.stages.forEach((s,i)=>{const enable=mask[i]==="1"&&active;s.g.setEnabled(enable);for(const l of s.lights||[s.light])l.setEnabled(enable);});}
    for(let i=0;i<S.stages.length;i++){
      const s=S.stages[i];if(mask[i]!=="1")continue;
      const local=Math.max(0,Math.min(1,(current.z-s.from)/(s.to-s.from)));
      s.cue?.(local,reduced);
      for(const e of s.effects)e.run(elapsed,reduced,local);
    }
  }
  function hide(){root.setEnabled(false);for(const l of S.lights)l.setEnabled(false);cartLight.setEnabled(false);lastMask="";}
  function start({reduceMotion=reduced}={}){
    if(disposed||active)return false;
    elapsed=0;finished=false;reduced=!!reduceMotion;active=true;root.setEnabled(true);cartLight.setEnabled(true);lastMask="";place();return true;
  }
  function update(dt){
    if(!active||disposed)return false;
    // Frame delta deliberately capped; hidden/suspended tab cannot coast
    // through the ride. Caller should only call in the active ride loop.
    const delta=Number.isFinite(dt)?Math.max(0,Math.min(dt,.10)):0;
    elapsed=Math.min(SNOW_WHITE_DURATION,elapsed+delta);
    place();
    if(elapsed>=SNOW_WHITE_DURATION-1e-7&&!finished){
      elapsed=SNOW_WHITE_DURATION;finished=true;active=false;
      const finalPose=getPose();hide();onComplete(finalPose);return true;
    }
    return false;
  }
  function abort(){
    if(!active||disposed)return false;active=false;finished=false;hide();onAbort(getPose());return true;
  }
  function dispose(){
    if(disposed)return;active=false;disposed=true;hide();disposeScenery(root,S);
  }
  return {root,cart,get active(){return active;},get elapsed(){return elapsed;},get finished(){return finished;},duration:SNOW_WHITE_DURATION,start,update,pose:getPose,abort,dispose,setReducedMotion:value=>{reduced=!!value;}};
}
function laneX(i){return i*13;}
