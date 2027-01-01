// Magical Shuttle arrival cutscene. Plays after the Esplanade loading
// overlay, before gameplay controls. Self-contained: game.js only ticks
// this module and asks whether it currently owns the camera.
import {shouldPlayArrivalCinematic,markArrivalCinematicSeen,arrivalCinematicForced} from "./policy.js?v=shuttle1";
import {createAvatarAdapter} from "./avatar-adapter.js?v=shuttle1";
import {createArrivalAudio} from "./audio.js?v=shuttle1";
import {buildMagicalShuttle,shuttleDoorWorld} from "./bus.js?v=shuttle1";

const DURATION=16.2;
const SPAWN={x:0,y:0,z:123,yaw:Math.PI};
// Coach sits across the open Esplanade, nose east, door facing the spawn.
const PARK={x:1.2,z:129.1,yaw:Math.PI/2};
const START={x:-18.5,z:129.1,yaw:Math.PI/2};
const LEAVE={x:20.5,z:129.1,yaw:Math.PI/2};
const WALK_END={x:1.6,z:123.4};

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
  let doorCue=false,brakeCue=false,cheerCue=false;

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
    if(t<13.15)return {x:PARK.x,z:PARK.z,yaw:PARK.yaw,travel:Math.abs(PARK.x-START.x)};
    const u=easeIn((t-13.15)/2.35);
    return {x:lerp(PARK.x,LEAVE.x,u),z:lerp(PARK.z,LEAVE.z,u),yaw:PARK.yaw,travel:Math.abs(PARK.x-START.x)+Math.abs(LEAVE.x-PARK.x)*u};
  }

  function guestPose(t,door){
    const hidden=t<5.15;
    if(hidden)return {hidden:true,x:door.x,y:1.05,z:door.z,yaw:Math.PI,speed:0,air:false,cheer:0};
    if(t<6.55){
      const u=smooth((t-5.15)/1.4);
      const bounce=Math.sin(u*Math.PI)*.14;
      return {hidden:false,x:lerp(door.x,door.x-.15,u),y:lerp(1.05,.02,u)+bounce,z:lerp(door.z,door.z-1.35,u),yaw:Math.PI,speed:1.55,air:u<.92,cheer:0};
    }
    if(t<10.55){
      const u=smooth((t-6.55)/4);
      const x=lerp(door.x-.15,WALK_END.x,u),z=lerp(door.z-1.35,WALK_END.z,u);
      const yaw=Math.atan2(WALK_END.x-(door.x-.15),WALK_END.z-(door.z-1.35));
      return {hidden:false,x,y:0,z,yaw,speed:2.2,air:false,cheer:0};
    }
    if(t<12.55){
      const u=(t-10.55)/2;
      const hop=Math.sin(clamp(u,0,1)*Math.PI)*1.05;
      const cheer=u<.18?smooth(u/.18):u>.78?smooth((1-u)/.22):1;
      return {hidden:false,x:WALK_END.x,y:hop,z:WALK_END.z,yaw:Math.PI,speed:0,air:hop>.04,cheer};
    }
    const u=smooth((t-12.55)/1.5);
    return {hidden:false,x:lerp(WALK_END.x,SPAWN.x,u),y:0,z:lerp(WALK_END.z,SPAWN.z,u),yaw:Math.PI,speed:u<1?1.6:0,air:false,cheer:0};
  }

  function cameraShot(t,guest){
    const portrait=(canvas?.clientHeight||window.innerHeight)>(canvas?.clientWidth||window.innerWidth);
    const lift=portrait?1.15:0;
    if(t<4.2){
      const u=smooth(t/4.2);
      return {
        from:new BABYLON.Vector3(lerp(-9.4,-3.6,u),lerp(4.8,3.9,u)+lift*.4,lerp(114.8,115.6,u)),
        to:new BABYLON.Vector3(lerp(-8,1.2,u),2.05,129.1)
      };
    }
    if(t<6.7){
      const u=smooth((t-4.2)/2.5);
      return {
        from:new BABYLON.Vector3(lerp(-2.4,guest.x-3.6,u),lerp(3.5,2.55,u)+lift*.25,lerp(117.6,guest.z-5.1,u)),
        to:new BABYLON.Vector3(lerp(1.2,guest.x,u),lerp(1.9,1.65,u),lerp(128.2,guest.z,u))
      };
    }
    if(t<10.6){
      return {
        from:new BABYLON.Vector3(guest.x-3.8,2.45+lift*.25,guest.z-5.2),
        to:new BABYLON.Vector3(guest.x+.2,1.55,guest.z+.4)
      };
    }
    if(t<12.7){
      return {
        from:new BABYLON.Vector3(guest.x-2.6,2.15+lift*.2,guest.z-4.4),
        to:new BABYLON.Vector3(guest.x,1.85,guest.z)
      };
    }
    const target=gameCamera.target;
    const radius=gameCamera.radius,alpha=gameCamera.alpha,beta=gameCamera.beta;
    const gx=target.x+radius*Math.cos(alpha)*Math.sin(beta);
    const gy=target.y+radius*Math.cos(beta);
    const gz=target.z+radius*Math.sin(alpha)*Math.sin(beta);
    const u=smooth((t-12.7)/3.5);
    return {
      from:new BABYLON.Vector3(lerp(guest.x-2.6,gx,u),lerp(2.15+lift*.2,gy,u),lerp(guest.z-4.4,gz,u)),
      to:new BABYLON.Vector3(lerp(guest.x,target.x,u),lerp(1.7,target.y,u),lerp(guest.z,target.z,u))
    };
  }

  function applyFrame(dt){
    const t=elapsed;
    const pose=busPose(t);
    if(bus){
      bus.root.position.set(pose.x,0,pose.z);
      bus.root.rotation.y=pose.yaw;
      bus.setWheelSpin(pose.travel);
      const door=t<4.15?0:t<5.05?smooth((t-4.15)/.9):t<12.9?1:1-smooth((t-12.9)/.7);
      bus.setDoor(door);
    }
    const door=bus?shuttleDoorWorld(bus):{x:PARK.x-2.1,z:PARK.z+3.4};
    const guest=guestPose(t,door);
    avatar.setVisible(!guest.hidden);
    avatar.place(guest.x,guest.y,guest.z,guest.yaw);
    speed=guest.speed;airborne=guest.air;
    avatar.pose(dt,guest.speed,false,guest.air,0);
    if(guest.cheer)avatar.cheer(guest.cheer);
    if(!brakeCue&&t>=3.85){brakeCue=true;audio.hiss();}
    if(!doorCue&&t>=4.2){doorCue=true;audio.door();}
    if(!cheerCue&&t>=10.55){cheerCue=true;avatar.wave();}
    if(caption)caption.classList.toggle("is-on",t>10.4&&t<13.4);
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

  function start(){
    if(active||studio)return false;
    started=true;finished=false;active=true;elapsed=0;clock0=performance.now();armed=false;
    doorCue=brakeCue=cheerCue=false;
    restore={alpha:gameCamera.alpha,beta:gameCamera.beta,radius:gameCamera.radius};
    gameCamera.detachControl();
    hideHud(true);
    makeOverlay();
    if(fade)fade.classList.remove("is-clear");
    try{bus=buildMagicalShuttle(scene,{compact:!!window.matchMedia?.("(pointer:coarse)")?.matches});}
    catch(error){console.warn("Magical Shuttle unavailable",error);bus=null;}
    avatar.setVisible(false);
    avatar.place(PARK.x-2,1,PARK.z+3.4,-Math.PI/2);
    audio.unlock().then(()=>{audio.startMusic();audio.fadeMusic(Math.max(0,Math.min(1,volume())),.4);});
    applyFrame(.016);
    setTimeout(()=>{armed=true;},420);
    window.addEventListener("keydown",onKey);
    canvas?.addEventListener("pointerup",onPointer);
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
    return start();
  }

  function replay(){
    if(active)return false;
    started=false;finished=false;
    return start();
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
    previewAt(time){
      if(!active)start();
      hold=true;elapsed=Math.max(0,Number(time)||0);applyFrame(.016);
    }
  };
}
