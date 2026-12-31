// Paris Station Plaza is an outdoor pause between the covered ticketing hall
// and the elevated railroad. Central walking lanes remain completely open.
import {hotel,station,stationPlaza,stationPlazaEdge,stationPlazaPlanters} from '../fantasia-gardens/layout.js?v=arrival2';
import {makeDetailTextures} from '../main-street/surface-detail.js?v=1';
import {installBespokeAsset} from '../bespoke/assets.js?v=station3';
export function buildStationPlaza(scene,shadows){
 const B=BABYLON,M=B.MeshBuilder,root=new B.TransformNode('paris-station-plaza',scene),groups=new Map(),compact=!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches;
 const mats={};
 for(const [key,col] of Object.entries({stone:'#c8b498',coping:'#eed8b8',soil:'#665440',green:'#315c3a',leaf:'#517b45',light:'#74974f',rose:'#d87c8c',ivory:'#f4e8c9',purple:'#977aaa',gold:'#b48e54',iron:'#31584b',lamp:'#f5dba0'})){
  const m=mats[key]=new B.StandardMaterial('station-plaza-'+key,scene);m.diffuseColor=B.Color3.FromHexString(col);m.specularColor.set(.065,.065,.065);
 }
 const floorMat=new B.StandardMaterial('station-plaza-red-grey-pavers',scene);
 const tex=makeDetailTextures(scene,'road',{compact,repeatU:1,repeatV:1});
 floorMat.diffuseTexture=tex.diffuse;floorMat.diffuseColor.set(.91,.86,.82);floorMat.specularColor.set(.06,.05,.045);if(tex.bump){floorMat.bumpTexture=tex.bump;tex.bump.level=.40;}
 const p=[],uv=[],ix=[];
 for(const e of stationPlazaEdge){p.push(-e.w,.134,e.z,e.w,.134,e.z);uv.push(-e.w/5,e.z/5,e.w/5,e.z/5);}
 for(let i=0;i<stationPlazaEdge.length-1;i++){const j=i*2;ix.push(j,j+1,j+2,j+1,j+3,j+2);}
 const floor=new B.Mesh('station-plaza-paved-courtyard',scene),v=new B.VertexData();v.positions=p;v.indices=ix;v.uvs=uv;v.normals=[];B.VertexData.ComputeNormals(p,ix,v.normals);v.applyToMesh(floor);floor.material=floorMat;floor.parent=root;floor.isPickable=false;floor.receiveShadows=true;
 function add(o,k,x,y,z){o.position.set(x,y,z);o.material=mats[k];o.parent=root;o.isPickable=false;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(o);return o;}
 function ellipse(k,x,y,z,rx,rz,h,n=32){const m=M.CreateCylinder('station-plaza-oval',{diameter:1,height:h,tessellation:n},scene);m.scaling.set(rx*2,1,rz*2);return add(m,k,x,y,z);}
 function leaf(k,x,y,z,rx,ry,rz){const m=M.CreateSphere('station-plaza-flower',{diameter:1,segments:compact?3:4},scene);m.scaling.set(rx*2,ry*2,rz*2);return add(m,k,x,y,z);}
 // Brass-edged medallion in the paving is an original railroad-inspired
 // motif, a nod to the real courtyard inlay, not a copy of its new artwork.
 // Flush pale limestone inlaid bands hug both tapered outer edges. A
 // narrow pair of axial stone lines guides the eye through all three arches.

 function stripe(points,key,name){const P=[],U=[],I=[];for(const [x,z,w] of points){P.push(x-w*.5,.139,z,x+w*.5,.139,z);U.push(0,z/2,1,z/2);}for(let i=0;i<points.length-1;i++){const j=i*2;I.push(j,j+1,j+2,j+1,j+3,j+2);}const o=new B.Mesh(name,scene),v=new B.VertexData();v.positions=P;v.indices=I;v.uvs=U;v.normals=[];B.VertexData.ComputeNormals(P,I,v.normals);v.applyToMesh(o);o.material=mats[key];o.parent=root;o.receiveShadows=true;o.isPickable=false;}
 for(const side of [-1,1]){
   stripe(stationPlazaEdge.map(e=>[side*(e.w-.38),e.z,.28]),'coping','station-plaza-pale-edge');
   stripe(stationPlazaEdge.map(e=>[side*(e.w-.80),e.z,.12]),'stone','station-plaza-edge-inlay');
   stripe([[side*6.8,stationPlaza.z0,.14],[side*7.9,stationPlaza.z0+3,.14],[side*7.9,stationPlaza.z1-3,.14],[side*5.4,stationPlaza.z1,.14]],'stone','station-plaza-lane-inlay');
 }
 const canvasTex=new B.DynamicTexture('station-plaza-original-medallion',512,scene,true),c=canvasTex.getContext();c.fillStyle='#c6b69d';c.fillRect(0,0,512,512);c.translate(256,256);
 for(const [r,color,w] of [[244,'#8e775d',7],[234,'#e5cf9c',5],[215,'#a18a69',2],[182,'#a18a69',3]]){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();}
 for(let j=0;j<16;j++){c.save();c.rotate(j*Math.PI/8);c.fillStyle=j%2?'#957d62':'#e4d0a5';c.beginPath();c.moveTo(0,-174);c.lineTo(15,-119);c.lineTo(0,-90);c.lineTo(-15,-119);c.closePath();c.fill();c.restore();}
 c.strokeStyle='#7a6c55';c.lineWidth=12;c.beginPath();c.arc(0,0,76,0,Math.PI*2);c.stroke();
 for(let j=0;j<8;j++){const a=j*Math.PI/4;c.beginPath();c.moveTo(0,0);c.lineTo(70*Math.sin(a),70*Math.cos(a));c.stroke();}
 c.fillStyle='#e7d2ab';c.beginPath();c.arc(0,0,18,0,Math.PI*2);c.fill();c.fillStyle='#65543e';c.textAlign='center';c.save();c.rotate(Math.PI);c.font='bold 23px Georgia';c.fillText('MAIN STREET',0,111);c.font='bold 18px Georgia';c.fillText('RAILROAD',0,133);c.restore();canvasTex.update();canvasTex.anisotropicFilteringLevel=4;
 const mm=new B.StandardMaterial('station-plaza-medallion-finish',scene);mm.diffuseTexture=canvasTex;mm.specularColor.set(.045,.045,.04);
 const disk=M.CreateDisc('station-plaza-medallion',{radius:2.85,tessellation:72},scene);disk.parent=root;disk.position.set(0,.146,(stationPlaza.z0+stationPlaza.z1)/2);disk.rotation.x=Math.PI/2;disk.material=mm;disk.receiveShadows=true;disk.isPickable=false;
 // Side planting islands leave the three through lanes and central axis free.
 for(const b of stationPlazaPlanters){
  ellipse('stone',b.x,.22,b.z,b.rx,b.rz,.23);ellipse('coping',b.x,.37,b.z,b.rx+.015,b.rz+.015,.12);ellipse('soil',b.x,.45,b.z,b.rx-.15,b.rz-.15,.07);
  const count=compact?29:42;
  for(let i=0;i<count;i++){const a=2*Math.PI*i/count,x=b.x+Math.cos(a)*(b.rx-.28),z=b.z+Math.sin(a)*(b.rz-.28);leaf(i%3?'green':'leaf',x,.58,z,.22,.20,.23);leaf(['rose','ivory','purple'][i%3],x,.755,z,.105,.075,.105);}
  for(let i=0;i<12;i++){const a=i*2.39996,r=.25+.3*(i%3)/3,x=b.x+Math.cos(a)*r,z=b.z+Math.sin(a)*r*1.25;leaf(i%2?'leaf':'light',x,.60,z,.26,.18,.27);}
 }
 for(const [k,ms] of groups){const m=B.Mesh.MergeMeshes(ms,true,true);if(!m)continue;m.name='station-plaza-'+k+'-batch';m.parent=root;m.isPickable=false;m.receiveShadows=true;}
 const fallback=[];
 for(const b of stationPlazaPlanters){
  const base=M.CreateCylinder('station-plaza-lamp-fallback',{height:2.8,diameter:.12,tessellation:10},scene);base.position.set(b.x,1.65,b.z);base.material=mats.iron;base.parent=root;base.isPickable=false;fallback.push(base);
  const globe=M.CreateSphere('station-plaza-lamp-fallback-globe',{diameter:.43,segments:8},scene);globe.position.set(b.x,3.18,b.z);globe.material=mats.lamp;globe.parent=root;globe.isPickable=false;fallback.push(globe);
 }
 installBespokeAsset(scene,root,'lantern',stationPlazaPlanters.map(b=>({...b,y:.43,scale:[.83,.83,.83]})),fallback,shadows);
 root.metadata={stationPlaza:true,openAir:true,depth:stationPlaza.z1-stationPlaza.z0,gateSeparation:hotel.admissionZ-stationPlaza.z0,halfW:stationPlaza.halfW,planters:stationPlazaPlanters.length};
 return root;
}
// Signage and dial use original vector-style canvas artwork fitted to the
// Blender geometry. All signs sit on the actual façades, never in walkways.
export function buildStationArt(scene,root,{z=station.z}={}){
 const B=BABYLON,M=B.MeshBuilder,sz=z,art=new B.TransformNode('bespoke-station-signage',scene);art.parent=root;
 function plane(name,x,y,z,w,h,t,front){
  const m=new B.StandardMaterial(name+'-mat',scene);m.diffuseTexture=t;m.specularColor.set(.06,.06,.06);m.backFaceCulling=false;
  if(t.hasAlpha){m.opacityTexture=t;m.useAlphaFromDiffuseTexture=true;}
  const p=M.CreatePlane(name,{width:w,height:h},scene);p.position.set(x,y,z);p.rotation.y=front?Math.PI:0;p.parent=art;p.material=m;p.isPickable=false;return p;
 }
 const sign=new B.DynamicTexture('bespoke-railway-main-sign',{width:1024,height:128},scene,true),c=sign.getContext();c.fillStyle='#284d46';c.fillRect(0,0,1024,128);c.strokeStyle='#d8b870';c.lineWidth=4;c.strokeRect(6,6,1012,116);c.fillStyle='#f1d28c';c.textAlign='center';c.textBaseline='middle';c.font='bold 78px Georgia';c.fillText('DISNEYLAND PARIS',512,67,980);sign.update();sign.anisotropicFilteringLevel=4;
 plane('bespoke-station-entrance-name',0,7.33,sz+2.715,5.38,.40,sign,true);
 const clock=new B.DynamicTexture('bespoke-railway-rear-clock',{width:512,height:512},scene,true),d=clock.getContext();d.clearRect(0,0,512,512);d.translate(256,256);d.fillStyle='#e5cf9b';d.beginPath();d.arc(0,0,246,0,Math.PI*2);d.fill();d.strokeStyle='#8e7240';d.lineWidth=10;d.stroke();d.fillStyle='#483626';d.font='bold 42px Georgia';d.textAlign='center';d.textBaseline='middle';
 for(const [i,n] of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].entries()){const a=i*Math.PI/6-Math.PI/2;d.fillText(n,181*Math.cos(a),181*Math.sin(a));}
 d.strokeStyle='#4a382a';d.lineWidth=9;d.lineCap='round';d.beginPath();d.moveTo(0,0);d.lineTo(-89,-67);d.moveTo(0,0);d.lineTo(94,-142);d.stroke();d.fillStyle='#745333';d.beginPath();d.arc(0,0,14,0,Math.PI*2);d.fill();clock.hasAlpha=true;clock.update();
 plane('bespoke-station-town-square-clock',0,7.02,sz-2.67,1.04,1.04,clock,false);
 const plaque=new B.DynamicTexture('bespoke-portal-plaque',{width:1024,height:128},scene,true),q=plaque.getContext();q.fillStyle='#23453e';q.fillRect(0,0,1024,128);q.strokeStyle='#d2ad67';q.lineWidth=5;q.strokeRect(6,6,1012,116);q.textAlign='center';q.fillStyle='#f7dda6';q.font='bold 39px Georgia';q.fillText('HERE YOU LEAVE TODAY',512,48);q.font='28px Georgia';q.fillText('AND ENTER WORLDS OF HISTORY, DISCOVERY AND AGELESS FANTASY',512,92,984);plaque.update();plane('bespoke-station-welcome-plaque',0,4.55,sz+2.89,5.16,.28,plaque,true);
 return art;
}
