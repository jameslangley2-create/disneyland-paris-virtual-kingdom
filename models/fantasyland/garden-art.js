// Visitor-scale horticulture, sculptural foliage, handmade curb stones and
// warm Victorian/storybook lights. Method names are used by both courtyard
// and Small World, but all geometry is authored anew and batched by region.
import {seeded,lampPoolMaterial} from './art-surfaces.js?v=vmkland1';
const PI=Math.PI,T=PI*2;
export function createStorybookGardens(scene,parent,shadows,{compact=false,prefix='story-garden',seed=53193}={}){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,R=seeded(seed),root=new B.TransformNode(prefix,scene);root.parent=parent;
 const colors={foliage:'#ffffff',blossom:'#ffffff',flower:'#ffffff',bark:'#ffffff',stone:'#ffffff',soil:'#60503c',iron:'#263e32',gold:'#b98b4c',glass:'#f9cd73',bulb:'#ffe9ba'};
 const mats={},groups=new Map(),counts={trees:0,flowers:0,curbs:0,lamps:0},cache=new Map(),TEX=[];
 const foliage=['#244a31','#315f35','#456e38','#56814a','#719a52','#8aaa5e'];
 const blossom=['#9b547b','#bf7f9b','#d58cae','#e4aac8','#ebc4dd','#f6d3e7','#fff0e8'];
 const petal=['#a74177','#cc608b','#e27ba8','#e99abc','#efb4c9','#f6c9d6','#fff0e9'];
 const stoneColors=['#9a887f','#b4a396','#bfae9d','#cbbba9','#d4c3aa','#d9cbb7'];
 const barkColors=['#3c332e','#594335','#735643','#83634b'];
 for(const [k,h] of Object.entries(colors)){
  const m=mats[k]=new B.StandardMaterial(prefix+'-'+k,scene);m.diffuseColor=B.Color3.FromHexString(h);m.specularColor.setAll(k==='gold'?.22:k==='glass'?.30:.025);m.specularPower=k==='gold'?64:35;m.backFaceCulling=k!=='flower';
  if(k==='blossom')m.emissiveColor.set(.036,.018,.034);if(k==='foliage')m.emissiveColor.set(.017,.025,.014);
  if(k==='glass')m.emissiveColor.set(.81,.47,.14);if(k==='bulb'){m.emissiveColor.set(1,.76,.35);m.disableLighting=true;}
 }
 const unitBox=B.VertexData.CreateBox({size:1}),ico=B.VertexData.CreateIcoSphere({radius:1,subdivisions:1,flat:false}),icoDetail=B.VertexData.CreateIcoSphere({radius:1,subdivisions:compact?1:2,flat:false}),tiny=B.VertexData.CreatePolyhedron({type:1,size:1});
 const sphere=B.VertexData.CreateSphere({diameter:1,segments:compact?5:8}),identity=Q.Identity();
 const v=new V(),n=new V(),out=new V(),mat=new B.Matrix(),colorCache=new Map();
 function color(hex){if(!colorCache.has(hex))colorCache.set(hex,B.Color3.FromHexString(hex));return colorCache.get(hex);}
 function bin(x,z,key){const id=Math.floor((x+100)/14)+'/'+Math.floor((z+170)/14)+'/'+key;if(!groups.has(id))groups.set(id,{key,p:[],n:[],u:[],i:[],c:[]});return groups.get(id);}
 function append(k,src,x,y,z,sx,sy,sz,q=identity,hex='#ffffff',vari=0,distort=0){
  if(!(sx>0&&sy>0&&sz>0))return;const g=bin(x,z,k),base=g.p.length/3,C=color(hex);B.Matrix.FromQuaternionToRef(q,mat);
  for(let j=0;j<src.positions.length;j+=3){
   const X=src.positions[j],Y=src.positions[j+1],Z=src.positions[j+2],noise=1+distort*Math.sin(X*17.1+Z*12.3+Y*9.47);
   v.set(X*sx*noise,Y*sy*noise,Z*sz*noise);V.TransformCoordinatesToRef(v,mat,out);g.p.push(x+out.x,y+out.y,z+out.z);
   n.set(src.normals[j]/sx,src.normals[j+1]/sy,src.normals[j+2]/sz);V.TransformNormalToRef(n,mat,out);out.normalize();g.n.push(out.x,out.y,out.z);
   const c=Math.max(.68,Math.min(1.13,1+vari*(.6*Y+.4*Math.sin(X*31+Z*13+Y*7))));g.c.push(Math.min(1,C.r*c),Math.min(1,C.g*c),Math.min(1,C.b*c),1);g.u.push(src.uvs?.[j/3*2]??0,src.uvs?.[j/3*2+1]??0);
  }for(const i of src.indices)g.i.push(base+i);
 }
 const box=(k,x,y,z,sx,sy,sz,hex='#ffffff',yaw=0)=>append(k,unitBox,x,y,z,sx,sy,sz,yaw?Q.RotationAxis(B.Axis.Y,yaw):identity,hex,.025);
 function cyl(k,x,y,z,r,h,top=1,segments=12,hex='#ffffff',sx=1,sz=1){const id=segments+'/'+top;if(!cache.has(id))cache.set(id,B.VertexData.CreateCylinder({height:1,diameterTop:top,diameterBottom:1,tessellation:segments}));append(k,cache.get(id),x,y,z,r*2*sx,h,r*2*sz,identity,hex,.06);}
 function tapered(k,a,b,r0,r1,hex='#ffffff',seg=7){const A=V.FromArray(a),D=V.FromArray(b).subtract(A),L=D.length();if(L<.003||r0<.003)return;const C=A.add(D.scale(.5)),ratio=Math.round(r1/r0*20)/20,id=seg+'/'+ratio;if(!cache.has(id))cache.set(id,B.VertexData.CreateCylinder({height:1,diameterTop:ratio,diameterBottom:1,tessellation:seg}));append(k,cache.get(id),C.x,C.y,C.z,r0*2,L,r0*2,Q.FromUnitVectorsToRef(V.Up(),D.normalize(),new Q()),hex,.09);}
 function lobe(k,x,y,z,rx,ry,rz,hex,detail=false){append(k,detail?icoDetail:ico,x,y,z,rx,ry,rz,Q.RotationYawPitchRoll(R()*T,(R()-.5)*.30,(R()-.5)*.29),hex,.20,.09);}
 const ball=(k,x,y,z,rx,ry,rz,hex='#ffffff')=>append(k,sphere,x,y,z,2*rx,2*ry,2*rz,identity,hex,.03);
 // A narrow sculpted petal and pointed leaf, surface normals computed once.
 function leafShape(petalShape=false){
  const P=[0,0,0,-.27,.02,.48,-.22,.07,.82,0,.10,1,.22,.07,.82,.27,.02,.48,0,.16,.54],I=[0,6,1,1,6,2,2,6,3,3,6,4,4,6,5,5,6,0],N=[],U=[0,0,-.27,.48,-.22,.82,0,1,.22,.82,.27,.48,0,.54];if(petalShape){P[3]=-.40;P[6]=-.36;P[12]=.36;P[15]=.40;P[10]=.13;P[18]=0;P[19]=.025;}B.VertexData.ComputeNormals(P,I,N);return {positions:P,normals:N,uvs:U,indices:I};
 }
 const blade=leafShape(false),petalMesh=leafShape(true);
 function flower(x,y,z,r,variant=0){const tint=petal[variant%petal.length],rot=R()*T;
  const leaves=compact?3:4;
  for(let a=0;a<leaves;a++){const angle=rot+a*T/leaves,tilt=.22+R()*.24;append('flower',blade,x,y-.045,z,r*1.05,r*.80,r*1.52,Q.RotationYawPitchRoll(angle,-tilt,.15),foliage[2+(a+variant)%3],.07);}
  const height=y+.02+r*.16;for(let j=0;j<5;j++){const angle=rot+j*T/5;append('flower',petalMesh,x,height,z,r*.92,r*.44,r,Q.RotationYawPitchRoll(angle,.10,0),tint,.08);}
  // Folded inner petals, not a flat daisy card.
  if(!compact)for(let j=0;j<3;j++)append('flower',petalMesh,x,height+r*.08,z,r*.59,r*.73,r*.61,Q.RotationYawPitchRoll(rot+.62+j*T/3,-.52,.08),petal[Math.min(6,(variant%7)+1)],.08);
  append('flower',tiny,x,height+r*.12,z,r*.18,r*.12,r*.18,identity,variant%4===0?'#e1ba64':'#f5dcae');counts.flowers++;
 }
 function tuft(x,y,z,rx=.25,ry=.22,rz=rx){const base=foliage[1+Math.floor(R()*3)];lobe('foliage',x,y,z,rx,ry,rz,base);
  const N=compact?3:5;for(let i=0;i<N;i++){const a=i*T/N+R()*.4;const rr=.58+R()*.18,lx=x+rx*rr*Math.cos(a),lz=z+rz*rr*Math.sin(a),ly=y+ry*(.14+R()*.30);lobe('foliage',lx,ly,lz,rx*.37,ry*.50,rz*.40,foliage[2+(i%3)]);}
 }
 function hedge(x,z,halfW,halfD,y=.48,height=.55){
  // Tight geometric clipped hedge, covered by small individual leaf clumps.
  // It has rounded ends and an irregular but controlled top line.
  const alongX=halfW>=halfD,L=(alongX?halfW:halfD),W=(alongX?halfD:halfW),N=Math.ceil(L*2/(compact?.44:.32));
  for(let j=0;j<N;j++){const u=-L+(j+.5)*2*L/N,edge=Math.max(.50,Math.min(1,(L-Math.abs(u))/Math.min(L,.50)));const X=x+(alongX?u:0),Z=z+(alongX?0:u);tuft(X,y+height*.43,Z,(alongX?Math.min(.31,L):W)*edge,height*.50,(alongX?W:Math.min(.31,L))*edge);}
 }
 // A graceful branched trunk with variations and compound canopy lobes;
 // low-poly sculpted mass works from gameplay distance and stays airy above
 // the player's head. Flowering cherry/plum trees invoke VMK's lush pinks.
 function tree(x,z,base,height,{pink=false,width=height*.38,boundary=false}={}){
  counts.trees++;const T0=[x,base,z],bendX=(R()-.5)*width*.28,bendZ=(R()-.5)*width*.28;
  const stem=[x+bendX,base+height*.52,z+bendZ],top=[x+bendX*.5,base+height*.77,z+bendZ*.5],tr=height*.045;
  tapered('bark',T0,[x+bendX*.48,base+height*.26,z+bendZ*.48],tr*1.30,tr*.82,barkColors[1],compact?7:10);tapered('bark',[x+bendX*.48,base+height*.26,z+bendZ*.48],stem,tr*.84,tr*.62,barkColors[2],compact?7:10);tapered('bark',stem,top,tr*.61,tr*.28,barkColors[2],7);
  const lobeCenters=[],N=boundary?(compact?4:6):(compact?6:9),canopy=height*.235;
  for(let i=0;i<N;i++){
   const a=i*2.39996+R()*.24,k=.44+.34*R(),end=[x+Math.cos(a)*width*k,base+height*(.66+.19*R()),z+Math.sin(a)*width*k],fork=[x+bendX*.8+Math.cos(a)*width*.20,base+height*(.42+.12*R()),z+bendZ*.8+Math.sin(a)*width*.20];
   tapered('bark',[x+bendX*.8,base+height*.40,z+bendZ*.8],fork,tr*.60,tr*.35,barkColors[i%4],6);tapered('bark',fork,end,tr*.36,tr*.12,barkColors[(i+2)%4],6);
   lobeCenters.push(end);
  }lobeCenters.push([x+bendX*.5,base+height*.88,z+bendZ*.5]);
  const palette=pink?blossom:foliage,key=pink?'blossom':'foliage';
  for(let i=0;i<lobeCenters.length;i++){
   const [X,Y,Z]=lobeCenters[i],rx=width*(.33+.20*R()),ry=canopy*(.69+.18*R()),rz=width*(.30+.20*R());
   lobe(key,X,Y,Z,rx,ry,rz,palette[Math.min(palette.length-1,1+i%4)],true);
   const p=boundary?(compact?5:8):(compact?9:16);for(let j=0;j<p;j++){const a=j*2.39996+R()*.1,v=(j+.5)/p*2-1,w=Math.sqrt(1-v*v),rr=(pink?.22:.27)+.14*R();const color=palette[pink?2+(j+i)%5:1+(j+i)%5];
    lobe(key,X+rx*.74*w*Math.cos(a),Y+ry*.69*v,Z+rz*.74*w*Math.sin(a),rx*rr,ry*(rr+.10),rz*rr,color);
   }
  }
  // A lighter outer sprinkle of blossoms catches the soft golden light,
  // varied pink faces remain grouped as an actual flowering crown.
  if(pink&&!boundary){const count=compact?32:72;for(let i=0;i<count;i++){const a=i*2.39996,R0=width*(.73+.17*R()),Y=base+height*(.68+.20*R());const X=x+Math.cos(a)*R0,Z=z+Math.sin(a)*R0;
    lobe('blossom',X,Y,Z,height*(.044+.019*R()),height*.039,height*.057,blossom[3+i%4]);}}
 }
 function topiary(x,z,base,height,width=.65){
  // Naturally clipped conifer: discrete tiers and graceful pointed outline.
  tapered('bark',[x,base,z],[x,base+height*.66,z],.075,.04,barkColors[2],7);
  for(let j=0;j<5;j++){const t=j/5,r=width*(1-t*.78),y=base+height*(.30+t*.68);
   const N=compact?7:10;for(let k=0;k<N;k++){const a=k*T/N+j*.43;lobe('foliage',x+r*.43*Math.cos(a),y,z+r*.43*Math.sin(a),r*.61,height*.19,r*.62,foliage[1+(k+j)%4]);}}
 }
 function curbStone(x,z,y,tx,tz,len,width,index){box('stone',x,y,z,len,.205,width,stoneColors[index%stoneColors.length],Math.atan2(-tz,tx));box('stone',x,y+.124,z,len+.014,.064,width+.032,stoneColors[Math.min(5,index%6+1)],Math.atan2(-tz,tx));counts.curbs++;}
 function ovalBed(q,{treeKind=null,flowerRing=true}={}){
  const rx=q.rx??q.r,rz=q.rz??q.r,x=q.x,z=q.z;
  // Raised soil and segmented sandstone perimeter share exact collision oval.
  cyl('soil',x,.255,z,1,.25,1,compact?28:40,'#ffffff',Math.max(.12,rx-.11),Math.max(.12,rz-.11));
  const N=Math.max(24,Math.ceil(T*Math.max(rx,rz)/.38));
  for(let i=0;i<N;i++){const a=i*T/N,b=(i+1)*T/N,rX=rx-.095,rZ=rz-.095,P=[x+rX*Math.cos(a),z+rZ*Math.sin(a)],Q=[x+rX*Math.cos(b),z+rZ*Math.sin(b)],dx=Q[0]-P[0],dz=Q[1]-P[1],L=Math.hypot(dx,dz);curbStone((P[0]+Q[0])*.5,(P[1]+Q[1])*.5,.233,dx/L,dz/L,L+.016,.19,i);}
  if(flowerRing){const M=Math.max(24,Math.ceil(T*Math.max(rx,rz)/(compact?.23:.15)));
   for(let i=0;i<M;i++){const a=i*T/M,xx=x+(rx-.30)*Math.cos(a),zz=z+(rz-.30)*Math.sin(a);if(i%3===0)tuft(xx,.43,zz,.20,.14,.20);flower(xx,.57+R()*.035,zz,.065+R()*.047,2+(i+Math.floor(R()*2))%5);}}
  if(treeKind==='pink')tree(x,z,.38,Math.min(4.35,2.35+Math.min(rx,rz)*.58),{pink:true,width:Math.min(rx,rz)*.88});
  else if(treeKind==='green')tree(x,z,.38,Math.min(5,2.8+Math.min(rx,rz)*.57),{width:Math.min(rx,rz)*.85});
  else if(treeKind==='topiary')topiary(x,z,.35,Math.min(2.9,2.18+Math.min(rx,rz)*.31),Math.min(rx,rz)*.60);
  else if(treeKind==='low')tuft(x,.60,z,Math.min(rx*.52,.60),.33,Math.min(rz*.52,.60));
 }
 function islandBed(q){
  const {x,z,halfW:w,halfD:d}=q;const radius=Math.min(.58,d*.59,w*.59),corners=[[w-radius,d-radius],[-w+radius,d-radius],[-w+radius,-d+radius],[w-radius,-d+radius]],P=[];
  // Rounded rectangle outline is contained in the conservative collision box.
  for(let j=0;j<4;j++){const [A,C]=corners[j];for(let i=0;i<=5;i++){const a=j*PI/2+i*PI/10;P.push([A+radius*Math.cos(a),C+radius*Math.sin(a)]);}}
  // Simple rounded central fill via triangulation of the convex perimeter.
  const pos=[x,.369,z],norm=[0,1,0],uv=[.5,.5],idx=[];for(const p of P){pos.push(x+p[0]*.93,.37,z+p[1]*.93);norm.push(0,1,0);uv.push(.5+p[0]/(2*w),.5+p[1]/(2*d));}for(let j=0;j<P.length;j++)idx.push(0,1+(j+1)%P.length,1+j);append('soil',{positions:pos,normals:norm,uvs:uv,indices:idx},0,0,0,1,1,1);
  // Cut pale cream curb stones encircle the island, giving a precise edge.
  const outline=P.map(([u,v])=>[x+u*.96,z+v*.92]);for(let j=0;j<outline.length;j++){const A=outline[j],C=outline[(j+1)%outline.length],L=Math.hypot(C[0]-A[0],C[1]-A[1]);if(L<.02)continue;const N=Math.max(1,Math.round(L/.30)),dx=(C[0]-A[0])/L,dz=(C[1]-A[1])/L;for(let i=0;i<N;i++){const t=(i+.5)/N;curbStone(A[0]+(C[0]-A[0])*t,A[1]+(C[1]-A[1])*t,.225,dx,dz,L/N+.007,.17,j+i);}}
  hedge(x,z,w-.35,d-.30,.36,.48);
  // Pink ribbon of bedding plants in front of the deep clipped green hedge.
  const O=P.map(([u,v])=>[x+u*.86,z+v*.72]);for(let j=0;j<O.length;j++){const A=O[j],C=O[(j+1)%O.length],L=Math.hypot(C[0]-A[0],C[1]-A[1]),N=Math.max(1,Math.round(L/(compact?.23:.17)));for(let i=0;i<N;i++){const t=(i+.5)/N;flower(A[0]+(C[0]-A[0])*t,.54+R()*.06,A[1]+(C[1]-A[1])*t,.072+R()*.047,1+(j+i)%5);}}
  if(q.design==='blossom'&&d>=1.2){tree(x-w*.36,z,.37,3.85,{pink:true,width:Math.min(1.55,d*.94)});tree(x+w*.36,z,.37,3.6,{pink:true,width:Math.min(1.45,d*.91)});}
  if(q.design==='conifer'){topiary(x-w*.52,z,.35,2.3,Math.min(.70,d*.56));topiary(x+w*.52,z,.35,2.55,Math.min(.71,d*.56));}
 }
 const glowPool=lampPoolMaterial(scene,prefix);TEX.push(glowPool.diffuseTexture);
 function lamp(x,z,{small=false,h=3.05}={}){
  counts.lamps++;const s=small?.78:1,base=.18;
  cyl('stone',x,.22,z,.23*s,.22,1,12,stoneColors[4]);cyl('iron',x,.39,z,.16*s,.18,.74,12);cyl('iron',x,1.36,z,.072*s,1.87,.76,10);
  for(const y of [.54,2.12])cyl('gold',x,y,z,.092*s,.075,1,12);
  cyl('iron',x,h-.73,z,.11*s,.17,.68,8);cyl('iron',x,h-.61,z,.23*s,.12,.72,6);
  // Six tapered glazed panes with ornate supporting frames.
  const low=h-.53,high=h-.10,r0=.175*s,r1=.205*s;
  cyl('glass',x,(low+high)/2,z,r0,(high-low),r1/r0,6);
  for(let i=0;i<6;i++){const a=i*T/6;const A=[x+r0*Math.cos(a),low,z+r0*Math.sin(a)],D=[x+r1*Math.cos(a),high,z+r1*Math.sin(a)];tapered('iron',A,D,.024*s,.021*s,'#ffffff',5);}
  cyl('iron',x,high+.025,z,.245*s,.095,1,6);cyl('iron',x,high+.135,z,.245*s,.18,.16,6);ball('gold',x,high+.249,z,.053,.075,.053);
  const g=B.MeshBuilder.CreateGround(prefix+'-lamp-pool-'+counts.lamps,{width:4.4, height:4.4},scene);g.position.set(x,.157,z);g.material=glowPool;g.parent=root;g.isPickable=false;g.renderingGroupId=0;g.receiveShadows=false;
 }
 function boundaryHedge(x,z,halfW,halfD,y=.96){
  const alongX=halfW>=halfD,L=alongX?halfW:halfD,W=alongX?halfD:halfW,N=Math.ceil(L*2/(compact?.86:.62));
  for(let j=0;j<N;j++){const u=-L+(j+.5)*2*L/N,X=x+(alongX?u:0),Z=z+(alongX?0:u);
    lobe('foliage',X,y+.34,Z,alongX?.44:W+.08,.48,alongX?W+.08:.44,foliage[1+j%3],true);
    lobe('foliage',X+(R()-.5)*.13,y+.67+(R()-.5)*.12,Z+(R()-.5)*.11,alongX?.36:W*.83,.33,alongX?W*.83:.36,foliage[2+j%3]);
  }
 }
 function finish(){
  let vertices=0,triangles=0,meshes=0;
  for(const [id,g] of groups){if(!g.i.length)continue;const m=new B.Mesh(prefix+'-batch-'+id.replaceAll('/','-'),scene),d=new B.VertexData();d.positions=g.p;d.normals=g.n;d.uvs=g.u;d.colors=g.c;d.indices=g.i;d.applyToMesh(m);m.material=mats[g.key];m.parent=root;m.isPickable=false;m.receiveShadows=g.key!=='glass';m.alwaysSelectAsActiveMesh=false;vertices+=m.getTotalVertices();triangles+=m.getTotalIndices()/3;meshes++;
    // Only solid trunks and larger manageable canopy batches cast shadows;
    // flower geometry uses its baked sculpted colour and contact silhouettes.
    if(['bark','foliage','blossom'].includes(g.key)&&!compact)shadows?.addShadowCaster(m);
  }root.metadata={authored:true,component:'storybook-gardens',compact,vertices,triangles,meshes,...counts};
  root.onDisposeObservable.addOnce(()=>{for(const m of Object.values(mats))m.dispose(false,false);glowPool.dispose(false,false);for(const t of TEX)t.dispose();});return root;
 }
 return {root,ovalBed,islandBed,tree,topiary,hedge,boundaryHedge,flower,lamp,finish};
}
