// Authored, articulated park mascot costumes. No downloaded geometry or
// imagery. Smooth lofted cloth shells, molded face masks, tailored details and
// joint-local material batches keep the walk-around actors practical on mobile.
const PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v);};
const lerp=(a,b,t)=>a+(b-a)*t;
export function makeCostumeMaterials(scene){
 const B=BABYLON,colors={plush:"#14161c",black:"#191b22",blackTrim:"#2d303a",blackSeam:"#42434a",face:"#f3d0a5",white:"#fff9ed",eyeWhite:"#fffefa",cream:"#f2e6d3",red:"#d02a33",redTrim:"#921d30",redLight:"#e94b58",yellow:"#f7bc32",yellowTrim:"#b68a24",blue:"#286cb3",blueTrim:"#224b81",orange:"#f2aa30",orangeTrim:"#ba7628",mouth:"#4d1c23",tongue:"#e36e76",pupil:"#101115",iris:"#286b9a",gold:"#d6ac47",seamWhite:"#c9c0ae"};
 const out={},fabric=new Set(["plush","black","blackTrim","blackSeam","white","cream","red","redTrim","redLight","blue","blueTrim","yellow","yellowTrim","orange","orangeTrim","gold","seamWhite"]);
 // Tiny woven normal texture generated entirely in code: no extra GETs,
 // no image licensing or Canvas requirement. Keep the effect restrained.
 const N=64,pixels=new Uint8Array(N*N*4);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const idx=(y*N+x)*4,f=Math.sin(x*PI/2)*Math.cos(y*PI/4),g=Math.sin(y*PI/2)*Math.cos(x*PI/4),noise=Math.sin(x*12.9898+y*78.233)*43758.5453;
  pixels[idx]=clamp(128+Math.round(f*18+(noise-Math.floor(noise)-.5)*5),0,255);
  pixels[idx+1]=clamp(128+Math.round(g*18),0,255);pixels[idx+2]=252;pixels[idx+3]=255;
 }
 let weave=null;
 try{weave=B.RawTexture.CreateRGBATexture(pixels,N,N,scene,false,false,B.Texture.BILINEAR_SAMPLINGMODE);weave.name="meet-fabric-normal";weave.uScale=7;weave.vScale=7;weave.level=.18;weave.wrapU=weave.wrapV=B.Texture.WRAP_ADDRESSMODE;}catch(_){}
 for(const [name,color] of Object.entries(colors)){
  const m=new B.StandardMaterial("costume-"+name,scene);m.diffuseColor=B.Color3.FromHexString(color);m.specularColor.set(.045,.045,.045);m.specularPower=20;
  if(name==="pupil"){m.specularColor.set(.19,.19,.19);m.specularPower=55;}
  if(name==="eyeWhite"||name==="iris"){m.specularColor.set(.12,.12,.12);m.specularPower=40;}
  if(name==="face"||name==="orangeTrim"){m.specularColor.set(.09,.09,.09);m.specularPower=34;}
  if(name==="red"||name==="blue"||name==="yellow"){m.specularColor.set(.13,.13,.13);m.specularPower=36;}
  if(fabric.has(name)&&weave)m.bumpTexture=weave;
  // Loft/patch authors supply explicit normals; two-sided geometry avoids
  // paper-thin tailored accents disappearing at oblique camera angles.
  m.backFaceCulling=false;out[name]=m;
 }
 return out;
}
function catmull(points,steps=4){
 const result=[],n=points.length;
 for(let i=0;i<n;i++){
  const a=points[(i+n-1)%n],b=points[i],c=points[(i+1)%n],d=points[(i+2)%n];
  for(let j=0;j<steps;j++){const t=j/steps,t2=t*t,t3=t2*t;result.push(b.map((v,k)=>.5*((2*v)+(-a[k]+c[k])*t+(2*a[k]-5*v+4*c[k]-d[k])*t2+(-a[k]+3*v-3*c[k]+d[k])*t3)));}
 }
 return result;
}
export function buildCostumeActor(scene,g,mats){
 const compact=!!globalThis.window?.matchMedia?.("(pointer: coarse)")?.matches;
 const detail=n=>compact?Math.max(5,Math.round(n*.62)):n;
 const B=BABYLON,V=B.Vector3,root=new B.TransformNode("meet-"+g.id,scene),joints=[],groups=new Map(),meshes=[];
 let serial=0;
 function pivot(name,parent,x,y,z){const p=new B.TransformNode("costume-"+g.id+"-"+name,scene);p.parent=parent;joints.push({p,x,y,z});return p;}
 // All pivots stay at the origin until batch creation completes. Merging
 // then bakes geometry in joint-local rather than world space.
 const torso=pivot("torso",root,0,1.25,0);
 const duck=g.id==="donald",minnie=g.id==="minnie";
 const neck=pivot("head",torso,0,duck?.76:1.10,0);
 const shoulderY=duck?.43:.87,arms=[],feet=[pivot("left-step",root,0,0,0),pivot("right-step",root,0,0,0)];
 for(const side of [-1,1]){
  const upper=pivot(side<0?"left-shoulder":"right-shoulder",torso,side*(duck?.44:.43),shoulderY,0);
  const lower=pivot(side<0?"left-elbow":"right-elbow",upper,0,duck?-.36:-.40,0);
  const hand=pivot(side<0?"left-wrist":"right-wrist",lower,0,duck?-.35:-.38,.025);
  arms.push({side,upper,lower,hand});
 }
 function add(m,material,parent){
  m.parent=parent;m.material=mats[material];m.isPickable=false;
  const key=parent.uniqueId+":"+material;if(!groups.has(key))groups.set(key,{parent,material,parts:[]});groups.get(key).parts.push(m);return m;
 }
 function ell(parent,mat,x,y,z,w,h,d,rz=0,rx=0,ry=0,segments=10){
  const m=B.MeshBuilder.CreateSphere("costume-shape-"+serial++,{diameter:1,segments:detail(segments>=22?segments:Math.max(6,Math.round(segments*.86)))},scene);
  m.position.set(x,y,z);m.scaling.set(w,h,d);m.rotation.set(rx,ry,rz);return add(m,mat,parent);
 }
 function raw(parent,mat,positions,indices,normals,uvs){
  const m=new B.Mesh("costume-sculpt-"+serial++,scene),v=new B.VertexData();
  if(!normals){normals=[];B.VertexData.ComputeNormals(positions,indices,normals);}
  v.positions=positions;v.indices=indices;v.normals=normals;v.uvs=uvs;v.applyToMesh(m);return add(m,mat,parent);
 }
 // Ring loft around Y: explicit outward normals approximate varying tapered
 // sections. Rings are [y,rx,rz,cx=0,cz=0], allowing asymmetric cloth shells.
 function loft(parent,mat,rings,{sides=24,folds=0}={}){
  sides=detail(sides);
  const p=[],n=[],uv=[],ix=[];
  for(let j=0;j<rings.length;j++){
   const [y,rx,rz,cx=0,cz=0]=rings[j],prev=rings[Math.max(0,j-1)],next=rings[Math.min(rings.length-1,j+1)];
   const dy=next[0]-prev[0]||1,drx=(next[1]-prev[1])/dy,drz=(next[2]-prev[2])/dy;
   for(let i=0;i<=sides;i++){
    const a=i*TAU/sides,s=Math.sin(a),c=Math.cos(a),f=1+folds*Math.cos(a*8+.36*j)*(j===0||j===rings.length-1?.65:1);
    p.push(cx+s*rx*f,y,cz+c*rz*f);const nx=s/(rx||.001),nz=c/(rz||.001),ny=-(s*s*drx/(rx||.001)+c*c*drz/(rz||.001)),l=Math.hypot(nx,ny,nz)||1;
    n.push(nx/l,ny/l,nz/l);uv.push(i/sides,j/(rings.length-1));
   }
  }
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<sides;i++){const a=j*(sides+1)+i,b=a+sides+1;ix.push(a,a+1,b,a+1,b+1,b);}
  return raw(parent,mat,p,ix,n,uv);
 }
 // Longitudinal shoe/bill: smooth cross-sections along Z.
 function longitudinal(parent,mat,sections,sides=24){
  sides=detail(sides);
  const p=[],uv=[],ix=[],n=[];
  for(let j=0;j<sections.length;j++){
   const [z,rx,ry,cy,cx=0]=sections[j],prev=sections[Math.max(0,j-1)],next=sections[Math.min(sections.length-1,j+1)],dz=next[0]-prev[0]||1,dx=(next[1]-prev[1])/dz,dy=(next[2]-prev[2])/dz;
   for(let i=0;i<=sides;i++){const a=i*TAU/sides,s=Math.sin(a),c=Math.cos(a);p.push(cx+s*rx,cy+c*ry,z);const nx=s/(rx||.001),ny=c/(ry||.001),nz=-(s*s*dx/(rx||.001)+c*c*dy/(ry||.001)),l=Math.hypot(nx,ny,nz)||1;n.push(nx/l,ny/l,nz/l);uv.push(i/sides,j/(sections.length-1));}
  }
  for(let j=0;j<sections.length-1;j++)for(let i=0;i<sides;i++){const a=j*(sides+1)+i,b=a+sides+1;ix.push(a,b,a+1,a+1,b,b+1);}
  return raw(parent,mat,p,ix,n,uv);
 }
 function line(parent,mat,points,r=.013,tess=6){
  if(points.length<2)return;
  const m=B.MeshBuilder.CreateTube("costume-seam-"+serial++,{path:points.map(x=>new V(...x)),radius:r,tessellation:detail(tess),cap:B.Mesh.CAP_ALL},scene);return add(m,mat,parent);
 }
 function patch(parent,mat,boundary,center,surface,offset=.008,steps=4,rings=5){
  steps=compact?Math.max(2,steps-2):Math.max(2,steps-1);rings=compact?Math.max(3,Math.round(rings*.57)):Math.max(3,Math.round(rings*.80));
  const pts=catmull(boundary,steps),npts=pts.length,p=[],uv=[],ix=[];
  for(let j=0;j<=rings;j++){const t=j/rings;for(let i=0;i<npts;i++){
   const [x,y]=pts[i],u=lerp(center[0],x,t),v=lerp(center[1],y,t);
   p.push(u,v,surface(u,v)+offset);uv.push((u+1)/2,(v+1)/2);
  }}
  for(let j=0;j<rings;j++)for(let i=0;i<npts;i++){const a=j*npts+i,b=j*npts+(i+1)%npts,c=a+npts,d=b+npts;ix.push(a,b,c,b,d,c);}
  const normals=[];B.VertexData.ComputeNormals(p,ix,normals);
  let total=0;for(let i=2;i<normals.length;i+=3)total+=normals[i];
  if(total<0){for(let k=0;k<normals.length;k++)normals[k]=-normals[k];for(let k=0;k<ix.length;k+=3){const q=ix[k+1];ix[k+1]=ix[k+2];ix[k+2]=q;}}
  return raw(parent,mat,p,ix,normals,uv);
 }
 function bow(parent,mat,trim,x,y,z,s=1){
  // A sewn, flared fabric bow. Each gathered loop grows from the knot to
  // the squared rounded corner with top/bottom folds (not round balloons).
  for(const side of [-1,1]){
   const sections=[[.045,.062,.043],[.11,.087,.066],[.19,.129,.083],[.30,.165,.071],[.39,.151,.044],[.432,.119,.019],[.447,.011,.008]],p=[],uv=[],ix=[],sides=detail(22);
   for(let j=0;j<sections.length;j++){
    const [xx,ry,rz]=sections[j];
    for(let i=0;i<=sides;i++){
     const a=i*TAU/sides,fold=1+.055*Math.cos(a*4+.3*j);
     p.push(x+side*xx*s,y+(Math.sin(a)*ry*fold+.016*xx)*s,z+(Math.cos(a)*rz*fold-.040*xx)*s);
     uv.push(i/sides,j/(sections.length-1));
    }
   }
   for(let j=0;j<sections.length-1;j++)for(let i=0;i<sides;i++){const a=j*(sides+1)+i,b=a+sides+1;ix.push(a,b,a+1,a+1,b,b+1);}
   let n=[];B.VertexData.ComputeNormals(p,ix,n);
   if(n[(sides+1)*3+2]<0){n=n.map(v=>-v);for(let i=0;i<ix.length;i+=3){const j=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=j;}}
   raw(parent,mat,p,ix,n,uv);
   line(parent,trim,[[x+side*.09*s,y-.027*s,z+.063*s],[x+side*.19*s,y-.058*s,z+.047*s],[x+side*.32*s,y-.095*s,z+.038*s]],.007*s,7);
   line(parent,trim,[[x+side*.085*s,y+.024*s,z+.063*s],[x+side*.17*s,y+.062*s,z+.052*s],[x+side*.30*s,y+.104*s,z+.036*s]],.006*s,6);
  }
  ell(parent,trim,x,y,z+.039*s,.162*s,.216*s,.175*s,0,0,0,16);
  ell(parent,mat,x,y,z+.075*s,.144*s,.188*s,.125*s,0,0,0,15);
 }
 function shoe(side,isDuck){
  const step=feet[side<0?0:1];
  const x=side*(isDuck?.275:.30);
  const tint=isDuck?"orange":minnie?"yellow":"black",sole=isDuck?"orangeTrim":minnie?"yellowTrim":"blackTrim";
  const sec=(z,rx,ry,cy)=>[z,rx,ry,cy,x];
  longitudinal(step,sole,[sec(-.35,.035,.012,.035),sec(-.30,.23,.04,.055),sec(-.15,.31,.055,.07),sec(.2,isDuck?.36:.34,.06,.07),sec(.56,isDuck?.34:.31,.05,.065),sec(.69,.17,.035,.052),sec(.73,.01,.003,.045)],22);
  longitudinal(step,tint,[sec(-.35,.015,.014,.12),sec(-.28,.22,.13,.19),sec(-.10,.28,isDuck?.13:.21,isDuck?.19:.25),sec(.14,isDuck?.36:.30,isDuck?.14:.19,isDuck?.18:.24),sec(.41,isDuck?.365:.32,isDuck?.12:.17,isDuck?.17:.22),sec(.58,isDuck?.31:.255,.105,.18),sec(.69,.11,.045,.14),sec(.73,.006,.006,.12)],28);
  if(isDuck){
   // Sewn webbed-toe seams instead of separate floating fingers.
   for(const s of [-1,1])line(step,"orangeTrim",[[x+s*.10,.302,.28],[x+s*.13,.298,.41],[x+s*.13,.253,.55],[x+s*.10,.194,.65]],.010,5);
  }else{
   line(step,minnie?"yellowTrim":"blackSeam",[[x-.22,.31,.20],[x-.15,.39,.23],[x,.41,.24],[x+.15,.39,.23],[x+.22,.31,.20]],.014,7);
   if(minnie)bow(step,"red","redTrim",x,.40,.25,.58);
  }
 }
 function sleeve(a,isDuck){
  const {side,upper,lower,hand}=a;
  const skin=isDuck?"white":"plush",cuff=isDuck?"blueTrim":minnie?"redTrim":"blackTrim";
  const l=isDuck?.36:.40;
  loft(upper,skin,[[-l-.045,.107,.112],[-l+.045,.13,.135],[-.16,.145,.143],[.015,.14,.13],[.07,.07,.066]],{sides:18,folds:.012});
  if(isDuck){
   loft(upper,"blue",[[-.22,.143,.142],[-.12,.19,.18],[.03,.184,.166],[.10,.095,.10]],{sides:20,folds:.015});
   loft(upper,"white",[[-.235,.143,.144],[-.202,.152,.15],[-.183,.157,.151]],{sides:20});
  }else if(minnie){
   loft(upper,"red",[[-.26,.137,.136],[-.18,.195,.185],[-.05,.223,.204],[.035,.188,.176],[.085,.091,.085]],{sides:22,folds:.035});
   loft(upper,"cream",[[-.273,.139,.141],[-.235,.156,.153],[-.216,.153,.15]],{sides:20});
   for(let j=0;j<4;j++){const t=j*TAU/4+.35;ell(upper,"white",Math.sin(t)*.182,-.083,Math.cos(t)*.172,.092,.10,.021,0,0,t,7);}
  }else{
   loft(upper,"black",[[-.32,.123,.126],[-.25,.144,.142],[-.09,.173,.161],[.035,.158,.146],[.084,.085,.08]],{sides:20,folds:.013});
  }
  loft(lower,skin,[[-.40,.09,.09],[-.32,.113,.117],[-.17,.12,.127],[-.035,.127,.13],[.055,.092,.09]],{sides:18,folds:.009});
  if(!isDuck){
   loft(lower,cuff,[[-.38,.111,.116],[-.34,.127,.128],[-.28,.128,.128],[-.25,.12,.12]],{sides:18});
   loft(lower,"white",[[-.39,.112,.115],[-.352,.122,.122],[-.337,.12,.12]],{sides:18});
  }
  if(isDuck){
   // Padded wing glove with tapered fingers forming a single soft end.
   loft(hand,"white",[[-.30,.025,.035],[-.24,.112,.078],[-.13,.16,.107],[-.05,.141,.10],[.025,.095,.088]],{sides:20});
   for(let j=-1;j<=1;j++)line(hand,"seamWhite",[[j*.063,-.12,.102],[j*.07,-.2,.078],[j*.054,-.238,.057]],.007,5);
  }else{
   ell(hand,"white",0,-.14,0,.347,.276,.255,0,0,0,18);
   for(let j=0;j<3;j++){const xx=(j-1)*.100;ell(hand,"white",xx,-.247+(j===1?0:.028),.012,.124,.205,.143,0,0,0,12);}
   ell(hand,"white",-side*.158,-.117,.035,.148,.235,.169,-side*.45,0,0,12);
   for(let j=-1;j<=1;j++)line(hand,"blackSeam",[[j*.068,-.071,.118],[j*.073,-.123,.137],[j*.071,-.168,.126]],.007,6);
   // Soft padded glove crease on the wrist and thumb join rather than
   // shiny hard segments; a restrained seam reads at photo distance.
   line(hand,"seamWhite",[[-.105,-.050,.099],[0,-.044,.122],[.105,-.050,.099]],.0065,5);
  }
 }
 function skirtRadius(y,a){
  const r=0.34+(1.57-y)*.55;return r*(1+.045*Math.cos(a*9+.28*(1.57-y)));
 }
 function skirtDot(theta,y,r=.075){
  // Flattened appliqué lies directly on the actual folded skirt surface.
  const p=[],uv=[],ix=[],steps=compact?10:14;
  for(let j=0;j<=1;j++)for(let i=0;i<=steps;i++){
   const a=i*TAU/steps,tt=theta+Math.cos(a)*r*j/Math.max(.32,skirtRadius(y,theta)),yy=y+Math.sin(a)*r*j,rr=skirtRadius(yy,tt)+.008;
   p.push(Math.sin(tt)*rr,yy-1.25,Math.cos(tt)*rr*.78);uv.push(.5+.5*Math.cos(a)*j,.5+.5*Math.sin(a)*j);
  }
  for(let i=0;i<steps;i++){const a=i,b=steps+1+i;ix.push(a,b,b+1);}
  const n=[];B.VertexData.ComputeNormals(p,ix,n);
  // Front normals depend on theta orientation; choose outward consistently.
  const k=(steps+1)*3;if(n[k]*Math.sin(theta)+n[k+2]*Math.cos(theta)<0)for(let i=0;i<n.length;i++)n[i]=-n[i];
  raw(torso,"white",p,ix,n,uv);
 }
 function mouseBody(){
  for(const side of [-1,1]){
   shoe(side,false);
   const x=side*.255;
   if(minnie)loft(feet[side<0?0:1],"plush",[[.28,.112,.111,x,.01],[.43,.139,.142,x,0],[.72,.151,.15,x,0],[.98,.152,.153,x,0],[1.24,.142,.143,x,0]],{sides:22,folds:.012});
  }
  if(minnie){
   // Full bell skirt, sculpted skirt panels and a contrasting petticoat rim.
   const p=[],n=[],uv=[],ix=[],sides=compact?36:52,ys=[.98,1.03,1.10,1.20,1.35,1.49,1.60];
   for(let j=0;j<ys.length;j++)for(let i=0;i<=sides;i++){
    const a=i*TAU/sides,y=ys[j],rr=skirtRadius(y,a),hem=(j===0?.052*Math.cos(a*9):j===1?.024*Math.cos(a*9):0);
    p.push(Math.sin(a)*rr,y-1.25+hem,Math.cos(a)*rr*.78);const nx=Math.sin(a),nz=Math.cos(a)/.78,ny=.48,l=Math.hypot(nx,nz,ny);n.push(nx/l,ny/l,nz/l);uv.push(i/sides,j/(ys.length-1));
   }
   for(let j=0;j<ys.length-1;j++)for(let i=0;i<sides;i++){const a=j*(sides+1)+i,b=a+sides+1;ix.push(a,a+1,b,a+1,b+1,b);}
   raw(torso,"red",p,ix,n,uv);
   for(let j=0;j<3;j++)for(let k=0;k<10;k++)skirtDot((k+.5*(j%2))*TAU/10,1.115+j*.174,.067+j*.005);
   loft(torso,"cream",[[-.313,.608,.468],[-.29,.628,.484],[-.266,.614,.475],[-.241,.599,.463]],{sides:54,folds:.025});
   loft(torso,"redTrim",[[.30,.35,.27],[.35,.365,.279],[.41,.36,.274],[.435,.35,.27]],{sides:32,folds:.014});
   loft(torso,"red",[[.405,.343,.261],[.48,.35,.273],[.62,.40,.286],[.77,.43,.279],[.87,.39,.25],[.98,.25,.207],[1.025,.15,.15]],{sides:32,folds:.015});
   // White Peter Pan collar, narrow waist sash and polka-dot bodice.
   // Neck sleeve is parented to the head swivel, penetrating both the
   // coat/dress collar and the hood even at the limits of the dance tilt.
   // Three original rings keep the exact existing tessellation budget.
   loft(neck,"plush",[[-.195,.137,.135,0,.005],[-.055,.185,.178,0,.006],[.135,.241,.216,0,.006]],{sides:24});
   const bodice=(x,y)=>.280*Math.sqrt(Math.max(.025,1-(x/.427)**2))-.034*Math.max(0,(y-.78)/.20);
   for(const side of [-1,1]){
    patch(torso,"cream",[[0,.94],[side*.13,.943],[side*.27,.853],[side*.26,.805],[side*.17,.782],[side*.067,.794],[0,.835]],[side*.128,.856],bodice,.019,4,7);
   }
   loft(torso,"cream",[[.349,.362,.279],[.372,.370,.285],[.408,.365,.281],[.423,.357,.273]],{sides:42,folds:.012});
   for(const y of [.49,.63,.75])for(const x of [-.19,.0,.19]){
    if(Math.abs(x)<.001&&y>.6)continue;
    const pts=Array.from({length:16},(_,i)=>[x+.043*Math.sin(i*TAU/16),y+.043*Math.cos(i*TAU/16)]);
    patch(torso,"white",pts,[x,y],bodice,.014,2,4);
   }
   for(const y of [.53,.64,.735])ell(torso,"cream",0,y,bodice(0,y)+.016,.044,.044,.025,0,0,0,9);
   line(torso,"redTrim",[[0,.42,.275],[0,.64,.286],[0,.77,.282]],.009,5);
   for(const side of [-1,1])line(torso,"redTrim",[[side*.19,.43,.251],[side*.24,.61,.238],[side*.28,.77,.208]],.009,5);
  }else{
   // Mickey's classic formal park costume: red high-waisted trousers and
   // a dark tailored tailcoat with a cream shirt front and gold bow tie.
   for(const side of [-1,1]){
    const x=side*.227;
    loft(feet[side<0?0:1],"red",[[.24,.134,.145,x,.014],[.32,.174,.161,x,.012],[.43,.166,.172,x,.01],[.58,.18,.174,x,0],[.73,.177,.191,x,0],[.90,.194,.212,x,0],[1.05,.216,.248,x,0],[1.21,.238,.279,x,0],[1.39,.212,.251,x,0],[1.52,.145,.17,x,0]],{sides:32,folds:.028});
    // Trouser crease and slightly gathered hem of the real walk-around suit.
    line(feet[side<0?0:1],"redTrim",[[x,.37,.174],[x,.62,.181],[x,.84,.202],[x,.99,.247],[x,1.10,.270]],.006,7);
    loft(feet[side<0?0:1],"redTrim",[[.249,.137,.148,x,.014],[.279,.160,.159,x,.013],[.302,.17,.165,x,.013]],{sides:28});
   }
   loft(torso,"red",[[.05,.44,.303],[.23,.46,.293],[.33,.412,.27],[.39,.36,.26]],{sides:32,folds:.007});
   for(const s of [-1,1]){
    ell(torso,"cream",s*.211,.245,.285,.159,.206,.053,0,0,0,12);
    for(let j=0;j<2;j++)ell(torso,"seamWhite",s*.211+(j-.5)*.039,.245,.315,.020,.021,.012,0,0,0,5);
   }
   loft(torso,"black",[[.32,.35,.266],[.44,.381,.277],[.62,.389,.274],[.78,.435,.276],[.89,.405,.258],[1.00,.26,.195],[1.055,.15,.131]],{sides:32,folds:.012});
   loft(neck,"plush",[[-.195,.137,.135,0,.005],[-.055,.185,.178,0,.006],[.135,.241,.216,0,.006]],{sides:20});
   // Shirt bib follows the front shell rather than overlaying a box.
   const bibSurface=(x,y)=>.273*Math.sqrt(Math.max(.01,1-(x/.435)**2))+.01;
   patch(torso,"cream",[[-.22,.92],[0,1.015],[.22,.92],[.16,.65],[.08,.49],[0,.46],[-.08,.49],[-.16,.65]],[0,.75],bibSurface,.012,4,4);
   for(const side of [-1,1]){
    patch(torso,"blackTrim",[[side*.18,.94],[side*.365,.84],[side*.22,.77],[side*.30,.69],[side*.08,.47],[side*.105,.70]],[side*.20,.76],bibSurface,.018,3,3);
    line(torso,"blackSeam",[[side*.21,.93,.24],[side*.27,.79,.228],[side*.08,.53,.291]],.009,5);
   }
   bow(torso,"yellow","yellowTrim",0,.91,.297,.62);
   for(const y of [.58,.70])ell(torso,"blackTrim",0,y,.301,.045,.045,.018,0,0,0,6);
   // Short coat tails appear from the back and land either side of the waist.
   for(const side of [-1,1])loft(torso,"black",[[-.20,.065,.06,side*.16,-.21],[-.14,.14,.095,side*.17,-.22],[.1,.18,.11,side*.16,-.23],[.36,.2,.13,side*.17,-.18]],{sides:20,folds:.01});
  }
  for(const a of arms)sleeve(a,false);
 }
 function mouseHead(){
  // A single dimensioned hood, a sculptural face mask and low-relief eyes.
  // The silhouette follows the actual costume (not human proportions).
  ell(neck,"plush",0,.535,-.015,1.34,1.29,1.115,0,0,0,32);
  for(const side of [-1,1]){
   ell(neck,"plush",side*.59,1.072,-.045,.773,.755,.218,0,0,side*.13,24);
   // Barely raised, same-colour cloth welt along the perimeter, not a contrasting disc.
   line(neck,"blackTrim",Array.from({length:35},(_,i)=>{
    const a=i*TAU/34;return [side*.59+.362*Math.sin(a),1.072+.352*Math.cos(a),.014];
   }),.007,6);
  }
  const shell=(x,y)=>-.015+.5575*Math.sqrt(Math.max(.003,1-(x/.67)**2-((y-.535)/.645)**2));
  // Separate the full, convex snout from the rounded cheek pads with a
  // continuous sculpt: soft nasolabial curvature without glued-on balls.
  const mask=(x,y)=>shell(x,y)+.21*Math.exp(-((x/.46)**2+((y-.405)/.22)**2))+
    .155*Math.exp(-(((Math.abs(x)-.33)/.20)**2+((y-.36)/.20)**2))-
    .016*Math.exp(-((x/.25)**2+((y-.16)/.09)**2));
  const contour=[[0,.962],[-.14,1.067],[-.325,1.06],[-.472,.932],[-.50,.744],
   [-.47,.58],[-.56,.49],[-.62,.382],[-.59,.231],[-.475,.112],[-.30,.049],
   [0,.022],[.30,.049],[.475,.112],[.59,.231],[.62,.382],[.56,.49],[.47,.58],
   [.50,.744],[.472,.932],[.325,1.06],[.14,1.067]];
  patch(neck,"face",contour,[0,.52],mask,.016,7,16);
  // Tall rounded eye whites curve with the moulded mask. This avoids the
  // detached googly-eye silhouette and excessive black eyeliner.
  const oval=(cx,cy,rx,ry,tilt=0)=>Array.from({length:16},(_,i)=>{
   const a=i*TAU/16,x=rx*Math.sin(a),y=ry*Math.cos(a);return [cx+x*Math.cos(tilt)-y*Math.sin(tilt),cy+x*Math.sin(tilt)+y*Math.cos(tilt)];
  });
  for(const side of [-1,1]){
   const x=side*.157,y=.731,rx=.129,ry=.185;
   const eyeSurface=(xx,yy)=>mask(xx,yy)+.025+.051*Math.sqrt(Math.max(0,1-((xx-x)/rx)**2-((yy-y)/ry)**2));
   patch(neck,"blackSeam",oval(x,y,rx+.003,ry+.004,side*.06),[x,y],mask,.022,3,7);
   patch(neck,"eyeWhite",oval(x,y,rx,ry,side*.06),[x,y],eyeSurface,.003,4,9);
   const px=side*.141,py=y-.033,prx=.063,pry=.127;
   const pupilSurface=(xx,yy)=>eyeSurface(xx,yy)+.006+.014*Math.sqrt(Math.max(0,1-((xx-px)/prx)**2-((yy-py)/pry)**2));
   patch(neck,"pupil",oval(px,py,prx,pry,side*.025),[px,py],pupilSurface,.001,3,7);
   // Small catchlights, projected on the front of the eyes.
   patch(neck,"eyeWhite",oval(px-.018,py+.043,.019,.030),[px-.018,py+.043],pupilSurface,.004,2,4);
   line(neck,"blackSeam",[[side*.079,.962,mask(side*.079,.962)+.021],[side*.136,.994,mask(side*.136,.994)+.023],[side*.205,.997,mask(side*.205,.997)+.023],[side*.272,.965,mask(side*.272,.965)+.022]],.009,8);
   if(minnie){
    // Eyelashes extend from and follow the upper outer lid.
    for(let j=0;j<3;j++){
     const xx=side*(.248+.022*j),yy=.893-.035*j;
     line(neck,"plush",[[xx,yy,eyeSurface(xx,yy)+.005],[xx+side*.042,yy+.047,mask(xx,yy)+.037],[xx+side*(.072+.008*j),yy+.08,mask(xx,yy)+.026]],.012,7);
    }
   }
  }
  // The happy crescent wraps around the cheek pads, opening most in the
  // middle. A darker rounded commissure and raised lower lip read in profile.
  const width=.415;
  const mouthUpper=x=>.215+.133*Math.pow(Math.abs(x/width),1.85);
  const mouthLower=x=>.054+.294*Math.pow(Math.abs(x/width),2.5);
  function smileStrip(material,w,lower,upper,offset){
   const p=[],n=[],uv=[],ix=[],cols=compact?26:40,rows=compact?5:6,e=.0008;
   for(let i=0;i<=cols;i++){const x=-w+2*w*i/cols;for(let j=0;j<=rows;j++){
    const y=lerp(lower(x),upper(x),j/rows),z=mask(x,y)+offset;
    p.push(x,y,z);const dx=(mask(x+e,y)-mask(x-e,y))/(2*e),dy=(mask(x,y+e)-mask(x,y-e))/(2*e),l=Math.hypot(dx,dy,1);
    n.push(-dx/l,-dy/l,1/l);uv.push(i/cols,j/rows);
   }}
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const a=i*(rows+1)+j,b=a+rows+1;ix.push(a,b,a+1,a+1,b,b+1);}
   raw(neck,material,p,ix,n,uv);
  }
  smileStrip("mouth",width,mouthLower,mouthUpper,.037);
  smileStrip("tongue",.20,x=>mouthLower(x)+.012,x=>mouthLower(x)+.012+.078*(1-(x/.20)**2),.046);
  for(const side of [-1,1]){
   const x=side*.402,y=mouthUpper(x);
   line(neck,"mouth",[[x-side*.035,y-.011,mask(x-side*.035,y-.011)+.038],[x,y,mask(x,y)+.037],[x+side*.016,y+.025,mask(x+side*.016,y+.025)+.025]],.009,7);
  }
  // A black, softly tapered moulded nose anchored to a broader muzzle.
  const nz=mask(0,.455)+.065;
  ell(neck,"pupil",0,.455,nz,.366,.225,.264,0,-.08,0,24);
  if(minnie){
   // Full structured polka-dot bow, broader than the gap between ears.
   bow(neck,"red","redTrim",0,1.16,.205,1.50);
   const bowFront=(xx,yy)=>{
    const x=Math.abs(xx)/1.5,y=(yy-1.16)/1.5-.016*x;
    const sections=[[.045,.062,.043],[.11,.087,.066],[.19,.129,.083],[.30,.165,.071],[.39,.151,.044],[.432,.119,.019],[.447,.011,.008]];
    let i=1;while(i<sections.length-1&&x>sections[i][0])i++;
    const a=sections[i-1],b=sections[i],t=clamp((x-a[0])/(b[0]-a[0]),0,1);
    const ry=lerp(a[1],b[1],t),rz=lerp(a[2],b[2],t);
    return .205+1.5*(rz*Math.sqrt(Math.max(.01,1-(y/ry)**2))-.040*x);
   };
   for(const side of [-1,1])for(const [dx,dy] of [[.215,-.042],[.36,.107],[.43,-.102],[.55,.024]]){
    const x=side*dx,y=1.16+dy;
    patch(neck,"white",oval(x,y,.041,.043),[x,y],bowFront,.010,3,5);
   }
  }
 }
 function duckBody(){
  for(const side of [-1,1]){
   shoe(side,true);
   const x=side*.23;
   loft(feet[side<0?0:1],"orange",[[.20,.102,.103,x,0],[.31,.122,.108,x,0],[.55,.123,.12,x,0],[.65,.101,.105,x,0]],{sides:18});
  }
  // Padded white costume belly and tail, blue sailor tunic.
  loft(root,"white",[[.50,.27,.276],[.58,.403,.32],[.76,.49,.355],[.95,.53,.39],[1.11,.50,.369],[1.24,.465,.337],[1.37,.38,.29],[1.43,.25,.21]],{sides:32,folds:.008});
  ell(root,"white",0,.92,-.37,.67,.38,.67,-.04,.04,0,15);
  for(const s of [-1,1])ell(root,"white",s*.13,1.045,-.50,.32,.21,.32,s*.1,0,0,10);
  loft(torso,"blue",[[-.12,.448,.343],[-.06,.493,.361],[.10,.478,.35],[.23,.454,.322],[.42,.457,.302],[.53,.407,.268],[.63,.26,.215],[.7,.15,.14]],{sides:32,folds:.014});
  loft(torso,"blueTrim",[[-.10,.455,.349],[-.065,.496,.37],[-.043,.49,.369]],{sides:30});
  line(torso,"white",[[-.43,.54,.137],[-.32,.44,.234],[-.19,.36,.306],[0,.23,.337],[.19,.36,.306],[.32,.44,.234],[.43,.54,.137]],.025,7);
  line(torso,"blueTrim",[[-.36,.47,.19],[-.24,.36,.28],[0,.18,.341],[.24,.36,.28],[.36,.47,.19]],.014,6);
  line(torso,"white",[[-.36,.48,.195],[-.24,.375,.283],[0,.184,.346],[.24,.375,.283],[.36,.48,.195]],.013,7);
  // Square sailor scarf on the rear, trimmed along the edges.
  ell(torso,"blueTrim",0,.39,-.277,.705,.48,.11,0,0,0,12);
  line(torso,"white",[[-.34,.59,-.311],[-.34,.20,-.335],[.34,.20,-.335],[.34,.59,-.311]],.020,6);
  bow(torso,"red","redTrim",0,.42,.354,.78);
  for(const side of [-1,1])ell(torso,"white",side*.20,.095,.331,.09,.102,.036,0,0,side*.22,14);
  // The feathered neck stays attached to the turning head. Its lower
  // section goes well into the sailor collar, upper section into the head.
  loft(neck,"white",[[-.215,.158,.155,0,.008],[-.055,.215,.208,0,.012],[.145,.285,.261,0,.015]],{sides:20});
  for(const a of arms)sleeve(a,true);
 }
 function duckHead(){
  ell(neck,"white",0,.48,-.015,1.18,1.17,1.055,0,0,0,32);
  // Integrated oval eye masks and dark irises. The cheek and eye windows
  // are sculpted into the costume shell rather than protruding eyeballs.
  const face=(x,y)=>-.015+.5275*Math.sqrt(Math.max(.004,1-(x/.59)**2-((y-.48)/.585)**2));
  const oval=(cx,cy,rx,ry,angle=0)=>Array.from({length:18},(_,i)=>{
   const a=i*TAU/18,dx=rx*Math.sin(a),dy=ry*Math.cos(a);
   return [cx+dx*Math.cos(angle)-dy*Math.sin(angle),cy+dx*Math.sin(angle)+dy*Math.cos(angle)];
  });
  for(const side of [-1,1]){
   const x=side*.161,y=.668,rx=.149,ry=.259;
   const eyes=(xx,yy)=>face(xx,yy)+.012+.060*Math.sqrt(Math.max(0,1-((xx-x)/rx)**2-((yy-y)/ry)**2));
   patch(neck,"cream",oval(x,y,rx+.008,ry+.008,side*.03),[x,y],face,.013,3,8);
   patch(neck,"eyeWhite",oval(x,y,rx,ry,side*.03),[x,y],eyes,.003,4,10);
   const px=side*.128,py=y-.050,prx=.063,pry=.139;
   const pupils=(xx,yy)=>eyes(xx,yy)+.006+.018*Math.sqrt(Math.max(0,1-((xx-px)/prx)**2-((yy-py)/pry)**2));
   patch(neck,"iris",oval(px,py,prx+.004,pry+.006),[px,py],pupils,.001,3,8);
   patch(neck,"pupil",oval(px,py,prx*.80,pry*.92),[px,py],pupils,.004,3,8);
   patch(neck,"eyeWhite",oval(px-.016,py+.049,.017,.028),[px-.016,py+.049],pupils,.007,2,4);

  }
  // A continuous molded upper bill and lower bill, flattened and tapered
  // towards the tip. Real webbed-foot costume silhouette, not stacked balls.
  longitudinal(neck,"orange",[[.26,.045,.035,.333],[.35,.230,.104,.346],[.46,.385,.122,.326],[.57,.446,.111,.307],[.70,.448,.094,.291],[.83,.408,.073,.278],[.94,.296,.048,.273],[1.014,.10,.022,.272],[1.033,.008,.008,.271]],36);
  longitudinal(neck,"orange",[[.31,.055,.022,.227],[.43,.274,.056,.174],[.55,.389,.066,.105],[.70,.415,.084,.045],[.84,.364,.078,.057],[.95,.221,.041,.107],[1.014,.05,.018,.150]],34);
  longitudinal(neck,"mouth",[[.345,.06,.009,.247],[.47,.30,.043,.217],[.60,.404,.062,.173],[.72,.42,.078,.153],[.85,.364,.066,.166],[.965,.16,.038,.19],[1.019,.04,.008,.215]],32);
  longitudinal(neck,"tongue",[[.52,.08,.01,.119],[.66,.218,.025,.103],[.82,.218,.027,.113],[.92,.12,.017,.139],[.958,.02,.004,.157]],22);
  for(const side of [-1,1]){
   line(neck,"orangeTrim",[[side*.325,.254,.47],[side*.438,.245,.598],[side*.448,.235,.72],[side*.409,.231,.83],[side*.31,.241,.94],[side*.12,.25,1.022]],.010,7);
   ell(neck,"orangeTrim",side*.155,.415,.588,.057,.025,.044,0,0,side*.16,10);
  }
  // Soft blue sailor cap with stitched band, brim and black ribbon tail.
  loft(neck,"blueTrim",[[.935,.40,.317],[.98,.453,.357],[1.023,.444,.355],[1.045,.41,.32]],{sides:28});
  loft(neck,"blue",[[1.012,.43,.347],[1.06,.475,.36],[1.12,.449,.339],[1.22,.358,.272,.035,-.01],[1.31,.24,.19,.08,-.025],[1.35,.03,.04,.12,-.025]],{sides:30,folds:.02});
  line(neck,"blueTrim",Array.from({length:37},(_,i)=>[Math.sin(i*TAU/36)*.447,1.035,Math.cos(i*TAU/36)*.352]),.018,6);
  loft(neck,"black",[[.77,.027,.018,.34,-.38],[.86,.064,.025,.30,-.40],[1.03,.07,.026,.26,-.31],[1.05,.035,.022,.22,-.28]],{sides:12});
  loft(neck,"black",[[.72,.028,.018,.43,-.34],[.79,.067,.032,.38,-.35],[.95,.058,.022,.31,-.32],[1.04,.04,.022,.24,-.30]],{sides:12});
 }
 if(duck){duckBody();duckHead();}else{mouseBody();mouseHead();}
 // Bake only pieces sharing their intended joint and material. All joint
 // transforms are still neutral, so torso/head/elbow articulation is intact.
 for(const {parent,material,parts} of groups.values()){
  const merged=parts.length>1?B.Mesh.MergeMeshes(parts,true,true):parts[0];
  if(!merged)throw Error("Costume batch failed");
  merged.parent=parent;merged.material=mats[material];merged.isPickable=true;
  merged.name="meet-"+g.id+"-"+parent.name+"-"+material;merged.metadata={meetGreet:g.id};meshes.push(merged);
 }
 for(const {p,x,y,z} of joints)p.position.set(x,y,z);
 root.position.set(g.x,.10,g.z);root.rotation.y=g.yaw;root.scaling.setAll(.94);
 root.metadata={meetGreet:g.id,costume:true,detailPass:5};
 let phase=g.id==="minnie"?3.2:g.id==="donald"?6.1:0,poseTime=0,lastMode="";
 // Each encounter is choreographed in the actor's local facing coordinates.
 // The two foot groups step modestly inside the existing collision radius;
 // the world root and collision position never move.
 function updatePose(dt=0,{photo=false,mode="classic",time=null,capture=false,reduceMotion=false,player=null}={}){
  const step=clamp(Number.isFinite(dt)?dt:0,0,.10);
  const active=photo?mode:"idle",animated=!reduceMotion&&!capture;
  if(active!==lastMode){poseTime=0;lastMode=active;}
  if(animated)poseTime+=step;
  if(!photo&&!reduceMotion)phase+=step;
  const t=Number.isFinite(time)?time:poseTime;
  const moving=photo&&animated&&(mode==="dance"||mode==="wave"),dance=photo&&mode==="dance",wave=photo&&mode==="wave";
  const beat=dance?(moving?t*Math.PI*2*.82:Math.PI*.25):0;
  const sideStep=dance?Math.sin(beat):0,bounce=dance?Math.abs(Math.sin(beat))*.045:0;
  const breathe=reduceMotion||photo?0:Math.sin(phase*1.35);
  const weight=reduceMotion||photo?0:Math.sin(phase*.53);
  torso.position.set(dance?sideStep*.065:0,1.25+bounce,0);
  torso.rotation.set(dance?.036*Math.sin(beat*2):0,dance?.09*sideStep:0,dance?-.10*sideStep:weight*.028);
  torso.scaling.set(1,1+breathe*.008,1+breathe*.004);
  feet.forEach((foot,i)=>{const s=i?1:-1,lift=dance?Math.max(0,s*sideStep):0;
   foot.position.set(dance?s*.070*lift:0,dance?.065*lift:0,dance?.04*lift:0);
   foot.rotation.set(dance?-.035*lift:0,dance?s*.045*lift:0,0);
  });
  let localX=0,localZ=1;
  if(player){const dx=player.x-g.x,dz=player.z-g.z;localX=dx*Math.cos(g.yaw)-dz*Math.sin(g.yaw);localZ=dx*Math.sin(g.yaw)+dz*Math.cos(g.yaw);}
  const look=reduceMotion||photo?0:clamp(Math.atan2(localX,Math.max(.6,localZ)),-.28,.28)*.7;
  neck.rotation.set(dance?.04*Math.cos(beat):photo?-.020:.018*breathe,dance?.12*sideStep:look+(reduceMotion||photo?0:Math.sin(phase*.77)*.065),dance?.075*sideStep:photo?(minnie?-.060:duck?.038:.025):.046*weight);
  const guestLocalX=(g.poseX-g.x)*Math.cos(g.yaw)-(g.poseZ-g.z)*Math.sin(g.yaw);
  const poseSide=guestLocalX<0?1:-1;
  const cycle=((phase%10)+10)%10,signal=reduceMotion?0:ease((cycle-2.5)/.65)*ease((6.2-cycle)/.75);
  for(const a of arms){
   if(dance){
    const swing=Math.sin(beat+a.side*.9),pump=.5+.5*swing;
    a.upper.rotation.set(-.48-.35*pump,.03*a.side,a.side*(.60+.28*pump));
    a.lower.rotation.set(-.89-.22*pump,0,a.side*(.23+.20*Math.cos(beat)));
    a.hand.rotation.set(.10+.13*Math.sin(beat),0,a.side*.10);
    continue;
   }
   const raised=a.side===poseSide?(photo?1:signal):0;
   const sway=wave&&moving?Math.sin(t*6.4)*raised:photo||reduceMotion?0:Math.sin(phase*4.6)*raised;
   const friendly=photo&&mode==="classic"?(minnie?.58:duck?.62:.74):1;
   a.upper.rotation.set(lerp(.02,duck?-.38:-.26,raised),0,a.side*lerp(.14,1.39*friendly,raised));
   a.lower.rotation.set(lerp(-.16,-.52,raised),0,a.side*lerp(.14,.70+sway*.12,raised));
   a.hand.rotation.set(lerp(.03,.20,raised),a.side*lerp(0,-.25,raised),a.side*lerp(.015,.10+sway*.22,raised));
  }
 }
 updatePose(0);
 return {...g,root,meshes,updatePose,poseJoints:{torso,neck,arms,feet}};
}
