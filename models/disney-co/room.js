// Original Victorian fairground toy shop, inspired by the Paris Disney & Co.
// Official: https://www.disneylandparis.com/en-gb/shops/disneyland-park/disney-and-co
// Design history: https://www.designingdisney.com/parks/disneyland-paris/disneyland-park/main-street-usa/designing-main-street-usa-disney-co-shop/
// VMK-inspired camera uses the existing shared fixed-room cutaway renderer.
// Original modeled toys, textures, posters, and displays; no copied media.
import {disneyCoRoom} from './layout.js?v=1';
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
   mesh.material=materials[key];mesh.parent=root;mesh.isPickable=false;mesh.receiveShadows=true;if(key.startsWith("ceiling")||key.startsWith("chandelier"))mesh.metadata={classicHide:true};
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
export function buildDisneyCoRoom(scene){
 const B=BABYLON,root=new B.TransformNode('disney-co-room',scene);root.position.set(disneyCoRoom.x,0,disneyCoRoom.z);
 const compact=!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches,PI=Math.PI;
 const colors={
  cream:'#e6cf9b',ivory:'#fae8c4',plaster:'#c7ae80',wood:'#74462d',oak:'#a77443',walnut:'#4f2f26',gold:['#d2a45b',.36,.08],brass:['#e4bd68',.38,.14],iron:'#3f4145',
  red:'#af4445',burgundy:'#75313c',blue:'#45677d',navy:'#263f54',green:'#547b65',teal:'#4b8d91',pink:'#d29295',yellow:'#d8af55',white:'#f0dfbe',black:'#302b2c',
  bear:'#ba9367',bear2:'#d7b58a',bearDark:'#8e6143',muzzle:'#e9cda4',glass:['#8ebdcc',.2,.23],light:['#ffe6ae',.10,.85],amber:['#f6b45d',.13,.64],
  ceiling:'#c9aa77',ceilingTrim:'#a06b3d',chandelierGold:['#d8b56b',.25,.07],chandelierLight:['#ffe5b1',.14,.8]
 };
 const d=builder(scene,root,'disney-co-',colors),{materials,box,cylinder,sphere,rod,arch,ring,paint,plane,floor,surface}=d,{halfW:X,halfD:Z,height:H}=disneyCoRoom;
 let seed=62139;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const grain=paint('oak-grain',256,256,(c,w,h)=>{c.fillStyle='#cdb092';c.fillRect(0,0,w,h);for(let j=0;j<105;j++){const y=(j*61)%h;c.strokeStyle=j%2?'#6d4c3540':'#f6d7ad4d';c.lineWidth=j%4? .7:1.5;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.31,y+5,w*.65,y-8,w,y+2);c.stroke();}});for(const k of ['wood','oak','walnut'])materials[k].diffuseTexture=grain.diffuseTexture;
 // Diagonal Victorian maple parquet, original fairground medallion and border.
 const timber=paint('maple-parquet',1024,1024,(c,w,h)=>{c.fillStyle='#8a6349';c.fillRect(0,0,w,h);
  for(let j=0;j<15;j++)for(let i=-1;i<16;i++){const x=i*68+(j%2)*34,y=j*68,t=177+Math.floor(rnd()*45);c.fillStyle='rgb('+t+','+(t-27)+','+(t-55)+')';c.fillRect(x+1,y+1,66,66);c.strokeStyle='#744c3335';for(let k=0;k<6;k++){const q=y+5+k*11;c.beginPath();c.moveTo(x+3,q);c.bezierCurveTo(x+19,q+2,x+38,q-3,x+65,q);c.stroke();}}
  for(const m of [22,30,59,68]){c.strokeStyle=m===30||m===59?'#f0d8a1':'#6f4140';c.lineWidth=m===30?4:8;c.strokeRect(m,m,w-2*m,h-2*m);}
 });floor('maple-parquet',0,0,20,18,timber,.04);
 const rug=paint('fairground-medallion',768,768,(c,w,h)=>{c.clearRect(0,0,w,h);c.translate(w/2,h/2);for(const [r,col] of [[375,'#72373a'],[358,'#d5b16c'],[341,'#345d72'],[324,'#b79660'],[303,'#d3b982'],[285,'#7e4544']]){c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,PI*2);c.fill();}
  for(let i=0;i<14;i++){c.save();c.rotate(i*PI/7);c.fillStyle=i%2?'#e0c78d':'#4e7182';c.beginPath();c.moveTo(0,-279);c.quadraticCurveTo(45,-170,0,-65);c.quadraticCurveTo(-45,-170,0,-279);c.fill();c.restore();}
  c.fillStyle='#c9a763';c.beginPath();c.arc(0,0,65,0,2*PI);c.fill();c.fillStyle='#f3deb1';c.beginPath();for(let i=0;i<12;i++){const a=i*PI/6,r=i%2?24:58;c.lineTo(r*Math.cos(a),r*Math.sin(a));}c.fill();
 });rug.diffuseTexture.hasAlpha=true;rug.useAlphaFromDiffuseTexture=true;floor('country-fair-floor-medallion',0,3.55,5.2,5.2,rug,.058);
 // Victorian wainscoting and richly trimmed cream walls.
 for(const side of [-1,1]){
  box('plaster',side*X,H/2,0,.28,H,2*Z);box('plaster',0,H/2,side*Z,2*X,H,.28);
  box('wood',side*(X-.20),.65,0,.17,1.3,2*Z);box('wood',0,.65,side*(Z-.20),2*X,1.3,.17);
  for(const y of [.15,1.30,4.86,6.98,7.43]){box('oak',side*(X-.28),y,0,.22,.14,2*Z);box('oak',0,y,side*(Z-.28),2*X,.14,.22);box('gold',side*(X-.41),y+.07,0,.035,.035,2*Z);box('gold',0,y+.07,side*(Z-.41),2*X,.035,.035);}
  for(const z of [-6.6,-3.3,0,3.3,6.6]){box('cream',side*(X-.34),3.86,z,.25,5.15,.30);box('oak',side*(X-.48),1.6,z,.25,.34,.46);box('gold',side*(X-.48),6.37,z,.25,.37,.50);}
 }
 box('ceiling',0,H+.06,0,2*X,.14,2*Z);for(const x of [-6,0,6])box('ceilingTrim',x,H-.17,0,.22,.27,2*Z);for(const z of [-6,-2,2,6])box('ceilingTrim',0,H-.16,z,2*X,.25,.20);
 // Original American stained-glass picture windows; alternating fairground
 // starburst and fan motif, as in Paris's American country-fair decor.
 const glass=paint('american-fairground-glass',512,512,(c,w,h)=>{c.fillStyle='#658f9e';c.fillRect(0,0,w,h);c.strokeStyle='#5f5142';c.lineWidth=4;for(let j=0;j<7;j++)for(let i=0;i<7;i++){const x=i*73,y=j*73;c.fillStyle=['#d5bc74','#a95659','#6f9a9a','#597887'][(i+j*3)%4];c.beginPath();c.moveTo(x+36,y);c.lineTo(x+72,y+36);c.lineTo(x+36,y+73);c.lineTo(x,y+36);c.closePath();c.fill();c.stroke();}
  c.fillStyle='#d6bc76';c.beginPath();c.arc(256,255,143,0,PI*2);c.fill();for(let i=0;i<12;i++){const a=i*PI/6;c.fillStyle=i%2?'#a55759':'#557f94';c.beginPath();c.moveTo(256,255);c.lineTo(256+135*Math.cos(a),255+135*Math.sin(a));c.lineTo(256+135*Math.cos(a+PI/6),255+135*Math.sin(a+PI/6));c.closePath();c.fill();c.stroke();}c.fillStyle='#f2cf80';c.beginPath();c.arc(256,255,44,0,PI*2);c.fill();c.strokeStyle='#d3ba78';c.lineWidth=12;c.strokeRect(9,9,w-18,h-18);});glass.emissiveColor=B.Color3.FromHexString('#4e5553');
 for(const z of [-5.35,0,5.35]){box('wood',9.67,4.15,z,.13,2.90,3.78);plane('american-leaded-window',9.55,4.15,z,3.55,2.68,-PI/2,glass);box('oak',9.48,4.14,z,.08,2.69,.07);box('oak',9.48,4.14,z,.09,.08,3.55);box('gold',9.48,2.78,z,.22,.10,3.80);}
 for(const x of [-5.7,5.7]){box('wood',x,4.27,8.72,4.6,2.62,.13);plane('entry-fan-window',x,4.27,8.60,4.36,2.39,0,glass);}
 // Vintage posters, original drawings rather than outside imagery.
 function poster(i){return paint('poster-'+i,256,384,(c,w,h)=>{c.fillStyle='#dfbd83';c.fillRect(0,0,w,h);c.strokeStyle='#77513c';c.lineWidth=6;c.strokeRect(8,8,w-16,h-16);c.textAlign='center';c.fillStyle='#71473a';c.font='bold 27px Georgia';c.fillText(['PIKE COUNTY','THE GREAT','THE TOY PARADE'][i],128,49,222);c.font='bold 35px Georgia';c.fillText(['FAIR','BALLOON','CIRCUS'][i],128,88,222);c.fillStyle=['#496b78','#ad5351','#68866b'][i];c.fillRect(24,107,208,206);
  if(i===0){for(let k=0;k<6;k++){const x=53+k*29;c.fillStyle=k%2?'#e7c98a':'#b04d4b';c.beginPath();c.moveTo(x,150);c.lineTo(x+13,120);c.lineTo(x+30,150);c.lineTo(x+30,252);c.lineTo(x,252);c.fill();}c.fillStyle='#ead2a2';c.fillRect(36,249,182,13);}
  if(i===1){for(let k=0;k<6;k++){c.fillStyle=k%2?'#c16656':'#e9c57c';c.beginPath();c.ellipse(83+k*18,191,21,64,0,0,PI*2);c.fill();}c.strokeStyle='#493b38';c.lineWidth=3;c.beginPath();c.moveTo(86,243);c.lineTo(115,276);c.moveTo(170,243);c.lineTo(141,276);c.stroke();c.fillStyle='#815139';c.fillRect(111,273,34,29);}
  if(i===2){for(let k=0;k<5;k++){const x=50+k*39;c.fillStyle=k%2?'#e3c59a':'#925b43';c.beginPath();c.arc(x,174,15,0,PI*2);c.fill();c.fillRect(x-11,191,22,62);c.fillStyle='#a74446';c.fillRect(x-9,212,18,8);}}
  c.fillStyle='#71473a';c.font='italic 19px Georgia';c.fillText('A day of wonders',128,350);});}
 for(const [i,z] of [-5,0,5].entries()){box('wood',-9.70,3.52,z,.09,2.90,1.96);plane('original-poster',-9.60,3.52,z,1.80,2.68,PI/2,poster(i));}
 const sign=(name,title,sub,bg='#34566f')=>paint(name,512,192,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle='#dbb66f';c.lineWidth=6;c.strokeRect(8,8,w-16,h-16);c.lineWidth=2;c.strokeRect(19,19,w-38,h-38);c.fillStyle='#ffedbd';c.textAlign='center';c.textBaseline='middle';c.font='bold 44px Georgia';c.fillText(title,w/2,68,w-45);c.font='italic 24px Georgia';c.fillText(sub,w/2,133,w-45);});
 // The real Pike County Fair arch, reinterpreted with hand-painted starbursts.
 const archZ=-8.62;
 for(const s of [-1,1]){box('red',s*3.1,3.7,archZ,.27,5.1,.28);box('cream',s*3.1,1.25,archZ,.45,.25,.42);box('gold',s*3.1,5.68,archZ,.43,.25,.42);}
 arch('red',0,5.62,archZ,3.1,1.05,.15,0,32);arch('gold',0,5.62,archZ+.13,3.10,1.05,.052,0,32);
 for(let i=0;i<20;i++){const a=i*PI/19;const x=3.10*Math.cos(a),y=5.62+1.05*Math.sin(a);sphere(i%2?'light':'gold',x,y,archZ+.21,.074);}
 plane('county-fair-sign',0,5.45,-8.49,5.95,1.26,PI,sign('county-fair','PIKE COUNTY FAIR','DISNEY & CO. · TOYS & NOVELTIES','#8a3b3d'));
 // Ornate band organ facade at back-left; decorative pipes and artwork only.
 const ox=-5.7,oz=-7.35;
 box('walnut',ox,1.95,oz,5.36,3.82,1.61);box('red',ox,2.05,oz+.83,5.17,3.46,.10);box('gold',ox,3.89,oz+.76,5.44,.15,.20);
 for(const s of [-1,1]){box('gold',ox+s*2.20,2.10,oz+.94,.18,3.44,.11);box('teal',ox+s*1.60,1.95,oz+.94,.82,2.76,.10);arch('gold',ox+s*1.60,2.92,oz+1.03,.40,.41,.046,0,14);for(const q of [-.17,0,.17])cylinder('brass',ox+s*1.60+q,2.00,oz+1.02,.055,1.32+(.17-Math.abs(q))*2,12);}
 box('navy',ox,2.24,oz+.93,2.26,2.62,.09);arch('gold',ox,3.19,oz+1.04,1.14,.64,.055,0,24);
 for(let j=0;j<13;j++){const x=ox-1+j*.166,h=1.6+.65*Math.sin(j*PI/12);cylinder('brass',x,1.28+h*.5,oz+1.04,.066,h,10);box('black',x,1.39,oz+1.115,.090,.066,.035);}
 for(let j=0;j<8;j++){const x=ox-2.15+j*.61;box('ivory',x,.75,oz+.94,.47,.40,.15);box('red',x,.75,oz+1.03,.36,.28,.06);sphere('gold',x,.75,oz+1.08,.052);}
 plane('band-organ-name',ox,4.29,oz+.94,3.56,.79,PI,sign('organ','THE FAIRGROUND ORGAN','A century of mechanical wonders','#3b5c70'));
 // Charlie's ticket booth counter in the centre, striped cornice and brass trim.
 const cz=-3.55;box('walnut',0,.60,cz,5.29,1.18,1.38);box('oak',0,1.25,cz,5.3,.14,1.40);
 for(let j=0;j<5;j++){const x=-2.07+j*1.035;box('red',x,.58,cz+.71,.91,.83,.09);box('gold',x,.58,cz+.76,.77,.67,.028);box('cream',x,.58,cz+.78,.68,.56,.035);arch('gold',x,.70,cz+.81,.26,.17,.025,0,12);}
 box('brass',-1.60,1.46,cz,.60,.27,.42);box('navy',-1.60,1.65,cz,.40,.12,.26);box('blue',.65,1.41,cz,1.58,.18,.63);for(let j=0;j<5;j++){sphere('gold',.11+j*.27,1.54,cz+.10,.084);sphere(['red','teal','pink','blue','green'][j],.11+j*.27,1.60,cz+.10,.058);}
 // Authored little toy figures and merchandise instead of copied characters.
 function teddy(x,y,z,k='bear',scale=1){
  sphere(k,x,y+.19*scale,z,.16*scale,1.19);sphere(k,x,y+.48*scale,z,.145*scale);
  for(const s of [-1,1]){sphere(k,x+s*.108*scale,y+.59*scale,z,.065*scale);sphere('muzzle',x+s*.11*scale,y+.59*scale,z+.027*scale,.042*scale);sphere(k,x+s*.15*scale,y+.25*scale,z,.078*scale,1.30);sphere(k,x+s*.103*scale,y+.077*scale,z+.045*scale,.093*scale,.85);sphere('black',x+s*.053*scale,y+.51*scale,z+.128*scale,.023*scale);}
  sphere('muzzle',x,y+.445*scale,z+.128*scale,.068*scale,.68);sphere('black',x,y+.465*scale,z+.183*scale,.028*scale,.70);box('red',x,y+.36*scale,z+.12*scale,.15*scale,.052*scale,.04*scale);
 }
 function packageToy(x,y,z,k='red'){box(k,x,y+.14,z,.32,.28,.29);box('gold',x,y+.14,z,.040,.29,.30);box('gold',x,y+.289,z,.32,.018,.047);sphere('gold',x-.04,y+.31,z,.045,.55);sphere('gold',x+.04,y+.31,z,.045,.55);}
 function doll(x,y,z,k){cylinder(k,x,y+.16,z,.16,.31,12,.48);sphere('muzzle',x,y+.41,z,.103);sphere('bearDark',x,y+.48,z,.104,.62);for(const s of [-1,1])rod('muzzle',[x+s*.06,y+.32,z],[x+s*.15,y+.23,z],.025,6);}
 function toyTrain(x,y,z,k){box('walnut',x,y+.04,z,.37,.08,.24);rod(k,[x-.10,y+.15,z],[x+.1,y+.15,z],.105,10);box('green',x+.13,y+.22,z,.14,.26,.20);cylinder('iron',x-.1,y+.29,z,.055,.13,10);for(const s of [-1,1])for(const q of [-.105,.105])rod('black',[x+q,y+.068,z+s*.105],[x+q,y+.068,z+s*.125],.055,8);}
 // Carnivalesque shelves with scalloped canopies and color-coded toy rows.
 function shelf(x,z,w,high,yaw){
  const C=Math.cos(yaw),S=Math.sin(yaw),P=(u,y,v)=>[x+u*C+v*S,y,z-u*S+v*C],bb=(k,u,y,v,W,H,D)=>box(k,...P(u,y,v),W,H,D,yaw);
  const Hh=high?3.08:1.32,levels=high?3:2;bb('walnut',0,Hh*.5,-.32,w,Hh,.26);bb('wood',0,.16,0,w,.26,1.16);
  for(const s of [-1,1]){bb('red',s*(w/2-.07),Hh*.5,0,.14,Hh,1.14);bb('gold',s*(w/2-.07),Hh*.5,.59,.035,Hh,.05);}
  for(let j=0;j<levels;j++){const y=.36+j*(high?.86:.53);bb('oak',0,y,0,w,.12,1.15);bb('gold',0,y+.06,.60,w,.038,.056);
   for(let i=0;i<Math.floor(w/.58);i++){const at=P(-w/2+.34+i*.57,y+.067,.18),k=['red','blue','pink','green','yellow'][(i+j)%5];if(j===0)packageToy(...at,k);else if(j===1&&high)teddy(...at,i%3?'bear':'bear2',.86);else if(i%2===0)doll(...at,k);else toyTrain(...at,k);}
  }
  bb('cream',0,Hh+.02,0,w,.13,1.17);bb('gold',0,Hh+.09,.58,w,.050,.075);
  if(high){for(let j=0;j<Math.ceil(w/.35);j++){const u=-w/2+.17+j*.35;bb(j%2?'cream':'red',u,Hh+.25,.43,.34,.32,.39);sphere(j%2?'cream':'red',...P(u,Hh+.10,.63),.16,.43);}}
  else for(let j=0;j<Math.floor(w/.80);j++){const at=P(-w/2+.43+j*.78,Hh+.10,0);if(j%2===0)teddy(...at,'bear2',.78);else toyTrain(...at,'red');}
 }
 shelf(-7.85,-2.55,4.84,false,PI/2);shelf(-7.85,2.55,4.84,false,PI/2);
 shelf(7.80,-2.55,4.86,true,-PI/2);shelf(7.80,2.55,4.86,true,-PI/2);shelf(5.8,-7.35,5.20,true,0);
 // Decorative funhouse mirrors mounted high on side walls, original gilded frames.
 for(const z of [-2.65,2.65]){box('wood',-9.46,2.64,z,.16,1.99,.70);box('glass',-9.35,2.64,z,.09,1.76,.55);rod('gold',[-9.25,1.81,z-.24],[-9.25,3.47,z-.24],.04);rod('gold',[-9.25,1.81,z+.24],[-9.25,3.47,z+.24],.04);}
 // Freestanding vintage circus wagons display toys and costume boxes.
 function wagon(x,z,variant){box('walnut',x,.32,z,2.66,.58,1.75);box(variant?'teal':'red',x,.82,z,2.58,.72,1.67);box('cream',x,1.19,z,2.68,.10,1.75);
  for(const s of [-1,1])for(const a of [-1,1]){const xx=x+s*.87,zz=z+a*.87;rod('black',[xx,.36,zz-.075],[xx,.36,zz+.075],.31,14);rod('gold',[xx,.36,zz-.09],[xx,.36,zz+.09],.095,10);for(let i=0;i<6;i++){const t=i*PI/3;rod('gold',[xx,.36,zz+a*.10],[xx+.23*Math.cos(t),.36+.23*Math.sin(t),zz+a*.10],.020,5);}}
  for(let i=0;i<4;i++){const xx=x-.97+i*.64;if(variant)doll(xx,1.25,z,['pink','blue','cream','green'][i]);else teddy(xx,1.25,z,i%2?'bear2':'bear',.92);}
  box('gold',x,.83,z+.84,2.26,.48,.055);box('red',x,.83,z+.88,2.11,.34,.035);
 }
 wagon(-5.85,5.40,false);wagon(5.85,5.40,true);
 // Spinning-carousel-inspired (static) circular display, horses and bunting.
 const cx=-3.8,cz2=.55;cylinder('walnut',cx,.12,cz2,1.32,.22,28);cylinder('red',cx,.57,cz2,.35,.74,16);cylinder('cream',cx,1.02,cz2,1.37,.16,28);ring('gold',cx,1.11,cz2,1.32,.046,28);
 for(let j=0;j<6;j++){const a=j*PI/3,x=cx+.87*Math.cos(a),z=cz2+.87*Math.sin(a);teddy(x,1.12,z,j%2?'bear2':'bear',1.02);}
 // Air balloon is the unmistakable Paris signature. It hangs over a
 // collidable toy island, never intersecting the central walking route.
 const bx=3.7,bz=.45;
 cylinder('walnut',bx,.12,bz,1.46,.23,28);cylinder('teal',bx,.55,bz,.40,.73,16);cylinder('cream',bx,1.03,bz,1.47,.18,28);ring('gold',bx,1.15,bz,1.42,.046,28);
 for(let j=0;j<8;j++){const a=j*PI/4,x=bx+1.02*Math.cos(a),z=bz+1.02*Math.sin(a);packageToy(x,1.16,z,['red','blue','green','pink'][j%4]);}
 // Stripe panels share material batches, stitched seams and a real wicker gondola.
 const N=compact?12:18,K=compact?12:16,ballY=5.53,rad=1.40,ry=1.58;
 for(let i=0;i<N;i++){const a=i*2*PI/N,b=(i+1)*2*PI/N,k=i%2?'cream':'red';surface(k,5,K,(u,v)=>{const theta=a+(b-a)*u,t=PI*.10+v*PI*.88,R=rad*Math.sin(t);return [bx+R*Math.cos(theta),ballY+ry*Math.cos(t),bz+R*Math.sin(theta)];});
  for(let j=0;j<K;j++){const p=t=>[bx+(rad+.008)*Math.sin(t)*Math.cos(a),ballY+ry*Math.cos(t),bz+(rad+.008)*Math.sin(t)*Math.sin(a)],t0=PI*.1+j*PI*.88/K,t1=PI*.1+(j+1)*PI*.88/K;rod('gold',p(t0),p(t1),.009,5);}
 }
 materials.red.backFaceCulling=false;materials.cream.backFaceCulling=false;
 ring('gold',bx,ballY-ry*.95,bz,.42,.044,20);ring('gold',bx,ballY+ry*.91,bz,.49,.034,20);cylinder('gold',bx,ballY+ry*.952,bz,.438,.035,22);
 const basketY=3.10;box('oak',bx,basketY,bz,1.00,.58,.80);box('walnut',bx,basketY+.33,bz,1.07,.12,.89);for(const s of [-1,1]){for(let j=0;j<7;j++)box('gold',bx+s*.51,basketY-.21+j*.067,bz,.026,.016,.79);for(let j=0;j<5;j++)box('gold',bx-.43+j*.21,basketY,bz+s*.40,.021,.57,.019);}
 for(const s of [-1,1])for(const t of [-1,1])rod('iron',[bx+s*.47,basketY+.38,bz+t*.36],[bx+s*.27,ballY-ry*.97,bz+t*.27],.024,6);
 // Three original toy animals peer over the basket rim (not copied film designs).
 teddy(bx-.28,basketY+.24,bz+.08,'bear2',.76);teddy(bx+.25,basketY+.24,bz+.06,'bearDark',.76);doll(bx,basketY+.25,bz-.19,'blue');
 rod('ceilingTrim',[bx,H-.12,bz],[bx,ballY+ry,bz],.028);
 // Festive star bunting and hanging lanterns; those overhead batches vanish
 // in cutaway to leave the original balloon on its visible display pedestal.
 for(const z of [-4.8,4.8]){
  for(let j=0;j<20;j++){const x=-8.8+j*.92,Q=-8.8+(j+1)*.92,y=6.35-.40*Math.sin((x+9)/18*PI),Y=6.35-.40*Math.sin((Q+9)/18*PI);rod('ceilingTrim',[x,y,z],[Q,Y,z],.018,5);
   surface('ceiling',2,2,(u,v)=>[x+.14+.43*u, y-v*.35*(1-Math.abs(u-.5)*1.8),z]);}
 }
 for(const [x,z] of [[-4.8,-2.2],[4.9,-3.7],[-4.8,4.0]]){
  rod('chandelierGold',[x,H-.20,z],[x,6.13,z],.035,6);ring('chandelierGold',x,5.84,z,.64,.047,20);for(let i=0;i<6;i++){const a=i*PI/3,xx=x+.62*Math.cos(a),zz=z+.62*Math.sin(a);rod('chandelierGold',[x,6.16,z],[xx,5.84,zz],.027);sphere('chandelierLight',xx,6.03,zz,.12,1.16);}
 }
 // Main Street exit: gilded stained-glass double doors and exit sign.
 box('wood',0,2.29,8.70,3.60,4.50,.16);for(const s of [-1,1]){box('oak',s*.78,2.25,8.59,1.45,4.19,.10);plane('exit-glazed-door',s*.78,2.86,8.50,1.24,2.02,0,glass);box('gold',s*.14,1.30,8.44,.06,.39,.09);}
 plane('main-street-exit',0,5.0,8.48,3.45,.98,0,sign('exit','MAIN STREET','Return to the park'));
 const batches=d.finish(),meshes=root.getChildMeshes();
 const lamp=(id,x,y,z,col,intensity,range)=>{const l=new B.PointLight('disney-co-'+id,new B.Vector3(x,y,z),scene);l.parent=root;l.diffuse=B.Color3.FromHexString(col);l.intensity=intensity;l.range=range;l.includedOnlyMeshes=meshes;};
 lamp('counter',0,4.8,-1.6,'#ffd9a3',1.15,16);lamp('window',7,4.25,0,'#bfdcf3',.72,12);lamp('organ',-5.7,4.7,-5.2,'#ffe2a0',.58,10);
 root.metadata={authored:true,classicShop:true,parisToyShop:true,balloon:true,bandOrgan:true,staticBatches:batches};root.setEnabled(false);return root;
}
