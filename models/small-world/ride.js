import {SMALL_WORLD_CHAPTERS,SMALL_WORLD_DURATION,sampleSmallWorld} from "./ride-layout.js?v=sw5";
import {createSmallWorldMaterials,createBatchFactory,buildSmallWorldChapter,buildSmallWorldBoat,smallWorldMuralURL} from "./ride-scenery.js?v=sw7hero";
export {SMALL_WORLD_CHAPTERS,SMALL_WORLD_DURATION,sampleSmallWorld};

// One independent scene in the SAME engine/context as the park. No second
// WebGL context, remote assets, soundtrack, account writes, or accumulation
// of all show rooms. The previous chapter is disposed before the next builds.
export function createSmallWorldRide(engine,{compact=false,reducedMotion=false,B=BABYLON}={}){
 if(!engine)throw TypeError("Small World requires an active graphics engine");
 let scene,room,boat,camera,batch,nextBackdrop,elapsed=0,disposed=false,look=0,targetLook=0,index=-1,pose;
 try{
  scene=new B.Scene(engine);
  scene.clearColor=new B.Color4(.025,.018,.055,1);scene.ambientColor=new B.Color3(.15,.145,.21);scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogDensity=.012;scene.fogColor=new B.Color3(.08,.06,.13);scene.shadowsEnabled=false;
  // Simulated theatrical bounce and spotlight colours, with two stable
  // inexpensive lights. Painted vertex colours and two shared scenic textures avoid per-prop GPU image loads.
  const hemi=new B.HemisphericLight("small-world-stage-fill",new B.Vector3(0,1,.18),scene);
  hemi.intensity=.90;hemi.diffuse.set(1,.95,.92);hemi.groundColor.set(.31,.31,.47);
  const key=new B.DirectionalLight("small-world-theatre-key",new B.Vector3(-.36,-.60,.42),scene);
  key.intensity=.77;key.diffuse.set(1,.91,.79);key.specular.set(.4,.35,.31);
  // Separate theatrical wash colours for each room. The neutral overhead
  // key keeps faces readable; violet/green bounce gives the Paris show its
  // vivid layered colour. Only desktop uses an extra local accent light.
  const accent=compact?null:new B.PointLight("small-world-theatre-colour",new B.Vector3(0,4.4,-1),scene);
  if(accent){accent.intensity=.38;accent.range=18;accent.specular.set(.1,.1,.1);}
  const washes={
   boarding:[[1,.92,.80],[.27,.37,.48],[.45,.83,1]],
   europe:[[1,.86,.99],[.42,.31,.55],[.77,.32,1]],
   asia:[[1,.78,.73],[.35,.28,.48],[1,.37,.50]],
   africa:[[1,.94,.75],[.28,.44,.25],[.59,1,.34]],
   "latin-america":[[1,.83,.87],[.39,.29,.50],[1,.36,.73]],
   "north-america":[[.83,.93,1],[.29,.36,.53],[.31,.75,1]],
   oceania:[[.81,.96,1],[.24,.43,.50],[.29,1,.88]],
   finale:[[1,.92,1],[.43,.36,.59],[.75,.55,1]],
   unloading:[[1,.93,.80],[.27,.37,.48],[.45,.83,1]]
  };
  function applyWash(id){const [keyColour,bounce,accentColour]=washes[id],neutral=[.43,.40,.41];key.diffuse.set(...keyColour.map((c,i)=>c*.77+[1,.95,.91][i]*.23));hemi.groundColor.set(...bounce.map((c,i)=>c*.33+neutral[i]*.67));if(accent)accent.diffuse.set(...accentColour);mat?.water?.setColor3?.("wash",new B.Color3(...accentColour));hemi.intensity=id==="finale"?1.03:.91;}
  const mat=createSmallWorldMaterials(B,scene,compact);batch=createBatchFactory(B,scene,mat,compact);boat=buildSmallWorldBoat(B,scene,batch);
  camera=new B.FreeCamera("small-world-passenger-camera",new B.Vector3(0,1.8,-16),scene);camera.minZ=.045;camera.maxZ=55;scene.activeCamera=camera;
  function replaceRoom(next){if(room){room.dispose();room=null;}index=next;applyWash(SMALL_WORLD_CHAPTERS[next].id);room=buildSmallWorldChapter(B,scene,batch,SMALL_WORLD_CHAPTERS[next],compact);nextBackdrop=null;if(typeof Image==="function"&&next+1<SMALL_WORLD_CHAPTERS.length){nextBackdrop=new Image();nextBackdrop.decoding="async";nextBackdrop.src=smallWorldMuralURL(SMALL_WORLD_CHAPTERS[next+1].id,compact,engine.webGLVersion<2||engine.getCaps().maxTextureSize<1536);}}
  function place(){
   pose=sampleSmallWorld(elapsed,{reducedMotion,lookOffset:look});
   if(index!==pose.index)replaceRoom(pose.index);
   boat.position.set(pose.x,pose.bob,pose.z);boat.rotation.y=pose.yaw;
   room.update(elapsed,reducedMotion);mat.water.setFloat?.("time",reducedMotion?0:elapsed);
   const fX=Math.sin(pose.yaw),fZ=Math.cos(pose.yaw);
   camera.position.set(pose.x+fX*.32,1.57+pose.bob,pose.z+fZ*.32);
   camera.setTarget(new B.Vector3(camera.position.x+Math.sin(pose.look)*6.7,1.97+pose.bob,camera.position.z+Math.cos(pose.look)*6.7));
   const portrait=engine.getAspectRatio(camera)<1;
   camera.fovMode=portrait?B.Camera.FOVMODE_HORIZONTAL_FIXED:B.Camera.FOVMODE_VERTICAL_FIXED;
   camera.fov=portrait?.715:.91;
   return pose;
  }
  place();
  return {
   scene,camera,boat,get duration(){return SMALL_WORLD_DURATION;},get chapterMetrics(){return room?.metrics||null;},
   pose(){return pose;},ready(){return room?.ready||Promise.resolve(false);},
   update(dt){
    if(disposed)return pose;
    const d=Number.isFinite(dt)?Math.max(0,Math.min(.12,dt)):0;
    elapsed=Math.min(SMALL_WORLD_DURATION,elapsed+d);
    look+=(targetLook-look)*Math.min(1,d*8);
    return place();
   },
   lookBy(delta){if(disposed||!Number.isFinite(delta))return;targetLook=Math.max(-1.15,Math.min(1.15,targetLook+delta));},
   lookAt(offset){if(disposed||!Number.isFinite(offset))return;targetLook=Math.max(-1.15,Math.min(1.15,offset));},
   render(){if(!disposed)scene.render();},
   dispose(){if(disposed)return;disposed=true;nextBackdrop=null;room?.dispose();room=null;scene.dispose();}
  };
 }catch(error){try{room?.dispose();}catch{}try{scene?.dispose();}catch{}throw error;}
}
