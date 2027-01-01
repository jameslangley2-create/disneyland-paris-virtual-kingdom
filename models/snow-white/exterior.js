// Original 3D recreation of the Disneyland Paris Blanche-Neige entrance,
// based on the two user-supplied reference views. No photo textures, game
// meshes, ride recordings or other external media. The current blueprint,
// queue, interaction threshold and collision footprint are unchanged.
import {weldUnusedUvs} from '../fantasyland/compact-primitive.js?v=1';
import {compactRod} from '../fantasyland/carousel-mesh.js?v=royal-gardens-final';
import {snowWhiteBuilding as S,snowWhiteEntrance} from '../fantasyland/layout.js?v=garden-rail-combined1';
const PI=Math.PI,TAU=PI*2;

function meshKit(scene,root,compact,characterOnly=false,lowMemory=compact){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,groups=new Map(),cache=new Map(),materials={},zero=Q.Identity();
 const palette={ashlar:'#d3d0c4',ashlarDark:'#b0aaa0',block:'#c8c1b3',trim:'#e9e2cf',ivory:'#f2e9d2',plaster:'#fff1d8',oak:'#c28d56',oakLight:'#d9a66b',oakDark:'#805b38',roof:'#6b9287',roofLight:'#79a697',roofDeep:'#50766b',iron:'#564a41',gold:'#c3a066',lamp:['#ffcf91',.24,.76],blueGlass:['#5ba5ba',.24,.35],entryVault:['#b0a187',.06,.11],entryJamb:['#b49c7f',.06,.075],dark:'#2d2a2b',window:'#474c50',leads:'#8a806f',curtain:'#64404e',stoneShadow:'#9b948a',sign:'#d9c8a8',queenBlack:'#242532',queenPurple:'#58356d',queenWhite:['#f6ecdb',.08,.16],queenSkin:['#e9bfab',.08,.17],queenLip:'#aa3950',queenBrow:'#28232b',queenGold:['#e6ba5a',.16,.23]};
 for(const [key,val] of Object.entries(palette)){if(characterOnly!==key.startsWith('queen'))continue;const [hex,spec=.08,em=0]=Array.isArray(val)?val:[val],m=materials[key]=new B.StandardMaterial('snow-paris-'+key,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(spec,spec,spec);m.specularPower=48;m.backFaceCulling=false;if(em)m.emissiveColor=m.diffuseColor.scale(em);}
 const unit=B.VertexData.CreateBox({size:1}),orb=B.VertexData.CreateIcoSphere({radius:.5,subdivisions:characterOnly?(lowMemory?1:compact?2:3):compact?1:2,flat:false}),weldOrb=compact&&!characterOnly?weldUnusedUvs(orb):orb;
 const p=new V(),n=new V(),out=new V(),rot=new B.Matrix();
 let seed=29479;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const bucket=k=>{if(!groups.has(k))groups.set(k,{p:[],n:[],uv:[],i:[]});return groups.get(k)};
 // Local x=u (guest left), local z=-depth (towards plaza is positive).
 function append(k,src,u,y,depth,sx=1,sy=1,sz=1,q=zero){
  const b=bucket(k),start=b.p.length/3,m=B.Matrix.FromQuaternionToRef(q,rot);
  for(let j=0;j<src.positions.length;j+=3){
   p.set(src.positions[j]*sx,src.positions[j+1]*sy,src.positions[j+2]*sz);V.TransformCoordinatesToRef(p,m,out);const X=out.x+u,Y=out.y+y,Z=out.z-depth;b.p.push(X,Y,Z);
   n.set(src.normals[j]/sx,src.normals[j+1]/sy,src.normals[j+2]/sz);V.TransformNormalToRef(n,m,out);out.normalize();b.n.push(out.x,out.y,out.z);
   if(['ashlar','ashlarDark','block','stoneShadow','entryVault','entryJamb','plaster','oak','oakLight','oakDark'].includes(k)){
    const stone=k==='ashlar'||k==='ashlarDark'||k==='block'||k==='stoneShadow'||k==='entryVault'||k==='entryJamb',ux=stone?2.5:k==='plaster'?1.8:.80,vy=stone?2.15:k==='plaster'?1.8:2.8;
    b.uv.push((Math.abs(out.x)>.6?Z:X)/ux,(Math.abs(out.y)>.65?Z:Y)/vy);
   }else b.uv.push(src.uvs?.[j/3*2]??0,src.uvs?.[j/3*2+1]??0);
  }for(const i of src.indices)b.i.push(start+i);
 }
 const xyz=(u,y,d)=>[u,y,-d];
 function box(k,u,y,d,w,h,dep,yaw=0){append(k,unit,u,y,d,w,h,dep,yaw?Q.RotationAxis(B.Axis.Y,yaw):zero);}
 function csrc(seg,top){const key=seg+'/'+top;if(!cache.has(key))cache.set(key,B.VertexData.CreateCylinder({diameterTop:top,diameterBottom:1,height:1,tessellation:seg}));return cache.get(key);}
 function cyl(k,u,y,d,r,h,seg=16,top=1,rz=1,yaw=0){append(k,csrc(seg,top),u,y,d,r*2,h,r*2*rz,yaw?Q.RotationAxis(B.Axis.Y,yaw):zero);}
 function ball(k,u,y,d,rx,ry=rx,rz=rx){append(k,compact&&!characterOnly&&( ['ashlar','ashlarDark','block','stoneShadow','entryVault','entryJamb','plaster','oak','oakLight','oakDark'].includes(k)||!materials[k].diffuseTexture )?weldOrb:orb,u,y,d,rx*2,ry*2,rz*2);}
 function rod(k,a,b,r=.045,n=6){const A=V.FromArray(xyz(...a)),D=V.FromArray(xyz(...b)).subtract(A),length=D.length();if(length<.0001)return;const mid=A.add(D.scale(.5));const id='rod/'+n;const weld=compact&&!characterOnly&&r<=.09;if(weld&&!cache.has(id))cache.set(id,compactRod(n));append(k,weld?cache.get(id):csrc(n,1),mid.x,mid.y,-mid.z,2*r,length,2*r,Q.FromUnitVectorsToRef(V.Up(),D.normalizeToNew(),new Q()));}
 function beam(k,a,b,w,thick=w){const A=V.FromArray(xyz(...a)),D=V.FromArray(xyz(...b)).subtract(A),len=D.length();if(len<.0001)return;const mid=A.add(D.scale(.5));append(k,unit,mid.x,mid.y,-mid.z,w,len,thick,Q.FromUnitVectorsToRef(V.Up(),D.normalizeToNew(),new Q()));}
 function poly(k,pts,uvs=null){const b=bucket(k),i0=b.p.length/3,P=pts.map(v=>xyz(...v)),a=V.FromArray(P[0]),normal=V.Cross(V.FromArray(P[2]).subtract(a),V.FromArray(P[1]).subtract(a)).normalize();
  for(let j=0;j<P.length;j++){const [x,y,z]=P[j];b.p.push(x,y,z);b.n.push(normal.x,normal.y,normal.z);
   if(uvs)b.uv.push(...uvs[j]);else{const tile=k.startsWith('roof')?.90:k.startsWith('oak')?1.5:2.5;b.uv.push((Math.abs(normal.x)>.6?z:x)/tile,(Math.abs(normal.y)>.65?z:y)/tile);}}
  for(let j=1;j<P.length-1;j++)b.i.push(i0,i0+j,i0+j+1);
 }
 function paint(name,w,h,draw,fallback='#ffffff',spec=.07){
  let tex=null;try{
   // Keep original artistic coordinate system but allocate only the
   // intended physical canvas size. POT dimensions avoid driver resizing.
   const cap=n=>lowMemory?Math.min(256,2**Math.round(Math.log2(n))):n;
   const pw=cap(w),ph=cap(h);tex=new B.DynamicTexture('snow-paris-'+name,{width:pw,height:ph},scene,!lowMemory);
   const c=tex.getContext();if(!c)throw Error('canvas unavailable');
   c.save();c.scale(pw/w,ph/h);draw(c,w,h);c.restore();tex.update();
   tex.wrapU=tex.wrapV=B.Texture.WRAP_ADDRESSMODE;tex.anisotropicFilteringLevel=lowMemory?1:compact?2:4;
  }catch{tex?.dispose?.();tex=null;}
  const m=new B.StandardMaterial('snow-paris-'+name+'-mat',scene);m.diffuseColor=B.Color3.FromHexString(tex?'#ffffff':fallback);m.specularColor.set(spec,spec,spec);m.backFaceCulling=false;if(tex)m.diffuseTexture=tex;materials[name]=m;return m;
 }
 if(!characterOnly){
 // Weathered rough-cut irregular ashlar, high-resolution relative to the
 // small facade. Per-block uneven edges, light relief and mottling.
 const rough=paint('rough-stone',compact?512:1024,compact?512:1024,(c,W,H)=>{
  c.fillStyle='#aaa69b';c.fillRect(0,0,W,H);const rows=9,dy=H/rows;
  for(let j=0;j<rows;j++){let x=-(j%2)*W*.102;while(x<W){const w=W*(.11+rnd()*.095),y=j*dy,l=Math.floor(165+rnd()*66),m=1.5+W*.0014;
    const J=W*.008;const corners=[[x+m+rnd()*J,y+m+rnd()*J],[x+w-m-rnd()*J,y+m+rnd()*J],[x+w-m-rnd()*J,y+dy-m-rnd()*J],[x+m+rnd()*J,y+dy-m-rnd()*J]];
    c.save();c.beginPath();c.moveTo(...corners[0]);for(const q of corners.slice(1))c.lineTo(...q);c.closePath();c.clip();
    const g=c.createLinearGradient(x,y,x+w,y+dy);g.addColorStop(0,'rgb('+(l+13)+','+(l+11)+','+(l+5)+')');g.addColorStop(.5,'rgb('+l+','+(l-1)+','+(l-7)+')');g.addColorStop(1,'rgb('+(l-18)+','+(l-19)+','+(l-23)+')');c.fillStyle=g;c.fillRect(x,y,w,dy);
    for(let q=0;q<95;q++){const px=x+rnd()*w,py=y+rnd()*dy,v=rnd()>.5?'rgba(249,241,218,.085)':'rgba(59,56,49,.10)';c.fillStyle=v;c.fillRect(px,py,1+rnd()*W*.004,1+rnd()*H*.004);}
    c.strokeStyle='rgba(250,247,235,.29)';c.lineWidth=1.2;c.beginPath();c.moveTo(...corners[0]);c.lineTo(...corners[1]);c.stroke();
    c.strokeStyle='rgba(54,51,47,.27)';c.beginPath();c.moveTo(...corners[2]);c.lineTo(...corners[3]);c.stroke();c.restore();x+=w;
  }}
 },'#b7b2a5');
 for(const key of ['ashlar','ashlarDark','block','stoneShadow','entryVault','entryJamb'])if(rough.diffuseTexture)materials[key].diffuseTexture=rough.diffuseTexture;
 const mortar=paint('limed-plaster',256,256,(c,W,H)=>{c.fillStyle='#fff1da';c.fillRect(0,0,W,H);for(let i=0;i<3700;i++){c.fillStyle=i%2?'#fff4d522':'#917e6420';c.fillRect(rnd()*W,rnd()*H,1+rnd()*3,1+rnd()*3);}},'#e9dcc2');
 if(mortar.diffuseTexture)materials.plaster.diffuseTexture=mortar.diffuseTexture;
 const timber=paint('oak-grain',256,512,(c,W,H)=>{
  c.fillStyle='#d7bb92';c.fillRect(0,0,W,H);
  for(let i=0;i<150;i++){const x=rnd()*W;c.strokeStyle=i%4?'#6d4b2b32':'#ead0a32c';c.lineWidth=.55+rnd()*2;c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x-5+rnd()*9,H*.28,x-7+rnd()*15,H*.71,x+rnd()*7,H);c.stroke();}
  for(let i=0;i<9;i++){const x=rnd()*W,y=rnd()*H;c.strokeStyle='#68452844';c.lineWidth=1.7;c.beginPath();c.ellipse(x,y,4+rnd()*5,13+rnd()*15,0,0,TAU);c.stroke();}
 },'#ab7950');for(const key of ['oak','oakLight','oakDark'])if(timber.diffuseTexture)materials[key].diffuseTexture=timber.diffuseTexture;
 const shingles=paint('patinated-green-slates',compact?512:1024,compact?512:1024,(c,W,H)=>{
  c.fillStyle='#566c63';c.fillRect(0,0,W,H);const dy=H/18,dx=W/10;
  for(let row=0;row<18;row++)for(let j=-1;j<10;j++){const x=j*dx+row%2*dx/2,y=row*dy,l=Math.floor(151+rnd()*72);c.fillStyle='rgb('+(l-17)+','+(l+8)+','+(l+3)+')';c.beginPath();c.moveTo(x+1,y+1);c.lineTo(x+dx-1,y+1);c.lineTo(x+dx-1,y+dy*.62);c.quadraticCurveTo(x+dx*.5,y+dy*1.14,x+1,y+dy*.62);c.closePath();c.fill();c.strokeStyle='#253f395a';c.lineWidth=1.3;c.stroke();c.fillStyle='#f3eedb2f';c.fillRect(x+3,y+3,dx-6,1.2);for(let k=0;k<6;k++){c.fillStyle='#2e4c4320';c.fillRect(x+3+rnd()*(dx-6),y+2+rnd()*dy*.7,1+rnd()*2,1+rnd()*2);}}
 },'#4d6b63');for(const key of ['roof','roofLight','roofDeep'])if(shingles.diffuseTexture)materials[key].diffuseTexture=shingles.diffuseTexture;
 }
 function sculptedTwist(u,d,base,h,r,turns){
  const seg=compact?18:26,rows=compact?30:48,positions=[],normals=[],uvs=[],indices=[],eps=.0005;
  const radius=(a,t)=>r*(.83+.17*Math.pow(.5+.5*Math.cos(a-turns*TAU*t),2.2));
  for(let j=0;j<=rows;j++)for(let i=0;i<=seg;i++){
   const t=j/rows,a=i*TAU/seg,R=radius(a,t),dA=(radius(a+eps,t)-radius(a-eps,t))/(2*eps),dY=(radius(a,t+eps)-radius(a,t-eps))/(2*eps*h);
   positions.push(u+R*Math.cos(a),base+h*t,-d-R*Math.sin(a));
   const tangent=new V(dA*Math.cos(a)-R*Math.sin(a),0,-dA*Math.sin(a)-R*Math.cos(a)),vertical=new V(dY*Math.cos(a),1,-dY*Math.sin(a)),normal=V.Cross(tangent,vertical).normalize();normals.push(...normal.asArray());uvs.push(i/seg,t);
  }
  for(let j=0;j<rows;j++)for(let i=0;i<seg;i++){const a=j*(seg+1)+i,b=a+1,c=b+seg+1,d=a+seg+1;indices.push(a,b,c,a,c,d);}
  append('ivory',{positions,normals,uvs,indices},0,0,0);
 }
 function finish(target=root,prefix='snow-paris-'){
  let triangles=0,vertices=0;
  for(const [key,b] of groups){const m=new B.Mesh(prefix+key+'-batch',scene),vd=new B.VertexData();vd.positions=Float32Array.from(b.p);vd.normals=Float32Array.from(b.n);vd.uvs=Float32Array.from(b.uv);vd.indices=(b.p.length/3<65536?Uint16Array:Uint32Array).from(b.i);vd.applyToMesh(m);m.parent=target;m.material=materials[key];m.isPickable=false;m.receiveShadows=!compact&&target===root;triangles+=b.i.length/3;vertices+=b.p.length/3;b.p.length=b.n.length=b.uv.length=b.i.length=0;}
  const n=groups.size;groups.clear();return {triangles,vertices,batches:n};
 }
 return {box,cyl,ball,rod,beam,poly,paint,finish,sculptedTwist,materials,rnd};
}

// A deterministic, infrequent sighting; near time accumulates only while
// the guest can see the building. Reduced motion keeps the same cameo
// schedule without sliding or head turns.
const PEEKS=[8,42,87,126],PERIOD=166,DURATION=7.2;
export function queenPeekSample(seconds,reducedMotion=false){
 const t=((Math.max(0,Number(seconds)||0)%PERIOD)+PERIOD)%PERIOD;
 const start=PEEKS.find(a=>t>=a&&t<a+DURATION);if(start===undefined)return {visible:false,offset:0,turn:0};
 const p=(t-start)/DURATION,ease=x=>x*x*(3-2*x),enter=ease(Math.min(1,p/.21)),exit=ease(Math.min(1,(1-p)/.21)),reveal=Math.min(enter,exit);
 return {visible:true,offset:reducedMotion?0:-(1-reveal)*.48,turn:reducedMotion?0:.12*Math.sin((p-.2)*TAU)};
}
export function snowWhiteExteriorProfile({compact:forceCompact,lowMemory:forceLowMemory}={}){
 const nav=globalThis.navigator,ios=/iPhone|iPad|iPod/i.test(nav?.userAgent||'')||(/Mac/i.test(nav?.platform||'')&&(nav?.maxTouchPoints||0)>1);
 const coarse=!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches,automatic=ios||coarse;
 const lowMemory=forceLowMemory??(forceCompact??automatic);
 return {compact:!!(lowMemory||(forceCompact??automatic)),lowMemory:!!lowMemory};
}
export function buildSnowWhiteExterior(scene,parent,shadows=null,{nearby=null,reduced=()=>false,compact:forceCompact,lowMemory:forceLowMemory}={}){
 const B=BABYLON,root=new B.TransformNode('snow-white-paris-exterior',scene),{compact,lowMemory}=snowWhiteExteriorProfile({compact:forceCompact,lowMemory:forceLowMemory});
 root.parent=parent||null;root.position.set(S.frontX,0,S.z);root.rotation.y=-PI/2;
 const k=meshKit(scene,root,compact,false,lowMemory),{box,cyl,ball,rod,beam,poly,paint}=k;
 const u0=snowWhiteEntrance.z-S.z; // .7, actual approach sign and prompt.
 // Thick, weathered rear mass behind the deliberately recessed entrance.
 // Keep every ground-level element on the existing attraction footprint.
 box('ashlarDark',0,3.0,11.3,17.65,6.0,16.25);
 box('ashlar',0,.23,11.3,17.72,.43,16.30);
 box('plaster',0,7.06,9.65,15.3,2.12,12.50);
 box('oakDark',0,8.16,9.65,15.47,.20,12.7);
 // Back/service wing is genuinely roofed, with restrained crenellations.
 function gable(u,d,w,dep,base,rise,roofKey='roof'){
  const A=u-w/2,Z=u+w/2,front=d-dep/2,rear=d+dep/2,over=.15;
  for(const side of [-1,1]){const a=u+side*(w/2+over),pts=[[u,base+rise,front-over],[a,base,front-over],[a,base,rear+over],[u,base+rise,rear+over]];
   poly(roofKey,pts,[[0,0],[w*.70,0],[w*.70,dep*.83],[0,dep*.83]]);
   beam('oakDark',[a,base-.05,front-over],[a,base-.05,rear+over],.17,.18);
  }
  for(const depth of [front,rear]){
   poly('plaster',[[A,base,depth],[Z,base,depth],[u,base+rise,depth]]);
   beam('oak',[A,base,depth-.035],[u,base+rise,depth-.035],.14,.15);beam('oak',[Z,base,depth-.035],[u,base+rise,depth-.035],.14,.15);
   beam('oakDark',[A,base,depth-.04],[Z,base,depth-.04],.17,.16);
  }
  beam('roofDeep',[u,base+rise+.04,front-over],[u,base+rise+.04,rear+over],.12,.16);
 }
 gable(0,11.35,16.8,12.7,8.24,3.20,'roofDeep');
 // True recessed stone arches. Polygonal voussoirs, inner vault cheeks
 // and a dark setback wall rather than a rectangular black decal.
 const n=compact?12:18;
 // The real recessed vault is unchanged. Two small, matte baked surfaces
 // describe amber practical light falling off into the closed scenic depth;
 // no dynamic lights, shadow maps, bloom or new walkable space.
 const passageMat=paint('entrance-amber-depth',128,128,(c,W,H)=>{
  const glow=c.createRadialGradient(W*.50,H*.11,W*.035,W*.50,H*.11,W*.96);
  glow.addColorStop(0,'#9d7952');glow.addColorStop(.30,'#65503c');glow.addColorStop(.75,'#413329');glow.addColorStop(1,'#302725');c.fillStyle=glow;c.fillRect(0,0,W,H);
  // Dim rear stonework fades at the threshold; a darker arch inside this
  // actual geometric recess suggests the unlit corridor beyond.
  for(let j=0;j<8;j++){let y=H*j/8;c.strokeStyle='rgba(31,25,24,.35)';c.lineWidth=.65;c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();
   for(let k=-1;k<5;k++){let x=(k+(j%2)*.5)*W/4;c.beginPath();c.moveTo(x,y);c.lineTo(x,y+H/8);c.stroke();}}
  const dusk=c.createLinearGradient(0,H*.23,0,H);dusk.addColorStop(0,'#534031');dusk.addColorStop(.38,'#332923');dusk.addColorStop(1,'#211c1d');c.fillStyle=dusk;
  c.beginPath();c.moveTo(W*.18,H);c.lineTo(W*.18,H*.55);c.quadraticCurveTo(W*.18,H*.32,W*.50,H*.21);c.quadraticCurveTo(W*.82,H*.32,W*.82,H*.55);c.lineTo(W*.82,H);c.closePath();c.fill();
 },'#45362b',.025);
 if(passageMat.diffuseTexture)passageMat.emissiveTexture=passageMat.diffuseTexture;passageMat.emissiveColor.set(.20,.16,.11);
 function roundArch(u,spring,r,outer,d,top,backDepth=.86,shade='ashlar',litEntry=false){
  const ap=(t,R,D)=>[u+R*Math.cos(t),spring+R*Math.sin(t),D];
  for(let i=0;i<n;i++){
   const a=i*PI/n,b=(i+1)*PI/n,A=ap(a,r,d),D=ap(b,r,d),O=ap(a,outer,d),P=ap(b,outer,d);
   poly(i%3===0?'block':shade,[A,D,P,O]);
   poly(shade,[O,P,[P[0],top,d],[O[0],top,d]]);
   poly(litEntry?'entryVault':'ashlarDark',[A,ap(a,r,d+backDepth),ap(b,r,d+backDepth),D]);
   rod('trim',A,D,.041,5);
   // Inset short mortar marks articulate the wedge without heavy mesh.
   if(i%2===0)rod('stoneShadow',[A[0],A[1],d-.013],[O[0],O[1],d-.013],.023,5);
  }
  // Recessed shadow field, solid structural jambs and lintel.
  const P=[[u-r,.15,d+backDepth],[u+r,.15,d+backDepth]];
  for(let j=0;j<=n;j++){const a=j*PI/n;P.push([u+r*Math.cos(a),spring+r*Math.sin(a),d+backDepth]);}
  if(litEntry)poly('entrance-amber-depth',P,P.map(([x,y])=>[(x-u+r)/(2*r),(y-.15)/(spring+r-.15)]));else poly('dark',P);
  for(const side of [-1,1]){
   const x=u+side*(r+outer)*.5;
   box(litEntry?'entryJamb':shade,x,spring*.5,d+backDepth*.49,outer-r,spring,backDepth+.02);
   box('block',x,.15,d+.035,outer-r+.09,.26,.21);
   box('trim',x,spring-.08,d+.025,outer-r+.13,.18,.22);
  }
 }
 // Central tower masonry surrounds the original narrow, shadowed entry.
 const gateSpring=2.62,gateR=1.69,gateOuter=2.13,gateTop=5.57;
 roundArch(u0,gateSpring,gateR,gateOuter,.025,gateTop,1.04,'ashlar',true);
 box('ashlar',u0-2.46,2.82,.57,.66,5.62,1.10);
 box('ashlar',u0+2.46,2.82,.57,.66,5.62,1.10);
 // Irregular shallow masonry stones are modeled in relief at the
 // exposed entry piers; a bevel ring catches daylight on individual cuts.
 function reliefStone(u,y,d,w,h){
  const j=.045,points=[[-w*.42,-h*.50],[-w*.50,-h*.32],[-w*.50,h*.29],[-w*.39,h*.50],[w*.38,h*.50],[w*.50,h*.30],[w*.50,-h*.32],[w*.39,-h*.50]];
  const outer=points.map(([x,Y])=>[u+x,y+Y,d+.035]),inner=points.map(([x,Y])=>[u+x*.90+(k.rnd()-.5)*j,y+Y*.90+(k.rnd()-.5)*j,d-.015-k.rnd()*.022]);
  poly('ashlar',inner);
  for(let i=0;i<points.length;i++){const n=(i+1)%points.length;poly(i%3?'ashlarDark':'block',[outer[i],outer[n],inner[n],inner[i]]);}
 }
 for(const u of [u0-2.46,u0+2.46])for(let y=.38;y<5.38;y+=.39)reliefStone(u+(k.rnd()-.5)*.06,y,.035,.57,.32);
 // Folded wooden entrance leaves sit within the stone recess, just
 // as in the Paris reference. The existing ride prompt/queue remains
 // authoritative; this dark opening is scenery and not a new walkable path.
 for(const s of [-1,1]){
  const u=u0+s*1.30,d=.76,yaw=s*PI/3,at=t=>[u+t*Math.cos(yaw),d+t*Math.sin(yaw)];
  box('oakDark',u,1.29,d,1.40,2.26,.115,yaw);
  for(let j=0;j<6;j++){const [x,z]=at(-.58+j*.232);box('oak',x,1.30,z,.211,2.17,.048,yaw);}
  for(const y of [.66,1.84])box('iron',u,y,d-.024,1.33,.10,.06,yaw);
  const [x,z]=at(-s*.63);ball('gold',x,1.13,z-.025,.055,.074,.035);
 }
 box('block',u0,.095,.53,3.22,.16,1.06);
 rod('iron',[u0,4.14,.73],[u0,3.70,.73],.027,5);
 cyl('iron',u0,3.69,.73,.17,.13,8,.64);cyl('lamp',u0,3.44,.73,.135,.37,8,.70);cyl('iron',u0,3.20,.73,.13,.10,8,.84);
 for(let j=0;j<6;j++){const a=j*TAU/6,x=u0+.137*Math.cos(a),z=.73+.137*Math.sin(a);rod('iron',[x,3.27,z],[x,3.61,z],.012,5);}
 // Gallery arcade on the LEFT when facing the actual facade. Round grey
 // stone bays connected by twisted white columns and a crenellated course.
 for(const u of [4.12,6.78])roundArch(u,2.15,1.11,1.35,.10,4.27,.82);
 for(const u of [2.77,5.45,8.15])box('ashlar',u,2.16,.63,.45,4.30,1.06);
 box('ashlar',8.59,2.12,1.0,.61,4.24,1.96);
 box('trim',5.69,4.35,.17,6.42,.21,.55);
 for(let u=3.0;u<8.62;u+=.57){box('block',u,4.04,.035,.24,.43,.32);box('trim',u,4.47,.13,.29,.16,.36);}
 // Turned, genuinely twisted columns: a stone core and two relief helices,
 // broad flared carved capitals and squared plinths.
 function twistColumn(u,d,base,h,r,turns=2.8){
  k.sculptedTwist(u,d,base+.26,h-.45,r,turns);
  const grooves=Math.ceil(turns*(compact?17:23)),z0=base+.27,hh=h-.46,T=turns*TAU;
  const groovePoint=(t,off)=>[u+r*.841*Math.cos(t*T+PI+off),z0+hh*t,d+r*.841*Math.sin(t*T+PI+off)];
  for(let j=0;j<grooves;j++){const a=j/grooves,b=(j+1)/grooves;poly('block',[groovePoint(a,-.047),groovePoint(a,.047),groovePoint(b,.047),groovePoint(b,-.047)]);}

  box('block',u,base+.10,d,r*2.35,.20,r*2.35);
  cyl('ivory',u,base+.26,d,r*1.15,.25,14,.88);
  cyl('trim',u,base+h-.12,d,r*1.17,.20,14,1.1);
  cyl('ivory',u,base+h+.07,d,r*1.15,.22,12,1.3);
  box('ivory',u,base+h+.23,d,r*2.65,.20,r*2.65);
 }
 for(const side of [-1,1])twistColumn(u0+side*1.88,.37,.04,2.34,.37,3.1);
 for(const u of [2.95,5.45,8.02])twistColumn(u,.24,.06,1.92,.26,2.8);
 // The carved stone title follows the arch, rather than a rectangular
 // marquee. This font is rendered from original procedural geometry/text.
 const inR=1.81,outR=2.48,titleZ=-.11,spring=gateSpring+.03;
 // Arc-length UVs use the entire narrow horizontal atlas for lettering
 // rather than squeezing it into a small fraction of a square texture.
 // A matching black-background emissive mask lifts only the gilded letters
 // under blue-hour lighting; the weathered stone band never glows.
 function titleLetters(c,W,H,emission=false){
  const text='Blanche-Neige et les Sept Nains';c.save();c.font='bold 80px Georgia';c.textAlign='center';c.textBaseline='middle';c.translate(W*.5,H*.53);c.scale(Math.min(1,W*.86/Math.max(1,c.measureText(text).width)),1);
  if(!emission){c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#4f3926';c.strokeText(text,0,1.8);}
  const gold=c.createLinearGradient(0,-39,0,34);gold.addColorStop(0,emission?'#ffd49a':'#fff0c7');gold.addColorStop(.56,emission?'#f4b64f':'#f5d27d');gold.addColorStop(1,emission?'#bd782f':'#ad7438');c.fillStyle=gold;c.fillText(text,0,0);c.restore();
 }
 const titleMat=paint('carved-title',1024,128,(c,W,H)=>{
  const stone=c.createLinearGradient(0,0,0,H);stone.addColorStop(0,'#c9b79b');stone.addColorStop(.15,'#9c8970');stone.addColorStop(.50,'#a18d70');stone.addColorStop(.86,'#947f64');stone.addColorStop(1,'#cbb79a');c.fillStyle=stone;c.fillRect(0,0,W,H);
  for(let i=0;i<2400;i++){c.fillStyle=i%3?'#f5e4c625':'#796a5627';c.fillRect(k.rnd()*W,k.rnd()*H,1+k.rnd()*4,1+k.rnd()*3);}
  for(const [y,color,lw] of [[5,'#6c5b46',5],[14,'#e7d7b9',5],[H-5,'#6b5948',5],[H-15,'#e8d5b4',3]]){c.strokeStyle=color;c.lineWidth=lw;c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();}
  titleLetters(c,W,H);
  for(const x of [W*.026,W*.974]){c.strokeStyle='#75634b';c.lineWidth=3;c.beginPath();c.arc(x,H*.5,15,0,TAU);c.stroke();for(let i=0;i<4;i++){const a=i*TAU/4;c.beginPath();c.ellipse(x+Math.cos(a)*12,H*.5+Math.sin(a)*12,7,4,a,0,TAU);c.stroke();}}
 },'#c3ac8b',.025);
 const letterGlow=paint('carved-title-letter-mask',1024,128,(c,W,H)=>{c.fillStyle='#000000';c.fillRect(0,0,W,H);titleLetters(c,W,H,true);},'#000000',0);
 if(letterGlow.diffuseTexture){titleMat.emissiveTexture=letterGlow.diffuseTexture;titleMat.emissiveColor.set(.66,.52,.34);}
 function titlePoint(theta,r,d){return [u0+r*Math.cos(theta),spring+r*Math.sin(theta),d];}
 const uv=([u,y])=>[Math.max(.001,Math.min(.999,Math.atan2(y-spring,u-u0)/PI)),Math.max(.002,Math.min(.998,(Math.hypot(u-u0,y-spring)-inR)/(outR-inR)))];
 for(let i=0;i<n*2;i++){const a=i*PI/(n*2),b=(i+1)*PI/(n*2),P=[titlePoint(a,inR,titleZ),titlePoint(b,inR,titleZ),titlePoint(b,outR,titleZ),titlePoint(a,outR,titleZ)];
  poly('carved-title',P,P.map(uv));poly('trim',[P[2],P[3],titlePoint(a,outR,-.01),titlePoint(b,outR,-.01)]);rod('trim',P[2],P[3],.049,6);
 }
 // Central carved crest of seven miniature, original relief faces.
 poly('block',[[u0-.99,5.02,-.045],[u0+.99,5.02,-.045],[u0+.80,5.24,-.045],[u0+.52,5.31,-.045],[u0+.36,5.47,-.045],[u0,5.55,-.045],[u0-.36,5.47,-.045],[u0-.52,5.31,-.045],[u0-.80,5.24,-.045]]);
 for(let i=0;i<7;i++){
  const u=u0+(i-3)*.235,y=5.25+.15*Math.cos((i-3)*PI/6);
  ball('trim',u,y,-.155,.116,.128,.059);ball('block',u,y-.018,-.211,.025,.037,.023);
  for(const s of [-1,1])ball('stoneShadow',u+s*.042,y+.025,-.207,.014,.012,.012);
  ball('trim',u,y-.081,-.185,.071,.059,.022);cyl('block',u,y+.105,-.145,.097,.092,8,.35);
 }
 // Ornate turquoise lanterns and warm flame on forged iron brackets.
 function gothicLantern(u,y,d){
  rod('iron',[u,y-.62,d+.09],[u,y-.37,d-.28],.047,6);rod('iron',[u,y-.37,d-.28],[u,y+.33,d-.28],.034,5);
  cyl('iron',u,y+.35,d-.27,.26,.13,6,.65);cyl('blueGlass',u,y,d-.27,.22,.61,6,.81);cyl('iron',u,y-.35,d-.27,.19,.12,6,.68);
  for(let j=0;j<6;j++){const a=j*TAU/6;rod('gold',[u+.218*Math.cos(a),y-.28,d-.27+.218*Math.sin(a)],[u+.19*Math.cos(a),y+.30,d-.27+.19*Math.sin(a)],.020,5);}
  cyl('iron',u,y+.53,d-.27,.27,.29,6,.06);ball('gold',u,y+.69,d-.27,.055,.09);
 }
 gothicLantern(u0-2.42,3.48,-.075);gothicLantern(u0+2.42,3.48,-.075);
 // Projecting polygonal upper oriel. Central facade is actually a tall
 // pointed opening; the opaque wall panels are only on either side.
 const orielBase=5.64,eave=9.72;
 const plan=[[-2.44,.93],[-1.32,-.53],[1.32,-.53],[2.44,.93],[2.44,3.57],[-2.44,3.57]].map(([u,d])=>[u+u0,d]);
 const faces=plan.map((a,i)=>{const b=plan[(i+1)%plan.length],du=b[0]-a[0],dd=b[1]-a[1],len=Math.hypot(du,dd);return {a,b,len,ux:du/len,uz:dd/len,mx:(a[0]+b[0])/2,md:(a[1]+b[1])/2,yaw:Math.atan2(dd,du)}});
 const fp=(f,t,y,offset=0)=>[f.mx+t*f.ux+offset*f.uz,y,f.md+t*f.uz-offset*f.ux];
 function fbeam(key,f,a,y,b,Y,w=.12){beam(key,fp(f,a,y,.08),fp(f,b,Y,.08),w,.12);}
 function fbox(key,f,u,y,w,h,d,off=0){const p=fp(f,u,y,off);box(key,...p,w,h,d,f.yaw);}
 const fFront=faces[1];
 // Continuous timber perimeter plinth and cornice, projecting outward.
 for(let i=0;i<faces.length;i++){
  const f=faces[i];fbox('oakDark',f,0,orielBase+.08,f.len+.08,.22,.30,.04);
  if(i!==1){fbox('oak',f,0,eave-.10,f.len+.12,.28,.30,.075);fbox('oakDark',f,0,eave+.10,f.len+.19,.18,.35,.08);}
  else for(const side of [-1,1]){fbox('oak',f,side*1.18,eave-.10,.32,.23,.25,.06);fbox('oakDark',f,side*1.20,eave+.09,.27,.18,.29,.07);}
  if(i!==1)fbox('plaster',f,0,(orielBase+eave)/2,f.len,eave-orielBase,.23,-.02);
  const [u,d]=f.a;box('oak',u,(orielBase+eave)/2,d,.18,eave-orielBase,.18);
  if([0,2,3,5].includes(i)){
   fbox('oak',f,0,6.82,f.len,.16,.17,.08);
   fbeam('oakLight',f,-f.len*.43,orielBase+.27,0,6.73,.17);fbeam('oakLight',f,f.len*.43,orielBase+.27,0,6.73,.17);
   fbeam('oak',f,-f.len*.43,6.73,0,orielBase+.27,.14);fbeam('oak',f,f.len*.43,6.73,0,orielBase+.27,.14);
   // Tall but narrower side leaded sash in each angular face.
   const w=Math.min(f.len*.59,.88),b=7.06,t=9.05;
   fbox('oakDark',f,0,(b+t)/2,w+.17,t-b+.10,.09,.09);fbox('window',f,0,(b+t)/2,w-.09,t-b-.09,.035,.155);
   for(const s of [-1,1])fbeam('oak',f,s*(w/2+.07),b,s*(w/2+.07),t,.10);
   const frameOff=.18;rod('leads',fp(f,0,b+.05,frameOff),fp(f,0,t-.05,frameOff),.028,5);rod('leads',fp(f,-w/2+.05,8.02,frameOff),fp(f,w/2-.05,8.02,frameOff),.029,5);
   fbeam('oakLight',f,-w/2,t,0,t+.25,.09);fbeam('oakLight',f,0,t+.25,w/2,t,.09);
  }
 }
 // Sculpted corbels/grotesques under the overhang, anchored to the stone.
 for(const u of [u0-2.05,u0-1.03,u0+1.03,u0+2.05]){
  box('block',u,5.35,-.01,.32,.45,.61);ball('block',u,5.23,-.27,.19,.25,.14);ball('trim',u,5.22,-.38,.065,.088,.05);
  for(const side of [-1,1]){ball('stoneShadow',u+side*.081,5.26,-.394,.019,.020,.016);beam('block',[u+side*.15,5.44,-.23],[u+side*.11,5.62,-.13],.09,.09);}
  beam('ashlar',[u,4.98,.10],[u,5.65,-.48],.23,.20);
 }
 // Front tall pointed diamond-leaded window, dark recessed chamber. The
 // Queen is placed in front of the chamber wall and behind the glass leads.
 const windowBottom=6.12,windowSpring=8.81,windowRise=1.79,windowR=1.00,windowFront=-.61;
 function ltop(u,r,spring,rise,N=12){const pts=[];for(let j=0;j<=N;j++){const a=(PI/3)*j/N;pts.push([u-r+2*r*Math.cos(a),spring+rise*Math.sin(a)/(.8660254)]);}for(let j=N-1;j>=0;j--){const a=(PI/3)*j/N;pts.push([u+r-2*r*Math.cos(a),spring+rise*Math.sin(a)/(.8660254)]);}return pts;}
 const windowTop=ltop(u0,windowR,windowSpring,windowRise,compact?10:15);
 const pointed=[[u0-windowR,windowBottom,windowFront+.48],[u0+windowR,windowBottom,windowFront+.48],[u0+windowR,windowSpring,windowFront+.48],...windowTop.slice(1).map(p=>[...p,windowFront+.48])];
 // Candle-like burgundy/amber falloff lies behind the original leaded
 // glass, curtains and moving Queen. The chamber remains dark when empty.
 const chamber=paint('queen-chamber-amber',128,256,(c,W,H)=>{
  const g=c.createRadialGradient(W*.52,H*.62,W*.035,W*.50,H*.57,H*.64);
  g.addColorStop(0,'#987045');g.addColorStop(.22,'#72503d');g.addColorStop(.51,'#4b3034');g.addColorStop(1,'#211c28');
  c.fillStyle=g;c.fillRect(0,0,W,H);
  for(let i=0;i<9;i++){const x=(i+.5)*W/9;c.fillStyle=i%2?'rgba(30,19,27,.14)':'rgba(186,126,67,.045)';c.fillRect(x,H*.04,W*.045,H*.92);}
 },'#49372e',.015);
 if(chamber.diffuseTexture)chamber.emissiveTexture=chamber.diffuseTexture;chamber.emissiveColor.set(.24,.19,.14);
 poly('queen-chamber-amber',pointed,pointed.map(([x,y])=>[(x-u0+windowR)/(2*windowR),(y-windowBottom)/(windowSpring+windowRise-windowBottom)]));
 for(const s of [-1,1]){
  box('oakDark',u0+s*1.19,(windowBottom+windowSpring)/2,windowFront+.05,.28,windowSpring-windowBottom+.05,.32);
  twistColumn(u0+s*1.19,windowFront-.01,windowBottom-.07,2.59,.16,3.2);
  // Dark burgundy folded curtains remain inside the glazing.
  box('curtain',u0+s*.90,7.55,windowFront+.19,.17,2.72,.08);
  for(let j=0;j<3;j++)box('curtain',u0+s*(.76+j*.052),7.53,windowFront+.18,.055,2.60,.10);
 }
 box('oakDark',u0,windowBottom-.09,windowFront-.025,2.22,.22,.34);
 // Thin aged blue glazing sits in front of the Queen but behind
 // the real diamond lead-work. Low alpha retains the shadowy chamber.
 const glassTint=k.materials.queenWindowGlass=new B.StandardMaterial('snow-paris-window-glazing',scene);glassTint.diffuseColor=B.Color3.FromHexString('#84a2b2');glassTint.specularColor.set(.44,.47,.50);glassTint.specularPower=92;glassTint.alpha=.115;glassTint.backFaceCulling=false;
 poly('queenWindowGlass',pointed.map(p=>[p[0],p[1],windowFront-.018]));
 // Gothic arched carved wooden bargeboard climbs up into the pitched roof.
 const outerTop=ltop(u0,windowR+.25,windowSpring+.02,windowRise+.22,compact?10:15);
 for(let i=0;i<windowTop.length-1;i++){
  const A=windowTop[i],D=windowTop[i+1],O=outerTop[i],P=outerTop[i+1];
  poly('oak',[ [...A,windowFront-.065],[...D,windowFront-.065],[...P,windowFront-.09],[...O,windowFront-.09] ]);
  rod('oakLight',[...A,windowFront-.087],[...D,windowFront-.087],.056,6);
  rod('oakDark',[...O,windowFront-.103],[...P,windowFront-.103],.08,6);
 }
 // Diamond lattice clipped to the pointed shape, real narrow bronze leads.
 const ymax=windowSpring+windowRise,inside=(u,y)=>{
  const x=Math.abs(u-u0);if(x>windowR||y<windowBottom||y>ymax)return false;if(y<=windowSpring)return true;
  const r=windowR,arcX=(2*r*Math.sqrt(Math.max(0,1-((y-windowSpring)*.8660254/windowRise)**2))-r);return x<=arcX;
 };
 for(const direction of [-1,1])for(let offset=-4.7;offset<4.7;offset+=.48){
  let prev=null;for(let q=0;q<=100;q++){
   const y=windowBottom+(ymax-windowBottom)*q/100,u=u0+offset+direction*(y-(windowBottom+ymax)/2)*.53;
   if(inside(u,y)){const now=[u,y,windowFront-.036];if(!prev)prev=now;if(q===100||!inside(u+direction*(ymax-windowBottom)/100*.53,y+(ymax-windowBottom)/100)){rod('leads',prev,now,.016,5);prev=null;}}
  }
 }
 // Octagonal, tall dark green slate cap. Actual shallow eaves followed
 // by a sharply climbing polygonal roof, not a generic cone.
 function hip(plan,base,peak,key='roof'){
  const center=[plan.reduce((n,p)=>n+p[0],0)/plan.length,plan.reduce((n,p)=>n+p[1],0)/plan.length];
  const rings=[[1.055,base],[.94,base+.31],[.72,base+(peak-base)*.30],[.48,base+(peak-base)*.55],[.245,base+(peak-base)*.80],[.035,peak]];
  const P=(i,r,y)=>[center[0]+(plan[i][0]-center[0])*r,y,center[1]+(plan[i][1]-center[1])*r];
  for(let j=0;j<rings.length-1;j++){
   const [r,y]=rings[j],[R,Y]=rings[j+1];
   for(let i=0;i<plan.length;i++){const n=(i+1)%plan.length,a=P(i,r,y),b=P(n,r,y),c=P(n,R,Y),d=P(i,R,Y),w=Math.hypot(b[0]-a[0],b[2]-a[2]),h=Math.hypot(d[1]-a[1],d[0]-a[0],d[2]-a[2]);poly(i%3?key:'roofDeep',[a,b,c,d],[[0,y*.9],[w*1.6,y*.9],[w*1.6*R/r,(y+h)*.9],[0,(y+h)*.9]]);rod('roofDeep',a,d,.045,5);}
  }
  return center;
 }
 const center=hip(plan,eave+.18,15.35);
 // Tall carved gable over the actual lancet intersects the polygonal roof.
 // Its small roof slopes arch forward, following the lancet's pointed crest.
 const gableTop=ltop(u0,1.52,9.54,1.65,compact?10:15);
 for(const side of [-1,1]){
  const half=side===1?gableTop.slice(0,Math.ceil(gableTop.length/2)):gableTop.slice(Math.floor(gableTop.length/2));
  for(let i=0;i<half.length-1;i++){const A=half[i],D=half[i+1];poly('roofDeep',[[...A,windowFront-.18],[...D,windowFront-.18],[D[0],D[1]-.08,.79],[A[0],A[1]-.08,.79]],[[0,0],[1,0],[1,1],[0,1]]);rod('oakDark',[...A,windowFront-.20],[...D,windowFront-.20],.075,6);}
 }
 // Forged weather vane, with delicate curly arms and central speartip.
 cyl('gold',center[0],15.47,center[1],.076,.24,8,.63);rod('iron',[center[0],15.52,center[1]],[center[0],16.25,center[1]],.039,6);
 for(const s of [-1,1]){rod('iron',[center[0],15.80,center[1]],[center[0]+s*.38,15.80,center[1]],.026,5);for(let j=0;j<8;j++){const a=j*TAU/8,b=(j+1)*TAU/8;rod('iron',[center[0]+s*(.28+.11*Math.cos(a)),15.78+.11*Math.sin(a),center[1]],[center[0]+s*(.28+.11*Math.cos(b)),15.78+.11*Math.sin(b),center[1]],.021,5);}}
 ball('gold',center[0],16.24,center[1],.07,.13,.07);
 // Attached left upper timber pavilion, balcony and cross-braced rail.
 const L=5.80,LB=4.56,LT=8.58;
 box('plaster',L,(LB+LT)/2,2.21,4.95,LT-LB,3.67);
 box('oakDark',L,LB+.08,.38,5.06,.25,.38);box('oakDark',L,LT-.07,.39,5.08,.28,.41);
 gable(L,2.21,5.03,4.03,LT,1.78,'roof');
 beam('oak',[L,LT+.04,.12],[L,LT+1.69,.12],.13,.16);
 for(const side of [-1,1]){beam('oak',[L+side*1.37,LT+.025,.12],[L,LT+1.40,.12],.12,.16);beam('oakLight',[L+side*.75,LT+.55,.11],[L+side*.75,LT+1.17,.11],.10,.14);}
 box('oakDark',L,LT+.62,.06,.41,.72,.095);box('window',L,LT+.62,.002,.30,.58,.045);
 for(const u of [3.34,4.57,5.80,7.04,8.26])box('oak',u,(LB+LT)/2,.34,.16,LT-LB,.18);
 for(const u of [3.93,5.80,7.67]){
  box('oakDark',u,7.11,.16,.95,1.90,.14);box('window',u,7.12,.08,.73,1.67,.055);rod('leads',[u,6.32,.032],[u,7.94,.032],.032);rod('leads',[u-.34,7.14,.032],[u+.34,7.14,.032],.032);
  beam('oakLight',[u-.47,7.96,.018],[u,8.24,.018],.095,.12);beam('oakLight',[u,8.24,.018],[u+.47,7.96,.018],.095,.12);
 }
 // Balcony in front of upper wing, carved timber rail and cream infill.
 box('oakDark',5.65,4.62,.02,6.00,.18,.71);
 for(let u=2.82;u<8.20;u+=1.38){
  box('oak',u,5.15,-.28,.13,1.03,.16);
  box('plaster',u+.63,5.12,-.25,1.23,.79,.09);
  beam('oak',[u+.07,4.74,-.32],[u+1.22,5.53,-.32],.13,.10);beam('oak',[u+.07,5.53,-.32],[u+1.22,4.74,-.32],.13,.10);
 }
 box('oak',8.34,5.15,-.28,.13,1.03,.16);
 box('oakDark',5.59,5.64,-.29,5.98,.16,.18);
 for(const u of [3.0,8.44])twistColumn(u,-.20,4.62,.98,.16,2.0);
 // Attached RIGHT turret, stone drum, timber-plaster upper bay and
 // distinctive tiled verdigris cone. Low surrounding stone wing sits behind.
 const R=-4.49,Rd=1.39,rr=1.50;
 cyl('ashlar',R,2.24,Rd,rr,4.46,compact?14:20,.96);
 cyl('trim',R,4.45,Rd,rr+.08,.24,16);
 cyl('plaster',R,5.98,Rd,rr,2.95,8,1,1,PI/8);
 for(let j=0;j<8;j++){
  const a=j*TAU/8+PI/8,b=(j+1)*TAU/8+PI/8,x=R+(rr-.02)*Math.cos(a),d=Rd+(rr-.02)*Math.sin(a),X=R+(rr-.02)*Math.cos(b),D=Rd+(rr-.02)*Math.sin(b);
  box('oak',x,5.98,d,.18,2.92,.18);if(j%2===0){beam('oakLight',[x,4.63,d],[X,7.39,D],.13,.11);beam('oak',[x,7.39,d],[X,4.63,D],.12,.10);}
 }
 cyl('oakDark',R,7.52,Rd,rr+.13,.25,12);cyl('oak',R,4.52,Rd,rr+.11,.18,16);
 const turretPlan=Array.from({length:12},(_,i)=>[R+(rr+.20)*Math.cos(i*TAU/12),Rd+(rr+.20)*Math.sin(i*TAU/12)]);
 hip(turretPlan,7.67,12.83,'roofLight');cyl('gold',R,12.87,Rd,.065,.24,7,.65);ball('gold',R,13.03,Rd,.088,.12);
 box('ashlar',-7.2,1.84,1.37,3.0,3.68,1.12);box('trim',-7.2,3.70,1.12,3.08,.17,2.45);gable(-7.2,2.13,3.42,3.9,3.79,1.37,'roof');
 roundArch(-7.10,1.36,.72,.92,.035,3.52,.57);
 // Rear-depth sidewall detailing visible around the perimeter/queue.
 for(const u of [-8.63,8.63])for(let d=4.1;d<18;d+=3.7){box('block',u,2.45,d,.18,4.78,.34);box('trim',u,4.77,d,.23,.20,.51);}

 const architecture=k.finish(root);
 // A separate animated, original character made of low-poly geometry.
 // The Queen's costume is recognizable (black cowl, purple gown, white
 // collar, gold crown), without using a protected model or texture.
 const Q=new B.TransformNode('snow-white-evil-queen-window',scene);Q.parent=root;
 Q.position.set(u0,windowBottom+.19,.31);
 const qk=meshKit(scene,Q,compact,true,lowMemory),qbox=qk.box,qball=qk.ball,qcyl=qk.cyl,qrod=qk.rod,qpoly=qk.poly;
 // Her local +Z direction faces the plaza. Negative depth moves toward the glass.
 qcyl('queenPurple',0,.46,.035,.37,.90,12,.74,.72);
 qcyl('queenBlack',0,.14,.06,.43,.30,12,.91,.69);
 qball('queenBlack',0,1.39,.035,.40,.49,.23);
 qball('queenBlack',-.33,.89,.04,.15,.43,.14);qball('queenBlack',.33,.89,.04,.15,.43,.14);
 for(const side of [-1,1])qpoly('queenWhite',[[side*.06,.93,-.10],[side*.39,1.04,-.06],[side*.40,1.64,.06],[side*.12,1.36,-.015]]);
 qball('queenSkin',0,1.47,-.13,.245,.326,.15);
 qball('queenBlack',-.205,1.53,-.11,.065,.30,.10);qball('queenBlack',.205,1.53,-.11,.065,.30,.10);qpoly('queenBlack',[[-.12,1.72,-.20],[.12,1.72,-.20],[0,1.60,-.275]]);
 for(const s of [-1,1]){
  qball('queenWhite',s*.095,1.51,-.264,.058,.034,.018);
  qball('queenBrow',s*.095,1.51,-.280,.018,.023,.013);
  qrod('queenBrow',[s*.045,1.567,-.269],[s*.157,1.585,-.268],.016,5);
 }
 qball('queenSkin',0,1.45,-.28,.036,.066,.035);qball('queenLip',0,1.34,-.263,.070,.019,.020);
 qcyl('queenGold',0,1.80,-.025,.275,.104,12,1);
 for(let j=0;j<5;j++){const a=j*TAU/5;qcyl('queenGold',.23*Math.cos(a),1.91,-.025+.17*Math.sin(a),.061,.20,6,.05);}
 qball('queenGold',0,1.87,-.224,.06,.12,.045);qball('queenLip',0,1.80,-.273,.045,.048,.025);
 // Small pearl clasp and both hands appear just above the lower sill.
 qball('queenGold',0,.94,-.155,.07,.09,.05);qball('queenSkin',-.29,.71,-.13,.09,.13,.075);qball('queenSkin',.29,.71,-.13,.09,.13,.075);
 const queenMetrics=qk.finish(Q,'snow-paris-queen-');
 Q.setEnabled(false);
 let seconds=0,lastNear=false,disposed=false;
 const isNear=()=>{if(typeof nearby==='function'){const v=nearby();if(typeof v==='boolean')return v;if(v&&Number.isFinite(v.x))return Math.hypot(v.x-snowWhiteEntrance.x,v.z-snowWhiteEntrance.z)<28;}
  const p=scene.activeCamera?.globalPosition||scene.activeCamera?.position;return !!p&&Math.hypot(p.x-snowWhiteEntrance.x,p.z-snowWhiteEntrance.z)<28;};
 function apply(seconds,near=true,reduce=false){const s=near?queenPeekSample(seconds,reduce):{visible:false,offset:0,turn:0};Q.setEnabled(s.visible);Q.position.x=u0+s.offset;Q.rotation.y=s.turn;return s;}
 const observer=scene.onBeforeRenderObservable.add(()=>{
  if(disposed||!root.isEnabled())return;
  const here=isNear();if(!here){if(lastNear)seconds=0;lastNear=false;Q.setEnabled(false);return;}
  lastNear=true;seconds+=Math.max(0,Math.min(.20,scene.getEngine().getDeltaTime()/1000));apply(seconds,true,!!reduced?.());
 });
 // Some paint-holder materials only supply a shared texture to the
 // visible materials. Dispose all owned materials/textures on streaming
 // unload, including holders, not the parent scenery assets.
 const ownMaterials=[...Object.values(k.materials),...Object.values(qk.materials)];
 const ownTextures=new Set(ownMaterials.map(m=>m.diffuseTexture).filter(Boolean));
 root.onDisposeObservable.addOnce(()=>{disposed=true;scene.onBeforeRenderObservable.remove(observer);
  for(const m of ownMaterials)if(scene.materials.includes(m))m.dispose(false,false);
  for(const t of ownTextures)if(scene.textures.includes(t))t.dispose();
 });
 if(!compact)for(const m of root.getChildMeshes())if(m.parent===root&&/ashlar|roof|oak|block/.test(m.name))shadows?.addShadowCaster(m);
 root.metadata={compact,lowMemory,authored:true,parisSnowWhite:true,actualBlueprint:true,queenWindow:true,practicalLighting:'baked-amber-arc-title',queenPeek:(t,near=true,reduce=false)=>{seconds=t;lastNear=near;return apply(t,near,reduce);},queenNode:Q,queenMetrics,...architecture};
 return root;
}
