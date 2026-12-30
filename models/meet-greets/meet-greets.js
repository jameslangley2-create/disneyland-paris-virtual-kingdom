// Original articulated park mascot character encounters for the fan-game.
// All geometry is authored here; no downloaded meshes, artwork, or audio.
import {makeCostumeMaterials,buildCostumeActor} from "./costume-models.js?v=encounters2";
import {meetQueueById,meetAtFront,meetHandlerInRange,meetQueueProgress,meetEntryInside,meetQueueBlocks,buildMeetQueues} from "./queues.js?v=encounters2";
export const meetLocations=Object.freeze([
 {id:"mickey",name:"Mickey Mouse",x:8.4,z:20.5,poseX:6.90,poseZ:20.5,yaw:0,height:3.6,greeting:"Hiya, pal! I'm so glad you're here!",zone:"Town Square"},
 {id:"minnie",name:"Minnie Mouse",x:-8.4,z:20.5,poseX:-6.90,poseZ:20.5,yaw:0,height:3.8,greeting:"Oh, how lovely to meet you! Let's take a picture!",zone:"Town Square"},
 {id:"donald",name:"Donald Duck",x:-17.3,z:-58.5,poseX:-15.80,poseZ:-58.5,yaw:Math.PI,height:3.35,greeting:"Well, hello there! Ready for a picture?",zone:"Central Plaza"}
]);
const ids=new Set(meetLocations.map(g=>g.id));
export const greetingIds=items=>new Set(Array.isArray(items)?items.filter(x=>ids.has(x)):[]);
export function grantMeetGreeting(state,id){
 if(!ids.has(id))return 0;
 if(!(state.meetGreetings instanceof Set))state.meetGreetings=greetingIds(state.meetGreetings);
 if(state.meetGreetings.has(id))return 0;
 state.meetGreetings.add(id);state.coins+=100;return 100;
}
export function meetBlocks(x,z,pad=.34){return meetQueueBlocks(x,z,pad)||meetLocations.some(g=>Math.hypot(x-g.x,z-g.z)<.68+pad);}
export function nearestMeet(p,range=4.2){
 let best=null,d=Infinity;
 for(const g of meetLocations){const n=Math.hypot(g.x-p.x,g.z-p.z);if(n<=range&&n<d){best=g;d=n;}}
 return best;
}
export function buildMeetGreets(scene,onPick=()=>{}){
 const mats=makeCostumeMaterials(scene),actors=meetLocations.map(g=>buildCostumeActor(scene,g,mats));
 for(const g of actors){
  const action=new BABYLON.ActionManager(scene);action.registerAction(new BABYLON.ExecuteCodeAction(BABYLON.ActionManager.OnPickTrigger,()=>onPick(g)));
  for(const mesh of g.meshes)mesh.actionManager=action;
 }
 return actors;
}
export const meetPoseOptions=Object.freeze([
 {id:"classic",label:"Classic",icon:"✦",hint:"Stand together for a classic souvenir."},
 {id:"wave",label:"Wave",icon:"✋",hint:"Wave hello for the camera."},
 {id:"dance",label:"Dance",icon:"♫",hint:"Try a little character dance together."}
]);
export function applyGuestMeetPose(parts,g,mode,time,{reduceMotion=false,capture=false,baseY=0}={}){
 if(!parts)return;
 const dance=mode==="dance",wave=mode==="wave",moving=!reduceMotion&&!capture;
 const t=dance?(moving?time*Math.PI*2*.82:Math.PI*.25):0;
 const step=dance?Math.sin(t):0;
 // The guest root alone sways within the reserved photo mark; never move
 // the player transform/collision body or network position for an emote.
 if(parts.root?.position){parts.root.position.x=dance?step*.055:0;parts.root.position.y=baseY+(dance?Math.abs(step)*.046:0);}
 if(parts.torsoRig?.rotation)parts.torsoRig.rotation.set(dance?.025*Math.cos(t):.015,dance?.05*step:0,dance?-.055*step:0);
 if(parts.head?.rotation)parts.head.rotation.set(dance?.035*Math.cos(t):-.018,dance?.08*step:0,dance?.05*step:.015);
 const outer=g.poseX<g.x?0:1;
 for(let i=0;i<2;i++){
  const side=i?1:-1,arm=parts.armPivots?.[i],elbow=parts.elbowPivots?.[i],wrist=parts.wrists?.[i];
  if(dance){
   const pump=.5+.5*Math.sin(t+i*Math.PI);
   arm?.rotation.set(-.48-.36*pump,side*.06,side*(.30+.22*pump));
   elbow?.rotation.set(-.95-.28*pump,0,side*.10);wrist?.rotation.set(.08+.12*Math.cos(t),side*.12,side*.10);
   const lift=Math.max(0,side*step);parts.legPivots?.[i]?.rotation.set(-.11-.26*lift,0,side*(.045+.04*lift));
   parts.kneePivots?.[i]?.rotation.set(.18+.33*lift,0,0);parts.ankles?.[i]?.rotation.set(-.05-.08*lift,0,0);
  }else{
   const raised=i===outer,signal=wave&&moving?Math.sin(time*6.4):0;
   arm?.rotation.set(raised?(wave?-1.10:-.66):-.075,raised?side*.15:0,side*(raised?(wave?.39:.21):.075));
   elbow?.rotation.set(raised?(wave?-1.52:-.97):-.24,0,raised?side*.10:0);
   wrist?.rotation.set(raised?.12:0,side*.07,raised&&wave?signal*.32:0);
   parts.legPivots?.[i]?.rotation.set(-.02,0,side*.045);parts.kneePivots?.[i]?.rotation.set(.04,0,0);parts.ankles?.[i]?.rotation.set(-.02,0,0);
  }
 }
 parts.syncPoseJoints?.();parts.setMeetPose?.(mode,capture||reduceMotion);
}
export function createMeetGreets({world,state,canvas,engine,canStart,releaseControls,onReward,onToast,claimOnline=()=>false,onClaim,reduceMotion=()=>false,doc=document}){
 const B=BABYLON,shell=doc.getElementById("game-shell");
 if(!doc.getElementById("meet-greet-styles")){
  const link=doc.createElement("link");link.id="meet-greet-styles";link.rel="stylesheet";link.href=new URL("./meet-greet.css?v=encounters2",import.meta.url).href;doc.head.append(link);
 }
 const prompt=doc.createElement("button");prompt.id="meet-greet-action";prompt.type="button";prompt.className="meet-greet-action hidden";shell.append(prompt);
 const ticketBadge=doc.createElement("div");ticketBadge.className="meet-queue-ticket hidden";ticketBadge.setAttribute("role","status");ticketBadge.setAttribute("aria-live","polite");shell.append(ticketBadge);
 const panel=doc.createElement("section");panel.id="meet-photo-panel";panel.className="meet-photo-panel hidden";panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","true");panel.setAttribute("aria-labelledby","meet-photo-title");
 panel.innerHTML='<div class="meet-photo-kicker">CHARACTER ENCOUNTER · PHOTO SPOT</div><h2 id="meet-photo-title"></h2><p id="meet-photo-line" aria-live="polite"></p><div id="meet-photo-reward" aria-live="polite"></div><div class="meet-pose-options" role="group" aria-label="Choose an encounter pose"></div><div class="meet-photo-buttons"><button type="button" id="meet-photo-take">📷 Take photo</button><a id="meet-photo-save" class="hidden" download>Save photo</a><button type="button" id="meet-photo-exit">Back to park</button></div><p class="meet-photo-hint">Take as many souvenir photos as you like. Dance and photos are always free.</p>';
 shell.append(panel);
 const title=panel.querySelector("#meet-photo-title"),line=panel.querySelector("#meet-photo-line"),reward=panel.querySelector("#meet-photo-reward"),take=panel.querySelector("#meet-photo-take"),save=panel.querySelector("#meet-photo-save"),exit=panel.querySelector("#meet-photo-exit");
 const poseRow=panel.querySelector(".meet-pose-options"),poseButtons=[];
 for(const choice of meetPoseOptions){const b=doc.createElement("button");b.type="button";b.dataset.pose=choice.id;b.setAttribute("aria-pressed","false");b.textContent=choice.icon+" "+choice.label;b.addEventListener("click",()=>setPose(choice.id));poseRow.append(b);poseButtons.push(b);}
 let session=null,photoURL=null,photoSerial=0,captureObserver=null,captureTimer=null;
 const queues=buildMeetQueues(world.scene),actors=buildMeetGreets(world.scene,g=>start(g)),byId=new Map(actors.map(a=>[a.id,a])),checkedIn=new Map();
 const ready=id=>{const ticket=checkedIn.get(id);return !!ticket&&ticket.entered&&ticket.middle;};
 function updatePasses(){
  for(const [id,ticket] of checkedIn){
   const q=meetQueueById(id);
   if(!state.gateOpened||Date.now()-ticket.created>5*60*1000||Math.hypot(world.player.position.x-q.x,world.player.position.z-q.front.z)>23){checkedIn.delete(id);continue;}
   const progress=meetQueueProgress(id,world.player.position);
   if(progress===null)continue;
   if(meetEntryInside(id,world.player.position))ticket.entered=true;
   if(ticket.entered&&progress>=.42&&progress<=.85)ticket.middle=true;
  }
 }
 function setPose(mode){
  if(!session||!meetPoseOptions.some(p=>p.id===mode)||session.frozen)return false;
  session.mode=mode;session.poseTime=0;
  for(const b of poseButtons)b.setAttribute("aria-pressed",String(b.dataset.pose===mode));
  line.textContent=mode==="classic"?session.g.greeting:meetPoseOptions.find(p=>p.id===mode).hint;
  applyEncounterPose(0);return true;
 }
 function applyEncounterPose(dt){
  if(!session)return;const a=session,rm=!!reduceMotion();
  if(!a.frozen&&!rm)a.poseTime+=Math.max(0,Math.min(.10,Number(dt)||0));
  a.g.updatePose?.(0,{photo:true,mode:a.mode,time:a.poseTime,capture:a.frozen,reduceMotion:rm,player:world.player.position});
  applyGuestMeetPose(world.avatarParts,a.g,a.mode,a.poseTime,{reduceMotion:rm,capture:a.frozen,baseY:a.baseY});
 }
 const eligible=()=>!session&&canStart()&&(world.player.position.y||0)<.15;
 const nearby=()=>{if(!eligible())return null;const g=byId.get(nearestMeet(world.player.position)?.id);return g&&meetAtFront(g.id,world.player.position)?g:null;};
 function checkIn(id){
  if(session||!state.gateOpened||!byId.has(id)||!meetHandlerInRange(id,world.player.position))return false;
  checkedIn.set(id,{created:Date.now(),entered:meetEntryInside(id,world.player.position),middle:false});return true;
 }
 function clearCaptureWait(){
  if(captureObserver){world.scene.onAfterRenderObservable.remove(captureObserver);captureObserver=null;}
  if(captureTimer!==null){clearTimeout(captureTimer);captureTimer=null;}
 }
 function releasePhoto(){photoSerial++;clearCaptureWait();if(photoURL){URL.revokeObjectURL(photoURL);photoURL=null;}save.removeAttribute("href");save.classList.add("hidden");}
 function frame(){
  if(!session)return;
  const g=session.g,c=session.view,aspect=Math.max(.32,engine.getRenderWidth()/Math.max(1,engine.getRenderHeight()));
  const panelFraction=Math.min(.45,(panel.offsetHeight||170)/Math.max(1,shell.clientHeight||engine.getRenderHeight()));
  c.fov=aspect<1?1.08:.80;
  // Frame both full silhouettes above the controls; retain room for the
  // character ears, dance hands and shoes even in a portrait viewport.
  const verticalRoom=Math.max(.43,1-panelFraction-.09);
  c.radius=Math.max(aspect<1?6.1:6.8,4.63/(2*Math.tan(c.fov/2)*aspect),g.height*1.02/(2*Math.tan(c.fov/2)*verticalRoom));
  c.alpha=g.yaw===Math.PI?-Math.PI/2:Math.PI/2;c.beta=1.48;
  c.target.set((g.x+g.poseX)/2+(g.x-g.poseX)*.075,Math.max(.64,1.76-panelFraction*2.95),(g.z+g.poseZ)/2);
  c.getViewMatrix(true);
 }
 function start(g){
  if(!g||!eligible())return false;
  const q=meetQueueById(g.id);
  if(!checkedIn.has(g.id)){onToast?.("Check in with "+q?.name+" by the "+g.name+" queue entrance first.");return false;}
  updatePasses();
  if(!ready(g.id)||!meetAtFront(g.id,world.player.position)){onToast?.("Enter between the ropes and follow the golden queue markers to the photo spot.");return false;}
  checkedIn.delete(g.id);ticketBadge.classList.add("hidden");
  releaseControls();releasePhoto();
  const c=world.camera,p=world.player,view=new B.ArcRotateCamera("meet-photo-camera",Math.PI/2,1.5,8,c.target.clone(),world.scene);
  view.minZ=.045;view.maxZ=c.maxZ;
  const hadMaster=state.pins?.includes("character-master-pin");
  session={g,view,position:p.position.clone(),rotation:p.rotation.clone(),target:c.target.clone(),camera:world.scene.activeCamera||c,mode:"classic",poseTime:0,frozen:false,baseY:world.avatarParts?.root?.position?.y||0};
  c.detachControl();c.inertialAlphaOffset=c.inertialBetaOffset=c.inertialRadiusOffset=0;
  p.position.set(g.poseX,0,g.poseZ);p.rotation.y=g.yaw;world.scene.activeCamera=view;frame();
  applyEncounterPose(0);
  queues.setEnabled(false); // keep foreground ropes out of the souvenir photo
  prompt.classList.add("hidden");shell.classList.add("meet-posing");
  title.textContent="Meet "+g.name;line.textContent=g.greeting;
  const showReward=amount=>{
   if(amount){onReward?.(amount,g);reward.textContent="+100 Park Coins • First greeting!";reward.dataset.earned="true";}
   else{reward.textContent="Already greeted • Free repeat photos";reward.dataset.earned="false";}
   if(!hadMaster&&state.pins?.includes("character-master-pin"))reward.textContent+=" · Character Master complete! Stitch ears + pin unlocked." ;
  };
  if(claimOnline()){
   const visiting=session;reward.textContent="Checking online greeting…";reward.dataset.earned="false";
   Promise.resolve(onClaim?.(g.id)).then(amount=>{if(session!==visiting)return;showReward(amount===100?100:0);}).catch(()=>{
    if(session!==visiting)return;
    reward.textContent="Online reward unavailable • visit again to retry.";reward.dataset.earned="false";
   });
  }else showReward(grantMeetGreeting(state,g.id));
  take.textContent="📷 Take photo";take.disabled=false;poseButtons.forEach(b=>b.disabled=false);panel.classList.remove("hidden");setPose("classic");frame();take.focus({preventScroll:true});
  return true;
 }
 function tryNearby(){const g=nearby();return g?start(g):false;}
 function close(){
  if(!session)return;
  const a=session;session=null;releasePhoto();releaseControls();
  world.player.position.copyFrom(a.position);world.player.rotation.copyFrom(a.rotation);
  world.camera.target.copyFrom(a.target);world.scene.activeCamera=a.camera;
  a.view.dispose();world.camera.attachControl(canvas,true);
  if(world.avatarParts?.torsoRig?.rotation)world.avatarParts.torsoRig.rotation.set(0,0,0);
  if(world.avatarParts?.head?.rotation)world.avatarParts.head.rotation.z=0;
  if(world.avatarParts?.root?.position){world.avatarParts.root.position.x=0;world.avatarParts.root.position.y=a.baseY;}
  world.avatarParts?.clearMeetPose?.();world.avatarParts?.updatePose?.(0,0,false,false,0);
  a.g.updatePose?.(0,{photo:false,reduceMotion:reduceMotion(),player:world.player.position});queues.setEnabled(true);shell.classList.remove("meet-posing");panel.classList.add("hidden");canvas.focus({preventScroll:true});
 }
 function capture(){
  if(!session||take.disabled)return;
  releasePhoto();const id=++photoSerial,g=session.g;
  take.disabled=true;session.frozen=true;poseButtons.forEach(b=>b.disabled=true);applyEncounterPose(0);line.textContent="Hold that smile…";
  // A camera change is synchronous, drawing the new view is not. Wait for
  // the photo camera's next completed scene render before reading the actual
  // drawing buffer, even on slower mobile GPUs. This prevents a quick tap
  // from saving the previous third-person view instead of the pose.
  const failed=()=>{
   if(!session||photoSerial!==id)return;
   clearCaptureWait();take.disabled=false;session.frozen=false;poseButtons.forEach(b=>b.disabled=false);line.textContent="The camera couldn't capture that frame. Try again.";
  };
  const readFrame=()=>{
   if(!session||photoSerial!==id||world.scene.activeCamera!==session.view)return;
   clearCaptureWait();
   try{
    canvas.toBlob(blob=>{
     if(!session||photoSerial!==id)return;
     take.disabled=false;session.frozen=false;poseButtons.forEach(b=>b.disabled=false);
     if(!blob||!blob.size){failed();return;}
     photoURL=URL.createObjectURL(blob);save.href=photoURL;save.download="virtual-kingdom-"+g.id+"-"+Date.now()+".png";
     save.classList.remove("hidden");take.textContent="📷 Retake";line.textContent="Picture taken! Save your souvenir or take another.";
    },"image/png");
   }catch(_){failed();}
  };
  frame();
  captureObserver=world.scene.onAfterRenderObservable.add(readFrame);
  captureTimer=setTimeout(failed,30000);
 }
 prompt.addEventListener("click",tryNearby);take.addEventListener("click",capture);exit.addEventListener("click",close);
 // Modal keyboard handling: Escape exits and Tab remains with the camera controls.
 doc.addEventListener("keydown",e=>{
  if(!session)return;
  if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close();return;}
  if(e.key==="Tab"){
   const focus=[...poseButtons,take,save,exit].filter(n=>!n.disabled&&!n.classList.contains("hidden"));
   if(!focus.length)return;const i=focus.indexOf(doc.activeElement);
   e.preventDefault();focus[(i+(e.shiftKey?-1:1)+focus.length)%focus.length].focus();
  }
 },true);
 function update(dt=0){
  for(const g of actors)if(session?.g!==g&&Math.hypot(world.player.position.x-g.x,world.player.position.z-g.z)<42)g.updatePose?.(dt,{photo:false,reduceMotion:reduceMotion(),player:world.player.position});
  updatePasses();
  if(session){frame();applyEncounterPose(dt);return;}
  const g=nearby();prompt.classList.toggle("hidden",!g);
  if(g){const label=ready(g.id)?"MEET "+g.name.toUpperCase()+" · WAVE, DANCE & PHOTO":checkedIn.has(g.id)?"FOLLOW THE GOLDEN QUEUE MARKERS":"CHECK IN WITH "+meetQueueById(g.id).name.toUpperCase();if(prompt.textContent!==label)prompt.textContent=label;}
  let nearest=null,distance=Infinity;
  for(const [id,pass] of checkedIn){const q=meetQueueById(id),d=Math.hypot(world.player.position.x-q.x,world.player.position.z-q.front.z);if(d<distance){nearest={q,pass,id};distance=d;}}
  const show=!!nearest&&distance<20&&eligible();
  ticketBadge.classList.toggle("hidden",!show);
  if(show){const {q,pass,id}=nearest;const status=!pass.entered?"Enter between the ropes":!pass.middle?"Follow the golden route markers":meetAtFront(id,world.player.position)?"You’re next! Select Meet":"Go to the golden photo mark";
   const label="✓ "+q.character+" · "+status;if(ticketBadge.textContent!==label)ticketBadge.textContent=label;}
 }
 return {get active(){return !!session;},locations:meetLocations,actors,queues,blocks:meetBlocks,checkIn,tryNearby,start,close,capture,update,setPose,clearCheckIns(){checkedIn.clear();ticketBadge.classList.add("hidden");},ticketReady:ready};
}
