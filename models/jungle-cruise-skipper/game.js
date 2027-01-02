import {createSafariWorld} from "./world.js?v=59";

import {buildAnimal,smokePuff} from "./animals.js?v=33";
import {loadSafariLook,makeSafariAvatar,prepareSafariStudio} from "./avatar-adapter.js";
import {REWARD_CONFIG,medalForScore,readDemoSave,scoreShot,writeDemoSave} from "./rewards.js";
import {ANIMALS,CHANNEL_HALF,ROUND_COUNT,SPAWNS,STEER_LIMIT,animalLife,clamp,pathFrame,sceneAt,shotRating,timingScore} from "./route.js?v=17";
import {createSafariCoop,makeRoomCode,normalizeRoomCode} from "./coop.js?v=30";

const SAVE=readDemoSave();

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
 const debug=params.get("debug")==="1";
 const fast=params.get("fast")==="1";
 host.innerHTML=`
  <canvas id="skipper-canvas" aria-label="Jungle Cruise Photo Safari river"></canvas>
  <div class="skipper-ui">
   <header class="skipper-top">
    <div><small>VIRTUAL KINGDOM · DEMO MODE</small><h1>Jungle Cruise Photo Safari</h1></div>
    <div class="skipper-top-actions">
     <button type="button" data-act="pause">Pause</button>
    </div>
   </header>
   <section class="safari-hud" hidden>
    <div><small>ROUND</small><strong data-hud="round">1 / 2</strong></div>
    <div><small>SCENE</small><strong data-hud="scene">Tiki Island</strong></div>
    <div><small>FUEL</small><strong data-hud="fuel">90</strong><i class="meter"><b data-hud="fuel-bar"></b></i></div>
    <div><small>FILM</small><strong data-hud="film">10</strong></div>
    <div><small>SCORE</small><strong data-hud="score">0</strong></div>
   </section>
   <div class="viewfinder" data-hud="finder" hidden>
    <i></i><i></i><i></i><i></i>
    <span data-hud="finder-label"></span>
   </div>
   <div class="shutter-flash" data-hud="flash" hidden></div>
   <p class="shot-banner" data-hud="shot" hidden></p>
   <p class="skipper-toast" data-hud="toast" role="status"></p>
   <div class="skipper-menu">
    <p class="kicker">PLAYTEST · ALONGSIDE THE EXISTING SAFARI</p>
    <h2>Photo safari</h2>
    <p>The boat drifts downriver on its own. Steer around rocks, reverse to hang back for a shot, and tap animals at the right moment. Fuel and film float in the channel. Two rounds: the second is faster, with new animal spots.</p>
    <p class="note">Medals pay 50 / 100 / 150 / 200 Park Coins. Solo practice on this page does not change the wallet. A ranked park cruise pays through the existing receipt.</p>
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
    <button type="button" data-act="left" aria-label="Steer left">◀</button>
    <button type="button" data-act="back" aria-label="Reverse">▼</button>
    <button type="button" data-act="fwd" aria-label="Accelerate">▲</button>
    <button type="button" data-act="right" aria-label="Steer right">▶</button>
   </div>
   <div class="end-panel" hidden>
    <h2 data-end="title">Safari album</h2>
    <p class="medal" data-end="medal"></p>
    <p class="end-total" data-end="total"></p>
    <p class="note" data-end="coins"></p>
    <div class="album" data-end="album"></div>
    <div class="skipper-actions">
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
     <li>Phone: hold the steer buttons or drag the river. Tap an animal to photograph it.</li>
     <li>Accelerate burns fuel fast. Reverse lets you wait for the perfect moment.</li>
     <li>Toucan scores most when it turns to look at you. Other animals peak just before they vanish in smoke.</li>
     <li>Hyenas disappear quickly. Flamingos linger. Small monkeys and big animals pay more.</li>
     <li>Rocks cost fuel. Out of fuel ends the trip. Out of film means you cannot shoot.</li>
    </ul>
    <div class="skipper-actions"><button type="button" data-act="close-help">Close</button></div>
   </div>
   <div class="coop-banner" hidden data-hud="coop">CO-OP</div>
   <div class="debug-bar" hidden>
    <button type="button" data-act="finish-debug">Finish now</button>
   </div>
  </div>`;

 const canvas=host.querySelector("#skipper-canvas");
 const ui={
  menu:host.querySelector(".skipper-menu"),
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

 const look=options.appearance||await loadSafariLook();
 const studio=await prepareSafariStudio();
 const world=createSafariWorld(canvas,{quality:Math.min(1.15,window.devicePixelRatio||1),look,studio,makeAvatar:(scene,actor,clean)=>makeSafariAvatar(scene,actor,clean,studio)});
 const boat={root:new globalThis.BABYLON.TransformNode("safari-anchor",world.scene)};
 window.safariAssetsReady=true;
 const keys=new Set();
 const pointer={x:innerWidth/2,y:innerHeight/2,down:false,drag:false,sx:0,sy:0,steer:0};
 const hold={left:false,right:false,fwd:false,back:false};

 const state={
  mode:"menu",round:0,u:0,lat:0,speed:0,fuel:REWARD_CONFIG.startFuel,film:REWARD_CONFIG.startFilm,
  score:0,steerVisual:0,coop:false,role:"solo",paused:false,actors:[],album:[],best:new Map(),toastUntil:0,shotUntil:0,events:[],startedAt:0,rankedToken:null,partner:false,boat:null
 };
 state.boat=boat;
 let coop=null,coopSendAt=0,pendingFinish=null;

 function toast(text,ms=1800){ui.toast.textContent=text;state.toastUntil=performance.now()+ms;}
 function hud(name){return host.querySelector(`[data-hud="${name}"]`);}

 function clearActors(){
  state.actors.forEach(actor=>{actor.animal.dispose();actor.smoke?.dispose();});
  state.actors=[];
 }

 function spawnRound(round){
  clearActors();
  world.setRoundHazards(round);
  SPAWNS[round].forEach(spawn=>{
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
  state.mode="menu";state.paused=false;
  ui.menu.hidden=false;ui.hud.hidden=true;ui.controls.hidden=true;ui.end.hidden=true;ui.pause.hidden=true;ui.help.hidden=true;ui.finder.hidden=true;ui.coop.hidden=true;
  host.querySelectorAll("[data-act=park]").forEach(button=>{button.hidden=!options.park;});
  clearActors();
 }

 function startCruise(fromRemote=false){
  state.mode="play";state.round=0;state.u=0;state.lat=0;state.fuel=REWARD_CONFIG.startFuel;state.film=REWARD_CONFIG.startFilm;
  state.score=0;state.album=[];state.best=new Map();state.paused=false;state.events=[];state.startedAt=performance.now();
  pendingFinish=null;
  if(options.ranked&&options.startRanked){
   options.startRanked().then(receipt=>{
    if(receipt?.status==="cooldown")toast("Please wait "+receipt.remainingSeconds+" seconds before a ranked safari.");
    else if(receipt?.token){
     state.rankedToken=receipt.token;
     if(pendingFinish){const payload=pendingFinish;pendingFinish=null;confirmRanked(payload);}
    }
   }).catch(()=>toast("Ranked safari could not start. This cruise will not pay coins."));
  }
  state.coop=state.role==="steer"||state.role==="photo";
  spawnRound(0);placeBoat();world.followCamera.snap=true;
  ui.menu.hidden=true;ui.end.hidden=true;ui.pause.hidden=true;ui.help.hidden=true;
  ui.hud.hidden=false;ui.controls.hidden=state.role==="photo";ui.finder.hidden=state.role==="steer";ui.coop.hidden=!state.coop;
  ui.coop.textContent=state.role==="steer"?"CO-OP · YOU STEER":state.role==="photo"?"CO-OP · YOU PHOTOGRAPH":"CO-OP";
  if(state.coop&&!fromRemote)coop?.send({kind:"start"});
  toast(state.role==="steer"?"You steer. Your partner photographs.":state.role==="photo"?"You photograph. Your partner steers.":"Round 1. Reverse to wait for a shot.");
 }

 function confirmRanked(payload){
  const coinsLine=host.querySelector("[data-end=coins]");
  coinsLine.textContent="Confirming Park Coins…";
  options.finishRanked(payload).then(receipt=>{
   if(receipt?.profile)coinsLine.textContent=`+${receipt.coinsAwarded||0} ${REWARD_CONFIG.currencyName} · verified and saved.`;
   else coinsLine.textContent="No reward confirmation yet. The wallet was not changed.";
  }).catch(()=>{coinsLine.textContent="No reward confirmation yet. The wallet was not changed.";});
 }

 function endCruise(reason){
  state.mode="end";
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
  if(options.finishRanked){
   const payload={events:state.events,elapsedMs:Math.round(performance.now()-state.startedAt),score:state.score};
   if(state.rankedToken)confirmRanked(payload);
   else pendingFinish=payload;
  }else if(!options.park){
   coinsLine.textContent=`${medal.coins} ${REWARD_CONFIG.currencyName} · shown only, wallet unchanged · best ${SAVE.best.toLocaleString()}`;
  }
  const album=host.querySelector("[data-end=album]");
  const shots=[...state.best.values()].sort((a,b)=>b.points-a.points);
  album.innerHTML=shots.length?shots.map(shot=>`<figure><img alt="${shot.name}" src="${shot.thumb}"><figcaption><strong>${shot.name}</strong><span>${shot.rating} · ${shot.points}</span></figcaption></figure>`).join(""):"<p class=\"note\">No animals photographed. Reverse, wait, and tap them before the smoke.</p>";
 }

 function captureThumb(x,y){
  try{
   const src=canvas,rect=canvas.getBoundingClientRect(),out=document.createElement("canvas");
   out.width=240;out.height=150;
   const cx=(x-rect.left)*(src.width/rect.width),cy=(y-rect.top)*(src.height/rect.height);
   const sw=Math.min(src.width,src.width*.28),sh=sw*(150/240);
   const sx=clamp(cx-sw/2,0,src.width-sw),sy=clamp(cy-sh/2,0,src.height-sh);
   out.getContext("2d").drawImage(src,sx,sy,sw,sh,0,0,240,150);
   return out.toDataURL("image/jpeg",.72);
  }catch{return "";}
 }

 function screenOf(actor){
  const B=globalThis.BABYLON;
  const pos=actor.animal.root.getAbsolutePosition().add(new B.Vector3(0,actor.spawn.species==="elephant"||actor.spawn.species==="rhino"?1.2:.7,0));
  const projected=B.Vector3.Project(pos,B.Matrix.Identity(),world.scene.getTransformMatrix(),world.camera.viewport.toGlobal(world.engine.getRenderWidth(),world.engine.getRenderHeight()));
  const rect=canvas.getBoundingClientRect();
  return {x:rect.left+projected.x*(rect.width/world.engine.getRenderWidth()),y:rect.top+projected.y*(rect.height/world.engine.getRenderHeight()),z:projected.z};
 }

 function visibleActors(){
  return state.actors.filter(actor=>actor.phase==="live"&&!actor.shot&&actor.animal.root.isEnabled());
 }

 function aimTarget(x,y){
  let best=null,bestDist=1e9;
  for(const actor of visibleActors()){
   const p=screenOf(actor);if(p.z<0||p.z>1)continue;
   const radius=Math.max(36,ANIMALS[actor.spawn.species].radius*28);
   const dist=Math.hypot(p.x-x,p.y-y);
   if(dist<radius&&dist<bestDist){best={actor,dist,radius,p};bestDist=dist;}
  }
  return best;
 }

 function shoot(x,y){
  if(state.mode!=="play"||state.paused||state.role==="steer")return;
  if(state.film<=0){toast("Out of film. Steer over a film roll.");return;}
  state.film-=1;shutterSound();
  ui.flash.hidden=false;setTimeout(()=>{ui.flash.hidden=true;},90);
  const hit=aimTarget(x,y);
  if(!hit){
   ui.shot.hidden=false;ui.shot.textContent="Oops · no animal in frame";state.shotUntil=performance.now()+900;
   return;
  }
  const actor=hit.actor,info=ANIMALS[actor.spawn.species];
  const life=animalLife(actor.spawn.species,state.round);
  const phase=clamp(actor.t/life,0,1);
  const timing=timingScore(actor.spawn.species,phase);
  const center=clamp(1-hit.dist/hit.radius,0,1);
  const result=scoreShot({species:actor.spawn.species,phase:timing,center,value:info.value});
  const rating=shotRating(result.quality);
  actor.shot=true;actor.phase="shot";
  state.score+=result.points;
  state.events.push({kind:"photo",species:actor.spawn.species,points:result.points,t:Math.round(performance.now()-state.startedAt)});
  const thumb=captureThumb(hit.p.x,hit.p.y);
  const record={id:actor.spawn.id,species:actor.spawn.species,name:info.name,rating,points:result.points,thumb};
  state.album.push(record);
  const prev=state.best.get(actor.spawn.species);
  if(!prev||record.points>prev.points)state.best.set(actor.spawn.species,record);
  ui.shot.hidden=false;ui.shot.textContent=`${rating} · ${info.name} · ${result.points}`;state.shotUntil=performance.now()+1100;
  if(state.role==="photo")coop?.send({kind:"photo",id:actor.spawn.id,points:result.points,rating,film:state.film,score:state.score,thumb,name:info.name,species:actor.spawn.species});
 }

 function updateActors(dt){
  const nowU=state.u;
  state.actors.forEach(actor=>{
   if(actor.phase==="idle"&&nowU>=actor.spawn.u-.028&&nowU<=actor.spawn.u+.05){
    actor.phase="live";actor.t=0;actor.animal.root.setEnabled(true);
    actor.smoke=smokePuff(world.scene,actor.animal.root.position.clone());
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
    actor.smoke=smokePuff(world.scene,actor.animal.root.position.clone());
   }
  });
 }

 function collide(now){
  const hazards=world.getHazards();
  for(const rock of hazards){
   const dx=boat.root.position.x-rock.x,dz=boat.root.position.z-rock.z;
   if(Math.hypot(dx,dz)<rock.r+.72&&now>rock.hitUntil){
    rock.hitUntil=now+900;state.fuel=Math.max(0,state.fuel-REWARD_CONFIG.rockHitFuel);bumpSound();toast("Rock! Fuel lost.");
   }
  }
  for(const item of world.getPickups()){
   if(item.taken)continue;
   if(Math.hypot(boat.root.position.x-item.x,boat.root.position.z-item.z)<1.25){
    item.taken=true;item.mesh.setEnabled(false);
    if(item.kind==="fuel"){state.fuel=Math.min(100,state.fuel+REWARD_CONFIG.fuelPickup);toast("Fuel can collected.");}
    else{state.film+=REWARD_CONFIG.filmPickup;toast("Film roll collected.");}
   }
  }
 }

 function applyRemoteState(packet){
  if(state.role!=="photo"||state.mode!=="play")return;
  if(packet.round!=null&&packet.round!==state.round){state.round=packet.round;spawnRound(state.round);}
  state.u=packet.u;state.lat=packet.lat;state.fuel=packet.fuel;state.round=packet.round??state.round;state.steerVisual=packet.steer||0;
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
   ui.shot.hidden=false;ui.shot.textContent=`${record.rating} · ${record.name} · ${record.points}`;state.shotUntil=performance.now()+1100;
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
  const left=keys.has("ArrowLeft")||keys.has("KeyA")||hold.left||pointer.steer<0;
  const right=keys.has("ArrowRight")||keys.has("KeyD")||hold.right||pointer.steer>0;
  const fwd=keys.has("ArrowUp")||keys.has("KeyW")||hold.fwd;
  const back=keys.has("ArrowDown")||keys.has("KeyS")||hold.back;
  const steer=(right?1:0)-(left?1:0);
  state.steerVisual=steer;
  // pathFrame's normal points screen-left at the river start, so a right
  // steer has to decrease lat for the boat to move toward screen-right.
  state.lat=clamp(state.lat-steer*dt*3.4,-STEER_LIMIT,STEER_LIMIT);
  const drift=fast?.08:state.round===0?.0165:.023;
  const pace=back?-0.012:fwd?(fast?.12:.034):drift;
  state.u=clamp(state.u+pace*dt,0,1.001);
  const drain=back?REWARD_CONFIG.reverseDrain:fwd?REWARD_CONFIG.accelDrain:REWARD_CONFIG.driftDrain;
  state.fuel=Math.max(0,state.fuel-drain*dt*(fast?0.35:1));
  placeBoat();
  updateActors(dt);
  collide(performance.now());
  if(Math.abs(state.lat)>CHANNEL_HALF-.4){state.fuel=Math.max(0,state.fuel-6*dt);state.lat=clamp(state.lat,-STEER_LIMIT,STEER_LIMIT);}
  if(state.fuel<=0){endCruise("fuel");return;}
  if(state.u>=1){
   if(state.round+1<ROUND_COUNT){
    state.round+=1;state.u=0;state.lat=0;spawnRound(state.round);placeBoat();world.followCamera.snap=true;
    toast("Round 2. Animals are faster, and the spots have moved.");
   }else endCruise("finish");
  }
  if(state.role==="steer"&&performance.now()>coopSendAt){
   coopSendAt=performance.now()+80;
   coop?.send({kind:"state",u:state.u,lat:state.lat,fuel:state.fuel,film:state.film,score:state.score,round:state.round,steer:state.steerVisual,actors:state.actors.map(actor=>({id:actor.spawn.id,phase:actor.phase,t:actor.t,shot:actor.shot})),taken:world.getPickups().filter(item=>item.taken).map(item=>item.id)});
  }
 }

 function syncHud(){
  if(state.mode!=="play")return;
  hud("round").textContent=`${state.round+1} / ${ROUND_COUNT}`;
  hud("scene").textContent=sceneAt(state.u).name;
  hud("fuel").textContent=String(Math.ceil(state.fuel));
  hud("film").textContent=String(state.film);
  hud("score").textContent=state.score.toLocaleString();
  hud("fuel-bar").style.width=`${clamp(state.fuel,0,100)}%`;
  ui.finder.style.left=`${pointer.x}px`;ui.finder.style.top=`${pointer.y}px`;
  const hit=aimTarget(pointer.x,pointer.y);
  ui.finder.classList.toggle("locked",!!hit);
  hud("finder-label").textContent=hit?ANIMALS[hit.actor.spawn.species].name:"";
  if(performance.now()>state.toastUntil)ui.toast.textContent="";
  if(performance.now()>state.shotUntil)ui.shot.hidden=true;
 }

 host.addEventListener("click",event=>{
  const act=event.target.closest("[data-act]")?.dataset.act;if(!act)return;
  if(act==="start"||act==="again"){if(window.safariAssetsReady===false){toast("Loading the river…");return;}state.role="solo";startCruise();}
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
  else if(act==="menu"){coop?.close();coop=null;state.role="solo";state.partner=false;showMenu();}
  else if(act==="park"){coop?.close();coop=null;options.onExit?.();}
  else if(act==="howto"){ui.help.hidden=false;}
  else if(act==="close-help")ui.help.hidden=true;
  else if(act==="pause"&&state.mode==="play"){state.paused=true;ui.pause.hidden=false;host.querySelectorAll("[data-act=park]").forEach(button=>{button.hidden=!options.park;});}
  else if(act==="resume"){state.paused=false;ui.pause.hidden=true;}
  else if(act==="finish-debug"){state.score=Math.max(state.score,9000);endCruise("finish");}
 });

 function bindHold(act,flag){
  const button=host.querySelector(`[data-act="${act}"]`);
  const on=event=>{event.preventDefault();hold[flag]=true;button.setPointerCapture?.(event.pointerId);};
  const off=()=>{hold[flag]=false;};
  button.addEventListener("pointerdown",on);
  button.addEventListener("pointerup",off);
  button.addEventListener("pointercancel",off);
  button.addEventListener("lostpointercapture",off);
 }
 bindHold("left","left");bindHold("right","right");bindHold("fwd","fwd");bindHold("back","back");

 canvas.addEventListener("pointermove",event=>{
  pointer.x=event.clientX;pointer.y=event.clientY;
  if(pointer.down&&Math.hypot(event.clientX-pointer.sx,event.clientY-pointer.sy)>16){
   pointer.drag=true;pointer.steer=clamp((event.clientX-pointer.sx)/70,-1,1);
  }
 });
 canvas.addEventListener("pointerdown",event=>{
  pointer.down=true;pointer.drag=false;pointer.sx=event.clientX;pointer.sy=event.clientY;pointer.x=event.clientX;pointer.y=event.clientY;
  canvas.setPointerCapture?.(event.pointerId);
 });
 canvas.addEventListener("pointerup",event=>{
  if(pointer.down&&!pointer.drag)shoot(event.clientX,event.clientY);
  pointer.down=false;pointer.drag=false;pointer.steer=0;
 });
 canvas.addEventListener("pointercancel",()=>{pointer.down=false;pointer.drag=false;pointer.steer=0;});

 window.addEventListener("keydown",event=>{
  if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Space"].includes(event.code))event.preventDefault();
  keys.add(event.code);
  if(event.code==="Space")shoot(pointer.x,pointer.y);
 });
 window.addEventListener("keyup",event=>keys.delete(event.code));
 window.addEventListener("resize",()=>world.resize());

 let last=performance.now(),rendering=true,simulating=true,simLast=performance.now();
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
   if(state.coop)world.followCamera.snap=true;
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
  const now=performance.now(),dt=Math.min(.1,(now-simLast)/1000);simLast=now;
  if(simulating)simulate(dt);
  if(state.mode!=="menu"){
   if(state.coop)world.followCamera.snap=true;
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
 if(params.get("autostart")==="1")startCruise();

 window.safariDebug={
  state,
  shootNearest(){
   const rect=canvas.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
   const actor=visibleActors().map(item=>({item,p:screenOf(item)})).filter(item=>item.p.z>0&&item.p.z<1&&item.p.x>rect.left&&item.p.x<rect.right&&item.p.y>rect.top&&item.p.y<rect.bottom).sort((a,b)=>Math.hypot(a.p.x-cx,a.p.y-cy)-Math.hypot(b.p.x-cx,b.p.y-cy))[0]?.item;
   if(!actor)return false;
   const p=screenOf(actor);shoot(p.x,p.y);return true;
  },
  forceLive(){
   state.actors.forEach(actor=>{if(actor.phase==="idle"||actor.phase==="live"){actor.phase="live";actor.t=animalLife(actor.spawn.species,state.round)*.55;actor.animal.root.setEnabled(true);actor.animal.setLife(.55,performance.now()/1000);}});
  },
  jump(u){
   state.u=clamp(u,0,1);placeBoat();world.followCamera.snap=true;
   if(state.role==="steer")coop?.send({kind:"state",u:state.u,lat:state.lat,fuel:state.fuel,film:state.film,score:state.score,round:state.round,steer:state.steerVisual,actors:state.actors.map(actor=>({id:actor.spawn.id,phase:actor.phase,t:actor.t,shot:actor.shot})),taken:world.getPickups().filter(item=>item.taken).map(item=>item.id)});
  },
  pauseRender(){rendering=false;simulating=false;},
  resumeRender(){rendering=true;simulating=true;last=performance.now();simLast=performance.now();},
  renderOnce(){world.followCamera.snap=true;draw();},
  end:()=>endCruise("finish")
 };
 return {state,world};
}
