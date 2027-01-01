// Magical Shuttle arrival cutscene. Plays after the Esplanade loading
// overlay, before gameplay controls. Self-contained: game.js only ticks
// this module and asks whether it currently owns the camera.
import {shouldPlayArrivalCinematic,markArrivalCinematicSeen,arrivalCinematicForced} from "./policy.js?v=shuttle7";
import {createAvatarAdapter} from "./avatar-adapter.js?v=shuttle7";
import {createArrivalAudio} from "./audio.js?v=shuttle7";
import {buildMagicalShuttle,preloadMagicalShuttle,shuttleDoorWorld,shuttleClearWorld,shuttleDoorFrame} from "./bus.js?v=shuttle7";

const DURATION=16.2;
const SPAWN={x:0,y:0,z:123,yaw:Math.PI};
// Coach sits across the open Esplanade, nose east, door facing the spawn.
const PARK={x:1.2,z:129.1,yaw:Math.PI/2};
const START={x:-18.5,z:129.1,yaw:Math.PI/2};
const LEAVE={x:20.5,z:129.1,yaw:Math.PI/2};
const WALK_END={x:2.4,z:122.6};

const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const easeOut=t=>1-(1-clamp(t,0,1))**3;
const easeIn=t=>clamp(t,0,1)**2;

function mixAngle(a,b,t){
  const d=Math.atan2(Math.sin(b-a),Math.cos(b-a));
  return a+d*t;
}

export function createArrivalCinematic({
  world,canvas,prefs,getUserId=()=>null,studio=false,volume=()=>.75
}={}){
  if(!world?.scene||!world.player||!world.camera)return null;
  const scene=world.scene,gameCamera=world.camera;
  const avatar=createAvatarAdapter(world);
  const audio=createArrivalAudio({volume});
  const shell=document.getElementById("game-shell");
  let active=false,ownsCamera=false,elapsed=0,clock0=0,hold=false,bus=null,cineCam=null;
  let overlay=null,fade=null,skip=null,caption=null,armed=false;
  let finished=false,started=false,restore=null,speed=0,airborne=false;
  let doorCue=false,brakeCue=false,cheerCue=false,booting=false;
  preloadMagicalShuttle(scene);

  function loadingCovered(){
    const node=document.getElementById("loading");
    return !!(node&&!node.classList.contains("hidden")&&node.dataset.phase==="entry");
  }

  function makeOverlay(){
    overlay=document.createElement("div");
    overlay.className="arrival-cinematic-letterbox";
    overlay.setAttribute("aria-hidden","true");
    fade=document.createElement("div");
    fade.className="arrival-cinematic-fade";
    skip=document.createElement("button");
    skip.type="button";
    skip.className="arrival-cinematic-skip";
    skip.textContent="Skip";
    skip.setAttribute("aria-label","Skip arrival cinematic");
    caption=document.createElement("div");
    caption.className="arrival-cinematic-caption";
    caption.textContent="Welcome to Virtual Kingdom";
    shell.append(overlay,fade,skip,caption);
    skip.addEventListener("click",event=>{event.preventDefault();event.stopPropagation();skipNow();});
  }

  function clearOverlay(){
    overlay?.remove();fade?.remove();skip?.remove();caption?.remove();
    overlay=fade=skip=caption=null;
  }

  function hideHud(hide){
    shell?.classList.toggle("arrival-cinematic",!!hide);
    const touch=document.getElementById("touch-controls");
    if(touch)touch.classList.toggle("hidden",!!hide||!worldEnteredSafe());
  }
  function worldEnteredSafe(){
    return document.getElementById("splash-screen")?.classList.contains("splash-dismissed");
  }

  function ensureCamera(){
    if(cineCam)return cineCam;
    cineCam=new BABYLON.FreeCamera("arrival-cinematic-camera",new BABYLON.Vector3(8,4.4,134),scene);
    cineCam.minZ=.08;cineCam.maxZ=gameCamera.maxZ||400;
    cineCam.fov=gameCamera.fov||1.04;
    cineCam.inputs?.clear();
    return cineCam;
  }

  function look(camera,from,to){
    camera.position.copyFrom(from);
    camera.setTarget(to);
  }

  function busPose(t){
    if(t<4.1){
      const u=easeOut(t/4.1);
      return {x:lerp(START.x,PARK.x,u),z:lerp(START.z,PARK.z,u),yaw:PARK.yaw,travel:Math.abs(PARK.x-START.x)*u};
    }
    if(t<13.15)return {x:PARK.x,z:PARK.z,yaw:PARK.yaw,travel:Math.abs(PARK.x-START.x),brake:t>3.35?smooth((t-3.35)/.75):0};
    const u=easeIn((t-13.15)/2.35);
    return {x:lerp(PARK.x,LEAVE.x,u),z:lerp(PARK.z,LEAVE.z,u),yaw:PARK.yaw,travel:Math.abs(PARK.x-START.x)+Math.abs(LEAVE.x-PARK.x)*u,brake:0};
  }

  function guestPose(t,door,clear){
    const hidden=t<5.55;
    const frame=bus?shuttleDoorFrame(bus):null;
    const inside=frame?frame.inside:door;
    const step=frame?{x:lerp(frame.inside.x,frame.outside.x,.72),z:lerp(frame.inside.z,frame.outside.z,.72)}:door;
    const face=frame?Math.atan2(frame.ox,frame.oz):Math.PI;
    if(hidden)return {hidden:true,x:inside.x,y:.92,z:inside.z,yaw:face,speed:0,air:false,cheer:0};
    if(t<6.35){
      const u=smooth((t-5.55)/.8);
      return {hidden:false,x:lerp(inside.x,step.x,u),y:lerp(.92,.36,u),z:lerp(inside.z,step.z,u),yaw:face,speed:1.05,air:false,cheer:0};
    }
    if(t<7.25){
      const u=smooth((t-6.35)/.9);
      const bounce=Math.sin(u*Math.PI)*.04;
      return {hidden:false,x:lerp(step.x,door.x,u),y:lerp(.36,0,u)+bounce,z:lerp(step.z,door.z,u),yaw:face,speed:1.15,air:false,cheer:0};
    }
    if(t<10.7){
      const u=smooth((t-7.25)/3.45);
      const x=lerp(door.x,clear.x,u),z=lerp(door.z,clear.z,u);
      return {hidden:false,x,y:0,z,yaw:Math.atan2(clear.x-door.x,clear.z-door.z),speed:2.05,air:false,cheer:0};
    }
    if(t<12.55){
      const u=(t-10.7)/1.85;
      const hop=Math.sin(clamp(u,0,1)*Math.PI)*.92;
      const cheer=u<.18?smooth(u/.18):u>.78?smooth((1-u)/.22):1;
      return {hidden:false,x:clear.x,y:hop,z:clear.z,yaw:Math.PI,speed:0,air:hop>.04,cheer};
    }
    const u=smooth((t-12.55)/1.5);
    return {hidden:false,x:lerp(clear.x,SPAWN.x,u),y:0,z:lerp(clear.z,SPAWN.z,u),yaw:Math.PI,speed:u<1?1.6:0,air:false,cheer:0};
  }

  function cameraShot(t,guest){
    const portrait=(canvas?.clientHeight||window.innerHeight)>(canvas?.clientWidth||window.innerWidth);
    const lift=portrait?1.15:0;
    const frame=bus?shuttleDoorFrame(bus):{outside:{x:PARK.x+2.9,z:PARK.z-1.4},ox:0,oz:-1};
    const door=frame.outside;
    const sideX=-frame.oz,sideZ=frame.ox;
    if(t<4.15){
      const u=smooth(t/4.15);
      return {
        from:new BABYLON.Vector3(lerp(-8.6,door.x-1.6,u),lerp(1.22,1.16,u)+lift*.1,lerp(door.z+frame.oz*5.4,door.z+frame.oz*4.6,u)),
        to:new BABYLON.Vector3(lerp(-5.2,door.x+.4,u),1.55,lerp(PARK.z,door.z,u))
      };
    }
    if(t<5.55){
      // Hold a beat on the doorway as the leaves slide open.
      return {
        from:new BABYLON.Vector3(door.x+frame.ox*3.5+sideX*1.15,1.18+lift*.08,door.z+frame.oz*3.5+sideZ*1.15),
        to:new BABYLON.Vector3(door.x-frame.ox*.15,1.42,door.z-frame.oz*.15)
      };
    }
    if(t<7.25){
      const u=smooth((t-5.55)/1.7);
      return {
        from:new BABYLON.Vector3(
          lerp(door.x+frame.ox*3.4+sideX*1.1,guest.x+frame.ox*2.6+sideX*1.7,u),
          lerp(1.16,1.22,u)+lift*.08,
          lerp(door.z+frame.oz*3.4+sideZ*1.1,guest.z+frame.oz*2.6+sideZ*1.7,u)
        ),
        to:new BABYLON.Vector3(lerp(door.x,guest.x,u),lerp(1.38,1.22,u),lerp(door.z,guest.z,u))
      };
    }
    if(t<10.7){
      return {
        from:new BABYLON.Vector3(guest.x+sideX*2.15+frame.ox*.4,1.24+lift*.08,guest.z+sideZ*2.15+frame.oz*.4),
        to:new BABYLON.Vector3(guest.x,1.28,guest.z)
      };
    }
    if(t<12.7){
      return {
        from:new BABYLON.Vector3(guest.x+sideX*2.5+frame.ox*.8,1.22+lift*.08,guest.z+sideZ*2.5+frame.oz*.8),
        to:new BABYLON.Vector3(guest.x,1.48,guest.z)
      };
    }
    const target=gameCamera.target;
    const radius=gameCamera.radius,alpha=gameCamera.alpha,beta=gameCamera.beta;
    const gx=target.x+radius*Math.cos(alpha)*Math.sin(beta);
    const gy=target.y+radius*Math.cos(beta);
    const gz=target.z+radius*Math.sin(alpha)*Math.sin(beta);
    const u=smooth((t-12.7)/3.5);
    return {
      from:new BABYLON.Vector3(lerp(guest.x+sideX*2.3,gx,u),lerp(1.32+lift*.08,gy,u),lerp(guest.z+sideZ*2.3,gz,u)),
      to:new BABYLON.Vector3(lerp(guest.x,target.x,u),lerp(1.6,target.y,u),lerp(guest.z,target.z,u))
    };
  }

  function applyFrame(dt){
    const t=elapsed;
    const pose=busPose(t);
    if(bus){
      bus.root.position.set(pose.x,0,pose.z);
      bus.root.rotation.y=pose.yaw;
      bus.setWheelSpin(pose.travel);
      bus.setBrake?.(pose.brake||0);
      const door=t<4.25?0:t<5.05?smooth((t-4.25)/.8):t<12.9?1:1-smooth((t-12.9)/.7);
      bus.setDoor(door);
    }
    const door=bus?shuttleDoorWorld(bus,.15):{x:PARK.x+3.7,z:PARK.z-2.5};
    const clear=bus?shuttleClearWorld(bus,4.8):WALK_END;
    const guest=guestPose(t,door,clear);
    avatar.setVisible(!guest.hidden);
    avatar.place(guest.x,guest.y,guest.z,guest.yaw);
    speed=guest.speed;airborne=guest.air;
    avatar.pose(dt,guest.speed,false,guest.air,0);
    if(guest.cheer)avatar.cheer(guest.cheer);
    if(!brakeCue&&t>=3.55){brakeCue=true;audio.hiss();}
    if(!doorCue&&t>=4.4){doorCue=true;audio.door();}
    if(!cheerCue&&t>=10.7){cheerCue=true;avatar.wave();}
    if(caption)caption.classList.toggle("is-on",t>10.6&&t<13.3);
    const covered=loadingCovered();
    if(fade)fade.classList.toggle("is-clear",!covered&&elapsed>.35&&elapsed<15.55);
    const cam=ensureCamera();
    const shot=cameraShot(t,guest.hidden?{x:PARK.x-1.4,z:PARK.z+2.2}:guest);
    look(cam,shot.from,shot.to);
    scene.activeCamera=cam;
    ownsCamera=true;
  }

  function restoreGameplay(){
    avatar.setVisible(true);
    avatar.place(SPAWN.x,0,SPAWN.z,SPAWN.yaw);
    avatar.pose(.016,0,false,false,0);
    world.player.position.y=0;
    gameCamera.alpha=restore?.alpha??Math.PI/2;
    gameCamera.beta=restore?.beta??1.358;
    gameCamera.radius=restore?.radius??Number(prefs?.distance||13);
    gameCamera.target.set(SPAWN.x,1.5,SPAWN.z);
    gameCamera.inertialAlphaOffset=gameCamera.inertialBetaOffset=gameCamera.inertialRadiusOffset=0;
    scene.activeCamera=gameCamera;
    gameCamera.attachControl(canvas,true);
    ownsCamera=false;
  }

  function finish({skipped=false}={}){
    if(!active&&finished)return;
    active=false;finished=true;armed=false;
    audio.fadeMusic(0,.35);
    audio.stopMusic();
    restoreGameplay();
    hideHud(false);
    if(fade){fade.classList.remove("is-clear");}
    clearOverlay();
    bus?.dispose();bus=null;
    cineCam?.dispose();cineCam=null;
    markArrivalCinematicSeen(sessionStorage,getUserId());
    canvas?.focus?.({preventScroll:true});
    if(skipped)speed=0;
  }

  function skipNow(){
    if(!active||!armed)return;
    finish({skipped:true});
  }

  function onKey(event){
    if(!active||!armed)return;
    if(["Escape","Enter"," ","Spacebar"].includes(event.key)){
      event.preventDefault();skipNow();
    }
  }
  function onPointer(event){
    if(!active||!armed)return;
    if(event.target?.closest?.(".arrival-cinematic-skip"))return;
    skipNow();
  }

  async function start(){
    if(active||studio||booting)return false;
    booting=true;
    started=true;finished=false;elapsed=0;clock0=performance.now();armed=false;
    doorCue=brakeCue=cheerCue=false;
    restore={alpha:gameCamera.alpha,beta:gameCamera.beta,radius:gameCamera.radius};
    gameCamera.detachControl();
    hideHud(true);
    makeOverlay();
    if(fade)fade.classList.remove("is-clear");
    try{bus=await buildMagicalShuttle(scene);}
    catch(error){console.warn("Magical Shuttle unavailable",error);bus=null;}
    if(!started){booting=false;bus?.dispose();bus=null;return false;}
    active=true;
    avatar.setVisible(false);
    avatar.place(PARK.x-2,1,PARK.z+3.4,-Math.PI/2);
    audio.unlock().then(()=>{audio.startMusic();audio.fadeMusic(Math.max(0,Math.min(1,volume())),.4);});
    applyFrame(.016);
    setTimeout(()=>{armed=true;},420);
    window.addEventListener("keydown",onKey);
    canvas?.addEventListener("pointerup",onPointer);
    booting=false;
    return true;
  }

  function maybeStart(){
    if(started||active||studio)return false;
    if(!document.getElementById("splash-screen")?.classList.contains("splash-dismissed"))return false;
    if(!document.getElementById("character-creator")?.classList.contains("hidden"))return false;
    const reduced=!!prefs?.motion||!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if(!shouldPlayArrivalCinematic({userId:getUserId(),studio,reducedMotion:reduced&&!arrivalCinematicForced()})){
      started=true;return false;
    }
    start();
    return false;
  }

  function replay(){
    if(active||booting)return false;
    started=false;finished=false;
    start();
    return true;
  }

  function tick(dt){
    if(!active){
      maybeStart();
      return active;
    }
    if(loadingCovered())clock0=performance.now();
    else if(!hold)elapsed=Math.max(0,(performance.now()-clock0)/1000);
    applyFrame(dt);
    if(elapsed>=DURATION)finish();
    return active;
  }

  function dispose(){
    window.removeEventListener("keydown",onKey);
    canvas?.removeEventListener("pointerup",onPointer);
    if(active)finish({skipped:true});
    audio.dispose();
  }

  return {
    get active(){return active;},
    get ownsCamera(){return ownsCamera;},
    get speed(){return speed;},
    get airborne(){return airborne;},
    maybeStart,replay,tick,skip:skipNow,dispose,finish,
    async previewAt(time){
      if(!active)await start();
      hold=true;elapsed=Math.max(0,Number(time)||0);applyFrame(.016);
    }
  };
}
