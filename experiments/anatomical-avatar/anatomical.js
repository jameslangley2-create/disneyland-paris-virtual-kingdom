// Experimental face only. Never used by the normal game entry point.
const B=BABYLON;
async function jsonAsset(name,label){
 const response=await fetch(new URL("./"+name,import.meta.url));
 if(!response.ok)throw new Error("Experimental "+label+" unavailable");
 return response.json();
}
// Every geometry asset is independent; fetch them together so a browser
// does not pay a round trip for each morph or hairstyle before Enter.
const [data,morph,scalp,blinkData,skinUV,mouthData,hairEntries]=await Promise.all([
 jsonAsset("head.json","head"),
 jsonAsset("gender.json","gender morph"),
 jsonAsset("scalp.json","scalp fit"),
 jsonAsset("blink.json","blink morph"),
 jsonAsset("skin-uv.json","skin UV mapping"),
 jsonAsset("mouth.json","mouth morph"),
 Promise.all([["classic","short02"],["bob","bob02"],["long","long01"],["brow","eyebrow001"]].map(async([style,id])=>[style,await jsonAsset("hair-"+id+".json","hair "+id)]))
]);
const hairAssets=Object.fromEntries(hairEntries);
const base=new Float32Array(data.positions),tri=data.indices;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const g=(x,y,w,h)=>Math.exp(-((x/w)**2+(y/h)**2));
const color=x=>B.Color3.FromHexString(x);
const feature=/^avatar-(head$|neck$|ear$|ear-inner$|eye-white$|iris$|pupil$|catchlight$|upper-lid$|lower-lid$|lash-line$|lid-crease$|nostril$|upper-lip$|lower-lip$|smile-line$|eyebrow$|facial-hair$)/;
const hairMesh=/^avatar-(hair-cap|swept-lock|part|temple|hair-bun|long-lock|textured-tousle|soft-curl|pony|bob|bob-wave|wave)$/;
export function attachAnatomicalHead(scene,parts){
 const meshes=[];const applyOriginal=parts.apply.bind(parts);
 function material(name,hex,shine=.04,power=65){
  const m=new B.StandardMaterial("anatomical-"+name,scene);
  m.diffuseColor=color(hex);m.specularColor=new B.Color3(shine,shine,shine);m.specularPower=power;
  m.backFaceCulling=false;
  return m;
 }
 function mesh(name,pos,indices,mat,colors){
  const m=new B.Mesh("anatomical-"+name,scene),vd=new B.VertexData();
  vd.positions=pos;vd.indices=indices;vd.normals=[];
  B.VertexData.ComputeNormals(pos,indices,vd.normals);
  if(colors)vd.colors=colors;vd.applyToMesh(m,true);
  m.material=mat;m.parent=parts.head;m.isPickable=false;meshes.push(m);return m;
 }
 const skin=material("skin","#d6a27e"),white=material("white","#e0ddd4",.085),
  iris=material("iris","#796244",.12,85),pupil=material("pupil","#151519",.10),
  brow=material("brows","#503a32",.015),texturedEye=material("authored-eye","#ffffff",.12,100);
 const eyeTextures=Object.fromEntries(["hazel","brown","blue","green","grey"].map(name=>[name,new B.Texture(new URL("./eye-"+name+".webp",import.meta.url).href,scene,false,true)]));
 texturedEye.emissiveColor=new B.Color3(.05,.05,.05);
 // Keep the logical topology for all fitted morphs. Split only the render
 // vertices along authored UV seams, copying the smooth logical normals.
 function expand(values,stride=3){
  const out=new Float32Array(skinUV.sourceIndex.length*stride);
  for(let i=0;i<skinUV.sourceIndex.length;i++)for(let j=0;j<stride;j++)out[i*stride+j]=values[skinUV.sourceIndex[i]*stride+j];
  return out;
 }
 const h=mesh("face",expand(base),skinUV.indices,skin);
 h.setVerticesData(B.VertexBuffer.UVKind,skinUV.uvs);
 const complexionTexture=new B.Texture(new URL("./skin-detail.webp",import.meta.url).href,scene,false,true);
 const microNormal=new B.Texture(new URL("./skin-normal.webp",import.meta.url).href,scene,false,true);
 microNormal.gammaSpace=false;microNormal.level=.33;
 // The authored crop has one open neck loop. Find it from mesh topology
 // and extend that loop down into the existing collar, smoothing a short
 // transition along the neck rather than deforming the chin and jaw.
 const neckWeights=new Float32Array(base.length/3);
 const anatomical=new Float32Array(base),edges=new Map(),neighbors=Array.from({length:base.length/3},()=>new Set());
 for(let i=0;i<tri.length;i+=3)for(let k=0;k<3;k++){
  const a=tri[i+k],b=tri[i+(k+1)%3],key=Math.min(a,b)+":"+Math.max(a,b);
  edges.set(key,(edges.get(key)||0)+1);neighbors[a].add(b);neighbors[b].add(a);
 }
 const border=new Set();
 for(const [k,count] of edges)if(count===1){const [a,b]=k.split(":").map(Number);border.add(a);border.add(b)}
 const near=new Float32Array(base.length/3);near.fill(Infinity);
 const queue=Array.from(border);for(const i of queue)near[i]=0;
 for(let q=0;q<queue.length;q++){const i=queue[q];if(near[i]>=7)continue;for(const j of neighbors[i])if(near[j]>near[i]+1){near[j]=near[i]+1;queue.push(j)}}
 for(let i=0;i<near.length;i++){
  const w=clamp(1-near[i]/7);if(!w)continue;
  const n=w*w*(3-2*w),x=base[i*3],y=base[i*3+1],z=base[i*3+2];
  neckWeights[i]=n;
  const angle=Math.atan2((z+.124)/.16,x/.23);
  anatomical[i*3]=x*(1-n)+.235*Math.cos(angle)*n;
  anatomical[i*3+1]=y*(1-n)-.62*n;
  anatomical[i*3+2]=z*(1-n)+(.018+.212*Math.sin(angle))*n;
 }
 if(morph.positions.length!==base.length)throw new Error("Morph topology mismatch");
 const eyeRigs=[],authoredEyes=[],simpleEyes=[],browRigs=[];
 for(const sign of [-1,1]){
  const x=sign*.30775*.42,y=(7.28415-7.02)*.34,z=(1.24535-.65)*.34;
  const rx=.13815*.42,ry=.13815*.34,rz=.14665*.34;
  const eye=B.MeshBuilder.CreateSphere("anatomical-eye",{diameter:1,segments:24},scene);
  eye.scaling.set(rx*2,ry*2,rz*2);eye.position.set(x,y,z);eye.material=white;eye.parent=parts.head;eye.isPickable=false;meshes.push(eye);
  function cap(name,r,offset,mat){
   const p=[],idx=[],colors=[],col=40,row=12;
   for(let j=0;j<=row;j++)for(let i=0;i<col;i++){
    const t=j/row,a=i*Math.PI*2/col,xx=r*t*Math.cos(a),yy=r*t*Math.sin(a);
    p.push(x+xx,y+yy,z+rz*Math.sqrt(Math.max(0,1-(xx/rx)**2-(yy/ry)**2))+offset);
    if(name==="iris"){
     const striation=.88+.09*Math.sin(a*19+2.3*t)+.04*Math.cos(a*29-t*3.1);
     const ring=1-.60*clamp((t-.77)/.23);
     colors.push(striation*ring,striation*ring,striation*ring,1);
    }
    if(j){const a0=(j-1)*col+i,b0=(j-1)*col+(i+1)%col;idx.push(a0,a0+col,b0,b0,a0+col,b0+col)}
   }
   return mesh(name,p,idx,mat,name==="iris"?colors:null);
  }
  // Frontal globe texture includes both iris and sclera, mapped to the
  // same eyeball radius and rotating with the actual eye pivot.
  const p=[],idx=[],uvs=[],col=48,row=19;
  for(let j=0;j<=row;j++)for(let i=0;i<col;i++){
   const t=j/row,angle=i*Math.PI*2/col,xx=rx*t*Math.cos(angle),yy=ry*t*Math.sin(angle);
   p.push(x+xx,y+yy,z+rz*Math.sqrt(Math.max(0,1-t*t))+.0014);
   uvs.push((sign>0?.5:0)+(.5+.5*t*Math.cos(angle))*.5,.5+.5*t*Math.sin(angle));
   if(j){const a=(j-1)*col+i,b=(j-1)*col+(i+1)%col;idx.push(a,a+col,b,b,a+col,b+col)}
  }
  const authored=mesh("authored-eye-surface",p,idx,texturedEye);authored.setVerticesData(B.VertexBuffer.UVKind,uvs);
  const eyeRig=new B.TransformNode("anatomical-eye-rig",scene);eyeRig.parent=parts.head;
  eyeRig.setPivotPoint(new B.Vector3(x,y,z),B.Space.LOCAL);
  const simple=[cap("iris",.022,.0012,iris),cap("pupil",.010,.002,pupil)];
  for(const e of [eye,authored,...simple])e.parent=eyeRig;
  authoredEyes.push(authored);simpleEyes.push(...simple);
  eyeRigs.push(eyeRig);
 }
 // Sample the outermost facial triangle at each brow coordinate. Keep the
 // arch attached to the actual brow ridge rather than floating in space.
 function frontZ(x,y){
  let best=-Infinity,weights=null,p=anatomical;
  for(let i=0;i<tri.length;i+=3){
   const a=3*tri[i],b=3*tri[i+1],c=3*tri[i+2];
   if(x<Math.min(p[a],p[b],p[c])||x>Math.max(p[a],p[b],p[c])||y<Math.min(p[a+1],p[b+1],p[c+1])||y>Math.max(p[a+1],p[b+1],p[c+1]))continue;
   const u=p[b]-p[a],v=p[c]-p[a],r=p[b+1]-p[a+1],s=p[c+1]-p[a+1],det=u*s-v*r;
   if(Math.abs(det)<1e-10)continue;
   const l=((x-p[a])*s-(y-p[a+1])*v)/det,q=((y-p[a+1])*u-(x-p[a])*r)/det;
   if(l>=0&&q>=0&&l+q<=1){
    const z=p[a+2]*(1-l-q)+p[b+2]*l+p[c+2]*q;
    if(z>best){best=z;weights=[a,b,c,1-l-q,l,q]}
   }
  }
  return {z:best,weights};
 }
 for(const side of [-1,1]){
  const p=[],idx=[],colors=[],samples=[],col=28,row=5;
  for(let j=0;j<=row;j++)for(let i=0;i<=col;i++){
   const t=i/col,x=side*(.057+t*.159),yy=.134+.017*Math.sin(t*Math.PI)-.004*t+(j/row-.5)*.010*Math.sin(t*Math.PI)**.62;
   const {z,weights}=frontZ(x,yy);
   if(!Number.isFinite(z))throw new Error("Invalid brow fit");
   p.push(x,yy,z+.0016);samples.push(weights);
   const tone=.73+.25*Math.sin(Math.PI*t)+.10*Math.sin(i*3.09)*Math.sin(Math.PI*j/row);
   colors.push(tone,tone,tone,1);
   if(i&&j){const a=(j-1)*(col+1)+i-1,b=a+1,c=a+col+1;idx.push(a,c,b,b,c,c+1)}
  }
  const m=mesh("brow",p,idx,brow,colors);browRigs.push({m,idx,samples});
 }
 const originalHair=parts.meshes.filter(m=>hairMesh.test(m.name)).map(m=>({m,p:m.getVerticesData(B.VertexBuffer.PositionKind).slice()}));
 // Keep a close-fitting top and a slight overhang at the hairline. Preserve
 // long hair below the head so the shoulder silhouette remains unchanged.
 for(const {m,p} of originalHair){
  const pos=p.slice(),norm=[];
  for(let i=0;i<pos.length;i+=3){
   const y=p[i+1],x=p[i],z=p[i+2];
   const weight=clamp((y+.12)/.15)*clamp((.54-y)/.12);
   pos[i]=x*(1-.08*weight);
   pos[i+2]=z*(1-.055*weight*(z>0?1:.4));
  }
  B.VertexData.ComputeNormals(pos,m.getIndices(),norm);
  m.setVerticesData(B.VertexBuffer.PositionKind,pos,true);
  m.setVerticesData(B.VertexBuffer.NormalKind,norm,true);
 }
 const croppedHair=mesh("fitted-crop",new Float32Array(scalp.samples.length*3),scalp.indices,parts.materials.hair,scalp.colors);
 croppedHair.setVerticesData(B.VertexBuffer.UVKind,scalp.uvs);
 const oldCap=parts.meshes.find(m=>m.name==="avatar-hair-cap");
 const earAccessory=parts.meshes.filter(m=>/^avatar-(headband|round-ear|bow-wing|bow-knot)$/.test(m.name)).map(m=>({m,position:m.position.clone(),scaling:m.scaling.clone()}));
 const authoredHair={};
 for(const [style,data] of Object.entries(hairAssets)){
  const mat=material("hair-"+data.name,"#503a32",style==="brow"?.015:.07,76);
  mat.diffuseTexture=new B.Texture(new URL("./hair-"+data.name+".webp",import.meta.url).href,scene,false,true);
  mat.diffuseTexture.hasAlpha=true;mat.useAlphaFromDiffuseTexture=true;
  mat.transparencyMode=style==="brow"?B.Material.MATERIAL_ALPHABLEND:B.Material.MATERIAL_ALPHATEST;mat.alphaCutOff=.40;mat.twoSidedLighting=true;if(style==="brow")mat.alpha=.83;
  if(data.name==="short02"){mat.bumpTexture=new B.Texture(new URL("./hair-short02-normal.webp",import.meta.url).href,scene,false,true);mat.bumpTexture.gammaSpace=false;mat.bumpTexture.level=.35;}
  const m=mesh("hair-"+data.name,data.positions,data.indices,mat);
  m.setVerticesData(B.VertexBuffer.UVKind,data.uvs);m.setEnabled(false);
  authoredHair[style]={m,mat,data};
 }
 // Only triangles incident to the moving neck/lids can change normals.
 // For each affected vertex include *all* its incident triangles, so this
 // produces the same smooth normals as a full rebuild.
 const incident=Array.from({length:base.length/3},()=>[]);
 for(let i=0;i<tri.length;i+=3)for(let j=0;j<3;j++)incident[tri[i+j]].push(i);
 function normalRegion(changed){
  const vertices=new Set(),faces=new Set();
  for(const v of changed)for(const f of incident[v])for(let j=0;j<3;j++)vertices.add(tri[f+j]);
  for(const v of vertices)for(const f of incident[v])faces.add(f);
  const indices=[];
  for(const f of [...faces].sort((a,b)=>a-b))indices.push(tri[f],tri[f+1],tri[f+2]);
  return {vertices:[...vertices],indices};
 }
 const neckChanged=Array.from(neckWeights.keys()).filter(i=>neckWeights[i]>0);
 const neckRegion=normalRegion(neckChanged),blinkRegion=normalRegion([...neckChanged,...blinkData.deltas.map(d=>d[0])]);
 let restNormals=[],lastPositions=null;
 function poseNormals(p,closed){
  const region=closed?blinkRegion:neckRegion,affected=[],output=restNormals.slice();
  B.VertexData.ComputeNormals(p,region.indices,affected);
  for(const i of region.vertices)for(let j=0;j<3;j++)output[i*3+j]=affected[i*3+j];
  return output;
 }
 function normalError(){
  if(!lastPositions)return Infinity;
  const expected=[];B.VertexData.ComputeNormals(lastPositions,tri,expected);
  const actual=h.getVerticesData(B.VertexBuffer.NormalKind);let max=0;
  for(let i=0;i<skinUV.sourceIndex.length;i++)for(let j=0;j<3;j++)max=Math.max(max,Math.abs(actual[i*3+j]-expected[skinUV.sourceIndex[i]*3+j]));
  return max;
 }
 let rest=anatomical.slice(),lastPose="",lastBrowBlink=-1,blink=0,eyeOffsets=[],useBrow=false;
 function fitAnchored({m,data},positions,zOffset=0){
  const p=data.positions.slice(),norm=[];
  for(let i=0;i<data.anchors.length;i++){
   const [a,b,c,wa,wb,wc]=data.anchors[i];
   for(let j=0;j<3;j++){
    for(const [k,w] of [[a,wa],[b,wb],[c,wc]])if(k>=0)p[i*3+j]+=w*(positions[k*3+j]-anatomical[k*3+j]);
    if(j===2)p[i*3+j]+=zOffset;
   }
  }
  B.VertexData.ComputeNormals(p,data.indices,norm);
  m.setVerticesData(B.VertexBuffer.PositionKind,p,true);m.setVerticesData(B.VertexBuffer.NormalKind,norm,true);m.refreshBoundingInfo();
 }
 let faceClock=0,nextBlink=3.2,blinkCount=0;
 function fitBrows(positions){
  if(useBrow){fitAnchored(authoredHair.brow,positions,.002);return;}
  for(const {m,idx,samples} of browRigs){
   const p=[],norm=[];
   for(const [a,b,c,wa,wb,wc] of samples){
    for(let j=0;j<3;j++)p.push(positions[a+j]*wa+positions[b+j]*wb+positions[c+j]*wc+(j===2?.0023+.003*blink:0));
   }
   B.VertexData.ComputeNormals(p,idx,norm);m.setVerticesData(B.VertexBuffer.PositionKind,p,true);m.setVerticesData(B.VertexBuffer.NormalKind,norm,true);m.refreshBoundingInfo();
  }
 }
 function deformNeck(closure=blink){
  blink=clamp(closure);
  const joint=parts.head,poseKey=[...joint.position.asArray(),...joint.rotation.asArray(),...joint.scaling.asArray(),blink].join("/");
  if(poseKey===lastPose)return;lastPose=poseKey;
  const current=B.Matrix.Compose(joint.scaling,B.Quaternion.FromEulerAngles(joint.rotation.x,joint.rotation.y,joint.rotation.z),joint.position);
  const bind=B.Matrix.Compose(joint.scaling,B.Quaternion.Identity(),new B.Vector3(0,parts.simple?2.556:2.521,0));
  const correction=bind.multiply(current.invert());
  const p=rest.slice(),v=new B.Vector3(),corrected=new B.Vector3();
  if(blink){for(const [i,x,y,z] of blinkData.deltas){p[i*3]+=x*blink;p[i*3+1]+=y*blink;p[i*3+2]+=z*blink}}
  for(let i=0;i<eyeRigs.length;i++){if(eyeOffsets[i])eyeRigs[i].position.set(eyeOffsets[i][0],eyeOffsets[i][1],eyeOffsets[i][2]-.027*blink)}
  for(let i=0;i<neckWeights.length;i++){const w=neckWeights[i];if(!w)continue;
   v.set(rest[i*3],rest[i*3+1],rest[i*3+2]);
   B.Vector3.TransformCoordinatesToRef(v,correction,corrected);
   p[i*3]=v.x+(corrected.x-v.x)*w;p[i*3+1]=v.y+(corrected.y-v.y)*w;p[i*3+2]=v.z+(corrected.z-v.z)*w;
  }
  if(lastBrowBlink!==blink){fitBrows(p);lastBrowBlink=blink}
  const normals=poseNormals(p,blink>0);lastPositions=p;
  h.updateVerticesData(B.VertexBuffer.PositionKind,expand(p));h.updateVerticesData(B.VertexBuffer.NormalKind,expand(normals));
 }
 // A short, asymmetric blink and modest, coordinated eye gaze at rest.
 // Body pose and face morph remain independent and no player state is saved.
 function animateFace(dt,enabled=true){
  faceClock+=Math.max(0,Math.min(dt,.05));
  if(!enabled){for(const eye of eyeRigs)eye.rotation.set(0,0,0);deformNeck(0);return;}
  let closure=0;
  const t=faceClock-nextBlink;
  if(t>=0&&t<.16){
   const v=t<.067?t/.067:1-(t-.067)/.093;
   closure=.5-.5*Math.cos(Math.PI*clamp(v));
  }else if(t>=.16){
   blinkCount++;nextBlink=faceClock+3.2+1.9*(.5+.5*Math.sin(blinkCount*2.73));
  }
  const yaw=.10*Math.sin(faceClock*.86)+.031*Math.sin(faceClock*2.19);
  const pitch=.027*Math.sin(faceClock*1.17);
  for(const eye of eyeRigs)eye.rotation.set(pitch,yaw,0);
  deformNeck(closure);
 }
 function apply(a){
  applyOriginal(a);
  const fitted=a.hairStyle==="crop";
  const authored=a.hairModel!=="sculpt"&&["none","round ears","rose ears"].includes(a.hat)&&Object.hasOwn(authoredHair,a.hairStyle);
  croppedHair.setEnabled(fitted);
  oldCap.setEnabled(!fitted&&!authored);
  if(fitted||authored)for(const m of parts.groups[a.hairStyle])m.setEnabled(false);
  useBrow=a.hairModel!=="sculpt";
  for(const [style,{m}] of Object.entries(authoredHair))m.setEnabled(style==="brow"?useBrow:authored&&style===a.hairStyle);
  for(const {m} of browRigs)m.setEnabled(!useBrow);
  for(const {m,position,scaling} of earAccessory){
   m.position.copyFrom(position);m.scaling.copyFrom(scaling);
   if(authored&&a.hat.endsWith("ears")){
    const narrow=a.hairStyle==="classic"?.88:.98;
    if(m.name==="avatar-headband"){m.scaling.x*=narrow;m.scaling.y*=.80;m.position.y+=.065;}
    else {m.position.x*=narrow;m.position.y-=.008;}
   }
  }
  for(const m of parts.meshes)if(feature.test(m.name))m.setEnabled(false);
  const s=color(a.skin),hc=color(a.hair);
  const textured=a.skinMaterial!=="sculpt";
  skin.diffuseTexture=textured?complexionTexture:null;skin.bumpTexture=textured?microNormal:null;
  skin.diffuseColor=s.scale(textured?.96:.90);skin.emissiveColor=s.scale(.13);
  brow.diffuseColor=hc.scale(.72);authoredHair.brow.mat.diffuseColor=hc.scale(.85);authoredHair.brow.mat.emissiveColor=hc.scale(.055);
  const detailedEyes=a.eyeModel!=="simple";
  texturedEye.diffuseTexture=eyeTextures[a.eyes]||eyeTextures.hazel;
  for(const m of authoredEyes)m.setEnabled(detailedEyes);
  for(const m of simpleEyes)m.setEnabled(!detailedEyes);
  iris.diffuseColor=color(({blue:"#457cb1",green:"#437449",brown:"#603823",grey:"#758391"})[a.eyes]||"#876338");
  const positions=anatomical.slice(),colors=[];
  const sex=a.gender==="female"?.42:-.42;
  eyeOffsets=morph.eyes.map(d=>d.map(x=>x*sex));
  for(let i=0;i<eyeRigs.length;i++)eyeRigs[i].position.set(...eyeOffsets[i]);
  for(let i=0;i<positions.length;i+=3){
   const x=anatomical[i],y=anatomical[i+1],z=anatomical[i+2],u=Math.abs(x);
   const jaw=g(0,y+.245,1,.09),cheek=g(0,y+.09,1,.09);
   for(let c=0;c<3;c++)positions[i+c]+=sex*morph.positions[i+c]*(1-neckWeights[i/3]);
   positions[i]*=1+(a.face==="angular"?.035*jaw-.02*cheek:a.face==="round"?.037*jaw+.033*cheek:0);
   const tint=textured?.33:1;
   const front=clamp(z/.22),flush=g(u-.17,y-.010,.105,.07)*front,
    lip=g(x,y+.155,.094,.025)*front,orbital=g(u-.13,y-.11,.065,.041)*front,
    nose=g(x,y+.015,.08,.055)*front,grain=.986+.014*Math.sin(i*17.123);
   // Softly tinted lip and cheeks; beard preview uses tint, not finished strand geometry.
   const stache=g(x,y+.109,.117,.027)*front;
   const jawMask=clamp((-.185+.11*(u/.30)**2-y)/.055)*front*clamp((y+.34)/.04);
   const beard=a.beard==="moustache"?stache:a.beard==="goatee"?jawMask*clamp((.13-u)/.04)+.7*stache:
       ["stubble","full beard"].includes(a.beard)?jawMask+.6*stache:0;
   const coverage=clamp(beard)*(a.beard==="stubble"?.18:.47)*(.8+.2*Math.sin(i*41.2));
   colors.push(
    grain*(1-tint*(.065*lip+.026*orbital))*(1-coverage)+hc.r*coverage,
    grain*(1-tint*(.25*lip+.055*flush+.024*nose+.035*orbital))*(1-coverage)+hc.g*coverage,
    grain*(1-tint*(.20*lip+.040*flush+.02*nose+.035*orbital))*(1-coverage)+hc.b*coverage,1);
  }
  // A small authored mouth proportion adjustment removes the exaggerated
  // pout. Friendly raises the mouth corners without opening the mouth.
  for(const [i,x,y,z] of mouthData.proportions){positions[i*3]+=x;positions[i*3+1]+=y;positions[i*3+2]+=z}
  const smile=a.expression==="neutral"?0:.88;
  for(const [i,x,y,z] of mouthData.friendly){positions[i*3]+=x*smile;positions[i*3+1]+=y*smile;positions[i*3+2]+=z*smile}
  if(authored){
   const asset=authoredHair[a.hairStyle];fitAnchored(asset,positions);
   asset.mat.diffuseColor=hc.scale(1.16);asset.mat.emissiveColor=hc.scale(.08);
  }
  if(fitted){
   const p=[],norm=[];for(const [a,b,c,wa,wb,wc,dx,dy,dz] of scalp.samples){
    for(let j=0;j<3;j++)p.push(positions[3*a+j]*wa+positions[3*b+j]*wb+positions[3*c+j]*wc+(j===0?dx:j===1?dy:dz));
   }
   B.VertexData.ComputeNormals(p,scalp.indices,norm);croppedHair.updateVerticesData(B.VertexBuffer.PositionKind,p,true);croppedHair.updateVerticesData(B.VertexBuffer.NormalKind,norm);
  }
  rest=positions;restNormals=[];B.VertexData.ComputeNormals(rest,tri,restNormals);lastPose="";lastBrowBlink=-1;deformNeck();
  h.setVerticesData(B.VertexBuffer.ColorKind,expand(colors,4),true);
 }
 parts.fill.includedOnlyMeshes=[...parts.fill.includedOnlyMeshes,...meshes];
 return {apply,meshes,head:h,deformNeck,animateFace,normalError};
}

// Explicit opt-in integration for the branch test. The same appearance and
// pose interfaces are retained, and no experimental choice is saved.
export function attachGameAnatomy(scene,parts,appearance){
 const poseOriginal=parts.updatePose.bind(parts),lab=attachAnatomicalHead(scene,parts);
 lab.apply(appearance);
 parts.apply=a=>lab.apply(a);
 parts.updatePose=(...args)=>{poseOriginal(...args);lab.animateFace(args[0]||0);};
 parts.meshes.push(...lab.meshes);
 parts.root.metadata={...(parts.root.metadata||{}),anatomicalPreview:true};
 return parts;
}
