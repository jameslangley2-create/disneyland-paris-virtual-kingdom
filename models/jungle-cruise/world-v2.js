// One engine and a single resident room. Gameplay coordinates always remain
// those of the canonical, unzoomed whole-room camera.
import {SCENE_LAYOUTS, cameraForScene, projectPhoto} from "./rules-v2.js";
import {buildSceneA} from "./scenery-v2-a.js";
import {buildSceneB,sceneryBLighting} from "./scenery-v2-b.js";
import {createWildlifeA,createPropA} from "./wildlife-v2-a.js";
import {createWildlifeB} from "./wildlife-v2-b.js";
import {buildSafariBoat} from "./boat-v2.js?v=portrait-quality-0051";
const A_NAMES=new Set(["dock","elephant","tiki"]),A_ANIMALS=new Set(["elephant","hippo","crocodile"]);
const A_LIGHT={dock:{ambient:"#f4e8cd",sun:"#fff0d0",ground:"#66845d",river:"#517e62",fog:"#334b38",intensity:1},elephant:{ambient:"#f4e8cd",sun:"#fff0d0",ground:"#66845d",river:"#597d65",fog:"#345e47",intensity:1},tiki:{ambient:"#f4e8cd",sun:"#fff0d0",ground:"#66845d",river:"#6c8754",fog:"#3c5f40",intensity:1}};
const BASE_W=1600,BASE_H=900;
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function cameraCrop(s,zoom=1,aspect=BASE_W/BASE_H){
  const f=clamp(zoom,1,2.15);let w=BASE_W/f,h=f===1?BASE_H:w/aspect;
  if(h>BASE_H){h=BASE_H;w=h*aspect;}
  const {u,v}=projectPhoto(s.scene,s.boat.x,.8,s.boat.z);
  const visible=(s.animals||[]).filter(a=>a.visible&&!a.captured);
  // Keep both the launch and every currently active subject in focus when
  // they fit. Otherwise prioritise the launch; the UI offers Overview.
  // Framing never moves the actual viewfinder or changes the shot protocol.
  const fit=(boat,targets,size,total,pad)=>{
    const half=size/2,min=Math.min(boat,...targets.map(v=>v-pad)),max=Math.max(boat,...targets.map(v=>v+pad));
    const lo=Math.max(half,max-half),hi=Math.min(total-half,min+half);
    return lo<=hi?clamp(boat,lo,hi):clamp(boat,half,total-half);
  };
  const cx=f===1?BASE_W/2:fit(u,visible.map(a=>a.u),w,BASE_W,108),cy=f===1?BASE_H/2:fit(v,visible.map(a=>a.v),h,BASE_H,72);
  return {x:cx-w/2,y:cy-h/2,w,h,zoom:BASE_W/w};
}
export function clientToCanonical(x,y,rect,crop){
 if(!rect.width||!rect.height||x<rect.left||x>rect.left+rect.width||y<rect.top||y>rect.top+rect.height)return null;
 return {u:Math.round(crop.x+(x-rect.left)/rect.width*crop.w),v:Math.round(crop.y+(y-rect.top)/rect.height*crop.h)};
}
export function canonicalToViewport(u,v,crop){return {x:(u-crop.x)/crop.w,y:(v-crop.y)/crop.h};}
export function createSafariWorld(canvas,{look,studio,quality=1,makeAvatar,onContextLost=()=>{}}={}){
 const B=globalThis.BABYLON;if(!B?.Engine)throw Error("The 3D engine did not load.");
 const engine=new B.Engine(canvas,false,{preserveDrawingBuffer:false,stencil:true,adaptToDeviceRatio:false});
 // Software WebGL and mobile devices receive the lighter art/shadow budget;
 // the actual avatar and canonical photo rules remain identical.
 try{if(/swiftshader|llvmpipe|software/i.test(engine.getGlInfo().renderer))quality=Math.min(quality,.65);}catch{}
 try{
 const compact=quality<.99;
 const scene=new B.Scene(engine),V=(x,y,z)=>new B.Vector3(x,y,z);
 scene.skipPointerMovePicking=true;scene.ambientColor=new B.Color3(.53,.53,.53);
 const camera=new B.FreeCamera("River expedition camera",V(0,24,-20),scene);camera.mode=B.Camera.ORTHOGRAPHIC_CAMERA;camera.minZ=.1;camera.maxZ=180;scene.activeCamera=camera;
 const hemi=new B.HemisphericLight("Forest bounce",V(0,1,0),scene),sun=new B.DirectionalLight("Tropical afternoon",V(.35,-.9,.25),scene);sun.position=V(-10,18,-11);hemi.intensity=.85;
 const shadows=!compact?new B.ShadowGenerator(1024,sun):null;
 if(shadows){shadows.bias=.001;shadows.normalBias=.035;shadows.usePercentageCloserFiltering=true;shadows.filteringQuality=B.ShadowGenerator.QUALITY_LOW;sun.shadowMinZ=1;sun.shadowMaxZ=70;}
 let accentLights=[]; let boat=buildSafariBoat(scene,{look,studio,makeAvatar,quality}),mounted=null,room=-1,actors=new Map,props=new Map,disposed=false,crop={x:0,y:0,w:1600,h:900,zoom:1},lastState=null,zoom=1,inspection=false;
 const resize=()=>{const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);const maxPixels=compact?900000:1900000,dpr=Math.min(compact?1.2:1.6,globalThis.devicePixelRatio||1,Math.sqrt(maxPixels/(w*h)));engine.setHardwareScalingLevel(1/dpr);engine.resize();if(lastState)setCamera(lastState);};
 const resizeObserver=typeof ResizeObserver!=="undefined"?new ResizeObserver(resize):null;resizeObserver?.observe(canvas);window.addEventListener("resize",resize);resize();
 const lost=e=>{e.preventDefault();onContextLost();};canvas.addEventListener("webglcontextlost",lost);
 const shadowsFor=()=>{if(!shadows)return;const map=shadows.getShadowMap();if(!map)return;map.renderList=[];for(const m of [...(typeof mounted?.shadowCasters==="function"?mounted.shadowCasters():mounted?.shadowCasters||[]),...(boat.shadowCasters||[]),...Array.from(actors.values()).flatMap(a=>a?.shadowCasters||[]),...Array.from(props.values()).flatMap(p=>p?.shadowCasters||[])])if(!m.isDisposed?.()&&m.getTotalVertices?.()>0)shadows.addShadowCaster(m,false);};
 function clearRoom(){for(const light of accentLights)light.dispose();accentLights=[];for(const a of actors.values())a.dispose();for(const p of props.values())p.dispose();actors.clear();props.clear();mounted?.dispose();mounted=null;}
 function mount(s){
  clearRoom();const lay=SCENE_LAYOUTS[s.scene],layout={length:lay.length,bends:lay.centerline,halfWidth:lay.halfWidth};
  mounted=(A_NAMES.has(s.scene)?buildSceneA:buildSceneB)(scene,s.scene,{quality,layout});room=s.roomIndex;
  const lighting=sceneryBLighting[s.scene]||A_LIGHT[s.scene]||A_LIGHT.dock,hex=B.Color3.FromHexString;
  hemi.diffuse=hex(lighting.ambient);hemi.groundColor=hex(lighting.ground);sun.diffuse=hex(lighting.sun);sun.intensity=lighting.intensity||1;
  scene.clearColor=B.Color4.FromColor3(hex(lighting.fog),1);
  for(const a of (mounted.accentLights||[]).slice(0,compact?1:2)){const l=new B.PointLight("Scene accent light",V(...a.position),scene);l.diffuse=hex(a.color);l.intensity=a.intensity;l.range=a.range;accentLights.push(l);}
  for(const a of s.animals){const fn=A_ANIMALS.has(a.species)?createWildlifeA:createWildlifeB;actors.set(a.id,fn(scene,a.species,{quality,kit:mounted.kit,id:a.id,variant:a.id}));}
  for(const p of s.props)props.set(p.id,createPropA(scene,p.kind,{quality,kit:mounted.kit,id:p.id,radius:p.radius}));
  shadowsFor();
 }
 function setCamera(s){
  const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);if(inspection){const b=s.boat;camera.position.set(b.x+3.05,2.17,b.z-2.5);camera.setTarget(V(b.x+.05,b.y+.84,b.z));camera.orthoLeft=-1.8;camera.orthoRight=1.8;camera.orthoTop=1.8/aspect;camera.orthoBottom=-1.8/aspect;return;}
  const c=cameraForScene(s.scene);camera.position.set(c.position.x,c.position.y,c.position.z);camera.setTarget(V(c.target.x,c.target.y,c.target.z));
  crop=cameraCrop(s,zoom,aspect);const l=c.orthoLeft,r=c.orthoRight,t=c.orthoTop,b=c.orthoBottom;
  // Off-axis ortho frustum crop (not a different world camera). This makes
  // the canonical screen crop invertible for authoritative photo checks.
  camera.orthoLeft=l+(r-l)*crop.x/BASE_W;camera.orthoRight=l+(r-l)*(crop.x+crop.w)/BASE_W;
  camera.orthoTop=t-(t-b)*crop.y/BASE_H;camera.orthoBottom=t-(t-b)*(crop.y+crop.h)/BASE_H;
 }
 function update(s,dtS=0){if(disposed)return;lastState=s;if(room!==s.roomIndex||!mounted)mount(s);setCamera(s);
  for(const a of s.animals){const actor=actors.get(a.id);if(!actor)continue;actor.root.position.set(a.x,a.y,a.z);actor.root.rotation.y=a.heading;actor.root.setEnabled(a.visible);actor.update(s.t,a);}
  for(const p of s.props){const actor=props.get(p.id);if(!actor)continue;actor.root.position.set(p.x,p.y,p.z);actor.root.setEnabled(!p.collected);actor.update?.(s.t,p);}
  mounted.update(s.sceneElapsedMs,s);boat.update(s.boat,s.t,dtS);
 }
 function setInspection(on){inspection=Boolean(on);if(lastState)setCamera(lastState);}
 // One tiny portrait from the actual inspected skipper, after the same
 // engine's draw. No generic head asset, extra scene, or recurring render.
 function skipperPortrait(){
  if(!inspection||!boat.rig?.head||typeof document==="undefined")return null;
  try{
   boat.rig.head.computeWorldMatrix(true);camera.getViewMatrix(true);camera.getProjectionMatrix(true);
   const w=engine.getRenderWidth(),h=engine.getRenderHeight(),p=B.Vector3.Project(boat.rig.head.getAbsolutePosition(),B.Matrix.Identity(),camera.getTransformationMatrix(),new B.Viewport(0,0,w,h));
   const side=Math.min(w,h,Math.max(42,w*.215));if(p.x-side/2<0||p.y-side/2<0||p.x+side/2>w||p.y+side/2>h)return null;
   const image=document.createElement("canvas");image.width=image.height=96;const ctx=image.getContext("2d",{willReadFrequently:true});ctx.drawImage(canvas,p.x-side/2,p.y-side/2,side,side,0,0,96,96);
   const px=ctx.getImageData(0,0,96,96).data;let opaque=0;for(let i=3;i<px.length;i+=4)opaque+=px[i];if(opaque<96*96*128)return null;
   return image.toDataURL("image/png");
  }catch{return null;}
 }
 function setZoom(n){zoom=clamp(n,1,2.15);if(lastState)setCamera(lastState);return crop;}
 function setLook(newLook){boat.dispose();boat=buildSafariBoat(scene,{look:newLook,studio,makeAvatar,quality});shadowsFor();if(lastState)boat.update(lastState.boat,lastState.t,0);}
 function reset(){room=-1;inspection=false;}
 function dispose(){if(disposed)return;disposed=true;resizeObserver?.disconnect();window.removeEventListener("resize",resize);canvas.removeEventListener("webglcontextlost",lost);clearRoom();boat.dispose();shadows?.dispose();scene.dispose();engine.dispose();}
 function metrics(){if(disposed)return {disposed:true,scene:scene.meshes.length,materials:scene.materials.length,textures:scene.textures.length};return {room,scene:scene.meshes.length,materials:scene.materials.length,textures:scene.textures.length,actors:actors.size,props:props.size,vertices:scene.meshes.reduce((n,m)=>n+(m.getTotalVertices?.()||0),0),activeMeshes:scene.getActiveMeshes()?.length||0,poseFrames:boat.poseFrames,width:engine.getRenderWidth(),height:engine.getRenderHeight(),compact};}
 return {engine,scene,camera,compact,update,draw:()=>scene.render(),get crop(){return crop;},setZoom,setInspection,skipperPortrait,setLook,reset,dispose,metrics};
 }catch(error){engine.dispose();throw error;}
}
