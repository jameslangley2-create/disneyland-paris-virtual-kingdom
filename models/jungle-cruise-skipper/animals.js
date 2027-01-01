// Production wildlife for the approved photo safari. Species already sculpted
// for the live Jungle Cruise are reused. Monkey, rhino and snake are built
// here to the same standard because the live set does not include them.
import {createWildlifeA} from "../jungle-cruise/wildlife-v2-a.js";
import {createWildlifeB,wildlifeBSpecies} from "../jungle-cruise/wildlife-v2-b.js";
import {createJungleArtKit} from "../jungle-cruise/scenery-v2-helpers.js";

const LIVE_A=new Set(["elephant","hippo","crocodile"]);

function extraAnimal(scene,species,quality){
 const K=createJungleArtKit(scene,{quality,name:"safari-extra-"+species+"-"+Math.random().toString(36).slice(2,7)});
 const root=K.node("safari-"+species);
 const body=K.node("pose",root);
 if(species==="monkey"){
  const fur=K.material("monkey-fur","#6a4328"),face=K.material("monkey-face","#d7b089");
  K.ellipsoid("body",0,.42,0,.34,.4,.3,fur,body,12);
  K.ellipsoid("head",0,.78,.06,.26,.26,.24,fur,body,12);
  K.ellipsoid("face",0,.76,.18,.16,.15,.08,face,body,10);
  K.ellipsoid("ear-l",-.18,.82,.02,.09,.11,.05,fur,body,8);
  K.ellipsoid("ear-r",.18,.82,.02,.09,.11,.05,fur,body,8);
  K.tube("tail",[[.12,.48,-.16],[.28,.62,-.34],[.18,.86,-.42]],.035,fur,body,{sides:7});
  K.ellipsoid("arm-l",-.2,.46,.08,.09,.28,.09,fur,body,8);
  K.ellipsoid("arm-r",.2,.46,.08,.09,.28,.09,fur,body,8);
 }else if(species==="rhino"){
  const hide=K.material("rhino-hide","#8d8982"),horn=K.material("rhino-horn","#e4dccb");
  K.ellipsoid("body",0,.95,0,1.15,.88,1.65,hide,body,14);
  K.ellipsoid("head",0,1.05,1.05,.62,.55,.62,hide,body,12);
  K.cylinder("horn",0,1.38,1.42,.62,.16,.03,horn,body,8);
  K.cylinder("horn-small",0,1.16,1.58,.28,.1,.02,horn,body,8);
  for(const [x,z] of [[-.36,-.45],[.36,-.45],[-.36,.42],[.36,.42]])K.cylinder("leg",x,.36,z,.7,.2,.18,hide,body,8);
 }else{
  const scale=K.material("snake-scale","#3d6a34"),band=K.material("snake-band","#d2bc58");
  K.ellipsoid("coil",0,.18,0,.72,.2,.72,scale,body,14);
  K.ellipsoid("coil-2",.08,.32,.06,.48,.16,.48,band,body,12);
  K.ellipsoid("head",0,.52,.28,.2,.16,.26,scale,body,10);
 }
 let disposed=false;
 return {
  root,
  update(t,state={}){
   if(disposed)return;
   const emerge=state.emerge==null?1:Math.max(0,Math.min(1,state.emerge));
   root.setEnabled(emerge>.02);
   body.scaling.setAll(.35+.65*emerge);
   body.position.y=(1-emerge)*.25+Math.sin((t||0)*.003)*.02*emerge;
   if(species==="snake")body.rotation.y=Math.sin((t||0)*.0015)*.2;
  },
  dispose(){if(disposed)return;disposed=true;root.dispose(false,false);K.dispose();}
 };
}

export function buildAnimal(scene,species,{quality=1,id="animal"}={}){
 const live=LIVE_A.has(species)?createWildlifeA(scene,species,{quality,id}):wildlifeBSpecies.includes(species)?createWildlifeB(scene,species,{quality,id}):extraAnimal(scene,species,quality);
 return {
  root:live.root,
  live,
  setLife(phase,time){
   const appear=Math.min(1,phase/.14);
   const vanish=phase>.9?(1-phase)/.1:1;
   const emerge=Math.max(0,Math.min(appear,vanish));
   live.update(time*1000,{emerge,ageMs:time*1000,visible:emerge>.02,water:species==="hippo"||species==="crocodile"});
   live.root.setEnabled(emerge>.02);
  },
  dispose(){live.dispose();}
 };
}

export function smokePuff(scene,position){
 const B=globalThis.BABYLON;
 const mat=new B.StandardMaterial("smoke-"+Math.random(),scene);
 mat.diffuseColor=new B.Color3(.9,.9,.86);mat.emissiveColor=new B.Color3(.42,.42,.38);mat.alpha=.62;mat.disableLighting=true;
 const bits=[];
 for(let i=0;i<9;i++){
  const puff=B.MeshBuilder.CreateSphere("puff",{diameter:.46,segments:8},scene);
  puff.material=mat;puff.isPickable=false;
  puff.position.copyFrom(position);
  puff.position.x+=(Math.random()-.5)*.7;puff.position.z+=(Math.random()-.5)*.7;puff.position.y+=.3;
  bits.push(puff);
 }
 let age=0;
 return {
  update(dt){
   age+=dt;
   bits.forEach((puff,i)=>{puff.scaling.setAll(1+age*2.6+i*.08);puff.position.y+=dt*(.45+i*.04);});
   mat.alpha=Math.max(0,.62-age*.75);
   return age<.9;
  },
  dispose(){bits.forEach(p=>p.dispose());mat.dispose();}
 };
}
