// Original Victorian covered passages inspired by Disneyland Paris' Liberty
// and Discovery Arcades. All geometry, signs, floor and illustrations authored
// locally. No downloaded photos, official assets or audio embedded.
import {arcadeLimits as A,arcadeMap,arcadeWalls,arcadePiers,arcadeCases,arcadeBays} from './arcade-layout.js?v=1';
const palette={
 cream:['#e3cfaa',.09],ivory:['#f3dfbc',.09],stone:['#baa98e',.11],brick:['#a7694f',.07],brickDark:['#805341',.08],
 green:['#2d695e',.30],greenDark:['#204b48',.20],gold:['#bc9954',.43],bronze:['#97663c',.35],
 chestnut:['#6e3427',.17],wood:['#915638',.17],navy:['#36576a',.12],patina:['#498a75',.18],
 charcoal:['#344040',.12],red:['#9c4b43',.15],blue:['#7199b2',.19,.17],parchment:['#edddb9',.10],
 bulb:['#ffe2ad',.12,.82],glass:['#afced2',.26,.09],roof:['#d0b98a',.12,.40],skylight:['#b8d5db',.23,.55]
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
   if(['roof','skylight','glass','bulb'].includes(name))m.backFaceCulling=false;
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
function drawAtlas(c,w,h,liberty){
 const list=liberty?titles.liberty:titles.discovery;
 const W=w/2,H=h/4;
 for(let i=0;i<8;i++){
  const col=i%2,row=Math.floor(i/2),x=col*W,y=row*H;
  c.save();c.translate(x,y);
  c.fillStyle=i===0?'#243f46':'#e7d6af';c.fillRect(0,0,W,H);
  c.strokeStyle=i===0?'#dfbf7b':'#795838';c.lineWidth=5;c.strokeRect(7,7,W-14,H-14);c.lineWidth=1;c.strokeRect(13,13,W-26,H-26);
  c.textAlign='center';c.textBaseline='middle';
  if(i===0){
   c.fillStyle='#f5dfa7';c.font='bold 34px Georgia';c.fillText(liberty?'LIBERTY ARCADE':'DISCOVERY ARCADE',W/2,H*.42,W-30);
   c.font='21px Georgia';c.fillText(liberty?'Galerie de la Liberté':'Galerie des Inventions',W/2,H*.67,W-34);
   for(const s of [-1,1]){const cx=W/2+s*W*.39;c.beginPath();c.arc(cx,H*.72,13,0,Math.PI*2);c.stroke();}
  }else{
   c.fillStyle='#5e4633';c.font='bold 19px Georgia';c.fillText(list[Math.min(i,list.length-1)],W/2,31,W-29);
   // Hand-drawn engraving-like technical and historical imagery, not photos.
   c.translate(W/2,H*.52);c.strokeStyle='#5f7464';c.lineWidth=2.5;c.beginPath();
   if(liberty){
    if(i%3===0){
     // torch, crowned head and robe silhouette.
     c.moveTo(-52,56);c.lineTo(47,56);c.lineTo(39,42);c.lineTo(16,40);c.lineTo(22,-8);c.lineTo(7,-20);c.lineTo(-4,-60);c.lineTo(-15,-58);c.lineTo(-9,-18);c.lineTo(-21,-9);c.lineTo(-20,43);c.lineTo(-45,48);c.lineTo(-52,56);
     c.moveTo(-1,-18);c.lineTo(8,-34);c.lineTo(25,-37);c.lineTo(26,-20);c.lineTo(7,-17);
     for(let a=0;a<7;a++){const t=Math.PI+a*Math.PI/6;c.moveTo(12+11*Math.cos(t),-35+11*Math.sin(t));c.lineTo(12+23*Math.cos(t),-35+23*Math.sin(t));}
    }else{c.moveTo(-96,50);c.lineTo(96,50);for(let q=-4;q<=4;q++){const x=q*21;c.moveTo(x,50);c.lineTo(x,-34);c.lineTo(x+14,-34);c.lineTo(x+14,50);}c.moveTo(-110,-38);c.lineTo(108,-38);c.moveTo(-90,-38);c.lineTo(0,-65);c.lineTo(90,-38);}
   }else{
    if(i%3===0){c.arc(0,0,56,0,Math.PI*2);for(let j=0;j<12;j++){const a=j*Math.PI/6;c.moveTo(0,0);c.lineTo(56*Math.cos(a),56*Math.sin(a));}c.moveTo(-35,70);c.lineTo(0,0);c.lineTo(35,70);}
    else if(i%3===1){c.moveTo(-20,44);c.lineTo(20,44);c.lineTo(20,29);c.bezierCurveTo(20,10,46,-1,46,-26);c.bezierCurveTo(46,-79,-46,-79,-46,-26);c.bezierCurveTo(-46,-1,-20,10,-20,29);c.closePath();c.moveTo(-12,43);c.lineTo(-6,-15);c.lineTo(6,-20);c.lineTo(12,43);}
    else{c.ellipse(0,-20,55,45,0,0,Math.PI*2);c.moveTo(-28,16);c.lineTo(-15,52);c.lineTo(15,52);c.lineTo(28,16);c.moveTo(-15,52);c.lineTo(-15,64);c.lineTo(15,64);c.lineTo(15,52);}
   }
   c.stroke();c.translate(-W/2,-H*.52);c.fillStyle='#634e38';c.font='italic 14px Georgia';c.fillText(liberty?'From Paris to New York':'A celebration of nineteenth-century ingenuity',W/2,H-33,W-25);
  }
  c.restore();
 }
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
 for(const [z,north] of [[A.zStart,true],[A.zEnd,false]]){
  for(const s of [-1,1]){
   box('brick',C+s*3.99,2.35,z,.56,4.7,.37);
   box('ivory',C+s*3.66,1.55,z,.22,3.1,.47);
  }
  box('brick',C,5.80,z,2*W,.84,.38);box('ivory',C,6.29,z,8.75,.18,.46);
  curve('ivory',t=>[C+3.61*Math.cos(Math.PI*t),3.49+1.76*Math.sin(Math.PI*t),z],26,.14);
  curve('gold',t=>[C+3.38*Math.cos(Math.PI*t),3.49+1.60*Math.sin(Math.PI*t),z+(north?.24:-.24)],24,.046);
  box('greenDark',C,5.58,z+(north?.24:-.24),4.35,.76,.13);
  sign(d,descriptor.id+'-atlas',0,C,5.58,z+(north?.32:-.32),4.22,.69,north?'north':'south');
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
   if(edge<0&&zz>A.crossMin-1.2&&zz<A.crossMax+1.2)continue;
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
  // Glazed-looking warm highlights and corner posts without sorting.
  box('gold',front,.58,z,.036,.033,b.halfD*1.87);
  for(const e of [-1,1]){box('gold',front,.58,z+e*(b.halfD-.13),.037,.84,.034);sphere('bulb',x,2.75,z+e*.84,.047);}
 }
 const stats=d.finish();
 root.metadata={authored:true,walkable:true,theme:descriptor.theme,arcadeId:descriptor.id,periodExhibits:true,portals:[A.zStart,A.zEnd],crossPassage:[A.crossMin,A.crossMax],...stats};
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
 root.metadata={authored:true,walkable:true,bothArcades:true,arcades:parts.map(p=>p.metadata)};
 return root;
}
