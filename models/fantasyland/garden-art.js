// Visitor-scale horticulture, sculptural foliage, handmade curb stones and
// warm Victorian/storybook lights. Method names are used by both courtyard
// and Small World, but all geometry is authored anew and batched by region.
import {seeded,lampPoolMaterial} from './art-surfaces.js?v=vmkland1';
import {botanicalTexture,botanicalSurfaceTexture} from './foliage-atlas.js?v=vmkland1';
import {weldUnusedUvs} from './compact-primitive.js?v=1';
import {uploadTypedGeometry} from './render-profile.js?v=vmkland2';
const PI=Math.PI,T=PI*2;
export function createStorybookGardens(scene,parent,shadows,{compact=false,prefix='story-garden',seed=53193,compactCrowns=false,formalCourt=false}={}){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,R=seeded(seed),root=new B.TransformNode(prefix,scene);root.parent=parent;
 const colors={foliage:'#ffffff',blossom:'#ffffff',leafCard:'#ffffff',pinkCard:'#ffffff',flower:'#ffffff',bark:'#ffffff',stone:'#ffffff',soil:'#60503c',iron:'#263e32',gold:'#b98b4c',glass:'#f9cd73',bulb:'#ffe9ba'};
 if(formalCourt)colors.roseCard='#ffffff';
 const mats={},groups=new Map(),counts={trees:0,flowers:0,curbs:0,lamps:0},cache=new Map(),TEX=[];
 const foliage=['#244a31','#315f35','#456e38','#56814a','#719a52','#8aaa5e'];
 const blossom=['#9b547b','#bf7f9b','#d58cae','#e4aac8','#ebc4dd','#f6d3e7','#fff0e8'];
 const petal=['#a74177','#cc608b','#e27ba8','#e99abc','#efb4c9','#f6c9d6','#fff0e9'];
 const stoneColors=['#9a887f','#b4a396','#bfae9d','#cbbba9','#d4c3aa','#d9cbb7'];
 const barkColors=['#3c332e','#594335','#735643','#83634b'];
 for(const [k,h] of Object.entries(colors)){
  const m=mats[k]=new B.StandardMaterial(prefix+'-'+k,scene);m.diffuseColor=B.Color3.FromHexString(h);m.specularColor.setAll(k==='gold'?.22:k==='glass'?.30:.025);m.specularPower=k==='gold'?64:35;m.backFaceCulling=k!=='flower';
  if(k==='blossom'||k==='pinkCard')m.emissiveColor.set(.125,.068,.108);if(k==='foliage'||k==='leafCard')m.emissiveColor.set(.045,.066,.036);
  if(k==='glass')m.emissiveColor.set(.81,.47,.14);if(k==='bulb'){m.emissiveColor.set(1,.76,.35);m.disableLighting=true;}
 }
 for(const [key,kind,offset] of (compact&&!compactCrowns?[['pinkCard','blossom',731]]:[['leafCard','foliage',219],['pinkCard','blossom',731]])){const m=mats[key],t=botanicalTexture(scene,prefix+'-'+key+'-botanical',compact,kind,seed+offset,tex=>{m.diffuseTexture=tex;TEX.push(tex);});m.diffuseTexture=t;m.useAlphaFromDiffuseTexture=true;m.transparencyMode=B.Material.MATERIAL_ALPHATEST;m.alphaCutOff=.24;m.backFaceCulling=false;m.twoSidedLighting=true;TEX.push(t);}
 // Original compact garden bloom atlas: low dark leaves, crimson and
 // blush roses, creamy highlights. This is distinct from flowering tree
 // branch art, so beds read as dense real plants instead of floating petals.
 if(formalCourt){const size=compact?128:256,t=new B.DynamicTexture(prefix+'-royal-rose-clusters',{width:size,height:size},scene,!compact),c=t.getContext(),A=seeded(seed+62178);c.clearRect(0,0,size,size);
  for(let i=0;i<100;i++){const a=i*2.39996,b=Math.sqrt(A())*.39*size,x=size*.50+Math.cos(a)*b,y=size*.53+Math.sin(a)*b*.82,r=size*(.034+A()*.035);c.save();c.translate(x,y);c.rotate(A()*PI*2);c.fillStyle=['#25432b','#385c36','#496b38','#668047'][i%4];c.beginPath();c.ellipse(0,0,r*1.8,r*.67,0,0,T);c.fill();c.strokeStyle='#8e9c63a0';c.lineWidth=Math.max(.5,size*.003);c.beginPath();c.moveTo(-r*1.4,0);c.lineTo(r*1.4,0);c.stroke();c.restore();}
  const palettes=[['#922f5d','#c54c7a','#e17b9c','#ffd7e2'],['#ab3961','#da7393','#ed9fb2','#ffe6e8'],['#b66f92','#ecafca','#f5c5d9','#fff0e7'],['#a89974','#e4d1ab','#f9e7c8','#fff5db']];
  for(let j=0;j<28;j++){const a=j*2.39996,b=Math.sqrt((j+.35)/28)*size*.37,x=size*.5+b*Math.cos(a),y=size*.46+b*Math.sin(a)*.82,r=size*(.047+A()*.018),pal=palettes[j%9===0?3:j%3];c.save();c.translate(x,y);c.rotate(A()*T);
   c.fillStyle=pal[0];c.beginPath();c.arc(0,0,r*1.12,0,T);c.fill();for(let k=0;k<6;k++){let aa=k*T/6;c.fillStyle=pal[1];c.beginPath();c.ellipse(r*.55*Math.cos(aa),r*.55*Math.sin(aa),r*.66,r*.40,aa,0,T);c.fill();}for(let k=0;k<5;k++){const aa=.45+k*T/5;c.fillStyle=pal[2];c.beginPath();c.ellipse(r*.31*Math.cos(aa),r*.31*Math.sin(aa),r*.48,r*.25,aa+.5,0,T);c.fill();}c.fillStyle=pal[3];c.beginPath();c.arc(0,0,r*.175,0,T);c.fill();c.restore();}
  t.update();t.hasAlpha=true;t.wrapU=t.wrapV=B.Texture.CLAMP_ADDRESSMODE;const m=mats.roseCard;m.diffuseTexture=t;m.useAlphaFromDiffuseTexture=true;m.transparencyMode=B.Material.MATERIAL_ALPHATEST;m.alphaCutOff=.22;m.backFaceCulling=false;m.twoSidedLighting=true;m.emissiveColor.set(.08,.035,.051);TEX.push(t);
 }
 for(const [key,kind] of [['foliage','foliage'],['blossom','blossom']]){const m=mats[key],t=botanicalSurfaceTexture(scene,prefix+'-solid-'+key,compact,kind,tex=>{m.diffuseTexture=tex;TEX.push(tex);});m.diffuseTexture=t;m.diffuseColor.set(1,1,1);if(compact){t.uScale=2;t.vScale=1.4;}TEX.push(t);}
 mats.soil.backFaceCulling=false;
 const card=B.VertexData.CreatePlane({size:1}),compactCrown=B.VertexData.CreateSphere({diameter:2,segments:2}),compactCrownFallback=weldUnusedUvs(compactCrown);

 const unitBox=B.VertexData.CreateBox({size:1}),ico=B.VertexData.CreateIcoSphere({radius:1,subdivisions:1,flat:false}),icoDetail=B.VertexData.CreateIcoSphere({radius:1,subdivisions:compact?1:2,flat:false}),tiny=B.VertexData.CreatePolyhedron({type:1,size:1});
 const sphere=B.VertexData.CreateSphere({diameter:1,segments:compact?5:8}),identity=Q.Identity();
 const v=new V(),n=new V(),out=new V(),mat=new B.Matrix(),colorCache=new Map();
 const canInstance=compact&&!!scene.getEngine?.()?.getCaps?.()?.instancedArrays,instances=new Map();
 function crownInstance(k,x,y,z,rx,ry,rz,q){const id=k+'-'+Math.floor((x+100)/24)+'-'+Math.floor((z+170)/24);if(!instances.has(id))instances.set(id,{key:k,matrices:[]});const M=B.Matrix.Compose(new V(rx,ry,rz),q,new V(x,y,z));instances.get(id).matrices.push(...M.m);}

 function color(hex){if(!colorCache.has(hex))colorCache.set(hex,B.Color3.FromHexString(hex));return colorCache.get(hex);}
 function bin(x,z,key){const id=compact?'all-'+key:Math.floor((x+100)/14)+'/'+Math.floor((z+170)/14)+'/'+key;if(!groups.has(id))groups.set(id,{key,p:[],n:[],u:[],i:[],c:[]});return groups.get(id);}
 function append(k,src,x,y,z,sx,sy,sz,q=identity,hex='#ffffff',vari=0,distort=0){
  if(!(sx>0&&sy>0&&sz>0))return;const g=bin(x,z,k),base=g.p.length/3,C=color(hex);B.Matrix.FromQuaternionToRef(q,mat);
  for(let j=0;j<src.positions.length;j+=3){
   const X=src.positions[j],Y=src.positions[j+1],Z=src.positions[j+2],noise=1+distort*Math.sin(X*17.1+Z*12.3+Y*9.47);
   v.set(X*sx*noise,Y*sy*noise,Z*sz*noise);V.TransformCoordinatesToRef(v,mat,out);g.p.push(x+out.x,y+out.y,z+out.z);
   n.set(src.normals[j]/sx,src.normals[j+1]/sy,src.normals[j+2]/sz);V.TransformNormalToRef(n,mat,out);out.normalize();g.n.push(out.x,out.y,out.z);
   const c=Math.max(.68,Math.min(1.13,1+vari*(.6*Y+.4*Math.sin(X*31+Z*13+Y*7))));g.c.push(Math.min(1,C.r*c),Math.min(1,C.g*c),Math.min(1,C.b*c),1);if(k==='foliage'||k==='blossom'){const Xw=g.p[g.p.length-3],Yw=g.p[g.p.length-2],Zw=g.p[g.p.length-1],scale=k==='blossom'?(compact?.49:.75):(compact?.60:1.1);g.u.push((Math.abs(out.x)>.6?Zw:Xw)*scale,(Math.abs(out.y)>.65?Zw:Yw)*scale);}else g.u.push(src.uvs?.[j/3*2]??0,src.uvs?.[j/3*2+1]??0);
  }for(const i of src.indices)g.i.push(base+i);
 }
 const box=(k,x,y,z,sx,sy,sz,hex='#ffffff',yaw=0)=>append(k,unitBox,x,y,z,sx,sy,sz,yaw?Q.RotationAxis(B.Axis.Y,yaw):identity,hex,.025);
 function cyl(k,x,y,z,r,h,top=1,segments=12,hex='#ffffff',sx=1,sz=1){const id=segments+'/'+top;if(!cache.has(id))cache.set(id,B.VertexData.CreateCylinder({height:1,diameterTop:top,diameterBottom:1,tessellation:segments}));append(k,cache.get(id),x,y,z,r*2*sx,h,r*2*sz,identity,hex,.06);}
 function tapered(k,a,b,r0,r1,hex='#ffffff',seg=7){const A=V.FromArray(a),D=V.FromArray(b).subtract(A),L=D.length();if(L<.003||r0<.003)return;const C=A.add(D.scale(.5)),ratio=Math.round(r1/r0*20)/20,id=seg+'/'+ratio;if(!cache.has(id))cache.set(id,B.VertexData.CreateCylinder({height:1,diameterTop:ratio,diameterBottom:1,tessellation:seg}));append(k,cache.get(id),C.x,C.y,C.z,r0*2,L,r0*2,Q.FromUnitVectorsToRef(V.Up(),D.normalize(),new Q()),hex,.09);}
 function lobe(k,x,y,z,rx,ry,rz,hex,detail=false){const tex=k==='foliage'||k==='blossom',rot=Q.RotationYawPitchRoll(R()*T,(R()-.5)*.20,(R()-.5)*.20);if(canInstance&&tex){crownInstance(k,x,y,z,rx,ry,rz,rot);return;}append(k,compact&&tex?compactCrownFallback:compact?compactCrown:detail?icoDetail:ico,x,y,z,rx,ry,rz,rot,tex?(compact?'#f8f8f1':'#dce4d3'):hex,tex?.08:.12,compact?(k==='blossom'?.066:.047):.035);}
 function foliageCard(kind,x,y,z,w,h,yaw,pitch=0,roll=0,tint='#ffffff',allowCompact=false){if(compact&&kind!=='pinkCard'&&!allowCompact)return;append(kind,card,x,y,z,w,h,1,Q.RotationYawPitchRoll(yaw,pitch,roll),tint,.02);}
 const ball=(k,x,y,z,rx,ry,rz,hex='#ffffff')=>append(k,sphere,x,y,z,2*rx,2*ry,2*rz,identity,hex,.03);
 // A narrow sculpted petal and pointed leaf, surface normals computed once.
 function leafShape(petalShape=false){
  const P=[0,0,0,-.27,.02,.48,-.22,.07,.82,0,.10,1,.22,.07,.82,.27,.02,.48,0,.16,.54],I=[0,6,1,1,6,2,2,6,3,3,6,4,4,6,5,5,6,0],N=[],U=[0,0,-.27,.48,-.22,.82,0,1,.22,.82,.27,.48,0,.54];if(petalShape){P[3]=-.40;P[6]=-.36;P[12]=.36;P[15]=.40;P[10]=.13;P[18]=0;P[19]=.025;}B.VertexData.ComputeNormals(P,I,N);return {positions:P,normals:N,uvs:U,indices:I};
 }
 const blade=leafShape(false),petalMesh=leafShape(true);
 function flower(x,y,z,r,variant=0){if(compact&&counts.flowers%10!==0){foliageCard('pinkCard',x,y+.035,z,r*3.4,r*2.9,R()*T,-PI*.33,(R()-.5)*.22,'#fff3ed');counts.flowers++;return;}if(!compact&&counts.flowers%4===0){const rot=R()*T;foliageCard('pinkCard',x,y+.045,z,r*3.4,r*2.9,rot,-PI*.43,(R()-.5)*.26,'#fff2e9');foliageCard('pinkCard',x,y+.08,z,r*2.8,r*2.0,rot+PI/2,-.47);counts.flowers++;return;}const tint=petal[variant%petal.length],rot=R()*T;
  const leaves=compact?3:4;
  for(let a=0;a<leaves;a++){const angle=rot+a*T/leaves,tilt=.22+R()*.24;append('flower',blade,x,y-.045,z,r*1.05,r*.80,r*1.52,Q.RotationYawPitchRoll(angle,-tilt,.15),foliage[2+(a+variant)%3],.07);}
  const height=y+.02+r*.16;for(let j=0;j<5;j++){const angle=rot+j*T/5;append('flower',petalMesh,x,height,z,r*.92,r*.44,r,Q.RotationYawPitchRoll(angle,.10,0),tint,.08);}
  // Folded inner petals, not a flat daisy card.
  if(!compact)for(let j=0;j<3;j++)append('flower',petalMesh,x,height+r*.08,z,r*.59,r*.73,r*.61,Q.RotationYawPitchRoll(rot+.62+j*T/3,-.52,.08),petal[Math.min(6,(variant%7)+1)],.08);
  append('flower',tiny,x,height+r*.12,z,r*.18,r*.12,r*.18,identity,variant%4===0?'#e1ba64':'#f5dcae');counts.flowers++;
 }
 function tuft(x,y,z,rx=.25,ry=.22,rz=rx){
  // Real solid low mound with a much finer alpha-cutout leaf silhouette.
  const base=foliage[1+Math.floor(R()*3)];lobe('foliage',x,y,z,rx*.90,ry*.80,rz*.90,base,true);
  const N=compact?2:5;for(let i=0;i<N;i++){const a=i*T/N+R()*.37;const rr=.38+R()*.12;foliageCard('leafCard',x+rx*rr*Math.cos(a),y+ry*(.31+R()*.22),z+rz*rr*Math.sin(a),Math.max(rx,rz)*1.95,ry*2.10,PI/2-a,-.35, (R()-.5)*.72);}
 }
 function hedge(x,z,halfW,halfD,y=.48,height=.55){
  if(compact){const alongX=halfW>=halfD,L=alongX?halfW:halfD,W=alongX?halfD:halfW,N=Math.max(1,Math.ceil(L*2/1.75));for(let i=0;i<N;i++){const u=-L+(i+.5)*2*L/N;const X=x+(alongX?u:0),Z=z+(alongX?0:u),r=Math.min(L,L/N*1.22);lobe('foliage',X,y+height*.42,Z,alongX?r:W,height*.56,alongX?W:r,'#ffffff');}return;}

  // Tight geometric clipped hedge, covered by small individual leaf clumps.
  // It has rounded ends and an irregular but controlled top line.
  const alongX=halfW>=halfD,L=(alongX?halfW:halfD),W=(alongX?halfD:halfW),N=Math.ceil(L*2/(compact?.64:.32));
  for(let j=0;j<N;j++){const u=-L+(j+.5)*2*L/N,edge=Math.max(.50,Math.min(1,(L-Math.abs(u))/Math.min(L,.50)));const X=x+(alongX?u:0),Z=z+(alongX?0:u);tuft(X,y+height*.43,Z,(alongX?Math.min(.31,L):W)*edge,height*.50,(alongX?W:Math.min(.31,L))*edge);}
 }
 // A graceful branched trunk with variations and compound canopy lobes;
 // low-poly sculpted mass works from gameplay distance and stays airy above
 // the player's head. Flowering cherry/plum trees invoke VMK's lush pinks.
 function compactTreeCrown(key,x,y,z,rx,ry,rz,angle,pink){
  if(!compactCrowns){lobe(key,x,y,z,rx,ry,rz,'#ffffff');return;}
  // Keep a truly solid shaded center for depth, with crossed translucent
  // leaf silhouettes breaking the low-poly outer profile. No extra random
  // draws or moving tree positions, and the compact atlas is shared.
  lobe(key,x,y,z,rx*.76,ry*.79,rz*.77,'#ffffff');
  const cardKey=pink?'pinkCard':'leafCard',tint=pink?'#fff2f7':'#ecf3df';
  for(let j=0;j<2;j++){const a=angle+j*PI*.5,r=.05*(j?1:-1);
   foliageCard(cardKey,x+rx*r*Math.cos(a),y+ry*.04,z+rz*r*Math.sin(a),Math.max(rx,rz)*2.05,ry*2.18,a,(j?-.17:.13),r,tint,true);
  }
 }
 function tree(x,z,base,height,{pink=false,width=height*.38,boundary=false}={}){
  counts.trees++;
  if(compact){
   const tr=height*.045,bx=(R()-.5)*width*.20,bz=(R()-.5)*width*.20,Y=base+height*.59,key=pink?'blossom':'foliage';
   tapered('bark',[x,base,z],[x+bx,base+height*.36,z+bz],tr*1.18,tr*.78,barkColors[1],6);tapered('bark',[x+bx,base+height*.36,z+bz],[x+bx*.55,Y,z+bz*.55],tr*.78,tr*.30,barkColors[2],5);
   const N=boundary?2:4;for(let j=0;j<N;j++){const a=j*T/N+R()*.26,r=width*(.38+.10*R()),X=x+Math.cos(a)*width*.48,Z=z+Math.sin(a)*width*.48,yy=base+height*(.73+.08*R());tapered('bark',[x+bx,base+height*.42,z+bz],[X,yy-height*.13,Z],tr*.42,tr*.08,barkColors[2],5);compactTreeCrown(key,X,yy,Z,r,height*.19,r*.91,a,pink);}
   compactTreeCrown(key,x+bx*.5,base+height*.87,z+bz*.5,width*.54,height*.19,width*.49,Math.PI*.23,pink);
   return;
  }
  const T0=[x,base,z],bendX=(R()-.5)*width*.28,bendZ=(R()-.5)*width*.28;
  const stem=[x+bendX,base+height*.52,z+bendZ],top=[x+bendX*.5,base+height*.77,z+bendZ*.5],tr=height*.045;
  tapered('bark',T0,[x+bendX*.48,base+height*.26,z+bendZ*.48],tr*1.30,tr*.82,barkColors[1],compact?7:10);tapered('bark',[x+bendX*.48,base+height*.26,z+bendZ*.48],stem,tr*.84,tr*.62,barkColors[2],compact?7:10);tapered('bark',stem,top,tr*.61,tr*.28,barkColors[2],7);
  const lobeCenters=[],N=boundary?(compact?3:6):(compact?4:9),canopy=height*.235;
  for(let i=0;i<N;i++){
   const a=i*2.39996+R()*.24,k=.44+.34*R(),end=[x+Math.cos(a)*width*k,base+height*(.66+.19*R()),z+Math.sin(a)*width*k],fork=[x+bendX*.8+Math.cos(a)*width*.20,base+height*(.42+.12*R()),z+bendZ*.8+Math.sin(a)*width*.20];
   tapered('bark',[x+bendX*.8,base+height*.40,z+bendZ*.8],fork,tr*.60,tr*.35,barkColors[i%4],6);tapered('bark',fork,end,tr*.36,tr*.12,barkColors[(i+2)%4],6);
   lobeCenters.push(end);
  }lobeCenters.push([x+bendX*.5,base+height*.88,z+bendZ*.5]);
  const palette=pink?blossom:foliage,key=pink?'blossom':'foliage',cardKey=pink?'pinkCard':'leafCard';
  for(let i=0;i<lobeCenters.length;i++){
   const [X,Y,Z]=lobeCenters[i],rx=width*(.32+.15*R()),ry=canopy*(.62+.17*R()),rz=width*(.31+.16*R());
   // Overlapping smaller shaded crowns create depth behind the individual
   // painted blossom/leaf surfaces. The old featureless pink balls are gone.
   lobe(key,X,Y,Z,rx*.72,ry*.68,rz*.72,palette[pink?1+i%3:1+i%3],true);
   const p=boundary?(compact?3:9):(compact?6:18);
   for(let j=0;j<p;j++){const a=j*2.39996+R()*.24,v=(j+.5)/p*2-1,w=Math.sqrt(1-v*v),yaw=PI/2-a+(R()-.5)*.33,pitch=-Math.asin(v)+(R()-.5)*.26;
    const scale=.91+.35*R(),tint=pink?(j%6===0?'#f1cfe2':'#fff8fc'):(j%5===0?'#d9e8c6':'#f4ffec');
    foliageCard(cardKey,X+rx*w*Math.cos(a)*.68,Y+ry*v*.67,Z+rz*w*Math.sin(a)*.68,rx*1.59*scale,ry*1.53*scale,yaw,pitch,(R()-.5)*.72,tint);
   }
   // Inner three non-parallel textured layers stop the crown from looking
   // like thin cards when viewed from underneath or between branches.
   for(let j=0;j<(compact?1:3);j++){foliageCard(cardKey,X,Y+ry*.12,Z,rx*1.85,ry*1.75,j*PI/3+i*.43,(j-1)*.24,(R()-.5)*.36,pink?'#fbe0ee':'#e7f6ca');}
  }
 }
 function topiary(x,z,base,height,width=.65){
  if(compact){tapered('bark',[x,base,z],[x,base+height*.65,z],.075,.035,barkColors[1],5);for(let i=0;i<3;i++){const r=width*(1-i*.27),y=base+height*(.31+i*.24);lobe('foliage',x,y,z,r,height*.25,r,'#ffffff');}return;}

  tapered('bark',[x,base,z],[x,base+height*.66,z],.075,.04,barkColors[2],7);
  for(let j=0;j<(compact?4:6);j++){const t=j/(compact?4:6),r=width*(1-t*.80),y=base+height*(.29+t*.69);
   lobe('foliage',x,y,z,r*.86,height*.18,r*.88,foliage[1+j%3],true);
   const N=compact?4:9;for(let k=0;k<N;k++){const a=k*T/N+j*.43;foliageCard('leafCard',x+r*.50*Math.cos(a),y+height*.045,z+r*.50*Math.sin(a),r*1.36,height*.31,PI/2-a,-.19,(R()-.5)*.34);}}
 }
 function curbStone(x,z,y,tx,tz,len,width,index){box('stone',x,y,z,len,.205,width,stoneColors[index%stoneColors.length],Math.atan2(-tz,tx));box('stone',x,y+.124,z,len+.014,.064,width+.032,stoneColors[Math.min(5,index%6+1)],Math.atan2(-tz,tx));counts.curbs++;}
 function ovalBed(q,{treeKind=null,flowerRing=true}={}){
  const rx=q.rx??q.r,rz=q.rz??q.r,x=q.x,z=q.z;shade(x,z,rx*2+.62,rz*2+.58);
  // Raised soil and segmented sandstone perimeter share exact collision oval.
  cyl('soil',x,.255,z,1,.25,1,compact?28:40,'#ffffff',Math.max(.12,rx-.11),Math.max(.12,rz-.11));
  if(compact){cyl('stone',x,.24,z,1,.27,1,16,stoneColors[4],rx,rz);cyl('soil',x,.37,z,1,.045,1,16,'#ffffff',rx-.14,rz-.14);counts.curbs++;}
  else{
  const N=Math.max(24,Math.ceil(T*Math.max(rx,rz)/.38));
  for(let i=0;i<N;i++){const a=i*T/N,b=(i+1)*T/N,rX=rx-.095,rZ=rz-.095,P=[x+rX*Math.cos(a),z+rZ*Math.sin(a)],Q=[x+rX*Math.cos(b),z+rZ*Math.sin(b)],dx=Q[0]-P[0],dz=Q[1]-P[1],L=Math.hypot(dx,dz);curbStone((P[0]+Q[0])*.5,(P[1]+Q[1])*.5,.233,dx/L,dz/L,L+.016,.19,i);}
  }
  if(flowerRing){const M=Math.max(24,Math.ceil(T*Math.max(rx,rz)/(formalCourt?(compact?.32:.16):compact?.68:.15)));
   for(let i=0;i<M;i++){const a=i*T/M,xx=x+(rx-.30)*Math.cos(a),zz=z+(rz-.30)*Math.sin(a);if(i%3===0)tuft(xx,.43,zz,.20,.14,.20);if(formalCourt){const r=.16+R()*.035;foliageCard('roseCard',xx,.68,zz,r*3.4,r*3.0,-a,-.30,.08,'#ffe7ee',true);foliageCard('roseCard',xx,.72,zz,r*3.1,r*2.7,-a+PI/2,-.42,0,'#fff0ee',true);counts.flowers+=2;if(i%4===0)flower(xx,.66,zz,.14,2+i%5);}else flower(xx,.61+R()*.065,zz,.083+R()*.047,2+(i+Math.floor(R()*2))%5);if(!compact&&i%2===0){const x2=x+(rx-.46)*Math.cos(a+.028),z2=z+(rz-.46)*Math.sin(a+.028);flower(x2,.65+R()*.06,z2,.067+R()*.037,1+i%5);}}}
  if(treeKind==='pink')tree(x,z,.38,Math.min(4.35,2.35+Math.min(rx,rz)*.58),{pink:true,width:Math.min(rx,rz)*.88});
  else if(treeKind==='green')tree(x,z,.38,Math.min(5,2.8+Math.min(rx,rz)*.57),{width:Math.min(rx,rz)*.85});
  else if(treeKind==='topiary')topiary(x,z,.35,Math.min(2.9,2.18+Math.min(rx,rz)*.31),Math.min(rx,rz)*.60);
  else if(treeKind==='low')tuft(x,.60,z,Math.min(rx*.52,.60),.33,Math.min(rz*.52,.60));
 }
 // A continuous herbaceous ribbon, with layered rose clusters rather than
 // a lone small blossom every half metre. Existing botanical card atlas
 // provides lace-like silhouette; actual sculpted flower accents punctuate
 // the border. Designed for close walking cameras and compact WebGL.
 function roseRibbon(A,C,index){const L=Math.hypot(C[0]-A[0],C[1]-A[1]),N=Math.max(1,Math.ceil(L/(compact?.34:.23)));for(let i=0;i<N;i++){const t=(i+.5)/N,X=A[0]+(C[0]-A[0])*t,Z=A[1]+(C[1]-A[1])*t,r=.16+R()*.035,h=.56+R()*.08;const yaw=Math.atan2(C[1]-A[1],-(C[0]-A[0]));foliageCard('roseCard',X,h+.08,Z,r*3.4,r*3.0,yaw+(R()-.5)*.4,-.33,(R()-.5)*.20,'#ffe5eb',true);foliageCard('roseCard',X,h+.10,Z,r*3.1,r*2.6,yaw+PI/2,-.51,.1,'#ffeff2',true);counts.flowers+=2;if(i%4===0)flower(X,h+.08,Z,.13+R()*.035,2+(i+index)%5);}}
 function islandBed(q){
  const {x,z,halfW:w,halfD:d}=q;shade(x,z,w*2+.75,d*2+.85);const radius=Math.min(.58,d*.59,w*.59),corners=[[w-radius,d-radius],[-w+radius,d-radius],[-w+radius,-d+radius],[w-radius,-d+radius]],P=[];
  // Rounded rectangle outline is contained in the conservative collision box.
  for(let j=0;j<4;j++){const [A,C]=corners[j];for(let i=0;i<=(compact?3:5);i++){const a=j*PI/2+i*PI/(compact?6:10);P.push([A+radius*Math.cos(a),C+radius*Math.sin(a)]);}}
  // Simple rounded central fill via triangulation of the convex perimeter.
  const pos=[x,.369,z],norm=[0,1,0],uv=[.5,.5],idx=[];for(const p of P){pos.push(x+p[0]*.93,.37,z+p[1]*.93);norm.push(0,1,0);uv.push(.5+p[0]/(2*w),.5+p[1]/(2*d));}for(let j=0;j<P.length;j++)idx.push(0,1+(j+1)%P.length,1+j);append('soil',{positions:pos,normals:norm,uvs:uv,indices:idx},0,0,0,1,1,1);
  // Cut pale cream curb stones encircle the island, giving a precise edge.
  const outline=P.map(([u,v])=>[x+u*.96,z+v*.92]);if(compact){const p=[],n=[],uv=[],idx=[];for(let j=0;j<outline.length;j++){const [X,Z]=outline[j],dx=X-x,dz=Z-z,L=Math.hypot(dx,dz),ix=X-dx/L*.16,iz=Z-dz/L*.16;const base=p.length/3;p.push(X,.115,Z,X,.31,Z,ix,.345,iz,ix,.17,iz);uv.push(0,0,0,1,1,1,1,0);const next=((j+1)%outline.length)*4;for(let k=0;k<4;k++){const a=base+k,b=base+(k+1)%4,c=next+k,d=next+(k+1)%4;idx.push(a,c,b,b,c,d);}}B.VertexData.ComputeNormals(p,idx,n);append('stone',{positions:p,normals:n,uvs:uv,indices:idx},0,0,0,1,1,1,identity,stoneColors[3]);counts.curbs++;}
  else for(let j=0;j<outline.length;j++){const A=outline[j],C=outline[(j+1)%outline.length],L=Math.hypot(C[0]-A[0],C[1]-A[1]);if(L<.02)continue;const N=Math.max(1,Math.round(L/.30)),dx=(C[0]-A[0])/L,dz=(C[1]-A[1])/L;for(let i=0;i<N;i++){const t=(i+.5)/N;curbStone(A[0]+(C[0]-A[0])*t,A[1]+(C[1]-A[1])*t,.225,dx,dz,L/N+.007,.17,j+i);}}
  const rose=formalCourt&&q.design==='rose';
  hedge(x,z,Math.max(.22,w-.41),Math.max(.22,d-.38),.36,rose?.74:.67);
  if(rose){const along=w>=d,L=along?w:d,W=along?d:w;const N=Math.max(2,Math.floor(L/1.8));for(let i=0;i<N;i++){const t=-L*.68+(i+.5)*L*1.36/N;if(q.tree&&Math.abs(t)<.90)continue;topiary(x+(along?t:0),z+(along?0:t),.42,1.45+(i%2)*.30,Math.min(W*.48,.57));}if(q.tree)tree(x,z,.38,3.9,{pink:true,width:Math.min(1.45,W*1.25)});}

  // Pink ribbon of bedding plants in front of the deep clipped green hedge.
  const O=P.map(([u,v])=>[x+u*.86,z+v*.72]);for(let j=0;j<O.length;j++){const A=O[j],C=O[(j+1)%O.length],L=Math.hypot(C[0]-A[0],C[1]-A[1]);if(formalCourt){roseRibbon(A,C,j);continue;}const N=Math.max(1,Math.round(L/(compact?.65:.17)));for(let i=0;i<N;i++){const t=(i+.5)/N;const X=A[0]+(C[0]-A[0])*t,Z=A[1]+(C[1]-A[1])*t;flower(X,.60+R()*.08,Z,.088+R()*.05,1+(j+i)%5);if(!compact&&i%2===0){flower(X+(x-X)*.09,.65+R()*.07,Z+(z-Z)*.18,.074+R()*.045,2+(j+i)%5);}}}
  if(q.design==='blossom'&&d>=1.2){if(q.single)tree(x,z,.37,3.95,{pink:true,width:Math.min(1.58,d*.98)});else{tree(x-w*.36,z,.37,3.85,{pink:true,width:Math.min(1.55,d*.94)});tree(x+w*.36,z,.37,3.6,{pink:true,width:Math.min(1.45,d*.91)});}}
  if(q.design==='conifer'){topiary(x-w*.52,z,.35,2.3,Math.min(.70,d*.56));topiary(x+w*.52,z,.35,2.55,Math.min(.71,d*.56));}
 }
 const glowPool=compact?null:lampPoolMaterial(scene,prefix);if(glowPool)TEX.push(glowPool.diffuseTexture);
 let shadeMat=null;if(!compact){const shadowTex=new B.DynamicTexture(prefix+'-contact-shadow',{width:128,height:128},scene,true),sc=shadowTex.getContext(),sg=sc.createRadialGradient(64,64,10,64,64,64);sg.addColorStop(0,'rgba(44,27,45,.34)');sg.addColorStop(.66,'rgba(44,27,45,.26)');sg.addColorStop(1,'rgba(44,27,45,0)');sc.fillStyle=sg;sc.fillRect(0,0,128,128);shadowTex.update();shadowTex.hasAlpha=true;TEX.push(shadowTex);
 shadeMat=new B.StandardMaterial(prefix+'-contact-shadowmat',scene);shadeMat.disableLighting=true;shadeMat.diffuseTexture=shadowTex;shadeMat.useAlphaFromDiffuseTexture=true;shadeMat.emissiveTexture=shadowTex;shadeMat.disableDepthWrite=true;shadeMat.specularColor.setAll(0);}
 function shade(x,z,w,d){if(!shadeMat)return;const m=B.MeshBuilder.CreateGround(prefix+'-garden-contact-shadow',{width:w,height:d},scene);m.material=shadeMat;m.position.set(x,.151,z);m.parent=root;m.alphaIndex=0;m.isPickable=false;}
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
  if(!glowPool)return;const g=B.MeshBuilder.CreateGround(prefix+'-lamp-pool-'+counts.lamps,{width:4.4, height:4.4},scene);g.position.set(x,.157,z);g.material=glowPool;g.parent=root;g.isPickable=false;g.renderingGroupId=0;g.receiveShadows=false;
 }
 function woodland(x,z,height,width,kind='broadleaf'){
  if(kind==='conifer'){topiary(x,z,.12,height,width);return;}
  tree(x,z,.12,height,{pink:false,width,boundary:true});
 }
 function boundaryHedge(x,z,halfW,halfD,y=.96){
  if(compact){hedge(x,z,halfW,halfD,y,.96);return;}
  const alongX=halfW>=halfD,L=alongX?halfW:halfD,W=alongX?halfD:halfW,N=Math.ceil(L*2/(compact?1.12:.55));
  for(let j=0;j<N;j++){const u=-L+(j+.5)*2*L/N,X=x+(alongX?u:0),Z=z+(alongX?0:u);
   lobe('foliage',X,y+.37,Z,alongX?.36:W+.07,.48,alongX?W+.07:.36,foliage[1+j%3],true);
   for(let k=0;k<(compact?1:3);k++){let a=k*PI/3+R()*.26;foliageCard('leafCard',X+(R()-.5)*.12,y+.54+(R()-.5)*.14,Z+(R()-.5)*.12,.93,1.03,a,-.22,(R()-.5)*.27);}
  }
 }
 // Compact rose/cream geranium clusters for sculpted stone garden urns.
 function urnFlowers(x,z,y,r=.45){
  for(let i=0;i<8;i++){const a=i*T/8,rr=r*(.62+R()*.11),X=x+rr*Math.cos(a),Z=z+rr*Math.sin(a);foliageCard('roseCard',X,y+.08+R()*.07,Z,.50,.45,a,-.40,.09,'#ffdee8',true);foliageCard('roseCard',X,y+.16,Z,.44,.43,a+PI/2,-.25,-.12,'#fff1ec',true);counts.flowers+=2;}
  for(let i=0;i<5;i++){const a=i*T/5,r1=r*.42;flower(x+r1*Math.cos(a),y+.25,z+r1*Math.sin(a),.15,2+i%5);}
 }
 function finish(){
  let vertices=0,triangles=0,meshes=0,instanceCount=0;
  for(const [id,b] of instances){const m=new B.Mesh(prefix+'-instanced-crowns-'+id,scene);uploadTypedGeometry(B,m,compactCrown.positions,compactCrown.normals,compactCrown.uvs,compactCrown.indices);m.material=mats[b.key];m.parent=root;m.isPickable=false;m.receiveShadows=false;m.thinInstanceSetBuffer('matrix',Float32Array.from(b.matrices),16,true);m.thinInstanceRefreshBoundingInfo(true);instanceCount+=b.matrices.length/16;vertices+=m.getTotalVertices();triangles+=m.getTotalIndices()/3;meshes++;}instances.clear();
  for(const [id,g] of groups){if(!g.i.length)continue;const m=new B.Mesh(prefix+'-batch-'+id.replaceAll('/','-'),scene);uploadTypedGeometry(B,m,g.p,g.n,g.u,g.i,g.c);m.material=mats[g.key];m.parent=root;m.isPickable=false;m.receiveShadows=!compact&&g.key!=='glass';m.alwaysSelectAsActiveMesh=false;vertices+=m.getTotalVertices();triangles+=m.getTotalIndices()/3;meshes++;
    // Only solid trunks and larger manageable canopy batches cast shadows;
    // flower geometry uses its baked sculpted colour and contact silhouettes.
    if(['bark','foliage','blossom'].includes(g.key)&&!compact)shadows?.addShadowCaster(m);
  }groups.clear();cache.clear();root.metadata={authored:true,component:'storybook-gardens',compact,compactCrowns:compact&&compactCrowns,vertices,triangles,meshes,instanceCount,...counts};
  root.onDisposeObservable.addOnce(()=>{for(const m of Object.values(mats))m.dispose(false,false);glowPool?.dispose(false,false);shadeMat?.dispose(false,false);for(const t of TEX)t.dispose();});return root;
 }
 return {root,ovalBed,islandBed,tree,topiary,woodland,hedge,boundaryHedge,flower,urnFlowers,lamp,finish};
}
