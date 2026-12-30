// Premium original Fantasyland garments: five coherent themed outfits with
// three separate wardrobe slots each. Reuse the animated guest's existing
// torso, limb rig, head anchor and skin/hand materials. No image downloads,
// costume-model dependencies, or permanent extra geometry on unowned looks.
import {FANTASY_TOPS,FANTASY_BOTTOMS,isFantasyHat} from "../sir-mickeys/catalogue.js";
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x),bell=(x,r)=>Math.exp(-x*x/(r*r));
function femalePattern(x,y,z){
 const shoulder=bell(y-2.07,.25),mid=bell(y-1.63,.18),hip=bell(y-1.27,.15),front=smooth((z+.02)/.19),chest=bell(y-1.938,.144)*front;
 return [x*(1-.109*shoulder-.108*mid+.059*hip),y+.012*hip,z*(1-.114*mid-.071*shoulder+.055*hip)+.036*chest*bell(Math.abs(x)-.127,.187)];
}
export function createFantasyCollection(api){
 const {B,scene,meshes,simple:simpleRig,torso,torsoRig,legs,hips,skinHead,armPivots,elbowPivots,legPivots,loft:avatarLoft,surface,ball:avatarBall,cord,node,frontAt,frontSampler,add,material:m}=api;
 const simple=simpleRig||!!globalThis.window?.matchMedia?.("(pointer: coarse)")?.matches;
 // The guest fallback uses a fixed 18x20 loft and 12-segment balls even for
 // embroidery. Garment details use their own compact tessellation to avoid
 // paradoxically higher mobile costs.
 const ball=(name,x,y,z,sx,sy,sz,material,parent,segments=12)=>{
  if(!simple)return avatarBall(name,x,y,z,sx,sy,sz,material,parent,segments);
  const m=add(B.MeshBuilder.CreateSphere("avatar-"+name,{diameter:1,segments:Math.max(sx,sy,sz)<.07?5:8},scene),material,parent);
  m.position.set(x,y,z);m.scaling.set(sx,sy,sz);return m;
 };
 const loft=(name,profile,material,parent,detail=null,cols=28,rows=12)=>{
  if(!simple)return avatarLoft(name,profile,material,parent,detail,cols,rows);
  return surface(name,Math.min(rows,Math.max(4,profile.length*2)),Math.min(cols,24),(u,v)=>{
   const y=lerp(profile[0][0],profile.at(-1)[0],u);let i=0;while(i<profile.length-2&&y>profile[i+1][0])i++;
   const a=profile[i],b=profile[i+1],t=clamp((y-a[0])/(b[0]-a[0]),0,1),rx=lerp(a[1],b[1],t),rz=lerp(a[2],b[2],t),cx=lerp(a[3]||0,b[3]||0,t),cz=lerp(a[4]||0,b[4]||0,t),ang=v*TAU;
   const x=Math.max(.001,rx)*Math.cos(ang)+cx,z=Math.max(.001,rz)*Math.sin(ang)+cz;return detail?detail(x,y,z,ang,rx,rz):[x,y,z];
  },material,parent);
 };
 const host=node("fantasy-costume-host",torsoRig,0,0,0),groups=new Map(),palette=new Map(),changed=new Map();
 let skirtRig=null,skirtRest=null,skirtBlend=-1,activeBottom="";
 const hex=x=>B.Color3.FromHexString(x),rear=frontSampler(torso,-1);
 function mat(name,color,shine=.04,power=44){
  if(!palette.has(name)){const a=m("fantasy-"+name,color,shine,power);a.backFaceCulling=false;palette.set(name,a);}return palette.get(name);
 }
 function weave(name,base,accent,pattern="velvet"){
  if(palette.has(name))return palette.get(name);
  const q=mat(name,"#ffffff",pattern==="velvet"?.025:.045),N=simple?96:128,H=N,C=hex(base),A=hex(accent),pixels=new Uint8Array(N*H*4);
  for(let j=0;j<H;j++)for(let i=0;i<N;i++){
   const u=i/N,v=j/H,a=TAU*u,b=TAU*v;
   const diamond=Math.max(0,Math.cos(a*8+b*8)-.94)+Math.max(0,Math.cos(a*8-b*8)-.94);
   const stripe=Math.max(0,Math.cos(a*12)-.955);
   const floral=Math.max(0,Math.cos(a*5+b*4)*Math.cos(a*5-b*4)-.74);
   const factor=pattern==="quilt"?Math.min(.9,diamond*7):pattern==="stripe"?Math.min(.62,stripe*14):pattern==="brocade"?Math.min(.58,floral*2.5+diamond*3.1):Math.min(.26,diamond*2.6);
   const c=B.Color3.Lerp(C,A,factor),grain=.975+.021*Math.sin(i*1.57)*Math.cos(j*1.57)+.009*Math.sin(i*3.31+j*5.21);
   pixels.set([Math.round(c.r*255*grain),Math.round(c.g*255*grain),Math.round(c.b*255*grain),255],(j*N+i)*4);
  }
  const t=B.RawTexture.CreateRGBATexture(pixels,N,H,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
  t.name="fantasy-"+name;t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=simple?2:4;q.diffuseTexture=t;return q;
 }
 const gold=()=>mat("gilded-braid","#d8ad56",.27,65),amber=()=>mat("antique-brass","#aa7539",.19,58),
  pearl=()=>mat("pearl","#f4e4c5",.11,60),cream=()=>weave("linen","#eddfbf","#d2b98f","stripe"),ink=()=>mat("ink","#293243"),
  royal=()=>weave("royal-velvet","#294d72","#456d90","velvet"),royalEdge=()=>mat("royal-edge","#1e345a"),
  sorcerer=()=>weave("sorcerer-brocade","#33315f","#605789","brocade"),sorcererEdge=()=>mat("sorcerer-edge","#253054"),
  knight=()=>weave("ruby-tabard","#8e293e","#bc5a69","brocade"),knightEdge=()=>mat("ruby-edge","#642536"),
  quilt=()=>weave("quilted-mail","#a2a7ad","#d1c9b6","quilt"),leather=()=>mat("leather","#533a31",.10),
  forest=()=>weave("tailor-fabric","#426747","#73946a","brocade"),forestEdge=()=>mat("forest-edge","#2d493b"),
  russet=()=>mat("russet-trim","#885945"),rose=()=>weave("rose-brocade","#b48ba9","#e3bad4","brocade"),
  roseEdge=()=>mat("rose-edge","#875773"),blush=()=>mat("blush-satin","#efc1cc",.11),leaf=()=>mat("leaf-enamel","#5f8f79",.13),
  jewel=()=>mat("sapphire","#3273a6",.38,88),ruby=()=>mat("ruby","#bc5263",.30,75),steel=()=>mat("antique-steel","#949eae",.24,65);
 function setM(mesh,material){if(!changed.has(mesh))changed.set(mesh,mesh.material);mesh.material=material;}
 function restore(){for(const [mesh,material] of changed)mesh.material=material;changed.clear();}
 function part(key,fn){
  let g=groups.get(key);
  if(!g){const start=meshes.length;fn();const pieces=meshes.splice(start),buckets=new Map();g=[];
   for(const mesh of pieces){if(mesh.skeleton){g.push(mesh);continue;}const k=mesh.parent.uniqueId+":"+mesh.material.uniqueId;if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(mesh);}
   for(const batch of buckets.values()){
    if(batch.length===1){g.push(batch[0]);continue;}const parent=batch[0].parent,material=batch[0].material;
    for(const x of batch){x.parent=null;x.computeWorldMatrix(true);}
    const merged=B.Mesh.MergeMeshes(batch,true,true);
    if(merged){merged.parent=parent;merged.material=material;merged.name="avatar-fantasy-"+key.replace(/[^a-z]+/g,"-")+"-batch";merged.isPickable=false;g.push(merged);}
    else for(const x of batch){x.parent=parent;g.push(x);}
   }
   for(const x of g){
    x.metadata={...(x.metadata||{}),fantasyStyle:key};
    if(x.parent===host){
     const pos=Float32Array.from(x.getVerticesData(B.VertexBuffer.PositionKind)),n=Float32Array.from(x.getVerticesData(B.VertexBuffer.NormalKind)),rest=x.position.clone();
     if(rest.lengthSquared()>1e-8){const changed=femalePattern(rest.x,rest.y,rest.z);x.metadata.fantasyFit=f=>f?x.position.set(...changed):x.position.copyFrom(rest);}
     else {const pts=new Float32Array(pos.length);for(let i=0;i<pos.length;i+=3)pts.set(femalePattern(pos[i],pos[i+1],pos[i+2]),i);const normals=[];B.VertexData.ComputeNormals(pts,x.getIndices(),normals);
      x.markVerticesDataAsUpdatable(B.VertexBuffer.PositionKind,true);x.markVerticesDataAsUpdatable(B.VertexBuffer.NormalKind,true);
      x.metadata.fantasyFit=f=>{x.updateVerticesData(B.VertexBuffer.PositionKind,f?pts:pos,true);x.updateVerticesData(B.VertexBuffer.NormalKind,f?normals:n);};}
    }
   }
   const action=torso.actionManager||meshes.find(p=>p.actionManager)?.actionManager;
   if(action)for(const x of g){x.actionManager=action;x.isPickable=true;}
   meshes.push(...g);groups.set(key,g);
  }g.forEach(x=>x.setEnabled(true));return g;
 }
 const z=(x,y,off=.012)=>frontAt(x,y,off);
 function polygon(name,material,points,parent=host,project=(x,y)=>z(x,y,.014),outward=1){
  const outline=[];
  for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],n=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/(simple?.082:.065)));
   for(let k=0;k<n;k++)outline.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)]);}
  const center=points.reduce((p,q)=>[p[0]+q[0]/points.length,p[1]+q[1]/points.length],[0,0]),p=[],uv=[],idx=[],steps=simple?3:5;
  for(let j=0;j<=steps;j++)for(const [a,b] of outline){
   const x=lerp(center[0],a,j/steps),y=lerp(center[1],b,j/steps),zz=project(x,y);
   p.push(x,y,zz);uv.push(.5+Math.atan2(x,zz)/TAU,y);
  }
  for(let j=0;j<steps;j++)for(let i=0;i<outline.length;i++){const a=j*outline.length+i,b=j*outline.length+(i+1)%outline.length,c=a+outline.length,d=b+outline.length;idx.push(a,b,c,b,d,c);}
  let n=[];B.VertexData.ComputeNormals(p,idx,n);let facing=0;for(let i=2;i<n.length;i+=3)facing+=n[i];
  if(facing*outward<0){n=n.map(x=>-x);for(let i=0;i<idx.length;i+=3){const q=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=q;}}
  const mesh=new B.Mesh("avatar-fantasy-"+name,scene),data=new B.VertexData();data.positions=p;data.indices=idx;data.normals=n;data.uvs=uv;data.applyToMesh(mesh);return add(mesh,material,parent);
 }
 const panel=(name,material,points,off=.017)=>polygon(name,material,points,host,(x,y)=>z(x,y,off));
 const seam=(name,points,r,material,off=.022)=>cord("fantasy-"+name,points.map(([x,y])=>[x,y,z(x,y,off)]),r,material,host);
 function button(x,y,r,material=gold(),off=.029){return ball("fantasy-button",x,y,z(x,y,off),r,r,.019,material,host,10);}
 function starPoints(x,y,r,n=5,inner=.40,angle=Math.PI/2){
  return Array.from({length:n*2},(_,i)=>{const a=angle+i*Math.PI/n,k=i%2?r*inner:r;return [x+k*Math.cos(a),y+k*Math.sin(a)];});
 }
 function star(x,y,r,material=gold(),off=.026){return panel("star",material,starPoints(x,y,r),off);}
 function diamond(x,y,r,material=gold(),off=.023){panel("diamond",material,[[x,y+r],[x+r*.65,y],[x,y-r],[x-r*.65,y]],off);}
 function collar(material,trim,high=false){
  const y=high?2.374:2.327;
  loft("fantasy-collar",[[2.257,.235,.174,0,.002],[2.284,.194,.159,0,.003],[2.318,.153,.140,0,.004],[y,.146,.128,0,.005]],material,host,null,30,9);
  loft("fantasy-collar-edge",[[y-.015,.150,.136,0,.005],[y-.006,.154,.139,0,.005],[y,.148,.132,0,.005]],trim,host,null,30,4);
 }
 function cravat(material=cream(),trim=pearl()){
  panel("cravat",material,[[-.14,2.272],[-.105,2.305],[.105,2.305],[.14,2.272],[.105,1.96],[.018,1.895],[-.105,1.96]],.021);
  for(const s of [-1,1])for(let j=0;j<3;j++){const y=2.24-j*.075;
    seam("cravat-fold",[[s*.095,y],[s*.055,y-.024],[0,y-.035]],.004,trim,.031);}
  button(0,2.242,.036,gold(),.043);
 }
 function waistBelt(material=leather(),trim=gold(),y=1.46){
  loft("fantasy-belt",[[y-.043,.331,.221,0,-.006],[y-.020,.345,.236,0,-.005],[y+.025,.341,.232,0,-.006],[y+.043,.332,.222,0,-.007]],material,host,null,36,6);
  panel("belt-buckle",trim,[[-.057,y-.046],[.057,y-.046],[.061,y+.046],[-.061,y+.046]],.05);
  panel("belt-buckle-inset",material,[[-.034,y-.027],[.034,y-.027],[.035,y+.027],[-.035,y+.027]],.059);
  seam("belt-pin",[[-.03,y],[.036,y]],.006,trim,.065);
 }
 function lapels(color,trim,short=false){
  for(const s of [-1,1]){
   const end=short?1.84:1.49;
   panel("folded-lapel",color,[[s*.112,2.289],[s*.29,2.18],[s*.176,1.99],[s*.245,1.96],[s*.05,end],[s*.088,1.98]],.028);
   seam("lapel-braid",[[s*.112,2.289],[s*.29,2.18],[s*.176,1.99],[s*.245,1.96],[s*.05,end]],.006,trim,.039);
  }
 }
 function shellTail(material,trim,yBottom=1.13){
  // Short split coat/tunic panels, shaped around hip and clear of the knee.
  for(const s of [-1,1])surface("fantasy-coat-tail",simple?9:14,simple?14:24,(u,v)=>{
   const y=lerp(yBottom,1.47,u),a=lerp(s<0?-.08:Math.PI+.08,s<0?Math.PI-.08:TAU-.08,v);
   const fl=1-u,rx=lerp(.405,.332,u),rz=lerp(.28,.225,u),fold=1+.025*fl*Math.cos(a*11);
   return [Math.sin(a)*rx*fold,y+.03*fl*Math.sin(a*2),Math.cos(a)*rz*fold-.010];
  },material,host,false,true);
  // Continuous narrow piping around the bottom of each fabric semicircle.
  for(const s of [-1,1])surface("fantasy-tail-hem",3,simple?18:28,(u,v)=>{
   const a=lerp(s<0?-.06:Math.PI+.06,s<0?Math.PI-.06:TAU-.06,v),y=yBottom+.03*Math.sin(a*2)+.020*u;
   return [Math.sin(a)*(.407*(1+.025*Math.cos(a*11))+.002),y,Math.cos(a)*(.283*(1+.025*Math.cos(a*11))+.002)-.01];
  },trim,host,false,true);
 }
 function mantle(material,trim,tail=.98){
  // Soft half-cape attached to the upper body, an open front and a curved,
  // softly folded back. Avoid a rigid flat sheet or cape through the arms.
  const point=(u,v)=>{
   const a=lerp(-1.70,1.70,v),y=lerp(2.235,tail,u),w=.29+.19*u**.65,d=.20+.14*u,
    f=1+.048*u*Math.cos(a*7.5);
   return [w*Math.sin(a)*f,y+.075*u*Math.abs(a),-d*Math.cos(a)*f-.055*u];
  };
  surface("fantasy-cape",simple?14:25,simple?28:44,point,material,host,false,true);
  surface("fantasy-cape-hem",4,simple?28:44,(u,v)=>{const p=point(1-.038*u,v);p[2]-=.006;return p;},trim,host,false,true);
  for(const side of [0,1])surface("fantasy-cape-edge",simple?12:20,3,(u,v)=>{const p=point(u,side?1-.024*v:.024*v);p[2]-=.005;return p;},trim,host,false,true);
  for(let i=1;i<=7;i++)surface("fantasy-cape-stitch",4,3,(u,v)=>{
   const t=(i/8)+.027*(v-.5)*Math.sin(Math.PI*u),p=point(.77+.15*u,t);p[2]-=.008;return p;
  },trim,host,false,true);
 }
 // Embroidered arm cuffs track the sleeve rig, in the same local
 // coordinate basis as the shoulder and tailored sleeves.
 function sleeveBraid(trim){
  for(let i=0;i<2;i++){const side=i?1:-1,elbow=elbowPivots[i];
   // The cuff is on the elbow node, not the shoulder node. Matching the
   // base cuff's local coordinates keeps embroidery attached when seated,
   // waving, running or bending the forearm in the character preview.
   loft("fantasy-cuff-braid",[[-.420,.097,.094,side*.035,.015],[-.413,.100,.097,side*.035,.015],[-.402,.101,.098,side*.034,.014]],trim,elbow,null,22,4);
   loft("fantasy-cuff-stitch",[[-.354,.104,.100,side*.029,.011],[-.346,.103,.099,side*.029,.011]],trim,elbow,null,22,3);
  }
 }
 function shoulder(material,trim,puff=.18){
  for(let i=0;i<2;i++){const side=i?1:-1,arm=armPivots[i];
   loft("fantasy-shoulder",[[-.225,.135,.139,side*.046,0],[-.155,puff,.177,side*.024,0],[-.045,puff+.017,.182,0,0],[.061,puff-.02,.147,-side*.036,0],[.121,.075,.071,-side*.072,0]],material,arm,null,28,13);
   loft("fantasy-shoulder-trim",[[-.227,.139,.142,side*.046,0],[-.211,.146,.150,side*.045,0],[-.199,.145,.147,side*.042,0]],trim,arm,null,28,4);
  }
 }
 function floralChest(color,petal,stem){
  for(const s of [-1,1])for(const [x,y,r] of [[.21,1.94,.044],[.24,1.79,.037],[.17,1.69,.030]]){
   const cx=s*x;seam("vine-stem",[[cx-s*.052,y-.063],[cx-s*.018,y-.015],[cx,y]],.004,stem,.028);
   for(let i=0;i<5;i++){const a=i*TAU/5;panel("petal",petal,Array.from({length:6},(_,j)=>{const b=j*TAU/6;return[cx+Math.cos(a)*r*.49+Math.cos(b)*r*.40,y+Math.sin(a)*r*.49+Math.sin(b)*r*.40];}),.031);}
   button(cx,y,.023,color,.038);
  }
 }
 function top(style){
  const [body,arm,cuff]=style==="fantasy royal coat"?[royal(),royal(),cream()]:style==="fantasy sorcerer tunic"?[sorcerer(),sorcerer(),sorcererEdge()]:
   style==="fantasy knight tabard"?[knight(),quilt(),leather()]:style==="fantasy tailor doublet"?[forest(),cream(),forestEdge()]:[rose(),rose(),blush()];
  setM(torso,body);
  for(const mesh of meshes){
   if(mesh.name==="avatar-upper-arm"){mesh.setEnabled(true);setM(mesh,arm);}
   if(mesh.name==="avatar-cuff"){mesh.setEnabled(true);setM(mesh,cuff);}
   if(/^avatar-(shirt-inset|linen-collar|folded-lapel|lapel-piping|brass-button|pocket-|jacket-side|jacket-hem|cuff-button)/.test(mesh.name))mesh.setEnabled(false);
  }
  part("top:"+style,()=>{
   if(style==="fantasy royal coat"){
    collar(royalEdge(),gold(),true);cravat();lapels(royal(),gold());
    mantle(royalEdge(),gold(),1.17);shoulder(royal(),gold(),.175);sleeveBraid(gold());
    for(const s of [-1,1]){
     seam("royal-edge",[[s*.08,1.49],[s*.115,1.63],[s*.14,1.78]],.004,gold(),.023);
     for(const y of [1.57,1.73,1.89])button(s*.073,y,.028,gold());
     diamond(s*.222,1.86,.052,gold());diamond(s*.222,1.86,.029,jewel(),.034);
    }
    star(0,1.99,.047,gold(),.044);shellTail(royal(),gold(),1.19);
   }else if(style==="fantasy sorcerer tunic"){
    collar(sorcererEdge(),gold(),true);mantle(sorcererEdge(),gold(),1.10);shellTail(sorcerer(),gold(),1.13);
    waistBelt(sorcererEdge(),gold(),1.47);
    panel("sorcerer-placket",sorcererEdge(),[[-.14,2.29],[.14,2.29],[.11,1.55],[-.11,1.55]],.020);
    for(const s of [-1,1]){
     seam("sorcerer-gilded-edge",[[s*.135,2.29],[s*.11,1.89],[s*.108,1.55]],.006,gold(),.028);
     for(const [x,y,r] of [[.21,2.06,.041],[.26,1.81,.039],[.17,1.65,.032]])star(s*x,y,r,gold());
    }
    shoulder(sorcerer(),gold(),.171);sleeveBraid(gold());
    // Original crescent and constellation, deliberately not a copied logo.
    surface("fantasy-celestial-crescent",5,simple?24:40,(u,v)=>{
     const a=lerp(.52,5.76,v),r=.108,x=lerp(.041+Math.cos(a)*.080,Math.cos(a)*r,u),y=lerp(2.035+Math.sin(a)*.087,2.02+Math.sin(a)*r,u);
     return[x,y,z(x,y,.031)];
    },gold(),host,false,true);
    star(.105,2.08,.042,pearl(),.036);diamond(0,1.69,.043,jewel(),.028);
   }else if(style==="fantasy knight tabard"){
    collar(quilt(),gold());shoulder(quilt(),gold(),.194);sleeveBraid(leather());shellTail(knight(),gold(),1.15);waistBelt(leather(),gold(),1.45);
    panel("knight-cream-panel",cream(),[[-.12,2.255],[.12,2.255],[.123,1.54],[-.123,1.54]],.018);
    for(const s of [-1,1])seam("knight-piping",[[s*.122,2.25],[s*.123,1.54]],.006,gold(),.026);
    panel("heraldic-shield",gold(),[[-.127,2.072],[.127,2.072],[.119,1.93],[0,1.805],[-.119,1.93]],.037);
    panel("heraldic-shield-inset",knightEdge(),[[-.107,2.054],[.107,2.054],[.098,1.938],[0,1.839],[-.098,1.938]],.045);
    // Original embroidered carousel crest: gold crown and lance.
    panel("heraldic-crown",gold(),[[-.065,1.979],[-.073,2.025],[-.027,2.004],[0,2.045],[.027,2.004],[.073,2.025],[.065,1.979]],.052);
    diamond(0,1.923,.045,pearl(),.052);for(const s of [-1,1])button(s*.21,2.13,.038,amber());
   }else if(style==="fantasy tailor doublet"){
    collar(cream(),forestEdge());shoulder(cream(),forestEdge(),.171);sleeveBraid(amber());shellTail(forest(),russet(),1.20);
    panel("tailor-placket",forestEdge(),[[-.10,2.27],[.10,2.27],[.09,1.52],[-.09,1.52]],.019);
    for(const s of [-1,1]){
     seam("tailor-russet-piping",[[s*.11,2.29],[s*.095,2.06],[s*.083,1.53]],.006,russet(),.029);
     panel("tailor-pocket",forestEdge(),[[s*.14,1.63],[s*.24,1.63],[s*.25,1.55],[s*.15,1.54]],.021);
     seam("tailor-pocket-braid",[[s*.14,1.63],[s*.24,1.63]],.005,gold(),.029);
     for(let j=0;j<5;j++)button(s*.061,2.10-j*.11,.024,amber());
    }
    for(let j=0;j<5;j++){const y=2.10-j*.11;seam("tailor-cross-lacing",[[-.058,y],[0,y-.023],[.058,y-.058]],.006,pearl(),.038);seam("tailor-cross-lacing",[[.058,y],[0,y-.03],[-.058,y-.058]],.005,pearl(),.039);}
    waistBelt(russet(),amber(),1.41);
   }else{
    collar(cream(),gold(),true);cravat(cream(),pearl());shoulder(rose(),blush(),.185);sleeveBraid(gold());
    lapels(roseEdge(),gold(),true);
    // Petal waist of the brocade jacket floats gently over any bottom slot.
    loft("fantasy-rose-peplum",[[1.195,.405,.267,0,-.006],[1.26,.40,.269,0,-.009],[1.38,.364,.243,0,-.005],[1.50,.31,.206,0,0]],rose(),host,(x,y,z,a)=>{const f=1+.042*Math.max(0,1.48-y)*Math.cos(a*9);return[x*f,y+.015*Math.cos(a*9),z*f];},44,18);
    loft("fantasy-rose-peplum-edge",[[1.204,.411,.274,0,-.006],[1.223,.407,.273,0,-.006]],blush(),host,(x,y,z,a)=>[x,y+.015*Math.cos(a*9),z],44,4);
    floralChest(gold(),blush(),leaf());
    for(const y of [1.62,1.75,1.88])button(0,y,.031,pearl());
    button(0,2.245,.047,ruby(),.049);
   }
  });
 }
 const skirtColor=()=>weave("lavender-lustre","#b49ac5","#d7b5d7","brocade");
 function bottom(style){
  const fabric=style==="fantasy ivory trousers"?weave("ivory-trouser","#e8dbc0","#d5bb84","stripe"):
    style==="fantasy indigo trousers"?weave("indigo-trouser","#303b68","#57689e","brocade"):
    style==="fantasy charcoal trousers"?weave("charcoal-trouser","#454551","#717584","quilt"):
    style==="fantasy russet trousers"?weave("russet-trouser","#885945","#c38368","stripe"):mat("rose-stockings","#594661");
  setM(hips,style==="fantasy lavender skirt"?skirtColor():fabric);
  for(const mesh of meshes){if(mesh.name==="avatar-thigh")setM(mesh,fabric);if(mesh.name==="avatar-trouser-crease")mesh.setEnabled(false);}
  if(style==="fantasy lavender skirt")part("bottom:"+style,()=>{
   skirtRig=node("fantasy-skirt-rig",legs,0,1.33,0);
   const rings=[[-.937,.565,.54,0,.01],[-.887,.565,.55,0,.01],[-.73,.544,.528,0,0],[-.50,.48,.46,0,0],[-.30,.416,.37,0,0],[-.12,.36,.264,0,0],[.035,.326,.207,0,0],[.057,.311,.199,0,0]];
   const fold=(x,y,z,a)=>{const f=1+(.019+.023*Math.max(0,-y))*Math.cos(a*12);return[x*f,y+.016*Math.cos(a*12)*Math.max(0,-y),z*f];};
   loft("fantasy-rose-skirt",rings,skirtColor(),skirtRig,fold,48,25);
   for(const [y,r,d,material] of [[-.898,.570,.554,blush()],[-.803,.554,.539,gold()],[-.754,.551,.535,roseEdge()]]){
    loft("fantasy-skirt-hem",[[y-.010,r,d,0,.006],[y+.011,r-.003,d-.003,0,.006]],material,skirtRig,fold,48,5);
   }
   loft("fantasy-skirt-belt",[[.012,.342,.218],[.047,.331,.210],[.074,.314,.202]],roseEdge(),skirtRig,null,36,6);
  });
 }
 function hat(style){
  part("hat:"+style,()=>{
   if(style==="fantasy royal circlet"||style==="fantasy rose tiara"){
    const isRose=style.endsWith("tiara"),rx=.438,rz=.416;
    const band=(u,v)=>{const a=TAU*v,y=.34-.085*Math.cos(a)+.020*Math.cos(a*5)+.038*u;return[(rx+.008*u)*Math.sin(a),y,(rz+.009*u)*Math.cos(a)-.002];};
    surface("fantasy-circlet-band",5,simple?42:64,band,gold(),skinHead,false,true);
    surface("fantasy-circlet-trim",3,simple?42:64,(u,v)=>{const p=band(.14+.14*u,v);p[0]*=1.015;p[2]*=1.015;return p;},amber(),skinHead,false,true);
    // Central and side jeweled rosettes in open headwear, preserve hair.
    for(let i=-2;i<=2;i++){const a=i*.29,center=band(.70,a/TAU),height=i===0?.088:.062;
     const x=center[0],y=center[1]+height,z=center[2]+.011;
     ball("fantasy-circlet-setting",x,y,z,i===0?.092:.064,i===0?.109:.079,.026,gold(),skinHead,12).rotation.y=a;
     ball("fantasy-circlet-gem",x,y,z+.016,i===0?.054:.037,i===0?.070:.045,.030,isRose?ruby():jewel(),skinHead,12).rotation.y=a;
     if(isRose)for(let j=0;j<5;j++){const b=j*TAU/5;ball("fantasy-tiara-petal",x+.039*Math.cos(b),y+.045*Math.sin(b),z+.018,.043,.051,.030,blush(),skinHead,10).rotation.z=b;}
     else{ball("fantasy-circlet-finial",x,y+height*.65,z,.025,.046,.024,pearl(),skinHead,8);}
    }
   }else if(style==="fantasy pointed hat"){
    // Crooked conical silhouette, shaped fabric crown, original celestial
    // embroidery, a curved broad brim and plum velvet hatband.
    const profile=[[.279,.419,.399,0,-.005],[.338,.435,.419,0,-.007],[.44,.392,.379,-.012,-.012],[.60,.30,.287,-.033,-.016],[.78,.21,.199,-.058,-.020],[.96,.129,.121,-.11,-.033],[1.095,.061,.057,-.185,-.04],[1.165,.026,.024,-.25,-.04],[1.195,.004,.004,-.30,-.045]];
    loft("fantasy-wizard-crown",profile,sorcerer(),skinHead,(x,y,z,a)=>{const f=1+.016*Math.cos(a*9+y*8);return[x*f,y,z*f];},48,32);
    surface("fantasy-wizard-brim",simple?8:13,simple?44:64,(u,v)=>{
     const a=TAU*v,r=lerp(.415,.670,u),y=.279+.036*Math.sin(a*3)*u+.029*Math.cos(a)*u+.018*Math.sin(Math.PI*u);
     return [r*Math.sin(a),y,r*.94*Math.cos(a)-.008];
    },sorcererEdge(),skinHead,false,true);
    surface("fantasy-wizard-brim-braid",3,simple?44:64,(u,v)=>{const a=TAU*v,r=lerp(.653,.675,u);return [r*Math.sin(a),.279+.036*Math.sin(a*3)+.029*Math.cos(a)+.006,r*.94*Math.cos(a)-.008];},gold(),skinHead,false,true);
    loft("fantasy-wizard-band",[[.306,.441,.422,0,-.007],[.329,.444,.426,0,-.007],[.392,.421,.405,-.006,-.009],[.406,.417,.401,-.008,-.010]],mat("wizard-plum-band","#6a405e"),skinHead,null,48,8);
    loft("fantasy-wizard-braid",[[.395,.425,.411,-.007,-.010],[.407,.420,.405,-.009,-.010]],gold(),skinHead,null,48,3);
    const front=(x,y)=>{
     let i=0;while(i<profile.length-2&&y>profile[i+1][0])i++;
     const a=profile[i],b=profile[i+1],t=clamp((y-a[0])/(b[0]-a[0]),0,1);
     const rx=lerp(a[1],b[1],t),rz=lerp(a[2],b[2],t),cx=lerp(a[3],b[3],t),cz=lerp(a[4],b[4],t);
     return cz+rz*Math.sqrt(Math.max(.035,1-((x-cx)/rx)**2))+.012;
    };
    for(const [x,y,r] of [[.004,.616,.080],[-.195,.55,.052],[.165,.51,.041],[-.083,.835,.045]])polygon("wizard-star",gold(),starPoints(x,y,r),skinHead,front);
    // A small teardrop sapphire on the band, not a borrowed insignia.
    ball("fantasy-wizard-brooch",0,.36,.424,.092,.087,.028,gold(),skinHead,12);
    ball("fantasy-wizard-jewel",0,.36,.442,.048,.061,.027,jewel(),skinHead,12);
   }else if(style==="fantasy knight helm"){
    // Open face, rounded antique satin-metal costume helmet and a small
    // plume. Side guards stop at the jaw; eyes/mouth stay unobstructed.
    loft("fantasy-helm-shell",[[.265,.421,.398,0,-.014],[.319,.437,.421,0,-.015],[.43,.422,.409,0,-.016],[.57,.354,.333,0,-.025],[.663,.22,.205,0,-.020],[.699,.070,.065,0,-.015],[.704,.003,.003,0,-.018]],steel(),skinHead,null,48,25);
    loft("fantasy-helm-rim",[[.271,.431,.406,0,-.015],[.289,.448,.425,0,-.015],[.311,.443,.420,0,-.015]],gold(),skinHead,null,48,6);
    for(const s of [-1,1]){
     surface("fantasy-helm-cheek",simple?12:18,simple?12:20,(u,v)=>{
      const y=lerp(-.095,.318,u),a=s*lerp(.75,1.78,v),r=lerp(.29,.433,u),f=.94+.06*Math.sin(Math.PI*v);
      return [r*Math.sin(a)*f,y+.045*Math.sin(Math.PI*v)*(1-u),r*.93*Math.cos(a)-.031];
     },steel(),skinHead,false,true);
     ball("fantasy-helm-rivet",s*.346,.266,.201,.043,.043,.025,gold(),skinHead,9).rotation.y=s*.45;
     ball("fantasy-helm-rivet",s*.288,.060,.176,.035,.035,.022,gold(),skinHead,9).rotation.y=s*.45;
    }
    loft("fantasy-helm-crest",[[.654,.117,.101,0,-.029],[.687,.125,.111,0,-.025],[.733,.096,.086,0,-.041]],amber(),skinHead,null,26,7);
    // Sculpted cloth plume, bent rearward with exaggerated soft tuft.
    for(let j=0;j<6;j++){
     const t=j/5, y=.755+.18*Math.sin(t*Math.PI/2),z=-.09-.35*t;
     const b=ball("fantasy-helm-plume",-.028*t,y,z,.12*(1-.3*t),.18*(1-.55*t),.14+.04*t,knight(),skinHead,12);b.rotation.x=-t*.56;
    }
   }else{
    loft("fantasy-tailor-cap",[[.254,.421,.400,0,-.013],[.305,.449,.423,0,-.014],[.41,.474,.426,-.032,-.018],[.52,.428,.397,-.05,-.024],[.59,.31,.288,-.070,-.034],[.62,.103,.095,-.09,-.038],[.625,.007,.007,-.095,-.037]],forest(),skinHead,null,48,23);
    loft("fantasy-tailor-hatband",[[.268,.431,.410,0,-.014],[.298,.458,.432,0,-.014],[.341,.457,.425,-.010,-.018]],russet(),skinHead,null,48,8);
    surface("fantasy-tailor-turned-brim",simple?7:12,simple?32:48,(u,v)=>{
     const a=TAU*v,r=lerp(.431,.533+.08*Math.max(0,Math.sin(a)),u),y=.275+.080*u*Math.max(0,-Math.sin(a))-.029*u*Math.cos(a);
     return [r*Math.sin(a),y,r*.85*Math.cos(a)-.013];
    },forestEdge(),skinHead,false,true);
    ball("fantasy-feather-brooch",-.414,.37,.08,.083,.083,.040,gold(),skinHead,11).rotation.y=-.85;
    // Tapered leaf-like feather with curved rachis and incised vane geometry.
    surface("fantasy-feather-vane",simple?14:24,simple?8:12,(u,v)=>{
     const s=Math.sin(Math.PI*u),cy=.38+.40*u, cx=-.44-.18*u+.045*Math.sin(Math.PI*u),
      cz=.054-.19*u,w=.085*s*(1-.24*u),side=(2*v-1);
     return [cx+side*w,cy+.022*s*Math.cos(v*Math.PI),cz+(1-side*side)*.017*s];
    },knight(),skinHead,false,true);
    cord("fantasy-feather-shaft",Array.from({length:10},(_,i)=>{const u=i/9;return[-.44-.18*u+.045*Math.sin(Math.PI*u),.38+.40*u,.054-.19*u+.018*Math.sin(Math.PI*u)];}),.0045,gold(),skinHead,6);
   }
  });
 }
 return {
  reset(){restore();for(const g of groups.values())g.forEach(p=>p.setEnabled(false));},
  dress(a){
   activeBottom=FANTASY_BOTTOMS.includes(a.bottoms)?a.bottoms:"";
   if(FANTASY_TOPS.includes(a.outfitStyle))top(a.outfitStyle);
   if(activeBottom)bottom(activeBottom);
   if(isFantasyHat(a.hat))hat(a.hat);
   for(const g of groups.values())for(const x of g)x.metadata.fantasyFit?.(a.gender==="female");
  },
  sync(){
   if(activeBottom!=="fantasy lavender skirt"||!skirtRig)return;
   const [a,b]=legPivots.map(p=>p.rotation.x),pitch=(a+b)*.5,seat=smooth(clamp((-pitch-.59)/.80,0,1));
   if(!skirtRest)skirtRest=(groups.get("bottom:fantasy lavender skirt")||[]).map(mesh=>{
    const points=Float32Array.from(mesh.getVerticesData(B.VertexBuffer.PositionKind)),normals=Float32Array.from(mesh.getVerticesData(B.VertexBuffer.NormalKind));
    mesh.markVerticesDataAsUpdatable(B.VertexBuffer.PositionKind,true);mesh.markVerticesDataAsUpdatable(B.VertexBuffer.NormalKind,true);return{mesh,points,normals};
   });
   if(Math.abs(seat-skirtBlend)>.025){
    for(const {mesh,points,normals} of skirtRest){
     if(seat<.001){mesh.updateVerticesData(B.VertexBuffer.PositionKind,points,true);mesh.updateVerticesData(B.VertexBuffer.NormalKind,normals);continue;}
     const out=Float32Array.from(points);
     for(let i=0;i<points.length;i+=3){const y=points[i+1],z=points[i+2],u=clamp(-y/.937,0,1),k=smooth(clamp((u-.50)/.33,0,1)),
      cy=u<.6?-.13*u:-.078-.99*(u-.6),cz=u<.6?.94*u:.564+.14*(u-.6),angle=-1.11*(1-k),factor=.82+.18*k,
      yy=cy-z*factor*Math.sin(angle),zz=cz+z*factor*Math.cos(angle),f=seat*smooth(clamp(u/.12,0,1));
      out[i+1]=lerp(y,yy,f);out[i+2]=lerp(z,zz,f);
     }
     const n=[];B.VertexData.ComputeNormals(out,mesh.getIndices(),n);mesh.updateVerticesData(B.VertexBuffer.PositionKind,out,true);mesh.updateVerticesData(B.VertexBuffer.NormalKind,n);
    }skirtBlend=seat;
   }
   skirtRig.rotation.x=clamp(pitch*.90,-.69,.28)*(1-seat);skirtRig.scaling.z=1+Math.min(.36,Math.abs(a-b)*.28)*(1-seat);
  }
 };
}
