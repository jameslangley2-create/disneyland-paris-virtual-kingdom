import {installSafariLeaderboard} from "./safari-leaderboard.js?v=build0074";
import {CRUISE,sailingTick,resetSailing} from "./cruise-physics.js?v=build0074";
import {createSafariWorld} from "./world.js?v=build0074";

import {buildAnimal,smokePuff} from "./animals.js?v=build0074";
import {loadSafariLook,makeSafariAvatar,prepareSafariStudio} from "./avatar-adapter.js?v=build0074";
import {REWARD_CONFIG,medalForScore,readDemoSave,writeDemoSave} from "./rewards.js?v=build0074";
import {ANIMALS,SPAWNS,animalLife,clamp,pathFrame,sceneAt} from "./route.js?v=build0074";
import {createSafariCoop,makeRoomCode,normalizeRoomCode} from "./coop.js?v=build0074";
import {photoFrameAt,projectAnimalBounds,pickPhotoCandidate} from "./photo-framing.js?v=build0074";
import {PHOTO_FRAME_WIDTH,PHOTO_FRAME_ASPECT,cameraTiming,gradePhoto} from "./photo-rules.js?v=build0074";
import {rankedPhotoPoints} from "./ranked-projection.js?v=build0074";

import {bindBoatJoystick} from "./boat-input.js?v=build0074";

import {createSafariAlbum,updateSafariShotCard} from "./safari-album.js?v=build0074";

const SAVE=readDemoSave();
const SAFARI_LOGO=new URL("../jungle-cruise-skipper/jungle-cruise-logo.webp?v=build0070",import.meta.url).href;
const logoMarkup=(cls,alt="World-famous Jungle Cruise Tours")=>`<img class="${cls}" src="${SAFARI_LOGO}" alt="${alt}" width="960" height="408" decoding="async">`;

function audioCtx(){
 try{return audioCtx.ctx||(audioCtx.ctx=new (window.AudioContext||window.webkitAudioContext)());}catch{return null;}
}
function shutterSound(){
 const ctx=audioCtx();if(!ctx)return;
 const osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.type="square";osc.frequency.setValueAtTime(880,ctx.currentTime);osc.frequency.exponentialRampToValueAtTime(180,ctx.currentTime+.08);
 gain.gain.setValueAtTime(.0001,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.08,ctx.currentTime+.01);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.12);
 osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.13);
}
function bumpSound(){
 const ctx=audioCtx();if(!ctx)return;
 const osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.type="sawtooth";osc.frequency.setValueAtTime(90,ctx.currentTime);
 gain.gain.setValueAtTime(.0001,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.07,ctx.currentTime+.02);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.18);
 osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.2);
}

export async function startSkipperDemo(host,options={}){
 const params=new URLSearchParams(location.search);
 const debug=!options.park&&params.get("debug")==="1";

 host.innerHTML=`
  <canvas id="skipper-v4-canvas" aria-label="Jungle Cruise Photo Safari river"></canvas>
  <div class="safari-crossing" aria-hidden="true"></div>
  <div class="skipper-ui">
   <header class="skipper-top" hidden>
    <div class="skipper-brand">${logoMarkup("skipper-brand-logo","")}<div><small>VIRTUAL KINGDOM</small><h1>Photo Safari</h1></div></div>
    <div class="skipper-top-actions">
     <button type="button" data-act="pause">Pause</button>
    </div>
   </header>
   <section class="safari-hud" hidden>
    <div><small>CIRCUIT</small><strong data-hud="round">1</strong></div>
    <div><small>SCENE</small><strong data-hud="scene">Tiki Island</strong></div>
    <div><small>FUEL</small><strong data-hud="fuel">90</strong><i class="meter"><b data-hud="fuel-bar"></b></i></div>
    <div><small>FILM</small><strong data-hud="film">10</strong></div>
    <div><small>SCORE</small><strong data-hud="score">0</strong></div>
   </section>
   <div class="viewfinder" data-hud="finder" hidden>
    <i></i><i></i><i></i><i></i>
    <b class="finder-centre" aria-hidden="true"></b>
    <span data-hud="finder-label"></span>
   </div>
   <div class="shutter-flash" data-hud="flash" hidden></div>
   <p class="shot-banner" data-hud="shot" role="status" hidden></p>
   <p class="skipper-toast" data-hud="toast" role="status"></p>
   <p class="skipper-impact" data-hud="impact" hidden role="status"></p>
   <div class="skipper-menu">
    <h2 class="skipper-menu-title">${logoMarkup("skipper-menu-logo")}</h2>
    <p class="kicker skipper-menu-kicker">${options.ranked?"VIRTUAL KINGDOM · PHOTO SAFARI":"PRIVATE PRACTICE · NO LIVE REWARDS"}</p>
    <p>The boat drifts downriver on its own. Steer around rocks, reverse to hang back for a shot, aim the camera frame and photograph wildlife before it disappears. Collect fuel and film along the channel. Keep circling the river until your fuel runs out.</p>
    <p class="note">${options.ranked?"Ranked medals: Gold 100 · Silver 75 · Bronze 50 Park Coins. Completion alone earns 0.":"Practice only · Gold 100 · Silver 75 · Bronze 50 · Finish 0. Your wallet does not change."}</p>
    <p class="note skipper-medal-targets">Medal targets: Bronze 4,500 · Silver 9,500 · Gold 16,000 points.</p>
    <div class="coop-lobby" hidden>
     <p class="kicker">ONLINE CO-OP</p>
     <p class="note">One player steers. The other photographs. Both see the same cruise and both receive the medal.</p>
     <div class="skipper-actions">
      <button type="button" data-act="host-steer">Host · I steer</button>
      <button type="button" data-act="host-photo">Host · I photograph</button>
     </div>
     <label class="coop-join">Room code <input data-coop="code" maxlength="4" autocomplete="off" spellcheck="false"></label>
     <div class="skipper-actions">
      <button type="button" data-act="join-steer">Join · I steer</button>
      <button type="button" data-act="join-photo">Join · I photograph</button>
     </div>
     <p class="note" data-coop="status">No room yet.</p>
     <button type="button" data-act="coop-start" hidden>Start co-op cruise</button>
    </div>
    <div class="skipper-actions">
     <button type="button" data-act="start">Start safari</button>
     <button type="button" data-act="howto">How to play</button>
     <button type="button" data-act="park" hidden>Return to park</button>
    </div>
   </div>
   <div class="skipper-controls" hidden>
    <div class="boat-joystick-wrap">
     <div class="boat-joystick" aria-label="Boat thumb joystick: left and right to steer, up to accelerate, down to reverse">
      <span class="boat-joystick-guide guide-up" aria-hidden="true">▲</span><span class="boat-joystick-guide guide-left" aria-hidden="true">◀</span>
      <span class="boat-joystick-guide guide-right" aria-hidden="true">▶</span><span class="boat-joystick-guide guide-down" aria-hidden="true">▼</span>
      <span class="boat-joystick-thumb" aria-hidden="true"></span>
     </div>
     <small class="boat-control-caption">BOAT</small>
    </div>
   </div>
   <div class="end-panel" hidden>
    <div class="skipper-results-brand">${logoMarkup("skipper-results-logo")}</div>
    <h2 data-end="title">Safari album</h2>
    <p class="medal" data-end="medal"></p>
    <p class="end-total" data-end="total"></p>
    <p class="note" data-end="coins"></p>
    <div class="album" data-end="album"></div>
    <div class="skipper-actions">
     <button type="button" data-act="verify" hidden>Verify reward again</button>
     <button type="button" data-act="again">Cruise again</button>
     <button type="button" data-act="menu">Back to menu</button>
     <button type="button" data-act="park" hidden>Return to park</button>
    </div>
   </div>
   <div class="pause-panel" hidden>
    <h2>Paused</h2>
    <p>Fuel keeps still while you catch your breath.</p>
    <div class="skipper-actions">
     <button type="button" data-act="resume">Resume</button>
     <button type="button" data-act="menu">Menu</button>
     <button type="button" data-act="park" hidden>Return to park</button>
    </div>
   </div>
   <div class="help-panel" hidden>
    <h2>How to play</h2>
    <ul>
     <li>Desktop: arrow keys steer, reverse and accelerate. Move the mouse to aim, click to shoot.</li>
     <li>Phone: drag the left thumb joystick to steer, push up to accelerate or pull down to reverse. With your other finger, aim the camera and lift to photograph.</li>
     <li>Accelerate burns fuel fast. Reverse lets you wait for the perfect moment.</li>
     <li>Keep the entire visible animal inside the camera frame. A quick, centred photo scores best; partial, hidden and late animals score less.</li>
     <li>Animals pop into view for only a few seconds. Each animal can be photographed once per appearance. Empty frames use film too.</li>
     <li>Rocks and banks stop the boat briefly and cost 10 fuel. Fuel runs down whenever you move. Fuel cans give less on the second circuit and run out after that; film remains available. The cruise ends only when you run out of fuel.</li>
    </ul>
    <div class="skipper-actions"><button type="button" data-act="close-help">Close</button></div>
   </div>
   <div class="coop-banner" hidden data-hud="coop">CO-OP</div>
   <div class="debug-bar" hidden>
    <button type="button" data-act="finish-debug">Finish now</button>
   </div>
  </div>`;

 const canvas=host.querySelector("#skipper-v4-canvas");
 const ui={
  menu:host.querySelector(".skipper-menu"),
  top:host.querySelector(".skipper-top"),
  hud:host.querySelector(".safari-hud"),
  controls:host.querySelector(".skipper-controls"),
  end:host.querySelector(".end-panel"),
  pause:host.querySelector(".pause-panel"),
  help:host.querySelector(".help-panel"),
  finder:host.querySelector(".viewfinder"),
  flash:host.querySelector(".shutter-flash"),
  shot:host.querySelector(".shot-banner"),
  toast:host.querySelector("[data-hud=toast]"),
  coop:host.querySelector("[data-hud=coop]"),
  coopStatus:host.querySelector("[data-coop=status]"),
  coopStart:host.querySelector("[data-act=coop-start]"),
  debug:host.querySelector(".debug-bar")
 };
 if(debug)ui.debug.hidden=false;

 const journal=createSafariAlbum(host.querySelector("[data-end=album]"));
 const listenerScope=new AbortController();
 const board=options.ranked?installSafariLeaderboard(host,{load:options.leaderboard,signal:listenerScope.signal}):null;
 const listen=(element,type,callback)=>element.addEventListener(type,callback,{signal:listenerScope.signal});
 const look=options.appearance||await loadSafariLook();
 const studio=await prepareSafariStudio();
 const world=createSafariWorld(canvas,{quality:Math.min(1.15,window.devicePixelRatio||1),look,studio,makeAvatar:(scene,actor,clean)=>makeSafariAvatar(scene,actor,clean,studio)});
 const boat={root:new globalThis.BABYLON.TransformNode("safari-anchor",world.scene)};
 if(options.signal?.aborted){world.dispose();return null;}
 window.safariAssetsReady=true;
 const keys=new Set();
 const pointer={x:innerWidth/2,y:innerHeight/2,down:false,id:null};


 const state={
  mode:"menu",round:0,u:0,lat:0,speed:0,fuel:REWARD_CONFIG.startFuel,film:REWARD_CONFIG.startFilm,
  score:0,tick:0,lastPhotoTick:-1,transitionTick:-1,rankedAspect:null,lastControl:{steer:0,pace:0},steerVisual:0,coop:false,role:"solo",paused:false,actors:[],album:[],best:new Map(),toastUntil:0,shotUntil:0,events:[],startedAt:0,rankedToken:null,partner:false,boat:null
 };
 state.boat=boat;
 const joystick=bindBoatJoystick(host.querySelector(".boat-joystick"),{signal:listenerScope.signal,enabled:()=>state.mode==="play"&&!state.paused&&state.role!=="photo"});
 function clearControls(){
  joystick.reset();keys.clear();
  const id=pointer.id;pointer.id=null;pointer.down=false;
  if(id!==null&&canvas.hasPointerCapture?.(id))try{canvas.releasePointerCapture(id);}catch{}
  ui.finder.classList.remove("aiming");
 }
 let impactUntil=0;
 function showImpact(text="Boat stopped · fuel lost",duration=1000){
  const notice=host.querySelector("[data-hud=impact]");
  notice.textContent=text;notice.hidden=false;impactUntil=performance.now()+duration;
 }
 function hideImpact(){host.querySelector("[data-hud=impact]").hidden=true;impactUntil=0;}
 let coop=null,coopSendAt=0,starting=false,submitting=false,pendingReplay=null,verifyTimer=0;

 function toast(text,ms=1800){ui.toast.textContent=text;state.toastUntil=performance.now()+ms;}
 function hud(name){return host.querySelector(`[data-hud="${name}"]`);}

 function clearActors(){
  state.actors.forEach(actor=>{actor.animal.dispose();actor.smoke?.dispose();});
  state.actors=[];
 }

 function spawnRound(round){
  clearActors();
  world.setRoundHazards(round);
  SPAWNS[round%2].forEach(spawn=>{
   const animal=buildAnimal(world.scene,spawn.species,{quality:world.quality,id:spawn.id});
   const frame=pathFrame(spawn.u);
   const water=spawn.species==="hippo"||spawn.species==="crocodile";
   animal.root.position.set(frame.x+frame.nx*spawn.lat,water?0:world.bankHeight(spawn.lat),frame.z+frame.nz*spawn.lat);
   const toward=spawn.lat>0?-1:1,dx=frame.nx*toward,dz=frame.nz*toward;
   animal.root.rotation.y=Math.atan2(-dz,dx);
   animal.root.setEnabled(false);
   state.actors.push({spawn,animal,phase:"idle",t:0,shot:false,smoke:null});
  });
 }

 function placeBoat(){
  const frame=pathFrame(state.u);
  boat.root.position.set(frame.x+frame.nx*state.lat,.04,frame.z+frame.nz*state.lat);
  boat.root.rotation.y=frame.yaw;
  world.boat.root.position.copyFrom(boat.root.position);
  world.boat.root.rotation.y=frame.yaw;
 }

 function showMenu(){
  journal.clear();state.album=[];state.best.clear();ui.shot.replaceChildren();ui.shot.classList.remove("has-photo");
  state.mode="menu";state.paused=false;resetSailing(state);state.crossingUntil=0;clearControls();hideImpact();ui.top.hidden=true;
  host.querySelector("[data-act=pause]").hidden=true;ui.shot.hidden=true;ui.flash.hidden=true;ui.toast.textContent="";
  ui.menu.hidden=false;ui.hud.hidden=true;ui.controls.hidden=true;ui.end.hidden=true;ui.pause.hidden=true;ui.help.hidden=true;ui.finder.hidden=true;ui.coop.hidden=true;
  host.querySelectorAll("[data-act=park]").forEach(button=>{button.hidden=!options.park;});
  clearActors();
 }

 async function startCruise(fromRemote=false){
  if(starting||submitting||state.mode==="play")return;
  if(state.rankedToken&&pendingReplay){toast("Verify the completed expedition or return to the park.");return;}
  starting=true;
  let token=null,aspect=null,fuelRateVersion=2;
  if(options.ranked&&options.startRanked&&state.role==="solo"){
   const r=canvas.getBoundingClientRect();aspect=r.width/r.height;
   try{
    const receipt=await options.startRanked(aspect);
    if(options.signal?.aborted){starting=false;return;}
    if(receipt?.status!=="started"||!receipt?.token){
     toast(receipt?.status==="cooldown"?"Please wait "+receipt.remainingSeconds+" seconds before a ranked safari.":receipt?.status==="busy"?"Another safari is still active. Finish it first.":"Ranked safari unavailable. Try again.",2400);
     starting=false;return;
    }
    token=receipt.token;aspect=receipt.aspect;fuelRateVersion=receipt.fuelRateVersion===2?2:1;
   }catch{toast("Ranked safari could not start. Please try again.",2400);starting=false;return;}
  }
  starting=false;
  if(options.signal?.aborted)return;
  clearControls();hideImpact();if(host.contains(document.activeElement))document.activeElement.blur();state.mode="play";state.crossingUntil=0;ui.top.hidden=false;state.round=0;state.u=0;state.lat=0;state.fuel=CRUISE.startFuel;state.film=CRUISE.startFilm;
  journal.clear();state.score=0;state.tick=0;state.lastPhotoTick=-1;state.transitionTick=-1;state.lastControl={steer:0,pace:0};state.rankedToken=token;state.rankedAspect=aspect;state.fuelRateVersion=fuelRateVersion;pendingReplay=null;host.querySelector("[data-act=verify]").hidden=true;state.album=[];state.best=new Map();state.paused=false;state.events=[];state.startedAt=performance.now();
  resetSailing(state);
  state.coop=state.role==="steer"||state.role==="photo";
  spawnRound(0);placeBoat();world.followCamera.snap=true;
  host.querySelector("[data-act=pause]").hidden=false;ui.shot.hidden=true;ui.flash.hidden=true;
  ui.menu.hidden=true;ui.end.hidden=true;ui.pause.hidden=true;ui.help.hidden=true;
  ui.hud.hidden=false;ui.controls.hidden=state.role==="photo";ui.finder.hidden=state.role==="steer";ui.coop.hidden=!state.coop;
  ui.coop.textContent=state.role==="steer"?"CO-OP · YOU STEER":state.role==="photo"?"CO-OP · YOU PHOTOGRAPH":"CO-OP";
  if(state.coop&&!fromRemote)coop?.send({kind:"start"});
  toast(state.role==="steer"?"You steer. Your partner photographs.":state.role==="photo"?"You photograph. Your partner steers.":"Frame wildlife before it disappears. Collect fuel and film.");
 }

 async function confirmRanked(payload){
  const coinsLine=host.querySelector("[data-end=coins]"),retry=host.querySelector("[data-act=verify]");
  if(submitting||!state.rankedToken)return;submitting=true;pendingReplay=payload;retry.hidden=true;
  coinsLine.textContent="Verifying expedition…";
  try{
   const receipt=await options.finishRanked(payload);
   if(options.signal?.aborted)return;
   if(receipt?.profile){
    state.rankedToken=null;pendingReplay=null;
    host.querySelector("[data-end=total]").textContent=receipt.score.toLocaleString()+" verified points";
    host.querySelector("[data-end=medal]").textContent=medalForScore(receipt.score).name+" medal";
    coinsLine.textContent=`+${receipt.coinsAwarded||0} ${REWARD_CONFIG.currencyName} · verified and saved`+(receipt.keyAwarded?" · daily key earned":"");
   }else if(receipt?.status==="too_early"){
    coinsLine.textContent="Waiting for the expedition clock. Your score is retained.";
    clearTimeout(verifyTimer);verifyTimer=setTimeout(()=>{if(state.mode==="end"&&!options.signal?.aborted)confirmRanked(payload);},Math.max(1,receipt.remainingSeconds||1)*1000+100);
    retry.hidden=false;
   }else{
    coinsLine.textContent="Expedition not verified. No reward was granted.";
    if(["invalid","aborted","expired","unavailable"].includes(receipt?.status)){pendingReplay=null;state.rankedToken=null;options.abortRanked?.();}
    else retry.hidden=false;
   }
  }catch{if(!options.signal?.aborted){coinsLine.textContent="Verification unavailable. Your score is retained.";retry.hidden=false;}}
  finally{submitting=false;}
 }
 function endCruise(reason){
  state.mode="end";clearControls();hideImpact();ui.top.hidden=true;host.querySelector("[data-act=pause]").hidden=true;ui.shot.hidden=true;ui.flash.hidden=true;ui.toast.textContent="";ui.pause.hidden=true;
  const medal=medalForScore(state.score);
  SAVE.cruises+=1;SAVE.best=Math.max(SAVE.best,state.score);writeDemoSave(SAVE);
  ui.hud.hidden=true;ui.controls.hidden=true;ui.finder.hidden=true;ui.end.hidden=false;ui.coop.hidden=true;
  host.querySelectorAll("[data-act=park]").forEach(button=>{button.hidden=!options.park;});
  world.followCamera.snap=true;world.followCamera(boat.root);world.render();
  if(state.role==="steer")coop?.send({kind:"end",reason,score:state.score,events:state.events,album:state.album.map(shot=>({id:shot.id,species:shot.species,name:shot.name,rating:shot.rating,points:shot.points,thumb:shot.thumb}))});
  host.querySelector("[data-end=title]").textContent=reason==="fuel"?"Out of fuel":"Safari album";
  host.querySelector("[data-end=medal]").textContent=medal.name+" medal";
  host.querySelector("[data-end=total]").textContent=state.score.toLocaleString()+" points";
  const coinsLine=host.querySelector("[data-end=coins]");
  coinsLine.textContent=`${medal.coins} ${REWARD_CONFIG.currencyName} · best ${SAVE.best.toLocaleString()}`;
  if(options.finishRanked&&state.rankedToken)confirmRanked({events:state.events,ticks:state.tick});
  else coinsLine.textContent=`Practice · ${state.score>0?medal.coins:0} coin medal estimate · wallet unchanged`;
  journal.setRecords([...state.best.values()],state.album.length);
 }

 function captureThumb(frame){
  try{
   const src=canvas,rect=canvas.getBoundingClientRect(),out=document.createElement("canvas");
   out.width=240;out.height=Math.max(1,Math.round(240*frame.height/frame.width));
   // Preserve exactly what the player framed, including off-screen portions.
   const scaleX=src.width/rect.width,scaleY=src.height/rect.height;
   const x0=Math.max(frame.left,rect.left),y0=Math.max(frame.top,rect.top),x1=Math.min(frame.right,rect.right),y1=Math.min(frame.bottom,rect.bottom);
   const ctxt=out.getContext("2d");ctxt.fillStyle="#102018";ctxt.fillRect(0,0,out.width,out.height);
   if(x1>x0&&y1>y0)ctxt.drawImage(src,(x0-rect.left)*scaleX,(y0-rect.top)*scaleY,(x1-x0)*scaleX,(y1-y0)*scaleY,(x0-frame.left)/frame.width*out.width,(y0-frame.top)/frame.height*out.height,(x1-x0)/frame.width*out.width,(y1-y0)/frame.height*out.height);
   return out.toDataURL("image/jpeg",.72);
  }catch{return "";}
 }

 function visibleActors(){
  return state.actors.filter(actor=>actor.phase==="live"&&!actor.shot&&actor.animal.root.isEnabled());
 }
 function cameraFrame(x=pointer.x,y=pointer.y){
  const r=canvas.getBoundingClientRect();
  const width=Math.min(r.width*.48,world.coarse?PHOTO_FRAME_WIDTH.mobile:PHOTO_FRAME_WIDTH.desktop);
  return photoFrameAt(clamp(x,r.left,r.right),clamp(y,r.top,r.bottom),r,width,width/PHOTO_FRAME_ASPECT);
 }
 function aimTarget(frame,verify=false){
  const eligible=visibleActors().filter(actor=>cameraTiming(actor.t/animalLife(actor.spawn.species,state.round))>0);
  return pickPhotoCandidate(world,canvas,eligible,frame,{verify});
 }
 // Throttle non-authoritative hover feedback. The shutter independently
 // samples actual projected wildlife and checks occlusion at capture time.
 let lastAim=0;
 function syncAim(force=false){
  if(state.mode!=="play"||state.paused||state.role==="steer")return;
  const frame=cameraFrame();if(!frame)return;const rect=host.getBoundingClientRect();
  ui.finder.style.left=`${frame.left-rect.left}px`;ui.finder.style.top=`${frame.top-rect.top}px`;
  ui.finder.style.width=`${frame.width}px`;ui.finder.style.height=`${frame.height}px`;
  const centre=ui.finder.querySelector(".finder-centre");
  centre.style.left=`${frame.aimX-frame.left}px`;centre.style.top=`${frame.aimY-frame.top}px`;
  const edge=Math.min(115,rect.width/2);
  ui.finder.style.setProperty("--hint-x",`${clamp(frame.left+frame.width/2,rect.left+edge,rect.right-edge)-frame.left}px`);
  ui.finder.classList.toggle("hint-above",frame.bottom>rect.bottom-34);
  ui.finder.classList.toggle("aiming",pointer.down);
  const now=performance.now();if(!force&&now-lastAim<110)return;lastAim=now;
  const hit=aimTarget(frame,false);
  const good=!!hit&&hit.quality>=.86&&hit.coverage>=.9;
  ui.finder.classList.toggle("locked",good);
  ui.finder.classList.toggle("partial",!!hit&&!good);
  // A live framing hint uses cheap projected geometry, never promises
  // shutter points: exact occlusion and timing are independently evaluated.
  const label=hud("finder-label");
  const hint=state.film<=0?"Out of film":hit?(good?"Centred · good framing":"Reframe · fit the animal"):(pointer.down?"Find wildlife":"");
  label.textContent=hit&&state.film>0?ANIMALS[hit.actor.spawn.species].name+" · "+hint:hint;
  ui.finder.classList.toggle("seeking",!hit&&pointer.down&&state.film>0);
  ui.finder.classList.toggle("empty-film",state.film<=0);
 }
 function shotBanner(text,shot=null){
  ui.shot.hidden=false;ui.shot.classList.toggle("has-photo",!!shot);
  updateSafariShotCard(ui.shot,{text,shot});
  state.shotUntil=performance.now()+(shot?1800:1300);
 }
 function shoot(x,y){
  if(state.mode!=="play"||state.paused||state.role==="steer")return;
  if(state.film<=0){toast("Out of film. Steer over a film roll.");return;}
  if(state.rankedToken&&(state.tick<1||state.tick===state.transitionTick||state.tick===state.lastPhotoTick))return;
  state.lastPhotoTick=state.tick;
  const frame=cameraFrame(x,y);if(!frame)return;
  // Record the actual crop before the flash, never recenter on a target.
  // A simulation step can advance the camera/pose between render frames.
  // Draw exactly that current view once before both ray sampling and crop,
  // so the photograph never captures a stale GPU buffer.
  world.render();
  const hit=aimTarget(frame,true);
  state.film-=1;shutterSound();
  ui.finder.classList.add("firing");ui.flash.hidden=false;
  setTimeout(()=>{ui.flash.hidden=true;ui.finder.classList.remove("firing");},100);
  const view=canvas.getBoundingClientRect(),shotXY={x:clamp(((frame.aimX-view.left)/view.width)*2-1,-1,1),y:clamp(1-((frame.aimY-view.top)/view.height)*2,-1,1)};
  if(!hit){
   state.events.push({kind:"photo",tick:state.tick,id:null,q:0,...shotXY});
   shotBanner("Missed · no animal in frame");return;
  }
  const actor=hit.actor,info=ANIMALS[actor.spawn.species],phase=clamp(actor.t/animalLife(actor.spawn.species,state.round),0,1);
  const result=gradePhoto({value:info.value,phase,quality:hit.quality,coverage:hit.coverage,visibility:hit.visibility});
  if(state.rankedToken&&result.points){
   const verified=rankedPhotoPoints({aspect:state.rankedAspect,u:state.u,lat:state.lat,spawn:actor.spawn,round:state.round,age:actor.t,...shotXY});
   if(!verified){state.events.push({kind:"photo",tick:state.tick,id:null,q:0,...shotXY});shotBanner("Missed · aim towards the centre");return;}
   const qualityCap=Math.max(1,Math.min(1000,Math.floor(result.quality*1000)));
   result.points=Math.min(verified.points,result.points,Math.max(1,Math.round(info.value*qualityCap/1000)));
  }
  if(!result.points){
   state.events.push({kind:"photo",tick:state.tick,id:null,q:0,...shotXY});
   shotBanner("Missed · "+result.reason);return;
  }
  const thumb=captureThumb(frame);
  actor.shot=true;actor.phase="shot";
  // Leave the animal enough time to visibly retreat, but never pay twice.

  state.score+=result.points;
  state.events.push({kind:"photo",tick:state.tick,id:actor.spawn.id,q:Math.max(1,Math.min(1000,Math.floor(result.quality*1000))),...shotXY});
  const record={id:actor.spawn.id,species:actor.spawn.species,name:info.name,rating:result.rating,points:result.points,thumb};
  state.album.push(record);
  const prev=state.best.get(actor.spawn.species);
  if(!prev||record.points>prev.points)state.best.set(actor.spawn.species,record);
  shotBanner(`${record.rating} · ${record.name} · +${record.points}`,record);
  if(state.role==="photo")coop?.send({kind:"photo",id:actor.spawn.id,points:result.points,rating:record.rating,film:state.film,score:state.score,thumb,name:info.name,species:actor.spawn.species});
 }
 function updateActors(dt){
  const nowU=state.u;
  state.actors.forEach(actor=>{
   if(actor.phase==="idle"&&nowU>=actor.spawn.u-.028&&nowU<=actor.spawn.u+.05){
    actor.phase="live";actor.t=0;actor.animal.root.setEnabled(true);
    }
   if(actor.smoke&&!actor.smoke.update(dt)){actor.smoke.dispose();actor.smoke=null;}
   if(actor.phase!=="live"&&actor.phase!=="shot")return;
   actor.t+=dt;
   const life=animalLife(actor.spawn.species,state.round);
   const phase=clamp(actor.t/life,0,1);
   const look=Math.atan2(boat.root.position.x-actor.animal.root.position.x,boat.root.position.z-actor.animal.root.position.z)-actor.animal.root.rotation.y;
   actor.animal.setLife(phase,performance.now()/1000,look);
   if(phase>=1){
    actor.phase="gone";actor.animal.root.setEnabled(false);
    if(!["hippo","crocodile"].includes(actor.spawn.species))actor.smoke=smokePuff(world.scene,actor.animal.root.position.clone());
   }
  });
 }


 function applyRemoteState(packet){
  if(state.role!=="photo"||state.mode!=="play")return;
  if(packet.round!=null&&packet.round!==state.round){state.round=packet.round;spawnRound(state.round);}
  state.u=packet.u;state.lat=packet.lat;state.fuel=packet.fuel;state.round=packet.round??state.round;state.steerVisual=packet.steer||0;state.stun=packet.stun||0;state.speed=packet.speed||0;
  world.followCamera.snap=true;
  if((packet.score||0)>=state.score)state.score=packet.score;
  if(packet.film!=null)state.film=Math.min(state.film,packet.film);
  placeBoat();
  (packet.actors||[]).forEach(remote=>{
   const actor=state.actors.find(item=>item.spawn.id===remote.id);if(!actor)return;
   const wasLive=actor.phase==="live"||actor.phase==="shot";
   actor.phase=remote.phase;actor.t=remote.t;actor.shot=remote.shot;
   const live=remote.phase==="live"||remote.phase==="shot";
   actor.animal.root.setEnabled(live);
   if(live&&!wasLive)actor.smoke=smokePuff(world.scene,actor.animal.root.position.clone());
   if(live){
    const life=animalLife(actor.spawn.species,state.round);
    actor.animal.setLife(clamp(actor.t/life,0,1),performance.now()/1000);
   }
  });
  const taken=new Set(packet.taken||[]);
  world.getPickups().forEach(item=>{
   if(!taken.has(item.id)||item.taken)return;
   item.taken=true;item.mesh.setEnabled(false);
  });
 }

 function onCoop(packet){
  if(!packet||packet.role===state.role)return;
  if(packet.kind==="hello"){
   const first=!state.partner;
   state.partner=true;
   if(packet.role===state.role){
    if(ui.coopStatus)ui.coopStatus.textContent="Both players chose the same job. One must steer and one must photograph.";
    if(ui.coopStart)ui.coopStart.hidden=true;
   }else{
    if(ui.coopStatus)ui.coopStatus.textContent="Partner joined room "+(coop?.code||"")+". "+(state.role==="steer"?"You steer.":"You photograph.");
    if(ui.coopStart)ui.coopStart.hidden=state.role!=="steer"&&state.role!=="photo";
   }
   if(first)coop?.send({kind:"hello-ack"});
  }else if(packet.kind==="hello-ack"){
   state.partner=true;
   if(packet.role===state.role){
    if(ui.coopStatus)ui.coopStatus.textContent="Both players chose the same job. One must steer and one must photograph.";
    if(ui.coopStart)ui.coopStart.hidden=true;
    return;
   }
   if(ui.coopStatus)ui.coopStatus.textContent="Partner joined room "+(coop?.code||"")+".";
   if(ui.coopStart)ui.coopStart.hidden=false;
  }else if(packet.kind==="start"&&state.mode!=="play")startCruise(true);
  else if(packet.kind==="state")applyRemoteState(packet);
  else if(packet.kind==="photo"&&state.role==="steer"){
   const actor=state.actors.find(item=>item.spawn.id===packet.id);
   if(!actor||actor.shot)return;
   if(actor.phase!=="live"&&actor.phase!=="shot"){actor.phase="live";actor.animal.root.setEnabled(true);}
   actor.shot=true;actor.phase="shot";
   state.film=Math.max(0,state.film-1);
   state.score+=Math.max(0,Math.min(1600,packet.points|0));
   state.events.push({kind:"photo",species:actor.spawn.species,points:packet.points|0,t:Math.round(performance.now()-state.startedAt)});
   const record={id:actor.spawn.id,species:actor.spawn.species,name:packet.name||ANIMALS[actor.spawn.species].name,rating:packet.rating||"Good",points:packet.points|0,thumb:packet.thumb||""};
   state.album.push(record);
   const prev=state.best.get(actor.spawn.species);
   if(!prev||record.points>prev.points)state.best.set(actor.spawn.species,record);
   shotBanner(`${record.rating} · ${record.name} · +${record.points}`,record);
  }else if(packet.kind==="end"&&state.role==="photo"&&state.mode==="play"){
   state.score=packet.score||state.score;
   if(Array.isArray(packet.album)){
    state.album=packet.album;state.best=new Map();
    packet.album.forEach(shot=>{const prev=state.best.get(shot.species);if(!prev||shot.points>prev.points)state.best.set(shot.species,shot);});
   }
   state.events=packet.events||state.events;
   endCruise(packet.reason||"finish");
  }
 }

 async function openRoom(role,code){
  const room=normalizeRoomCode(code)||makeRoomCode();
  coop?.close();
  state.role=role;state.partner=false;
  const input=host.querySelector("[data-coop=code]");if(input)input.value=room;
  if(ui.coopStatus)ui.coopStatus.textContent="Room "+room+". Share this code. Waiting for the other player.";
  if(ui.coopStart)ui.coopStart.hidden=true;
  coop=createSafariCoop({client:options.client||null,code:room,role,onRemote:onCoop,onStatus:text=>{if(ui.coopStatus)ui.coopStatus.textContent=text;}});
  toast("Room "+room);
  if(!options.client){
   Promise.race([
    (async()=>{
     const {onlineConfig,validateOnlineConfig}=await import("../../online/config.js");
     if(!validateOnlineConfig(onlineConfig))return null;
     const sdk=await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/+esm");
     return sdk.createClient(onlineConfig.url,onlineConfig.publicKey);
    })(),
    new Promise(resolve=>setTimeout(()=>resolve(null),6000))
   ]).then(client=>{if(client&&coop?.code===room)coop.attach(client);}).catch(()=>{});
  }
 }

 function step(dt){
  if(state.mode!=="play"||state.paused)return;
  if(state.role==="photo")return;
  const stick=joystick.read();
  const left=keys.has("ArrowLeft")||keys.has("KeyA")||stick.steer<0;
  const right=keys.has("ArrowRight")||keys.has("KeyD")||stick.steer>0;
  const fwd=keys.has("ArrowUp")||keys.has("KeyW")||stick.pace>0;
  const back=keys.has("ArrowDown")||keys.has("KeyS")||stick.pace<0;
  const steer=(right?1:0)-(left?1:0);
  const throttle=back?-1:fwd?1:0;
  state.tick++;
  if(steer!==state.lastControl.steer||throttle!==state.lastControl.pace){state.events.push({kind:"control",tick:state.tick,steer,pace:throttle});state.lastControl={steer,pace:throttle};}
  state.steerVisual=steer;
  const result=sailingTick(state,steer,throttle,world.getHazards(),world.getPickups());
  state.throttle=throttle;placeBoat();
  if(result.impact){
   bumpSound();
   showImpact(result.impact==="rock"?"Rock! Boat stopped · −10 fuel":"Bank! Boat stopped · −10 fuel",1200);
  }
  for(const item of result.collected){
   item.mesh.setEnabled(false);
   toast(item.kind==="fuel"?"Fuel can collected.":"Film roll collected.");
  }
  updateActors(dt);
  if(state.fuel<=0){endCruise("fuel");return;}
  if(state.u>=1){
   state.transitionTick=state.tick;state.round++;state.u=0;state.lat=0;resetSailing(state);
   spawnRound(state.round);placeBoat();world.followCamera.snap=true;
   // The existing river is a linear course. A brief mist crossing conceals
   // the streamed return to the next circuit; gameplay never stops.
   state.crossingUntil=performance.now()+650;
   toast("Further down the river · wildlife is quicker.",1500);
  }
  if(state.role==="steer"&&performance.now()>coopSendAt){
   coopSendAt=performance.now()+80;
   coop?.send({kind:"state",u:state.u,lat:state.lat,fuel:state.fuel,film:state.film,score:state.score,round:state.round,steer:state.steerVisual,stun:state.stun,speed:state.speed,actors:state.actors.map(actor=>({id:actor.spawn.id,phase:actor.phase,t:actor.t,shot:actor.shot})),taken:world.getPickups().filter(item=>item.taken).map(item=>item.id)});
  }
 }

 function syncHud(){
  const crossing=host.querySelector(".safari-crossing");
  const fog=state.mode==="play"&&!state.paused?Math.max(state.u>.994?clamp((state.u-.994)/.006,0,1):0,clamp(((state.crossingUntil||0)-performance.now())/650,0,1)):0;
  crossing.style.opacity=String(fog*.96);
  if(state.mode!=="play")return;
  hud("round").textContent=String(state.round+1);
  hud("scene").textContent=sceneAt(state.u).name;
  hud("fuel").textContent=String(Math.ceil(state.fuel));
  hud("film").textContent=String(state.film);
  hud("score").textContent=state.score.toLocaleString();
  hud("fuel-bar").style.width=`${clamp(state.fuel,0,100)}%`;
  syncAim();
  if(performance.now()>state.toastUntil)ui.toast.textContent="";
  if(performance.now()>state.shotUntil)ui.shot.hidden=true;
  if(impactUntil&&performance.now()>impactUntil)hideImpact();
 }

 listen(host,"click",event=>{
  const act=event.target.closest("[data-act]")?.dataset.act;if(!act)return;
  if(act==="verify"){if(pendingReplay)confirmRanked(pendingReplay);}
  else if(act==="start"||act==="again"){if(window.safariAssetsReady===false){toast("Loading the river…");return;}state.role="solo";startCruise();}
  else if(act==="host-steer"||act==="host-photo")openRoom(act==="host-steer"?"steer":"photo",makeRoomCode());
  else if(act==="join-steer"||act==="join-photo"){
   const code=normalizeRoomCode(host.querySelector("[data-coop=code]")?.value);
   if(!code){toast("Enter the 4-character room code.");return;}
   openRoom(act==="join-steer"?"steer":"photo",code);
  }
  else if(act==="coop-start"){
   if(!state.partner){toast("Wait for the other player to join.");return;}
   if(state.role!=="steer"&&state.role!=="photo"){toast("Choose a co-op role first.");return;}
   startCruise();
  }
  else if(act==="menu"){if(submitting)return;clearTimeout(verifyTimer);pendingReplay=null;if(state.rankedToken){state.rankedToken=null;options.abortRanked?.();}coop?.close();coop=null;state.role="solo";state.partner=false;showMenu();}
  else if(act==="park"){coop?.close();coop=null;options.onExit?.();}
  else if(act==="howto"){ui.help.hidden=false;}
  else if(act==="close-help")ui.help.hidden=true;
  else if(act==="pause"&&state.mode==="play"){state.paused=true;clearControls();ui.pause.hidden=false;host.querySelectorAll("[data-act=park]").forEach(button=>{button.hidden=!options.park;});}
  else if(act==="resume"){clearControls();state.paused=false;ui.pause.hidden=true;}
  else if(act==="finish-debug"&&debug){state.score=Math.max(state.score,9000);endCruise("finish");}
 });

 // Camera and boat are separate controls: drag the viewfinder on touch,
 // lifting to fire the actual frame. Mouse aims freely and clicks to shoot.
 function pointCamera(event){pointer.x=event.clientX;pointer.y=event.clientY;syncAim(true);}
 listen(canvas,"pointermove",event=>{
  if(event.pointerType==="mouse"||pointer.id===event.pointerId)pointCamera(event);
 });
 listen(canvas,"pointerdown",event=>{
  if(state.mode!=="play"||state.paused||state.role==="steer"||pointer.id!==null||joystick.owns(event.pointerId)||event.button!==0)return;
  event.preventDefault();pointer.down=true;pointer.id=event.pointerId;pointCamera(event);
  try{canvas.setPointerCapture?.(event.pointerId);}catch{}
 });
 listen(canvas,"pointerup",event=>{
  if(pointer.id!==event.pointerId)return;
  const firing=pointer.down;pointer.id=null;pointer.down=false;pointCamera(event);
  if(firing)shoot(pointer.x,pointer.y);
 });
 const cancelCamera=event=>{if(pointer.id!==event.pointerId)return;pointer.down=false;pointer.id=null;};
 listen(canvas,"pointercancel",cancelCamera);
 listen(canvas,"lostpointercapture",cancelCamera);
 listen(window,"pointerup",cancelCamera);
 listen(window,"pointercancel",cancelCamera);
 listen(window,"blur",clearControls);
 listen(window,"keydown",event=>{
  if(state.mode!=="play"||state.paused||/INPUT|TEXTAREA|SELECT|BUTTON/.test(event.target?.tagName||""))return;
  if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Space"].includes(event.code))event.preventDefault();
  keys.add(event.code);
  if(event.code==="Space"&&!event.repeat)shoot(pointer.x,pointer.y);
 });
 listen(window,"keyup",event=>keys.delete(event.code));
 listen(document,"visibilitychange",()=>{if(document.hidden&&state.mode==="play"&&!state.paused){state.paused=true;ui.pause.hidden=false;clearControls();}});
 listen(window,"resize",()=>{clearControls();world.resize();if(state.rankedToken&&state.mode==="play"){const r=canvas.getBoundingClientRect(),aspect=r.width/r.height;if(Math.abs(aspect/state.rankedAspect-1)>.05){state.rankedToken=null;options.abortRanked?.();toast("View changed · continuing in practice, no ranked reward.",3500);}}});

 let last=performance.now(),rendering=true,simulating=true,simLast=performance.now(),accum=0;
 function simulate(dt){
  step(dt);
  world.update(dt,state);
  if(state.role==="photo"&&state.mode==="play"){
   state.actors.forEach(actor=>{
    if(actor.smoke&&!actor.smoke.update(dt)){actor.smoke.dispose();actor.smoke=null;}
    if(actor.phase!=="live"&&actor.phase!=="shot")return;
    const life=animalLife(actor.spawn.species,state.round);
    actor.animal.setLife(clamp(actor.t/life,0,1),performance.now()/1000);
   });
  }
 }
 function draw(){
  if(state.mode!=="menu"){
   if(state.coop||state.rankedToken)world.followCamera.snap=true;
   world.followCamera.u=state.u;
   world.followCamera(boat.root,pathFrame(state.u).yaw);
  }else{
   const frame=pathFrame(.02);
   boat.root.position.set(frame.x,0.04,frame.z);boat.root.rotation.y=frame.yaw;
   world.followCamera.u=.02;
   world.followCamera(boat.root,frame.yaw);
  }
  syncHud();
  world.render();
 }
 const simTimer=setInterval(()=>{
  const now=performance.now(),dt=Math.min(.25,(now-simLast)/1000);simLast=now;
  if(simulating){accum+=dt;while(accum>=.05){simulate(.05);accum-=.05;}}else accum=0;
  if(state.mode!=="menu"){
   if(state.coop||state.rankedToken)world.followCamera.snap=true;
   world.followCamera.u=state.u;
   world.followCamera(boat.root,pathFrame(state.u).yaw);
  }else{
   const frame=pathFrame(.02);
   boat.root.position.set(frame.x,0.04,frame.z);boat.root.rotation.y=frame.yaw;
   world.followCamera.u=.02;
   world.followCamera(boat.root,frame.yaw);
  }
  syncHud();
 },50);
 world.engine.runRenderLoop(()=>{
  if(!rendering)return;
  last=performance.now();
  draw();
 });

 showMenu();
 placeBoat();
 if(!options.park&&params.get("autostart")==="1")startCruise();

 if(!options.park)window.safariDebug={
  state,
  shootNearest(){
   const actor=visibleActors().map(item=>({item,bounds:projectAnimalBounds(world,canvas,item)})).filter(item=>item.bounds).sort((a,b)=>(a.bounds.left-b.bounds.left))[0];
   if(!actor)return false;
   const q=actor.bounds;shoot((q.left+q.right)/2,(q.top+q.bottom)/2);return true;
  },
  // Deterministic practice-only harness: use real spawn transitions and
  // actual pointer shutter, not fake scores or manufactured receipts.
  advanceRoute(ticks){for(let i=0;i<ticks&&state.mode==="play";i++)simulate(.05);},
  advanceActors(ms){for(let left=Math.max(0,ms);left>0;left-=50)updateActors(Math.min(50,left)/1000);},
  pickPhotoAt(x,y){const frame=cameraFrame(x,y);const h=aimTarget(frame,true);return h?{id:h.actor.spawn.id,quality:h.quality,coverage:h.coverage,visibility:h.visibility,phase:h.actor.t/animalLife(h.actor.spawn.species,state.round),sample:h.sample}:null;},
  inspectPhoto(id){const a=state.actors.find(item=>item.spawn.id===id);return a?{phase:a.phase,age:a.t,bounds:projectAnimalBounds(world,canvas,a)}:null;},
  aimAt(x,y){pointer.x=x;pointer.y=y;syncAim(true);},
  forceLive(){
   state.actors.forEach(actor=>{if(actor.phase==="idle"||actor.phase==="live"){actor.phase="live";actor.t=animalLife(actor.spawn.species,state.round)*.55;actor.animal.root.setEnabled(true);actor.animal.setLife(.55,performance.now()/1000);}});
  },
  jump(u){
   state.u=clamp(u,0,1);placeBoat();world.followCamera.snap=true;
   if(state.role==="steer")coop?.send({kind:"state",u:state.u,lat:state.lat,fuel:state.fuel,film:state.film,score:state.score,round:state.round,steer:state.steerVisual,stun:state.stun,speed:state.speed,actors:state.actors.map(actor=>({id:actor.spawn.id,phase:actor.phase,t:actor.t,shot:actor.shot})),taken:world.getPickups().filter(item=>item.taken).map(item=>item.id)});
  },
  pauseRender(){rendering=false;simulating=false;},
  resumeRender(){rendering=true;simulating=true;accum=0;last=performance.now();simLast=performance.now();},
  renderOnce(){world.update(0,state);world.followCamera.snap=true;draw();syncAim(true);},
  end:()=>endCruise("finish")
 };
 let disposed=false;
 function dispose(){
  if(disposed)return;
  disposed=true;rendering=false;simulating=false;clearInterval(simTimer);clearTimeout(verifyTimer);
  journal.dispose();clearControls();listenerScope.abort();coop?.close();coop=null;clearActors();
  world.engine.stopRenderLoop();world.dispose();
  if(!options.park)delete window.safariDebug;
 }
 if(options.signal){options.signal.addEventListener("abort",dispose,{once:true});if(options.signal.aborted)dispose();}
 return {state,world,dispose};
}
