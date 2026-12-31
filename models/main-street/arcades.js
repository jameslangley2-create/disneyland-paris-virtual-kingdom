import {isLowMemoryScene,virtualPaint} from "../graphics/low-memory-textures.js?v=1";
// Original Victorian covered passages inspired by Disneyland Paris' Liberty
// and Discovery Arcades. All geometry, signs, floor and illustrations authored
// locally. No downloaded photos, official assets or audio embedded.
import {arcadeLimits as A,arcadeMap,arcadeWalls,arcadePiers,arcadeCases,arcadeBays} from './arcade-layout.js?v=2';
import {addDiscoveryMarquee} from "./discovery-marquees.js?v=1";
const palette={
 cream:['#e3cfaa',.09],ivory:['#f3dfbc',.09],stone:['#baa98e',.11],brick:['#a7694f',.07],brickDark:['#805341',.08],
 green:['#2d695e',.30],greenDark:['#204b48',.20],gold:['#bc9954',.43],bronze:['#97663c',.35],
 chestnut:['#6e3427',.17],wood:['#915638',.17],navy:['#36576a',.12],patina:['#498a75',.18],
 charcoal:['#344040',.12],red:['#9c4b43',.15],blue:['#7199b2',.19,.17],parchment:['#edddb9',.10],
 bulb:['#ffe2ad',.12,.82],glass:['#afced2',.26,.09],cabinetGlass:['#d6ebe7',.35,.05],roof:['#d0b98a',.12,.40],skylight:['#b8d5db',.23,.55]
};
function materialSet(scene,liberty,brickTexture){
 const B=BABYLON,mat={},variant=liberty?{
   cream:['#e8d2ae',.09],brick:['#b98166',.07,.07],chestnut:['#823c39',.17,.04],wood:['#914b3e',.17,.03],green:['#367965',.30,.10],greenDark:['#285e55',.20,.08]
 }:{
   cream:['#e7d9b8',.09],brick:['#baa07f',.07,.09],chestnut:['#2c655f',.19,.07],wood:['#4c8276',.17,.04],green:['#38796c',.30,.11],greenDark:['#2c625e',.20,.08]
 };
 for(const [name,[color,gloss,emissive]] of Object.entries({...palette,...variant})){
   const m=mat[name]=new B.StandardMaterial((liberty?'liberty-':'discovery-')+name,scene);m.diffuseColor=B.Color3.FromHexString(color);m.specularColor.set(gloss,gloss,gloss);m.specularPower=36;
   if(emissive)m.emissiveColor=m.diffuseColor.scale(emissive);
   if(['roof','skylight','glass','bulb','cabinetGlass'].includes(name))m.backFaceCulling=false;
   if(name==='cabinetGlass'){m.alpha=.13;m.disableDepthWrite=true;m.specularPower=64;}
   if(name==='brick')m.diffuseTexture=brickTexture;
 }
 return mat;
}
function builder(scene,root,mat,side){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,cache=new Map(),batches=new Map();
 const boxUnit=B.VertexData.CreateBox({size:1}),ballUnit=B.VertexData.CreateSphere({diameter:1,segments:5});
 // Pinpoint roof bulbs use smooth-normal octahedra: eight faces instead of
 // a full sphere's hundreds. Their drawn size is only a few mobile pixels.
 const spark={positions:[.5,0,0,-.5,0,0,0,.5,0,0,-.5,0,0,0,.5,0,0,-.5],
   normals:[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],indices:[2,0,4,2,4,1,2,1,5,2,5,0,3,4,0,3,1,4,3,5,1,3,0,5],uvs:new Array(12).fill(0)};

 const vv=new V(),nn=new V(),out=new V(),zero=Q.Identity();
 function append(key,src,x,y,z,sx=1,sy=1,sz=1,q=zero){
  if(!batches.has(key))batches.set(key,{p:[],n:[],u:[],i:[]});
  const b=batches.get(key),base=b.p.length/3,m=B.Matrix.FromQuaternionToRef(q,new B.Matrix());
  for(let j=0;j<src.positions.length;j+=3){
   vv.set(src.positions[j]*sx,src.positions[j+1]*sy,src.positions[j+2]*sz);
   V.TransformCoordinatesToRef(vv,m,out);b.p.push(out.x+x,out.y+y,out.z+z);
   nn.set(src.normals[j]/sx,src.normals[j+1]/sy,src.normals[j+2]/sz);
   V.TransformNormalToRef(nn,m,out);out.normalize();b.n.push(out.x,out.y,out.z);
   if(key==='brick'){
    // Metre-scale ashlar/brick UVs along either wall axis.
    b.u.push((Math.abs(out.x)>Math.abs(out.z)?b.p.at(-1):b.p.at(-3))/2.1,b.p.at(-2)/1.1);
   }else b.u.push(src.uvs?.[j/3*2]??0,src.uvs?.[j/3*2+1]??0);
  }
  for(const i of src.indices)b.i.push(base+i);
 }
 function cylSrc(n,top){const id=n+'/'+top;if(!cache.has(id))cache.set(id,B.VertexData.CreateCylinder({diameterTop:top,diameterBottom:1,height:1,tessellation:n}));return cache.get(id);}
 const box=(k,x,y,z,w,h,d,yaw=0)=>append(k,boxUnit,x,y,z,w,h,d,yaw?Q.RotationAxis(B.Axis.Y,yaw):zero);
 const cylinder=(k,x,y,z,r,h,n=10,top=1)=>append(k,cylSrc(n,top),x,y,z,2*r,h,2*r);
 const sphere=(k,x,y,z,r,sy=1)=>append(k,r<=.09?spark:ballUnit,x,y,z,2*r,2*r*sy,2*r);
 function rod(k,a,b,r,n=5){const A=V.FromArray(a),D=V.FromArray(b).subtract(A),mid=A.add(D.scale(.5));if(D.length()<.0001)return;append(k,cylSrc(n,1),mid.x,mid.y,mid.z,2*r,D.length(),2*r,Q.FromUnitVectorsToRef(V.Up(),D.normalizeToNew(),new Q()));}
 function curve(k,fn,n,r){for(let i=0;i<n;i++)rod(k,fn(i/n),fn((i+1)/n),r);}
 function ring(k,x,y,z,r,width=.035,n=20,plane='xy'){
  const point=t=>{const a=t*Math.PI*2;return plane==='yz'?[x,y+r*Math.cos(a),z+r*Math.sin(a)]:plane==='xz'?[x+r*Math.cos(a),y,z+r*Math.sin(a)]:[x+r*Math.cos(a),y+r*Math.sin(a),z];};
  curve(k,point,n,width);
 }
 function quad(k,ps,uvs=[0,0,1,0,1,1,0,1]){
  const positions=ps.flat(),indices=[0,1,2,0,2,3],normals=[];
  B.VertexData.ComputeNormals(positions,indices,normals);
  append(k,{positions,indices,normals,uvs},0,0,0);
 }
 function floor(name,x,z,w,d,m,y=.065){const p=B.MeshBuilder.CreateGround(name,{width:w,height:d},scene);p.position.set(x,y,z);p.material=m;p.parent=root;p.isPickable=false;return p;}
 function texture(name,w,h,draw){
  if(isLowMemoryScene(scene)&&(name.endsWith('-exhibit-atlas')||name.endsWith('-court-mural')))return virtualPaint(scene,name,w,h,draw,768);
  const tex=new B.DynamicTexture(name,{width:w,height:h},scene,true),ctx=tex.getContext();
  draw(ctx,w,h);tex.update();tex.anisotropicFilteringLevel=4;return tex;
 }
 function finish(){
   let triangles=0,verts=0;
   for(const [key,b] of batches){const mesh=new B.Mesh(root.name+'-'+key+'-batch',scene),data=new B.VertexData();Object.assign(data,{positions:b.p,normals:b.n,uvs:b.u,indices:b.i});data.applyToMesh(mesh);
    mesh.material=mat[key];mesh.parent=root;mesh.isPickable=false;mesh.receiveShadows=false;triangles+=mesh.getTotalIndices()/3;verts+=mesh.getTotalVertices();}
   return {batches:batches.size,triangles,verts};
 }
 return {box,cylinder,sphere,rod,curve,ring,quad,floor,texture,finish};
}
function drawFloor(c,w,h){
 c.fillStyle='#b77a55';c.fillRect(0,0,w,h);
 let seed=289;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=32){
  c.fillStyle=['#ad6846','#c88a5d','#bb754c','#dc9f6e','#c58c62'][Math.floor(rand()*5)];
  c.fillRect(x+1,y+1,30,30);c.fillStyle='rgba(255,234,185,.13)';c.fillRect(x+2,y+2,28,1);
 }
 // Geometric cream, terracotta and green inlaid border repeated per bay.
 for(const s of [-1,1]){
  const x=s<0?0:w-106;
  c.fillStyle='#253b34';c.fillRect(x+5,0,98,h);
  c.fillStyle='#d8c49c';c.fillRect(x+12,0,82,h);
  c.fillStyle='#29443b';c.fillRect(x+16,0,74,h);
  for(let y=-18;y<h+40;y+=58){
   c.fillStyle='#f0d7a5';c.beginPath();c.moveTo(x+53,y);c.lineTo(x+90,y+29);c.lineTo(x+53,y+58);c.lineTo(x+16,y+29);c.closePath();c.fill();
  }
  c.fillStyle='#caa878';c.fillRect(x+99,0,4,h);
 }
 for(const y of [4,h-11]){c.fillStyle='#3d554b';c.fillRect(106,y,w-212,7);c.fillStyle='#d5bd90';c.fillRect(106,y+2,w-212,2);}
 c.save();c.translate(w/2,h/2);c.rotate(Math.PI/4);c.fillStyle='#d9bb83';c.fillRect(-22,-22,44,44);c.strokeStyle='#526552';c.lineWidth=3;c.strokeRect(-17,-17,34,34);c.restore();
 c.beginPath();c.arc(w/2,h/2,10,0,Math.PI*2);c.fillStyle='#9b6649';c.fill();
}
const titles={
 liberty:['L I B E R T Y   A R C A D E','THE ROYAL GIFT','BARTHOLDI','LIBERTY ENLIGHTENING','FRANCE & AMERICA','NEW YORK HARBOR','1886 · LIBERTY'],
 discovery:['D I S C O V E R Y   A R C A D E','THE GILDED AGE','WHEELS OF PROGRESS','ELECTRIC LIGHT','INVENTION & FLIGHT','STEAM & INDUSTRY','A NEW CENTURY']
};
function drawPlate(c,i,liberty){
 const line=(p)=>{c.beginPath();p.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.stroke();};
 const circle=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();};
 const rect=(x,y,w,h)=>c.strokeRect(x,y,w,h);
 const hatch=(x,y,w,h)=>{for(let a=0;a<w;a+=7)line([[x+a,y],[x+a-5,y+h]]);};
 c.save();c.lineCap='round';c.lineJoin='round';c.strokeStyle='#526953';c.lineWidth=2;
 if(liberty){
  if(i===1||i===3){
   // A detailed 19th-century-style Statue of Liberty study: crown, torch,
   // drapery folds, tablet and stone pedestal. Original geometry/engraving.
   line([[-61,66],[61,66],[56,58],[-56,58],[-61,66]]);rect(-37,25,74,33);rect(-24,25,48,25);hatch(-21,29,40,20);
   line([[-21,25],[-24,-7],[-16,-30],[-9,-36],[-14,-54],[-8,-63],[7,-63],[14,-54],[8,-36],[18,-26],[24,-7],[26,25],[-21,25]]);
   line([[-15,-31],[-38,-61],[-46,-93],[-40,-96],[-32,-65],[-5,-43]]);
   line([[-46,-93],[-50,-103],[-46,-111],[-42,-102],[-40,-96]]);line([[18,-24],[36,-14],[31,3],[12,-1]]);
   rect(13,-19,19,27);for(let j=-2;j<=2;j++){line([[j*4-1,-35],[j*7+4,21]]);}
   for(let j=0;j<7;j++){const a=Math.PI+j*Math.PI/6;line([[13*Math.cos(a),-59+10*Math.sin(a)],[28*Math.cos(a),-59+24*Math.sin(a)]]);}
   line([[-8,-53],[-3,-48],[2,-46],[7,-50]]);
  }else if(i===2){
   // Structural engineering drawing for the armature.
   line([[-67,65],[-53,20],[-35,-50],[0,-79],[35,-50],[53,20],[67,65],[-67,65]]);
   for(let j=0;j<6;j++){const y=65-j*24,w=67-j*8;line([[-w,y],[w,y]]);line([[-w,y],[w-8,y-24],[-w+8,y-24],[w,y]]);}
   line([[0,65],[0,-79]]);line([[-78,65],[78,65]]);
  }else if(i===4||i===5){
   // Original engraved harbour and sailing ships, with skyline behind.
   line([[-116,27],[116,27]]);for(let j=0;j<12;j++){let x=-112+j*19,h=15+(j*13%28);rect(x,27-h,13,h);}
   for(const [x,y,sz] of [[-63,38,1],[29,43,.8],[75,50,.55]]){
    c.save();c.translate(x,y);c.scale(sz,sz);line([[-29,0],[-18,11],[23,11],[34,0],[-29,0]]);line([[0,0],[0,-45],[25,-5],[0,-5]]);line([[0,-40],[-19,-7],[0,-7]]);c.restore();
   }for(let j=0;j<5;j++)line([[-109,54+j*4],[-55,54+j*4],[-24,56+j*4],[108,56+j*4]]);
  }else{
   // The completed monument on its island, engraved star pedestal.
   line([[-100,49],[-70,33],[-38,38],[-25,20],[26,20],[42,38],[78,34],[105,49],[-100,49]]);
   rect(-23,-17,46,37);rect(-14,-40,28,22);line([[-7,-40],[-11,-66],[-9,-78],[-3,-81],[-3,-91],[3,-91],[3,-81],[10,-76],[9,-65],[8,-40],[-7,-40]]);
   line([[-9,-77],[-23,-94],[-24,-108]]);
  }
 }else{
  if(i===1||i===2){circle(0,0,55);circle(0,0,47);circle(0,0,9);for(let j=0;j<12;j++){let a=j*Math.PI/6,x=55*Math.cos(a),y=55*Math.sin(a);line([[0,0],[x,y]]);rect(x-7,y-2,14,8);}line([[-34,68],[0,0],[34,68]]);line([[-50,68],[50,68]]);}
  else if(i===3||i===6){c.beginPath();c.ellipse(0,-28,40,47,0,0,Math.PI*2);c.stroke();rect(-18,18,36,17);for(let j=0;j<5;j++)line([[-18,19+j*3],[18,22+j*3]]);line([[-12,17],[-7,-38],[0,-46],[7,-38],[12,17]]);line([[-14,39],[14,39]]);for(let a=0;a<8;a++){let t=a*Math.PI/4;line([[57*Math.cos(t),-28+57*Math.sin(t)],[77*Math.cos(t),-28+77*Math.sin(t)]]);}}
  else if(i===4){c.beginPath();c.ellipse(0,-22,80,35,0,0,Math.PI*2);c.stroke();for(let j=-3;j<=3;j++){c.beginPath();c.ellipse(j*16,-22,11,32,0,0,Math.PI*2);c.stroke();}line([[-37,8],[-15,41],[25,41],[45,7]]);rect(-15,41,40,14);}
  else {rect(-65,12,121,23);circle(-40,39,18);circle(28,39,18);circle(58,39,12);for(let x of [-40,28,58]){circle(x,39,4);for(let j=0;j<6;j++){let a=j*Math.PI/3;line([[x,39],[x+13*Math.cos(a),39+13*Math.sin(a)]]);}}rect(-43,-27,76,39);rect(-62,-43,29,55);rect(34,-30,13,42);line([[31,-28],[49,-28]]);line([[-65,63],[76,63]]);}
 }
 c.restore();
}
function drawAtlas(c,w,h,liberty){
 const list=liberty?titles.liberty:titles.discovery,W=w/2,H=h/4;
 for(let i=0;i<8;i++){
  const col=i%2,row=Math.floor(i/2),x=col*W,y=row*H;
  c.save();c.translate(x,y);
  const isSign=i===0||i===7;
  c.fillStyle=isSign?'#263e40':'#e9d7ad';c.fillRect(0,0,W,H);
  c.strokeStyle=isSign?'#dfbf7b':'#806442';c.lineWidth=5;c.strokeRect(7,7,W-14,H-14);c.lineWidth=1;c.strokeRect(13,13,W-26,H-26);
  c.textAlign='center';c.textBaseline='middle';
  if(isSign){
   c.fillStyle='#f5dfa7';c.font='bold 33px Georgia';
   c.fillText(i===7?(liberty?'FLOWER STREET':'MARKET STREET'):(liberty?'LIBERTY ARCADE':'DISCOVERY ARCADE'),W/2,H*.39,W-28);
   c.font='20px Georgia';c.fillText(i===7?(liberty?'Liberty Court • Main Street':'Main Street • Discovery Gallery'):(liberty?'Galerie de la Liberté':'Galerie des Inventions'),W/2,H*.67,W-24);
   for(const q of [-1,1]){const cx=W/2+q*W*.39;c.beginPath();c.arc(cx,H*.73,12,0,Math.PI*2);c.stroke();}
  }else{
   // Two-color historical illustration with real individualized subject,
   // original typography and a faint ruled/hatched plate border.
   c.fillStyle='#d4bd8e';c.fillRect(20,59,W-40,H-111);
   c.fillStyle='#efe0ba';c.fillRect(24,63,W-48,H-119);
   c.fillStyle='#4c382a';c.font='bold 19px Georgia';c.fillText(list[Math.min(i,list.length-1)],W/2,34,W-28);
   c.save();c.translate(W/2,H*.54);c.scale(.73,.73);drawPlate(c,i,liberty);c.restore();
   c.fillStyle='#634e38';c.font='italic 14px Georgia';c.fillText(liberty?'France and America · a story of liberty':'The promise of a new century',W/2,H-31,W-26);
  }
  c.restore();
 }
}
function drawCourt(c,w,h,liberty){
 c.fillStyle=liberty?'#642e31':'#254b4b';c.fillRect(0,0,w,h);
 const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#d6bd80');g.addColorStop(.42,'#fff1be');g.addColorStop(1,'#9c774b');
 c.strokeStyle=g;c.lineWidth=14;c.strokeRect(19,19,w-38,h-38);c.lineWidth=3;c.strokeRect(32,32,w-64,h-64);
 c.fillStyle='#ead9ac';c.fillRect(44,44,w-88,h-88);
 c.save();c.translate(w/2,h*.53);c.strokeStyle='#55705c';c.lineWidth=2;
 if(liberty){
   c.scale(2.05,2.05);drawPlate(c,3,true);
   for(let i=0;i<9;i++){const a=Math.PI*2*i/9;c.strokeStyle='#b38b52';c.beginPath();c.moveTo(65*Math.cos(a),65*Math.sin(a));c.lineTo(82*Math.cos(a),82*Math.sin(a));c.stroke();}
 }else{
   c.scale(1.62,1.62);drawPlate(c,4,false);c.translate(-97,21);c.scale(.68,.68);drawPlate(c,3,false);c.translate(289,-10);drawPlate(c,1,false);
 }
 c.restore();c.fillStyle='#5a3b26';c.textAlign='center';c.font='bold 36px Georgia';
 c.fillText(liberty?'LIBERTY COURT':'THE AGE OF INVENTION',w/2,91,w-130);
 c.font='italic 22px Georgia';c.fillText(liberty?'A gift from France to America · 1886':'Invention, industry and imagination',w/2,h-66,w-128);
}
function drawCourtFloor(c,w,h,liberty){
 c.fillStyle='#b9845a';c.fillRect(0,0,w,h);
 for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=32){c.fillStyle=['#c18a61','#b67f56','#c9956b'][(x/32+y/32)%3];c.fillRect(x+1,y+1,30,30);}
 const cx=w/2,cy=h/2,r=w*.43;
 const disc=(radius,col)=>{c.beginPath();c.arc(cx,cy,radius,0,Math.PI*2);c.fillStyle=col;c.fill();};
 disc(r,'#315447');disc(r-8,'#d8bc83');disc(r-18,'#a76c4d');disc(r-25,'#ecdbac');
 for(let i=0;i<16;i++){
   const a=i*Math.PI/8;c.beginPath();c.moveTo(cx+Math.cos(a)*(r-30),cy+Math.sin(a)*(r-30));c.lineTo(cx+Math.cos(a+.15)*34,cy+Math.sin(a+.15)*34);c.lineTo(cx+Math.cos(a-.15)*34,cy+Math.sin(a-.15)*34);c.closePath();c.fillStyle=i%2?(liberty?'#923e3c':'#3e796f'):'#b69357';c.fill();
 }
 disc(r*.30,'#315447');disc(r*.25,'#e9d0a0');c.fillStyle='#315447';c.font='bold 32px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText(liberty?'1886':'1900',cx,cy);
}
function atlasUV(i){
 // Babylon's texture Y origin is bottom-left; pad each tile to avoid bleed.
 const col=i%2,row=(i/2)|0,u0=col/2+.008,u1=(col+1)/2-.008,v0=1-(row+1)/4+.008,v1=1-row/4-.008;
 return [u0,v0,u1,v0,u1,v1,u0,v1];
}
function sign(d,key,tile,x,y,z,w,h,face){
 // Local screen-right vector viewed from the named face in Babylon's LH scene.
 const u=face==='north'?[-1,0]:face==='south'?[1,0]:face==='east'?[0,1]:[0,-1];
 const p=(dx,dy)=>[x+u[0]*dx,y+dy,z+u[1]*dx];
 d.quad(key,[p(-w/2,-h/2),p(w/2,-h/2),p(w/2,h/2),p(-w/2,h/2)],atlasUV(tile));
}
function libertyModel(d,x,z,y){
 const {box,cylinder,sphere,rod}=d;
 box('stone',x,y+.09,z,.56,.18,.58);box('bronze',x,y+.20,z,.41,.07,.40);
 cylinder('patina',x,y+.51,z,.20,.59,9,.46);cylinder('patina',x,y+.82,z,.14,.22,8,.73);sphere('patina',x,y+1.02,z,.109,1.18);
 for(let i=0;i<7;i++){const a=(i/7)*Math.PI*2;rod('patina',[x+.095*Math.cos(a),y+1.08,z+.095*Math.sin(a)],[x+.19*Math.cos(a),y+1.17,z+.19*Math.sin(a)],.018,5);}
 rod('patina',[x-.10,y+.86,z],[x-.28,y+1.22,z],.058,7);rod('patina',[x-.28,y+1.22,z],[x-.32,y+1.43,z],.047,7);cylinder('bronze',x-.32,y+1.49,z,.047,.16,7);sphere('gold',x-.32,y+1.59,z,.056,1.6);
 rod('patina',[x+.10,y+.81,z],[x+.23,y+.66,z+.08],.056,7);box('patina',x+.23,y+.72,z+.11,.12,.29,.20,.22);
}
function wheelModel(d,x,z,y){
 const {box,ring,rod}=d;const cy=y+.67,r=.51;
 box('wood',x,y+.06,z,.55,.12,1.17);ring('gold',x,cy,z,r,.027,24);ring('bronze',x+.045,cy,z,r-.08,.018,24);
 for(let i=0;i<10;i++){const a=i*Math.PI/5,yy=cy+r*Math.cos(a),zz=z+r*Math.sin(a);rod('bronze',[x,cy,z],[x,yy,zz],.017,5);box('red',x,yy-.07,zz,.15,.13,.13);}
 for(const s of [-1,1])rod('charcoal',[x,y+.1,z+s*.44],[x,cy,z],.037,6);
}
function bulbModel(d,x,z,y){
 const {box,cylinder,sphere,rod}=d;box('wood',x,y+.06,z,.56,.12,.56);cylinder('bronze',x,y+.20,z,.128,.19,12);sphere('glass',x,y+.62,z,.27,1.28);sphere('bulb',x,y+.63,z,.11,1.38);
 rod('gold',[x-.058,y+.37,z],[x-.055,y+.72,z],.015);rod('gold',[x+.058,y+.37,z],[x+.055,y+.72,z],.015);
}
function balloonModel(d,x,z,y){
 const {box,sphere,rod}=d;
 sphere('red',x,y+.94,z,.31,1.18);for(let i=0;i<6;i++){const a=i*Math.PI/3;rod('gold',[x+.23*Math.cos(a),y+.68,z+.23*Math.sin(a)],[x+.09*Math.cos(a),y+.28,z+.09*Math.sin(a)],.015);}
 box('wood',x,y+.23,z,.25,.21,.25);box('bronze',x,y+.36,z,.27,.035,.27);
}
function engineModel(d,x,z,y){
 const {box,cylinder,ring,rod}=d;box('wood',x,y+.065,z,.60,.13,1.35);
 box('charcoal',x,y+.28,z,.45,.24,1.05);box('greenDark',x,y+.52,z-.30,.37,.37,.39);cylinder('bronze',x,y+.77,z-.3,.09,.31,9);
 for(const s of [-1,1])for(const zz of [-.36,.03,.39])ring('gold',x+s*.24,y+.18,z+zz,.14,.035,12,'yz');
 rod('bronze',[x+.25,y+.23,z-.40],[x+.25,y+.23,z+.40],.025);
}
function buildOne(scene,parent,descriptor,mat,floorMat,compact){
 const B=BABYLON,side=Math.sign(descriptor.x),liberty=side>0,root=new B.TransformNode(descriptor.id,scene);root.parent=parent;
 const d=builder(scene,root,mat,side),{box,cylinder,sphere,rod,curve,ring,quad}=d;
 const W=A.halfW,C=descriptor.x,Z=(A.zStart+A.zEnd)/2,L=A.zStart-A.zEnd;
 const floor=d.floor(descriptor.id+'-tiled-paving',C,Z,2*W,L+.04,floorMat);floor.receiveShadows=false;
 // Flush approach aprons join the Town Square and Central Plaza routes.
 d.floor(descriptor.id+'-town-square-apron',C,A.zStart+1.35,2*W,2.70,floorMat);
 d.floor(descriptor.id+'-central-plaza-apron',C,A.zEnd-1.35,2*W,2.70,floorMat);
 d.floor(descriptor.id+'-cross-passage',side*25.1,-17,4.9,6,floorMat,.071);
 // Enclosing side walls, lower walnut dado, cornice and upper cream panels.
 for(const b of arcadeWalls.filter(b=>b.side===side)){
  const wallLen=b.halfD*2,yaw=0;
  box('brick',b.x,1.72,b.z,b.halfW*2,3.44,wallLen);
  box('cream',b.x,4.04,b.z,b.halfW*2,1.22,wallLen);
  const inside=b.id==='outer-wall'?-side:side,xi=b.x+inside*(b.halfW+.06);
  box('chestnut',xi,.53,b.z,.13,1.06,wallLen);box('gold',xi,1.08,b.z,.18,.046,wallLen);
  box('ivory',xi,3.48,b.z,.15,.19,wallLen);box('green',xi,4.55,b.z,.24,.20,wallLen);
  for(let z=b.z-b.halfD+.8;z<b.z+b.halfD-.3;z+=2.6){
   box('wood',xi,.54,z,.17,.87,2.20);
   for(const s of [-1,1])box('gold',xi+inside*.06,.54,z+s*1.04,.03,.79,.055);
   // Discreet upper gilt diagonal ornaments on the spandrel frieze.
   rod('gold',[xi+inside*.14,3.72,z-1.05],[xi+inside*.14,4.37,z+.98],.022);
   rod('gold',[xi+inside*.14,4.37,z-1.05],[xi+inside*.14,3.72,z+.98],.022);
  }
 }
 // Side aisle ceiling and double-sloped central roof, resembling the
 // green-ribbed covered gables of the Paris arcades. Translucent appearance
 // is rendered opaquely to avoid costly alpha sorting over the length.
 for(const s of [-1,1]){
  box('cream',C+s*3.70,4.72,Z,1.20,.14,L);
  box('greenDark',C+s*3.12,4.69,Z,.23,.19,L);
  box('bulb',C+s*3.00,4.59,Z,.040,.028,L);
  quad('roof',[[C+s*3.12,4.78,A.zStart],[C+s*.63,6.18,A.zStart],[C+s*.63,6.18,A.zEnd],[C+s*3.12,4.78,A.zEnd]]);
  quad('skylight',[[C+s*.63,6.18,A.zStart],[C,6.54,A.zStart],[C,6.54,A.zEnd],[C+s*.63,6.18,A.zEnd]]);
  box('green',C+s*.63,6.16,Z,.09,.10,L);
  // Narrow raised seam rails follow the real gable slope, breaking the
  // ceiling into readable lined roof panels rather than two flat slabs.
  for(const t of [.22,.44,.66,.84]){
   const x=C+s*(3.12-2.49*t),y=4.78+1.40*t-.065;
   box('green',x,y,Z,.070,.070,L);
   box('cream',x+s*.044,y-.023,Z,.025,.032,L);
  }
 }
 box('greenDark',C,6.54,Z,.18,.16,L);
 // Real iron pier geometry matches layout. Braces are above avatar head.
 for(const b of arcadePiers.filter(b=>b.side===side)){
  const x=b.x,z=b.z,sgn=Math.sign(C-x);
  cylinder('stone',x,.12,z,.24,.24,12);cylinder('green',x,.38,z,.19,.32,12,.83);
  cylinder('greenDark',x,2.28,z,.115,3.52,12,.83);
  cylinder('green',x,4.02,z,.16,.24,10);cylinder('gold',x,4.14,z,.20,.075,12);box('green',x,4.28,z,.44,.23,.43);
  // Decorative corner bracket and scroll medallion (horseshoe/gears).
  rod('green',[x,3.82,z],[x+sgn*.88,4.72,z],.072);
  rod('green',[x,4.56,z],[x+sgn*1.12,4.56,z],.063);
  ring('gold',x+sgn*.40,4.40,z,.24,.025,14);
  if(liberty){for(let k=0;k<5;k++){const t=k*Math.PI*2/5;rod('gold',[x+sgn*.40,4.40,z],[x+sgn*.40+.18*Math.cos(t),4.40+.18*Math.sin(t),z],.016,5);}}
  else{for(let k=0;k<7;k++){const t=k*Math.PI*2/7;rod('gold',[x+sgn*.40,4.40,z],[x+sgn*.40+.19*Math.cos(t),4.40+.19*Math.sin(t),z],.014,5);}}
  // Hanging gas-style lantern with globe, cap and decorative hoop.
  const lx=x+sgn*.82;
  rod('bronze',[lx,4.74,z],[lx,4.13,z],.040,8);cylinder('bronze',lx,4.10,z,.14,.14,12,.65);
  sphere('bulb',lx,3.89,z,.16,1.10);ring('bronze',lx,3.89,z,.193,.028,14);
  cylinder('bronze',lx,3.68,z,.095,.13,10,.36);
 }
 // Cross ribs, skylight mullions, gilded rosette and discrete warm bulbs.
 for(const z of arcadeBays){
  // Lower arc is a gently pitched iron truss under the gable.
  curve('green',t=>[C-3.12+6.24*t,4.75+1.69*Math.sin(Math.PI*t),z],compact?12:18,.078);
  for(const s of [-1,1]){
   rod('greenDark',[C+s*3.12,4.80,z],[C,6.53,z],.067);
   for(let j=0;j<=6;j++){const t=j/6,x=C+s*(3.13-3.13*t),y=4.73+1.55*Math.sin(t*Math.PI*.5);sphere('bulb',x,y,z,.073);}
  }
  ring('gold',C,6.30,z,.225,.026,14);sphere('bronze',C,6.30,z,.075,1);
 }
 // End portals. Brick high transoms and fanlight arch; nothing across
 // ground-level doorways, no collision planes. Signed from both approaches.
 const atlas=d.texture(descriptor.id+'-exhibit-atlas',1024,1024,(c,w,h)=>drawAtlas(c,w,h,liberty));
 const atlasMat=mat[descriptor.id+'-atlas']=new B.StandardMaterial(descriptor.id+'-atlas',scene);atlasMat.diffuseTexture=atlas;atlasMat.specularColor.set(.055,.055,.055);atlasMat.backFaceCulling=false;atlasMat.emissiveColor.set(.14,.11,.08);
 const discoveryMarquees=[];
 for(const [z,north] of [[A.zStart,true],[A.zEnd,false]]){
  for(const s of [-1,1]){
   box('brick',C+s*3.99,2.35,z,.56,4.7,.37);
   box('ivory',C+s*3.66,1.55,z,.22,3.1,.47);
  }
  box('brick',C,5.80,z,2*W,.84,.38);box('ivory',C,6.29,z,8.75,.18,.46);
  curve('ivory',t=>[C+3.61*Math.cos(Math.PI*t),3.49+1.76*Math.sin(Math.PI*t),z],26,.14);
  curve('gold',t=>[C+3.38*Math.cos(Math.PI*t),3.49+1.60*Math.sin(Math.PI*t),z+(north?.24:-.24)],24,.046);
  if(liberty){
   box('greenDark',C,5.58,z+(north?.24:-.24),4.35,.76,.13);
   sign(d,descriptor.id+'-atlas',0,C,5.58,z+(north?.32:-.32),4.22,.69,north?'north':'south');
  }else{
   // Thin upper portal trims attach the new crest to the existing masonry.
   // They begin at the top of existing columns, well clear of the passage.
   for(const s of [-1,1]){box('brick',C+s*3.99,5.02,z,.56,.72,.37);box(north?'chestnut':'greenDark',C+s*3.99,5.01,z+(north?.23:-.23),.59,.69,.09);}
   discoveryMarquees.push(addDiscoveryMarquee(scene,d,mat,C,z,north));
  }
  // Face sign toward interior as well; light strip under arch.
  sign(d,descriptor.id+'-atlas',0,C,5.58,z+(north?-.24:.24),4.22,.69,north?'south':'north');
  for(let j=-5;j<=5;j++){const angle=Math.PI/2+j*.135;sphere('bulb',C+3.38*Math.cos(angle),3.49+1.60*Math.sin(angle),z+(north?.20:-.20),.057);}
 }
 // Every other otherwise blank bay carries substantial framed historical
 // engravings. The neighbouring bays have brass-edged carved wall panels;
 // this makes the displays visible from the middle of the passage.
 for(const edge of [-1,1]){
  const wallX=C+side*edge*(W-.10),inward=-side*edge;
  for(let j=0;j<arcadeBays.length-1;j++){
   const zz=(arcadeBays[j]+arcadeBays[j+1])/2,face=inward>0?'east':'west';
   if((edge<0&&zz>A.crossMin-1.2&&zz<A.crossMax+1.2)||(edge>0&&Math.abs(zz+17)<4.5))continue;
   if(arcadeCases.some(b=>b.side===side&&b.edge===edge&&Math.abs(b.z-zz)<2.65))continue;
   const xx=wallX-inward*.025;
   box('chestnut',xx,2.27,zz,.18,2.25,3.52);
   box('wood',xx+inward*.115,2.27,zz,.06,2.09,3.34);
   box('gold',xx+inward*.158,2.27,zz,.035,1.98,3.21);
   box('parchment',xx+inward*.184,2.27,zz,.026,1.89,3.09);
   sign(d,descriptor.id+'-atlas',1+(j+(edge>0?0:3))%6,xx+inward*.207,2.27,zz,3.05,1.86,face);
   // Fine carved cap, gilded corner medallions and sconce shelf.
   box('wood',xx+inward*.12,3.45,zz,.28,.15,3.72);
   box('bronze',xx+inward*.12,1.01,zz,.27,.105,3.60);
   for(const e of [-1,1])sphere('gold',xx+inward*.23,3.30,zz+e*1.58,.066);
  }
 }
 // Midpoint landmark: the actual Paris Liberty Court is a special
 // gallery at Flower Street. This first interpretation gives each passage
 // a distinct decorative focal point and keeps the street crossing open.
 const middleZ=-17,outerX=C+side*(W-.37),inw=-side;
 const feature=d.texture(descriptor.id+'-court-mural',1024,512,(c,w,h)=>drawCourt(c,w,h,liberty));
 const featureKey=descriptor.id+'-court-art',featureMat=mat[featureKey]=new B.StandardMaterial(featureKey,scene);
 featureMat.diffuseTexture=feature;featureMat.emissiveColor.set(.15,.12,.09);featureMat.backFaceCulling=false;featureMat.specularColor.set(.04,.04,.04);
 box('chestnut',outerX,2.34,middleZ,.24,3.35,5.03);
 box('gold',outerX+inw*.14,2.39,middleZ,.10,2.65,4.82);
 const xx=outerX+inw*.20,p=(u,y)=>[xx,y,middleZ-side*u];
 d.quad(featureKey,[p(-2.32,1.13),p(2.32,1.13),p(2.32,3.63),p(-2.32,3.63)]);
 for(const v of [-2.48,2.48]){
   box('wood',outerX+inw*.06,2.37,middleZ+v,.30,3.45,.23);
   box('gold',outerX+inw*.215,2.37,middleZ+v,.045,3.30,.070);
   box('bronze',outerX+inw*.09,3.98,middleZ+v,.33,.23,.48);
 }
 box('cream',outerX+inw*.06,4.05,middleZ,.31,.21,5.4);
 curve('gold',t=>[outerX+inw*.23,3.79+.63*Math.sin(Math.PI*t),middleZ-2.48+4.96*t],compact?16:24,.052);
 for(const v of [-1.82,1.82]){
  const lx=outerX+inw*.40,lz=middleZ+v;
  box('bronze',outerX+inw*.26,3.74,lz,.18,.10,.22);
  rod('bronze',[outerX+inw*.25,3.74,lz],[lx,3.50,lz],.033,6);
  sphere('bulb',lx,3.39,lz,.105,1.24);
 }
 // The street-side cross-transom is overhead, not across the actual aisle.
 const tx=side*(A.inner+.19),face=side>0?'east':'west';
 box('greenDark',tx,4.28,middleZ,.18,.72,5.72);
 sign(d,descriptor.id+'-atlas',7,tx+side*.12,4.28,middleZ,5.50,.60,face);
 box('gold',tx+side*.135,3.91,middleZ,.04,.045,5.57);
 const mosaic=d.texture(descriptor.id+'-court-mosaic',512,512,(c,w,h)=>drawCourtFloor(c,w,h,liberty));
 const mm=new B.StandardMaterial(descriptor.id+'-court-floor-material',scene);mm.diffuseTexture=mosaic;mm.specularColor.set(.10,.08,.06);
 d.floor(descriptor.id+'-court-mosaic-floor',C,middleZ,5.1,5.1,mm,.155);
 // Recessed cabinets, original exhibit cards and sculpted scale models.
 for(const b of arcadeCases.filter(b=>b.side===side)){
  const {x,z,index}=b,inside=-Math.sign(x-C),front=x+inside*(b.halfW+.03),modelX=x+inside*.04;
  box('chestnut',x,.50,z,b.halfW*2,1.0,b.halfD*2);box('wood',x,1.05,z,b.halfW*2+.06,.13,b.halfD*2+.08);
  box('wood',x,2.99,z,b.halfW*2+.08,.23,b.halfD*2+.11);box('gold',front,2.82,z,.035,.045,b.halfD*2);
  for(const e of [-1,1]){box('chestnut',x,1.96,z+e*(b.halfD-.06),b.halfW*2,1.73,.14);box('gold',front,1.98,z+e*(b.halfD-.16),.045,1.60,.05);}
  // Back lit print in a gilded wooden frame. Decorative exhibit remains
  // physically behind its base; player does not walk through a cabinet.
  box('parchment',x-inside*.32,1.99,z,.09,1.62,2.37);
  sign(d,descriptor.id+'-atlas',index+1,x-inside*.265,2.03,z,2.31,1.45,inside>0?'east':'west');
  const yy=1.14;
  if(liberty){
   if(index===0||index===3||index===4)libertyModel(d,modelX,z,yy);
   else if(index===1)balloonModel(d,modelX,z,yy);
   else if(index===2)libertyModel(d,modelX,z,yy);
   else bulbModel(d,modelX,z,yy);
  }else{
   if(index===0||index===1)wheelModel(d,modelX,z,yy);
   if(index===2||index===5)bulbModel(d,modelX,z,yy);
   if(index===3)balloonModel(d,modelX,z,yy);
   if(index===4)engineModel(d,modelX,z,yy);
  }
  // Thin tinted exhibition glass, brass muntins and a lower label rail.
  // One shared transparent batch per passage, not a separate mesh per case.
  const fx=front+inside*.006,L=b.halfD-.16;
  const P=(v,y)=>[fx,y,z+v];
  d.quad('cabinetGlass',[P(-L,1.14),P(L,1.14),P(L,2.82),P(-L,2.82)]);
  box('gold',front,1.15,z,.038,.042,L*2);box('gold',front,1.99,z,.028,1.67,.027);
  box('bronze',front,1.04,z,.04,.095,L*1.2);
  box('gold',front,.58,z,.036,.033,b.halfD*1.87);
  for(const e of [-1,1]){box('gold',front,.58,z+e*(b.halfD-.13),.037,.84,.034);sphere('bulb',x,2.75,z+e*.84,.047);}
 }
 const stats=d.finish();
 root.metadata={authored:true,walkable:true,theme:descriptor.theme,arcadeId:descriptor.id,periodExhibits:true,detailPass:2,courtMural:true,courtMosaic:true,glazedExhibits:6,discoveryMarquees,portals:[A.zStart,A.zEnd],crossPassage:[A.crossMin,A.crossMax],...stats};
 return root;
}
export function buildMainStreetArcades(scene,shadows=null){
 const B=BABYLON,root=new B.TransformNode('main-street-arcades',scene);
 const compact=typeof window!=='undefined'&&window.matchMedia?.('(pointer: coarse)').matches;
 const t=new B.DynamicTexture('arcades-terracotta-encaustic',{width:512,height:512},scene,true);
 drawFloor(t.getContext(),512,512);t.update();t.vScale=(A.zStart-A.zEnd)/5.5;t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=4;
 const floor=new B.StandardMaterial('arcades-encaustic-floor',scene);floor.diffuseTexture=t;floor.specularColor.set(.11,.10,.09);floor.specularPower=26;
 const brickTex=new B.DynamicTexture('arcade-ashlar-brick-grid',{width:256,height:128},scene,true),bc=brickTex.getContext();
 bc.fillStyle='#bbb4aa';bc.fillRect(0,0,256,128);
 for(let j=0;j<4;j++)for(let i=-1;i<5;i++){
  const x=i*64+(j%2)*32,y=j*32,tone=235+Math.floor(14*Math.abs(Math.sin(i*71.2+j*32.3)));
  bc.fillStyle='rgb('+tone+','+tone+','+tone+')';bc.fillRect(x+1,y+1,62,30);
  bc.fillStyle='#f7f5ee';bc.fillRect(x+2,y+2,60,1);
 }
 brickTex.update();brickTex.wrapU=brickTex.wrapV=B.Texture.WRAP_ADDRESSMODE;brickTex.anisotropicFilteringLevel=4;
 const parts=arcadeMap.map(a=>buildOne(scene,root,a,materialSet(scene,a.x>0,brickTex),floor,!!compact));
 root.metadata={authored:true,walkable:true,bothArcades:true,detailPass:2,arcades:parts.map(p=>p.metadata)};
 return root;
}
