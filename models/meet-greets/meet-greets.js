// Original articulated park mascot character encounters for the fan-game.
// All geometry is authored here; no downloaded meshes, artwork, or audio.
import {makeCostumeMaterials,buildCostumeActor} from "./costume-models.js?v=1";
import {meetQueueById,meetAtFront,meetHandlerInRange,meetQueueBlocks,buildMeetQueues} from "./queues.js?v=1";
export const meetLocations=Object.freeze([
 {id:"mickey",name:"Mickey Mouse",x:8.4,z:20.5,poseX:6.55,poseZ:20.5,yaw:0,height:3.6,greeting:"Hiya, pal! I'm so glad you're here!",zone:"Town Square"},
 {id:"minnie",name:"Minnie Mouse",x:-8.4,z:20.5,poseX:-6.55,poseZ:20.5,yaw:0,height:3.8,greeting:"Oh, how lovely to meet you! Let's take a picture!",zone:"Town Square"},
 {id:"donald",name:"Donald Duck",x:-17.3,z:-58.5,poseX:-15.45,poseZ:-58.5,yaw:Math.PI,height:3.35,greeting:"Well, hello there! Ready for a picture?",zone:"Central Plaza"}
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
export function createMeetGreets({world,state,canvas,engine,canStart,releaseControls,onReward,onToast,claimOnline=()=>false,onClaim,reduceMotion=()=>false,doc=document}){
 const B=BABYLON,shell=doc.getElementById("game-shell");
 if(!doc.getElementById("meet-greet-styles")){
  const link=doc.createElement("link");link.id="meet-greet-styles";link.rel="stylesheet";link.href=new URL("./meet-greet.css",import.meta.url).href;doc.head.append(link);
 }
 const prompt=doc.createElement("button");prompt.id="meet-greet-action";prompt.type="button";prompt.className="meet-greet-action hidden";shell.append(prompt);
 const panel=doc.createElement("section");panel.id="meet-photo-panel";panel.className="meet-photo-panel hidden";panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","true");panel.setAttribute("aria-labelledby","meet-photo-title");
 panel.innerHTML='<div class="meet-photo-kicker">CHARACTER MEET &amp; GREET · PHOTO SPOT</div><h2 id="meet-photo-title"></h2><p id="meet-photo-line" aria-live="polite"></p><div id="meet-photo-reward" aria-live="polite"></div><div class="meet-photo-buttons"><button type="button" id="meet-photo-take">📷 Take photo</button><a id="meet-photo-save" class="hidden" download>Save photo</a><button type="button" id="meet-photo-exit">Back to park</button></div><p class="meet-photo-hint">Your photo captures your own avatar and the character together.</p>';
 shell.append(panel);
 const title=panel.querySelector("#meet-photo-title"),line=panel.querySelector("#meet-photo-line"),reward=panel.querySelector("#meet-photo-reward"),take=panel.querySelector("#meet-photo-take"),save=panel.querySelector("#meet-photo-save"),exit=panel.querySelector("#meet-photo-exit");
 let session=null,photoURL=null,photoSerial=0,captureObserver=null,captureTimer=null;
 const queues=buildMeetQueues(world.scene),actors=buildMeetGreets(world.scene,g=>start(g)),byId=new Map(actors.map(a=>[a.id,a])),checkedIn=new Set();
 const eligible=()=>!session&&canStart()&&(world.player.position.y||0)<.15;
 const nearby=()=>{if(!eligible())return null;const g=byId.get(nearestMeet(world.player.position)?.id);return g&&meetAtFront(g.id,world.player.position)?g:null;};
 function checkIn(id){
  if(session||!state.gateOpened||!byId.has(id)||!meetHandlerInRange(id,world.player.position))return false;
  checkedIn.add(id);return true;
 }
 function clearCaptureWait(){
  if(captureObserver){world.scene.onAfterRenderObservable.remove(captureObserver);captureObserver=null;}
  if(captureTimer!==null){clearTimeout(captureTimer);captureTimer=null;}
 }
 function releasePhoto(){photoSerial++;clearCaptureWait();if(photoURL){URL.revokeObjectURL(photoURL);photoURL=null;}save.removeAttribute("href");save.classList.add("hidden");}
 function frame(){
  if(!session)return;
  const g=session.g,c=session.view,aspect=Math.max(.32,engine.getRenderWidth()/Math.max(1,engine.getRenderHeight()));
  c.fov=aspect<1?1.03:.82;
  c.radius=Math.max(aspect<1?6.1:6.7,4.28/(2*Math.tan(c.fov/2)*aspect));
  c.alpha=g.yaw===Math.PI?-Math.PI/2:Math.PI/2;c.beta=1.50;
  c.target.set((g.x+g.poseX)/2,aspect<1?1.42:1.74,(g.z+g.poseZ)/2);
  c.getViewMatrix(true);
 }
 function start(g){
  if(!g||!eligible())return false;
  const q=meetQueueById(g.id);
  if(!checkedIn.has(g.id)){onToast?.("Check in with "+q?.name+" by the "+g.name+" queue entrance first.");return false;}
  if(!meetAtFront(g.id,world.player.position)){onToast?.("Follow the rope queue to the marked photo spot.");return false;}
  checkedIn.delete(g.id);
  releaseControls();releasePhoto();
  const c=world.camera,p=world.player,view=new B.ArcRotateCamera("meet-photo-camera",Math.PI/2,1.5,8,c.target.clone(),world.scene);
  view.minZ=.045;view.maxZ=c.maxZ;
  const hadMaster=state.pins?.includes("character-master-pin");
  session={g,view,position:p.position.clone(),rotation:p.rotation.clone(),target:c.target.clone(),camera:world.scene.activeCamera||c};
  c.detachControl();c.inertialAlphaOffset=c.inertialBetaOffset=c.inertialRadiusOffset=0;
  p.position.set(g.poseX,0,g.poseZ);p.rotation.y=g.yaw;world.scene.activeCamera=view;frame();
  g.updatePose?.(0,{photo:true,reduceMotion:reduceMotion(),player:p.position});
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
  take.textContent="📷 Take photo";take.disabled=false;panel.classList.remove("hidden");take.focus({preventScroll:true});
  return true;
 }
 function tryNearby(){const g=nearby();return g?start(g):false;}
 function close(){
  if(!session)return;
  const a=session;session=null;releasePhoto();releaseControls();
  world.player.position.copyFrom(a.position);world.player.rotation.copyFrom(a.rotation);
  world.camera.target.copyFrom(a.target);world.scene.activeCamera=a.camera;
  a.view.dispose();world.camera.attachControl(canvas,true);
  a.g.updatePose?.(0,{photo:false,reduceMotion:reduceMotion(),player:world.player.position});queues.setEnabled(true);shell.classList.remove("meet-posing");panel.classList.add("hidden");canvas.focus({preventScroll:true});
 }
 function capture(){
  if(!session||take.disabled)return;
  releasePhoto();const id=++photoSerial,g=session.g;
  take.disabled=true;line.textContent="Hold that smile…";
  // A camera change is synchronous, drawing the new view is not. Wait for
  // the photo camera's next completed scene render before reading the actual
  // drawing buffer, even on slower mobile GPUs. This prevents a quick tap
  // from saving the previous third-person view instead of the pose.
  const failed=()=>{
   if(!session||photoSerial!==id)return;
   clearCaptureWait();take.disabled=false;line.textContent="The camera couldn't capture that frame. Try again.";
  };
  const readFrame=()=>{
   if(!session||photoSerial!==id||world.scene.activeCamera!==session.view)return;
   clearCaptureWait();
   try{
    canvas.toBlob(blob=>{
     if(!session||photoSerial!==id)return;
     take.disabled=false;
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
   const focus=[take,save,exit].filter(n=>!n.disabled&&!n.classList.contains("hidden"));
   if(!focus.length)return;const i=focus.indexOf(doc.activeElement);
   e.preventDefault();focus[(i+(e.shiftKey?-1:1)+focus.length)%focus.length].focus();
  }
 },true);
 function update(dt=0){
  for(const g of actors)if(session?.g===g||Math.hypot(world.player.position.x-g.x,world.player.position.z-g.z)<42)g.updatePose?.(dt,{photo:session?.g===g,reduceMotion:reduceMotion(),player:world.player.position});
  // Turn one-time queue check-in into a local encounter, not permanent access.
  for(const id of checkedIn){const q=meetQueueById(id);if(Math.hypot(world.player.position.x-q.x,world.player.position.z-q.front.z)>22)checkedIn.delete(id);}
  if(session){
   frame();
   // Photo pose is applied after the ordinary avatar locomotion rig update.
   const a=world.avatarParts,arm=a.armPivots?.[session.g.poseX<session.g.x?0:1],elbow=a.elbowPivots?.[session.g.poseX<session.g.x?0:1];
   if(arm){arm.rotation.x=-.85;arm.rotation.z=session.g.poseX<session.g.x?-.30:.30;}
   if(elbow)elbow.rotation.x=-1.26;
   return;
  }
  const g=nearby();prompt.classList.toggle("hidden",!g);
  if(g){const label=checkedIn.has(g.id)?"MEET "+g.name.toUpperCase()+" · PHOTO":"CHECK IN WITH "+meetQueueById(g.id).name.toUpperCase();if(prompt.textContent!==label)prompt.textContent=label;}
 }
 return {get active(){return !!session;},locations:meetLocations,actors,queues,blocks:meetBlocks,checkIn,tryNearby,start,close,capture,update};
}
