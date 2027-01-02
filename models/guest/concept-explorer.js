// Concept explorer pieces for the existing guest rig. Hair, jacket, belt,
// badges and chunky trainers parent to the same joints as the live wardrobe,
// so shop clothes, lanyards, mannequins and peer copies keep fitting.
export const CONCEPT_OUTFIT="explorer";
export const CONCEPT_SHOES="chunky trainers";
export const CONCEPT_HAIR=["tousled","high bun"];

const OLIVE="#5a5c32";
const OLIVE_DARK="#3f4224";
const NAVY="#1c2a4a";
const CROP="#161618";
const BELT="#6a4328";
const CREAM="#d8d0be";
const TRAINER_NAVY="#243656";

export function buildConceptExplorerKit(api){
  const {B,scene,studio,groups,locks,loft,ball,cord,surface,box,hair,coat,coatEdge,pants,shirt,gold,
    torsoRig,skinHead,armPivots,elbowPivots,legPivots,frontAt,add,material:m,meshes}=api;
  const olive=m("concept-olive",OLIVE,.04,36);
  const oliveEdge=m("concept-olive-edge",OLIVE_DARK,.05,32);
  const navy=m("concept-navy",NAVY,.03,28);
  const crop=m("concept-crop",CROP,.03,28);
  const belt=m("concept-belt",BELT,.08,40);
  const buckle=m("concept-buckle","#c4b48a",.28,80);
  const cream=m("concept-cream",CREAM,.04,30);
  const trainerNavy=m("concept-trainer-navy",TRAINER_NAVY,.05,36);
  const pinTeal=m("concept-pin-teal","#2f8f96",.18,70);
  const pinGold=m("concept-pin-gold","#c9a24a",.22,78);
  const pinRed=m("concept-pin-red","#b43a32",.16,64);
  for(const mat of [olive,oliveEdge,navy,crop,cream])mat.backFaceCulling=false;

  const hairCap=meshes.find(mesh=>mesh.metadata?.crown)||meshes.find(mesh=>/hair-cap|scalp|crown/.test(mesh.name));
  const tousled=[];
  if(locks){
    tousled.push(locks("concept-tousle",Array.from({length:18},(_,i)=>{
      const t=i/17,a=-1.15+2.3*t,lift=.07*Math.sin(i*1.7);
      return [
        [.30*Math.sin(a),.20,.26*Math.cos(a),.018],
        [.33*Math.sin(a),.31+lift,.27*Math.cos(a),.042],
        [.28*Math.sin(a+.08),.42+lift,.18*Math.cos(a),.038],
        [.18*Math.sin(a)+.04*Math.sin(i),.50+.03*Math.cos(i*2),.08*Math.cos(a),.022],
        [.08*Math.sin(a*1.4),.545+.02*Math.sin(i*3),-.02,.004]
      ];
    })));
    tousled.push(locks("concept-fringe",Array.from({length:9},(_,i)=>{
      const t=i/8,x=-.16+.32*t,sweep=.04*Math.sin(i*1.9);
      return [
        [x*.55,.30,.30,.016],
        [x,.34+sweep,.34,.034],
        [x+.03,.29+sweep,.36,.028],
        [x+.05,.23,.33,.012],
        [x+.04,.19,.30,.003]
      ];
    })));
    tousled.push(locks("concept-sideburn",[-1,1].map(s=>[
      [s*.24,.24,.16,.012],[s*.30,.16,.12,.028],[s*.32,.06,.08,.022],[s*.31,-.02,.05,.004]
    ])));
  }
  groups.tousled=tousled;

  const bun=[];
  if(locks){
    bun.push(locks("concept-bun-sweep",[-1,1].flatMap(s=>Array.from({length:7},(_,i)=>{
      const t=i/6;
      return [
        [s*(.04+.22*t),.26-.04*t,.28-.10*t,.014],
        [s*(.10+.20*t),.36-.02*t,.22-.12*t,.036],
        [s*(.08+.12*t),.46,.02-.08*t,.032],
        [s*.05,.54,-.10,.018],
        [s*.02,.58,-.16,.004]
      ];
    }))));
    bun.push(locks("concept-high-bun",Array.from({length:14},(_,i)=>{
      const t=i/13,a=t*Math.PI*2;
      return Array.from({length:10},(_,j)=>{
        const u=j/9,r=.11*Math.sin(u*Math.PI);
        return [r*Math.cos(a+u*2.4),.56+r*Math.sin(a)*.35,-.08-u*.16,.046];
      });
    })));
    bun.push(locks("concept-bun-tendril",[-1,1].map(s=>[
      [s*.20,.28,.22,.012],[s*.24,.16,.18,.022],[s*.22,.04,.14,.016],[s*.20,-.06,.10,.003]
    ])));
  }
  bun.push(ball("concept-bun-core",0,.58,-.10,.22,.20,.20,hair,skinHead,studio?12:16));
  groups["high bun"]=bun;

  const jacket=[];
  const boyJacket=loft("concept-jacket-boy",[
    [1.50,.318,.198,0,0],[1.58,.328,.205,0,0],[1.78,.338,.220,0,0],
    [1.98,.400,.242,0,0],[2.14,.418,.210,0,0],[2.25,.312,.176,0,0],[2.31,.150,.138,0,0]
  ],olive,torsoRig,null,studio?28:36,studio?18:24);
  const girlJacket=loft("concept-jacket-girl",[
    [1.70,.300,.188,0,0],[1.78,.318,.198,0,0],[1.96,.392,.236,0,0],
    [2.14,.412,.208,0,0],[2.25,.308,.174,0,0],[2.31,.148,.136,0,0]
  ],olive,torsoRig,null,studio?28:36,studio?18:24);
  jacket.push(boyJacket,girlJacket);
  jacket.push(loft("concept-hem-boy",[[1.50,.322,.200,0,0],[1.53,.328,.204,0,0]],oliveEdge,torsoRig,null,28,6));
  jacket.push(loft("concept-hem-girl",[[1.70,.304,.190,0,0],[1.73,.312,.194,0,0]],oliveEdge,torsoRig,null,28,6));
  jacket.push(loft("concept-collar",[[2.24,.250,.168,0,0],[2.28,.210,.150,0,.004],[2.32,.168,.132,0,.006]],oliveEdge,torsoRig,null,28,8));

  const teeBoy=loft("concept-tee-boy",[
    [1.34,.300,.190,0,0],[1.42,.318,.198,0,0],[1.56,.312,.196,0,0],[1.78,.300,.200,0,0],[2.10,.250,.170,0,0]
  ],navy,torsoRig,null,28,16);
  const teeGirl=loft("concept-tee-girl",[
    [1.58,.286,.180,0,0],[1.66,.300,.188,0,0],[1.86,.292,.190,0,0],[2.10,.246,.166,0,0]
  ],crop,torsoRig,null,28,16);
  jacket.push(teeBoy,teeGirl);

  jacket.push(loft("concept-belt",[[1.355,.328,.198,0,0],[1.392,.332,.200,0,0]],belt,torsoRig,null,28,6));
  jacket.push(box("concept-buckle",0,1.373,frontAt(0,1.373,.02),.07,.046,.018,buckle,torsoRig));

  for(const s of [-1,1]){
    const arm=armPivots[s<0?0:1],elbow=elbowPivots[s<0?0:1];
    jacket.push(loft("concept-sleeve",[[-.52,.128,.122,s*.08,0],[-.28,.148,.140,s*.05,0],[-.08,.162,.150,s*.02,0],[.08,.150,.136,-s*.02,0]],olive,arm,null,22,16));
    jacket.push(loft("concept-roll",[[-.50,.142,.136,s*.07,0],[-.46,.150,.144,s*.068,0],[-.42,.138,.132,s*.066,0]],oliveEdge,arm,null,20,8));
    jacket.push(loft("concept-forearm",[[-.86,.058,.054,s*.12,.01],[-.70,.078,.074,s*.10,0],[-.54,.092,.088,s*.08,0]],api.skin,elbow,null,18,14));
  }

  const chevron=surface("concept-chevron",10,8,(u,v)=>{
    const x=.30+(v-.5)*.07,y=1.98+(u-.5)*.09;
    return [x,y,frontAt(Math.min(.28,x),y,.012)];
  },oliveEdge,torsoRig,false,true);
  jacket.push(chevron);
  const pins=[[-.20,2.08,pinTeal],[ -.145,2.04,pinGold],[-.175,1.99,pinRed]];
  for(const [x,y,mat] of pins)jacket.push(ball("concept-pin",x,y,frontAt(x,y,.02),.028,.028,.012,mat,torsoRig,10));

  const cargos=[];
  for(const s of [-1,1]){
    const leg=legPivots[s<0?0:1];
    cargos.push(box("concept-cargo",s*.02,-.30,.02,.07,.20,.20,pants,leg));
    cargos.push(box("concept-cargo-flap",s*.02,-.21,.02,.074,.05,.21,coatEdge,leg));
    cargos.push(loft("concept-jogger-cuff",[[-1.05,.108,.112,s*.03,0],[-1.00,.118,.120,s*.03,0]],pants,leg,null,18,6));
  }

  const shoes=[];
  for(const ankle of api.ankles){
    const foot=ankle.getChildren().find(child=>child.name==="avatar-shoe")||ankle;
    shoes.push(loft("concept-chunky-sole",[[-.78,.02,.02,0,.10],[-.76,.15,.24,0,.10],[-.72,.175,.275,0,.105],[-.66,.16,.25,0,.10]],cream,foot,null,22,8));
    shoes.push(loft("concept-chunky-upper",[[-.70,.12,.16,0,.08],[-.62,.145,.20,0,.06],[-.54,.13,.15,0,.02],[-.48,.09,.08,0,0]],cream,foot,null,22,12));
    shoes.push(ball("concept-chunky-panel",0,-.60,.16,.16,.07,.10,trainerNavy,foot,10));
    shoes.push(cord("concept-chunky-lace",[[-.04,-.56,.18],[0,-.545,.20],[.04,-.53,.18]],.006,cream,foot));
  }

  const kit={jacket,cargos,shoes,boyJacket,girlJacket,teeBoy,teeGirl,hairCap};
  for(const mesh of [...tousled,...bun,...jacket,...cargos,...shoes]){
    mesh.setEnabled(false);
    if(!meshes.includes(mesh))meshes.push(mesh);
  }
  return kit;
}

export function dressConceptExplorer(parts,a,kit){
  if(!kit)return;
  const explorer=a.outfitStyle===CONCEPT_OUTFIT;
  const female=a.gender==="female";
  const chunky=a.shoes===CONCEPT_SHOES||explorer;
  for(const mesh of kit.jacket)mesh.setEnabled(explorer);
  kit.boyJacket.setEnabled(explorer&&!female);
  kit.girlJacket.setEnabled(explorer&&female);
  kit.teeBoy.setEnabled(explorer&&!female);
  kit.teeGirl.setEnabled(explorer&&female);
  for(const mesh of parts.meshes){
    if(!explorer)continue;
    if(/^avatar-(tailored-jacket|jacket-hem|shirt-inset|linen-collar|folded-lapel|lapel-piping|brass-button|pocket-|jacket-side|upper-arm|cuff)/.test(mesh.name))mesh.setEnabled(false);
  }
  const cargos=a.bottoms==="cargo trousers"||explorer;
  for(const mesh of kit.cargos)mesh.setEnabled(cargos);
  for(const mesh of kit.shoes)mesh.setEnabled(chunky);
  if(chunky){
    for(const mesh of parts.meshes){
      if(/avatar-shoe-upper-trainers|avatar-toe-panel/.test(mesh.name))mesh.setEnabled(true);
      if(/avatar-shoe-upper-(high tops|boots)/.test(mesh.name))mesh.setEnabled(false);
    }
  }
  if(explorer){
    parts.materials.coat.diffuseColor=BABYLON.Color3.FromHexString(a.outfit||OLIVE);
    parts.materials.pants.diffuseColor=BABYLON.Color3.FromHexString(a.trousers||"#4e5130");
  }
}

export function fitConceptGirl(parts,a){
  if(a.gender!=="female"||parts.simple)return;
  parts.torsoRig.scaling.x*=.96;
  parts.torsoRig.scaling.z*=.97;
  parts.hips.scaling.x*=1.045;
  parts.hips.scaling.z*=1.03;
  parts.neck.scaling.x*=.96;
  parts.head.scaling.x*=1.012;
  parts.head.scaling.y*=1.008;
}
