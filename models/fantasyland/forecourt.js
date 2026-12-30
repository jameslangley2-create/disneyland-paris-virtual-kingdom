// Original geometry inspired by the real Castle Courtyard and Black Forest ride façade.
// References: https://www.disneylandparis.com/en-gb/attractions/disneyland-park/blanche-neige-et-les-sept-nains
// https://www.dlpguide.com/guidebook/disneyland-park/fantasyland/blanche-neige-et-les-sept-nains/
// https://www.designingdisney.com/parks/disneyland-paris/disneyland-park/fantasyland/designing-fantasyland-seven-dwarfs-cottage-shop/
// No reference photographs, illustrations or music are included.
import {fantasylandBounds,fantasylandCarousel,fantasylandBuildings,fantasylandBeds,fantasylandFixtures,fantasylandBenches,snowWhiteBuilding,snowWhiteQueueRails} from './layout.js?v=wide2';
import {smallWorldConnection} from '../small-world/layout.js?v=wide2';
import {buildFantasylandCarousel} from './carrousel.js?v=iosmemory1';
import {zonePaintTexture,compactVertexData} from './memory-tier.js?v=1';
function builder(scene,root,prefix,colors,compact=false,lowMemory=false){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,materials={},batches=new Map(),cache=new Map();
 for(const [key,value] of Object.entries(colors)){
  const [hex,gloss=.10,emissive=0]=Array.isArray(value)?value:[value];const m=materials[key]=new B.StandardMaterial(prefix+key,scene);
  m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(gloss,gloss,gloss);m.specularPower=42;
  if(emissive)m.emissiveColor=m.diffuseColor.scale(emissive);
 }
 const boxUnit=B.VertexData.CreateBox({size:1}),sphereUnit=B.VertexData.CreateSphere({diameter:1,segments:lowMemory?2:compact?3:5});
 const vv=new V(),nn=new V(),out=new V(),zero=Q.Identity();
 function append(key,src,x,y,z,sx=1,sy=1,sz=1,q=zero){
  if(!batches.has(key))batches.set(key,{p:[],n:[],u:[],i:[]});
  const b=batches.get(key),base=b.p.length/3,m=B.Matrix.FromQuaternionToRef(q,new B.Matrix());
  for(let k=0;k<src.positions.length;k+=3){
   vv.set(src.positions[k]*sx,src.positions[k+1]*sy,src.positions[k+2]*sz);V.TransformCoordinatesToRef(vv,m,out);b.p.push(out.x+x,out.y+y,out.z+z);
   nn.set(src.normals[k]/sx,src.normals[k+1]/sy,src.normals[k+2]/sz);V.TransformNormalToRef(nn,m,out);out.normalize();b.n.push(out.x,out.y,out.z);
   if(key==='stone'||key==='darkstone'||key==='castleAshlar'){const X=b.p[b.p.length-3],Y=b.p[b.p.length-2],Z=b.p[b.p.length-1],u=key==='castleAshlar'?2.3:3.4,v=key==='castleAshlar'?2.1:2.8;b.u.push((Math.abs(out.x)>.6?Z:X)/u,(Math.abs(out.y)>.6?Z:Y)/v);}else b.u.push(src.uvs?.[k/3*2]??0,src.uvs?.[k/3*2+1]??0);
  }for(const i of src.indices)b.i.push(base+i);
 }
 function cylinderSrc(n,top){if(lowMemory)n=Math.max(5,Math.min(n,12));const k=n+'/'+top;if(!cache.has(k))cache.set(k,B.VertexData.CreateCylinder({diameterTop:top,diameterBottom:1,height:1,tessellation:n}));return cache.get(k);}
 function box(key,x,y,z,w,h,d,yaw=0){append(key,boxUnit,x,y,z,w,h,d,yaw?Q.RotationAxis(B.Axis.Y,yaw):zero);}
 function cylinder(key,x,y,z,r,h,n=14,top=1){append(key,cylinderSrc(n,top),x,y,z,2*r,h,2*r);}
 function sphere(key,x,y,z,r,sy=1){append(key,sphereUnit,x,y,z,2*r,2*r*sy,2*r);}
 function rod(key,a,b,r,n=6){const A=V.FromArray(a),D=V.FromArray(b).subtract(A),mid=A.add(D.scale(.5));append(key,cylinderSrc(n,1),mid.x,mid.y,mid.z,2*r,D.length(),2*r,Q.FromUnitVectorsToRef(V.Up(),D.normalizeToNew(),new Q()));}
 function arch(key,x,y,z,w,h,r=.07,yaw=0,n=24){if(lowMemory)n=Math.min(n,12);
  // Rectangular lower legs plus a softly arched crown; y = shoulder/spring.
  const p=t=>[x+Math.cos(yaw)*w*Math.cos(t),y+h*Math.sin(t),z-Math.sin(yaw)*w*Math.cos(t)];
  for(let i=0;i<n;i++)rod(key,p(i*Math.PI/n),p((i+1)*Math.PI/n),r,7);
 }
 function ring(key,x,y,z,r,width=.055,n=32){if(lowMemory)n=Math.min(n,18);for(let i=0;i<n;i++){const p=t=>[x+r*Math.cos(t),y,z+r*Math.sin(t)];rod(key,p(i*2*Math.PI/n),p((i+1)*2*Math.PI/n),width,6);}}
 function paint(name,w,h,draw){
  const tex=zonePaintTexture(scene,prefix+name,w,h,draw,lowMemory);
  const m=new B.StandardMaterial(prefix+name+'-mat',scene);m.diffuseTexture=tex;m.specularColor.set(.05,.05,.05);m.backFaceCulling=false;return m;
 }
 function plane(name,x,y,z,w,h,yaw,m){const p=B.MeshBuilder.CreatePlane(prefix+name,{width:w,height:h},scene);p.position.set(x,y,z);p.rotation.y=yaw;p.material=m;p.parent=root;p.isPickable=false;return p;}
 function floor(name,x,z,w,d,m,y=.02){const p=B.MeshBuilder.CreateGround(prefix+name,{width:w,height:d},scene);p.position.set(x,y,z);p.material=m;p.parent=root;p.isPickable=false;return p;}
 function finish(){
  for(const [key,b] of batches){const mesh=new B.Mesh(prefix+key+'-batch',scene),data=new B.VertexData();data.positions=b.p;data.normals=b.n;data.uvs=b.u;data.indices=b.i;compactVertexData(data,lowMemory).applyToMesh(mesh);
   mesh.material=materials[key];mesh.parent=root;mesh.isPickable=false;mesh.receiveShadows=!lowMemory;
  }
  const count=batches.size;batches.clear();cache.clear();return count;
 }
 function surface(key,nu,nv,point){if(lowMemory){nu=Math.max(2,Math.ceil(nu*.65));nv=Math.max(2,Math.ceil(nv*.65));}
  const p=[],n=[],u=[],i=[];for(let j=0;j<=nv;j++)for(let k=0;k<=nu;k++){p.push(...point(k/nu,j/nv));u.push(k/nu,j/nv);}
  for(let j=0;j<nv;j++)for(let k=0;k<nu;k++){let a=j*(nu+1)+k,b=a+nu+1;i.push(a,b,a+1,a+1,b,b+1);}
  B.VertexData.ComputeNormals(p,i,n);append(key,{positions:p,normals:n,uvs:u,indices:i},0,0,0);
 }
 return {materials,box,cylinder,sphere,rod,arch,ring,paint,plane,floor,surface,finish};
}
export function buildFantasylandForecourt(scene,shadows,reduced=()=>false,{compact=!!globalThis.window?.matchMedia?.("(pointer: coarse)")?.matches,lowMemory=false}={}){
 const B=BABYLON,root=new B.TransformNode('paris-fantasyland-forecourt',scene);
 const d=builder(scene,root,'fantasyland-',{stone:'#9a9a91',darkstone:'#73786e',castleAshlar:'#b5b3a7',castleCoping:'#d7c9b2',cream:'#e5d4ae',plaster:'#e0cba7',gold:['#cbb06b',.30],iron:'#414b46',wood:'#63452e',walnut:'#3c2b25',lightwood:'#8f6c48',roof:'#3a685d',roof2:'#52736d',roof3:'#967143',redroof:'#88534d',deepblue:'#365a72',dark:'#252e34',window:['#547989',.18,.11],glow:['#e5b76a',.15,.33],leaf:'#467149',leaf2:'#648554',grass:'#6d9055',soil:'#725843',pink:'#ca9295',rose:'#b34b56',yellow:'#e2bb5f',ivory:'#fff1c8',purple:'#81708a'},compact||lowMemory,lowMemory);
 const {box,cylinder,sphere,rod,arch,ring,paint,plane,floor,surface}=d,PI=Math.PI;
 let seed=419;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const tex=(name,draw)=>paint(name,512,512,draw).diffuseTexture;
 const stone=tex('limestone', (c,w,h)=>{c.fillStyle='#777c77';c.fillRect(0,0,w,h);for(let j=0;j<10;j++)for(let i=-1;i<6;i++){const x=i*85+(j%2)*42,y=j*51,l=Math.floor(177+rnd()*45);c.fillStyle='rgb('+l+','+(l-1)+','+(l-5)+')';c.fillRect(x+2,y+2,81,47);c.fillStyle='#f3e7d122';c.fillRect(x+3,y+3,79,2);c.fillStyle='#544f4329';c.fillRect(x+3,y+46,79,2);for(let k=0;k<10;k++){c.fillStyle='#716e5c15';c.fillRect(x+4+rnd()*76,y+5+rnd()*41,2+rnd()*3,1+rnd()*2);}}});
 stone.wrapU=stone.wrapV=B.Texture.WRAP_ADDRESSMODE;
 for(const k of ['stone','darkstone']){d.materials[k].diffuseTexture=stone;d.materials[k].emissiveColor=B.Color3.FromHexString('#242723');}
 // Tiled at the same physical 2.3m × 2.1m course scale as the castle
 // builder. Independent seeded pattern preserves existing scenery.
 const wallStone=tex('castle-curtain-ashlar',(c,w,h)=>{let wallSeed=424097;const R=()=>((wallSeed=Math.imul(wallSeed,1664525)+1013904223)>>>0)/4294967296;
  c.fillStyle='#b8b5aa';c.fillRect(0,0,w,h);const dy=h/12,dx=w/7;
  for(let j=0;j<12;j++)for(let i=-1;i<7;i++){const x=i*dx+(j%2)*dx*.5,y=j*dy,l=Math.floor(198+R()*49);c.fillStyle='rgb('+l+','+(l-1)+','+(l-4)+')';c.fillRect(x+1,y+1,dx-2,dy-2);c.fillStyle='rgba(255,254,244,.28)';c.fillRect(x+2,y+2,dx-4,1.1);c.fillStyle='rgba(80,75,70,.17)';c.fillRect(x+2,y+dy-3,dx-4,1.2);for(let q=0;q<3;q++){c.fillStyle='rgba(93,88,81,.09)';c.fillRect(x+2+R()*(dx-4),y+2+R()*(dy-4),1+R()*3,1+R());}}
 });wallStone.wrapU=wallStone.wrapV=B.Texture.WRAP_ADDRESSMODE;d.materials.castleAshlar.diffuseTexture=wallStone;

 const roof=tex('glazed-tiles',(c,w,h)=>{c.fillStyle='#667c76';c.fillRect(0,0,w,h);for(let j=0;j<15;j++)for(let i=-1;i<10;i++){const x=i*51+(j%2)*25,y=j*34,col=['#b6bfb7','#a8b8b0','#90afa0','#c6c2aa'][(i+j*5+100)%4];c.fillStyle=col;c.beginPath();c.moveTo(x+1,y+1);c.lineTo(x+50,y+1);c.lineTo(x+50,y+23);c.quadraticCurveTo(x+25,y+35,x+1,y+23);c.closePath();c.fill();c.strokeStyle='#3d55565e';c.stroke();}});
 for(const k of ['roof','roof2','roof3','redroof','deepblue'])d.materials[k].diffuseTexture=roof;
 const timber=tex('timber-grain',(c,w,h)=>{c.fillStyle='#c9b292';c.fillRect(0,0,w,h);for(let i=0;i<120;i++){c.strokeStyle=i%2?'#66483233':'#ede0bd44';const y=(i*49)%h;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.35,y+4,w*.7,y-7,w,y+3);c.stroke();}});
 for(const k of ['wood','walnut','lightwood'])d.materials[k].diffuseTexture=timber;
 const pavers=paint('courtyard-paving',512,512,(c,w,h)=>{c.fillStyle='#8b8070';c.fillRect(0,0,w,h);for(let j=0;j<12;j++)for(let i=-1;i<9;i++){const x=i*57+(j%2)*28.5,y=j*42.7,t=Math.floor(187+rnd()*36);c.fillStyle='rgb('+t+','+(t-13)+','+(t-25)+')';c.fillRect(x+1,y+1,55,40.7);c.fillStyle='#faf0d12e';c.fillRect(x+2,y+2,53,1);for(let q=0;q<5;q++){c.fillStyle='#7c6c5410';c.fillRect(x+3+rnd()*50,y+3+rnd()*36,3,2);}}});
 pavers.diffuseTexture.wrapU=pavers.diffuseTexture.wrapV=B.Texture.WRAP_ADDRESSMODE;
 const F=fantasylandBounds,fw=F.maxX-F.minX,fd=F.maxZ-F.minZ;
 const paving=floor('fantasyland-court',(F.minX+F.maxX)/2,(F.minZ+F.maxZ)/2,fw+.4,fd+.18,pavers,.126);pavers.diffuseTexture.uScale=fw/5.2;pavers.diffuseTexture.vScale=fd/4.9;
 const mosaic=paint('castle-courtyard-floral',768,768,(c,w,h)=>{c.clearRect(0,0,w,h);c.translate(w/2,h/2);for(const [r,fill] of [[378,'#9a6959'],[364,'#e0d0a9'],[345,'#79918c'],[330,'#c8b997'],[290,'#ece0be'],[279,'#b99c83']]){c.fillStyle=fill;c.beginPath();c.arc(0,0,r,0,PI*2);c.fill();}
  for(let i=0;i<12;i++){c.save();c.rotate(i*PI/6);c.fillStyle=i%2?'#8b7562':'#557f7c';c.beginPath();c.moveTo(0,-267);c.quadraticCurveTo(43,-173,0,-65);c.quadraticCurveTo(-43,-173,0,-267);c.fill();c.fillStyle='#a85b68';c.beginPath();c.arc(0,-267,9,0,PI*2);c.fill();c.restore();}
  c.fillStyle='#af8b4f';c.beginPath();c.arc(0,0,48,0,PI*2);c.fill();c.fillStyle='#f0e0bd';c.beginPath();for(let i=0;i<12;i++){const a=i*PI/6,r=i%2?17:40;c.lineTo(Math.cos(a)*r,Math.sin(a)*r);}c.fill();
 });mosaic.diffuseTexture.hasAlpha=true;mosaic.useAlphaFromDiffuseTexture=true;floor('court-original-mosaic',0,-100.5,8.0,8.0,mosaic,.145);
 // Ground-level original inlay: a gently flared east promenade, without
 // curbs or extra obstacles. Its twin border lines signal the onward route.
 const guidePaving=paint('small-world-promenade-inlay',1024,256,(c,w,h)=>{
  c.clearRect(0,0,w,h);c.fillStyle='#c6b69b55';c.fillRect(0,0,w,h);
  for(const yy of [17,28,h-28,h-17]){c.strokeStyle=yy===28||yy===h-28?'#987d6777':'#ead7b699';c.lineWidth=3;c.beginPath();c.moveTo(0,yy);c.lineTo(w,yy);c.stroke();}
  for(let i=0;i<12;i++){const x=i*w/12+w/24;c.fillStyle='#977e6355';c.beginPath();c.moveTo(x,23);c.lineTo(x+9,31);c.lineTo(x,39);c.lineTo(x-9,31);c.closePath();c.fill();c.beginPath();c.moveTo(x,h-23);c.lineTo(x+9,h-31);c.lineTo(x,h-39);c.lineTo(x-9,h-31);c.closePath();c.fill();}
 });guidePaving.diffuseTexture.hasAlpha=true;guidePaving.useAlphaFromDiffuseTexture=true;
 floor('small-world-promenade-inlay',-19.25,smallWorldConnection.z,23.5,9.0,guidePaving,.136);
 // Emphasise the blueprint carousel circulation loop using a flat, worn
 // radial paving border. Its inner clearing and all paths stay walkable.
 const loop=paint('lancelot-circulation-loop',768,768,(c,w,h)=>{
  c.clearRect(0,0,w,h);c.translate(w/2,h/2);
  c.strokeStyle='#c0b09766';c.lineWidth=108;c.beginPath();c.arc(0,0,306,0,PI*2);c.stroke();
  for(const [r,col,width] of [[251,'#b49d80a0',5],[361,'#b49d80a0',5],[369,'#f1dfbd88',3]]){
   c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.arc(0,0,r,0,PI*2);c.stroke();
  }
  c.strokeStyle='#907b5e66';c.lineWidth=3;
  for(let i=0;i<40;i++){const a=i*PI/20;c.beginPath();c.moveTo(275*Math.cos(a),275*Math.sin(a));c.lineTo(341*Math.cos(a),341*Math.sin(a));c.stroke();}
 });loop.diffuseTexture.hasAlpha=true;loop.useAlphaFromDiffuseTexture=true;floor('lancelot-circulation-loop',fantasylandCarousel.x,fantasylandCarousel.z,17.9,17.9,loop,.137);

 // The real visual rhythm is a compact Germanic stone castle, glazed turquoise
 // turrets, dark wood half timber and a sinister upper queen's window.
 const S=snowWhiteBuilding,P=(u,y,v)=>[S.frontX+v,y,S.z+u],YAW=PI/2;
 const b=(k,u,y,v,w,h,dep)=>box(k,...P(u,y,v),w,h,dep,YAW);
 const r=(k,a,q,rad=.04,n=6)=>rod(k,P(...a),P(...q),rad,n);
 const cyl=(k,u,y,v,rr,h,n=18,top=1)=>{const p=P(u,y,v);cylinder(k,...p,rr,h,n,top);};
 function arc(u,sy,v,rr,rise,k='cream',n=18){
  for(let j=0;j<n;j++){const a=j*PI/n,q=(j+1)*PI/n;r(k,[u+rr*Math.cos(a),sy+rise*Math.sin(a),v],[u+rr*Math.cos(q),sy+rise*Math.sin(q),v],.075,7);}
 }
 function conical(u,v,base,rad,rise,k='roof'){
  // Flared, faceted slate taper with glazed tile UVs rather than a single cone.
  const pp=[[1,0],[.91,.10],[.68,.31],[.44,.54],[.22,.77],[.02,1]];
  for(let i=0;i<pp.length-1;i++){const [R,y]=pp[i],[T,Y]=pp[i+1];const lo=base+y*rise,hi=base+Y*rise;const pt=P(u,(lo+hi)/2,v);cylinder(k,...pt,rad*R,hi-lo,compact?14:22,T/R);}
  const p=P(u,base+rise+.21,v);sphere('gold',...p,.12,1.6);r('iron',[u,base+rise+.18,v],[u,base+rise+.75,v],.043);r('iron',[u-.29,base+rise+.48,v],[u+.29,base+rise+.48,v],.032);
 }
 function turret(u,v,rad,height,roofH){
  cyl('stone',u,height/2,v,rad,height,compact?14:22,.97);cyl('cream',u,.15,v,rad+.10,.31,18);cyl('cream',u,height-.22,v,rad+.12,.24,18);
  for(let j=0;j<12;j++){const a=j*PI/6;const at=P(u+rad*.96*Math.cos(a),height-.46,v+rad*.96*Math.sin(a));box('darkstone',...at,.24,.29,.24);}
  conical(u,v,height+.02,rad+.12,roofH,u<0?'roof2':'roof');
 }
 // Rear bulk broken into two roofed castle blocks; no bare placeholder cubes.
 b('stone',0,4.42,10.9,17.7,8.7,16.6);b('cream',0,8.80,10.9,17.9,.19,16.7);
 b('plaster',0,8.18,3.7,13.2,4.45,4.1);b('wood',0,6.06,1.65,13.3,.23,.26);
 // Main level dark stone, prominent central recessed rounded Gothic arch.
 const gateU=.7,gateW=2.45;
 b('stone',-5.275,2.83,1.08,7.05,5.65,2.12);b('stone',5.975,2.83,1.08,5.65,5.65,2.12);
 b('stone',gateU,5.42,1.09,gateW*2+.6,.48,2.12);
 for(let i=0;i<20;i++){const u=-2.45+(i+.5)*4.9/20,top=2.95+1.85*Math.sqrt(Math.max(0,1-(u/2.50)**2));b('stone',gateU+u,(top+5.2)/2,1.08,4.9/20+.016,5.2-top,2.12);}
 b('dark',gateU,2.42,2.18,gateW*2,4.84,.13);
 for(const side of [-1,1]){
  b('cream',gateU+side*2.52,1.50,.20,.43,2.95,.35);
  b('cream',gateU+side*2.54,.18,.27,.60,.35,.44);
  b('cream',gateU+side*2.55,2.97,.23,.62,.20,.45);
 }
 arc(gateU,2.95,-.035,2.52,1.85,'cream',28);arc(gateU,2.95,-.05,2.69,1.98,'darkstone',28);
 // An arched marquee as an original painted wooden relief, with apple and filigree.
 const plaque=paint('snow-white-marquee',768,256,(c,w,h)=>{c.fillStyle='#3f322a';c.fillRect(0,0,w,h);c.strokeStyle='#d9b771';c.lineWidth=9;c.strokeRect(10,10,w-20,h-20);c.lineWidth=2;c.strokeRect(24,24,w-48,h-48);c.fillStyle='#f4dca1';c.textAlign='center';c.font='bold 66px Georgia';c.fillText('BLANCHE-NEIGE',w/2,102,w-110);c.font='bold 40px Georgia';c.fillText('ET LES SEPT NAINS',w/2,162,w-95);c.font='italic 24px Georgia';c.fillStyle='#debe8b';c.fillText('Snow White and the Seven Dwarfs',w/2,213,w-90);
  for(const x of [68,w-68]){c.fillStyle='#b74449';c.beginPath();c.ellipse(x,130,25,29,0,0,PI*2);c.fill();c.strokeStyle='#8e7547';c.lineWidth=5;c.beginPath();c.moveTo(x,107);c.lineTo(x+5,92);c.stroke();}
 });plane('snow-white-entrance-marquee',...P(gateU,5.25,-.09),5.78,1.48,YAW,plaque);
 // Queen in a high Gothic window above the carved balcony, hand-drawn generic
 // Grimm-story silhouette (not copied Disney artwork).
 const queen=paint('queen-window-original',256,384,(c,w,h)=>{c.fillStyle='#202932';c.fillRect(0,0,w,h);c.fillStyle='#482d50';c.fillRect(5,4,60,h-8);c.fillRect(w-65,4,60,h-8);c.fillStyle='#bbaa7e';c.beginPath();c.ellipse(128,114,32,45,0,0,PI*2);c.fill();c.fillStyle='#3e3046';c.beginPath();c.moveTo(95,134);c.quadraticCurveTo(70,207,62,354);c.lineTo(194,354);c.quadraticCurveTo(185,184,161,134);c.closePath();c.fill();c.fillStyle='#f1db8e';c.beginPath();c.moveTo(92,80);c.lineTo(92,49);c.lineTo(111,68);c.lineTo(128,40);c.lineTo(145,68);c.lineTo(165,49);c.lineTo(164,80);c.closePath();c.fill();c.fillStyle='#4f4033';for(const x of [116,140]){c.beginPath();c.arc(x,109,4,0,PI*2);c.fill();}c.strokeStyle='#c2aa79';c.lineWidth=5;c.strokeRect(6,6,w-12,h-12);});
 b('walnut',gateU,8.18,1.30,1.6,2.85,.22);arc(gateU,8.49,1.09,.75,.91,'cream',14);
 plane('queen-window',...P(gateU,8.20,1.15),1.34,2.52,YAW,queen);
 b('wood',gateU,6.60,1.03,5.35,.20,1.58);b('lightwood',gateU,7.41,.36,5.37,.10,.14);b('lightwood',gateU,6.81,.36,5.37,.10,.14);
 for(let u=-1.81;u<=3.25;u+=.31){b('wood',u,7.1,.36,.09,.58,.12);r('wood',[u,6.45,.57],[u,6.20,1.30],.06);}
 // Timber facade decorative pattern, paired narrow warm leaded windows.
 for(const u of [-6.35,-4.9,-2.8,-1.2,2.8,4.3,6.35])b('wood',u,8.14,1.56,.15,4.3,.18);
 for(const y of [6.18,7.27,9.2,10.27])b('wood',0,y,1.54,13.2,.15,.18);
 for(const u of [-5.50,-3.75,3.57,5.35]){
  r('wood',[u-.70,7.31,1.44],[u+.7,9.16,1.44],.075);r('wood',[u+.70,7.31,1.44],[u-.7,9.16,1.44],.075);
  b('walnut',u,8.25,1.36,.77,1.36,.12);b('window',u,8.25,1.28,.62,1.18,.055);b('lightwood',u,8.25,1.20,.055,1.18,.06);b('lightwood',u,8.25,1.20,.62,.055,.06);
 }
 // Shaped timber roof facing the walkway; major side turrets project forward.
 function gableRoof(u,v,w,dep,base,rise,k='roof'){
  // two pitched slabs with tile ridges and a triangular gable assembled as rows.
  const y=base+rise*.50,len=Math.hypot(dep/2,rise);
  // Roof runs along u; slab rotation about world Z in this orientation.
  for(const side of [-1,1]){
   const pos=P(u,y,v+side*dep/4);const mesh=B.MeshBuilder.CreateBox('fantasyland-roof-slope',{width:len,height:.20,depth:w},scene);mesh.position.set(...pos);mesh.rotation.z=-side*Math.atan2(rise,dep/2);mesh.parent=root;mesh.material=d.materials[k];mesh.isPickable=false;shadows?.addShadowCaster(mesh);
  }
  for(let j=0;j<13;j++){const f=j/13,ww=w*(1-f);b('plaster',u,base+(j+.5)*rise/13,v-dep/2+.25,ww,rise/13+.018,.30);}
  b('wood',u,base+.02,v-dep/2+.05,w,.16,.20);r('wood',[u-w/2,base,v-dep/2],[u,base+rise,v-dep/2],.08);r('wood',[u+w/2,base,v-dep/2],[u,base+rise,v-dep/2],.08);
 }
 // Roof geometry first main keep and side steep turrets.
 gableRoof(0,5.5,13.65,7.6,10.35,3.95,'roof');
 // The distinctive visible gable is ornamented in original half-timber.
 for(const u of [-4.6,-2.3,0,2.3,4.6]){const top=10.35+3.95*(1-Math.abs(u)/6.8);b('wood',u,(10.43+top)/2,1.58,.14,top-10.43,.21);}
 for(const side of [-1,1])r('wood',[side*6.55,10.46,1.45],[0,14.24,1.45],.095);
 b('wood',0,10.45,1.44,13.25,.17,.21);b('walnut',0,12.21,1.43,.90,1.16,.13);b('window',0,12.21,1.31,.67,.91,.08);

 gableRoof(0,13.10,17.8,11.4,8.95,4.6,'roof2');
 turret(-6.7,2.35,1.55,8.75,4.75);turret(6.70,2.35,1.48,9.60,4.35);
 turret(-7.2,9.6,1.6,11.3,4.25);turret(7.2,11.3,1.6,10.6,3.95);
 // Dark gothic wing arches and decorative blue lanterns, ironwork and buttresses.
 for(const u of [-8.45,-3.05,4.05,8.45]){b('darkstone',u,2.73,-.01,.38,5.3,.42);b('cream',u,.25,-.02,.62,.35,.48);b('cream',u,5.35,-.04,.66,.19,.53);}
 for(const u of [-6.55,-4.5,4.83,6.4]){
  b('dark',u,2.52,.01,.93,1.8,.07);arc(u,3.1,-.03,.52,.69,'cream',14);b('cream',u,1.61,-.04,1.05,.12,.20);
 }
 for(const u of [-2.3,3.66]){r('iron',[u,2.55,.07],[u,2.92,-.03],.045);b('iron',u,2.94,.08,.36,.12,.28);b('window',u,3.18,.09,.26,.40,.20);b('deepblue',u,3.18,.09,.22,.32,.19);b('iron',u,3.42,.09,.39,.13,.28);}
 // Decorative closed queue entrance visually reads as dark doorway; small entry
 // signs face the actual walkable approach, no physical rails cross the route.
 const entree=paint('ride-entry-placard',384,128,(c,w,h)=>{c.fillStyle='#334941';c.fillRect(0,0,w,h);c.strokeStyle='#d3b674';c.lineWidth=6;c.strokeRect(7,7,w-14,h-14);c.fillStyle='#fff0c0';c.textAlign='center';c.font='bold 37px Georgia';c.fillText('ENTRÉE',w/2,50);c.font='22px Georgia';c.fillText('Ride Entrance',w/2,93);});plane('snow-white-entry-sign',...P(.7,1.29,-.11),1.38,.51,YAW,entree);
 // Short medieval iron queue sides, not a gameplay queue requirement.
 // Both lane ends are open; body collision matches the actual rails.
 for(const q of snowWhiteQueueRails){
  for(const y of [.36,.79])rod('iron',[q.x-q.halfW,y,q.z],[q.x+q.halfW,y,q.z],.040,6);
  for(let x=q.x-q.halfW;x<=q.x+q.halfW+.01;x+=q.halfW){
   cylinder('cream',x,.085,q.z,.10,.17,8);cylinder('iron',x,.49,q.z,.047,.89,8);sphere('gold',x,.97,q.z,.069);
  }
 }
 // Adjacent Castle Courtyard cottage façades, a contrasting Gothic inn and
 // distant scenic future frontages make the little square feel like a place.
 function villageHouse(bounds,style,roofKey='redroof'){
  const {x,z,halfW:w,halfD:dep}=bounds,base=style==='inn'?5.3:4.1,rise=style==='inn'?3.1:2.6,face=z+dep-.17;
  box('stone',x,base*.24,z,2*w,base*.48,2*dep);
  box('plaster',x,base*.75,z,2*w,base*.52,2*dep);
  for(const y of [base*.49,base*.94])box('wood',x,y,face+.02,2*w,.16,.17);
  for(let xx=x-w+.18;xx<x+w;xx+=1.45){
   box('wood',xx,base*.74,face+.025,.14,base*.51,.14);
   rod('wood',[xx,base*.5,face+.11],[Math.min(x+w-.1,xx+1.36),base*.96,face+.11],.058);
  }
  const n=Math.max(2,Math.floor(w/1.25));for(let i=0;i<n;i++){const xx=x-w+1.2+(2*w-2.4)*i/(n-1);box('walnut',xx,base*.71,face+.13,.86,1.23,.095);box('window',xx,base*.71,face+.19,.69,1.03,.05);box('wood',xx,base*.71,face+.24,.05,1.06,.05);box('wood',xx,base*.71,face+.24,.72,.05,.05);box('lightwood',xx-.52,base*.71,face+.15,.28,1.30,.09);box('lightwood',xx+.52,base*.71,face+.15,.28,1.30,.09);}
  box('walnut',x,1.20,face+.15,1.62,2.35,.11);box('lightwood',x,1.17,face+.22,1.46,2.24,.07);
  const vv=Math.hypot(dep,rise);
  for(const s of [-1,1]){const o=B.MeshBuilder.CreateBox('storybook-roof',{width:2*w,height:.20,depth:vv},scene);o.position.set(x,base+rise*.5,z+s*dep*.5);o.rotation.x=s*Math.atan2(rise,dep);o.parent=root;o.material=d.materials[roofKey];o.isPickable=false;}
  for(let i=0;i<12;i++){const f=(i+.5)/12;box('plaster',x,base+rise*f,face-.10,2*w*(1-f),rise/12+.02,.19);}
  rod('wood',[x-w,base,face+.03],[x,base+rise,face+.03],.095);rod('wood',[x+w,base,face+.03],[x,base+rise,face+.03],.095);
  for(const side of [-1,1]){box('stone',x+side*w*.63,base+rise*.75,z,.68,2.12,.62);box('darkstone',x+side*w*.63,base+rise*.75+1.07,z,.91,.20,.85);}
  // Small projecting gabled bays with carved verge boards, a balcony and
  // flower-box details break the otherwise long scenic backdrop.
  for(const center of [x-w*.52,x+w*.52]){
   const bayW=Math.min(w*.70,3.1),by=base+.24,front=face+.25;
   box('plaster',center,base*.78,front,bayW,base*.50,.34);
   for(let j=0;j<10;j++){const f=(j+.5)/10;box('plaster',center,by+rise*.78*f,front,bayW*(1-f),rise*.078+.02,.30);}
   for(const side of [-1,1]){rod('wood',[center+side*bayW/2,by,front+.20],[center,by+rise*.78,front+.20],.085);
    const len=Math.hypot(bayW*.5,rise*.78),m=B.MeshBuilder.CreateBox('storybook-cross-gable',{width:len,height:.16,depth:dep*.63},scene);m.position.set(center+side*bayW*.25,by+rise*.39,front-dep*.20);m.rotation.z=-side*Math.atan2(rise*.78,bayW*.5);m.material=d.materials[roofKey];m.parent=root;m.isPickable=false;}
   box('walnut',center,base*.77,front+.22,.99,1.33,.10);box('window',center,base*.77,front+.28,.78,1.11,.08);box('wood',center,base*.77,front+.34,.05,1.13,.06);box('wood',center,base*.77,front+.34,.80,.05,.06);
   box('lightwood',center,base*.57,front+.33,1.19,.21,.32);for(let i=0;i<5;i++){sphere('leaf',center-.45+i*.22,base*.62,front+.39,.125,.7);sphere(i%2?'rose':'ivory',center-.45+i*.22,base*.67,front+.41,.066,.65);}
  }
  // Side facing main court: timbered elevations and leaded windows rather than blanks.
  const fs=x>0?x-w+.08:x+w-.08,sg=x>0?-1:1;
  for(let zz=z-dep+.5;zz<z+dep-.4;zz+=1.5){box('wood',fs+sg*.06,base*.74,zz,.13,base*.51,.13);rod('wood',[fs+sg*.10,base*.50,zz],[fs+sg*.10,base*.96,Math.min(z+dep-.1,zz+1.38)],.06);}
  for(let zz=z-dep+1.2;zz<z+dep-.5;zz+=2.6){box('walnut',fs+sg*.09,base*.73,zz,.10,1.4,.85);box('window',fs+sg*.15,base*.73,zz,.05,1.21,.67);box('lightwood',fs+sg*.19,base*.73,zz,.07,.06,.69);}
 }
 for(const q of fantasylandBuildings.slice(1))villageHouse(q,'cottage','roof3');
 // Floral courtyard urns, shaped evergreens, iron lamps and distant fence.
 function tree(x,z,y,height){cylinder('wood',x,y+height*.30,z,.105,height*.60,8,.75);for(let i=0;i<4;i++){const r=(.70-i*.14)*Math.min(1.6,height*.55),yy=y+height*(.44+.13*i);cylinder(i%2?'leaf':'leaf2',x,yy,z,r,height*.34,compact?12:18,.12);for(let j=0;j<(Math.abs(x)<28?(lowMemory?2:compact?4:6):0);j++){const a=j*2*PI/(lowMemory?2:compact?4:6)+i*.25;sphere(j%2?'leaf':'leaf2',x+Math.cos(a)*r*.69,yy-height*.06,z+Math.sin(a)*r*.69,r*.35,.65);}}}
 for(const q of fantasylandBeds){cylinder('darkstone',q.x,.10,q.z,q.r,.20,24);cylinder('cream',q.x,.24,q.z,q.r-.02,.13,24);cylinder('soil',q.x,.30,q.z,q.r-.13,.14,24);cylinder('grass',q.x,.39,q.z,q.r-.18,.08,24);
  if(q.id==="sword"){ // Sword in the Stone: future carousel precinct focal point
   sphere('stone',q.x,.60,q.z,.81,.53);box('iron',q.x,1.04,q.z,.65,.28,.33);box('iron',q.x,1.48,q.z,.075,.58,.07);box('gold',q.x,1.69,q.z,.44,.08,.10);sphere('gold',q.x,1.92,q.z,.12);
  }else if(q!==fantasylandBeds[3]){tree(q.x,q.z,.44,2.5);}
  const flowerCount=lowMemory?12:24;for(let i=0;i<flowerCount;i++){const a=i*2*PI/flowerCount,rx=q.r-.36,x=q.x+rx*Math.cos(a),z=q.z+rx*Math.sin(a);sphere(i%3?'leaf':'leaf2',x,.46,z,.21,.67);const key=['rose','yellow','ivory','purple'][i%4];for(let j=0;j<(lowMemory?3:5);j++){const a=j*2*PI/(lowMemory?3:5); sphere(key,x+.09*Math.cos(a),.64,z+.09*Math.sin(a),.07,.38);}sphere('gold',x,.67,z,.042,.66);}
 }
 for(const q of fantasylandFixtures.filter(q=>q.r<.5&&!q.id)){cylinder('cream',q.x,.13,q.z,.24,.26,12);cylinder('iron',q.x,1.33,q.z,.075,2.45,10,.75);cylinder('gold',q.x,2.36,q.z,.12,.13,10);box('glow',q.x,2.61,q.z,.25,.39,.25);box('iron',q.x,2.85,q.z,.38,.12,.38);cylinder('iron',q.x,2.99,q.z,.23,.19,8,.12);}
 // Perimeter follows the expanded courtyard. Both walls and the Small
 // World district rails use the *same* opening coordinates.
 for(const side of [-1,1]){
  const x=side<0?F.minX-.10:F.maxX+.10;
  const walls=side<0?[[F.minZ,smallWorldConnection.minZ],[smallWorldConnection.maxZ,F.maxZ]]:[[F.minZ,F.maxZ]];
  for(const [a,b] of walls){const z=(a+b)/2,l=b-a;box('stone',x,.45,z,.55,.88,l);box('cream',x,.93,z,.70,.12,l);box('leaf',x,1.55,z,.82,1.2,l);for(let q=a+.75;q<b-.5;q+=3.4)tree(x,q,.13,3.6+rnd()*1.0);}
 }
 // Retain the existing courtyard playable envelope, but close the exposed
 // backstage view across its castle-facing edge. Stonework is entirely
 // beyond zMax=-91, joining the castle's rear shoulders, not across the
 // central portal or any of the return positions.
 const retainingZ=F.maxZ+.34;
 for(const side of [-1,1]){
  const end=side<0?-F.minX:F.maxX;
  const spans=[[13.55,17.6,3.15],[17.6,22.0,2.7],[22.0,end,2.35]];
  for(const [ua,ub,h] of spans){
   const x=side*(ua+ub)/2,w=ub-ua;
   box('castleAshlar',x,h*.5,retainingZ,w+.02,h,.58);
   box('castleAshlar',x,.21,retainingZ,w+.08,.40,.62);
   box('castleCoping',x,h-.11,retainingZ,w+.06,.20,.66);
   box('castleCoping',x,h-.62,retainingZ,w+.04,.11,.62);
   for(let u=ua+.34;u<ub-.28;u+=.87){
    const X=side*u;
    box('castleCoping',X,h-.41,retainingZ-.20,.24,.34,.19);
    box('castleAshlar',X,h+.21,retainingZ,.48,.43,.54);
    box('castleCoping',X,h+.45,retainingZ,.57,.12,.65);
   }
   // Stone piers stay behind the invisible edge; no player obstruction.
   const X=side*(ub-.14);
   box('castleAshlar',X,h*.5,retainingZ+.045,.49,h,.67);
   box('castleCoping',X,h-.05,retainingZ+.05,.65,.18,.72);
  }
 }
 // Twenty-metre opening; the flat connecting paving physically traverses
 // the seam without a lip, rail or post in the walking strip.
 floor('east-promenade-join',smallWorldConnection.x-.05,smallWorldConnection.z,1.4,smallWorldConnection.maxZ-smallWorldConnection.minZ,pavers,.126);
 // The future blueprint plots remain open, not filled by generic houses.
 // A low planted edge provides a finished backdrop until the real venues
 // are built. Landscaping is kept outside the player envelope.
 box('stone',(F.minX+F.maxX)/2,.58,F.minZ-.10,fw,1.14,.60);
 box('leaf',(F.minX+F.maxX)/2,1.53,F.minZ-.15,fw,1.20,.95);
 for(let x=F.minX+1.4;x<F.maxX-1.4;x+=4.2)tree(x,F.minZ-.16,.13,3.7+rnd()*.63);
 const closedLink=paint('future-fantasyland-link',768,216,(c,w,h)=>{c.fillStyle='#40594e';c.fillRect(0,0,w,h);c.strokeStyle='#dec185';c.lineWidth=9;c.strokeRect(10,10,w-20,h-20);c.textAlign='center';c.fillStyle='#fce8bd';c.font='bold 51px Georgia';c.fillText('FANTASYLAND',w/2,92);c.font='26px Georgia';c.fillText('More adventures to come',w/2,159);});
 box('wood',0,2.40,F.minZ+.12,3.8,1.03,.13);plane('future-fantasyland-link',0,2.40,F.minZ+.205,3.67,1.02,PI,closedLink);

 // Visible, readable directional sign on an existing courtyard fixture.
 // Facing +Z from the castle, arrow points to guests' right (world -X).
 function wayfinderMaterial(name,arrow){return paint(name,1024,304,(c,w,h)=>{
  c.fillStyle='#365b60';c.fillRect(0,0,w,h);c.strokeStyle='#e9cb85';c.lineWidth=14;c.strokeRect(11,11,w-22,h-22);c.lineWidth=3;c.strokeRect(30,30,w-60,h-60);
  c.fillStyle='#f9edc9';c.textAlign='center';c.font='bold 79px Georgia';c.fillText("it’s a small world",w*.49,130,w*.76);
  c.font='bold 37px Georgia';c.fillText('ATTRACTION · IMPORTS',w*.49,205,w*.76);
  if(arrow){const x=w*.91,y=h*.5;c.strokeStyle='#f6d68b';c.lineWidth=11;c.beginPath();c.moveTo(x-58,y);c.lineTo(x+20,y);c.lineTo(x-6,y-27);c.moveTo(x+20,y);c.lineTo(x-6,y+27);c.stroke();}
 });}
 const wayfinder=wayfinderMaterial('small-world-direction',true),seamSign=wayfinderMaterial('small-world-arrival',false);
 for(const [id,yaw,mat] of [['small-world-wayfinder',PI,wayfinder],['small-world-seam-sign',-PI/2,seamSign]]){
  const f=fantasylandFixtures.find(q=>q.id===id);if(!f)continue;
  const x=f.x,z=f.z,nx=-Math.sin(yaw),nz=-Math.cos(yaw);
  cylinder('cream',x,.16,z,.32,.29,14);cylinder('iron',x,1.48,z,.106,2.64,12,.81);sphere('gold',x,3.32,z,.15,1.15);
  box('wood',x,2.70,z,3.55,1.07,.16,yaw);for(const y of [2.19,3.21])box('gold',x,y,z,3.62,.08,.19,yaw);
  plane(id,x+nx*.094,2.70,z+nz*.094,3.48,1.00,yaw,mat);
 }
 // Two usable medieval courtyard benches, positioned off the main routes.
 for(const b of fantasylandBenches){
  const c=Math.cos(b.yaw),s=Math.sin(b.yaw),P=(u,y,v)=>[b.x+c*u+s*v,y,b.z-s*u+c*v];
  for(const dx of [-1.0,1.0])for(const dz of [-.30,.30])box('iron',...P(dx,.40,dz),.11,.75,.12,b.yaw);
  for(let i=0;i<5;i++)box('wood',...P(0,b.height-.04,-.36+i*.18),2.7,.09,.16,b.yaw);
  for(let i=0;i<4;i++)box('lightwood',...P(0,.96+i*.15,-.46),2.7,.105,.09,b.yaw);
  for(const dx of [-1.05,1.05])rod('iron',P(dx,.63,-.46),P(dx,1.48,-.46),.055);
 }
 // A sculptural scalloped wishing well replaces the small tree in the
 // rear garden's existing footprint; no extra obstacle or reward loop.
 // The ornamental Sword in the Stone remains in its own island.
 const well=fantasylandBeds[3];
 cylinder('darkstone',well.x,.55,well.z,.70,.35,24);cylinder('stone',well.x,.81,well.z,.82,.39,24);cylinder('cream',well.x,1.02,well.z,.88,.12,24);
 cylinder('deepblue',well.x,1.07,well.z,.65,.025,24);for(const s of [-1,1]){box('wood',well.x+s*.69,1.73,well.z,.15,1.64,.15);rod('lightwood',[well.x+s*.69,2.25,well.z],[well.x,2.61,well.z],.07);}
 for(const s of [-1,1]){const roof=B.MeshBuilder.CreateBox('court-well-roof',{width:1.13,height:.12,depth:1.45},scene);roof.rotation.z=-s*.55;roof.position.set(well.x+s*.45,2.51,well.z);roof.material=d.materials.redroof;roof.parent=root;roof.isPickable=false;}
 rod('wood',[well.x-.70,1.80,well.z],[well.x+.70,1.80,well.z],.06);
 rod('gold',[well.x,1.80,well.z],[well.x,1.27,well.z],.02);cylinder('wood',well.x,1.24,well.z,.15,.22,10,.9);
 buildFantasylandCarousel(scene,root,reduced,{compact:compact||lowMemory,lowMemory});
 // A few hanging planter boxes and carved timber signs within building footprints.
 const batches=d.finish();for(const m of root.getChildMeshes()){if(/-(stone|castleAshlar|roof|roof2|wood|plaster|redroof|roof3)-batch$/.test(m.name))shadows?.addShadowCaster(m);}
 root.metadata={authored:true,castleRearCurtain:true,expandedCourt:fantasylandBounds,smallWorldOpening:smallWorldConnection,parisInspired:true,snowWhiteFacade:true,walkThroughCourtyard:true,lancelotScenery:true,courtyardBenches:2,staticBatches:batches};return root;
}
