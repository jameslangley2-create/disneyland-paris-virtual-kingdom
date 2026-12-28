const canvas = document.getElementById("renderCanvas");
const engine = new BABYLON.Engine(canvas, true, { preserveDrawingBuffer: true, stencil: true, adaptToDeviceRatio: true });
const ui = {
  coins: document.getElementById("coin-count"),
  title: document.getElementById("quest-title"),
  copy: document.getElementById("quest-copy"),
  progress: document.getElementById("quest-progress"),
  status: document.getElementById("quest-status"),
  panel: document.getElementById("panel-backdrop"),
  panelTitle: document.getElementById("panel-title"),
  panelContent: document.getElementById("panel-content"),
  toast: document.getElementById("toast")
};
const state = { coins: 250, discoveries: new Set(), pins: [], purchased: false, near: null, toastTimer: 0, moveX: 0, moveZ: 0, running: false };
const keys = new Set();
const mat = (scene, name, color, roughness = 0.8) => {
  const m = new BABYLON.StandardMaterial(name, scene);
  m.diffuseColor = BABYLON.Color3.FromHexString(color);
  m.specularColor = new BABYLON.Color3(0.12,0.12,0.12);
  m.roughness = roughness;
  return m;
};
function makeScene() {
  const scene = new BABYLON.Scene(engine);
  scene.clearColor = new BABYLON.Color4(0.67,0.79,0.87,1);
  scene.fogMode = BABYLON.Scene.FOGMODE_EXP2;
  scene.fogDensity = 0.0028;
  scene.fogColor = new BABYLON.Color3(0.67,0.79,0.87);
  const hemi = new BABYLON.HemisphericLight("sky-light", new BABYLON.Vector3(0,1,0), scene);
  hemi.intensity = 0.85;
  const sun = new BABYLON.DirectionalLight("sun", new BABYLON.Vector3(-0.45,-1,0.3), scene);
  sun.position = new BABYLON.Vector3(35,55,-25); sun.intensity = 1.15;
  const grass = mat(scene,"grass","#64866a"), paving = mat(scene,"paving","#c9c0ad"), stone = mat(scene,"castle-stone","#e8d9b8"), roof = mat(scene,"castle-roof","#3c527b"), roofLight = mat(scene,"roof-light","#536a91"), red = mat(scene,"shop-red","#9d5144"), cream = mat(scene,"shop-cream","#f0dfbd"), dark = mat(scene,"dark-wood","#503a32"), gold = mat(scene,"gold","#d6ad58"), skin = mat(scene,"avatar-skin","#d6a27e"), coat = mat(scene,"avatar-coat","#385b78");
  const ground = BABYLON.MeshBuilder.CreateGround("park-ground",{width:180,height:180},scene); ground.material=grass;
  const plaza = BABYLON.MeshBuilder.CreateGround("plaza",{width:54,height:62},scene); plaza.position.y=.025; plaza.material=paving;
  const path = BABYLON.MeshBuilder.CreateGround("main-street",{width:22,height:85},scene); path.position.set(0,.04,30); path.material=paving;
  // Main Street buildings
  function building(x,z,w,d,baseColor,accentColor,sign) {
    const root = new BABYLON.TransformNode("street-building",scene); root.position.set(x,0,z);
    const body = BABYLON.MeshBuilder.CreateBox("facade",{width:w,height:8,depth:d},scene); body.position.y=4; body.material=mat(scene,"facade-"+x+"-"+z,baseColor); body.parent=root;
    const upper = BABYLON.MeshBuilder.CreateBox("upper-floor",{width:w*.94,height:3.3,depth:d*.92},scene); upper.position.y=9.2; upper.material=mat(scene,"upper-"+x+"-"+z,accentColor); upper.parent=root;
    const awning = BABYLON.MeshBuilder.CreateBox("awning",{width:w*.55,height:.35,depth:2.2},scene); awning.position.set(0,3.5,d/2+.8); awning.material=red; awning.parent=root;
    const roofBox = BABYLON.MeshBuilder.CreateBox("roofline",{width:w+0.6,height:.6,depth:d+.5},scene); roofBox.position.y=11.1; roofBox.material=dark; roofBox.parent=root;
    for(let i=0;i<Math.max(2,Math.floor(w/3));i++){
      const win=BABYLON.MeshBuilder.CreateBox("window",{width:1.25,height:1.8,depth:.18},scene); win.position.set(-w/2+1.6+i*(w-2.8)/Math.max(1,Math.floor(w/3)-1),7.8,d/2+.12); win.material=roof; win.parent=root;
    }
    const signBoard=BABYLON.MeshBuilder.CreateBox("shop-sign",{width:w*.7,height:.85,depth:.25},scene); signBoard.position.set(0,5.2,d/2+.3); signBoard.material=gold; signBoard.parent=root;
    const label=BABYLON.MeshBuilder.CreatePlane("sign-text",{width:w*.66,height:.7},scene); label.position.set(0,5.2,d/2+.45); label.parent=root;
    const tex=new BABYLON.DynamicTexture("sign-texture",{width:512,height:128},scene,false); tex.hasAlpha=true; tex.drawText(sign, null, 88, "bold 58px Georgia", "#35271d", "transparent", true); const tm=new BABYLON.StandardMaterial("sign-mat",scene); tm.diffuseTexture=tex; tm.emissiveColor=new BABYLON.Color3(.5,.4,.25); tm.backFaceCulling=false; label.material=tm;
    return root;
  }
  building(-17,22,12,13,"#d7b99a","#f0d7b7","CAFÉ");
  building(17,22,12,13,"#c18c70","#e9c8a5","ARCADE");
  building(-17,39,12,13,"#c7a47d","#f2dfc2","GIFTS");
  building(17,39,12,13,"#b77e68","#ead2b5","BAKERY");
  // Castle: layered keep, wings, conical blue roofs and gold finials
  const castle = new BABYLON.TransformNode("castle",scene); castle.position.set(0,0,-23);
  function box(name,w,h,d,x,y,z,material,parent=castle){const m=BABYLON.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);m.position.set(x,y,z);m.material=material;m.parent=parent;return m;}
  function tower(x,z,r,h,material=roof){
    const shaft=BABYLON.MeshBuilder.CreateCylinder("turret",{height:h,diameter: r*1.45,tessellation:12},scene); shaft.position.set(x,h/2+2,z); shaft.material=stone; shaft.parent=castle;
    const cone=BABYLON.MeshBuilder.CreateCylinder("spire",{height:h*.75,diameterTop:0,diameterBottom:r*2,tessellation:12},scene); cone.position.set(x,h+2+h*.36,z); cone.material=material; cone.parent=castle;
    const fin=BABYLON.MeshBuilder.CreateSphere("finial",{diameter:.45,segments:8},scene);fin.position.set(x,h*1.75+2,z);fin.material=gold;fin.parent=castle;
  }
  box("castle-main",18,17,12,0,8.5,0,stone);
  box("castle-central",10,24,10,0,12,0,stone);
  box("castle-left-wing",8,12,9,-10,6,-1,stone); box("castle-right-wing",8,12,9,10,6,-1,stone);
  box("gate-shadow",5,8,.4,0,4,6.1,dark);
  const arch=BABYLON.MeshBuilder.CreateCylinder("gate-arch",{height:7,diameter:5,tessellation:24},scene); arch.rotation.z=Math.PI/2;arch.scaling.y=.5;arch.position.set(0,4,6.15);arch.material=gold;arch.parent=castle;
  tower(0,0,5,15,roofLight); tower(-8,-1,3.4,10); tower(8,-1,3.4,10); tower(-12,1,2.5,8,roofLight); tower(12,1,2.5,8,roofLight); tower(-5,-5,2.3,13); tower(5,-5,2.3,13);
  for(let x=-7;x<=7;x+=3.5){const win=BABYLON.MeshBuilder.CreateBox("castle-window",{width:.9,height:2.2,depth:.2},scene);win.position.set(x,9,6.12);win.material=roof;win.parent=castle;}
  // Trees and ornamental lamps
  const trunk=mat(scene,"tree-trunk","#604535"), leaves=mat(scene,"tree-leaves","#3d704d"), lampMat=mat(scene,"lamp-metal","#283342");
  for(let i=0;i<24;i++){
    const side=i%2===0?-1:1, z=-45+Math.floor(i/2)*7.5;
    const t=BABYLON.MeshBuilder.CreateCylinder("tree-trunk",{height:3,diameter:.55},scene);t.position.set(side*(19+Math.sin(i)*2),1.5,z);t.material=trunk;
    const crown=BABYLON.MeshBuilder.CreateSphere("tree-crown",{diameter:4.3,segments:8},scene);crown.position.set(t.position.x,4,z);crown.material=leaves;
  }
  for(let z=-8;z<65;z+=12){for(const x of [-12,12]){const pole=BABYLON.MeshBuilder.CreateCylinder("lamp-post",{height:4,diameter:.22},scene);pole.position.set(x,2,z);pole.material=lampMat;const bulb=BABYLON.MeshBuilder.CreateSphere("lamp",{diameter:.8},scene);bulb.position.set(x,4.2,z);bulb.material=gold;}}
  // Player avatar
  const player = new BABYLON.TransformNode("player",scene); player.position.set(0,0,17);
  const body=BABYLON.MeshBuilder.CreateCapsule("avatar-body",{height:2.1,radius:.48},scene);body.position.y=1.15;body.material=coat;body.parent=player;
  const head=BABYLON.MeshBuilder.CreateSphere("avatar-head",{diameter:1,segments:12},scene);head.position.y=2.55;head.material=skin;head.parent=player;
  const hair=BABYLON.MeshBuilder.CreateSphere("avatar-hair",{diameter:1.04,segments:10},scene);hair.position.set(0,2.82,-.06);hair.scaling.y=.48;hair.material=dark;hair.parent=player;
  const legMat=mat(scene,"trousers","#303b4a");
  for(const x of [-.22,.22]){const leg=BABYLON.MeshBuilder.CreateCylinder("avatar-leg",{height:.85,diameter:.28},scene);leg.position.set(x,.45,0);leg.material=legMat;leg.parent=player;}
  const camera=new BABYLON.FollowCamera("follow-camera",new BABYLON.Vector3(0,7,27),scene);camera.lockedTarget=player;camera.radius=13;camera.heightOffset=5;camera.rotationOffset=180;camera.cameraAcceleration=.06;camera.maxCameraSpeed=12;camera.attachControl(canvas,true);camera.lowerRadiusLimit=7;camera.upperRadiusLimit=20;camera.lowerHeightOffsetLimit=2;camera.upperHeightOffsetLimit=10;scene.activeCamera=camera;
  const castleMarker=BABYLON.MeshBuilder.CreateTorus("castle-discovery-ring",{diameter:5,thickness:.12,tessellation:32},scene);castleMarker.position.set(0,.16,-11);castleMarker.rotation.x=Math.PI/2;castleMarker.material=gold;
  const shopMarker=BABYLON.MeshBuilder.CreateTorus("emporium-discovery-ring",{diameter:4,thickness:.12,tessellation:32},scene);shopMarker.position.set(-17,.16,11);shopMarker.rotation.x=Math.PI/2;shopMarker.material=gold;
  return {scene,player,camera,castleMarker,shopMarker};
}
const world=makeScene();
function showToast(message){ui.toast.textContent=message;ui.toast.classList.remove("hidden");clearTimeout(state.toastTimer);state.toastTimer=setTimeout(()=>ui.toast.classList.add("hidden"),2300);}
function updateQuest(){
  const count=state.discoveries.size;ui.progress.style.width=(count/2*100)+"%";ui.status.textContent=count+" / 2 discoveries";
  if(count===0){ui.title.textContent="A Kingdom to Discover";ui.copy.textContent="Explore the plaza and discover Sleeping Beauty Castle.";}
  else if(count===1){ui.title.textContent="The Adventure Continues";ui.copy.textContent="Wonderful! Find the Emporium on Main Street.";}
  else{ui.title.textContent="Welcome to the Kingdom!";ui.copy.textContent="You've discovered the castle and the Emporium. Your next adventure awaits.";}
}
function discover(id,label){if(state.discoveries.has(id))return;state.discoveries.add(id);updateQuest();showToast("Discovery unlocked: "+label+" · +50 coins");state.coins+=50;ui.coins.textContent=state.coins;}
function openPanel(type){
  ui.panel.classList.remove("hidden");
  if(type==="shop"){
    ui.panelTitle.textContent="The Emporium";
    ui.panelContent.innerHTML='<p class="empty-note">A little keepsake from your first visit. Spend your Park Coins on a commemorative pin.</p><div class="shop-item"><div class="item-icon">🏰</div><div class="item-info"><strong>Castle Discovery Pin</strong><small>A golden keepsake for your pin album · 100 coins</small></div><button class="gold-button" id="buy-pin">100 ✧</button></div><p class="empty-note">Your balance: <strong>'+state.coins+' Park Coins</strong></p>';
    const button=document.getElementById("buy-pin");button.disabled=state.purchased||state.coins<100;button.textContent=state.purchased?"OWNED":state.coins<100?"NOT ENOUGH":"100 ✧";
    button.addEventListener("click",()=>{if(state.purchased||state.coins<100)return;state.coins-=100;state.purchased=true;state.pins.push("Castle Discovery Pin");ui.coins.textContent=state.coins;showToast("Castle Discovery Pin added to your album!");openPanel("pins");});
  }else if(type==="pins"){
    ui.panelTitle.textContent="Your Pin Album";
    ui.panelContent.innerHTML=state.pins.length?state.pins.map(p=>'<div class="pin-item"><div class="item-icon">📌</div><div class="item-info"><strong>'+p+'</strong><small>Collected · Virtual Kingdom</small></div></div>').join(""):'<p class="empty-note">Your album is waiting for its first pin. Visit the Emporium and collect the Castle Discovery Pin.</p>';
  }else{
    ui.panelTitle.textContent="Park Map";
    ui.panelContent.innerHTML='<div class="map-item"><div class="item-icon">🏰</div><div class="item-info"><strong>Sleeping Beauty Castle</strong><small>At the end of the central plaza</small></div></div><div class="map-item"><div class="item-icon">🏬</div><div class="item-info"><strong>Main Street Emporium</strong><small>On the left side of Main Street</small></div></div><p class="empty-note">This is the first district of the kingdom. More lands will open in future updates.</p>';
  }
}
document.querySelectorAll("[data-panel]").forEach(b=>b.addEventListener("click",()=>openPanel(b.dataset.panel)));
document.getElementById("close-panel").addEventListener("click",()=>ui.panel.classList.add("hidden"));
ui.panel.addEventListener("click",e=>{if(e.target===ui.panel)ui.panel.classList.add("hidden");});
window.addEventListener("keydown",e=>{keys.add(e.key.toLowerCase());if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(e.key.toLowerCase()))e.preventDefault();});
window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
window.addEventListener("blur",()=>keys.clear());
const stick=document.getElementById("stick"), knob=document.getElementById("stick-knob");let stickPointer=null;
stick.addEventListener("pointerdown",e=>{stickPointer=e.pointerId;stick.setPointerCapture(e.pointerId);moveStick(e);});
stick.addEventListener("pointermove",e=>{if(e.pointerId===stickPointer)moveStick(e);});
function moveStick(e){const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=35,len=Math.hypot(dx,dy);if(len>max){dx=dx/len*max;dy=dy/len*max;}state.moveX=dx/max;state.moveZ=-dy/max;knob.style.transform='translate('+dx+'px,'+dy+'px)';}
function resetStick(){stickPointer=null;state.moveX=0;state.moveZ=0;knob.style.transform='translate(0,0)';}
stick.addEventListener("pointerup",resetStick);stick.addEventListener("pointercancel",resetStick);
document.getElementById("run-button").addEventListener("pointerdown",()=>state.running=true);["pointerup","pointercancel","pointerleave"].forEach(ev=>document.getElementById("run-button").addEventListener(ev,()=>state.running=false));
engine.runRenderLoop(()=>{
  const dt=Math.min(engine.getDeltaTime()/1000,.05), forward=(keys.has("w")||keys.has("arrowup")?1:0)-(keys.has("s")||keys.has("arrowdown")?1:0)+state.moveZ, side=(keys.has("d")||keys.has("arrowright")?1:0)-(keys.has("a")||keys.has("arrowleft")?1:0)+state.moveX;
  const len=Math.hypot(forward,side);if(len>.05){const speed=(state.running||keys.has("shift")?10:6)*dt;const f=forward/len,s=side/len;world.player.position.x+=s*speed;world.player.position.z-=f*speed;world.player.position.x=BABYLON.Scalar.Clamp(world.player.position.x,-28,28);world.player.position.z=BABYLON.Scalar.Clamp(world.player.position.z,-53,65);world.player.rotation.y=Math.atan2(s,-f);world.player.getChildMeshes().forEach((m,i)=>{if(m.name==="avatar-leg")m.rotation.x=Math.sin(performance.now()*.012+i)*.35;});}
  const p=world.player.position;
  if(Math.hypot(p.x,p.z+(-18))<12){discover("castle","Sleeping Beauty Castle");}
  if(Math.hypot(p.x+17,p.z-11)<10){discover("emporium","Main Street Emporium");}
  world.castleMarker.rotation.z+=dt*.5;world.shopMarker.rotation.z-=dt*.5;
  const nearCastle=Math.hypot(p.x,p.z+18)<16,nearShop=Math.hypot(p.x+17,p.z-11)<13;
  document.getElementById("hint").textContent=nearCastle?"✦ Sleeping Beauty Castle":nearShop?"✦ Main Street Emporium":"WASD / arrows to explore · Walk up to places to discover them";
  world.scene.render();
});
window.addEventListener("resize",()=>engine.resize());
setTimeout(()=>document.getElementById("loading").classList.add("done"),850);
