import {railwayKit} from './scenery-kit.js?v=station-immersion1';
import {buildRailroadTrain} from './train-model.js?v=station-immersion1';
import {platformStation,railroadGuardLines,railroadFloorY} from './station-layout.js?v=station-immersion1';
import {createExplorer} from '../../avatar.js?v=arrival-hotel-0051';
// Train model and boarding geometry match the moving ride. The parked model
// does not animate wheels or create a separate engine/scene.
export function buildStationRollingStock(scene,root,spec,{compact=false,materialPool=null,far=false}={}){
 const t=buildRailroadTrain(scene,{compact,parked:true,materialPool,far});t.root.parent=root;
 t.root.position.set(spec.train.x,spec.train.y,spec.train.z);t.root.rotation.y=spec.train.yaw;
 t.root.name=spec.id+'-parked-railroad-train';
 // The moving scene uses articulated wheels. At a parked platform, bake
 // child pieces into material batches in place. All transforms are copied
 // before the final root translation/rotation is restored.
 const B=BABYLON,position=t.root.position.clone(),yaw=t.root.rotation.y;
 t.root.position.setAll(0);t.root.rotation.y=0;t.root.computeWorldMatrix(true);
 const groups=new Map();for(const m of t.root.getChildMeshes()){if(compact)compactActorMesh(m);m.computeWorldMatrix(true);if(!groups.has(m.material))groups.set(m.material,[]);groups.get(m.material).push(m);}
 for(const group of groups.values()){if(group.length<2)continue;const m=B.Mesh.MergeMeshes(group,true,true);if(m){m.parent=t.root;m.isPickable=false;}}
 t.root.position.copyFrom(position);t.root.rotation.y=yaw;t.root.computeWorldMatrix(true);
 t.root.metadata.vertices=t.root.getChildMeshes().reduce((n,m)=>n+m.getTotalVertices(),0);
 return t;
}
export function buildStationRails(scene,root,spec,k){
 const {box,rod,ball,cyl}=k,{x,z,y,minX,maxX,gauge}=spec.train,len=maxX-minX,cx=(maxX+minX)/2;
 box('iron',cx,y-.34,z,len,.44,2.92);
 box('woodDark',cx,y-.068,z,len,.15,2.90);
 const tieSpacing=k.compact?.72:.58;let tie=0;
 for(let X=minX+.2;X<maxX-.12;X+=tieSpacing,tie++){
  box('wood',X,y+.09,z,.25,.13,2.36);
  // Minute fastener plates are visible on the desktop model; compact
  // retains an occasional plate and all full-length rails/sleepers.
  if(!k.compact||tie%3===0)for(const side of [-1,1])box('black',X,y+.145,z+side*gauge/2,.21,.03,.18);
 }
 for(const side of [-1,1]){
  box('black',cx,y+.145,z+side*gauge/2,len,.10,.13);
  box('rail',cx,y+.195,z+side*gauge/2,len,.043,.060);
 }
 for(const end of [-1,1]){const X=cx+end*(len/2-.22);box('ruby',X,y+.46,z,.20,.24,2.29);
  for(const d of [-.86,.86])rod('iron',[X-end*.8,y+.12,z+d],[X,y+.58,z+d],.06,6);}
}
function guard(k,id,line,mainFloor){
 const {box,cyl,rod,ball}=k,dx=line.x1-line.x0,dz=line.z1-line.z0,len=Math.hypot(dx,dz),n=Math.ceil(len/(k.compact?1.18:.92));
 const point=(t,offset)=>{let x=line.x0+dx*t,z=line.z0+dz*t;return [x,railroadFloorY(x,z)+offset,z];};
 // Top and lower rails follow the real stair pitch, with balusters and
 // stone capped posts. Guards are closed along the track boarding edge.
 const cuts=k.compact?[0,1]:Array.from({length:n+1},(_,i)=>i/n);

 for(let i=0;i<cuts.length-1;i++){const t=cuts[i],T=cuts[i+1];
  for(const y of [.29,.91])rod('iron',point(t,y),point(T,y),y>.5?.045:.032,k.compact?4:7);
 }
 const pickets=Math.ceil(len/(k.compact?.43:.27));
 for(let i=0;i<=pickets;i++){const t=i/pickets,q=point(t,0);
  const heavy=i%4===0||i===pickets;rod('iron',[q[0],q[1]+.10,q[2]],[q[0],q[1]+.98,q[2]],heavy?.044:.019,k.compact?4:heavy?7:5);
  if(heavy)ball('brass',q[0],q[1]+1.025,q[2],.060,.062,.06,k.compact?3:5);
 }
}
// Readable visitor-scale brick courses across every riser and side wall.
// Box UVs normally restart on each .33m step, producing giant distorted
// vertical strips on a 5.88m stair. Use local/world masonry coordinates
// instead; adjacent faces and risers share the same atlas orientation.
function masonryBox(k,key,x,y,z,w,h,d){
 const m=k.box(key,x,y,z,w,h,d),B=BABYLON,S=m.getVerticesData(B.VertexBuffer.PositionKind),N=m.getVerticesData(B.VertexBuffer.NormalKind),U=[];
 const brick=key==='brick',u=brick?.27:.19,v=brick?.50:.72;
 for(let i=0;i<S.length;i+=3){const X=S[i]+x,Y=S[i+1]+y,Z=S[i+2]+z;
  if(Math.abs(N[i+1])>.6)U.push(X*u,Z*u);else if(Math.abs(N[i])>.6)U.push(Z*u,Y*v);else U.push(X*u,Y*v);
 }
 m.setVerticesData(B.VertexBuffer.UVKind,U,false);return m;
}
// Tall retaining walls face Town Square, so give them actual Victorian
// plinth courses, pilasters and blind undercroft doors instead of a blank
// terracotta block. Trim never extends beyond the existing guard margin.
function mainStairMasonry(k,spec){
 const {box,rod,arch,node,poly}=k,root=k.root;
 for(const f of spec.stairs){const len=f.maxZ-f.minZ,cz=(f.maxZ+f.minZ)/2;
  for(const side of [-1,1]){const x=(side<0?f.minX:f.maxX)+side*.035;
   box('sand',x,.145,cz,.105,.25,len-.09);
   // Four low-relief sandstone piers across each side of the retaining wall.
   for(const t of [.08,.36,.63,.92]){const z=f.minZ+t*len,Y=railroadFloorY((f.minX+f.maxX)/2,z);if(Y<.65)continue;
    box('stone',x,(Y-.20)/2+.10,z,.10,Y-.36,.18);box('sand',x,.25,z,.15,.15,.32);
    box('sand',x,Y-.15,z,.15,.13,.31);
   }
  }
 }
 const high=spec.stairs[1];
 // Two shallow arched timber panels facing the central path; stone spring
 // blocks, bevelled keystones and tiny ironwork read at normal camera scale.
 for(const z of [17.48,19.24]){const h=node('retaining-door',root,high.maxX+.039,0,z);h.rotation.y=Math.PI/2;
  const spring=1.87,r=.51;box('woodDark',0,1.09,.012,1.04,1.61,.038,h);
  const P=[0,spring,.035],I=[];for(let i=0;i<=12;i++){const a=i/12*Math.PI;P.push(r*Math.cos(a),spring+r*Math.sin(a),.035);if(i)I.push(0,i+1,i);}
  poly('woodDark',P,I,h);arch('stone',0,spring,.046,r,.14,.105,13,h);
  for(const x of [-.62,.62]){box('sand',x,1.01,.052,.16,1.53,.115,h);box('stone',x,.25,.066,.23,.18,.17,h);box('stone',x,spring-.04,.075,.24,.14,.155,h);}
  box('sand',0,spring+r+.095,.078,.18,.22,.16,h);
  for(const x of [-.35,-.12,.12,.35])box('wood',x,1.09,.036,.055,1.57,.022,h);
  for(const y of [.62,1.42])box('iron',0,y,.048,.94,.062,.035,h);
  box('brass',.28,1.21,.066,.06,.14,.025,h);
 }
 const l=spec.landing,p=spec.platform;
 if(l){const w=l.maxX-l.minX,x=(l.minX+l.maxX)/2;box('sand',x,.145,l.minZ-.034,w,.25,.105);for(const X of [l.minX+.24,x,l.maxX-.24]){box('stone',X,l.floor*.46,l.minZ-.044,.18,l.floor-.45,.13);box('sand',X,.24,l.minZ-.059,.27,.14,.17);}}
 for(const side of [-1,1]){const x=(side<0?p.minX:p.maxX)+side*.035,d=p.maxZ-p.minZ;box('sand',x,.145,(p.minZ+p.maxZ)/2,.105,.25,d-.1);for(const z of [p.minZ+.22,p.maxZ-.22]){box('stone',x,(spec.floor-.35)/2+.10,z,.12,spec.floor-.52,.22);box('sand',x,.29,z,.16,.20,.33);box('sand',x,spec.floor-.29,z,.16,.19,.33);}}
}
export function buildPlatformArchitecture(scene,root,id,k){
 const spec=platformStation(id),{platform:p,stair:s,floor}=spec,{box,rod,ball,arch,sign,lamp}=k;
 const width=p.maxX-p.minX,depth=p.maxZ-p.minZ,cx=(p.maxX+p.minX)/2,cz=(p.maxZ+p.minZ)/2;
 // Individual atlas bricks should remain human-scale on a broad wall.
 const brick=k.material('brick').diffuseTexture,stone=k.material('stone').diffuseTexture;
 if(brick){brick.wrapU=brick.wrapV=BABYLON.Texture.WRAP_ADDRESSMODE;brick.uScale=id==='main-street'?3.1:4.8;brick.vScale=1.9;}
 if(stone){stone.wrapU=stone.wrapV=BABYLON.Texture.WRAP_ADDRESSMODE;stone.uScale=id==='main-street'?2.6:4.5;stone.vScale=1.25;}

 // Solid plinth makes exclusive stair/landing footprint. No conflicting
 // ground-level passage runs underneath, so remote floor height is unambiguous.
 masonryBox(k,'brick',cx,(floor-.13)/2,cz,width,floor-.13,depth);
 masonryBox(k,'stone',cx,floor-.13,cz,width+.12,.22,depth+.12);
 box('sand',cx,floor-.023,cz,width+.08,.046,depth+.08);
 // Individual slabs, ivory safety edge and tactile strip.
 for(let i=p.minX+.4;i<p.maxX-.15;i+=(k.compact?1.08:.84))box('mortar',i,floor+.003,cz,.021,.010,depth-.12);
 box('ivory',cx,floor+.012,p.maxZ-.18,width-.12,.021,.13);
 box('gold',cx,floor+.015,p.maxZ-.42,width-.12,.018,.068);
 if(id==='main-street'){
  // Recessed boarded arcade panels, cornice and corner pilasters keep the
  // large new raised platform visually subordinate to the station itself.
  box('cream',cx,.31,p.minZ-.034,width,.34,.13);
  box('sand',cx,floor-.38,p.minZ-.04,width,.18,.16);
  for(let x=p.minX+1.15;x<p.maxX-.72;x+=2.20){
   box('woodDark',x,1.80,p.minZ-.075,1.64,2.86,.09);
   arch('stone',x,2.88,p.minZ-.12,.82,.17,.22,11);
   for(const d of [-.92,.92])box('stone',x+d,1.58,p.minZ-.13,.21,3.0,.23);
   box('wood',x,1.36,p.minZ-.15,1.17,1.68,.049);
   for(const d of [-.38,0,.38])box('woodDark',x+d,1.36,p.minZ-.184,.042,1.64,.026);
   box('iron',x,2.55,p.minZ-.15,1.25,.10,.04);
  }
 }else{
  box('stone',cx,.17,p.minZ-.04,width,.24,.11);
  for(let x=p.minX+.42;x<p.maxX-.2;x+=1.6)box('cream',x,floor*.47,p.minZ-.055,.14,.70,.12);
 }
 // Every visible stair tread has a matching movement height. Run/rise are
 // measured from exported bounds. Solid risers prevent clipping underneath.
 for(const flight of spec.stairs){
  const dir=Math.sign(flight.to-flight.from),run=Math.abs(flight.to-flight.from)/flight.steps,rise=(flight.endY-flight.startY)/flight.steps;
  for(let i=0;i<flight.steps;i++){
   const y=flight.startY+(i+1)*rise,a=flight.from+dir*(i+.5)*run;
   const X=flight.axis==='x'?a:(flight.minX+flight.maxX)/2,Z=flight.axis==='z'?a:(flight.minZ+flight.maxZ)/2,W=flight.axis==='x'?run+.005:flight.maxX-flight.minX,D=flight.axis==='z'?run+.005:flight.maxZ-flight.minZ;
   masonryBox(k,'brick',X,(y-.075)/2,Z,W,y-.075,D);
   masonryBox(k,'stone',X,y-.039,Z,W+.025,.078,D+.04);
   if(flight.axis==='x')box('mortar',X-dir*(run/2-.035),y+.001,Z,.055,.009,D-.08);
   else box('mortar',X,y+.001,Z-dir*(run/2-.035),W-.08,.009,.055);
  }
 }
 if(spec.landing){const l=spec.landing,w=l.maxX-l.minX,d=l.maxZ-l.minZ,x=(l.minX+l.maxX)/2,z=(l.minZ+l.maxZ)/2;
  masonryBox(k,'brick',x,(l.floor-.16)/2,z,w,l.floor-.16,d);
  masonryBox(k,'stone',x,l.floor-.08,z,w+.06,.16,d+.06);
  for(let X=l.minX+.4;X<l.maxX-.2;X+=.82)box('mortar',X,l.floor+.004,z,.021,.009,d-.08);
 }
 if(id==='main-street')mainStairMasonry(k,spec);
 for(const l of railroadGuardLines(id))guard(k,id,l,floor);
 // Clear signage at the base; no misleading grade-level 'Board Here' UI.
 if(id==='main-street'){
  const {x,z,halfSpacing}=spec.waySign;
  for(const d of [-halfSpacing,halfSpacing])box('iron',x+d,2.225,z,.085,4.45,.10);
  sign('RAILROAD','STAIRS TO PLATFORM',x,4.10,z,2.12,.62,root,false);
  sign('MAIN STREET','PLATFORM 1 • CONDUCTOR',(p.minX+p.maxX)/2,floor+1.26,p.maxZ-.17,2.60,.52,root,true);
  lamp(p.minX+.52,floor,p.minZ+.12,root,.83);lamp(p.maxX-.30,floor,p.minZ+.12,root,.83);
 }else{
  const {x,z,halfSpacing}=spec.waySign;
  for(const d of [-halfSpacing,halfSpacing])box('woodDark',x+d,1.22,z,.10,2.4,.10);
  sign('RAILROAD','PLATFORM STAIRS →',x,2.15,z,2.18,.55,root,true);
  sign('FANTASYLAND','PLATFORM 1 • CONDUCTOR',-73.95,floor+1.14,p.maxZ-.12,2.89,.55,root,true);
  lamp(p.minX+.48,floor,p.minZ+.12,root,.84);lamp(p.maxX-.35,floor,p.minZ+.12,root,.84);
 }
 return spec;
}
// Deterministic static LOD of the existing avatar, not a different face or
// character. Weld a fine local grid per individual mesh; preserve UV seams,
// normals and material boundaries; never modify the signed-in player's rig.
function compactActorMesh(mesh){
 const B=BABYLON,P=mesh.getVerticesData(B.VertexBuffer.PositionKind),N=mesh.getVerticesData(B.VertexBuffer.NormalKind),U=mesh.getVerticesData(B.VertexBuffer.UVKind),I=mesh.getIndices();
 if(!P||!I||P.length<270)return;
 let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(let i=0;i<P.length;i++) {let j=i%3;lo[j]=Math.min(lo[j],P[i]);hi[j]=Math.max(hi[j],P[i]);}
 const name=mesh.name,res=name.includes('avatar-head')?20:name.includes('hair')?11:name.includes('shoe')?7:name.includes('body')||name.includes('jacket')?10:5;
 const step=Math.max(...hi.map((n,i)=>n-lo[i]))/res;if(!(step>0))return;
 const groups=new Map(),map=[],points=[],normals=[],uvs=[],counts=[];
 for(let i=0;i<P.length/3;i++){
  const a=i*3,b=i*2,n=N?[N[a],N[a+1],N[a+2]]:[0,1,0],u=U?U[b]:0,v=U?U[b+1]:0;
  const key=[...P.slice(a,a+3).map((x,j)=>Math.round((x-lo[j])/step)),u<.023?0:u>.977?2:1,v<.023?0:v>.977?2:1].join('|');
  let g=groups.get(key)||[],j=g.find(q=>{const k=q*3,l=q*2,m=counts[q];return (normals[k]*n[0]+normals[k+1]*n[1]+normals[k+2]*n[2])/m>.52&&(!U||Math.abs(uvs[l]/m-u)<.20&&Math.abs(uvs[l+1]/m-v)<.20);});
  if(j==null){j=counts.length;g.push(j);groups.set(key,g);counts.push(1);points.push(P[a],P[a+1],P[a+2]);normals.push(...n);uvs.push(u,v);}
  else{counts[j]++;for(let c=0;c<3;c++){points[j*3+c]+=P[a+c];normals[j*3+c]+=n[c];}uvs[j*2]+=u;uvs[j*2+1]+=v;}
  map[i]=j;
 }
 if(counts.length>.91*P.length/3)return;
 const ix=[];for(let i=0;i<I.length;i+=3){const a=map[I[i]],b=map[I[i+1]],c=map[I[i+2]];if(a!==b&&b!==c&&a!==c)ix.push(a,b,c);}
 if(ix.length<12)return;
 for(let i=0;i<counts.length;i++){const f=counts[i],n=Math.hypot(...normals.slice(i*3,i*3+3))||1;for(let j=0;j<3;j++){points[i*3+j]/=f;normals[i*3+j]/=n;}uvs[i*2]/=f;uvs[i*2+1]/=f;}
 mesh.makeGeometryUnique?.();mesh.skeleton=null;
 for(const kind of mesh.getVerticesDataKinds())if(![B.VertexBuffer.PositionKind,B.VertexBuffer.NormalKind,B.VertexBuffer.UVKind].includes(kind))mesh.removeVerticesData(kind);
 const vd=new B.VertexData();vd.positions=points;vd.normals=normals;if(U)vd.uvs=uvs;vd.indices=ix;vd.applyToMesh(mesh);mesh.refreshBoundingInfo();
}
export function buildConductor(scene,root,spec,{compact=true,makeAvatar=null,onTalk=()=>{}}={}){
 const B=BABYLON,source=new B.TransformNode(spec.id+'-conductor-source',scene),actor=new B.TransformNode(spec.id+'-railroad-conductor',scene);
 const before={materials:new Set(scene.materials),textures:new Set(scene.textures),lights:new Set(scene.lights),skeletons:new Set(scene.skeletons)};
 const look={name:spec.id==='main-street'?'Henri':'Émile',gender:'male',face:'oval',skin:spec.id==='main-street'?'#eab991':'#a96f4f',hair:'#342c27',hairStyle:'side part',eyes:'brown',outfit:'#23374a',outfitStyle:'classic',trousers:'#253344',bottoms:'chinos',shoes:'boots',hat:'none',glasses:'none',beard:'none',earrings:'none',freckles:'none',build:'average',eyeShape:'almond',eyeSize:'medium',brows:'natural',nose:'classic'};
 let parts;
 try{parts=makeAvatar?makeAvatar(scene,source,look):createExplorer(scene,source,look,true,null,{lanyard:false});parts.updatePose?.(0);
  const groups=new Map();for(const mesh of parts.meshes.filter(m=>m.isEnabled()&&m.getTotalVertices()>0)){if(compact&&/avatar-nail|shoe-eyelet|boot-lace-color/.test(mesh.name)){mesh.dispose(false,false);continue;}if(compact)compactActorMesh(mesh);mesh.computeWorldMatrix(true);const key=mesh.material?.uniqueId+':'+mesh.getVerticesDataKinds().sort().join(',');if(!groups.has(key))groups.set(key,[]);groups.get(key).push(mesh);}
  const merged=[];for(const group of groups.values()){const mesh=B.Mesh.MergeMeshes(group,true,true);if(mesh){mesh.parent=actor;merged.push(mesh);}}
  source.dispose(false,false);
  for(const l of scene.lights.filter(l=>!before.lights.has(l)))l.dispose();
  for(const sk of scene.skeletons.filter(sk=>!before.skeletons.has(sk)))sk.dispose();
  const used=new Set(merged.map(m=>m.material));for(const m of scene.materials.filter(m=>!before.materials.has(m)&&!used.has(m)))m.dispose(false,false);
  const textures=new Set([...used].flatMap(m=>m?.getActiveTextures?.()||[]));for(const t of scene.textures.filter(t=>!before.textures.has(t)&&!textures.has(t)))t.dispose();
  if(!merged.length)throw Error('Conductor model unavailable');
  // Authored railway conductor peaked cap, gold braid, uniform buttons,
  // breast insignia and cream shirt-front distinguish this cast member.
  const k=railwayKit(scene,actor,{compact,prefix:spec.id+'-conductor',textures:false}),{cyl,ball,box}=k;
  cyl('#23374a',0,3.04,-.02,.326,.18,'y',.93,20);
  cyl('brass',0,2.986,-.02,.329,.046,'y',1,20);
  const peak=ball('black',0,2.963,.185,.365,.053,.216,10);
  ball('brass',0,3.047,.302,.042,.056,.02,6);
  box('ivory',0,2.15,.231,.16,.22,.025);
  box('ruby',0,2.12,.25,.063,.16,.022);
  for(let y=1.65;y<2.05;y+=.12)ball('brass',.095,y,.235,.025,.028,.022,5);
  box('brass',-.20,2.00,.244,.16,.075,.025);
  k.batchAll();
  actor.parent=root;actor.position.set(spec.conductor.x,spec.conductor.y,spec.conductor.z);actor.rotation.y=spec.conductor.yaw;
  actor.scaling.setAll(.87);
  const action=new B.ActionManager(scene);action.registerAction(new B.ExecuteCodeAction(B.ActionManager.OnPickTrigger,()=>onTalk(spec.id)));
  for(const m of actor.getChildMeshes()){m.isPickable=true;m.actionManager=action;}
  actor.metadata={railroadConductor:true,name:look.name,station:spec.id,compact};return actor;
 }catch(error){source.dispose(false,false);actor.dispose(false,true);throw error;}
}
