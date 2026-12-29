// Original primitive-built placeholder character figures for the fan-game.
// All geometry is authored here; no downloaded meshes, artwork, or audio.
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
export function meetBlocks(x,z,pad=.34){return meetLocations.some(g=>Math.hypot(x-g.x,z-g.z)<.68+pad);}
export function nearestMeet(p,range=4.2){
 let best=null,d=Infinity;
 for(const g of meetLocations){const n=Math.hypot(g.x-p.x,g.z-p.z);if(n<=range&&n<d){best=g;d=n;}}
 return best;
}
function makeMaterials(scene){
 const B=BABYLON,result={};
 const colors={ink:"#211f2a",face:"#f4d7b1",cream:"#fff4e5",white:"#f9f8ec",red:"#c92f45",redDark:"#922d3b",yellow:"#e9b844",yellowDark:"#c89930",blue:"#24609e",blueDark:"#183d68",orange:"#f1b240",orangeDark:"#cd7b27",pink:"#eb8692",mouth:"#71363a",gold:"#d6b26b",shadow:"#867564"};
 for(const [key,hex] of Object.entries(colors)){
  const m=new B.StandardMaterial("meet-"+key,scene);m.diffuseColor=B.Color3.FromHexString(hex);
  m.specularColor=new B.Color3(.09,.09,.09);m.specularPower=22;
  if(key==="ink")m.specularColor.set(.16,.15,.14);
  result[key]=m;
 }
 return result;
}
function actor(scene,g,mats){
 const B=BABYLON,V=B.Vector3,root=new B.TransformNode("meet-"+g.id,scene),batches=new Map();
 let serial=0;
 function mesh(o,material){o.material=mats[material];o.parent=root;o.isPickable=false;if(!batches.has(material))batches.set(material,[]);batches.get(material).push(o);return o;}
 function ell(material,x,y,z,w,h,d,rz=0,rx=0,ry=0,segments=8){const m=B.MeshBuilder.CreateSphere(g.id+"-shape-"+serial++,{diameter:1,segments},scene);m.position.set(x,y,z);m.scaling.set(w,h,d);m.rotation.set(rx,ry,rz);return mesh(m,material);}
 function cone(material,x,y,z,top,bottom,h,segments=20){const m=B.MeshBuilder.CreateCylinder(g.id+"-cloth-"+serial++,{height:h,diameterTop:top,diameterBottom:bottom,tessellation:segments},scene);m.position.set(x,y,z);return mesh(m,material);}
 function limb(material,a,b,w,d=w){const from=new V(...a),to=new V(...b),delta=to.subtract(from),m=B.MeshBuilder.CreateCapsule(g.id+"-limb-"+serial++,{height:delta.length()+w*.55,radius:w*.5,tessellation:8,capSubdivisions:2,subdivisions:1},scene);m.position=from.add(to).scale(.5);m.scaling.z=d/w;m.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(B.Axis.Y,delta.normalize(),new B.Quaternion());mesh(m,material);return m;}
 function glove(x,y,z,raised=false){
  ell("cream",x,y,z,.36,.43,.27,raised?-.19:.12);
  ell("cream",x+(x>0?-.15:.15),y+.08,z+.025,.19,.25,.19,x>0?-.5:.5);
  for(let i=-1;i<=1;i++)ell("shadow",x+i*.083,y+.038,z+.131,.024,.13,.014,-.12);
 }
 function bow(x,y,z,scale=1){
  ell("red",x-.22*scale,y,z,.48*scale,.36*scale,.16*scale,.32);ell("red",x+.22*scale,y,z,.48*scale,.36*scale,.16*scale,-.32);
  ell("redDark",x,y,z+.04*scale,.18*scale,.24*scale,.2*scale);
 }
 function mouse(minnie){
  // Feet, legs, clothing and unmistakable circular-eared silhouette.
  for(const s of [-1,1]){
   ell("yellowDark",s*.31,.12,.11,.62,.24,.89);
   ell("yellow",s*.31,.27,.13,.63,.37,.87,.035*s);
   ell("ink",s*.25,.78,-.02,.27,.93,.29);
  }
  if(minnie){
   ell("cream",0,1.16,0,.79,.25,.62);
   const skirt=cone("red",0,1.45,0,.70,1.34,.62);skirt.scaling.z=.78;
   // Raised white dots align to the sloping dress rather than floating.
   for(let row=0;row<2;row++)for(let j=0;j<9;j++){
    const a=j*2*Math.PI/9+row*.28,rr=row?.42:.57,y=row?1.61:1.34;
    ell("cream",Math.sin(a)*rr,y,Math.cos(a)*rr*.78,.145,.12,.055,0,.12,a,8);
   }
   ell("red",0,1.94,0,.79,.72,.57);ell("ink",0,2.23,0,.43,.39,.43);
   for(const s of [-1,1])ell("cream",s*.44,2.12,0,.33,.35,.34);
  }else{
   ell("red",0,1.33,0,.95,.81,.72);
   for(const s of [-1,1]){ell("red",s*.23,1.11,0,.52,.35,.64);ell("cream",s*.245,1.43,.344,.17,.24,.064);}
   ell("ink",0,1.96,0,.76,.86,.59);
  }
  // One arm relaxed, the other held up for the photo pose.
  limb("ink",[-.38,2.12,0],[-.66,1.78,.035],.235);
  limb("ink",[-.66,1.78,.035],[-.75,1.50,.13],.205);
  glove(-.76,1.43,.14);
  limb("ink",[.38,2.12,0],[.69,2.21,.06],.235);
  limb("ink",[.69,2.21,.06],[.84,2.60,.11],.205);
  glove(.86,2.72,.13,true);
  ell("ink",0,2.83,0,1.24,1.22,1.06,0,0,0,14);
  for(const s of [-1,1]){
   ell("ink",s*.535,3.35,-.06,.68,.70,.24,0,0,s*.08);
   ell("face",s*.235,2.92,.407,.49,.68,.28,s*.10);
  }
  ell("face",0,2.62,.455,1.01,.57,.37);
  ell("mouth",0,2.505,.607,.48,.17,.066);
  ell("pink",0,2.459,.636,.25,.069,.029);
  // Bright eyes, pupils and the oval nose sit on the front of the mask.
  for(const s of [-1,1]){
   ell("white",s*.162,2.986,.528,.265,.43,.13,.039*s);
   ell("ink",s*.152,2.943,.604,.115,.225,.044);
   ell("white",s*.132,3.015,.627,.038,.050,.012);
   if(minnie)for(let j=0;j<3;j++)limb("ink",[s*(.26+j*.018),3.127+j*.014,.56],[s*(.31+j*.04),3.19+j*.035,.565],.023);
  }
  ell("face",0,2.718,.563,.53,.255,.24);
  ell("ink",0,2.766,.744,.34,.24,.22);
  ell("white",-.062,2.805,.855,.077,.033,.016);
  if(minnie){bow(0,3.42,.19,1.25);for(const s of [-1,1])ell("red",s*.31,.34,.29,.26,.13,.16);}
 }
 function duck(){
  for(const s of [-1,1]){
   limb("orange",[s*.2,.26,0],[s*.24,.65,0],.19);
   ell("orangeDark",s*.27,.105,.20,.60,.21,.91);
   ell("orange",s*.27,.215,.23,.64,.25,.88,.03*s);
   for(let j=-1;j<=1;j++)ell("orange",s*.27+j*.16,.20,.51,.27,.15,.32,j*.03);
  }
  ell("white",0,.96,-.04,1.08,.9,.755);ell("white",0,1.05,-.43,.65,.52,.58,-.09);
  ell("blue",0,1.57,0,.94,.78,.67);
  ell("cream",0,1.87,.32,.64,.29,.13);
  ell("blueDark",0,1.72,.365,.39,.19,.075);
  bow(0,1.82,.44,.65);
  limb("white",[-.43,1.64,.02],[-.7,1.37,.15],.31);
  ell("white",-.76,1.32,.17,.39,.37,.31,-.13);
  limb("white",[.43,1.65,.02],[.67,1.88,.11],.31);
  limb("white",[.67,1.88,.11],[.82,2.2,.14],.29);
  ell("white",.85,2.28,.17,.40,.36,.29,.29);
  ell("white",0,2.48,0,1.04,1.11,.93,0,0,0,14);
  for(const s of [-1,1]){
   ell("cream",s*.18,2.66,.385,.37,.62,.215,.05*s);
   ell("blueDark",s*.17,2.64,.509,.135,.28,.065);
   ell("ink",s*.165,2.64,.545,.077,.178,.028);
   ell("white",s*.145,2.722,.561,.035,.056,.012);
  }
  ell("orangeDark",0,2.31,.55,.82,.22,.62);
  ell("orange",0,2.44,.555,.88,.245,.71);
  ell("orangeDark",0,2.375,.87,.65,.039,.067);
  for(const s of [-1,1])ell("orangeDark",s*.158,2.533,.64,.049,.025,.033,-.1*s);
  ell("blue",0,3.015,-.055,.9,.29,.61,.02);ell("blueDark",0,2.952,-.06,.875,.115,.60);
  ell("blue",.1,3.17,-.095,.64,.35,.54,-.22);
  limb("ink",[.30,3.02,-.23],[.48,2.80,-.43],.11);
  ell("ink",.43,2.80,-.39,.14,.40,.08,-.41);
 }
 if(g.id==="donald")duck();else mouse(g.id==="minnie");
 // One batched mesh per costume material, all parts pickable as a single NPC.
 const meshes=[];
 for(const [key,parts] of batches){
  const merged=parts.length>1?B.Mesh.MergeMeshes(parts,true,true):parts[0];
  if(!merged)continue;
  merged.name="meet-"+g.id+"-"+key;merged.parent=root;merged.material=mats[key];merged.isPickable=true;merged.metadata={meetGreet:g.id};meshes.push(merged);
 }
 root.position.set(g.x,.10,g.z);root.rotation.y=g.yaw;
 root.metadata={meetGreet:g.id,placeholder:true};
 return {...g,root,meshes};
}
export function buildMeetGreets(scene,onPick=()=>{}){
 const mats=makeMaterials(scene),actors=meetLocations.map(g=>actor(scene,g,mats));
 for(const g of actors){
  const action=new BABYLON.ActionManager(scene);action.registerAction(new BABYLON.ExecuteCodeAction(BABYLON.ActionManager.OnPickTrigger,()=>onPick(g)));
  for(const mesh of g.meshes)mesh.actionManager=action;
 }
 return actors;
}
export function createMeetGreets({world,state,canvas,engine,canStart,releaseControls,onReward,onToast,claimOnline=()=>false,onClaim,doc=document}){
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
 const actors=buildMeetGreets(world.scene,g=>start(g)),byId=new Map(actors.map(a=>[a.id,a]));
 const eligible=()=>!session&&canStart()&&(world.player.position.y||0)<.15;
 const nearby=()=>eligible()?byId.get(nearestMeet(world.player.position)?.id)||null:null;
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
  if(!g||!eligible()||Math.hypot(g.x-world.player.position.x,g.z-world.player.position.z)>4.2){if(g&&eligible())onToast?.("Come a little closer to "+g.name+".");return false;}
  releaseControls();releasePhoto();
  const c=world.camera,p=world.player,view=new B.ArcRotateCamera("meet-photo-camera",Math.PI/2,1.5,8,c.target.clone(),world.scene);
  view.minZ=.045;view.maxZ=c.maxZ;
  session={g,view,position:p.position.clone(),rotation:p.rotation.clone(),target:c.target.clone(),camera:world.scene.activeCamera||c};
  c.detachControl();c.inertialAlphaOffset=c.inertialBetaOffset=c.inertialRadiusOffset=0;
  p.position.set(g.poseX,0,g.poseZ);p.rotation.y=g.yaw;world.scene.activeCamera=view;frame();
  prompt.classList.add("hidden");shell.classList.add("meet-posing");
  title.textContent="Meet "+g.name;line.textContent=g.greeting;
  const showReward=amount=>{
   if(amount){onReward?.(amount,g);reward.textContent="+100 Park Coins • First greeting!";reward.dataset.earned="true";}
   else{reward.textContent="Already greeted • Free repeat photos";reward.dataset.earned="false";}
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
  shell.classList.remove("meet-posing");panel.classList.add("hidden");canvas.focus({preventScroll:true});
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
 function update(){
  if(session){
   frame();
   // Photo pose is applied after the ordinary avatar locomotion rig update.
   const a=world.avatarParts,arm=a.armPivots?.[session.g.poseX<session.g.x?0:1],elbow=a.elbowPivots?.[session.g.poseX<session.g.x?0:1];
   if(arm){arm.rotation.x=-.85;arm.rotation.z=session.g.poseX<session.g.x?-.30:.30;}
   if(elbow)elbow.rotation.x=-1.26;
   return;
  }
  const g=nearby();prompt.classList.toggle("hidden",!g);
  if(g){const label="MEET "+g.name.toUpperCase()+" · PHOTO";if(prompt.textContent!==label)prompt.textContent=label;}
 }
 return {get active(){return !!session;},locations:meetLocations,actors,blocks:meetBlocks,tryNearby,start,close,capture,update};
}
