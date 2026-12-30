import {SNOW_WHITE_DURATION,SNOW_WHITE_ORIGIN,trackLength,sections,sampleSnowWhite,railSamples} from "./layout.js";
import {buildSnowWhiteScenery} from "./scenery.js?v=snowvisual2";
export {SNOW_WHITE_DURATION,SNOW_WHITE_ORIGIN,sections,sampleSnowWhite,trackLength};

// Lazy construction: caller creates a ride once, only when first entered.
// Keep the player's avatar/camera/economy independent. This controller
// emits completion exactly once, and never mutates coins.
export function createSnowWhiteRide(scene,{reducedMotion=false,onComplete=()=>{},onAbort=()=>{}}={}){
  const B=BABYLON,V=B.Vector3,root=new B.TransformNode("snow-white-ride",scene);
  const S=buildSnowWhiteScenery(scene,root),{M,mat,box,ell,cylinder,tube,beam,node,sign}=S;
  const materials=new Set(S.materials),textures=new Set(S.textures);
  // Outer black-box floor/ceiling and side walls, including all 3 connecting turns.
  const shell=node("ride-shell",root);
  box(shell,M.black,19.5,-.20,0,53.5,.23,70);
  box(shell,M.black,19.5,5.64,0,53.5,.25,70);
  for(const x of [-6.55,45.55])box(shell,M.black,x,2.7,0,.40,5.5,70);
  for(const z of [-34.8,34.8])box(shell,M.black,19.5,2.7,z,53.5,5.5,.38);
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
  cartLight.diffuse.set(.92,.85,.73);cartLight.intensity=.85;cartLight.includedOnlyMeshes=cart.getChildMeshes();
  root.position.set(SNOW_WHITE_ORIGIN.x,SNOW_WHITE_ORIGIN.y,SNOW_WHITE_ORIGIN.z);
  for(const l of S.lights){l.position.x+=SNOW_WHITE_ORIGIN.x;l.position.y+=SNOW_WHITE_ORIGIN.y;l.position.z+=SNOW_WHITE_ORIGIN.z;l.setEnabled(false);}
  cartLight.setEnabled(false);root.setEnabled(false);
  let active=false,elapsed=0,finished=false,disposed=false,current=null,lastMask="",reduced=!!reducedMotion;
  const getPose=()=>{
    const q=sampleSnowWhite(elapsed),x=SNOW_WHITE_ORIGIN.x+q.x,z=SNOW_WHITE_ORIGIN.z+q.z,y=SNOW_WHITE_ORIGIN.y;
    const fx=Math.sin(q.yaw),fz=Math.cos(q.yaw),rx=fz,rz=-fx;
    // Middle row's seated, first-person perspective, gentle side composition.
    const cameraPosition=new V(x-fx*.19,y+1.61,z-fz*.19);
    const cameraTarget=new V(x+fx*4.8+rx*q.bias*(reduced?.6:1),y+1.75,z+fz*4.8+rz*q.bias*(reduced?.6:1));
    return {position:new V(x,y+.68,z),yaw:q.yaw,cameraPosition,cameraTarget,sceneId:q.stage.id,sceneTitle:q.stage.title,progress:q.progress,elapsed,duration:SNOW_WHITE_DURATION};
  };
  function place(){
    current=sampleSnowWhite(elapsed);cart.position.set(current.x,0,current.z);cart.rotation.y=current.yaw;
    const idx=sections.findIndex(s=>s.id===current.stage.id);
    // Neighboring stage preload prevents a pop at each curtain/turn. Other
    // show rooms remain disabled while the guest is elsewhere.
    const mask=S.stages.map((s,i)=>Math.abs(i-idx)<=1||Math.hypot(laneX(s.lane)-current.x,(s.from+s.to)/2-current.z)<13?"1":"0").join("");
    if(mask!==lastMask){lastMask=mask;S.stages.forEach((s,i)=>{const enable=mask[i]==="1"&&active;s.g.setEnabled(enable);for(const l of s.lights||[s.light])l.setEnabled(enable);});}
    for(let i=0;i<S.stages.length;i++){
      const s=S.stages[i];if(mask[i]!=="1")continue;
      const local=Math.max(0,Math.min(1,(current.z-s.from)/(s.to-s.from)));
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
    if(disposed)return;active=false;disposed=true;hide();root.dispose(false,false);
    cartLight.dispose();for(const l of S.lights)l.dispose();for(const m of new Set(S.materials))m.dispose(false,false);for(const t of new Set(S.textures))t.dispose();
  }
  return {root,cart,get active(){return active;},get elapsed(){return elapsed;},get finished(){return finished;},duration:SNOW_WHITE_DURATION,start,update,pose:getPose,abort,dispose,setReducedMotion:value=>{reduced=!!value;}};
}
function laneX(i){return i*13;}
