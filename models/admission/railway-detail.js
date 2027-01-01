// Original scenery for the future Disneyland Railroad attraction. The actual
// Paris station wraps around its elevated railway; our first playable-world
// station is compressed and solid, so this visible southern rail deck depicts
// the train alongside the station. No boarding or height-aware movement yet.
import {station,stationPiers} from '../fantasia-gardens/layout.js?v=arrival2';
export const railwayDetailLayout=Object.freeze({
  z:station.z-3.35, minX:-15.5, maxX:15.5, deckY:4.68,
  trackY:5.08, gauge:1.12, clearanceY:3.50, operational:false
});
export function buildRailwayDetail(scene,shadows,{boarding=false}={}){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,M=B.MeshBuilder,root=new B.TransformNode('main-street-railway-detail',scene),R=railwayDetailLayout,groups=new Map(),mats={};
 const tones={iron:'#244b46',darkIron:'#283439',gunmetal:'#52616a',rail:'#8b9494',wood:'#79523a',woodDark:'#513928',stone:'#c4b398',cream:'#eedac0',gold:'#c9a361',brass:'#b79550',coal:'#383a39',ruby:'#7d383e',tender:'#592f30',green:'#234c43',black:'#202a2f',glass:'#7b9a9f',lamp:'#f4d394',poster:'#e9d9b7'};
 for(const [key,hex] of Object.entries(tones)){const m=new B.StandardMaterial('railway-detail-'+key,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(.075,.075,.075);if(['rail','gunmetal','brass','gold'].includes(key)){m.specularColor.set(.29,.29,.25);m.specularPower=44;}if(key==='lamp')m.emissiveColor.set(.43,.27,.11);mats[key]=m;}
 function put(o,key,x,y,z,rot){o.position.set(x,y,z);if(rot)o.rotationQuaternion=rot;o.material=mats[key];o.parent=root;o.isPickable=false;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(o);return o;}
 function box(key,x,y,z,w,h,d){return put(M.CreateBox('rail-detail-box',{width:w,height:h,depth:d},scene),key,x,y,z);}
 function cyl(key,x,y,z,r,h,axis='y',top=1,n=12){const q=axis==='x'?Q.RotationAxis(B.Axis.Z,-Math.PI/2):axis==='z'?Q.RotationAxis(B.Axis.X,Math.PI/2):null;return put(M.CreateCylinder('rail-detail-cylinder',{diameterBottom:r*2,diameterTop:r*2*top,height:h,tessellation:n},scene),key,x,y,z,q);}
 function ball(key,x,y,z,rx,ry,rz,n=8){const o=M.CreateSphere('rail-detail-ball',{diameter:1,segments:n},scene);o.scaling.set(rx*2,ry*2,rz*2);return put(o,key,x,y,z);}
 function rod(key,a,b,r=.032,n=6){const p=V.FromArray(a),q=V.FromArray(b),v=q.subtract(p),mid=p.add(v.scale(.5));return put(M.CreateCylinder('rail-detail-rod',{diameter:r*2,height:v.length(),tessellation:n},scene),key,mid.x,mid.y,mid.z,Q.FromUnitVectorsToRef(V.Up(),v.normalize(),new Q()));}
 // Overhead ironwork extends the existing station platform toward Town
 // Square. Cantilevers are rooted into its existing four masonry pier lines;
 // the exposed end spans do not introduce new grade-level supports.
 const z=R.z,l=R.maxX-R.minX;
 box('iron',0,4.60,z,l,.46,2.50);
 box('woodDark',0,4.89,z,l,.13,2.42);
 box('cream',0,4.99,z+1.03,l,.13,.30);
 box('stone',0,4.98,z-1.06,l,.11,.20);
 for(const side of [-1,1]){
  const zz=z+side*1.21;
  box('iron',0,4.35,zz,l,.22,.17);
  box('iron',0,4.70,zz,l,.18,.15);
  for(let x=R.minX+.24;x<R.maxX-.65;x+=.90){
   rod('iron',[x,4.40,zz],[x+.9,4.66,zz],.045);
   rod('gold',[x+.08,4.43,zz],[x+.08,4.65,zz],.018,5);
  }
  for(const x of [-10.2,-3.5,3.5,10.2]){
   const start=[x,3.61,station.z-2.34],end=[x,4.25,z+side*1.09];
   rod('iron',start,end,.092,8);
   rod('brass',[x,3.73,station.z-2.34],[x,4.26,z+side*.86],.038,6);
  }
  for(const x of [-10.2,10.2])rod('iron',[x,3.66,station.z-2.34],[Math.sign(x)*14.9,4.38,zz],.110,8);
 }
 // Ballast/ties and paired rail profile, with individual plates and fasteners.
 for(let x=R.minX+.19;x<R.maxX-.1;x+=.37){
  box('wood',x,4.99,z,.23,.10,1.60);
  for(const side of [-1,1])box('gunmetal',x,5.047,z+side*R.gauge/2,.15,.025,.20);
 }
 for(const side of [-1,1]){
  const zz=z+side*R.gauge/2;
  box('darkIron',0,5.065,zz,l,.052,.13);
  box('gunmetal',0,5.108,zz,l,.09,.045);
  box('rail',0,5.17,zz,l,.048,.087);
 }
 // Painted platform edging, guard rail and station lamps. The inner balcony
 // already belongs to the original station; neither edge is walkable yet.
 for(const x of [-14.8,14.8]){
  box('stone',x,5.03,z+1.13,1.15,.10,.38);
  cyl('iron',x,5.53,z+1.16,.060,1.0);
  cyl('gold',x,6.01,z+1.16,.11,.105);
  cyl('iron',x,6.14,z+1.16,.145,.10);
  cyl('lamp',x,6.33,z+1.16,.115,.30,'y',.80,8);
  cyl('iron',x,6.53,z+1.16,.16,.15,'y',.15,8);
 }
 for(const s of [-1,1]){
  const x=s*15.23;
  box('darkIron',x,5.19,z,.24,.18,1.58);
  rod('iron',[x-s*.47,5.20,z-.50],[x,5.58,z-.50],.055);
  rod('iron',[x-s*.47,5.20,z+.50],[x,5.58,z+.50],.055);
  box('ruby',x,5.59,z,.23,.17,1.22);
  ball('lamp',x,5.60,z-.43,.057,.057,.057,5);
 }
 // Locomotive silhouette: a late-19th-century inspired 4-4-0 steam engine
 // with tender. This is an original non-operating display model, not a
 // replica asset or a fake playable train. It sits to the left of the
 // castle axis so the existing station name and central portal stay visible.
 const bx=9.65,by=5.18,cz=z;
 // wheels and rods: four leading small wheels and four large drivers.
 function wheel(x,r){
  for(const side of [-1,1]){
   const zz=cz+side*.58,yy=by+r;
   cyl('black',x,yy,zz,r,.17,'z',1,20);
   cyl('rail',x,yy,zz+side*.088,r*.94,.035,'z',1,20);
   cyl('ruby',x,yy,zz+side*.112,r*.75,.035,'z',1,16);
   cyl('brass',x,yy,zz+side*.14,.092,.055,'z',1,12);
   for(let k=0;k<8;k++){const t=k*Math.PI/4;rod('gunmetal',[x+.085*Math.cos(t),yy+.085*Math.sin(t),zz+side*.136],[x+r*.73*Math.cos(t),yy+r*.73*Math.sin(t),zz+side*.136],.025,5);}
  }
 }
 const driverXs=[bx-1.86,bx-.37],leadXs=[bx+1.15,bx+1.95];
 for(const x of driverXs)wheel(x,.64);
 for(const x of leadXs)wheel(x,.36);
 for(const side of [-1,1]){
  const zz=cz+side*.755;rod('brass',[driverXs[0],by+.73,zz],[driverXs[1],by+.73,zz],.045,8);rod('gunmetal',[driverXs[1],by+.73,zz],[bx+1.54,by+.60,zz],.036);
 }
 box('black',bx,by+.64,cz,4.80,.22,1.31);
 box('ruby',bx,by+.82,cz,4.65,.13,1.36);
 // boiler and firebox, slim golden bands, circular smokebox face.
 box('black',bx-1.60,by+1.09,cz,1.55,.60,1.12);
 cyl('green',bx+.15,by+1.34,cz,.58,3.60,'x',1,24);
 cyl('black',bx+1.84,by+1.34,cz,.585,.43,'x',1,24);
 for(const x of [bx-1.42,bx-.31,bx+.66,bx+1.55])cyl('brass',x,by+1.34,cz,.593,.075,'x',1,24);
 cyl('gunmetal',bx+2.07,by+1.34,cz,.45,.10,'x',1,24);
 cyl('black',bx+2.13,by+1.34,cz,.35,.08,'x',1,24);
 cyl('brass',bx+2.19,by+1.34,cz,.085,.045,'x',1,12);
 // Smokestack, brass domes, headlight and number plate.
 cyl('black',bx+1.49,by+2.07,cz,.18,.65,'y',1.28,16);
 cyl('black',bx+1.49,by+2.40,cz,.26,.14,'y',1.16,16);
 cyl('gunmetal',bx+1.49,by+2.49,cz,.28,.065,'y',1,16);
 for(const x of [bx-.10,bx+.62]){
  cyl('brass',x,by+1.98,cz,.20,.22,'y',.98,16);ball('brass',x,by+2.10,cz,.20,.15,.20);
 }
 cyl('brass',bx+1.89,by+1.95,cz,.23,.32,'x',1,12);
 cyl('lamp',bx+2.08,by+1.95,cz,.18,.065,'x',1,16);
 box('ruby',bx+2.34,by+.63,cz,.25,.22,1.48);
 for(let j=0;j<9;j++){const zz=cz-.64+j*.16;rod('black',[bx+2.43,by+.32,zz],[bx+2.74,by+.13,zz],.034);}
 // Locomotive cab. Original windows, gold edging and gently domed roof.
 const cabX=bx-1.89;
 box('ruby',cabX,by+1.42,cz,1.22,1.13,1.37);
 for(const side of [-1,1]){
  box('gold',cabX,by+1.84,cz+side*.695,.78,.54,.04);
  box('glass',cabX,by+1.84,cz+side*.723,.67,.43,.025);
  box('ruby',cabX,by+1.84,cz+side*.741,.055,.43,.022);
  box('gold',cabX,by+1.22,cz+side*.698,.82,.075,.035);
 }
 box('black',cabX,by+2.07,cz,1.56,.14,1.62);
 for(const side of [-1,1])rod('brass',[cabX-.59,by+.85,cz+side*.72],[cabX-.59,by+1.32,cz+side*.72],.027);
 // Compact tender directly behind the engine, filled with sculpted coal.
 const tx=bx-3.83;
 for(const dx of [-.72,.72])wheel(tx+dx,.36);
 box('black',tx,by+.48,cz,2.28,.15,1.35);
 box('tender',tx,by+1.05,cz,2.18,.94,1.35);
 box('gold',tx,by+1.54,cz,2.25,.08,1.43);
 box('coal',tx,by+1.56,cz,1.96,.075,1.12);
 for(let j=0;j<11;j++){const x=tx-.79+(j%5)*.37,zz=cz-.34+(Math.floor(j/5)%3)*.31;ball('coal',x,by+1.61+(j%3)*.035,zz,.18,.12,.16,4);}
 rod('darkIron',[cabX-.75,by+.58,cz],[tx+.99,by+.58,cz],.065,8);
 for(const side of [-1,1])box('gold',tx,by+1.05,cz+side*.688,1.55,.06,.025);
 // Original type-only signage fixed against existing masonry pier faces:
 // a safe hint for the undeveloped stairs/platform, not a false controller.
 function plaque(name,line1,line2){
  const tex=new B.DynamicTexture(name,{width:512,height:256},scene,true),c=tex.getContext();
  c.fillStyle='#244b46';c.fillRect(0,0,512,256);c.strokeStyle='#d9ba7d';c.lineWidth=6;c.strokeRect(8,8,496,240);c.lineWidth=2;c.strokeRect(17,17,478,222);
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f5e3ba';c.font='bold 45px Georgia';c.fillText('RAILROAD',256,61,450);c.font='bold 29px Georgia';c.fillText(line1,256,125,450);c.font='23px Georgia';c.fillText(line2,256,181,450);tex.update();
  const material=new B.StandardMaterial(name+'-material',scene);material.emissiveTexture=tex;material.disableLighting=true;material.backFaceCulling=false;return material;
 }
 const signMat=plaque('railway-direction-sign',boarding?'WEST PIER':'PLATFORM CLOSED',boarding?'FANTASYLAND SERVICE':'FUTURE ATTRACTION');
 const boardMat=boarding?plaque('railway-board-here-sign','BOARD HERE','FANTASYLAND SERVICE'):signMat;
 for(const [x,side] of [[-10.2,-1],[10.2,-1],[-3.5,1],[3.5,1]]){
  // Town Square end piers plus the central approach piers seen straight
  // after admission, so arriving visitors can identify the future railroad.
  const p=stationPiers.find(p=>p.x===x&&Math.sign(p.z-station.z)===side),face=p.z+side*.48;
  box('brass',x,2.32,face,.99,.54,.05);
  const sign=M.CreatePlane('railroad-future-sign',{width:.95,height:.48},scene);sign.position.set(x,2.32,face+side*.034);if(side>0)sign.rotation.y=Math.PI;sign.parent=root;sign.material=x===-10.2&&side===-1?boardMat:signMat;sign.isPickable=false;
 }
 let triangles=0,vertices=0;
 for(const [key,parts] of groups){const o=B.Mesh.MergeMeshes(parts,true,true);if(!o)continue;o.name='railway-detail-'+key+'-batch';o.parent=root;o.isPickable=false;o.receiveShadows=true;vertices+=o.getTotalVertices();triangles+=o.getTotalIndices()/3;if(shadows&&['green','ruby','black','iron'].includes(key))shadows.addShadowCaster(o);}
 root.metadata={authored:true,detailPass:1,operational:false,boardAccess:boarding,stationZ:station.z,highTrack:true,staticTrain:true,locomotive:'4-4-0-inspired',trackGauge:R.gauge,clearanceY:R.clearanceY,vertices,triangles,batches:groups.size};return root;
}
