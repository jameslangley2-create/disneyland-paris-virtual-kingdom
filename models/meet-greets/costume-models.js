// Authored, articulated park mascot costumes. No downloaded geometry or
// imagery. Smooth lofted cloth shells, molded face masks, tailored details and
// joint-local material batches keep the walk-around actors practical on mobile.
const PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v);};
const lerp=(a,b,t)=>a+(b-a)*t;
export function makeCostumeMaterials(scene){
 const B=BABYLON,colors={plush:"#23252c",black:"#24262e",blackTrim:"#333641",blackSeam:"#454550",face:"#efd1a8",white:"#fff5e5",eyeWhite:"#fffdf3",cream:"#e7daca",red:"#bd263a",redTrim:"#8a2436",redLight:"#e84b58",yellow:"#e8b638",yellowTrim:"#b68a24",blue:"#285d9b",blueTrim:"#244674",orange:"#e8a33c",orangeTrim:"#b7772a",mouth:"#532d33",tongue:"#c86570",pupil:"#1a1a21",iris:"#286b9a",gold:"#d6ac47",seamWhite:"#c9c0ae"};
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
  if(name==="face"||name==="orangeTrim"){m.specularColor.set(.07,.07,.07);}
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
 const detail=n=>compact?Math.max(5,Math.round(n*.77)):n;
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
  const m=B.MeshBuilder.CreateSphere("costume-shape-"+serial++,{diameter:1,segments:detail(segments)},scene);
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
  steps=compact?Math.max(3,steps-1):steps;rings=compact?Math.max(3,rings-2):rings;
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
  // Sculpted, rounded fabric loops with a narrow gathered central knot.
  ell(parent,mat,x-.205*s,y,z,.49*s,.36*s,.17*s,.25,0,-.11,13);
  ell(parent,mat,x+.205*s,y,z,.49*s,.36*s,.17*s,-.25,0,.11,13);
  ell(parent,trim,x,y,z+.035*s,.17*s,.23*s,.21*s,0,0,0,10);
  for(const side of [-1,1])line(parent,trim,[[x+side*.10*s,y-.045*s,z+.086*s],[x+side*.205*s,y-.035*s,z+.089*s],[x+side*.31*s,y-.065*s,z+.066*s]],.011*s,5);
 }
 function shoe(side,isDuck){
  const step=feet[side<0?0:1];
  const x=side*(isDuck?.275:.30);
  const tint=isDuck?"orange":"yellow",sole=isDuck?"orangeTrim":"yellowTrim";
  const sec=(z,rx,ry,cy)=>[z,rx,ry,cy,x];
  longitudinal(step,sole,[sec(-.35,.035,.012,.035),sec(-.30,.23,.04,.055),sec(-.15,.31,.055,.07),sec(.2,isDuck?.36:.34,.06,.07),sec(.56,isDuck?.34:.31,.05,.065),sec(.69,.17,.035,.052),sec(.73,.01,.003,.045)],22);
  longitudinal(step,tint,[sec(-.35,.015,.014,.12),sec(-.28,.22,.13,.19),sec(-.10,.28,isDuck?.13:.21,isDuck?.19:.25),sec(.14,isDuck?.36:.30,isDuck?.14:.19,isDuck?.18:.24),sec(.41,isDuck?.365:.32,isDuck?.12:.17,isDuck?.17:.22),sec(.58,isDuck?.31:.255,.105,.18),sec(.69,.11,.045,.14),sec(.73,.006,.006,.12)],28);
  if(isDuck){
   // Sewn webbed-toe seams instead of separate floating fingers.
   for(const s of [-1,1])line(step,"orangeTrim",[[x+s*.10,.302,.28],[x+s*.13,.298,.41],[x+s*.13,.253,.55],[x+s*.10,.194,.65]],.010,5);
  }else{
   line(step,"yellowTrim",[[x-.22,.31,.20],[x-.15,.39,.23],[x,.41,.24],[x+.15,.39,.23],[x+.22,.31,.20]],.014,7);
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
   ell(hand,"white",0,-.135,0,.32,.255,.24,0,0,0,12);
   for(let j=0;j<4;j++){const xx=(j-1.5)*.076;ell(hand,"white",xx,-.245+(j===0||j===3?.028:0),.012,.098,.195,.112,0,0,0,8);}
   ell(hand,"white",-side*.142,-.117,.025,.13,.21,.15,-side*.45,0,0,9);
   for(let j=-1;j<=1;j++)line(hand,"seamWhite",[[j*.067,-.078,.114],[j*.075,-.135,.13],[j*.071,-.184,.111]],.0075,5);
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
  const p=[],uv=[],ix=[],steps=compact?12:16;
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
   loft(feet[side<0?0:1],"plush",[[.28,.106,.107,x,.01],[.43,.132,.136,x,0],[.72,.145,.146,x,0],[.98,.146,.15,x,0],[1.24,.142,.143,x,0]],{sides:18,folds:.012});
  }
  if(minnie){
   // Full bell skirt, sculpted skirt panels and a contrasting petticoat rim.
   const p=[],n=[],uv=[],ix=[],sides=compact?44:56,ys=[.98,1.03,1.10,1.20,1.35,1.49,1.60];
   for(let j=0;j<ys.length;j++)for(let i=0;i<=sides;i++){
    const a=i*TAU/sides,y=ys[j],rr=skirtRadius(y,a),hem=(j===0?.052*Math.cos(a*9):j===1?.024*Math.cos(a*9):0);
    p.push(Math.sin(a)*rr,y-1.25+hem,Math.cos(a)*rr*.78);const nx=Math.sin(a),nz=Math.cos(a)/.78,ny=.48,l=Math.hypot(nx,nz,ny);n.push(nx/l,ny/l,nz/l);uv.push(i/sides,j/(ys.length-1));
   }
   for(let j=0;j<ys.length-1;j++)for(let i=0;i<sides;i++){const a=j*(sides+1)+i,b=a+sides+1;ix.push(a,a+1,b,a+1,b+1,b);}
   raw(torso,"red",p,ix,n,uv);
   for(let j=0;j<3;j++)for(let k=0;k<10;k++)skirtDot((k+.5*(j%2))*TAU/10,1.115+j*.174,.067+j*.005);
   loft(torso,"cream",[[-.315,.647,.50],[-.285,.661,.52],[-.249,.652,.51],[-.227,.64,.50]],{sides:54,folds:.025});
   loft(torso,"redTrim",[[.30,.35,.27],[.35,.365,.279],[.41,.36,.274],[.435,.35,.27]],{sides:32,folds:.014});
   loft(torso,"red",[[.405,.343,.261],[.48,.35,.273],[.62,.40,.286],[.77,.43,.279],[.87,.39,.25],[.98,.25,.207],[1.025,.15,.15]],{sides:32,folds:.015});
   // Neck collar and small piping over the tailored shoulder.
   loft(torso,"plush",[[.995,.148,.152],[1.1,.157,.159],[1.16,.11,.11]],{sides:20});
   line(torso,"cream",[[-.23,.89,.18],[-.14,.82,.243],[0,.79,.267],[.14,.82,.243],[.23,.89,.18]],.022,7);
   line(torso,"redTrim",[[0,.42,.275],[0,.64,.286],[0,.77,.282]],.009,5);
   for(const side of [-1,1])line(torso,"redTrim",[[side*.19,.43,.251],[side*.24,.61,.238],[side*.28,.77,.208]],.009,5);
  }else{
   // Mickey's classic formal park costume: red high-waisted trousers and
   // a dark tailored tailcoat with a cream shirt front and gold bow tie.
   for(const side of [-1,1]){
    const x=side*.227;
    loft(feet[side<0?0:1],"red",[[.96,.193,.212,x,0],[1.02,.233,.26,x,0],[1.21,.244,.289,x,0],[1.39,.212,.251,x,0],[1.52,.15,.17,x,0]],{sides:26,folds:.012});
    loft(feet[side<0?0:1],"redTrim",[[.965,.20,.21,x,0],[1.009,.222,.25,x,0],[1.035,.223,.256,x,0]],{sides:24});
   }
   loft(torso,"red",[[.05,.44,.303],[.23,.46,.293],[.33,.412,.27],[.39,.36,.26]],{sides:32,folds:.007});
   for(const s of [-1,1]){
    ell(torso,"cream",s*.211,.245,.285,.159,.206,.053,0,0,0,12);
    for(let j=0;j<2;j++)ell(torso,"seamWhite",s*.211+(j-.5)*.039,.245,.315,.020,.021,.012,0,0,0,5);
   }
   loft(torso,"black",[[.32,.35,.266],[.44,.381,.277],[.62,.389,.274],[.78,.435,.276],[.89,.405,.258],[1.00,.26,.195],[1.055,.15,.131]],{sides:32,folds:.012});
   loft(torso,"plush",[[1.00,.151,.141],[1.10,.162,.159],[1.17,.105,.106]],{sides:20});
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
  // The black shell and peach mask have a unified rounded silhouette. The
  // peach front is a smoothly projected, sculpted mask (not stacked spheres).
  ell(neck,"plush",0,.53,0,1.33,1.28,1.10,0,0,0,24);
  for(const side of [-1,1]){
   // Full circular ears use cloth rims and softly inset core.
   ell(neck,"plush",side*.555,1.055,-.035,.725,.73,.229,0,0,side*.09,18);
   ell(neck,"black",side*.555,1.055,.068,.657,.665,.027,0,0,side*.09,18);
  }
  const shell=(x,y)=>.55*Math.sqrt(Math.max(.008,1-(x/.665)**2-((y-.53)/.64)**2));
  const mask=(x,y)=>shell(x,y)+.14*Math.exp(-((x/.47)**2+((y-.31)/.235)**2))+
    .095*Math.exp(-(((Math.abs(x)-.30)/.24)**2+((y-.32)/.18)**2));
  const contour=[[0,.93],[-.14,1.065],[-.32,1.065],[-.47,.94],[-.52,.74],[-.50,.57],[-.60,.43],[-.581,.27],[-.465,.104],[-.28,.033],[0,.007],[.28,.033],[.465,.104],[.581,.27],[.60,.43],[.50,.57],[.52,.74],[.47,.94],[.32,1.065],[.14,1.065]];
  patch(neck,"face",contour,[0,.53],mask,.019,5,12);
  // Classic flat, oval eyes. Molded pupils sit flush and carry highlights.
  for(const side of [-1,1]){
   const x=side*.162,y=.738,z=mask(x,y)+.021;
   ell(neck,"black",x,y,z,.274,.447,.060,side*.037,0,side*.09,17);
   ell(neck,"eyeWhite",x,y+.005,z+.029,.243,.416,.061,side*.036,0,side*.09,16);
   const px=side*.151,py=y-.026,pz=mask(px,py)+.086;
   ell(neck,"pupil",px,py,pz,.113,.235,.028,side*.03,0,side*.10,14);
   ell(neck,"eyeWhite",px-.022,py+.052,pz+.017,.036,.055,.012,0,0,0,8);
   if(minnie){
    for(let j=0;j<3;j++){
     const t=(j-1)*.04,xx=side*(.25+.012*j),yy=.925-.032*j;
     line(neck,"plush",[[xx,yy,mask(xx,yy)+.045],[xx+side*(.061+t),yy+.048,mask(xx,yy)+.06],[xx+side*(.095+t),yy+.086,mask(xx,yy)+.058]],.014,6);
    }
   }
  }
  // A continuous smile ribbon follows the mask without crossing triangles.
  // The concave crescent is meshed as horizontal strips rather than a
  // radial fan, preventing z-fighting at the narrow smiling corners.
  const mouthUpper=x=>.173+.139*Math.pow(Math.abs(x/.365),1.65);
  const mouthLower=x=>.063+.249*Math.pow(Math.abs(x/.365),2.12);
  function smileStrip(material,w,lower,upper,offset){
   const p=[],n=[],uv=[],ix=[],cols=compact?26:36,rows=5,e=.0008;
   for(let i=0;i<=cols;i++){const x=-w+2*w*i/cols;for(let j=0;j<=rows;j++){
    const y=lerp(lower(x),upper(x),j/rows),z=mask(x,y)+offset;
    p.push(x,y,z);const dx=(mask(x+e,y)-mask(x-e,y))/(2*e),dy=(mask(x,y+e)-mask(x,y-e))/(2*e),l=Math.hypot(dx,dy,1);
    n.push(-dx/l,-dy/l,1/l);uv.push(i/cols,j/rows);
   }}
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const a=i*(rows+1)+j,b=a+rows+1;ix.push(a,b,a+1,a+1,b,b+1);}
   raw(neck,material,p,ix,n,uv);
  }
  smileStrip("mouth",.365,mouthLower,mouthUpper,.042);
  smileStrip("tongue",.178,x=>mouthLower(x)+.008,x=>mouthLower(x)+.008+.039*(1-(x/.178)**2),.051);
  // Integrated snout nose with a glossy molded finish, not a cloth highlight.
  const nz=mask(0,.445)+.075;
  ell(neck,"pupil",0,.445,nz,.337,.235,.25,0,0,0,17);
  if(minnie){
   bow(neck,"red","redTrim",0,1.13,.22,1.35);
   for(const side of [-1,1])for(let i=0;i<3;i++)ell(neck,"white",side*(.19+i*.093),1.12+(i%2?.105:-.025),.32,.09,.094,.021,0,0,0,7);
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
  // Square sailor scarf on the rear, trimmed along the edges.
  ell(torso,"blueTrim",0,.39,-.277,.705,.48,.11,0,0,0,12);
  line(torso,"white",[[-.34,.59,-.311],[-.34,.20,-.335],[.34,.20,-.335],[.34,.59,-.311]],.020,6);
  bow(torso,"red","redTrim",0,.42,.354,.78);
  loft(torso,"white",[[.66,.148,.14],[.80,.18,.163],[.86,.12,.11]],{sides:20});
  for(const a of arms)sleeve(a,true);
 }
 function duckHead(){
  ell(neck,"white",0,.48,-.015,1.12,1.17,1.03,0,0,0,23);
  // Narrow sculpted brow and tall, white eye windows with blue irises.
  const face=(x,y)=>-.015+.515*Math.sqrt(Math.max(.01,1-(x/.56)**2-((y-.48)/.585)**2));
  for(const side of [-1,1]){
   const x=side*.167,y=.68,z=face(x,y)+.015;
   ell(neck,"cream",x,y,z,.334,.575,.095,side*.05,0,side*.10,16);
   ell(neck,"eyeWhite",x,y,z+.046,.295,.525,.060,side*.05,0,side*.10,16);
   ell(neck,"iris",side*.145,y-.055,z+.095,.131,.288,.034,0,0,0,13);
   ell(neck,"pupil",side*.143,y-.05,z+.115,.074,.205,.018,0,0,0,11);
   ell(neck,"eyeWhite",side*.135-.018,y+.015,z+.125,.028,.053,.011,0,0,0,6);
  }
  // A continuous molded upper bill and lower bill, flattened and tapered
  // towards the tip. Real webbed-foot costume silhouette, not stacked balls.
  longitudinal(neck,"orange",[[.277,.06,.025,.322],[.384,.222,.101,.341],[.52,.376,.108,.325],[.65,.43,.088,.302],[.82,.414,.062,.279],[.94,.29,.035,.271],[1.018,.055,.015,.270],[1.025,.008,.006,.27]],30);
  longitudinal(neck,"orangeTrim",[[.324,.06,.02,.224],[.46,.29,.043,.208],[.62,.375,.045,.179],[.80,.383,.049,.174],[.93,.26,.031,.184],[1.008,.04,.008,.204]],28);
  longitudinal(neck,"mouth",[[.394,.06,.008,.246],[.53,.31,.022,.24],[.70,.38,.023,.224],[.87,.29,.016,.217],[.996,.05,.006,.226]],24);
  for(const s of [-1,1])ell(neck,"orangeTrim",s*.158,.407,.605,.061,.029,.042,0,0,s*.13,8);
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
 root.metadata={meetGreet:g.id,costume:true,detailPass:3};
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
  neck.rotation.set(dance?.04*Math.cos(beat):photo?-.020:.018*breathe,dance?.12*sideStep:look+(reduceMotion||photo?0:Math.sin(phase*.77)*.065),dance?.075*sideStep:photo?.025:.046*weight);
  const poseSide=(g.poseX-g.x)*Math.cos(g.yaw)<0?1:-1;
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
   const friendly=photo&&mode==="classic"?.70:1;
   a.upper.rotation.set(lerp(.02,-.26,raised),0,a.side*lerp(.14,1.39*friendly,raised));
   a.lower.rotation.set(lerp(-.16,-.36,raised),0,a.side*lerp(.14,.88+sway*.11,raised));
   a.hand.rotation.set(lerp(.03,.12,raised),0,a.side*lerp(.015,.10+sway*.22,raised));
  }
 }
 updatePose(0);
 return {...g,root,meshes,updatePose,poseJoints:{torso,neck,arms,feet}};
}
