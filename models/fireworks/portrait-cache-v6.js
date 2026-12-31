// Locally rendered guest head portraits for a ranked match. No account data
// or external image URLs. A single short-lived engine is built only during
// rooftop waiting/countdown; phones and unsupported GPUs use the SVG fallback.
export function createFireworksPortraitCache({B,rigFactory,normalizeLook,enabled=()=>true,canBuild=()=>true}={}){
 const cache=new Map(),pending=new Map();let working=false,generation=0,timer=null,inFlight=null,surface=null;
 const keyFor=look=>JSON.stringify(Object.fromEntries(Object.entries(normalizeLook(look||{})).sort(([a],[b])=>a.localeCompare(b))));
 const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
 function disposeSurface(){const s=surface;surface=null;try{s?.engine?.dispose();}catch{}}
 function getSurface(){
  if(surface)return surface;
  if(!B?.Engine?.isSupported())return null;
  const canvas=document.createElement("canvas");canvas.width=160;canvas.height=160;
  const engine=new B.Engine(canvas,false,{preserveDrawingBuffer:true,stencil:false,adaptToDeviceRatio:false});
  engine.setHardwareScalingLevel(1);engine.resize();return surface={canvas,engine};
 }
 async function render(look){
  let scene=null,rig=null;
  try{
   const s=getSurface();if(!s)return null;const {engine,canvas}=s;
   scene=new B.Scene(engine);scene.clearColor=new B.Color4(.15,.23,.32,1);scene.shadowsEnabled=false;
   const hemi=new B.HemisphericLight("fw-head-hemi",new B.Vector3(0,1,0),scene);hemi.intensity=.8;hemi.groundColor=new B.Color3(.33,.3,.26);
   const keyLight=new B.DirectionalLight("fw-head-key",new B.Vector3(-.35,-.5,-.7),scene);keyLight.intensity=.72;
   const rim=new B.DirectionalLight("fw-head-rim",new B.Vector3(.3,-.5,.5),scene);rim.intensity=.32;
   rig=rigFactory(scene,look);rig.step?.(.02,false,false);
   const tall=/champion|tricorn|pointed|top hat|helm/i.test(look.hat||""),long=/long|waves|ponytail/i.test(look.hairStyle||"");
   const targetY=tall?2.74:long?2.51:2.67,radius=tall?2.48:long?2.25:1.92;
   const camera=new B.ArcRotateCamera("fw-head-camera",Math.PI/2+.12,1.46,radius,new B.Vector3(0,targetY,0),scene);
   camera.fov=.65;camera.minZ=.08;scene.activeCamera=camera;scene.render();
   let timeout;const ready=await Promise.race([scene.whenReadyAsync().then(()=>true),new Promise(r=>{timeout=setTimeout(()=>r(false),1300);})]);
   clearTimeout(timeout);if(!ready)return null;
   scene.render();await nextFrame();scene.render();
   const uri=canvas.toDataURL("image/webp",.86);
   return /^data:image\/(webp|png);base64,[A-Za-z0-9+/=]+$/.test(uri)&&uri.length<120000?uri:null;
  }catch{return null;}finally{try{rig?.dispose();}catch{}try{scene?.dispose();}catch{}}
 }
 async function pump(){
  timer=null;if(working||!enabled()||!canBuild()){if(!working)disposeSurface();return;}
  const pair=pending.entries().next().value;if(!pair){disposeSurface();return;}
  const [key,look]=pair;pending.delete(key);if(cache.has(key)){timer=setTimeout(pump,20);return;}working=true;inFlight=key;const rev=generation;
  try{const uri=await render(look);if(rev===generation&&uri){cache.set(key,uri);while(cache.size>8)cache.delete(cache.keys().next().value);}}
  finally{working=false;inFlight=null;if(rev===generation&&pending.size&&enabled()&&canBuild())timer=setTimeout(pump,50);else disposeSurface();}
 }
 return {
  prepare(looks){
   if(!enabled()||!canBuild()||!Array.isArray(looks))return;
   for(const look of looks.slice(0,8)){try{const k=keyFor(look);if(!cache.has(k)&&!pending.has(k)&&inFlight!==k)pending.set(k,normalizeLook(look||{}));}catch{}}
   while(pending.size>8)pending.delete(pending.keys().next().value);
   if(!working&&timer===null&&pending.size)timer=setTimeout(pump,20);
  },
  get(look){try{return cache.get(keyFor(look))||null;}catch{return null;}},
  clear(){generation++;cache.clear();pending.clear();if(timer!==null)clearTimeout(timer);timer=null;if(!working)disposeSurface();},
  get size(){return cache.size;}
 };
}
