// Original pedestrian paving, directional arch, landscaped pockets, and lake
// preview for the walkable Disney Village. Geometry and collision share layout.
import {villageGate,villageStreet,villagePlanters,villageBenches,villageLamps,villageBuildings} from './layout.js?v=1';
export function buildVillageRoute(scene,shadows){
 const B=BABYLON,M=B.MeshBuilder,V=B.Vector3,Q=B.Quaternion,root=new B.TransformNode('disney-village-route',scene),groups=new Map(),materials={};
 const colors={cream:'#d9cab0',stone:'#b7a899',brick:'#a58673',iron:'#30524d',gold:'#bd9a64',wood:'#7f5b39',earth:'#655243',leaf:'#3c754f',leafLight:'#6b965b',white:'#ebd6b4',rose:'#c2798d',yellow:'#e9b95d',globe:'#fff0c4',lake:'#528f9c',grass:'#64866a',dark:'#28423d'};
 for(const [key,hex] of Object.entries(colors)){const m=materials[key]=new B.StandardMaterial('village-route-'+key,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(.075,.075,.075);if(key==='globe')m.emissiveColor.set(.65,.47,.25);if(key==='lake'){m.specularColor.set(.38,.42,.45);m.specularPower=45;}}
 function put(m,key,x,y,z){m.material=materials[key];m.parent=root;m.position.set(x,y,z);m.isPickable=false;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(m);return m;}
 function box(key,x,y,z,w,h,d,yaw=0){const m=put(M.CreateBox('village-route-box',{width:w,height:h,depth:d},scene),key,x,y,z);m.rotation.y=yaw;return m;}
 function cyl(key,x,y,z,r,h,top=1,n=12){return put(M.CreateCylinder('village-route-column',{diameterBottom:2*r,diameterTop:2*r*top,height:h,tessellation:n},scene),key,x,y,z);}
 function ball(key,x,y,z,r,sy=1,n=6){const m=put(M.CreateSphere('village-route-sphere',{diameter:2*r,segments:n},scene),key,x,y,z);m.scaling.y=sy;return m;}
 function rod(key,a,b,r){const A=new V(...a),D=new V(...b).subtract(A),C=A.add(D.scale(.5)),m=put(M.CreateCylinder('village-route-rod',{diameter:r*2,height:D.length(),tessellation:6},scene),key,C.x,C.y,C.z);m.rotationQuaternion=Q.FromUnitVectorsToRef(V.Up(),D.normalize(),new Q());return m;}
 function sign(name,text,sub,x,y,z,w,h,yaw){
  const t=new B.DynamicTexture(name,{width:1024,height:256},scene,true),c=t.getContext();c.fillStyle='#284846';c.fillRect(0,0,1024,256);c.strokeStyle='#dcc28c';c.lineWidth=8;c.strokeRect(9,9,1006,238);c.strokeRect(23,23,978,210);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff1ce';c.font='bold 83px Georgia';c.fillText(text,512,102,950);c.font='bold 32px sans-serif';c.fillText(sub,512,199,940);t.update();
  const mat=new B.StandardMaterial(name+'-material',scene);mat.diffuseTexture=t;mat.emissiveTexture=t;mat.emissiveColor.set(.13,.10,.06);mat.specularColor.set(.05,.05,.05);
  const p=M.CreatePlane(name,{width:w,height:h},scene);p.material=mat;p.parent=root;p.isPickable=false;p.position.set(x,y,z);p.rotation.y=yaw;
 }
 const paving=new B.DynamicTexture('village-paver-tex',512,scene,true),cx=paving.getContext();cx.fillStyle='#a29b8d';cx.fillRect(0,0,512,512);
 for(let j=0;j<16;j++)for(let i=-1;i<8;i++){const x=i*64+(j%2)*32,y=j*32;cx.fillStyle=['#c7bcab','#bcb1a0','#d0c3b0','#c7b7a5','#b5ab9a'][(j*9+i+25)%5];cx.fillRect(x+1,y+1,62,30);cx.fillStyle='rgba(255,245,219,.22)';cx.fillRect(x+1,y+2,62,1);}
 paving.update();
 function pave(n,x,z,w,d,y=.095){const m=new B.StandardMaterial(n+'-material',scene);m.diffuseTexture=paving;m.diffuseColor.set(.97,.96,.94);m.specularColor.set(.045,.045,.045);const p=M.CreateGround(n,{width:w,height:d},scene);p.material=m;p.parent=root;p.position.set(x,y,z);const uv=p.getVerticesData(B.VertexBuffer.UVKind);for(let i=0;i<uv.length;i+=2){uv[i]*=w/6;uv[i+1]*=d/6;}p.setVerticesData(B.VertexBuffer.UVKind,uv);p.receiveShadows=true;p.isPickable=false;}
 pave('village-approach-paving',37.0,122,22,9.7,.095);
 pave('village-street-paving',(48+124)/2,121,76,16,.098);
 // Fill under all closed buildings, and a glimpse of future Lake Disney.
 box('grass',86,-.14,121,81,.20,45);
 box('stone',128.7,.04,121,9,.16,19.4);
 const water=put(M.CreateGround('lake-disney-preview',{width:27,height:37},scene),'lake',140,-.11,121);water.receiveShadows=false;
 // Precise low inlays, not raised obstructions.
 for(const side of [-1,1]){
  box('brick',37,.101,122+side*4.7,22,.018,.35);
  box('brick',86,.107,121+side*7.72,76,.018,.47);
 }
 for(let x=48;x<=124;x+=4)box('stone',x,.111,121,.05,.017,15.2);
 // Gate shoulders align with wall opening. The marquee faces in both directions.
 const gate=villageGate;
 for(const z of [gate.z-gate.halfD,gate.z+gate.halfD]){
  box('stone',gate.x,2.33,z,1.10,4.66,1.1);box('cream',gate.x,.28,z,1.33,.56,1.33);box('cream',gate.x,4.60,z,1.46,.27,1.40);
  box('iron',gate.x,4.94,z,.48,.43,.48);ball('globe',gate.x,5.29,z,.26,1.18);
 }
 box('iron',gate.x,4.54,gate.z,.35,.62,gate.halfD*2);box('gold',gate.x,4.91,gate.z,.40,.09,gate.halfD*2);
 box('wood',gate.x,4.56,gate.z,.45,1.62,8.5);
 sign('village-entry-sign','DISNEY VILLAGE','SHOPS  •  RESTAURANTS  •  LEISURE',gate.x-.25,4.57,gate.z,8.2,1.51,Math.PI/2);
 sign('village-return-sign','ESPLANADE','DISNEYLAND PARK  •  PARK ENTRANCE',gate.x+.25,4.57,gate.z,8.2,1.51,-Math.PI/2);
 // Planters and real-scale ornamental broadleaf trees.
 for(const [i,p] of villagePlanters.entries()){
  cyl('stone',p.x,.23,p.z,p.r,.45,1,20);cyl('cream',p.x,.47,p.z,p.r+.04,.10,1,20);cyl('earth',p.x,.52,p.z,p.r-.12,.09,1,20);
  cyl('wood',p.x,1.53,p.z,.16,2.03,.71,10);
  for(let j=0;j<6;j++){const a=j*Math.PI/3;ball(j%2?'leaf':'leafLight',p.x+Math.cos(a)*.67,2.67+(j%3)*.12,p.z+Math.sin(a)*.67,.70,1.3,7);}
  ball('leaf',p.x,3.03,p.z,.82,1.2,9);
  for(let j=0;j<16;j++){const a=j*Math.PI/8,x=p.x+.88*Math.cos(a),z=p.z+.88*Math.sin(a);ball('leafLight',x,.66,z,.17,.6);ball(['rose','yellow','white'][(j+i)%3],x,.80,z,.075,.75);}
 }
 // Furnishings use the same seat transforms as the existing world.
 for(const b of villageBenches){
  const c=Math.cos(b.yaw),s=Math.sin(b.yaw),point=(u,v)=>[b.x+c*u+s*v,b.z-s*u+c*v];
  for(const u of [-1.35,1.35])for(const v of [-.39,.36]){const [x,z]=point(u,v);box('iron',x,.39,z,.15,.74,.15,b.yaw);}
  for(let j=0;j<5;j++){const [x,z]=point(0,(j-2)*.22);box('wood',x,b.height-.06,z,b.halfW*2,.12,.18,b.yaw);}
  for(let j=0;j<4;j++){const [x,z]=point(0,-.51);box('wood',x,1.02+j*.14,z,b.halfW*2,.10,.10,b.yaw);}
 }
 for(const l of villageLamps){
  cyl('stone',l.x,.15,l.z,.25,.30,1,12);cyl('iron',l.x,1.60,l.z,.075,2.8,.7,10);
  cyl('gold',l.x,3.03,l.z,.14,.2,1,10);
  for(const s of [-1,1]){rod('iron',[l.x,2.9,l.z],[l.x+s*.51,3.33,l.z],.04);ball('globe',l.x+s*.52,3.42,l.z,.17,1.13,8);cyl('iron',l.x+s*.52,3.62,l.z,.13,.12,.25,8);}
 }
 // Low rail at the current hard boundary; no accidental backdrop access.
 const lines=[[[41.4,116.85],[47.9,116.85]],[[41.4,127.15],[47.9,127.15]],[[48,113],[124,113]],[[48,129],[124,129]],[[124,113],[124,129]]];
 // Side rails only fill the narrow gap between façades, not their frontage.
 const trimmed=lines.filter((_,i)=>i!==2&&i!==3);
 for(const side of [-1,1]){
   const z=side===1?129:113,list=villageBuildings.filter(b=>b.side===side).sort((a,b)=>a.x-b.x);
   let prev=48;
   for(const b of list){const left=b.x-b.halfW;if(left-prev>.75)trimmed.push([[prev,z],[left,z]]);prev=b.x+b.halfW;}
   if(124-prev>.75)trimmed.push([[prev,z],[124,z]]);
 }
 trimmed.push([[48,113],[48,116.85]],[[48,127.15],[48,129]]);
 for(const [a,b] of trimmed){const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz);
  box('stone',(a[0]+b[0])/2,.13,(a[1]+b[1])/2,.25,.24,len,yaw);
  for(const y of [.41,1.04])rod('iron',[a[0],y,a[1]],[b[0],y,b[1]],.032);
  for(let j=0;j<=Math.ceil(len/.52);j++){const t=j/Math.ceil(len/.52);cyl('iron',a[0]+dx*t,.66,a[1]+dz*t,.025,.82,1,6);}
 }
 sign('lake-preview-sign','LAKE DISNEY','FUTURE RESORT EXPANSION',123.9,2.23,121,6.0,1.22,Math.PI/2);
 for(const [key,parts] of groups){const m=B.Mesh.MergeMeshes(parts,true,true);if(!m)continue;m.name='village-route-'+key+'-batch';m.parent=root;m.receiveShadows=true;m.isPickable=false;if(shadows&&['wood','stone','leaf','leafLight'].includes(key))shadows.addShadowCaster(m);}
 root.metadata={authored:true,continuousPath:true,closedVillage:true};return root;
}
