// Original, rigged stylised wildlife for Jungle Cruise V2. No billboard animals.
// Local origins: ground/perch at y=0; +x is the neutral forward direction.
const TAU=Math.PI*2,cache=new WeakMap();
export const wildlifeBSpecies=Object.freeze(["gorilla","tiger","giraffe","zebra","toucan","lion","hyena","flamingo"]);
const heights={gorilla:1.60,tiger:1.12,giraffe:3.05,zebra:1.71,toucan:.64,lion:1.20,hyena:.91,flamingo:1.22};
const patterns={tiger:"tiger",zebra:"zebra",giraffe:"giraffe",hyena:"hyena"};
function acquire(scene){
 const B=globalThis.BABYLON;if(!cache.has(scene))cache.set(scene,{refs:0,material:new Map(),texture:new Map()});
 const c=cache.get(scene);c.refs++;
 function mat(name,hex,{texture=null,spec=.05}={}){
  let m=c.material.get(name);if(m)return m;
  m=new B.StandardMaterial("jungle-v2-wildlife-"+name,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(spec,spec,spec);m.specularPower=24;
  if(texture){try{
   let tex=c.texture.get(texture);if(!tex){tex=new B.Texture(new URL("./materials/v2-b/"+texture+".webp",import.meta.url).href,scene);tex.anisotropicFilteringLevel=4;c.texture.set(texture,tex);}m.diffuseTexture=tex;
  }catch{}}
  c.material.set(name,m);return m;
 }
 return {mat,release(){c.refs--;if(c.refs>0)return;for(const m of c.material.values())m.dispose(false,false);for(const t of c.texture.values())t.dispose();cache.delete(scene);}};
}
export function createWildlifeB(scene,species,{quality=1,id="wildlife",variant="adult"}={}){
 if(!wildlifeBSpecies.includes(species))return null;
 const B=globalThis.BABYLON;if(!B)throw Error("Wildlife requires Babylon.js");
 const compact=quality===false||quality==="low"||Number(quality)<.85;
 const kit=acquire(scene),M=kit.mat;
 const eye=M("pupil","#171718",{spec:.38}),eyeBrown=M("iris-brown","#3e2b20",{spec:.31});
 const eyeWhite=M("eye-glint","#f8f5e8",{spec:.18}),ivory=M("ivory","#e6d8ba"),nose=M("muzzle-dark","#47382b",{spec:.14});
 const black=M("coal-fur","#262724"),grey=M("padded-grey","#65646a"),pink=M("pale-ear","#b8857a");
 const root=new B.TransformNode("jc-v2-"+species+"-"+id,scene);
 const body=new B.TransformNode("wildlife-pose-root",scene);body.parent=root;
 const scale=(variant==="calf"||variant==="young")?.74:1;
 root.scaling.setAll(scale);
 let head=null,tail=null,wing=[],legs=[],earPivots=[],gorillaArms=[],phase=(String(id).split("").reduce((s,c)=>s+c.charCodeAt(0),0)%73)/73*TAU;
 const rigidNodes=[];
 const V=(x,y,z)=>new B.Vector3(x,y,z);
 const node=(n,x=0,y=0,z=0,p=body)=>{const q=new B.TransformNode(n,scene);q.parent=p;q.position.set(x,y,z);rigidNodes.push(q);return q;};
 const set=(m,n,x,y,z,mt,p)=>{m.name=n;m.parent=p;m.position.set(x,y,z);m.material=mt;m.isPickable=false;m.receiveShadows=true;return m;};
 const ell=(n,x,y,z,w,h,d,mt,p=body,seg=12)=>{const q=set(B.MeshBuilder.CreateSphere(n,{diameter:1,segments:compact?Math.min(seg,8):seg},scene),n,x,y,z,mt,p);q.scaling.set(w,h,d);return q;};
 const tube=(n,pts,r,mt,p=body,radii=null,sides=9)=>set(B.MeshBuilder.CreateTube(n,{path:pts.map(a=>V(...a)),radius:r,radiusFunction:radii?i=>radii[i]:undefined,tessellation:compact?Math.min(sides,6):sides,cap:B.Mesh.CAP_ALL},scene),n,0,0,0,mt,p);
 const box=(n,x,y,z,w,h,d,mt,p=body)=>set(B.MeshBuilder.CreateBox(n,{width:w,height:h,depth:d},scene),n,x,y,z,mt,p);
 function detailEye(p,x,y,z,s=.050,front=1){
  ell("eye socket",x-.008,y,z,s*2.2,s*2.25,s*.83,eyeBrown,p,10);
  ell("bright black eye",x+.009*front,y,z*1.014,s*1.35,s*1.55,s*.91,eye,p,9);
  ell("catchlight",x+.010,y+s*.25,z*1.030,s*.42,s*.42,s*.35,eyeWhite,p,7);
 }
 function ear(p,x,y,z,w,h,d,mt,inner,rz=0){
  const pivot=node("independent ear pivot",x,y,z,p);pivot.rotation.z=rz;
  ell("rounded pinna",0,0,0,w,h,d,mt,pivot,11);
  ell("inner ear",.014,0,Math.sign(z)*Math.abs(z)*.075,w*.65,h*.65,d*.34,inner,pivot,10);
  earPivots.push({p:pivot,sign:Math.sign(z)||1,rz});
 }
 function fourLegs(bodyType,long,frontY,hindY,span,w,mt,hoof,style){
  for(let i=0;i<4;i++){
   const sx=i<2?1:-1,sz=i%2?1:-1,x=sx*span,y=sx>0?frontY:hindY,z=sz*w;
   const p=node("articulated-leg-"+i,x,y,z),h=y-.025;
   const s1=long?.50:.47;
   // Tapered sculpted thigh, articulated hock silhouette and grounded paw.
   ell("shoulder or haunch muscle",0,-h*.14,0,style==="cat"?.31:.22,h*.54,style==="cat"?.24:.19,mt,p,12);
   const bend=sx>0?-.05:.09;
   tube("leg sculpt",[[0,0,0],[bend,-h*.46,0],[bend*-0.8,-h*.78,0],[.025,-h*.955,0]],long?.08:.09,mt,p,
    long?[.12,.079,.051,.055]:[.12,.102,.082,.084],8);
   if(style==="hoof"){
    const q=ell("hard cloven hoof",.040,-h+.055,0,.16,.115,.13,hoof,p,9);
    box("hoof central cleft",.119,-h+.057,0,.012,.072,.012,black,p);
   }else ell("grounded paw",.065,-h+.055,0,.22,.14,.18,hoof,p,10);
   legs.push({p,sign:(i===0||i===3)?1:-1});
  }
 }
 function cat(kind){
  const isLion=kind==="lion",isHyena=kind==="hyena",isTiger=kind==="tiger";
  const size=isHyena?.75:1;
  const base=isTiger?M("tiger-pattern","#ffffff",{texture:"tiger"}):isHyena?M("hyena-pattern","#fff6dc",{texture:"hyena"}):M("lion-tawny","#c59b59");
  const pale=isHyena?M("hyena-throat","#ba9e7a"):M("cream-cat-belly","#eee0bc");
  const darkFur=isTiger?M("tiger-ear-black","#342a23"):M("lion-mane-dark","#624328");
  const muzzle=isLion?M("lion-muzzle","#e4c895"):isTiger?M("tiger-white","#f3e9d5"):M("hyena-smoky-muzzle","#7d6657");
  const y=isHyena?.60:.75;
  ell("elongated muscular torso",-.07,y,.0,1.18*size,.51,.52,base,body,15);
  ell("rounded shoulder",.34*size,y+.065,0,.54*size,.63,.53,base,body,14);
  ell("powerful rear haunch",-.56*size,y-.035,0,.50*size,.51,.46,base,body,14);
  ell("light belly",-.01,y-.14,0,.93*size,.29,.40,pale,body,12);
  // Chest and neck with forward curve; front paws under shoulders.
  const neck=ell("chest and rising neck",.58*size,y+.14,0,.48*size,.59,.40,base,body,14);neck.rotation.z=.26;
  fourLegs(kind,false,isHyena?.63:.72,isHyena?.48:.69,.50*size,.19,base,darkFur,"cat");
  head=node("articulated-head",.67*size,y+.14,0);
  ell("rounded skull",.14,.055,0,.45*size,.40,.39,base,head,15);
  ell("sculpted underjaw",.24,-.115,0,.34*size,.19,.25,muzzle,head,13);
  for(let s of [-1,1]){
   ell("whisker cheek",.31*size,-.044,s*.11,.26*size,.20,.20,muzzle,head,13);
   detailEye(head,.24*size,.100,s*.165,.047);
   ear(head,.005,.205,s*.132,.16*size,.205,.16,base,pink,s*.15);
   ell("ear dark outer spot",-.008,.246,s*.152,.12,.12,.08,darkFur,head,9);
   if(!compact){for(let i=0;i<3;i++)tube("short curved whisker",[[.40*size,-.046+i*.025,s*.105],[.45*size,-.052+i*.035,s*(.18+i*.017)]],.008,ivory,head,null,5);}
  }
  ell("broad dark nose",.425*size,-.024,0,.105*size,.085,.13,nose,head,11);
  tube("mouth-line",[[.44*size,-.060,0],[.39*size,-.11,.07],[.29*size,-.115,.11]],.012,nose,head,null,5);
  tube("mouth-line",[[.44*size,-.060,0],[.39*size,-.11,-.07],[.29*size,-.115,-.11]],.012,nose,head,null,5);
  if(isTiger)for(let s of [-1,1]){
   ell("bold white chin",.29,-.13,s*.05,.23,.10,.11,pale,head,10);
   ell("orange forehead volume",.11,.21,0,.28,.12,.25,base,head,11);
  }
  if(isLion){
   // Voluminous multi-layered mane with angular tufts around the head,
   // not a flat texture: light sienna and umber sculpted curls.
   const mane=M("lion-mane-gold","#9e6638");
   ell("thick mane chest",-.09,-.02,0,.61,.89,.73,mane,head,14);
   for(let i=0;i<12;i++){
    let a=i*TAU/12;
    const q=ell("sculpted mane lock",-.05+.045*Math.sin(i*2),Math.cos(a)*.39,Math.sin(a)*.31,.42,.25+.08*Math.sin(i*2),.23,i%3===0?darkFur:mane,head,9);q.rotation.x=-a;
   }
   for(let i=0;i<5;i++)tube("pointed lower mane curl",[[-.25,-.24,(i-2)*.125],[-.13,-.39,(i-2)*.135],[.00,-.42,(i-2)*.11]],.075,i%2?darkFur:mane,head,[.10,.074,.015],6);
  }
  if(isHyena){
   for(let i=0;i<9;i++){
    let x=.36-i*.092;
    tube("hyena shaggy dorsal crest",[[x,y+.29,0],[x-.055,y+.39-i*.009,0],[x-.125,y+.40-i*.012,0]],.05,darkFur,body,[.069,.053,.01],6);
   }
   ell("hyena dark jaw",.29,-.045,0,.25,.19,.23,muzzle,head,12);
  }
  tail=node("tail-root",-.75*size,y+.03,0);
  if(isTiger)tube("ringed tiger tail",[[0,0,0],[-.27,.06,.08],[-.53,.16,.16],[-.70,.28,.20],[-.76,.42,.15]],.065,base,tail,[.085,.070,.060,.049,.038],9);
  else{
   tube("long sinewy cat tail",[[0,0,0],[-.18,.07,.08],[-.38,.12,.14],[-.57,.30,.13]],.054,base,tail,[.069,.049,.042,.038],8);
   ell("tail-tip tuft",-.59,.30,.13,.23,.16,.15,darkFur,tail,10);
  }
 }
 function equid(giraffe){
  const base=M(giraffe?"giraffe-spots":"zebra-stripes","#ffffff",{texture:giraffe?"giraffe":"zebra"});
  const cream=M(giraffe?"giraffe-throat":"zebra-pale","#e3d5b1"),hoof=M("equid-hoof","#40362d"),darkMane=M("equid-mane","#3c3024");
  const y=giraffe?1.35:1.06,span=.57,w=.23;
  ell("barrel chest",-.08,y,0,1.35,.69,.62,base,body,15);
  ell("defined shoulders",.45,y+.034,0,.60,.73,.61,base,body,14);
  ell("rounded hindquarters",-.65,y-.025,0,.66,.67,.61,base,body,14);
  ell("light lower belly",.0,y-.238,0,1.00,.32,.49,cream,body,12);
  fourLegs(giraffe?"giraffe":"zebra",true,y-.12,y-.12,span,w,base,hoof,"hoof");
  if(giraffe){
   // S-curved tapering neck and distinct throat, not stacked primitives.
   tube("giraffe curved tapering neck",[[.43,1.37,0],[.64,1.80,0],[.73,2.24,0],[.85,2.65,0]],.16,base,body,[.27,.205,.146,.13],14);
   tube("giraffe short dorsal mane",[[.48,1.72,0],[.55,2.12,0],[.68,2.47,0],[.73,2.66,0]],.063,darkMane,body,[.080,.08,.060,.035],8);
   head=node("giraffe-head",.85,2.66,0);
   ell("giraffe skull",.11,.02,0,.40,.31,.28,base,head,14);
   ell("soft camel muzzle",.30,-.06,0,.32,.19,.25,cream,head,13);
   ell("nostril patch",.45,-.055,0,.095,.09,.12,hoof,head,9);
   for(let s of [-1,1]){
    detailEye(head,.18,.085,s*.12,.049);const e=ell("wide giraffe ear",-.03,.12,s*.22,.27,.12,.16,base,head,10);e.rotation.y=s*.5;
    ell("ear canal",.018,.128,s*.24,.15,.065,.075,cream,head,8);
    tube("giraffe ossicone",[[-.03,.13,s*.08],[-.07,.32,s*.11]],.05,base,head,[.044,.035],8);
    ell("ossicone dark tuft",-.071,.32,s*.11,.11,.095,.105,darkMane,head,9);
   }
  }else{
   tube("arched zebra neck",[[.46,.99,0],[.68,1.24,0],[.82,1.52,0]],.19,base,body,[.28,.206,.145],14);
   // Neat black-and-white standing mane with individual tuft silhouette.
   for(let i=0;i<8;i++){let u=i/7,x=.34+.32*u,yy=1.27+.31*u;
    tube("striped upright mane tuft",[[x,yy,0],[x-.08,yy+.17,0],[x-.14,yy+.19,0]],.065,i%2?darkMane:cream,body,[.08,.065,.02],7);}
   head=node("zebra head",.79,1.44,0);
   const skull=ell("zebra long facial planes",.18,-.054,0,.57,.34,.29,base,head,14);skull.rotation.z=-.26;
   ell("zebra grey muzzle",.43,-.145,0,.25,.19,.25,hoof,head,13);
   for(let s of [-1,1]){
    detailEye(head,.12,.040,s*.13,.041);
    const e=ell("pointed zebra ear",-.06,.19,s*.105,.11,.31,.124,base,head,11);e.rotation.z=.19;
    ell("zebra inner dark ear",-.043,.23,s*.119,.06,.19,.077,hoof,head,9);
    ell("zebra nostril",.496,-.118,s*.077,.047,.043,.036,black,head,8);
   }
  }
  tail=node("long equid tail",-.87,y+.18,0);
  tube("equid tail shaft",[[0,0,0],[-.15,-.12,.06],[-.24,-.37,.09],[-.24,-.57,.10]],.052,base,tail,[.065,.05,.045,.046],9);
  ell("tail brushed tip",-.25,-.59,.10,.16,.25,.14,darkMane,tail,11);
 }
 function gorilla(){
  const fur=M("gorilla-charcoal","#444247"),silver=M("gorilla-silver-back","#676971"),skin=M("gorilla-skin","#343236"),muzzle=M("gorilla-muzzle","#635855"),palm=M("gorilla-palm","#51494d");
  ell("broad gorilla hips",-.14,.53,0,.71,.72,.61,fur,body,14);
  ell("deep barrel torso",.08,.85,0,.72,.90,.76,fur,body,15);
  ell("silverback saddle",-.16,.88,0,.58,.54,.79,silver,body,13);
  ell("powerful pectoral plane",.31,.91,0,.25,.54,.66,skin,body,12);
  ell("neck ruff",.35,1.20,0,.49,.40,.54,fur,body,14);
  head=node("gorilla head",.43,1.31,0);
  ell("rounded crown",.12,.085,0,.43,.48,.43,fur,head,14);
  ell("gorilla dished face",.275,-.025,0,.30,.31,.35,skin,head,14);
  for(let s of [-1,1]){
   ell("heavy brow",.29,.103,s*.091,.16,.09,.17,skin,head,12);
   detailEye(head,.314,.063,s*.125,.034);
   ear(head,.02,.044,s*.217,.11,.16,.09,skin,palm);
  }
  ell("gorilla broad muzzle",.365,-.080,0,.22,.183,.29,muzzle,head,13);
  ell("gorilla flat nose",.407,.011,0,.13,.103,.22,skin,head,10);
  for(let s of [-1,1])ell("nostrils",.463,.001,s*.049,.046,.057,.050,black,head,8);
  tube("closed gorilla mouth",[[.432,-.122,-.105],[.462,-.138,0],[.432,-.122,.105]],.013,black,head,null,6);
  for(let s of [-1,1]){
   const shoulder=node("mighty knuckle-arm",.23,.99,s*.31);
   ell("muscular upper arm",.03,-.20,s*.08,.33,.46,.34,fur,shoulder,14);
   tube("curved gorilla forearm",[[.01,-.11,s*.06],[-.03,-.35,s*.13],[.15,-.65,s*.11],[.23,-.85,s*.10]],.13,fur,shoulder,[.16,.16,.12,.105],10);
   ell("knuckle walking hand",.265,-.92,s*.10,.28,.18,.24,skin,shoulder,12);
   for(let j=0;j<3;j++)ell("individual knuckles",.33,-.94,s*.10+(j-1)*.057,.12,.10,.07,palm,shoulder,8);
   legs.push({p:shoulder,sign:s*.64});gorillaArms.push({p:shoulder,sign:s});
   const hind=node("folded hindleg",-.29,.59,s*.21);
   ell("gorilla powerful thigh",-.07,-.11,s*.03,.35,.44,.32,fur,hind,13);
   tube("short bent lower limb",[[-.05,-.19,0],[-.17,-.38,.015],[.04,-.49,.029]],.12,fur,hind,[.15,.12,.105],9);
   ell("wide hind foot",.08,-.53,.025,.27,.13,.23,skin,hind,10);
   legs.push({p:hind,sign:-s*.55});
  }
 }
 function bird(flamingo=false){
  const blackFeather=M("toucan-black","#25272a"),whiteFeather=M("toucan-white","#eedbb9"),throat=M("toucan-throat","#f3db6e"),scarlet=M("toucan-under-tail","#bd4030");
  const beak=M("toucan-orange","#e8a037",{spec:.16}),beakTip=M("toucan-tip-red","#cc6330"),beakBlack=M("beak-black-tip","#403738");
  if(flamingo){
   const salmon=M("flamingo-coral","#dc8e8f"),light=M("flamingo-pink","#f7b5b7"),dark=M("flamingo-wings","#c66b77");
   ell("flamingo rounded body",-.02,.83,0,.58,.39,.30,salmon,body,14);
   for(let s of [-1,1]){const q=node("flamingo folded wing",-.10,.86,s*.135);ell("pink folded wing",0,0,0,.45,.31,.13,light,q,13);ell("flight feathers",-.13,-.08,s*.018,.26,.12,.075,dark,q,10);wing.push({p:q,sign:s});}
   tube("flamingo S-curved neck",[[.19,.86,0],[.29,1.04,0],[.24,1.30,0],[.41,1.39,0]],.06,light,body,[.095,.065,.057,.055],11);
   head=node("flamingo head",.41,1.37,0);
   ell("small pink face",0,0,0,.17,.15,.125,light,head,12);
   ell("decurved pale beak",.13,-.018,0,.18,.102,.102,paleBeak(),head,11);
   ell("black downward bill tip",.204,-.065,0,.11,.085,.09,beakBlack,head,11);
   for(let s of [-1,1])detailEye(head,.03,.035,s*.053,.025);
   for(let s of [-1,1]){const p=node("long slender flamingo leg",-.06,.74,s*.07);
    const b=s>0?.15:-.06; tube("slender bent leg",[[0,0,0],[b,-.32,0],[-.04,-.72,.025]],.021,dark,p,[.027,.024,.017],7);
    ell("webbed foot",.035,-.72,.025,.14,.045,.10,salmon,p,8);}
   return;
  }
  ell("toucan black rounded body",-.08,.29,0,.43,.38,.29,blackFeather,body,14);
  ell("gold throat bib",.075,.33,0,.25,.32,.25,throat,body,13);
  for(let side of [-1,1]){
   const q=node("toucan independent folding wing",-.12,.34,side*.145);
   ell("sleek wing mantle",0,0,0,.37,.28,.11,blackFeather,q,13);
   for(let j=0;j<(compact?3:5);j++){let f=ell("layered wing feather",-.13+j*.038,-.075-j*.007,side*.035,.18,.065,.044,j%2?black: blackFeather,q,8);f.rotation.z=.3;}
   wing.push({p:q,sign:side});
  }
  tail=node("long tail feathers",-.26,.24,0);
  for(let i=0;i<4;i++){let q=ell("toucan feathered tail",-.13,-.06,(i-1.5)*.047,.34,.07,.058,blackFeather,tail,10);q.rotation.z=.37;}
  ell("red undertail coverts",-.23,.135,0,.18,.09,.22,scarlet,body,10);
  head=node("toucan head",.10,.435,0);
  ell("round head crown",.02,.035,0,.30,.29,.29,blackFeather,head,14);
  for(let s of [-1,1]){
   ell("ivory eye patch",.078,.065,s*.114,.15,.17,.085,whiteFeather,head,12);
   detailEye(head,.105,.067,s*.147,.035);
  }
  // Curved, triangular solid beak with two overlapping color zones.
  const bill=tube("long tapering orange bill",[[.16,.027,0],[.30,.048,0],[.44,.022,0],[.49,-.027,0]],.075,beak,head,[.084,.103,.070,.025],12);
  ell("deep orange tip",.405,.012,0,.16,.11,.13,beakTip,head,12);
  ell("dark narrow bill-tip",.486,-.024,0,.072,.055,.066,beakBlack,head,10);
  tube("bill separation line",[[.155,-.017,-.070],[.32,-.012,-.092],[.47,-.028,-.025]],.010,beakBlack,head,null,5);
  for(let s of [-1,1]){
   tube("bird leg",[[.02,.15,s*.09],[.04,.045,s*.092]],.018,grey,body,[.024,.018],7);
   for(let j=0;j<3;j++)tube("perching toe",[[.04,.027,s*.09],[.10,.016,s*.09+(j-1)*.031],[.12,.004,s*.09+(j-1)*.034]],.010,grey,body,null,6);
  }
 }
 function paleBeak(){return M("flamingo-cream-bill","#edc6a1");}
 if(species==="giraffe"||species==="zebra")equid(species==="giraffe");
 else if(species==="gorilla")gorilla();
 else if(species==="toucan"||species==="flamingo")bird(species==="flamingo");
 else cat(species);
 // Rigid same-material details of each animated joint merge in place. All
 // animated joint transforms remain separate. Merge only small groups so
 // no large index extension is required on older phones.
 for(const p of [body,...rigidNodes]){
  const bucket=new Map();for(const m of p.getChildMeshes(true)){if(!m.material||!m.getTotalVertices())continue;const key=m.material.uniqueId+":"+m.getVerticesDataKinds().sort().join(",");
   if(!bucket.has(key))bucket.set(key,[]);bucket.get(key).push(m);}
  for(const arr of bucket.values())if(arr.length>1&&arr.reduce((n,m)=>n+m.getTotalVertices(),0)<59000){
   arr.forEach(m=>m.computeWorldMatrix(true));const material=arr[0].material;const m=B.Mesh.MergeMeshes(arr,true,false,undefined,false,true);
   if(m){m.setParent(p);m.material=material;m.isPickable=false;m.receiveShadows=true;m.name="rigid wildlife detail batch";}
  }
 }
 // Faded true ground contact shadow. Keeps compact mode wildlife grounded
 // on mobile without allocating one shadow-map texture per animal.
 let contact=null;
 if(species!=="toucan"){
  const mt=M("wildlife-contact-shadow","#172d26",{spec:0});mt.disableLighting=true;mt.alpha=.65;mt.backFaceCulling=false;mt.transparencyMode=B.Material.MATERIAL_ALPHABLEND;
  const size={gorilla:[.66,.50],tiger:[1.02,.36],lion:[1.10,.42],hyena:[.80,.32],zebra:[.92,.40],giraffe:[.93,.42],flamingo:[.30,.18]}[species];
  const p=[0,.025,0],ix=[],uv=[.5,.5],col=[1,1,1,.55],steps=4,segs=24;
  for(let j=1;j<=steps;j++)for(let i=0;i<=segs;i++){let a=i*TAU/segs,r=j/steps;p.push(Math.cos(a)*size[0]*r,.025,Math.sin(a)*size[1]*r);uv.push(.5+.5*Math.cos(a)*r,.5+.5*Math.sin(a)*r);col.push(1,1,1,.55*Math.pow(1-r,1.8));if(i){const k=1+(j-1)*(segs+1)+i;if(j===1)ix.push(0,k,k-1);else ix.push(k-segs-2,k,k-1,k-segs-2,k-segs-1,k);}}
  const data=new B.VertexData(),normals=[];B.VertexData.ComputeNormals(p,ix,normals);data.positions=p;data.indices=ix;data.normals=normals;data.uvs=uv;data.colors=col;
  contact=new B.Mesh("soft wildlife contact shadow",scene);data.applyToMesh(contact);contact.parent=root;contact.material=mt;contact.receiveShadows=false;contact.isPickable=false;contact.useVertexColors=true;contact.hasVertexAlpha=true;contact.metadata={noShadow:true};
 }
 let disposed=false;
 root.metadata={jungleWildlife:true,species,generated:"original rigged 3d",height:heights[species]*scale};
 function update(t,state={}){
  if(disposed)return;
  const emerge=state.emerge==null?1:Math.max(0,Math.min(1,state.emerge));
  root.setEnabled(state.visible!==false&&emerge>.018);
  const tt=(state.ageMs??t??0)/1000+phase;
  // Emergence is a smooth scale-in at ground plane, avoiding labels or
  // billboard pops. Captured animals stay in their natural pose until exit.
  body.scaling.set(.88+.12*emerge,.45+.55*emerge,.88+.12*emerge);
  const crouch=(1-emerge)*(species==="toucan"?.06:.12);
  body.position.y=-crouch+Math.sin(tt*3.0)*.012*emerge;
  if(contact)contact.visibility=emerge*(state.water?.15:1);
  // Each species has a readable silhouette gesture even at room scale:
  // a curious bird's head tilt, browsing equids, alert cats, slow primates.
  const headYaw=species==="toucan"?.34:species==="giraffe"?.21:species==="zebra"?.17:.125;
  const headPitch=species==="toucan"?.15:species==="giraffe"?.069:species==="gorilla"?.105:.060;
  if(head){head.rotation.y=headYaw*Math.sin(tt*(species==="toucan"?2.4:1.6)+phase);head.rotation.z=headPitch*Math.sin(tt*1.9+phase*.6);}
  if(tail){tail.rotation.y=(species==="lion"||species==="tiger"?.43:.29)*Math.sin(tt*2.5+phase);tail.rotation.z=.09*Math.cos(tt*1.9);}
  for(const ear of earPivots){const twitch=Math.pow(Math.max(0,Math.sin(tt*2.65+ear.sign*1.7)),8);ear.p.rotation.y=ear.sign*.15*twitch;ear.p.rotation.z=ear.rz+ear.sign*.12*twitch;}
  // Idle hoof/knuckle weight shifts, not constant running. Dynamic snapshot
  // sets locomotion if an animal is meant to walk.
  const gait=state.moving===true?.23:.034,omega=state.moving===true?5.2:2.1;
  for(const {p,sign} of legs)p.rotation.z=sign*gait*Math.sin(tt*omega);
  // Periodic, subtle primate display: one arm raises and lowers rather than
  // an implausible perpetual walk, preserving the bank/ground origin.
  if(gorillaArms.length&&emerge>.8){const gesture=Math.pow(Math.max(0,Math.sin(tt*.9+phase)),8);for(const a of gorillaArms){a.p.rotation.z+=gesture*(a.sign<0?.65:.32);a.p.rotation.y=a.sign*gesture*.15;}}
  for(const {p,sign} of wing)p.rotation.x=sign*(state.flying?.50:.065)*Math.sin(tt*(state.flying?8.8:2.8)+phase);
 }
 return {root,height:heights[species]*scale,update,setPose:update,shadowCasters:root.getChildMeshes().filter(m=>!m.metadata?.noShadow&&m.receiveShadows),metrics:()=>{const ms=root.getChildMeshes();return{meshes:ms.length,vertices:ms.reduce((a,b)=>a+b.getTotalVertices(),0)};},dispose(){if(disposed)return;disposed=true;root.dispose(false,false);kit.release();}};
}
