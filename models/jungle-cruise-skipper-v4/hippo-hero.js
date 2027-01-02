// A river encounter, authored as distinct organic contours instead of joined
// spheres. The +X head orientation and target root are identical to the
// existing safari wildlife protocol. All surfaces belong to the actor.
import {createJungleArtKit} from "../jungle-cruise/scenery-v2-helpers.js";
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const cat=(a,b,c,d,t)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
function loft(K,n,knots,m,parent,steps,sides,tint=null){
 const p=[],ix=[],uv=[],colors=[];
 for(let j=0;j<=steps;j++){
  const u=j/steps*(knots.length-1),k=Math.min(knots.length-2,Math.floor(u)),v=u-k;
  const a=knots[Math.max(0,k-1)],b=knots[k],c=knots[k+1],d=knots[Math.min(knots.length-1,k+2)];
  const [x,y,ry,rz]=b.map((_,i)=>cat(a[i],b[i],c[i],d[i],v));
  for(let i=0;i<=sides;i++){
   const angle=i/sides*Math.PI*2,cos=Math.cos(angle),sin=Math.sin(angle),tone=.84+cos*.14+.018*Math.sin(j*.8+angle*2);
   p.push(x,y+cos*Math.max(.003,ry),sin*Math.max(.003,rz));uv.push(j/steps,i/sides);colors.push(...(tint?tint(x,cos,sin,tone):[tone,tone,tone]),1);
   if(j&&i){const q=j*(sides+1)+i;ix.push(q-sides-2,q-1,q-sides-1,q-sides-1,q-1,q);}
  }
 }
 return K.custom(n,p,ix,m,parent,uv,colors);
}
function batch(B,node){
 const groups=new Map();
 for(const m of node.getChildMeshes())if(m.parent===node&&m.material&&m.getTotalVertices()){
  const key=m.material.uniqueId+":"+m.getVerticesDataKinds().sort().join(",");
  if(!groups.has(key))groups.set(key,[]);groups.get(key).push(m);
 }
 for(const a of groups.values()){
  if(a.length<2)continue;const material=a[0].material;
  // Detach into the original local coordinate system before baking.
  for(const m of a){m.parent=null;m.computeWorldMatrix(true);}
  const m=B.Mesh.MergeMeshes(a,true,false,undefined,false,true);
  if(m){m.parent=node;m.material=material;m.receiveShadows=true;m.isPickable=false;}
  else for(const q of a)if(!q.isDisposed())q.parent=node;
 }
}
export function createSafariHippo(scene,{quality=1,id="hippo"}={}){
 const B=globalThis.BABYLON,K=createJungleArtKit(scene,{quality,name:"safari-river-hippo-"+id}),root=K.node("protocol actor hippo "+id),model=K.markDynamic(K.node("hero hippopotamus sculpt",root));
 const mat=(n,c,s=.1)=>K.material(n,c,s),skin=mat("wet-charcoal-lilac-skin","#a79ca9",.16),snout=mat("rose-grey-upper-muzzle","#b7a1a2",.14),belly=mat("warm-throat-skin","#99838e",.12),fold=mat("soft-hide-fold","#776d7a",.14),earPink=mat("ear-rose-grey","#b08090",.10),nostril=mat("deep-nostril","#3f3a42",.08),mouth=mat("warm-dark-mouth","#51353c",.02),tongue=mat("rose tongue","#cf8994",.08),ivory=mat("ivory tusks","#eed6a5",.20),white=mat("eye ivory","#fff0d5",.35),iris=mat("amber-brown iris","#6a4729",.45),black=mat("eye-black","#1b1720",.58);
 const hide=K.ownTexture(new B.Texture(new URL("../jungle-cruise/materials/v2-hide.webp",import.meta.url).href,scene,false,true));hide.anisotropicFilteringLevel=K.low?2:4;
 for(const m of [skin,snout,belly,fold,earPink]){m.diffuseTexture=hide;m.specularPower=64;}
 // Continuous overlapping silhouette is sculpted in a single manifold
 // surface: submerged barrel, broad shoulders, thick neck, eyes and muzzle.
 // The pink-grey muzzle tint is a vertex gradient, not a separate shell that
 // intersects the skin or creates depth-fighting around the mouth.
 loft(K,"continuous submerged hippo torso neck cheek and muzzle",[
  [-1.23,.43,.006,.009],[-1.15,.51,.33,.35],[-.91,.62,.51,.54],[-.60,.67,.58,.64],[-.28,.69,.58,.63],
  [.02,.71,.55,.56],[.23,.77,.48,.49],[.39,.88,.44,.43],[.57,.99,.40,.43],[.73,1.00,.35,.41],
  [.86,.96,.30,.45],[1.02,.89,.25,.52],[1.18,.86,.24,.52],[1.34,.84,.19,.43],[1.44,.82,.105,.28],[1.49,.82,.005,.02]
 ],skin,model,K.low?36:48,K.low?21:29,(x,cos,sin,tone)=>{
  const t=clamp((x-.69)/.59,0,1),blush=t*t*(3-2*t),wet=cos<-.06?.83:1;
  return [tone*wet*(.89+.11*blush),tone*wet*(.88-.04*blush),tone*wet*(.96-.14*blush)];
 });
 const jaw=K.markDynamic(K.node("animated heavy lower jaw",model));jaw.position.set(.55,.71,0);
 loft(K,"hippo heavy muscular jaw",[[0,.015,.06,.12],[.10,-.03,.15,.33],[.29,-.045,.17,.43],[.52,-.03,.165,.46],[.72,-.00,.14,.42],[.88,.025,.09,.24],[.95,.03,.012,.02]],belly,jaw,K.low?18:24,K.low?15:22);
 K.ellipsoid("open mouth dark cavity",.49,.126,0,.81,.095,.65,mouth,jaw,13);
 K.ellipsoid("soft rounded tongue",.52,.163,0,.49,.058,.33,tongue,jaw,12);
 K.ellipsoid("tongue ridge",.50,.185,0,.31,.017,.024,earPink,jaw,8);
 const ears=[],lids=[],legs=[];
 for(const side of [-1,1]){
  // Soft rims and recessed nostrils on the upper lip, upper-facing so both
  // nostrils read clearly from the elevated oblique game camera.
  const n=K.ellipsoid("raised nostril rim",1.22,1.026,side*.268,.24,.125,.22,snout,model,13);n.rotation.z=-.14;
  const hole=K.ellipsoid("oval deep hippo nostril",1.245,1.085,side*.277,.125,.032,.102,nostril,model,11);hole.rotation.z=-.14;
  K.tube("soft muzzle fold",[[.83,.83,side*.405],[.98,.77,side*.50],[1.18,.745,side*.48],[1.37,.75,side*.32]],.012,fold,model,{sides:7});
  // Lower corner eye socket and prominently raised brows; sclera catches
  // light, but small natural-looking pupils retain anatomy rather than a toy.
  K.ellipsoid("raised hippo cheek and orbital ridge",.64,1.26,side*.31,.34,.235,.26,skin,model,15);
  K.ellipsoid("soft orbital fold",.75,1.29,side*.414,.20,.168,.13,fold,model,12);
  K.ellipsoid("almond eye",.787,1.30,side*.460,.124,.086,.072,white,model,12);
  K.ellipsoid("warm iris",.816,1.30,side*.495,.074,.075,.034,iris,model,11);
  K.ellipsoid("large dark pupil",.831,1.302,side*.511,.044,.052,.023,black,model,9);
  K.ellipsoid("bright pinpoint eye glint",.844,1.327,side*.525,.020,.020,.012,white,model,7);
  const lid=K.markDynamic(K.node("hippo eyelid",model));lid.position.set(.777,1.352,side*.470);K.ellipsoid("arched upper lid",0,0,0,.184,.05,.09,skin,lid,10);lids.push(lid);
  K.tube("lower lid crease",[[.72,1.254,side*.459],[.78,1.242,side*.479],[.84,1.259,side*.46]],.01,fold,model,{sides:6});
  const ear=K.markDynamic(K.node("hippo independently twitching ear",model));ear.position.set(.34,1.30,side*.315);
  const outside=K.ellipsoid("cupped round short hippo ear",0,.115,side*.052,.25,.30,.15,skin,ear,13);outside.rotation.x=side*.37;
  const inset=K.ellipsoid("rose inner ear inset",.043,.132,side*.064,.16,.203,.085,earPink,ear,12);inset.rotation.x=side*.37;
  K.ellipsoid("ear canal shadow",.095,.108,side*.068,.07,.11,.054,fold,ear,9);ears.push(ear);
  // Upper canines and curved lower tusks revealed in the authentic yawning pose.
  K.tube("heavy curved lower tusk",[[.46,.12,side*.33],[.48,.25,side*.33],[.55,.37,side*.32],[.61,.42,side*.30]],.08,ivory,jaw,{radii:[.088,.077,.052,.008],sides:10});
  K.tube("small upper canine",[[.95,.70,side*.32],[.94,.60,side*.34],[.90,.55,side*.33]],.045,ivory,model,{radii:[.066,.045,.009],sides:9});
  for(let j=0;j<2;j++){const t=K.ellipsoid("widely spaced blunt incisors",.78,.165,side*(.075+.12*j),.09,.14,.082,ivory,jaw,9);t.rotation.z=-.16;}
  for(let j=0;j<2;j++)K.tube("jaw smile crease",[[.64, .005+j*.042,side*.37],[.79,.025+j*.035,side*.31],[.89,.038+j*.025,side*.21]],.010,fold,jaw,{sides:6});
 }
 // Natural short stocky limbs are present even when concealed by the river.
 for(const x of [-.66,.32])for(const z of [-.30,.30]){
  const limb=K.node("underwater padded limb",model);
  K.tube("stocky tapered hippo limb",[[x,.54,z],[x-.018,.28,z],[x+.025,.06,z]],.15,skin,limb,{radii:[.17,.14,.11],sides:9});
  K.ellipsoid("broad padded foot",x+.056,.05,z,.28,.115,.25,skin,limb,9);
  legs.push(limb);
 }
 batch(B,model);batch(B,jaw);ears.forEach(e=>batch(B,e));
 const ripples=K.markDynamic(K.node("animated waterline",root)),rings=[];
 const foam=mat("silvery water displacement","#bce3d3",0);foam.alpha=.82;foam.disableLighting=true;foam.emissiveColor.set(.55,.66,.61);foam.disableDepthWrite=true;foam.backFaceCulling=false;
 // Actual waterline surface geometry, broken curved highlight strips with
 // width variation rather than hair-thin torus wires barely visible at phone
 // resolution. Motion follows the emergence and disappears when submerged.
 for(let j=0;j<3;j++){
  const p=[],ix=[],uv=[],colors=[],N=K.low?36:56;
  for(let i=0;i<=N;i++){
   const a=i/N*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),r=1+.025*Math.sin(a*6+j),w=.021+.021*Math.pow(Math.max(0,Math.sin(a*4+j*2.3)),2),alpha=.38+.62*Math.pow(Math.max(0,Math.sin(a*3+j)),2);
   p.push(ca*(r-w),0,sa*(r-w),ca*(r+w),0,sa*(r+w));uv.push(i/N,0,i/N,1);colors.push(1,1,1,alpha,1,1,1,alpha);if(i){let q=i*2-2;ix.push(q,q+1,q+2,q+1,q+3,q+2);}
  }
  const m=K.custom("broken luminous hippo water ripple",p,ix,foam,ripples,uv,colors);m.position.y=-.008+j*.001; m.isPickable=false;m.receiveShadows=false;m.metadata={noShadow:true};m.hasVertexAlpha=true;rings.push(m);
 }
 let disposed=false;
 return {root,height:1.52,update(t,state={}){
  if(disposed)return;const em=clamp(state.emerge??1,0,1),s=t*.001,age=(state.ageMs??t)*.001;
  model.position.y=state.water?(-.57-.88*(1-em)+.022*Math.sin(age*2)):-.25*(1-em);
  legs.forEach(n=>n.setEnabled(!state.water));
  model.setEnabled(em>.015);ripples.setEnabled(!!state.water&&em>.08);
  // The jaw reaches its display near the photo safari's existing late
  // scoring window, then relaxes as the animal actually sinks. Standalone
  // callers without a normalized encounter phase retain the ambient pose.
  const phase=Number.isFinite(state.phase)?state.phase:null,yawn=phase===null?Math.pow(Math.max(0,.5+.5*Math.sin(age*1.55-.3)),6):Math.pow(Math.max(0,1-Math.abs(phase-.75)/.20),1.35);
  jaw.rotation.z=-(.016+.46*yawn)*em;
  if(phase!==null&&state.water)model.position.y+=.06*yawn*em;
  ears.forEach((n,j)=>n.rotation.x=(j?1:-1)*(.12+.25*Math.pow(Math.max(0,Math.sin(age*3+j*1.7)),7)+.17*yawn));
  lids.forEach((n,j)=>{const blink=Math.pow(Math.max(0,Math.sin(s*1.3+j*.08)),30);n.scaling.y=1+blink*1.1;n.position.y=1.352-blink*.054;});
  rings.forEach((r,j)=>{const q=(age*.50+j/3)%1,k=.86+q*.52;r.scaling.set(1.36*k,.5,.68*k);r.visibility=(1-q)*em*.9;});
 },dispose(){if(disposed)return;disposed=true;K.dispose();}};
}
