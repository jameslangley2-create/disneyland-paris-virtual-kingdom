// Stylised Magical Shuttle coach. Original geometry and canvas livery,
// matching the red-to-yellow Setra silhouette, shooting-star graphics,
// script lettering, castle mark, tinted glass and red wheels.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));

function paint(scene,name,hex,shine=.12,power=48){
  const m=new BABYLON.StandardMaterial(name,scene);
  m.diffuseColor=BABYLON.Color3.FromHexString(hex);
  m.specularColor=new BABYLON.Color3(shine,shine,shine);
  m.specularPower=power;
  return m;
}

function liveryTexture(scene,side=1){
  const w=1024,h=256;
  const tex=new BABYLON.DynamicTexture("magical-shuttle-livery-"+side,{width:w,height:h},scene,true);
  const c=tex.getContext();
  const gradient=c.createLinearGradient(0,0,w,0);
  gradient.addColorStop(0,"#d3122a");
  gradient.addColorStop(.42,"#e12628");
  gradient.addColorStop(.68,"#f0a01a");
  gradient.addColorStop(1,"#f5c518");
  c.fillStyle=gradient;c.fillRect(0,0,w,h);
  c.fillStyle="rgba(255,255,255,.16)";
  c.fillRect(0,0,w,18);
  // Gold shooting stars.
  function star(x,y,s,rot){
    c.save();c.translate(x,y);c.rotate(rot);c.fillStyle="#ffe27a";
    c.beginPath();
    for(let i=0;i<5;i++){
      const a=-Math.PI/2+i*Math.PI*2/5,b=a+Math.PI/5;
      c.lineTo(Math.cos(a)*s,Math.sin(a)*s);
      c.lineTo(Math.cos(b)*s*.42,Math.sin(b)*s*.42);
    }
    c.closePath();c.fill();
    c.strokeStyle="#fff3b0";c.lineWidth=2;c.beginPath();
    c.moveTo(-s*2.4,s*.15);c.quadraticCurveTo(-s*.4,-s*.2,s*.2,0);c.stroke();
    c.restore();
  }
  star(690,86,28,-.45);star(790,132,20,-.2);star(868,74,16,.12);star(620,156,14,.28);star(930,150,12,-.1);
  // Castle silhouette near the rear.
  c.fillStyle="#c41228";
  c.beginPath();
  c.moveTo(900,210);c.lineTo(900,150);c.lineTo(918,150);c.lineTo(918,128);c.lineTo(930,108);
  c.lineTo(942,128);c.lineTo(942,150);c.lineTo(958,150);c.lineTo(958,118);c.lineTo(974,86);
  c.lineTo(990,118);c.lineTo(990,150);c.lineTo(1008,150);c.lineTo(1008,210);c.closePath();
  c.fillStyle="rgba(120,10,24,.55)";c.fill();
  c.fillStyle="#fff8e8";
  c.font="italic 72px Georgia, 'Times New Roman', serif";
  c.textAlign="center";c.textBaseline="middle";
  c.fillText("Magical Shuttle",430,128);
  c.font="bold 22px Georgia, serif";
  c.fillStyle="#ffe9a8";
  c.fillText("DISNEYLAND PARIS",430,176);
  tex.update();
  tex.wrapU=BABYLON.Texture.CLAMP_ADDRESSMODE;
  // Plane winding flips with the coach side; keep the script readable.
  if(side>0){tex.uScale=-1;tex.uOffset=1;}
  return tex;
}

export const SHUTTLE_LENGTH=11.4;
export const SHUTTLE_WIDTH=2.58;
export const SHUTTLE_HEIGHT=3.42;

export function buildMagicalShuttle(scene,{compact=false}={}){
  const B=BABYLON,M=B.MeshBuilder;
  const root=new B.TransformNode("magical-shuttle",scene);
  const bodyRoot=new B.TransformNode("magical-shuttle-body",scene);bodyRoot.parent=root;
  const red=paint(scene,"shuttle-red","#d3122a",.42,86);
  const yellow=paint(scene,"shuttle-yellow","#f0b429",.38,80);
  const cream=paint(scene,"shuttle-cream","#f4efe4",.18,40);
  const black=paint(scene,"shuttle-black","#1a1c20",.08,24);
  const glass=paint(scene,"shuttle-glass","#1b2833",.72,110);
  glass.alpha=.78;glass.transparencyMode=B.Material.MATERIAL_ALPHABLEND;
  const rubber=paint(scene,"shuttle-rubber","#1a1a1c",.04,16);
  const wheelRed=paint(scene,"shuttle-wheel","#c4162a",.28,64);
  const chrome=paint(scene,"shuttle-chrome","#d9dee6",.7,96);
  const lamp=paint(scene,"shuttle-lamp","#fff4c8",.2,40);
  lamp.emissiveColor=new B.Color3(.85,.72,.32);
  const interior=paint(scene,"shuttle-interior","#3a2a28",.05,16);
  const stepMat=paint(scene,"shuttle-step","#4a4038",.08,20);

  const body=M.CreateBox("shuttle-hull",{width:SHUTTLE_WIDTH,height:2.22,depth:SHUTTLE_LENGTH-1.15},scene);
  body.position.set(0,1.74,-.15);body.material=red;body.parent=bodyRoot;
  const nose=M.CreateSphere("shuttle-nose",{diameterX:SHUTTLE_WIDTH+.02,diameterY:2.2,diameterZ:2.15,segments:compact?10:16},scene);
  nose.position.set(0,1.72,SHUTTLE_LENGTH/2-.95);nose.scaling.z=.78;nose.material=red;nose.parent=bodyRoot;
  const tail=M.CreateBox("shuttle-tail",{width:SHUTTLE_WIDTH-.02,height:2.18,depth:3.15},scene);
  tail.position.set(0,1.72,-SHUTTLE_LENGTH/2+1.55);tail.material=yellow;tail.parent=bodyRoot;
  const fade=M.CreateBox("shuttle-fade",{width:SHUTTLE_WIDTH+.01,height:2.16,depth:1.35},scene);
  fade.position.set(0,1.72,-1.55);fade.material=paint(scene,"shuttle-orange","#e56a16",.34,72);fade.parent=bodyRoot;
  const roof=M.CreateBox("shuttle-roof",{width:SHUTTLE_WIDTH-.12,height:.2,depth:SHUTTLE_LENGTH-1.05},scene);
  roof.position.set(0,2.92,-.05);roof.material=cream;roof.parent=bodyRoot;
  const roofBand=M.CreateBox("shuttle-roof-band",{width:SHUTTLE_WIDTH+.04,height:.18,depth:SHUTTLE_LENGTH-.55},scene);
  roofBand.position.set(0,2.72,-.02);roofBand.material=cream;roofBand.parent=bodyRoot;
  const skirt=M.CreateBox("shuttle-skirt",{width:SHUTTLE_WIDTH+.04,height:.42,depth:SHUTTLE_LENGTH-1.05},scene);
  skirt.position.set(0,.76,-.05);skirt.material=black;skirt.parent=bodyRoot;

  const windshield=M.CreateBox("shuttle-windshield",{width:2.18,height:1.18,depth:.08},scene);
  windshield.position.set(0,2.18,SHUTTLE_LENGTH/2-.18);windshield.rotation.x=-.18;windshield.material=glass;windshield.parent=bodyRoot;
  const dest=M.CreateBox("shuttle-destination",{width:1.55,height:.28,depth:.06},scene);
  dest.position.set(0,2.86,SHUTTLE_LENGTH/2-.42);dest.material=black;dest.parent=bodyRoot;

  const windows=[];
  for(const side of [-1,1]){
    const pane=M.CreateBox("shuttle-window-band",{width:.07,height:1.02,depth:8.15},scene);
    pane.position.set(side*(SHUTTLE_WIDTH/2+.015),2.22,-.35);pane.material=glass;pane.parent=bodyRoot;
    windows.push(pane);
    const livery=M.CreatePlane("shuttle-livery",{width:9.4,height:1.62},scene);
    livery.position.set(side*(SHUTTLE_WIDTH/2+.04),1.38,-.45);
    livery.rotation.y=side>0?Math.PI/2:-Math.PI/2;
    const mat=new B.StandardMaterial("shuttle-livery-mat-"+side,scene);
    mat.diffuseTexture=liveryTexture(scene,side);
    mat.emissiveTexture=mat.diffuseTexture;
    mat.emissiveColor=new B.Color3(.55,.55,.55);
    mat.disableLighting=true;
    mat.backFaceCulling=false;
    livery.material=mat;livery.parent=bodyRoot;livery.isPickable=false;
  }

  const wheels=[];
  const wheelSpots=[[-1.12,3.55],[1.12,3.55],[-1.12,-3.35],[1.12,-3.35],[-1.12,-2.15],[1.12,-2.15]];
  for(const [x,z] of wheelSpots){
    const tyre=M.CreateCylinder("shuttle-tyre",{diameter:1.04,height:.34,tessellation:compact?10:16},scene);
    tyre.rotation.z=Math.PI/2;tyre.position.set(x,.52,z);tyre.material=rubber;tyre.parent=root;
    const hub=M.CreateCylinder("shuttle-hub",{diameter:.62,height:.36,tessellation:compact?8:14},scene);
    hub.rotation.z=Math.PI/2;hub.position.set(x,.52,z);hub.material=wheelRed;hub.parent=root;
    wheels.push(tyre,hub);
  }

  for(const x of [-.78,.78]){
    const head=M.CreateSphere("shuttle-headlamp",{diameter:.28,segments:8},scene);
    head.position.set(x,1.18,SHUTTLE_LENGTH/2-.12);head.material=lamp;head.parent=bodyRoot;
    const rear=M.CreateBox("shuttle-rear-lamp",{width:.34,height:.18,depth:.08},scene);
    rear.position.set(x*1.05,1.22,-SHUTTLE_LENGTH/2+.08);rear.material=paint(scene,"shuttle-rear-"+x,"#a31220",.2,40);
    rear.material.emissiveColor=new B.Color3(.45,.04,.05);rear.parent=bodyRoot;
  }
  const bumper=M.CreateBox("shuttle-bumper",{width:2.35,height:.22,depth:.18},scene);
  bumper.position.set(0,.72,SHUTTLE_LENGTH/2-.08);bumper.material=chrome;bumper.parent=bodyRoot;
  const mirrorL=M.CreateBox("shuttle-mirror",{width:.12,height:.38,depth:.22},scene);
  mirrorL.position.set(-1.42,2.15,4.55);mirrorL.material=red;mirrorL.parent=bodyRoot;
  const mirrorR=mirrorL.clone("shuttle-mirror-r");mirrorR.position.x=1.42;

  // Door on the plaza side (+X local). Two leaves slide apart.
  const doorPivot=new B.TransformNode("shuttle-door",scene);doorPivot.parent=bodyRoot;
  doorPivot.position.set(SHUTTLE_WIDTH/2+.02,1.42,3.55);
  const doorL=M.CreateBox("shuttle-door-leaf",{width:.08,height:1.85,depth:.62},scene);
  doorL.position.set(0,0,.32);doorL.material=glass;doorL.parent=doorPivot;
  const doorR=M.CreateBox("shuttle-door-leaf",{width:.08,height:1.85,depth:.62},scene);
  doorR.position.set(0,0,-.32);doorR.material=glass;doorR.parent=doorPivot;
  const doorFrame=M.CreateBox("shuttle-door-frame",{width:.1,height:1.95,depth:1.38},scene);
  doorFrame.position.set(-.02,0,0);doorFrame.material=black;doorFrame.parent=doorPivot;
  const cabin=M.CreateBox("shuttle-cabin",{width:2.2,height:1.7,depth:1.5},scene);
  cabin.position.set(.1,1.55,3.55);cabin.material=interior;cabin.parent=bodyRoot;
  const steps=[];
  for(let i=0;i<3;i++){
    const step=M.CreateBox("shuttle-step",{width:.55,height:.1,depth:.7},scene);
    step.position.set(SHUTTLE_WIDTH/2+.18-i*.02,.28+i*.22,3.55);
    step.material=stepMat;step.parent=bodyRoot;steps.push(step);
  }

  root.metadata={doorOpen:0,wheelSpin:0};
  function setDoor(amount){
    const t=clamp(amount,0,1);
    root.metadata.doorOpen=t;
    doorL.position.z=.32+.58*t;
    doorR.position.z=-.32-.58*t;
  }
  function setWheelSpin(distance){
    root.metadata.wheelSpin=distance;
    const angle=distance/.52;
    for(const wheel of wheels)wheel.rotation.x=angle;
  }
  function dispose(){
    root.dispose(false,true);
  }
  setDoor(0);
  return {root,bodyRoot,setDoor,setWheelSpin,dispose,length:SHUTTLE_LENGTH,width:SHUTTLE_WIDTH,height:SHUTTLE_HEIGHT};
}

export function shuttleDoorWorld(bus){
  const root=bus.root;
  const yaw=root.rotation.y;
  const localX=SHUTTLE_WIDTH/2+.85,localZ=3.55;
  return {
    x:root.position.x+Math.cos(yaw)*localX+Math.sin(yaw)*localZ,
    z:root.position.z-Math.sin(yaw)*localX+Math.cos(yaw)*localZ
  };
}
