// Original interpretation of the Paris castle's year-round Christmas boutique.
// Design references: https://www.disneylandparis.com/en-gb/shops/disneyland-park/la-boutique-du-chateau
// https://fans.disneylandparis.com/en/a-guided-tour-of-the-boutique-du-chateau/
// All textures/geometry are generated from original local art; no photos/audio.
import {boutiqueRoom,boutiqueBoxes,boutiqueTables} from './layout.js?v=1';
function builder(scene,root,prefix,colors){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,materials={},batches=new Map(),cache=new Map();
 for(const [key,value] of Object.entries(colors)){
  const [hex,gloss=.10,emissive=0]=Array.isArray(value)?value:[value];const m=materials[key]=new B.StandardMaterial(prefix+key,scene);
  m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(gloss,gloss,gloss);m.specularPower=42;
  if(emissive)m.emissiveColor=m.diffuseColor.scale(emissive);
 }
 const compact=!!globalThis.window?.matchMedia?.("(pointer: coarse)")?.matches;const boxUnit=B.VertexData.CreateBox({size:1}),sphereUnit=B.VertexData.CreateSphere({diameter:1,segments:compact?4:6});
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
  const tex=new B.DynamicTexture(prefix+name,{width:w,height:h},scene,true),c=tex.getContext();draw(c,w,h);tex.update();tex.anisotropicFilteringLevel=4;
  const m=new B.StandardMaterial(prefix+name+'-mat',scene);m.diffuseTexture=tex;m.specularColor.set(.05,.05,.05);m.backFaceCulling=false;return m;
 }
 function plane(name,x,y,z,w,h,yaw,m){const p=B.MeshBuilder.CreatePlane(prefix+name,{width:w,height:h},scene);p.position.set(x,y,z);p.rotation.y=yaw;p.material=m;p.parent=root;p.isPickable=false;return p;}
 function floor(name,x,z,w,d,m,y=.02){const p=B.MeshBuilder.CreateGround(prefix+name,{width:w,height:d},scene);p.position.set(x,y,z);p.material=m;p.parent=root;p.isPickable=false;return p;}
 function finish(){
  for(const [key,b] of batches){const mesh=new B.Mesh(prefix+key+'-batch',scene),data=new B.VertexData();data.positions=b.p;data.normals=b.n;data.uvs=b.u;data.indices=b.i;data.applyToMesh(mesh);
   mesh.material=materials[key];mesh.parent=root;mesh.isPickable=false;mesh.receiveShadows=true;if(key.startsWith("vault")||key.startsWith("chandelier"))mesh.metadata={classicHide:true};
  }
  return batches.size;
 }
 function surface(key,nu,nv,point){
  const p=[],n=[],u=[],i=[];for(let j=0;j<=nv;j++)for(let k=0;k<=nu;k++){p.push(...point(k/nu,j/nv));u.push(k/nu,j/nv);}
  for(let j=0;j<nv;j++)for(let k=0;k<nu;k++){let a=j*(nu+1)+k,b=a+nu+1;i.push(a,b,a+1,a+1,b,b+1);}
  B.VertexData.ComputeNormals(p,i,n);append(key,{positions:p,normals:n,uvs:u,indices:i},0,0,0);
 }
 return {materials,box,cylinder,sphere,rod,arch,ring,paint,plane,floor,surface,finish};
}
export function buildCastleBoutique(scene){
 const B=BABYLON,root=new B.TransformNode('castle-boutique-room',scene);root.position.set(boutiqueRoom.x,0,boutiqueRoom.z);
 const compact=!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches, PI=Math.PI;
 const d=builder(scene,root,'castle-boutique-',{
  stone:'#c3ab8a',cream:'#ead6ae',ivory:'#f4e0bd',wood:'#6b4a34',oak:'#9e7249',walnut:'#493123',gold:['#c9a35d',.25,.08],brass:['#e2b972',.4,.10],iron:'#51473d',green:'#30594a',darkgreen:'#214b42',pine:'#335c42',pine2:'#59734c',red:'#a03949',wine:'#6a2e39',blue:'#4b678d',goldorn:['#dbb567',.45,.14],silver:['#d7dcda',.35,.12],glass:['#7fb4c4',.27,.2],pearl:['#ffdf9c',.1,.9],amber:['#ff9b48',.1,.75],black:'#332a29',paper:'#e8cf98',snow:'#f2e3cb',pink:'#bb8796',
  vault:['#e9d9b5',.035,.08],vaultRib:'#b6925f',vaultGold:['#d6a95a',.25,.09],vaultGreen:'#59755b',vaultRed:'#9c4a50',chandelierIron:'#5c4a35',chandelierGold:['#c5a264',.2,.05],chandelierLight:['#ffe4ad',.14,.78]
 });
 const {materials,box,cylinder,sphere,rod,arch,ring,paint,plane,floor,surface}=d,{halfW:X,halfD:Z,height:H}=boutiqueRoom;
 let seed=71823;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const stoneTex=paint('medieval-limestone',512,512,(c,w,h)=>{c.fillStyle='#9d9a88';c.fillRect(0,0,w,h);for(let j=0;j<13;j++)for(let i=-1;i<8;i++){let x=i*64+(j%2)*32,y=j*39.4,l=195+Math.floor(rnd()*44);c.fillStyle='rgb('+l+','+(l-3)+','+(l-7)+')';c.fillRect(x+1,y+1,62,37.4);c.fillStyle='#fff4d73e';c.fillRect(x+2,y+2,59,1);for(let k=0;k<6;k++){c.fillStyle='#77684414';c.fillRect(x+rnd()*61,y+rnd()*37,2+rnd()*3,1+rnd()*2);}}});stoneTex.diffuseTexture.wrapU=stoneTex.diffuseTexture.wrapV=B.Texture.WRAP_ADDRESSMODE;materials.stone.diffuseTexture=stoneTex.diffuseTexture;
 const oakTex=paint('oak-grain',256,256,(c,w,h)=>{c.fillStyle='#d5bea0';c.fillRect(0,0,w,h);for(let i=0;i<120;i++){const y=(i*43)%h;c.strokeStyle=i%3?'#80603d38':'#fbe1b338';c.lineWidth=i%5===0?1.3:.6;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.33,y+7,w*.68,y-6,w,y);c.stroke();}});for(const k of ['wood','oak','walnut'])materials[k].diffuseTexture=oakTex.diffuseTexture;
 // Medieval tilework whose red, green and gold colors reflect actual boutique.
 const tiles=paint('seasonal-medieval-tiles',1024,1024,(c,w,h)=>{c.fillStyle='#755a47';c.fillRect(0,0,w,h);const n=16,d=w/n;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i*d,y=j*d;c.fillStyle=(i+j)%2?'#954f55':'#698470';c.fillRect(x+1,y+1,d-2,d-2);c.strokeStyle='#ecd3a0';c.lineWidth=2;c.strokeRect(x+4,y+4,d-8,d-8);c.fillStyle='#dbc495';c.beginPath();c.moveTo(x+d/2,y+8);c.lineTo(x+d-8,y+d/2);c.lineTo(x+d/2,y+d-8);c.lineTo(x+8,y+d/2);c.closePath();c.fill();c.fillStyle=(i+j)%2?'#7a4950':'#587360';for(let k=0;k<4;k++){const t=k*PI/2,cx=x+d/2+Math.cos(t)*7,cy=y+d/2+Math.sin(t)*7;c.beginPath();c.ellipse(cx,cy,4,7,t,0,PI*2);c.fill();}}});tiles.diffuseTexture.uScale=2;tiles.diffuseTexture.vScale=2;tiles.diffuseTexture.wrapU=tiles.diffuseTexture.wrapV=B.Texture.WRAP_ADDRESSMODE;floor('holly-tile-floor',0,0,2*X,2*Z,tiles,.034);
 // Pale cream ashlar hall and stone wainscot. West/front walls cut away for VMK view.
 for(const s of [-1,1]){
  box('stone',s*X,2.64,0,.27,5.28,2*Z);box('stone',0,2.64,s*Z,2*X,5.28,.27);
  box('cream',s*(X-.20),.17,0,.22,.28,2*Z);box('cream',0,.17,s*(Z-.20),2*X,.28,.22);
  box('gold',s*(X-.23),1.30,0,.09,.10,2*Z);box('gold',0,1.30,s*(Z-.23),2*X,.10,.09);
  box('cream',s*(X-.23),5.22,0,.31,.23,2*Z);box('cream',0,5.22,s*(Z-.23),2*X,.23,.31);
 }
 // Painted vault: cream plaster, original holly, fleurons and medieval tracery.
 const vaultTex=paint('painted-holly-vault',512,512,(c,w,h)=>{c.fillStyle='#dfd0ae';c.fillRect(0,0,w,h);
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=i*128+64,y=j*128+64;c.strokeStyle='#b49b69';c.lineWidth=2;c.beginPath();c.moveTo(x-54,y);c.lineTo(x,y-54);c.lineTo(x+54,y);c.lineTo(x,y+54);c.closePath();c.stroke();c.strokeStyle='#5f7a59';c.lineWidth=3;c.beginPath();for(let k=0;k<=8;k++){const a=k*PI/4,r=k%2?16:30;c.lineTo(x+r*Math.cos(a),y+r*Math.sin(a));}c.closePath();c.stroke();for(let k=0;k<3;k++){const a=k*2*PI/3;c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#6b8864';c.beginPath();c.moveTo(0,-6);c.quadraticCurveTo(-14,-21,0,-33);c.quadraticCurveTo(14,-21,0,-6);c.fill();c.restore();}c.fillStyle='#a44850';for(let k=0;k<3;k++){c.beginPath();c.arc(x+5*Math.cos(k*2*PI/3),y+5*Math.sin(k*2*PI/3),3.4,0,PI*2);c.fill();}}});materials.vault.diffuseTexture=vaultTex.diffuseTexture;materials.vault.backFaceCulling=false;materials.vault.twoSidedLighting=true;
 const arcY=x=>5.19+2.96*Math.sqrt(Math.max(0,1-(x/X)**2));
 surface('vault',compact?32:48,20,(u,v)=>{const x=-X+2*X*u,z=-Z+2*Z*v;return [x,arcY(x),z];});
 for(const side of [-1,1]){surface('vault',36,10,(u,v)=>{const x=-X+2*X*u;return [x,5.20+(arcY(x)-5.20)*v,side*(Z-.04)];});}
 function rib(z,skew=0){const n=compact?25:38;for(let i=0;i<n;i++){let a=-X+i*2*X/n,b=-X+(i+1)*2*X/n;rod('vaultRib',[a,arcY(a)-.06,z+skew*a/X],[b,arcY(b)-.06,z+skew*b/X],.091,7);rod('vaultGold',[a,arcY(a)-.15,z+skew*a/X],[b,arcY(b)-.15,z+skew*b/X],.028,5);}}
 for(const z of [-8.8,-3,3,8.8])rib(z);
 for(const z of [-5.9,0,5.9]){rib(z,2.93);rib(z,-2.93);sphere('vaultGold',0,8.04,z,.20,.64);}
 for(const s of [-1,1])for(const z of [-6,-.2,5.6]){
  const x=s*9.46;cylinder('cream',x,.22,z,.30,.44,12);cylinder('stone',x,2.66,z,.19,4.88,12,.95);cylinder('cream',x,5.08,z,.32,.30,12);cylinder('gold',x,5.23,z,.28,.09,12);
 }
 // Tall east-side windows: two original medieval kings and one winter floral
 // design in saturated jewel colors rather than reproducing film art.
 function glassArt(i){return paint('royal-stained-glass-'+i,256,384,(c,w,h)=>{
  c.fillStyle='#315f70';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=38)for(let x=0;x<w;x+=43){c.fillStyle=['#44698d','#7b3855','#53896d','#bc9653'][(x/43+y/38+i)%4];c.beginPath();c.moveTo(x+21,y);c.lineTo(x+42,y+19);c.lineTo(x+21,y+38);c.lineTo(x,y+19);c.closePath();c.fill();c.strokeStyle='#3d4043';c.lineWidth=2;c.stroke();}
  c.strokeStyle='#debd6c';c.lineWidth=6;c.strokeRect(18,18,w-36,h-36);
  if(i<2){c.fillStyle=i===0?'#a76650':'#486b86';c.beginPath();c.moveTo(128,110);c.lineTo(208,325);c.lineTo(48,325);c.closePath();c.fill();c.strokeStyle='#d7b464';c.lineWidth=7;c.stroke();c.fillStyle='#e3b181';c.beginPath();c.ellipse(128,117,27,35,0,0,2*PI);c.fill();c.fillStyle='#8d5e48';c.beginPath();c.moveTo(101,128);c.quadraticCurveTo(128,185,155,128);c.quadraticCurveTo(128,148,101,128);c.fill();c.fillStyle='#e3bf6f';c.beginPath();c.moveTo(97,89);c.lineTo(95,63);c.lineTo(111,76);c.lineTo(128,53);c.lineTo(145,76);c.lineTo(161,63);c.lineTo(159,89);c.fill();c.strokeStyle='#e1c083';c.lineWidth=8;c.beginPath();c.moveTo(167,143);c.lineTo(185,296);c.stroke();}
  else{for(let k=0;k<8;k++){const a=k*PI/4;c.save();c.translate(128,192);c.rotate(a);c.fillStyle=k%2?'#e4c889':'#a94e55';c.beginPath();c.ellipse(0,-57,19,53,0,0,PI*2);c.fill();c.restore();}c.fillStyle='#e5c36f';c.beginPath();c.arc(128,192,29,0,PI*2);c.fill();}
  c.strokeStyle='#51483b';c.lineWidth=3;for(let i=0;i<4;i++){c.beginPath();c.moveTo(20,60+i*83);c.lineTo(w-20,60+i*83);c.stroke();}
 });}
 for(const [i,z] of [-5.4,0,5.4].entries()){
  const m=glassArt(i);m.emissiveColor=B.Color3.FromHexString('#5d5145');const x=9.69,y=3.5;
  box('wood',x,y,z,.10,3.17,2.56);plane('royal-window-'+i,x-.085,y,z,2.36,3.05,-PI/2,m);
  // Rounded crown trim and mullions over the luminous art.
  for(const s of [-1,1])rod('cream',[x-.16,1.88,z+s*1.22],[x-.16,4.13,z+s*1.22],.070,7);
  for(let j=0;j<16;j++){const a=j*PI/16,b=(j+1)*PI/16;rod('cream',[x-.16,4.09+.82*Math.sin(a),z+1.23*Math.cos(a)],[x-.16,4.09+.82*Math.sin(b),z+1.23*Math.cos(b)],.075,7);}
  box('cream',x-.08,1.86,z,.26,.15,2.70);box('gold',x-.18,3.50,z,.05,3.02,.045);
 }
 // Rear wall crest and warm textile banners.
 const sign=(name,title,sub,bg='#355848')=>paint(name,512,192,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle='#dbb66f';c.lineWidth=6;c.strokeRect(8,8,w-16,h-16);c.lineWidth=2;c.strokeRect(19,19,w-38,h-38);c.fillStyle='#ffedbd';c.textAlign='center';c.textBaseline='middle';c.font='bold 42px Georgia';c.fillText(title,w/2,69,w-45);c.font='italic 22px Georgia';c.fillText(sub,w/2,130,w-45);});
 plane('boutique-brand',0,4.26,-8.76,5.25,1.42,PI,sign('boutique-sign','LA BOUTIQUE DU CHÂTEAU','Noël toute l’année'));
 // Garland follows the carved wood, decorated with original ornament balls.
 function garland(x,z,w,y,yaw=0,hang=.34,key='pine'){
  const C=Math.cos(yaw),S=Math.sin(yaw),n=Math.ceil(w*5);for(let i=0;i<n;i++){const u=-w/2+(i+.5)*w/n,v=y-hang*Math.sin((i+.5)/n*PI),Xx=x+u*C,Zz=z-u*S;
   sphere(i%3===0?'pine2':key,Xx,v,Zz,.16,.75);if(i%3===0)sphere(i%2?'red':'goldorn',Xx,v-.10,Zz+.10,.086);
   if(i%4===0)sphere('pearl',Xx,v+.07,Zz+.095,.035);
  }
 }
 garland(0,-8.57,8.4,4.99,0,.22);garland(9.43,-5.4,3.65,4.90,-PI/2,.30);garland(9.43,0,3.65,4.90,-PI/2,.30);garland(9.43,5.4,3.65,4.90,-PI/2,.30);
 // Elaborate carved white stone fireplace / forest motif and warm hearth.
 const fx=5.65,fz=-7.45;box('stone',fx,1.88,fz,3.7,3.70,1.45);box('black',fx,.83,fz+.747,2.26,1.46,.07);
 for(const s of [-1,1]){
  box('cream',fx+s*1.22,.93,fz+.79,.29,1.70,.19);cylinder('cream',fx+s*1.36,1.15,fz+.82,.16,2.1,10);box('gold',fx+s*1.25,1.73,fz+.88,.37,.14,.19);
  sphere('stone',fx+s*.88,2.23,fz+.80,.24,1.18);sphere('cream',fx+s*.88,2.50,fz+.81,.17);sphere('cream',fx+s*1.02,2.68,fz+.81,.065,1.8);
 }
 arch('cream',fx,1.32,fz+.845,1.15,.53,.095,0,20);box('cream',fx,2.72,fz+.83,3.55,.21,.52);box('gold',fx,2.85,fz+.89,3.43,.06,.30);
 // Carved relief of a stylized woodland oak, tiny birds and seasonal garland.
 for(const s of [-1,1]){rod('oak',[fx,2.02,fz+.875],[fx+s*.55,2.46,fz+.875],.065,7);sphere('pine2',fx+s*.43,2.43,fz+.875,.14,.60);}
 for(let i=0;i<4;i++){box('wood',fx-.72+i*.48,.29,fz+.82,.43,.13,.28,PI/8);sphere(i%2?'pearl':'amber',fx-.7+i*.46,.52,fz+.83,.16,1.88);}
 garland(fx,fz+.99,3.37,2.86,0,.22);
 // Keeper counter: crown-inspired carved scalloped wood, pin tray and register.
 const kz=-3.55;box('walnut',0,.59,kz,5.38,1.15,1.40);box('oak',0,1.21,kz,5.4,.14,1.42);
 for(let i=0;i<5;i++){const x=-2.08+i*1.04;box('wood',x,.58,kz+.714,.93,.85,.08);box('gold',x,.58,kz+.757,.78,.67,.027);box('green',x,.58,kz+.77,.69,.58,.038);arch('gold',x,.79,kz+.80,.29,.19,.022,0,10);sphere('gold',x,.50,kz+.81,.054);}
 box('brass',-1.65,1.47,kz,.60,.31,.44);box('darkgreen',-1.65,1.67,kz,.43,.10,.29);
 box('wine',.88,1.40,kz+.03,1.48,.20,.60);for(let i=0;i<5;i++){sphere('goldorn',.36+i*.26,1.55,kz+.18,.084,.76);sphere(['red','blue','green','pearl','pink'][i],.36+i*.26,1.61,kz+.18,.060,.75);}
 // Original small seasonal gift modules: packages, bell ornaments,
 // stockings, wooden nutcrackers and little castle-shaped baubles.
 function gift(x,y,z,k='red',w=.33,h=.27,dep=.31){box(k,x,y+h/2,z,w,h,dep);box('gold',x,y+h/2,z,w*.15,h+.012,dep+.012);box('gold',x,y+h+.009,z,w+.014,.019,dep*.16);sphere('goldorn',x-.05,y+h+.04,z,.058,.50);sphere('goldorn',x+.05,y+h+.04,z,.058,.50);}
 function bauble(x,y,z,k='red',r=.105){sphere(k,x,y+r,z,r);cylinder('gold',x,y+r*2+.026,z,r*.39,.045,8);}
 function nutcracker(x,y,z,k){box(k,x,y+.19,z,.15,.30,.16);box('darkgreen',x,y+.38,z,.17,.20,.15);sphere('cream',x,y+.53,z,.11);cylinder('walnut',x,y+.67,z,.12,.17,10);box('gold',x,y+.63,z,.24,.041,.19);for(const s of [-1,1]){box('red',x+s*.115,y+.35,z,.055,.23,.06);box('black',x+s*.053,y+.035,z,.08,.07,.13);}}
 function miniatureCastle(x,y,z){box('cream',x,y+.12,z,.31,.24,.22);for(const s of [-1,1]){cylinder('pink',x+s*.17,y+.22,z,.063,.37,10);cylinder('blue',x+s*.17,y+.44,z,.080,.20,10,.05);}cylinder('pink',x,y+.31,z,.075,.44,10);cylinder('blue',x,y+.57,z,.094,.24,10,.05);}
 function stockShelf(x,z,w,h,yaw,high=true){
  const C=Math.cos(yaw),S=Math.sin(yaw),P=(u,y,v)=>[x+u*C+v*S,y,z-u*S+v*C],bb=(k,u,y,v,W,H,D)=>box(k,...P(u,y,v),W,H,D,yaw);
  const tall=high?3.0:1.32,levels=high?3:2;
  bb('walnut',0,tall*.5,-.27,w,tall,.28);bb('wood',0,.16,0,w,.27,1.12);
  for(const s of [-1,1])bb('oak',s*(w/2-.065),tall*.5,0,.13,tall,1.12);
  for(let j=0;j<levels;j++){const yy=.36+j*(high?.90:.56);bb('oak',0,yy,0,w,.12,1.13);bb('gold',0,yy+.05,.58,w,.04,.047);
   for(let i=0;i<Math.floor(w/.48);i++){const u=-w/2+.30+i*.47,at=P(u,yy+.06,.21),k=['red','green','blue','goldorn','silver','wine'][(i+j)%6];
    if(j%3===0)gift(...at,k,.29,.22,.29);else if(j%3===1)bauble(...at,k,.12);else if(i%3===0)miniatureCastle(...at);else nutcracker(...at,k);
   }
  }
  bb('oak',0,tall+.03,0,w+.06,.14,1.15);bb('gold',0,tall+.10,.48,w,.042,.075);
  if(!high){for(let i=0;i<6;i++){const u=-w/2+.38+i*(w-.76)/5,at=P(u,tall+.11,.12);if(i%2===0)gift(...at,i%3?'wine':'green',.30,.20,.28);else bauble(...at,i%3?'goldorn':'red',.105);}}
  if(high){for(let i=0;i<5;i++){const u=-w/2+.34+i*(w-.68)/4;const P0=t=>P(u+.20*Math.cos(t),tall+.24+.26*Math.sin(t),.42);for(let j=0;j<9;j++)rod('gold',P0(j*PI/9),P0((j+1)*PI/9),.025,5);sphere('goldorn',...P(u,tall+.48,.42),.07,.76);}}
 }
 stockShelf(-7.85,-2.55,4.86,1.3,PI/2,false);stockShelf(-7.85,2.55,4.86,1.3,PI/2,false);
 stockShelf(7.80,-2.55,4.9,3,-PI/2,true);stockShelf(7.80,2.55,4.9,3,-PI/2,true);
 stockShelf(-5.7,-7.45,5.45,3,0,true);
 // Two front low display chests, original gift-wrap and garland atop.
 for(const x of [-5.85,5.85]){box('walnut',x,.47,5.25,2.68,.90,1.74);box('oak',x,.95,5.25,2.70,.12,1.76);box('green',x,.46,6.14,2.40,.62,.06);if(x<0){for(let i=0;i<5;i++)gift(x-1+i*.49,1.02,5.25,i%2?'red':'green',.39,.30,.49);}else{
  // Original little wooden toy train: a nod to the real boutique's railway gifts.
  for(const s of [-1,1])box('iron',x,1.06,5.25+s*.19,2.32,.044,.045);
  for(let i=0;i<9;i++)box('oak',x-1+i*.25,1.045,5.25,.09,.035,.57);
  for(let i=0;i<3;i++){const cx=x-.73+i*.71;box('walnut',cx,1.16,5.25,.65,.14,.48);box(i?'green':'wine',cx,1.36,5.25,.47,.32,.38);
   for(const a of [-1,1])for(const b of [-1,1]){rod('black',[cx+a*.19,1.12,5.25+b*.23],[cx+a*.19,1.12,5.25+b*.26],.084,9);}
   if(!i){rod('wine',[cx-.20,1.45,5.25],[cx+.13,1.45,5.25],.145,12);cylinder('gold',cx-.19,1.68,5.25,.073,.19,10);box('darkgreen',cx+.18,1.55,5.25,.18,.38,.34);}
   else for(let j=0;j<2;j++)gift(cx-.10+j*.20,1.53,5.25,i%2?'red':'green',.16,.14,.17);
  }
 }}
 // Signature evergreen tree and round crown-shaped ornament display.
 const treeX=3.7,treeZ=.5;
 cylinder('wood',treeX,.27,treeZ,.27,.52,14);cylinder('wine',treeX,.14,treeZ,1.17,.23,24);
 for(let i=0;i<9;i++){const r=1.18-i*.108,y=.62+i*.465;cylinder(i%2?'pine':'darkgreen',treeX,y+.46,treeZ,r,1.02,compact?16:22,.08);for(let j=0;j<(compact?5:8);j++){const a=j*2*PI/(compact?5:8)+i*.6;const R=r*.77;const x=treeX+R*Math.cos(a),z=treeZ+R*Math.sin(a);bauble(x,y+.05,z,['red','goldorn','silver','blue'][(i+j)%4],.088);if(j%2===0)sphere('pearl',treeX+(R+.04)*Math.cos(a+.22),y+.23,treeZ+(R+.04)*Math.sin(a+.22),.035);}}
 for(let j=0;j<5;j++){const a=j*2*PI/5;rod('gold',[treeX,5.01,treeZ],[treeX+.28*Math.cos(a),5.37,treeZ+.28*Math.sin(a)],.055,5);rod('gold',[treeX+.28*Math.cos(a),5.37,treeZ+.28*Math.sin(a)],[treeX,5.61,treeZ],.050,5);}
 sphere('goldorn',treeX,5.34,treeZ,.15,1.25);
 for(let i=0;i<7;i++){const a=i*2*PI/7,x=treeX+1.04*Math.cos(a),z=treeZ+1.04*Math.sin(a);gift(x,.25,z,i%2?'red':'green',.30,.27,.30);}
 const tx=-3.8,tz=.65;cylinder('walnut',tx,.13,tz,.88,.24,20);cylinder('wood',tx,.55,tz,.32,.74,18);cylinder('oak',tx,1.02,tz,1.33,.20,28);ring('gold',tx,1.13,tz,1.28,.042,24);
 for(let i=0;i<9;i++){const a=i*PI*2/9,x=tx+.84*Math.cos(a),z=tz+.84*Math.sin(a);bauble(x,1.13,z,['red','goldorn','blue','silver'][i%4],.14);}
 cylinder('green',tx,1.42,tz,.42,.48,18);miniatureCastle(tx,1.65,tz);
 // Exit back into the castle corridor, on camera-facing wall, sign deliberately
 // present in follow mode but removed with front wall during the overview.
 box('cream',0,2.42,8.74,3.65,4.67,.20);box('walnut',0,2.03,8.59,3.12,3.96,.14);
 for(const s of [-1,1]){box('oak',s*.76,2.04,8.50,1.42,3.82,.08);box('gold',s*.16,1.47,8.42,.07,.42,.09);}
 arch('gold',0,3.66,8.40,1.55,.82,.062,0,24);plane('boutique-exit',0,4.88,8.37,3.1,.82,0,sign('exit-corridor','CHÂTEAU','Return to castle passage'));
 // Hanging medieval iron hoops and candles, hidden in fixed cutaway along
 // with the vaulted ceiling, so the room reads like a detailed VMK diorama.
 for(const z of [-3.0,3.0]){rod('chandelierIron',[0,8.05,z],[0,6.27,z],.044);ring('chandelierIron',0,6.05,z,1.34,.058,28);ring('chandelierGold',0,5.94,z,1.20,.047,28);for(let i=0;i<10;i++){const a=i*PI/5,x=1.28*Math.cos(a),zz=z+1.28*Math.sin(a);rod('chandelierIron',[0,6.30,z],[x,6.05,zz],.029,6);cylinder('chandelierGold',x,6.05,zz,.10,.10,10);cylinder('chandelierLight',x,6.23,zz,.055,.31,8);sphere('chandelierLight',x,6.47,zz,.055,1.6);}}
 // Scoped color accents. Never illuminate any outdoor park assets.
 const nb=d.finish();const meshes=root.getChildMeshes();
 const light=(id,x,y,z,col,intensity,range)=>{const l=new B.PointLight('boutique-'+id,new B.Vector3(x,y,z),scene);l.parent=root;l.diffuse=B.Color3.FromHexString(col);l.intensity=intensity;l.range=range;l.includedOnlyMeshes=meshes;return l;};
 light('warm',0,4.4,-2.1,'#ffd8a3',1.25,16);light('glass',7,3.7,0,'#abd6fa',.72,11);light('hearth',5.65,1.25,-6.1,'#ff9c59',.55,7);
 root.metadata={authored:true,seasonal:true,yearRoundChristmas:true,staticBatches:nb,classicShop:true};root.setEnabled(false);return root;
}
