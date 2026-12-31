import {SMALL_WORLD_CHAPTERS,SMALL_WORLD_DURATION,sampleSmallWorld} from "./ride-layout.js?v=sw1";
import {createSmallWorldMaterials,createBatchFactory,buildSmallWorldChapter,buildSmallWorldBoat} from "./ride-scenery.js?v=sw1";
export {SMALL_WORLD_CHAPTERS,SMALL_WORLD_DURATION,sampleSmallWorld};

// One independent scene in the SAME engine/context as the park. No second
// WebGL context, remote assets, soundtrack, account writes, or accumulation
// of all show rooms. The previous chapter is disposed before the next builds.
export function createSmallWorldRide(engine,{compact=false,reducedMotion=false,B=BABYLON}={}){
 if(!engine)throw TypeError("Small World requires an active graphics engine");
 let scene,room,boat,camera,batch,elapsed=0,disposed=false,look=0,targetLook=0,index=-1,pose;
 try{
  scene=new B.Scene(engine);
  scene.clearColor=new B.Color4(.025,.018,.055,1);scene.ambientColor=new B.Color3(.20,.18,.26);scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogDensity=.018;scene.fogColor=new B.Color3(.08,.06,.13);scene.shadowsEnabled=false;
  // Simulated theatrical bounce and spotlight colours, with two stable
  // inexpensive lights. All sets use painted vertex colours, no textures.
  const hemi=new B.HemisphericLight("small-world-stage-fill",new B.Vector3(0,1,.18),scene);
  hemi.intensity=.99;hemi.diffuse.set(1,.95,.92);hemi.groundColor.set(.31,.31,.47);
  const key=new B.DirectionalLight("small-world-theatre-key",new B.Vector3(-.36,-.60,.42),scene);
  key.intensity=.56;key.diffuse.set(1,.91,.79);key.specular.set(.4,.35,.31);
  const mat=createSmallWorldMaterials(B,scene);batch=createBatchFactory(B,scene,mat,compact);boat=buildSmallWorldBoat(B,scene,batch);
  camera=new B.FreeCamera("small-world-passenger-camera",new B.Vector3(0,1.8,-16),scene);camera.minZ=.045;camera.maxZ=55;scene.activeCamera=camera;
  function replaceRoom(next){if(room){room.dispose();room=null;}index=next;room=buildSmallWorldChapter(B,scene,batch,SMALL_WORLD_CHAPTERS[next],compact);}
  function place(){
   pose=sampleSmallWorld(elapsed,{reducedMotion,lookOffset:look});
   if(index!==pose.index)replaceRoom(pose.index);
   boat.position.set(pose.x,pose.bob,pose.z);boat.rotation.y=pose.yaw;
   room.update(elapsed,reducedMotion);
   const fX=Math.sin(pose.yaw),fZ=Math.cos(pose.yaw);
   camera.position.set(pose.x-fX*.48,1.65+pose.bob,pose.z-fZ*.48);
   camera.setTarget(new B.Vector3(camera.position.x+Math.sin(pose.look)*6.7,1.96+pose.bob,camera.position.z+Math.cos(pose.look)*6.7));
   const portrait=engine.getAspectRatio(camera)<1;
   camera.fovMode=portrait?B.Camera.FOVMODE_HORIZONTAL_FIXED:B.Camera.FOVMODE_VERTICAL_FIXED;
   camera.fov=portrait?.94:1.03;
   return pose;
  }
  place();
  return {
   scene,camera,boat,get duration(){return SMALL_WORLD_DURATION;},get chapterMetrics(){return room?.metrics||null;},
   pose(){return pose;},
   update(dt){
    if(disposed)return pose;
    const d=Number.isFinite(dt)?Math.max(0,Math.min(.12,dt)):0;
    elapsed=Math.min(SMALL_WORLD_DURATION,elapsed+d);
    look+=(targetLook-look)*Math.min(1,d*8);
    return place();
   },
   lookBy(delta){if(disposed||!Number.isFinite(delta))return;targetLook=Math.max(-.65,Math.min(.65,targetLook+delta));},
   lookAt(offset){if(disposed||!Number.isFinite(offset))return;targetLook=Math.max(-.65,Math.min(.65,offset));},
   render(){if(!disposed)scene.render();},
   dispose(){if(disposed)return;disposed=true;room?.dispose();room=null;scene.dispose();}
  };
 }catch(error){try{room?.dispose();}catch{}try{scene?.dispose();}catch{}throw error;}
}
