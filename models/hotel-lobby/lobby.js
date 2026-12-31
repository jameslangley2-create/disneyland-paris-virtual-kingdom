// Original Victorian royal library inspired by Disneyland Hotel's reimagined
// lobby. All geometry and canvas ornament authored for the game; no external
// imagery or assets. Batched by material; no hundreds of separate draw calls.
import {lobbyEntry,room,lobbyBoxes,lobbyCircles} from './layout.js?v=1';
import {isLowMemoryScene,virtualPaint} from '../graphics/low-memory-textures.js?v=1';
function builder(scene,root,prefix,colors){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,materials={},batches=new Map(),cache=new Map();
 for(const [key,value] of Object.entries(colors)){
  const [hex,gloss=.10,emissive=0]=Array.isArray(value)?value:[value];const m=materials[key]=new B.StandardMaterial(prefix+key,scene);
  m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(gloss,gloss,gloss);m.specularPower=42;
  if(emissive)m.emissiveColor=m.diffuseColor.scale(emissive);
 }
 const boxUnit=B.VertexData.CreateBox({size:1}),sphereUnit=B.VertexData.CreateSphere({diameter:1,segments:7});
 const vv=new V(),nn=new V(),out=new V(),zero=Q.Identity();
 function append(key,src,x,y,z,sx=1,sy=1,sz=1,q=zero){
  if(!batches.has(key))batches.set(key,{p:[],n:[],u:[],i:[]});
  const b=batches.get(key),base=b.p.length/3,m=B.Matrix.FromQuaternionToRef(q,new B.Matrix());
  for(let k=0;k<src.positions.length;k+=3){
   vv.set(src.positions[k]*sx,src.positions[k+1]*sy,src.positions[k+2]*sz);V.TransformCoordinatesToRef(vv,m,out);b.p.push(out.x+x,out.y+y,out.z+z);
   nn.set(src.normals[k]/sx,src.normals[k+1]/sy,src.normals[k+2]/sz);V.TransformNormalToRef(nn,m,out);out.normalize();b.n.push(out.x,out.y,out.z);
   b.u.push(src.uvs?.[k/3*2]??0,src.uvs?.[k/3*2+1]??0);
  }for(const i of src.indices)b.i.push(base+i);
 }
 function cylinderSrc(n,top){const k=n+'/'+top;if(!cache.has(k))cache.set(k,B.VertexData.CreateCylinder({diameterTop:top,diameterBottom:1,height:1,tessellation:n}));return cache.get(k);}
 function box(key,x,y,z,w,h,d,yaw=0){append(key,boxUnit,x,y,z,w,h,d,yaw?Q.RotationAxis(B.Axis.Y,yaw):zero);}
 function cylinder(key,x,y,z,r,h,n=14,top=1){append(key,cylinderSrc(n,top),x,y,z,2*r,h,2*r);}
 function sphere(key,x,y,z,r,sy=1){append(key,sphereUnit,x,y,z,2*r,2*r*sy,2*r);}
 function rod(key,a,b,r,n=6){const A=V.FromArray(a),D=V.FromArray(b).subtract(A),mid=A.add(D.scale(.5));append(key,cylinderSrc(n,1),mid.x,mid.y,mid.z,2*r,D.length(),2*r,Q.FromUnitVectorsToRef(V.Up(),D.normalizeToNew(),new Q()));}
 function arch(key,x,y,z,w,h,r=.07,yaw=0,n=24){
  // Rectangular lower legs plus a softly arched crown; y = shoulder/spring.
  const p=t=>[x+Math.cos(yaw)*w*Math.cos(t),y+h*Math.sin(t),z-Math.sin(yaw)*w*Math.cos(t)];
  for(let i=0;i<n;i++)rod(key,p(i*Math.PI/n),p((i+1)*Math.PI/n),r,7);
 }
 function ring(key,x,y,z,r,width=.055,n=32){for(let i=0;i<n;i++){const p=t=>[x+r*Math.cos(t),y,z+r*Math.sin(t)];rod(key,p(i*2*Math.PI/n),p((i+1)*2*Math.PI/n),width,6);}}
 function paint(name,w,h,draw){
  let tex;if(name==='carpet'&&isLowMemoryScene(scene))tex=virtualPaint(scene,prefix+name,w,h,draw,768);else{tex=new B.DynamicTexture(prefix+name,{width:w,height:h},scene,true);draw(tex.getContext(),w,h);tex.update();tex.anisotropicFilteringLevel=4;}
  const m=new B.StandardMaterial(prefix+name+'-mat',scene);m.diffuseTexture=tex;m.specularColor.set(.05,.05,.05);m.backFaceCulling=false;return m;
 }
 function plane(name,x,y,z,w,h,yaw,m){const p=B.MeshBuilder.CreatePlane(prefix+name,{width:w,height:h},scene);p.position.set(x,y,z);p.rotation.y=yaw;p.material=m;p.parent=root;p.isPickable=false;return p;}
 function floor(name,x,z,w,d,m,y=.02){const p=B.MeshBuilder.CreateGround(prefix+name,{width:w,height:d},scene);p.position.set(x,y,z);p.material=m;p.parent=root;p.isPickable=false;return p;}
 function finish(){
  for(const [key,b] of batches){const mesh=new B.Mesh(prefix+key+'-batch',scene),data=new B.VertexData();data.positions=b.p;data.normals=b.n;data.uvs=b.u;data.indices=b.i;data.applyToMesh(mesh);
   mesh.material=materials[key];mesh.parent=root;mesh.isPickable=false;
  }
  return batches.size;
 }
 return {materials,box,cylinder,sphere,rod,arch,ring,paint,plane,floor,finish};
}
function label(c,w,h,title,second=''){
 c.fillStyle='#233a48';c.fillRect(0,0,w,h);c.strokeStyle='#dbb76f';c.lineWidth=6;c.strokeRect(8,8,w-16,h-16);c.strokeStyle='#e7d19a';c.lineWidth=1.5;c.strokeRect(17,17,w-34,h-34);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f8e6bc';c.font='bold '+Math.floor(h*.40)+'px Georgia';c.fillText(title,w/2,h*(second?.41:.5));if(second){c.font=Math.floor(h*.22)+'px Georgia';c.fillText(second,w/2,h*.77);}
}
export function buildLobbyEntrance(scene){
 const B=BABYLON,root=new B.TransformNode('hotel-lobby-entrance',scene);root.position.set(lobbyEntry.x,0,lobbyEntry.z);
 const d=builder(scene,root,'hotel-portal-',{stone:'#cfbd9f',cream:'#f0dfbd',teal:['#255d54',.23],gold:['#cda967',.35],wood:'#6d4338',glass:['#365872',.31,.07],lamp:['#ffdba4',.1,.55]});
 const {box,cylinder,sphere,rod,arch,paint,plane}=d;
 box('stone',0,.09,.05,4.3,.18,1.26);box('wood',0,1.55,-.25,3.5,3.1,.35);box('cream',0,3.42,-.15,4.22,.45,.45);
 // Repeated recessed glass door leaves and brass muntins.
 for(const s of [-1,1]){
  box('wood',s*.78,1.55,.02,1.49,2.92,.17);box('gold',s*.78,1.72,.12,1.21,2.36,.04);
  box('glass',s*.78,1.93,.15,1.10,1.78,.05);box('wood',s*.78,.41,.15,1.1,.48,.06);
  for(const dx of [-.29,.29])box('gold',s*.78+dx,1.93,.195,.035,1.76,.025);
  for(const yy of [1.58,2.32])box('gold',s*.78,yy,.195,1.09,.034,.025);
  rod('gold',[s*.19,1.12,.25],[s*.19,1.48,.25],.044,9);
  cylinder('cream',s*1.85,1.68,.05,.19,3.08);cylinder('stone',s*1.85,.18,.05,.29,.35);
  cylinder('gold',s*1.85,3.13,.05,.28,.16);
  box('teal',s*2.02,2.56,.11,.32,.44,.22);sphere('lamp',s*2.02,2.56,.28,.14,1.4);
 }
 arch('gold',0,2.77,.22,1.53,.53,.048);box('teal',0,3.68,.11,4.5,.20,1.18);box('gold',0,3.74,.47,4.52,.055,.08);
 const sign=paint('sign',768,192,(c,w,h)=>label(c,w,h,'HOTEL LOBBY','Entrée Hôtel'));
 plane('sign',0,3.42,.63,3.4,.84,Math.PI,sign);
 root.metadata={authored:true,hotelLobbyEntrance:true,entranceX:lobbyEntry.x,entranceZ:lobbyEntry.z,batches:d.finish()};
 return root;
}
export function buildHotelLobby(scene){
 const B=BABYLON,root=new B.TransformNode('royal-hotel-lobby',scene);root.position.set(room.x,0,room.z);
 const d=builder(scene,root,'royal-lobby-',{
  ivory:'#f4e1bc',cream:'#e8d2a6',shade:'#baa487',marble:'#cbb99f',gold:['#d3ac59',.40],goldDark:'#98733e',
  wood:'#865838',woodDark:'#563d2c',ink:'#213c55',navy:'#284766',blue:'#456985',glass:['#75a1bf',.25,.12],
  crystal:['#c6e3ed',.56,.28],light:['#ffe4ba',.15,.67],rug:'#294660',red:'#9d4b47',green:'#5b7260',parchment:'#eed4a3'
 });
 const {materials,box,cylinder,sphere,rod,arch,ring,paint,plane,floor}=d;
 const {halfW:X,halfD:Z,height:H}=room;
 // Floor: honed marquetry stone with veins and inlaid borders; runner uses
 // handpainted heraldic ornament rather than photographic copies.
 const stone=paint('stone-floor',512,512,(c,w,h)=>{
  c.fillStyle='#e0c6a1';c.fillRect(0,0,w,h);
  let seed=61;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   c.fillStyle=['#e7d4b6','#d9c3a4','#e0d0bb','#ebdbc0'][Math.floor(rand()*4)];
   c.fillRect(i*64+1,j*64+1,62,62);
   c.strokeStyle='rgba(123,100,80,.18)';c.lineWidth=.7;c.beginPath();c.moveTo(i*64,j*64+rand()*56);c.bezierCurveTo(i*64+20,j*64+rand()*64,i*64+46,j*64+rand()*64,i*64+64,j*64+rand()*64);c.stroke();
  }
 });stone.diffuseTexture.uScale=3;stone.diffuseTexture.vScale=3;floor('marble',0,0,2*X,2*Z,stone,.015);
 const carpet=paint('carpet',512,1024,(c,w,h)=>{
  c.fillStyle='#294865';c.fillRect(0,0,w,h);c.strokeStyle='#c9a764';c.lineWidth=4;c.strokeRect(16,16,w-32,h-32);c.lineWidth=1;c.strokeRect(25,25,w-50,h-50);
  for(let y=70;y<h-30;y+=147)for(let x=64;x<w-24;x+=96){
   c.save();c.translate(x,y);c.fillStyle='rgba(224,190,120,.57)';c.beginPath();c.moveTo(0,-17);c.bezierCurveTo(-9,-12,-16,-1,-8,8);c.bezierCurveTo(-4,1,-2,12,0,17);c.bezierCurveTo(2,12,4,1,8,8);c.bezierCurveTo(16,-1,9,-12,0,-17);c.fill();c.beginPath();c.arc(0,1,22,0,Math.PI*2);c.strokeStyle='rgba(230,202,149,.29)';c.stroke();c.restore();
  }
 });floor('central-runner',0,.4,5.8,17.55,carpet,.03);
 for(const s of [-1,1]){box('goldDark',s*3.16,.034,.4,.045,.019,17.55);box('shade',s*11.8,.022,0,.15,.018,20.6);}
 // Walls are double-sided solid panels and ceiling. Ornate pilasters, wainscot,
 // mezzanine depth and paneled corners give the space two-storey grandeur.
 for(const s of [-1,1]){
  box('ivory',s*X,H/2,0,.48,H,2*Z+.48);
  box('ivory',0,H/2,s*Z,2*X,H,.48);
  for(const y of [.23,1.32,4.7,5.14,7.85,10.2]){
   box('cream',s*(X-.28),y,0,.19,.16,2*Z);box('cream',0,y,s*(Z-.28),2*X,.16,.19);
  }
  for(let z=-9;z<10;z+=3.6){
   box('shade',s*(X-.31),.82,z,.18,1.1,3.0);
   box('goldDark',s*(X-.42),1.32,z,.045,.035,3.08);
   box('cream',s*(X-.45),5.7,z,.39,8.8,.33);
   box('gold',s*(X-.49),9.88,z,.51,.18,.54);
  }
  for(let x=-10.8;x<11.9;x+=3.6){box('cream',x,5.7,s*(Z-.43),.33,8.8,.39);box('gold',x,9.88,s*(Z-.49),.54,.18,.51);}
 }
 box('cream',0,H+.2,0,2*X+.5,.4,2*Z+.5);
 // Recessed coffered ceiling; ornate stepped perimeter beam and curved ribs.
 for(const x of [-9.6,-4.8,0,4.8,9.6])for(const z of [-7.5,-2.5,2.5,7.5]){
  box('shade',x,H-.25,z,4.58,.15,4.75);
  box('ivory',x,H-.34,z,3.88,.12,4.03);
  box('goldDark',x,H-.41,z,3.50,.07,3.66);
  box('cream',x,H-.47,z,3.29,.06,3.43);
 }
 for(const s of [-1,1]){
  box('ivory',s*(X-1.0),5.2,0,1.85,.24,2*Z-1.5);
  box('gold',s*(X-1.94),5.35,0,.14,.11,2*Z-1.4);
  box('woodDark',s*(X-2.0),6.18,0,.14,.10,2*Z-1.3);
  for(let z=-9.6;z<=9.7;z+=.40){cylinder('cream',s*(X-2.0),5.77,z,.068,.76,7);sphere('gold',s*(X-2.0),6.12,z,.066);}
 }
 box('ivory',0,5.2,-9.6,2*X-2,.24,2.25);box('woodDark',0,6.18,-8.47,2*X-2,.10,.14);
 for(let x=-11.5;x<=11.6;x+=.42)cylinder('cream',x,5.77,-8.48,.068,.76,7);
 // Painted trompe-l'oeil windows along the upper gallery.
 const windowMat=paint('winter-garden-panels',256,512,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#6e98bd');grad.addColorStop(.65,'#c0d1d6');grad.addColorStop(1,'#e7cbb1');c.fillStyle=grad;c.fillRect(0,0,w,h);
  c.fillStyle='#a6aab0';for(let x=0;x<w;x+=48)c.fillRect(x+8,h*.69,18,h*.31);
  c.strokeStyle='#f4dfa9';c.lineWidth=7;c.strokeRect(8,8,w-16,h-16);for(const x of [w/3,w*2/3]){c.beginPath();c.moveTo(x,5);c.lineTo(x,h-5);c.stroke();}for(const y of [h/3,h*2/3]){c.beginPath();c.moveTo(5,y);c.lineTo(w-5,y);c.stroke();}
 });
 for(const s of [-1,1])for(const z of [-7.5,-2.5,2.5,7.5]){
  plane('gallery-window',s*(X-.32),7.82,z,2.75,3.65,s>0?Math.PI/2:-Math.PI/2,windowMat);
  arch('gold',s*(X-.52),9.08,z,1.37,.8,.048,s>0?Math.PI/2:-Math.PI/2);
 }
 // Richly panelled royal library: shelves wrap three sides, with books made
 // from small deterministic colour/height variations and decorative crown.
 let seed=221;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const bk=['navy','red','green','wood','parchment','ink'];
 function shelves(x,z,w,d,yaw=0,height=4.48){
  const cos=Math.cos(yaw),sin=Math.sin(yaw),P=(a,b)=>[x+a*cos+b*sin,z-a*sin+b*cos];
  const panel=(k,a,y,b,W,H,D)=>{const [px,pz]=P(a,b);box(k,px,y,pz,W,H,D,yaw);};
  panel('woodDark',0,height/2,-d/2+.09,w,height,.18);
  panel('wood',0,.2,0,w,.4,d);panel('wood',0,height-.12,0,w,.24,d);panel('gold',0,height-.29,d*.5,w,.055,.045);
  const bays=Math.max(1,Math.floor(w/2.05)),bw=w/bays;
  for(let i=0;i<=bays;i++){panel('wood',-w/2+i*bw,height/2,0,.13,height,d);panel('goldDark',-w/2+i*bw,height/2,d*.52,.033,height-.4,.02);}
  for(let i=0;i<bays;i++)for(let level=0;level<5;level++){
   const a=-w/2+i*bw+bw/2,base=.44+level*.72;panel('wood',a,base,0,bw-.12,.10,d);
   for(let j=0;j<9;j++){const bwid=.12+rand()*.055,Hb=.32+rand()*.22,xx=a-bw*.39+j*bw*.088;
    panel(bk[(rand()*bk.length)|0],xx,base+.06+Hb/2,d*.16,bwid,Hb,d*.44);
    if(j%2===0)panel('goldDark',xx,base+.10+Hb*.25,d*.39,bwid,.026,.015);
   }
  }
 }
 shelves(0,-10.15,21.2,1.1,0);
 shelves(-12.05,1.8,8.7,1.16,Math.PI/2);
 shelves(12.05,1.8,8.7,1.16,-Math.PI/2);
 // Decorative staircase wings, collision-protected until upper floors exist.
 for(const s of [-1,1]){
  const cx=s*7.65,cz=-7.7;
  for(let i=0;i<11;i++){const y=(i+1)*.42,z=cz+2.21-i*.405;box('cream',cx,y/2,z,4.08,y,.43);box('navy',cx,y+.025,z,2.62,.048,.40);box('goldDark',cx,y+.04,z+.197,2.70,.035,.04);}
  for(const edge of [-1,1]){
   const x=cx+edge*1.92;rod('woodDark',[x,1.33,cz+2.28],[x,5.55,cz-2.15],.10,8);
   for(let i=0;i<=10;i++){const z=cz+2.22-i*.42,y=.44+i*.42;cylinder('gold',x,y+.44,z,.043,.83,8);}
   cylinder('ivory',x,.56,cz+2.25,.19,1.10,10);sphere('gold',x,1.18,cz+2.25,.125);
  }
 }
 // Central royal reception desk and informational plaque.
 const desk=lobbyBoxes.find(b=>b.id==='reception');
 box('woodDark',desk.x,.65,desk.z,desk.halfW*2,1.30,desk.halfD*2);
 box('marble',desk.x,1.34,desk.z,desk.halfW*2+.15,.18,desk.halfD*2+.14);
 for(let i=-1;i<=1;i++){box('navy',desk.x+i*1.31,.65,desk.z+desk.halfD+.02,1.08,1.0,.055);box('gold',desk.x+i*1.31,.65,desk.z+desk.halfD+.066,1.01,.042,.025);}
 for(const s of [-1,1]){box('gold',desk.x+s*1.67,.68,desk.z+desk.halfD+.08,.1,1.05,.10);cylinder('gold',desk.x+s*1.50,1.49,desk.z-.32,.16,.12);sphere('light',desk.x+s*1.50,1.73,desk.z-.32,.13,1.4);}
 const receptionSign=paint('reception',512,144,(c,w,h)=>label(c,w,h,'RECEPTION','Bienvenue'));
 plane('reception-sign',desk.x,2.02,desk.z+desk.halfD+.07,2.72,.7,Math.PI,receptionSign);
 // Velvet seating groups; all furniture has matching physical footprints.
 for(const item of lobbyBoxes.filter(x=>x.id.startsWith('sofa')||x.id.startsWith('seat'))){
  const {x,z,halfW:w,halfD:q}=item;
  for(const s of [-1,1])for(const e of [-1,1])cylinder('woodDark',x+s*(w-.14),.14,z+e*(q-.12),.067,.26,8);
  box('wood',x,.32,z,w*2,.19,q*2);
  box('navy',x,.59,z,w*2-.18,.36,q*2-.12);
  box('blue',x,1.03,z+q-.13,w*2-.16,.75,.24);
  for(const s of [-1,1]){box('navy',x+s*(w-.12),.74,z,.23,.40,q*2-.05);sphere('gold',x+s*(w-.12),.94,z-q+.18,.079);}
  for(let i=0;i<Math.max(1,Math.round(w*2));i++){const xx=x-w+.32+i*(w*2-.64)/Math.max(1,Math.round(w*2)-1);box('blue',xx,.84,z-.11,Math.min(.53,w*1.1),.48,.31,-.10);}
 }
 for(const t of lobbyCircles){
  cylinder('woodDark',t.x,.16,t.z,t.r*.65,.22,14);cylinder('wood',t.x,.49,t.z,.10,.67,12);
  cylinder('marble',t.x,.86,t.z,t.r,.13,24);ring('gold',t.x,.92,t.z,t.r-.05,.025,24);
  if(t.id.startsWith('cabinet')){cylinder('gold',t.x,1.11,t.z,.17,.36,10,.45);sphere('green',t.x,1.42,t.z,.25);for(let i=0;i<7;i++){const a=i*Math.PI*2/7;sphere('red',t.x+.19*Math.cos(a),1.59,t.z+.19*Math.sin(a),.067);}}
 }
 // The lobby's focal point is a luminous crystal cascade. A suspended
 // original fairytale castle silhouette is encircled by a sweeping ribbon.
 rod('goldDark',[0,7.1,.1],[0,H,.1],.085,10);
 cylinder('gold',0,9.68,.1,1.02,.24,24,.6);ring('gold',0,8.72,.1,2.32,.07,40);ring('crystal',0,8.55,.1,2.26,.038,40);
 for(let i=0;i<18;i++){
  const a=i*Math.PI*2/18,x=2.32*Math.cos(a),z=.1+2.32*Math.sin(a);
  rod('gold',[0,9.61,.1],[x,8.72,z],.025,5);
  rod('crystal',[x,8.62,z],[x*.89,7.75,z*.89+.01],.032,6);
  sphere('light',x,8.8,z,.082,1.65);
  sphere('crystal',x*.89,7.67,z*.89+.01,.08,1.85);
 }
 // Central stylised castle constructed entirely from faceted glass shapes.
 cylinder('crystal',0,8.05,.1,.60,1.04,8);cylinder('light',0,8.73,.1,.64,.48,8,0);
 for(const s of [-1,1])for(const q of [-1,1]){const x=s*.61,z=.1+q*.48;cylinder('crystal',x,8.10,z,.18,1.42,7);cylinder('crystal',x,8.96,z,.24,.34,7,0);sphere('light',x,9.18,z,.055);}
 ring('gold',0,7.53,.1,.69,.04,20);
 const ribbon=t=>{const a=t*6.2-Math.PI*.28,r=1.25+2.25*t;return [r*Math.cos(a),8.05+1.17*t,.1+r*Math.sin(a)];};
 for(let j=0;j<44;j++){const a=ribbon(j/44),b=ribbon((j+1)/44);rod('crystal',a,b,.045,6);if(j%2===0){rod('goldDark',a,[a[0],a[1]-.24,a[2]],.017,5);sphere('crystal',a[0],a[1]-.28,a[2],.061,1.5);}}
 // Warm sconces arranged at eye-level along side walls.
 for(const s of [-1,1])for(const z of [-8,-4,0,4,8]){
  box('goldDark',s*(X-.34),3.6,z,.09,.45,.35);rod('gold',[s*(X-.34),3.52,z],[s*(X-.76),3.78,z],.055,7);
  sphere('light',s*(X-.78),3.96,z,.17,1.45);cylinder('gold',s*(X-.78),3.75,z,.18,.075,10);
 }
 // Exit door faces the lobby interior. Explicit button works everywhere
 // as an accessible exit even if a player loses their bearings.
 box('woodDark',0,2.03,Z-.42,4.4,4.06,.22);
 for(const s of [-1,1]){box('wood',s*.91,1.95,Z-.56,1.75,3.82,.12);box('glass',s*.91,2.27,Z-.64,1.45,2.45,.045);box('gold',s*.91,2.27,Z-.675,.05,2.43,.032);box('gold',s*.91,.83,Z-.675,.98,.045,.03);rod('gold',[s*.26,1.28,Z-.71],[s*.26,1.63,Z-.71],.045,7);}
 arch('gold',0,3.28,Z-.71,1.98,.67,.052);
 const exitSign=paint('exit',512,144,(c,w,h)=>label(c,w,h,'FANTASIA GARDENS','Sortie · Exit'));
 plane('exit-sign',0,4.34,Z-.68,3.55,.84,0,exitSign);
 const batches=d.finish();
 root.metadata={authored:true,walkable:true,royalLibrary:true,crystalCascade:true,area:'Disneyland Hotel lobby',batches};
 root.setEnabled(false);return root;
}
