// Hand-authored Jungle Cruise V2 wildlife. Sculpted custom lofts, ear surfaces,
// articulated trunk, animated jaw/tail/legs and water emergence. All targets use
// one reusable asset per actual protocol actor; no decorative fake photo targets.
import {createJungleArtKit,seededRandom} from './scenery-v2-helpers.js';
const TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const palettes=new WeakMap();
function palette(K){
 if(palettes.has(K))return palettes.get(K);
 const B=globalThis.BABYLON,scene=K.root.getScene(),m=(n,h,s=.08,e=0)=>K.material('wildlife-a-'+n,h,s,e),tex=n=>{const t=K.ownTexture(new B.Texture(new URL('./materials/'+n+'.webp',import.meta.url).href,scene));t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=K.low?2:4;return t;};
 const hide=tex('v2-hide'),scales=tex('v2-reptile');
 const p={elephant:m('elephant-skin','#a0aaa7',.065),ear:m('elephant-ear-inner','#b9908c',.035),elephantDark:m('elephant-fold','#89928f',.04),elephantLight:m('elephant-highlight','#c7cdca',.07),
  hippo:m('hippopotamus-skin','#b7a3b1',.16),hippoLight:m('hippo-muzzle','#c0a9a9',.09),hippoDark:m('hippo-skin-fold','#897a8c',.055),
  croc:m('crocodile-olive','#b6c288',.12),crocDark:m('reptile-armour','#818e58',.10),crocLight:m('crocodile-belly','#d1c78e',.07),crocStripe:m('reptile-dark-bands','#566944',.10),
  ivory:m('ivory','#ebd7aa',.07),nails:m('nails','#9c988d',.055),eyeWhite:m('eye-sclera','#fff2df',.30),iris:m('deep-brown-iris','#5e4028',.37),irisGold:m('golden-reptile-iris','#d6a346',.36),pupil:m('shiny-black-pupil','#211b1b',.66),
  mouth:m('mouth-inner','#6b4547',.025),tongue:m('tongue','#e5a29f',.07),nostril:m('nostril','#514b48',.07),dark:m('tail-bristles','#574c44',.08),foam:K.mat.foam};
 for(const k of ['elephant','ear','elephantDark','elephantLight','hippo','hippoLight','hippoDark'])p[k].diffuseTexture=hide;
 for(const k of ['croc','crocDark','crocLight','crocStripe'])p[k].diffuseTexture=scales;
 palettes.set(K,p);return p;
}
const cat=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
function loftX(K,name,knots,mat,parent,{steps=K.low?18:29,sides=K.low?14:24}={}){
 // Smooth connected body from artist-defined transverse ellipses: x,
 // vertical centre, y radius, z radius. Catmull-Rom avoids stacked
 // primitives and creates physically continuous contours.
 const positions=[],indices=[],uvs=[],colors=[];
 for(let i=0;i<=steps;i++){
  const u=i/steps*(knots.length-1),j=Math.min(knots.length-2,Math.floor(u)),f=u-j,a=knots[Math.max(0,j-1)],b=knots[j],c=knots[j+1],d=knots[Math.min(knots.length-1,j+2)],g=b.map((v,k)=>cat(a[k],v,c[k],d[k],f)),[x,y,ry,rz]=g;
  for(let k=0;k<=sides;k++){
   const a0=k/sides*TAU,cy=Math.cos(a0),cz=Math.sin(a0),sy=Math.max(.003,ry),sz=Math.max(.003,rz);
   positions.push(x,y+cy*sy,cz*sz);uvs.push(i/steps,k/sides);const tone=.86+.135*cy+.026*Math.sin(i*.7)*Math.sin(a0*3.);colors.push(tone,tone,tone,1);
   if(i&&k){const q=i*(sides+1)+k;indices.push(q-sides-2,q-1,q-sides-1,q-sides-1,q-1,q);}
  }
 }
 return K.custom(name,positions,indices,mat,parent,uvs,colors);
}
function loftY(K,name,knots,mat,parent,{steps=K.low?15:22,sides=K.low?13:20}={}){
 // Vertical sculpt with a joined, broad padded foot, shaped knee and shoulder;
 // no cylindrical leg plus separate ball-foot silhouettes.
 const positions=[],indices=[],uvs=[],colors=[];
 for(let i=0;i<=steps;i++){
  const u=i/steps*(knots.length-1),j=Math.min(knots.length-2,Math.floor(u)),f=u-j,a=knots[Math.max(0,j-1)],b=knots[j],c=knots[j+1],d=knots[Math.min(knots.length-1,j+2)],g=b.map((v,k)=>cat(a[k],v,c[k],d[k],f)),[y,xc,zc,rx,rz]=g;
  for(let k=0;k<=sides;k++){
   const angle=k/sides*TAU,cx=Math.cos(angle),cz=Math.sin(angle),sx=Math.max(.004,rx),sz=Math.max(.004,rz),tone=.80+.16*(i/steps)+.05*cx;
   positions.push(xc+cx*sx,y,zc+cz*sz);uvs.push(k/sides,i/steps);colors.push(tone,tone,tone,1);
   if(i&&k){const q=i*(sides+1)+k;indices.push(q-sides-2,q-sides-1,q-1,q-sides-1,q,q-1);}
  }
 }
 return K.custom(name,positions,indices,mat,parent,uvs,colors);
}
function bodyTube(K,name,path,radii,material,parent,sides=12){
 return K.tube(name,path,radii[0],material,parent,{radii,sides});
}
function eye(K,M,parent,x,y,z,side,s=1,{reptile=false,hippo=false}={}){
 const skin=hippo?M.hippoDark:reptile?M.crocDark:M.elephantDark;
 K.ellipsoid('soft eye socket ridge',x-.018*s,y+.002*s,z-side*.018*s,.218*s,.202*s,.117*s,skin,parent,12);
 K.ellipsoid('ivory eye',x,y,z+side*.025*s,.145*s,.136*s,.082*s,M.eyeWhite,parent,12);
 K.ellipsoid('iris',x+.021*s,y-.004*s,z+side*.061*s,.090*s,.108*s,.040*s,reptile?M.irisGold:M.iris,parent,12);
 K.ellipsoid(reptile?'vertical narrow pupil':'bright pupil',x+.030*s,y-.002*s,z+side*.082*s,(reptile?.032:.061)*s,(reptile?.089:.075)*s,.026*s,M.pupil,parent,10);
 K.ellipsoid('tiny eye highlight',x+.043*s,y+.025*s,z+side*.095*s,.022*s,.024*s,.013*s,M.eyeWhite,parent,7);
 const lid=K.ellipsoid('upper curved eyelid',x-.010*s,y+.071*s,z+side*.039*s,.185*s,.064*s,.09*s,reptile?M.crocDark:hippo?M.hippo:M.elephant,parent,10);lid.rotation.z=.16;
}
function smoothEar(K,M,parent,side){
 // Outward drooping fan, closed two-sided sculpt. Five contour rings
 // interpolate an anatomical ear outline from its raised centre to rolled edge.
 const n=K.low?24:40,contour=[[.08,.25],[.18,.53],[.09,.83],[-.20,1.04],[-.52,.94],[-.73,.63],[-.65,.26],[-.40,-.10],[-.10,-.16],[.12,.0]],
 pos=[],ix=[],uv=[],colors=[],rings=4;
 // local coords: x backward from head, y edge droops; z outward.
 for(let j=0;j<=rings;j++){
  const r=j/rings;
  for(let i=0;i<=n;i++){
   const a=i/n*(contour.length),k=Math.floor(a)%contour.length,f=a-Math.floor(a),u=contour[k],v=contour[(k+1)%contour.length],up=contour[(k-1+contour.length)%contour.length],vn=contour[(k+2)%contour.length],
    dx=cat(up[0],u[0],v[0],vn[0],f),dy=cat(up[1],u[1],v[1],vn[1],f);
   pos.push(-.11+r*dx,.10-r*dy+.22*r*Math.sin(i/n*TAU),side*(.055+.42*r-.09*r*r+.045*Math.sin(i/n*TAU)*r));
   uv.push(.5+Math.cos(i/n*TAU)*r*.5,.5+Math.sin(i/n*TAU)*r*.5);const tint=.87+.12*Math.sin(r*Math.PI);colors.push(tint,tint,tint,1);
   if(j&&i){const q=j*(n+1)+i;if(side>0)ix.push(q-n-2,q-1,q-n-1,q-n-1,q-1,q);else ix.push(q-n-2,q-n-1,q-1,q-n-1,q,q-1);}
  }
 }
 const outer=pos.slice(),outerUV=uv.slice(),outerColors=colors.slice(),outerIx=ix.slice(),offset=pos.length/3;
 for(let i=0;i<offset;i++){const j=Math.floor(i/(n+1)),r=j/rings;outer.push(pos[i*3],pos[i*3+1],pos[i*3+2]-side*(.036+.034*(1-r)));outerUV.push(uv[2*i],uv[2*i+1]);outerColors.push(.84,.84,.83,1);}
 for(let i=0;i<ix.length;i+=3)outerIx.push(ix[i]+offset,ix[i+2]+offset,ix[i+1]+offset);
 for(let i=0;i<n;i++){const j=rings*(n+1)+i;outerIx.push(j,j+offset,j+1,j+1,j+offset,j+1+offset);}
 const mesh=K.custom('thick sculpted elephant fan ear with joined rim',outer,outerIx,M.elephant,parent,outerUV,outerColors);mesh.material.backFaceCulling=false;mesh.material.twoSidedLighting=true;
 // The inset pink-grey inner face keeps the rim visible from the side.
 const inset=pos.map((v,k)=>k%3===0?-.11+(v+.11)*.83:k%3===1?.10+(v-.10)*.82:v+side*.016);
 K.custom('inner elephant ear softly textured inset',inset,ix,M.ear,parent,uv);M.ear.backFaceCulling=false;M.ear.twoSidedLighting=true;
 // Three subtle skin crease curves near the hinge.
 for(let i=0;i<3;i++)K.tube('wrinkled ear root crease',[[-.10-i*.04,.02,side*.09],[-.22-i*.04,-.16,side*(.19+i*.025)],[-.28-i*.05,-.38,side*(.23+i*.025)]],.011,M.elephantDark,parent,{sides:6});
}
function mergeStatic(K,node){
 const B=globalThis.BABYLON,buckets=new Map();
 if(node.metadata?.noMergeChildren)return;
 for(const q of node.getChildMeshes())if(q.parent===node&&q.material&&q.getTotalVertices()){
  const key=q.material.uniqueId+':'+q.getVerticesDataKinds().sort().join(',');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(q);
 }
 for(const a of buckets.values()){
  if(a.length<2)continue;const mat=a[0].material;for(const m of a){m.parent=null;m.computeWorldMatrix(true);}
  const q=B.Mesh.MergeMeshes(a,true,false,undefined,false,true);if(q){q.parent=node;q.material=mat;q.isPickable=false;q.receiveShadows=true;}else for(const m of a){if(!m.isDisposed())m.parent=node;}
 }
 // Merge each articulated group's own local meshes, preserving its transform
 // and child joints. Individually animated spray particles stay separate.
 for(const child of node.getChildTransformNodes(true))if(!(child instanceof B.AbstractMesh))mergeStatic(K,child);
}
function elephant(K,M,model,{variant='adult'}={}){
 const B=globalThis.BABYLON,scale=variant==='calf'?.57:1;
 // One continuous anatomically curved torso, neck, forehead and cheek
 // surface. The varying cross-sections include the shoulder hump, neck
 // narrowing, raised cranium and the soft lower jaw transition, so the
 // body and head meet without separate stacked shells.
 loftX(K,'continuous elephant body neck and rounded head',[
  [-1.23,1.29,.018,.018],[-1.15,1.30,.40,.36],[-.92,1.40,.66,.56],[-.58,1.47,.75,.65],[-.20,1.48,.79,.69],[.12,1.51,.79,.62],[.38,1.61,.71,.52],[.54,1.76,.64,.49],
  [.68,1.87,.58,.52],[.84,1.94,.52,.50],[1.00,1.92,.40,.40],[1.14,1.83,.27,.25],[1.23,1.77,.06,.075]
 ],M.elephant,model,{steps:K.low?32:46,sides:K.low?20:30});
 const legs=[];
 for(let front of [false,true])for(const side of [-1,1]){
  const x=front?.54:-.73,z=side*(front?.34:.36),leg=K.markDynamic(K.node('articulated continuous weight-bearing elephant leg',model));leg.position.set(x,1.28,z);
  const sw=side*.022;
  const knots=front?[
   [-1.27,.055,0,.025,.021],[-1.25,.047,0,.205,.177],[-1.19,.044,0,.241,.205],[-1.10,.018,0,.219,.183],[-.89,-.006,-sw,.184,.164],[-.61,-.034,-sw,.192,.169],[-.34,.01,sw,.225,.205],[-.08,.005,sw,.280,.242],[.21,-.02,sw,.303,.255],[.37,-.03,sw,.08,.075]
  ]:[
   [-1.27,-.015,0,.025,.021],[-1.25,-.013,0,.197,.170],[-1.18,-.009,0,.227,.199],[-1.08,-.055,sw,.205,.179],[-.82,-.035,sw,.182,.161],[-.56,.05,-sw,.218,.188],[-.26,-.06,sw,.253,.224],[.08,-.06,sw,.310,.277],[.32,-.01,sw,.316,.272],[.46,0,0,.06,.05]
  ];
  loftY(K,'sculpted elephant continuous foot ankle and muscular leg',knots,M.elephant,leg);
  const toeX=front?.255:.194;
  for(let j=0;j<3;j++){const zz=(j-1)*.112;K.ellipsoid('small muted elephant toenail',toeX-Math.abs(j-1)*.025,-1.195,zz,.070,.062,.060,M.nails,leg,8);}
  for(let j=0;j<2;j++)K.tube('soft bent elephant knee skin crease',[[.135,-.58-j*.048,-.10],[.186,-.60-j*.048,0],[.14,-.59-j*.048,.11]],.007,M.elephantDark,leg,{sides:5});
  legs.push(leg);
 }
 const ears=[];
 for(const side of [-1,1]){
  const ear=K.markDynamic(K.node('animating elephant ear',model));ear.position.set(.61,2.13,side*.36);smoothEar(K,M,ear,side);ear.scaling.set(1.03,1.12,1.18);ears.push(ear);
  eye(K,M,model,.965,2.055,side*.412,side,.87);
  if(variant!=='calf')bodyTube(K,'curved hand-sculpted ivory tusk',[[1.08,1.58,side*.19],[1.26,1.43,side*.22],[1.45,1.44,side*.24],[1.60,1.56,side*.22]],[.069,.058,.035,.005],M.ivory,model,12);
  K.tube('soft smile fold',[[.93,1.625,side*.206],[1.03,1.61,side*.177],[1.15,1.64,side*.14]],.018,M.elephantDark,model,{sides:7});
 }
 // A soft open smiling bathing mouth below the trunk, with a joined
 // lower lip and tongue. The cavity expands in the bathing pose only.
 const mouth=K.markDynamic(K.node('elephant expressive smiling mouth',model));mouth.position.set(1.085,1.61,0);
 K.ellipsoid('small gentle elephant open mouth',.031,0,0,.15,.206,.27,M.mouth,mouth,11);
 K.ellipsoid('rounded lower lip',.032,-.102,0,.165,.075,.29,M.elephant,mouth,11);
 K.ellipsoid('subtle little tongue',.087,-.057,0,.065,.062,.17,M.tongue,mouth,9);mouth.scaling.y=.24;
 const neckCrease=[[[.73,1.54,-.33],[.82,1.46,-.16],[.85,1.44,.05]],[[.70,1.50,.35],[.79,1.44,.20],[.84,1.43,.05]]];for(const pts of neckCrease)K.tube('soft neck skin fold',pts,.015,M.elephantDark,model,{sides:6});
 const tail=K.markDynamic(K.node('swishing elephant tail',model));tail.position.set(-1.12,1.35,0);
 bodyTube(K,'tapered elephant tail',[[0,.02,0],[-.18,-.20,0],[-.16,-.56,.04],[-.23,-.91,.08]],[.065,.049,.028,.018],M.elephant,tail,9);
 K.ellipsoid('dark tuft on tail',-.24,-.92,.08,.11,.18,.095,M.dark,tail,9);
 // Smooth trunk mesh with a continuous taper and moving water-spraying pose.
 const trunkRoot=K.markDynamic(K.node('articulated elephant trunk',model));
 const count=K.low?15:22,radii=Array.from({length:count+1},(_,i)=>.037+.165*Math.pow(1-i/count,.70));
 function pathFor(t,raised){
  const s=t*.001,pose=clamp(raised,0,1),base=[1.095,1.855,0],a=[1.27,1.69+.09*pose,0],b=[1.28+.10*pose,1.16+.24*pose,.019*Math.sin(s*1.4)],c=[1.40+.26*pose,.71+1.0*pose,.045*Math.sin(s*1.05)],d=[1.63+.07*pose,.55+1.72*pose,.066*Math.sin(s*.92)];
  const pts=[base,a,b,c,d],out=[];
  for(let i=0;i<=count;i++){const u=i/count*(pts.length-1),j=Math.min(pts.length-2,Math.floor(u)),f=u-j,A=pts[Math.max(0,j-1)],B0=pts[j],C=pts[j+1],D=pts[Math.min(pts.length-1,j+2)];out.push(K.V(...B0.map((v,k)=>cat(A[k],v,C[k],D[k],f))));}
  return out;
 }
 let lastPath=pathFor(0,0),trunk=B.MeshBuilder.CreateTube('continuous muscular elephant trunk',{path:lastPath,radiusFunction:(i)=>radii[i],tessellation:K.low?9:13,cap:B.Mesh.CAP_ALL,updatable:true},model.getScene());trunk.parent=trunkRoot;trunk.material=M.elephant;trunk.isPickable=false;trunk.receiveShadows=true;
 const tip=K.markDynamic(K.node('two small nostrils at articulated trunk tip',trunkRoot));
 K.ellipsoid('rounded trunk tip',0,0,0,.091,.094,.095,M.elephant,tip,10);
 for(const side of [-1,1])K.ellipsoid('trunk nostril',.034,0,side*.028,.022,.027,.024,M.nostril,tip,8);
 const spray=K.markDynamic(K.node('arc of bathing elephant spray',model)),droplets=[];spray.metadata={...spray.metadata,noMergeChildren:true};
 for(let j=0;j<(K.low?12:24);j++){const q=K.ellipsoid('tiny water spray droplet',0,0,0,.053,.085,.053,M.foam,spray,7);q.receiveShadows=false;droplets.push(q);}
 spray.setEnabled(false);
 mergeStatic(K,model);model.scaling.setAll(scale);
 return {height:2.48*scale,update(t,state={}){
  const s=t*.001,water=state.water===true||state.water===1,em=clamp(state.emerge??1,0,1),age=(state.ageMs??t)*.001,pose=water?(.73+.25*Math.sin(age*2.15)):.04+.12*(.5+.5*Math.sin(age*1.45));
  for(let i=0;i<ears.length;i++){const side=i===0?-1:1;ears[i].rotation.y=side*(.07+.14*Math.sin(s*2.4+i*.7));ears[i].rotation.x=side*.04*Math.sin(s*1.4);}
  tail.rotation.y=Math.sin(s*2.1)*.29;tail.rotation.z=Math.sin(s*1.22)*.08;
  if(!water)for(let i=0;i<legs.length;i++){legs[i].rotation.z=.035*Math.sin(s*1.65+i*Math.PI);legs[i].rotation.x=.018*Math.sin(s*1.21+i);}
  model.position.y=water?(-.94-.82*(1-em))*scale:-(1-em)*.24*scale;
  model.setEnabled(em>.015);lastPath=pathFor(t,pose);B.MeshBuilder.CreateTube('continuous muscular elephant trunk',{path:lastPath,radiusFunction:i=>radii[i],instance:trunk,cap:B.Mesh.CAP_ALL},model.getScene());
  const end=lastPath[count],before=lastPath[count-1],d=end.subtract(before);tip.position.copyFrom(end);tip.rotation.z=Math.atan2(d.y,d.x);tip.rotation.y=-Math.atan2(d.z,Math.hypot(d.x,d.y));
  mouth.scaling.y=water?.45+.55*pose:.22+.10*Math.sin(age*1.35);
  const spraying=water&&em>.70&&pose>.56;spray.setEnabled(spraying);
  if(spraying)for(let i=0;i<droplets.length;i++){const u=(age*1.50+i/droplets.length)%1,q=droplets[i],a=1.3+(.1*Math.sin(i*7));q.position.set(end.x+.18+u*a,end.y+.95*Math.sin(u*Math.PI)-u*.52,end.z+Math.sin(i*5.77)*.11*u);q.visibility=(1-u*.45);q.scaling.set(.053*(.75+u*.25),.085*(.85+u*.35),.053*(.75+u*.25));}
 }};
}
function hippo(K,M,model){
 loftX(K,'one-piece plump hippo torso neck and broad head',[
 [-1.08,.56,.018,.018],[-.96,.63,.31,.33],[-.72,.73,.47,.48],[-.32,.78,.53,.55],[.08,.75,.48,.51],[.38,.78,.41,.44],[.66,.88,.40,.40],[.92,.81,.35,.38],[1.12,.72,.30,.38],[1.24,.67,.025,.05]
 ],M.hippo,model,{steps:K.low?28:39,sides:K.low?19:27});
 // Segmented jaw pivot and broad muzzle with big rounded nostrils.
 const jaw=K.markDynamic(K.node('hippo animated lower jaw',model));jaw.position.set(.63,.59,0);
 loftX(K,'rounded broad hippo lower jaw',[[0,.02,.01,.01],[.13,.00,.15,.31],[.37,-.01,.15,.35],[.57,.02,.13,.31],[.68,.03,.01,.04]],M.hippoLight,jaw,{steps:12,sides:14});
 K.ellipsoid('deep hippo mouth interior',.32,.094,0,.55,.065,.56,M.mouth,jaw,12);
 K.ellipsoid('smooth little hippo tongue',.37,.125,0,.38,.057,.30,M.tongue,jaw,12);
 for(const side of [-1,1]){
  for(let i=0;i<2;i++){const q=K.ellipsoid('small ivory hippo front tooth',.47+i*.09,.16,side*(.20-i*.105),.089,.145,.085,M.ivory,jaw,9);q.rotation.z=-.10;}
  K.ellipsoid('upper hippo nose lobe',1.05,.79,side*.18,.39,.36,.39,M.hippoLight,model,15);
  K.ellipsoid('large soft hippo nostril',1.19,.905,side*.19,.106,.065,.09,M.nostril,model,11);
  K.ellipsoid('raised hippo eye brow',.75,1.13,side*.245,.33,.22,.28,M.hippo,model,12);
  eye(K,M,model,.78,1.14,side*.32,side,.60,{hippo:true});
 }
 const ears=[];
 for(const side of [-1,1]){
  const n=K.markDynamic(K.node('hippo twitching ear',model));n.position.set(.44,1.17,side*.29);
  const q=K.ellipsoid('round short hippo ear',0,.08,side*.03,.19,.28,.11,M.hippo,n,11);q.rotation.x=side*.36;
  K.ellipsoid('pink-grey hippo inner ear',.015,.10,side*.081,.13,.18,.05,M.hippoLight,n,9);ears.push(n);
 }
 for(const front of [false,true])for(const side of [-1,1]){
  const x=front?.34:-.60,z=side*.29;bodyTube(K,'stocky hippo leg',[[x,.56,z],[x-.023,.27,z],[x+.025,.10,z]],[.17,.135,.115],M.hippo,model,12);
  K.ellipsoid('short broad hippo foot',x+.06,.09,z,.31,.13,.25,M.hippo,model,10);
  for(let j=0;j<3;j++)K.ellipsoid('little hippo toe',x+.193,.07,z+(j-1)*.065,.048,.060,.051,M.nails,model,7);
 }
 const tail=K.markDynamic(K.node('hippo tail',model));tail.position.set(-.98,.67,0);bodyTube(K,'small tapered hippo tail',[[0,0,0],[-.16,-.12,0],[-.20,-.23,.05]],[.046,.029,.013],M.hippoDark,tail,8);
 mergeStatic(K,model);
 return {height:1.40,update(t,state={}){
  const s=t*.001,age=(state.ageMs??t)*.001,em=clamp(state.emerge??1,0,1),water=state.water===true||state.water===1;
  model.setEnabled(em>.015);model.position.y=water?-.46-.56*(1-em):-.21*(1-em);
  jaw.rotation.z=-(.06+.34*Math.pow(Math.max(0,Math.sin(age*1.75-.6)),3));tail.rotation.y=.24*Math.sin(s*3.1);ears.forEach((n,i)=>n.rotation.x=(i?1:-1)*(.10+.24*Math.pow(Math.max(0,Math.sin(age*3+i*.5)),5)));
 }};
}
function dorsalScute(K,M,parent,x,y,z,size=.12){
 // Four-point sculpted bony scute with asymmetric peak.
 const p=[x-size*.50,y,z-size*.57,x+size*.55,y,z-size*.55,x+size*.47,y,z+size*.55,x-size*.55,y,z+size*.56,x-size*.12,y+size*.45,z],ix=[0,1,4,1,2,4,2,3,4,3,0,4,0,3,1,1,3,2];
 return K.custom('raised crocodilian dorsal scute',p,ix,M.crocDark,parent,[0,0,1,0,1,1,0,1,.5,.5]);
}
function crocodile(K,M,model){
 loftX(K,'continuous armored crocodile body',[[-.56,.14,.028,.035],[-.43,.19,.13,.20],[-.20,.22,.19,.30],[.13,.21,.19,.29],[.39,.19,.15,.24],[.60,.18,.10,.15],[.68,.18,.015,.04]],M.croc,model,{steps:18,sides:20});
 const tail=K.markDynamic(K.node('sinuous crocodile tail root',model));tail.position.set(-.52,.13,0);
 loftX(K,'flattened tapered crocodile tail',[[-.95,-.004,.006,.006],[-.74,.018,.045,.061],[-.55,.015,.071,.10],[-.31,.018,.095,.145],[-.10,.025,.13,.18],[.04,.024,.11,.16]],M.croc,tail,{steps:20,sides:18});
 for(let i=0;i<8;i++){const x=-.85+i*.112,sz=.04+.04*i/7;dorsalScute(K,M,tail,x,.06+i*.012,0,sz);dorsalScute(K,M,tail,x,.047+i*.011,sz*.6,sz*.8);}
 for(let i=0;i<9;i++)for(const s of [-1,1])dorsalScute(K,M,model,-.41+i*.104,.36-.04*Math.abs(i-4)/4,s*.10,.11);
 // Long shovel-like jaw, eyes on ridges, nostrils near the tapered tip.
 loftX(K,'sculpted crocodile skull and upper snout',[[.24,.22,.02,.03],[.34,.24,.17,.21],[.54,.25,.16,.23],[.70,.23,.11,.18],[.88,.22,.083,.145],[1.10,.225,.07,.12],[1.19,.228,.025,.075],[1.21,.226,.004,.02]],M.croc,model,{steps:20,sides:18});
 const jaw=K.markDynamic(K.node('small animated crocodile lower jaw',model));jaw.position.set(.41,.19,0);
 loftX(K,'long pale lower crocodile jaw',[[0,0,.018,.13],[.12,-.025,.058,.21],[.35,-.023,.05,.17],[.58,-.020,.038,.135],[.76,-.009,.026,.095],[.80,-.009,.004,.02]],M.crocLight,jaw,{steps:14,sides:14});
 K.ellipsoid('dark interior of crocodile mouth',.38,.010,0,.64,.035,.22,M.mouth,jaw,10);
 for(const side of [-1,1]){
  for(let j=0;j<6;j++)K.cylinder('tiny visible ivory crocodile teeth',.24+j*.080,.041,side*(.157-j*.012),.049,.033,.001,M.ivory,jaw,7);
  K.ellipsoid('raised bony crocodile eye ridge',.48,.36,side*.15,.24,.20,.20,M.crocDark,model,12);
  eye(K,M,model,.51,.374,side*.217,side,.39,{reptile:true});
  K.ellipsoid('nostril ridge',1.09,.293,side*.071,.16,.082,.096,M.crocDark,model,10);
  K.ellipsoid('tiny crocodile nostril',1.13,.324,side*.072,.049,.025,.049,M.nostril,model,9);
 }
 const legs=[];
 for(const front of [false,true])for(const s of [-1,1]){
  const x=front?.35:-.33,leg=K.markDynamic(K.node('crocodile splayed articulated foot',model));leg.position.set(x,.12,s*.23);
  const pts=[[0,.04,0],[-.09,.02,s*.16],[.05,-.04,s*.28]];
  bodyTube(K,'small scaly crocodile bent leg',pts,[.070,.061,.036],M.croc,leg,9);
  K.ellipsoid('webbed reptile foot',.075,-.042,s*.285,.14,.050,.17,M.crocLight,leg,8);
  for(let j=0;j<4;j++)bodyTube(K,'individual crocodile toe',[[.07,-.035,s*.27],[.17+(j%2)*.018,-.044,s*(.24+j*.034)]],[.019,.007],M.crocLight,leg,5);
  legs.push(leg);
 }
 mergeStatic(K,model);
 return {height:.46,update(t,state={}){
  const s=t*.001,age=(state.ageMs??t)*.001,em=clamp(state.emerge??1,0,1),water=state.water===true||state.water===1;
  model.setEnabled(em>.02);model.position.y=water?-.055-.28*(1-em):-.13*(1-em);tail.rotation.y=.14*Math.sin(s*3.0)+.035*Math.sin(s*6.2);jaw.rotation.z=-.07-.14*Math.pow(Math.max(0,Math.sin(age*2.20)),3);
  legs.forEach((leg,j)=>leg.rotation.y=.19*Math.sin(s*4.3+j*Math.PI));
 }};
}
export function createWildlifeA(scene,species,{quality=1,id='a',variant='adult',kit=null}={}){
 const own=!kit,K=kit||createJungleArtKit(scene,{quality,name:'jungle-v2-wildlife-kit-a-'+id}),M=palette(K);
 const root=K.markDynamic(K.node('protocol actor '+species+' '+id)),model=K.markDynamic(K.node('animated original '+species+' sculpt',root));
 const s=String(species).toLowerCase();let actor;
 if(s==='elephant')actor=elephant(K,M,model,{variant});else if(s==='hippo'||s==='hippopotamus')actor=hippo(K,M,model);else if(s==='crocodile'||s==='croc')actor=crocodile(K,M,model);else{root.dispose(false,false);if(own)K.dispose();return null;}
 // Water displacement and gently spreading white highlights mark real
 // emerged water targets instead of making them look like floating toys.
 const B=globalThis.BABYLON,rippleRoot=K.markDynamic(K.node('animal water displacement',root)),rings=[];
 for(let i=0;i<2;i++){const q=B.MeshBuilder.CreateTorus('animated animal concentric ripple',{diameter:1,thickness:.017,tessellation:K.low?18:28},scene);q.parent=rippleRoot;q.material=M.foam;q.position.y=.018+i*.001;q.isPickable=false;q.receiveShadows=false;q.metadata={noShadow:true};rings.push(q);}
 rippleRoot.setEnabled(false);const ground=K.contactShadow(0,.016,0,s==='elephant'?1.24:s==='hippo'?1.0:1.1,s==='elephant'?.71:s==='hippo'?.63:.34,.35,root);ground.setEnabled(false);
 let disposed=false;
 return {root,height:actor.height,
  update(t,state={}){if(disposed)return;actor.update(t,state);const em=state.emerge??1,water=!!state.water&&em>.10;rippleRoot.setEnabled(water);ground.setEnabled(!state.water&&em>.12);ground.visibility=Math.min(1,em*1.25);if(water){const r=s==='elephant'?[1.70,1.08]:s==='hippo'?[1.42,.88]:[1.76,.55];for(let i=0;i<rings.length;i++){const u=(t*.00063+i/rings.length)%1,k=.73+u*.94;rings[i].scaling.set(r[0]*k,.58,r[1]*k);rings[i].visibility=(1-u)*Math.min(.62,em*.64);}}},
  shadowCasters:root.getChildMeshes().filter(m=>m.material!==M.foam&&m.receiveShadows),
  dispose(){if(disposed)return;disposed=true;if(own)K.dispose();else root.dispose(false,false);}
 };
}
function rockProp(K,model,radius,id){
 const r=seededRandom(String(id).split('').reduce((s,c)=>s+c.charCodeAt(0),720));const size=Math.max(.32,Number(radius)||.45);
 K.rock(0,size*.20,0,size,{height:.58,width:.98,depth:.80,seed:728+Math.floor(r()*2000),parent:model});
 if(size>.45){K.rock(size*.45,size*.16,size*.20,size*.38,{height:.65,width:1.0,depth:.94,seed:331+Math.floor(r()*420),parent:model});K.rock(-size*.39,size*.11,-size*.28,size*.31,{height:.55,seed:123+Math.floor(r()*440),parent:model});}
}
function canister(K,kind,model){
 const {mat}=K,red=kind==='fuel';
 if(red){
  // Rounded rectangular red fuel can, grip with open handle, locking cap
  // and embossed reinforcement cross. Profile readable from above.
  K.box('main red floating fuel can',0,.24,0,.36,.40,.23,mat.red,model);
  for(const s of [-1,1]){
   K.ellipsoid('rounded fuel can upper shoulder',s*.12,.43,0,.13,.11,.227,mat.red,model,10);
   K.box('raised fuel can side rim',s*.174,.24,-.124,.047,.35,.027,mat.woodDark,model);
  }
  for(const side of [-1,1]){
   const z=side*.124;
   K.tube('pressed diagonal reinforcement',[[ -.12,.13,z],[.11,.35,z]],.026,mat.red,model,{sides:6});
   K.tube('pressed diagonal reinforcement',[[ .12,.13,z],[-.11,.35,z]],.026,mat.red,model,{sides:6});
  }
  K.tube('open molded red pickup handle',[[-.08,.43,0],[-.08,.54,0],[.08,.54,0],[.105,.45,0]],.033,mat.red,model,{sides:9});
  K.cylinder('brass fuel can cap',.135,.46,0,.092,.105,.095,mat.brass,model,10);
 }else{
  K.cylinder('cream photographic film canister body',0,.245,0,.40,.32,.32,mat.cream,model,17);
  K.cylinder('dark photographic film spool lid',0,.47,0,.08,.37,.35,mat.iron,model,16);
  K.cylinder('lower film can metal rim',0,.065,0,.07,.35,.33,mat.brass,model,16);
  K.cylinder('dark printed film roll middle label',0,.25,0,.19,.328,.328,mat.woodDark,model,17);
  for(let j=0;j<9;j++){const a=j*TAU/9,x=.169*Math.cos(a),z=.169*Math.sin(a),q=K.box('film perforation motif',x,.25,z,.042,.07,.025,mat.cream,model,Math.PI/2-a);}
  K.cylinder('film spool golden central cap',0,.518,0,.033,.13,.12,mat.brass,model,12);
 }
}
export function createPropA(scene,kind,{quality=1,kit=null,id='prop',radius=null}={}){
 const own=!kit,K=kit||createJungleArtKit(scene,{quality,name:'jungle-v2-prop-kit-'+id}),B=globalThis.BABYLON,root=K.markDynamic(K.node('real protocol '+kind+' '+id)),model=K.markDynamic(K.node('original floating '+kind+' model',root)),s=String(kind).toLowerCase();
 if(s==='rock')rockProp(K,model,radius,id);else if(s==='fuel'||s==='film')canister(K,s,model);else{root.dispose(false,false);if(own)K.dispose();return null;}
 mergeStatic(K,model);if(s!=='rock')model.scaling.setAll(1.42);const ring=B.MeshBuilder.CreateTorus('subtle floating object wavelet',{diameter:s==='rock'?.55:.84,thickness:.017,tessellation:K.low?16:24},scene);ring.parent=root;ring.position.y=.022;ring.material=K.mat.foam;ring.isPickable=false;ring.receiveShadows=false;ring.metadata={noShadow:true};
 let disposed=false;
 return {root,height:s==='rock'?.65:.79,shadowCasters:root.getChildMeshes().filter(q=>q!==ring&&q.receiveShadows),update(t){
  if(disposed)return;const f=t*.001;
  if(s!=='rock'){model.position.y=.045*Math.sin(f*2.5+String(id).length);model.rotation.y=.35*Math.sin(f*.65)+.8;}
  const u=(f*.63+String(id).length*.13)%1,k=1+u*.62;ring.scaling.set(k,.7,k*.72);ring.visibility=(1-u)*.36;
 },dispose(){if(disposed)return;disposed=true;if(own)K.dispose();else root.dispose(false,false);}};
}
