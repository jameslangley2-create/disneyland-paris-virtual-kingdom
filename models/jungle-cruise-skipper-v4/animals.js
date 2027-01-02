// Production wildlife for the approved photo safari. Species already sculpted
// for the live Jungle Cruise are reused. Monkey, rhino and snake are built
// here to the same standard because the live set does not include them.
import {createWildlifeA} from "../jungle-cruise/wildlife-v2-a.js";
import {createWildlifeB,wildlifeBSpecies} from "../jungle-cruise/wildlife-v2-b.js";
import {createJungleArtKit} from "../jungle-cruise/scenery-v2-helpers.js";

import {createSafariHippo} from "./hippo-hero.js?v=build0074";

const LIVE_A=new Set(["elephant","hippo","crocodile"]);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Smooth, phase-locked performance beats rather than random frame-time poses.
const beat=(p,c,w)=>smooth(1-Math.abs(p-c)/w);
const smooth=(v)=>{v=clamp(v,0,1);return v*v*(3-2*v);};
// All motion is cosmetic: the authoritative spawn anchor, scoring phase,
// actor life, collision dimensions and species' hit radius remain unchanged.
// The late scoring window remains fully exposed; a player sees the actual
// animal arrive, display its pose and retreat rather than scale out of smoke.
const ENTRANCE={hippo:.20,crocodile:.18,elephant:.17,rhino:.17,lion:.15,hyena:.18,flamingo:.20,toucan:.22,monkey:.24,snake:.21};
const RETREAT={hippo:.90,crocodile:.91,elephant:.90,rhino:.90,lion:.89,hyena:.90,flamingo:.91,toucan:.89,monkey:.91,snake:.90};
export function animalPoseEnvelope(species,phase){
 const p=clamp(Number.isFinite(phase)?phase:0,0,1),enter=smooth(p/(ENTRANCE[species]||.18)),retreat=smooth((p-(RETREAT[species]||.90))/(1-(RETREAT[species]||.90)));
 return {phase:p,enter,retreat,emerge:Math.min(enter,1-retreat),moving:p<ENTRANCE[species]||p>RETREAT[species],active:p>0&&p<1};
}

const cat=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
function loftX(K,name,knots,material,parent,{steps=22,sides=16}={}){
 const pos=[],idx=[],uv=[],colors=[];
 const at=t=>{
  const v=Math.max(0,Math.min(knots.length-1,t*(knots.length-1))),i=Math.min(knots.length-2,Math.floor(v)),f=v-i;
  const a=knots[Math.max(0,i-1)],b=knots[i],c=knots[i+1],d=knots[Math.min(knots.length-1,i+2)];
  return b.map((n,k)=>cat(a[k],n,c[k],d[k],f));
 };
 for(let j=0;j<=steps;j++){
  const t=j/steps,[x,y,ry,rz]=at(t);
  for(let i=0;i<=sides;i++){
   const a=i/sides*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
   pos.push(x,y+c*Math.max(.004,ry),s*Math.max(.004,rz));
   uv.push(t,i/sides);
   const tone=.88+.12*c+.03*Math.sin(t*11+a*3);colors.push(tone,tone,tone,1);
   if(j&&i){const k=j*(sides+1)+i;idx.push(k-sides-2,k-1,k-sides-1,k-sides-1,k-1,k);}
  }
 }
 return K.custom(name,pos,idx,material,parent,uv,colors);
}

function extraAnimal(scene,species,quality){
 const B=globalThis.BABYLON;
 const compact=Number(quality)<.85;
 const K=createJungleArtKit(scene,{quality,name:"safari-extra-"+species+"-"+Math.random().toString(36).slice(2,7)});
 const root=K.node("safari-"+species);
 const body=K.node("pose",root);
 const joints={};
 if(species==="monkey"){
  const fur=K.material("monkey-fur","#6a4328"),face=K.material("monkey-face","#e0bc92"),dark=K.material("monkey-dark","#241810"),belly=K.material("monkey-belly","#d2ae84"),white=K.material("monkey-eye-white","#fff6ea",.28),iris=K.material("monkey-iris","#6a4324",.34);
  const furTex=K.ownTexture(new B.Texture(new URL("../jungle-cruise/materials/v2-b/fur.webp",import.meta.url).href,scene,false,true));
  fur.diffuseTexture=furTex;belly.diffuseTexture=furTex;face.diffuseTexture=furTex;
  loftX(K,"monkey torso",[[-.30,.34,.05,.06],[-.18,.38,.16,.15],[-.02,.42,.22,.19],[.14,.46,.20,.17],[.26,.50,.13,.12],[.34,.54,.07,.07]],fur,body,{steps:compact?18:28,sides:compact?14:20});
  loftX(K,"monkey belly",[[-.14,.32,.03,.05],[.00,.31,.11,.11],[.14,.35,.09,.09],[.24,.40,.04,.05]],belly,body,{steps:12,sides:12});
  joints.head=K.markDynamic(K.node("monkey-head",body));joints.head.position.set(.30,.64,0);
  loftX(K,"monkey skull",[[-.10,.02,.09,.10],[.04,.05,.16,.15],[.16,.03,.14,.13],[.26,-.01,.08,.08]],fur,joints.head,{steps:compact?14:20,sides:compact?12:16});
  K.ellipsoid("monkey face",.14,.00,0,.22,.20,.18,face,joints.head,14);
  K.ellipsoid("monkey muzzle",.26,-.04,0,.15,.12,.12,face,joints.head,12);
  K.ellipsoid("monkey brow",.10,.08,0,.15,.055,.15,fur,joints.head,10);
  for(const side of [-1,1]){
   K.ellipsoid("monkey ear",-.02,.06,side*.18,.11,.15,.045,fur,joints.head,12);
   K.ellipsoid("monkey inner ear",.02,.06,side*.195,.065,.09,.022,face,joints.head,10);
   K.ellipsoid("monkey eye socket",.15,.045,side*.07,.075,.075,.035,fur,joints.head,10);
   K.ellipsoid("monkey eye white",.185,.046,side*.078,.062,.066,.032,white,joints.head,10);
   K.ellipsoid("monkey iris",.208,.044,side*.088,.036,.040,.018,iris,joints.head,8);
   K.ellipsoid("monkey pupil",.220,.044,side*.096,.018,.022,.01,dark,joints.head,7);
   K.ellipsoid("monkey catchlight",.226,.054,side*.102,.008,.008,.006,white,joints.head,6);
  }
  K.ellipsoid("monkey nose",.30,-.015,0,.038,.030,.042,dark,joints.head,8);
  K.tube("monkey mouth",[[.26,-.075,-.045],[.30,-.085,0],[.26,-.075,.045]],.008,dark,joints.head,{sides:6});
  joints.armL=K.markDynamic(K.node("monkey-arm-l",body));joints.armL.position.set(.08,.46,-.16);
  joints.armR=K.markDynamic(K.node("monkey-arm-r",body));joints.armR.position.set(.08,.46,.16);
  for(const arm of [joints.armL,joints.armR]){
   const side=arm===joints.armL?-1:1;
   K.tube("monkey upper arm",[[0,0,0],[.03,-.16,side*.04],[.05,-.30,side*.02]],.048,fur,arm,{radii:[.058,.05,.04],sides:10});
   K.ellipsoid("monkey hand",.07,-.34,side*.02,.085,.055,.065,face,arm,10);
   for(let finger=0;finger<3;finger++)K.ellipsoid("monkey finger",.11,-.36,side*.02+(finger-1)*.026,.046,.022,.018,face,arm,6);
  }
  joints.legs=[];
  for(const side of [-1,1]){
   const leg=K.markDynamic(K.node("monkey-leg",body));leg.position.set(-.08,.32,side*.09);joints.legs.push(leg);
   K.tube("monkey thigh",[[0,0,0],[-.02,-.14,side*.02],[.03,-.26,side*.02]],.052,fur,leg,{radii:[.064,.052,.044],sides:10});
   K.ellipsoid("monkey foot",.07,-.28,side*.02,.13,.042,.075,face,leg,10);
  }
  joints.tail=K.markDynamic(K.node("monkey-tail",body));joints.tail.position.set(-.28,.42,0);
  K.tube("monkey tail curl",[[0,0,0],[-.16,.05,.03],[-.28,.20,.04],[-.20,.36,.02],[-.04,.42,-.02],[.08,.34,0]],.028,fur,joints.tail,{radii:[.036,.032,.028,.024,.018,.012],sides:10});
  root.scaling.setAll(1.62);
 }else if(species==="rhino"){
  const hide=K.material("rhino-hide","#9a958c"),fold=K.material("rhino-fold","#7a756c"),horn=K.material("rhino-horn","#e8e0d0"),dark=K.material("rhino-eye","#241c18"),nail=K.material("rhino-nail","#d9d0c0"),white=K.material("rhino-eye-white","#f4efe4",.2);
  const hideTex=K.ownTexture(new B.Texture(new URL("../jungle-cruise/materials/v2-hide.webp",import.meta.url).href,scene,false,true));
  hide.diffuseTexture=hideTex;fold.diffuseTexture=hideTex;hide.diffuseColor.set(.78,.76,.72);fold.diffuseColor.set(.62,.6,.56);
  loftX(K,"rhino barrel",[[-1.22,1.00,.05,.05],[-1.04,1.08,.44,.42],[-.64,1.16,.60,.56],[-.10,1.20,.62,.58],[.30,1.22,.56,.50],[.54,1.14,.40,.36],[.68,1.08,.18,.16]],hide,body,{steps:compact?22:34,sides:compact?16:22});
  loftX(K,"rhino shoulder hump",[[-.32,1.26,.08,.10],[-.10,1.48,.30,.28],[.16,1.44,.26,.24],[.34,1.28,.08,.08]],fold,body,{steps:14,sides:14});
  loftX(K,"rhino belly fold",[[-.70,.78,.08,.16],[-.20,.74,.10,.22],[.22,.80,.08,.16]],fold,body,{steps:12,sides:12});
  joints.head=K.markDynamic(K.node("rhino-head",body));joints.head.position.set(.64,1.10,0);
  loftX(K,"rhino skull",[[-.12,.06,.22,.22],[.12,.04,.30,.28],[.38,-.02,.24,.24],[.62,-.10,.16,.18],[.82,-.14,.06,.08]],hide,joints.head,{steps:compact?16:24,sides:compact?14:18});
  K.ellipsoid("rhino snout",.74,-.20,0,.32,.20,.26,fold,joints.head,14);
  const hornMain=K.cylinder("rhino horn",.60,.40,0,.96,.28,.035,horn,joints.head,12);hornMain.rotation.z=-.38;
  const hornSmall=K.cylinder("rhino horn small",.82,.10,0,.46,.15,.028,horn,joints.head,10);hornSmall.rotation.z=-.58;
  for(const side of [-1,1]){
   K.ellipsoid("rhino ear",.02,.38,side*.26,.11,.26,.06,hide,joints.head,12);
   K.ellipsoid("rhino inner ear",.05,.38,side*.28,.06,.16,.03,fold,joints.head,8);
   K.ellipsoid("rhino eye white",.34,.13,side*.23,.09,.07,.04,white,joints.head,10);
   K.ellipsoid("rhino eye",.38,.125,side*.245,.04,.042,.026,dark,joints.head,8);
   K.ellipsoid("rhino nostril",.80,-.20,side*.10,.055,.038,.038,dark,joints.head,7);
  }
  joints.legs=[];
  for(const [x,z,front] of [[.30,-.36,true],[.30,.36,true],[-.64,-.38,false],[-.64,.38,false]]){
   const leg=K.markDynamic(K.node("rhino-leg",body));leg.position.set(x,.94,z);
   K.tube("rhino limb",[[0,0,0],[front?-.03:.04,-.40,0],[.02,-.80,z>0?.02:-.02]],.14,hide,leg,{radii:[.18,.14,.12],sides:12});
   K.ellipsoid("rhino foot",.05,-.86,0,.30,.13,.26,fold,leg,12);
   for(let toe=0;toe<3;toe++)K.ellipsoid("rhino toe",.18,-.88,(toe-1)*.075,.08,.055,.055,nail,leg,7);
   joints.legs.push(leg);
  }
  joints.tail=K.markDynamic(K.node("rhino-tail",body));joints.tail.position.set(-1.16,1.08,0);
  K.tube("rhino tail",[[0,0,0],[-.14,-.18,0],[-.10,-.38,.02]],.038,hide,joints.tail,{radii:[.044,.032,.02],sides:8});
  K.ellipsoid("rhino tail tuft",-.10,-.42,.02,.08,.12,.07,fold,joints.tail,8);
  root.scaling.setAll(1.08);
 }else{
  const scale=K.material("snake-scale","#3d6a34"),band=K.material("snake-band","#d2bc58"),dark=K.material("snake-eye","#1a140e"),belly=K.material("snake-belly","#d8d2a0"),white=K.material("snake-eye-white","#f3edd2",.18);
  const scaleTex=K.ownTexture(new B.Texture(new URL("../jungle-cruise/materials/v2-reptile.webp",import.meta.url).href,scene,false,true));
  scale.diffuseTexture=scaleTex;band.diffuseTexture=scaleTex;belly.diffuseTexture=scaleTex;
  const coil=[];
  for(let i=0;i<=42;i++){const a=i/42*Math.PI*4.1,r=.58-i/42*.22;coil.push([Math.cos(a)*r,.13+i*.004,Math.sin(a)*r]);}
  K.tube("snake coil",coil,.12,scale,body,{radii:coil.map((_,i)=>.145-i/coil.length*.05),sides:compact?10:16});
  K.tube("snake band",coil.filter((_,i)=>i%2===0).map(p=>[p[0],p[1]+.028,p[2]]),.062,band,body,{sides:10});
  K.ellipsoid("snake belly plate",0,.08,0,.46,.055,.46,belly,body,14);
  joints.head=K.markDynamic(K.node("snake-head",body));joints.head.position.set(.18,.36,.22);
  K.tube("snake neck",[[0,0,0],[.08,.16,.08],[.16,.30,.10]],.07,scale,joints.head,{radii:[.078,.066,.054],sides:10});
  loftX(K,"snake skull",[[.06,.28,.035,.045],[.16,.32,.09,.10],[.30,.30,.08,.09],[.44,.27,.035,.045]],scale,joints.head,{steps:16,sides:14});
  for(const side of [-1,1]){
   K.ellipsoid("snake eye white",.28,.34,side*.062,.046,.046,.03,white,joints.head,8);
   K.ellipsoid("snake eye",.308,.34,side*.072,.024,.030,.016,dark,joints.head,7);
   K.ellipsoid("snake nostril",.40,.28,side*.028,.016,.012,.012,dark,joints.head,6);
  }
  joints.tongue=K.markDynamic(K.node("snake-tongue",joints.head));joints.tongue.position.set(.44,.27,0);
  K.tube("snake tongue",[[0,0,0],[.12,-.01,0],[.20,-.02,.03],[.20,-.02,-.03]],.012,K.material("snake-tongue","#c4453a"),joints.tongue,{sides:6});
  root.scaling.setAll(1.85);
 }
 let disposed=false;
 return {
  root,
  update(t,state={}){
   if(disposed)return;
   const emerge=state.emerge==null?1:Math.max(0,Math.min(1,state.emerge));
   const s=(t||0)*.001;
   root.setEnabled(emerge>.02);
   // Do not inflate/deflate an animal. Its articulated pose stays life-size.
   body.scaling.setAll(1);
   body.position.y=0;
   const motion=state.moving===true?1:0,p=state.phase??.5,display=beat(p,.67,.17),arrival=beat(p,.09,.11),leave=beat(p,.95,.07);
   if(species==="monkey"){
    // Leap, balanced landing and a readable asymmetric overhead reach.
    const reach=beat(p,.45,.15),spring=Math.max(arrival,leave),gait=Math.sin(s*7.1);
    body.position.y=.018*Math.sin(s*2.2)-.035*display;
    joints.head.rotation.y=.18*Math.sin(s*1.4)+.22*display;
    joints.head.rotation.z=.12*reach-.14*arrival;
    joints.armR.rotation.z=1.55*reach+1.1*spring+.28*display;
    joints.armL.rotation.z=.30*reach+1.0*spring+.16*display;
    joints.armR.rotation.x=-.32*reach-.34*spring+.12*gait*motion;
    joints.armL.rotation.x=.34*spring-.13*gait*motion;
    joints.legs.forEach((leg,i)=>{leg.rotation.z=-.72*spring+.13*display+(i?1:-1)*.26*gait*motion;});
    joints.tail.rotation.y=Math.sin(s*2)*.28;
    joints.tail.rotation.z=.37*spring-.23*reach;
   }else if(species==="rhino"){
    if(joints.head){joints.head.rotation.z=-.20*beat(p,.38,.16)+.17*display+.03*Math.sin(s*1.3);joints.head.rotation.y=.21*display+.05*Math.sin(s*.8);}
    joints.legs?.forEach((leg,i)=>{leg.rotation.z=Math.sin(s*(motion?6.1:1.6)+i*Math.PI*.65)*(motion?.21:.04)*emerge;});
    if(joints.tail)joints.tail.rotation.y=Math.sin(s*2.6)*.22*emerge;
   }else{
    if(joints.head){const sway=.19*Math.sin(p*Math.PI*5)*beat(p,.55,.36);joints.head.position.y=.34+.10*display; joints.head.rotation.y=sway+.15*display; joints.head.rotation.z=.16*display-.14*arrival;}
    if(joints.tongue){const flick=beat(p,.43,.05)+beat(p,.56,.04)+beat(p,.75,.05); joints.tongue.scaling.x=.03+.97*flick; joints.tongue.setEnabled(flick>.04);}
   }
  },
  dispose(){if(disposed)return;disposed=true;root.dispose(false,false);K.dispose();}
 };
}

export function buildAnimal(scene,species,{quality=1,id="animal"}={}){
 const live=species==="hippo"?createSafariHippo(scene,{quality,id}):LIVE_A.has(species)?createWildlifeA(scene,species,{quality,id}):wildlifeBSpecies.includes(species)?createWildlifeB(scene,species,{quality,id}):extraAnimal(scene,species,quality);
 const water=species==="hippo"||species==="crocodile";
 const nodes=live.root.getChildTransformNodes(true),model=nodes.find(n=>n.name==="wildlife-pose-root"||n.name==="pose"||n.name===`animated original ${species} sculpt`||n.name==="hero hippopotamus sculpt");
 const rig=live.root.getChildTransformNodes(false);
 const named=n=>rig.find(q=>q.name===n),namedAll=n=>rig.filter(q=>q.name===n);
 const head=named(species==="toucan"?"toucan head":species==="flamingo"?"flamingo head":"articulated-head");
 const trunk=named("articulated elephant trunk"),ears=namedAll("animating elephant ear"),mouth=named("elephant expressive smiling mouth");
 const crocJaw=named("small animated crocodile lower jaw"),crocTail=named("sinuous crocodile tail root");
 const flamingoLegs=namedAll("long slender flamingo leg"),birdWings=namedAll(species==="toucan"?"toucan independent folding wing":"flamingo folded wing");
 const catTail=rig.find(n=>n.parent===model&&/tail/i.test(n.name));
 const catLegs=rig.filter(n=>/^articulated-leg-/.test(n.name));
 const baseX=model?.position.x||0,baseZ=model?.position.z||0,baseYaw=model?.rotation.y||0;
 const elephantLegs=species==="elephant"?live.root.getChildTransformNodes(false).filter(n=>n.name==="articulated continuous weight-bearing elephant leg"):[];
 return {
  root:live.root,
  live,
  setLife(phase,time,look=null){
   const pose=animalPoseEnvelope(species,phase),{enter,retreat,emerge,moving,active}=pose;
   const back=1-enter+retreat; // 1→0 from foliage, 0→1 after the scoring window
   // Water wildlife receives a true physical submersion envelope. Land
   // species stay the same size and translate from their own bank instead.
   live.update(time*1000,{emerge:water?emerge:(active?1:0),ageMs:time*1000,visible:active&&(water?emerge>.015:true),water,moving,phase:pose.phase,flying:species==="toucan"&&moving});
   if(model&&species==="crocodile"){
    model.position.y-=.18*emerge;
    // The long snout glides forward slightly during emergence while the
    // tail swishes and the body descends rather than vanishing in place.
    model.position.x=baseX-.25*back;
   }else if(model&&!water){
    model.position.x=baseX;model.position.z=baseZ;model.rotation.y=baseYaw;
    const step={elephant:.90,rhino:.73,lion:.65,hyena:.55,flamingo:.46,monkey:.48,toucan:.55,snake:.20}[species]||.45;
    const gait=Math.sin(time*12),travel=enter*(1-enter)+retreat*(1-retreat);
    model.position.x-=step*back;
    if(species==="toucan"){
     // A genuine little fly-in/landing and take-off, wings powered by the
     // existing bird rig; the head turns toward the boat around its score peak.
     model.position.y+=.27*(1-enter)+.62*retreat+.13*travel;
     model.position.z+=.13*back;model.rotation.y+=retreat*.85;
     if(head&&Number.isFinite(look)){
      const yaw=Math.atan2(Math.sin(look-Math.PI/2),Math.cos(look-Math.PI/2)),focus=Math.max(0,1-Math.abs(pose.phase-.68)/.20);
      head.rotation.y=head.rotation.y*(1-focus)+clamp(yaw,-.62,.62)*focus;
     }
    }else if(species==="monkey"){
     // Monkey crouches into greenery, jumps into view, then launches back.
     model.position.y+=.16*Math.sin(Math.PI*enter)+.23*Math.sin(Math.PI*retreat)-.19*back;
     model.position.z+=.10*gait*travel;model.rotation.y+=retreat*.72;
    }else if(species==="snake"){
     model.position.y-=.23*back;model.rotation.y+=.18*Math.sin(time*3.7)*travel;
    }else{
     // Hoof/paw rigs already animate with the moving flag. Slight body
     // bob plus a turn on the late retreat gives a grounded walk, not a slide.
     model.position.y+=.045*Math.abs(gait)*travel-.07*back;
     model.position.z+=.035*gait*travel;model.rotation.y+=retreat*1.8;
     if(species==="elephant"&&moving)elephantLegs.forEach((leg,i)=>{leg.rotation.z=.18*Math.sin(time*7.3+i*Math.PI*.6);});
    }
   }
   // One or two species-specific poses during the existing encounter.
   // These manipulate only sculpt children, never ranked actor transforms.
   const p=pose.phase,show=beat(p,.68,.21),notice=beat(p,.36,.14),depart=beat(p,.94,.075);
   if(active&&species==="elephant"&&trunk){
    // Rotate the continuous dynamically rebuilt trunk about its anatomical
    // attachment, not world origin: it remains joined to the face.
    const a=.48*show+.12*notice,c=Math.cos(a),s=Math.sin(a);
    trunk.rotation.z=a;trunk.position.x=1.095-(1.095*c-1.855*s);trunk.position.y=1.855-(1.095*s+1.855*c);
    ears.forEach((ear,i)=>{let side=i?1:-1;ear.rotation.y+=side*.37*show;ear.rotation.x+=side*.12*notice;});
    if(mouth)mouth.scaling.y=.25+.60*show;
   }else if(active&&species==="crocodile"){
    if(crocJaw)crocJaw.rotation.z=-(.025+.45*show)*emerge;
    if(crocTail)crocTail.rotation.y+=.25*Math.sin(p*26)*Math.max(1-enter,retreat);
   }else if(active&&(species==="lion"||species==="hyena")&&head){
    if(species==="lion"){
     head.rotation.y=.34*notice-.23*show;head.rotation.z=.17*show-.07*notice;
     if(catTail)catTail.rotation.z+=.34*show;
    }else{
     head.rotation.y=.38*notice-.28*show;head.rotation.z=-.18*notice+.07*show;
     if(catTail)catTail.rotation.y+=.34*Math.sin(p*35);
     if(model)model.position.y-=.04*show;
    }
    if(!moving&&catLegs[0])catLegs[0].rotation.z+=.10*notice;
   }else if(active&&species==="flamingo"&&head){
    const step= Math.sin(p*24)*Math.max(1-enter,retreat);
    flamingoLegs.forEach((leg,i)=>{leg.rotation.z=(i?1:-1)*.23*step+(i===1?.17*notice:0);});
    head.rotation.z=-.16*notice+.12*show;head.rotation.y=.35*show;
    birdWings.forEach((w,i)=>{w.rotation.x=(i?1:-1)*.45*show;w.rotation.y=(i?1:-1)*.20*show;});
   }else if(active&&species==="toucan"){
    const wingBeat=Math.sin(p*90);
    birdWings.forEach((w,i)=>{let side=i?1:-1;w.rotation.x=side*(.76*wingBeat*Math.max(1-enter,retreat)+.24*show);w.rotation.y=side*.21*show;});
    if(head)head.rotation.z+=.20*notice-.12*show;
   }
   // Preserve existing enabled-root photo selection API and exact life end.
   live.root.setEnabled(active&&(water?emerge>.015:true));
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
