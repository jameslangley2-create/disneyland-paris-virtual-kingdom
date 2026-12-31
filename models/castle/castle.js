// Original procedural interpretation of Le Chateau de la Belle au Bois
// Dormant, Paris. Architecture, stone/slate textures and stained glass are
// authored directly; no copied photographs, meshes or media.
import {castleHall} from "./ground-layout.js?v=hall1";
export const castleExteriorLayout=Object.freeze({x:0,z:-77,halfW:16,zMin:-91.2,zMax:-69.5,frontZ:-69.5,portal:Object.freeze({x:0,z:-69.5}),height:43.3});
export function buildParisCastle(scene,shadows,{tourReady=false,walkThrough=false,boutiqueReady=false}={}){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,root=new B.TransformNode('paris-sleeping-beauty-castle',scene),compact=!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches;
 const groups=new Map(),mats={},cc=new Map(),cyls=new Map(),unit=B.VertexData.CreateBox({size:1}),sphere=B.VertexData.CreateSphere({diameter:1,segments:compact?5:8}),zero=Q.Identity(),Y=B.Axis.Y;
 const cream='#ead8b5',ivory='#f2e4c7',gold='#c9a056',pink='#d9a09f',lightPink='#e6b8ad',deepPink='#be8580',gray='#a9a59b',darkGray='#888d8a',slate='#345e72',blue='#376a83',royal='#315773',shade='#655b52';
 let seed=424097;function rnd(){return ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);}
 function mat(k,t=null,em=null){const m=new B.StandardMaterial('paris-castle-'+k,scene);m.diffuseColor.set(1,1,1);m.specularColor.set(.055,.055,.055);if(k==='gold'||k==='glass'||k==='metal'){m.specularColor.set(.34,.31,.22);m.specularPower=54;}if(t)m.diffuseTexture=t;if(em)m.emissiveColor.set(...em);mats[k]=m;return m;}
 function tex(kind,n=256){const t=new B.DynamicTexture('castle-original-'+kind,n,scene,true),c=t.getContext();c.fillStyle='#e6dfd1';c.fillRect(0,0,n,n);
  if(kind==='ashlar'||kind==='pinkAshlar'){
   c.fillStyle=kind==='ashlar'?'#b8b5aa':'#d6c7bc';c.fillRect(0,0,n,n);const rows=kind==='ashlar'?12:14,dy=n/rows,dx=n/7;
   for(let j=0;j<rows;j++)for(let i=-1;i<7;i++){const x=i*dx+(j%2)*dx*.50,y=j*dy,l=kind==='ashlar'?Math.floor(198+rnd()*49):Math.floor(221+rnd()*27);c.fillStyle='rgb('+l+','+(l-1)+','+(l-4)+')';c.fillRect(x+1,y+1,dx-2,dy-2);c.fillStyle='rgba(255,254,244,.28)';c.fillRect(x+2,y+2,dx-4,1.1);c.fillStyle='rgba(80,75,70,.17)';c.fillRect(x+2,y+dy-3,dx-4,1.2);for(let q=0;q<3;q++){c.fillStyle='rgba(93,88,81,.09)';c.fillRect(x+2+rnd()*(dx-4),y+2+rnd()*(dy-4),1+rnd()*3,1+rnd());}}
  }else if(kind==='slate'||kind==='diamondSlate'){
   c.fillStyle='#a6adb0';c.fillRect(0,0,n,n);const rows=13,dy=n/rows,dx=n/8;
   for(let j=0;j<rows;j++)for(let i=-1;i<8;i++){const x=i*dx+(j%2)*dx*.5,y=j*dy,l=182+Math.floor(rnd()*52);c.fillStyle='rgb('+l+','+(l+2)+','+(l+3)+')';c.beginPath();c.moveTo(x+1,y+1);c.lineTo(x+dx-1,y+1);c.lineTo(x+dx-1,y+dy*.68);c.quadraticCurveTo(x+dx*.5,y+dy+2,x+1,y+dy*.68);c.closePath();c.fill();c.strokeStyle='rgba(45,53,61,.21)';c.lineWidth=.8;c.stroke();c.fillStyle='rgba(243,247,248,.18)';c.fillRect(x+3,y+2,dx-6,.9);}
   if(kind==='diamondSlate'){c.strokeStyle='rgba(225,210,164,.35)';c.lineWidth=2;for(let x=-n;x<n*2;x+=n/4){c.beginPath();c.moveTo(x,0);c.lineTo(x+n,n);c.stroke();c.beginPath();c.moveTo(x+n,0);c.lineTo(x,n);c.stroke();}}
  }else if(kind==='limestone'){c.fillStyle='#e1ded3';c.fillRect(0,0,n,n);for(let i=0;i<1600;i++){const l=155+rnd()*90;c.fillStyle='rgba('+l+','+l+','+(l-4)+',.10)';c.fillRect(rnd()*n,rnd()*n,1+rnd()*2.5,1+rnd()*1.8);}}
  else if(kind==='wood'){c.fillStyle='#d4c9b5';c.fillRect(0,0,n,n);for(let x=0;x<n;x+=4){c.strokeStyle='rgba(74,46,28,'+(.045+rnd()*.12)+')';c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+2,n*.35,x-3,n*.59,x+1,n);c.stroke();}for(let x=0;x<n;x+=n/7){c.fillStyle='rgba(50,33,23,.23)';c.fillRect(x,0,1.3,n);}}
  else if(kind==='rock'){c.fillStyle='#c0c1b8';c.fillRect(0,0,n,n);for(let i=0;i<1100;i++){let l=148+rnd()*93;c.fillStyle='rgba('+l+','+(l-3)+','+(l-7)+',.13)';c.fillRect(rnd()*n,rnd()*n,1+rnd()*5,1+rnd()*3);}for(let i=0;i<23;i++){const x=rnd()*n,y=rnd()*n;c.strokeStyle='rgba(58,62,53,.12)';c.lineWidth=.8;c.beginPath();c.moveTo(x,0);c.lineTo(x+7,y);c.lineTo(x-3,n);c.stroke();}
   // Muted consistent rock strata integrate the retained adjacent crags
   // with the bespoke dragon grotto and soften their otherwise bare faces.
   // Deterministic curves consume no random samples used by the architecture.
   for(let j=0;j<18;j++){const y=j*n/18;c.beginPath();c.moveTo(0,y);for(let i=1;i<=12;i++)c.lineTo(i*n/12,y+n*.012*Math.sin(i*.78+j*.6));c.strokeStyle=j%4===0?'rgba(57,69,58,.19)':'rgba(82,92,73,.09)';c.lineWidth=j%4===0?1.4:.65;c.stroke();c.beginPath();c.moveTo(0,y+2);for(let i=1;i<=12;i++)c.lineTo(i*n/12,y+2+n*.012*Math.sin(i*.78+j*.6));c.strokeStyle='rgba(245,233,208,.14)';c.lineWidth=.8;c.stroke();}
  }
  t.update();t.wrapU=B.Texture.WRAP_ADDRESSMODE;t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=compact?2:4;return t;
 }
 mat('stone',tex('ashlar',512));mat('pink',tex('pinkAshlar',256));mat('trim',tex('limestone',128));mat('roof',tex('slate',512));mat('roofPattern',tex('diamondSlate',512));mat('plain');mat('metal');mat('gold');mat('wood',tex('wood',128));mat('rock',tex('rock',256));mat('lamp',null,[.38,.26,.11]);
 // Rich original geometric rosette and abstract lancet art (no copied story
 // illustrations). Single atlas with leaded jewel panes, gold center and
 // dark blue/purple envelope. Textures used only on clipped window geometry.
 const aw=compact?512:1024,ah=aw,atlas=new B.DynamicTexture('castle-original-stained-glass',{width:aw,height:ah},scene,true),a=atlas.getContext();
 a.fillStyle='#273e4d';a.fillRect(0,0,aw,ah);a.save();a.scale(aw/512,ah/512);
 function ep(x,y,rx,ry,fill,stroke='#665747',sw=2){a.fillStyle=fill;a.beginPath();a.ellipse(x,y,rx,ry,0,0,Math.PI*2);a.fill();if(stroke){a.lineWidth=sw;a.strokeStyle=stroke;a.stroke();}}
 function poly2(p,fill){a.beginPath();a.moveTo(...p[0]);for(const q of p.slice(1))a.lineTo(...q);a.closePath();a.fillStyle=fill;a.fill();a.strokeStyle='#524c46';a.lineWidth=2;a.stroke();}
 const colors=['#b15459','#557f95','#caa15f','#5169a1','#6f8d77','#ae7791','#d7b775','#5b8c9b'];
 // Upper-left: richly colored rose. Lower-left: repeating lancet panes.
 ep(128,128,121,121,'#243e5a','#b4985f',5);
 for(let j=0;j<16;j++){const t=j*Math.PI/8,ux=Math.cos(t),uy=Math.sin(t),px=128+91*ux,py=128+91*uy;ep(px,py,14,14,colors[j%8]);const p=[[128+30*ux,128+30*uy],[128+64*Math.cos(t-.15),128+64*Math.sin(t-.15)],[128+90*ux,128+90*uy],[128+64*Math.cos(t+.15),128+64*Math.sin(t+.15)]];poly2(p,colors[(j+3)%8]);}
 for(let j=0;j<8;j++){const t=j*Math.PI/4,px=128+38*Math.cos(t),py=128+38*Math.sin(t);ep(px,py,13,17,colors[(j+2)%8]);}
 ep(128,128,27,27,'#b78b51','#d9ba7c',3);ep(128,128,12,12,'#f0c880','#644d4a',2);
 a.fillStyle='#455e72';a.fillRect(0,256,256,256);
 for(let j=0;j<7;j++)for(let i=0;i<5;i++){const x=i*52,y=256+j*38;poly2([[x+26,y],[x+52,y+19],[x+26,y+38],[x,y+19]],colors[(i*3+j*5)%8]);}
 a.strokeStyle='#d0b47b';a.lineWidth=4;for(const x of [68,128,188]){a.beginPath();a.moveTo(x,256);a.lineTo(x,512);a.stroke();}
 // Upper-right medallion (cooler sapphire), lower-right muted atmospheric
 // chapel glazing. All are original geometric arrangements.
 a.fillStyle='#2d4661';a.fillRect(256,0,256,256);ep(384,128,115,115,'#334d78','#bd9c65',6);
 for(let j=0;j<12;j++){const t=j*Math.PI/6;ep(384+79*Math.cos(t),128+79*Math.sin(t),16,16,colors[(j+1)%8]);}ep(384,128,44,44,'#4e6d91','#e1c182',4);ep(384,128,19,19,'#c59158');
 a.fillStyle='#607e8c';a.fillRect(256,256,256,256);for(let j=0;j<8;j++)for(let i=0;i<6;i++)poly2([[256+i*44,256+j*33],[298+i*44,256+j*33],[298+i*44,288+j*33],[256+i*44,288+j*33]],colors[(j*5+i*3+1)%8]);
 a.restore();atlas.update();atlas.anisotropicFilteringLevel=compact?2:4;mat('glass',atlas,[.12,.09,.075]);
 const color=c=>{if(!cc.has(c))cc.set(c,B.Color3.FromHexString(c));return cc.get(c);};
 const bucket=k=>{if(!groups.has(k))groups.set(k,{p:[],n:[],uv:[],c:[],i:[]});return groups.get(k);};
 const p=new V(),n=new V(),out=new V(),matrix=new B.Matrix();
 function append(k,src,at,sc,q,hue,uvScale=1,cylinder=false){const b=bucket(k),start=b.p.length/3,rot=B.Matrix.FromQuaternionToRef(q,matrix),col=color(hue);
  for(let j=0;j<src.positions.length;j+=3){p.set(src.positions[j]*sc[0],src.positions[j+1]*sc[1],src.positions[j+2]*sc[2]);V.TransformCoordinatesToRef(p,rot,out);const x=out.x+at[0],y=out.y+at[1],z=out.z+at[2];b.p.push(x,y,z);n.set(src.normals[j]/sc[0],src.normals[j+1]/sc[1],src.normals[j+2]/sc[2]);V.TransformNormalToRef(n,rot,out);out.normalize();b.n.push(out.x,out.y,out.z);
   if(['stone','pink','trim','rock','wood'].includes(k)){
    const uScale=k==='stone'?2.3:k==='pink'?3.0:k==='wood'?1.5:2.8,vScale=k==='stone'?2.1:k==='pink'?2.5:2.8;
    // Cylinder side UVs must follow the continuous circumference. Per-vertex
    // switching between world axes creates diagonal wedge-shaped seams.
    if(cylinder&&Math.abs(src.normals[j+1])<.75&&src.uvs){b.uv.push(src.uvs[j/3*2]*Math.PI*(sc[0]+sc[2])*.5/uScale,src.uvs[j/3*2+1]*sc[1]/vScale);}
    else {const ax=Math.abs(out.x),ay=Math.abs(out.y),az=Math.abs(out.z),U=ax>ay&&ax>az?z:x,W=ay>ax&&ay>az?z:y;b.uv.push(U/uScale,W/vScale);}
   }
   else b.uv.push((src.uvs?.[j/3*2]??0)*uvScale,(src.uvs?.[j/3*2+1]??0)*uvScale);
   b.c.push(col.r,col.g,col.b,1);
  }for(const i of src.indices)b.i.push(start+i);
 }
 function box(k,hue,x,y,z,w,h,d,yaw=0){append(k,unit,[x,y,z],[w,h,d],yaw?Q.RotationAxis(Y,yaw):zero,hue);}
 function cyl(k,hue,x,y,z,r,h,n=20,top=1,rz=1){const key=n+'/'+top;if(!cyls.has(key))cyls.set(key,B.VertexData.CreateCylinder({height:1,diameterBottom:1,diameterTop:top,tessellation:n}));append(k,cyls.get(key),[x,y,z],[2*r,h,2*r*rz],zero,hue,1,true);}
 function ball(k,hue,x,y,z,rx,ry=rx,rz=rx){append(k,sphere,[x,y,z],[2*rx,2*ry,2*rz],zero,hue);}
 function rod(k,hue,a,b,r=.04,n=6){const A=V.FromArray(a),D=V.FromArray(b).subtract(A),l=D.length();if(l<.0005)return;const key=n+'/1';if(!cyls.has(key))cyls.set(key,B.VertexData.CreateCylinder({height:1,diameter:1,tessellation:n}));append(k,cyls.get(key),A.add(D.scale(.5)).asArray(),[2*r,l,2*r],Q.FromUnitVectorsToRef(V.Up(),D.normalizeToNew(),new Q()),hue);}
 function quad(k,hue,points,uvs=null){const b=bucket(k),start=b.p.length/3,col=color(hue),a=V.FromArray(points[0]),norm=V.Cross(V.FromArray(points[2]).subtract(a),V.FromArray(points[1]).subtract(a)).normalize();
  for(let j=0;j<4;j++){b.p.push(...points[j]);b.n.push(norm.x,norm.y,norm.z);if(uvs)b.uv.push(...uvs[j]);else{const [x,y,z]=points[j];b.uv.push((Math.abs(norm.x)>.65?z:x)/2.6,(Math.abs(norm.y)>.65?z:y)/2.3);}b.c.push(col.r,col.g,col.b,1);}b.i.push(start,start+1,start+2,start,start+2,start+3);}
 function polygon(k,hue,pts,z,region=[0,0,1,1],face=1){const b=bucket(k),start=b.p.length/3,C=color(hue),xmin=Math.min(...pts.map(p=>p[0])),xmax=Math.max(...pts.map(p=>p[0])),ymin=Math.min(...pts.map(p=>p[1])),ymax=Math.max(...pts.map(p=>p[1]));for(const [x,y] of pts){b.p.push(x,y,z);b.n.push(0,0,face);b.uv.push(region[0]+(region[2]-region[0])*(face>0?(xmax-x)/(xmax-xmin||1):(x-xmin)/(xmax-xmin||1)),region[1]+(region[3]-region[1])*(y-ymin)/(ymax-ymin||1));b.c.push(C.r,C.g,C.b,1);}for(let j=1;j<pts.length-1;j++){if(face>0)b.i.push(start,start+j+1,start+j);else b.i.push(start,start+j,start+j+1);}}
 const circlePts=(x,y,rx,ry,n=32)=>Array.from({length:n},(_,i)=>[x+rx*Math.cos(i*2*Math.PI/n),y+ry*Math.sin(i*2*Math.PI/n)]);
 function ellipseTrim(k,hue,x,y,z,rx,ry,r=.05,n=compact?22:32){for(let j=0;j<n;j++){const a=j*2*Math.PI/n,b=(j+1)*2*Math.PI/n;rod(k,hue,[x+rx*Math.cos(a),y+ry*Math.sin(a),z],[x+rx*Math.cos(b),y+ry*Math.sin(b),z],r,6);}}
 function rose(x,y,z,rx,ry,variant=0){polygon('trim',cream,circlePts(x,y,rx+.16,ry+.15),z-.018);polygon('glass','#f7dfc6',circlePts(x,y,rx-.08,ry-.08),z+.035,variant?[.5,.5,1,1]:[0,.5,.5,1]);ellipseTrim('gold',gold,x,y,z+.06,rx,ry,.057);ellipseTrim('trim',cream,x,y,z+.064,rx*.70,ry*.70,.034,22);
  for(let j=0;j<8;j++){const a=j*Math.PI/4;rod('metal','#806e54',[x+rx*.19*Math.cos(a),y+ry*.19*Math.sin(a),z+.064],[x+rx*.69*Math.cos(a),y+ry*.69*Math.sin(a),z+.064],.028,5);}ball('gold',gold,x,y,z+.083,.10,.10,.038);}
 function archOutline(x,bottom,w,springH,rise,n=12){const r=w/2,s=bottom+springH,pts=[[x-r,bottom],[x+r,bottom],[x+r,s]];for(let j=1;j<=n;j++){const a=j*Math.PI/3/n;pts.push([x-r+2*r*Math.cos(a),s+rise*Math.sin(a)/(Math.sqrt(3)/2)]);}for(let j=n-1;j>=0;j--){const a=j*Math.PI/3/n;pts.push([x+r-2*r*Math.cos(a),s+rise*Math.sin(a)/(Math.sqrt(3)/2)]);}return pts;}
 function archTop(x,w,s,rise,n=12){const r=w/2,P=[];for(let j=0;j<=n;j++){const a=j*Math.PI/3/n;P.push([x-r+2*r*Math.cos(a),s+rise*Math.sin(a)/(Math.sqrt(3)/2)]);}for(let j=n-1;j>=0;j--){const a=j*Math.PI/3/n;P.push([x+r-2*r*Math.cos(a),s+rise*Math.sin(a)/(Math.sqrt(3)/2)]);}return P;}
 function lancet(x,y,z,w,h,trim=cream,variant=0,shadeGlass='#d9c8ad'){const bottom=y-h/2,sh=h*.56,rise=h*.44;
  polygon('trim',trim,archOutline(x,bottom-.07,w+.18,sh+.06,rise+.11),z);polygon('glass',shadeGlass,archOutline(x,bottom+.075,w-.12,sh-.01,rise-.12),z+.028,variant?[.5,0,1,.5]:[0,0,.5,.5]);
  box('trim',trim,x,bottom-.09,z+.025,w+.28,.14,.20);box('trim',trim,x,y-.13,z+.06,.053,h*.64,.053);
  const p=archTop(x,w+.03,bottom+sh,rise+.035,8);for(let j=0;j<p.length-1;j++)rod('trim',trim,[p[j][0],p[j][1],z+.06],[p[j+1][0],p[j+1][1],z+.06],.035,5);
  for(const s of [-1,1])rod('trim',trim,[x+s*(w*.42),bottom+.03,z+.05],[x+s*(w*.42),bottom+sh,z+.05],.025,5);
 }
 function ring(k,hue,x,z,y,r,w=.12,n=compact?20:30){for(let j=0;j<n;j++){const a=j*2*Math.PI/n,b=(j+1)*2*Math.PI/n;rod(k,hue,[x+r*Math.cos(a),y,z+r*Math.sin(a)],[x+r*Math.cos(b),y,z+r*Math.sin(b)],w,5);}}
 function corbelRing(x,z,y,r,n=compact?14:20){for(let j=0;j<n;j++){const a=j*2*Math.PI/n,s=Math.sin(a),c=Math.cos(a);box('trim',cream,x+r*.88*c,y-.27,z+r*.88*s,.20,.49,.25,-a);rod('trim',cream,[x+(r-.26)*c,y-.54,z+(r-.26)*s],[x+r*c,y-.015,z+r*s],.072,5);}}
 function spire(x,z,base,r,h,col=slate,kind='roof',finial=true,decor=0){
  // Bell-flared base, steep narrowing shaft and delicate pointed tip.
  // Circular ring topology with true tile UVs, not a straight cone.
  const L=[[1,0],[.96,.055],[.80,.125],[.62,.24],[.455,.40],[.31,.58],[.18,.77],[.07,.92],[.015,1]],N=compact?22:32;const b=bucket(kind),C=color(col),start=b.p.length/3;
  for(let i=0;i<L.length-1;i++){const [rs,ys]=L[i],[rt,yt]=L[i+1];for(let j=0;j<N;j++){const a=j*2*Math.PI/N,q=(j+1)*2*Math.PI/N;const points=[[a,rs,ys],[q,rs,ys],[q,rt,yt],[a,rt,yt]],idx=b.p.length/3;for(const [theta,R,H] of points){const X=x+r*R*Math.cos(theta),Z=z+r*R*Math.sin(theta),Yy=base+h*H;b.p.push(X,Yy,Z);const slope=-r*(rt-rs)/(h*(yt-ys)),normal=new V(Math.cos(theta),slope,Math.sin(theta)).normalize();b.n.push(normal.x,normal.y,normal.z);b.uv.push(theta/(Math.PI*2)*Math.max(2,r*2.7),H*Math.max(2,h*.5));const dr=1-.12*Math.abs(Math.cos(theta+.55));b.c.push(C.r*dr,C.g*dr,C.b*dr,1);}b.i.push(idx,idx+1,idx+2,idx,idx+2,idx+3);}}
  // Fine raised copper edges give the roof a sculpted architectural profile.
  ring('trim',col,x,z,base+.025,r*.995,.045,N);
  if(decor){for(let j=0;j<6;j++){const t=j*2*Math.PI/6;for(let i=0;i<L.length-1;i++){const [R,H]=L[i],[P,J]=L[i+1];rod('gold',gold,[x+r*R*Math.cos(t),base+h*H,z+r*R*Math.sin(t)],[x+r*P*Math.cos(t),base+h*J,z+r*P*Math.sin(t)],decor===2?.047:.028,5);}}}
  if(finial){cyl('gold',gold,x,base+h+.14,z,.067,.31,10,.80);ball('gold',gold,x,base+h+.36,z,.12,.14,.12);rod('gold',gold,[x,base+h+.38,z],[x,base+h+.78,z],.042);ball('gold',gold,x,base+h+.79,z,.049,.075,.049,5);}
 }
 function balcony(x,z,y,r,stoneCol=cream,ornate=false){
  cyl('trim',stoneCol,x,y-.10,z,r,.20,compact?22:32);corbelRing(x,z,y-.10,r,compact?13:19);
  ring('trim',stoneCol,x,z,y+.66,r-.08,.065,compact?20:30);ring('trim',stoneCol,x,z,y+.13,r-.08,.052,compact?20:30);
  const n=compact?20:28;for(let j=0;j<n;j++){const a=j*2*Math.PI/n,X=x+(r-.085)*Math.cos(a),Z=z+(r-.085)*Math.sin(a);cyl('trim',stoneCol,X,y+.40,Z,.052,.46,6,.80);
   if(ornate){const q=(j+.5)*2*Math.PI/n;rod('trim',stoneCol,[X,y+.15,Z],[x+(r-.086)*Math.cos(q),y+.44,z+(r-.086)*Math.sin(q)],.026,5);rod('trim',stoneCol,[X,y+.65,Z],[x+(r-.086)*Math.cos(q),y+.44,z+(r-.086)*Math.sin(q)],.026,5);}}
 }
 function tower({x,z,bottom,top,r,col=pink,roofH=4.5,roofCol=slate,n=20,stoneBase=false,ornate=false,gilt=false,windows=true,rz=1}){
  const h=top-bottom;
  cyl(stoneBase?'stone':'pink',col,x,(top+bottom)/2,z,r,h,n,.96,rz);
  cyl('trim',stoneBase?gray:cream,x,bottom+.14,z,r+.08,.25,n,1,rz);
  for(const y of [bottom+h*.34,top-.26])cyl('trim',cream,x,y,z,r+.055,.11,n,1,rz);
  if(!stoneBase){const ribN=n>12?8:6;for(let j=0;j<ribN;j++){const a=j*2*Math.PI/ribN;rod('trim',cream,[x+(r-.015)*Math.cos(a),bottom+.32,z+(r-.015)*rz*Math.sin(a)],[x+(r*.96-.015)*Math.cos(a),top-.37,z+(r*.96-.015)*rz*Math.sin(a)],.058,6);}}
  if(windows&&h>2.2){const X=x,Yy=bottom+h*.58,Z=z+r*rz+.024,ww=Math.min(r*.75,.94),hh=Math.min(h*.46,2.40);lancet(X,Yy,Z,ww,hh,stoneBase?'#d3cab6':cream,stoneBase?1:0,stoneBase?'#8b8982':'#d6c2aa');}
  cyl('trim',cream,x,top+.07,z,r+.24,.23,n,1,rz);corbelRing(x,z,top-.02,r+.17,compact?12:17);
  if(ornate)balcony(x,z,top+.20,r+.36,cream,true);
  const base=top+.22+(ornate?.63:0);cyl('pink',lightPink,x,base-.09,z,r+.05,.20,n);
  spire(x,z,base,r+.20,roofH,roofCol,gilt?'roofPattern':'roof',true,gilt?1:0);
 }
 // Irregular grey layered crags, as if the castle spirals from the earth.
 // Actual rock surfaces are angular polygons with strata, not scattered
 // smooth boulders. All chunks stay in the specified collision box.
 function crag(x,z,w,d,h,variation=0){const count=compact?6:8,rings=[[.94,0],[1,.11],[.92,.54],[.77,.89],[.66,1]],P=[],ix=[],uv=[],N=[];
  // Fixed radial sample jitter per stone; limit radius to bounds.
  const r=Array.from({length:count},()=>.78+rnd()*.19),heights=Array.from({length:count},()=>.82+rnd()*.18);
  for(let j=0;j<rings.length-1;j++){const [r0,Y0]=rings[j],[r1,Y1]=rings[j+1];for(let i=0;i<count;i++){const a=2*Math.PI*i/count,b=2*Math.PI*((i+1)%count)/count,start=P.length/3;const pt=(t,k,R,Y)=>[x+w*.5*r[k]*R*Math.cos(t),h*Y*heights[k],z+d*.5*r[k]*R*Math.sin(t)];P.push(...pt(a,i,r0,Y0),...pt(b,(i+1)%count,r0,Y0),...pt(b,(i+1)%count,r1,Y1),...pt(a,i,r1,Y1));ix.push(start,start+1,start+2,start,start+2,start+3);uv.push(0,0,1,0,1,1,0,1);}}
  // Top rock cap, faceted lime and subtle grass.
  const top=[];for(let i=0;i<count;i++){const t=i*2*Math.PI/count;top.push([x+w*.5*r[i]*.66*Math.cos(t),h*heights[i],z+d*.5*r[i]*.66*Math.sin(t)]);}
  for(let j=0;j<count;j++){const q=(j+1)%count;quad('rock',variation%3===0?'#8c9486':'#a5a598',[top[j],top[q],[x,h*.91,z],[x,h*.91,z]]);}
  B.VertexData.ComputeNormals(P,ix,N);append('rock',{positions:P,normals:N,indices:ix,uvs:uv},[0,0,0],[1,1,1],zero,['#92938a','#a09e92','#8b928b','#aeaa9d'][variation%4]);
 }
 for(const [x,z,w,d,h,i] of [
  [13.2,-84.3,5.4,10.4,4.3,0],[12.9,-77.0,5.8,7.6,3.8,1],[10.6,-86.1,5.8,8.4,8.3,2],[10.2,-79.2,5.9,8.1,7.9,3],
  [7.7,-86.4,5.6,7.4,12.5,1],[7.3,-80.5,5.3,7.2,11.0,2],[5.5,-84.1,5.2,7.8,12.8,3],[14.2,-72.9,3.4,5.4,2.4,2],
  [-13.5,-84.2,4.5,11.0,3.3,1],[-11.7,-87.0,6.1,6.9,4.5,0],[-6.8,-88.1,8.1,5.3,5.8,3],[2,-87.0,8.5,6.6,7.9,1], [12.0,-73.8,5.0,5.8,5.1,0],[9.85,-74.5,5.0,6.5,8.9,2],[14.15,-76.1,3.50,5.9,3.75,1]
 ]){
  // The independent scenic grotto now replaces these front rock chunks.
  // They would otherwise fill its tunnel; keep them in the closed fallback.
  if(walkThrough&&((x===14.2&&z===-72.9)||(x===12.0&&z===-73.8)||(x===14.15&&z===-76.1))){
   // Consume the same deterministic samples as the old crag so all
   // unrelated castle rockwork and later architecture stay identical.
   for(let j=0;j<(compact?12:16);j++)rnd();continue;
  }
  crag(x,z,w,d,h,i);
 }
 // Broad, closed masonry fortress base. Recessed pointed great arch at the
 // center, asymmetrical side walls and lower arcade reliefs.
 const front=-69.88,back=-75.8,wingFront=-71.97;
 // Low wing parapets sit well behind projecting round gate turrets. A
 // recessed upper support tier carries the pink keep rather than hovering.
 for(const s of [-1,1]){
  box('stone',gray,s*6.35,3.67,(wingFront+back)/2,6.68,7.10,wingFront-back);
  box('stone','#a8a39a',s*6.35,8.13,-74.28,6.68,1.95,3.02);
  box('trim',cream,s*6.35,9.13,-72.83,6.66,.18,.20);
  box('stone','#989b94',s*8.65,1.81,wingFront+.30,.86,3.40,1.06);
  box('stone','#9fa29c',s*8.65,3.73,wingFront+.12,.72,.54,.76);
  box('trim','#c0b7a5',s*8.65,4.05,wingFront+.11,.77,.15,.77);
 }
 for(const s of [-1,1])box('stone',gray,s*3.83,7.46,-70.37,.39,3.35,.96);
 box('stone','#9f9c93',0,.18,-75.80,19.20,.27,12.2);
 // Fill upper perimeter from inner arch to horizontal masonry course;
 // individual voussoirs and dark tunnel deliver convincing recessed depth.
 const inner=archTop(0,6.12,3.50,3.44,14),outer=archTop(0,7.52,3.52,4.05,14);
 if(!walkThrough)for(let j=0;j<inner.length-1;j++){
  const a=inner[j],b=inner[j+1],A=outer[j],D=outer[j+1],c=j%3===0?'#c1b9a9':j%3===1?'#b5afa1':'#d1c6b3';
  quad('stone',gray,[[A[0],A[1],front],[D[0],D[1],front],[D[0],9.12,front],[A[0],9.12,front]]);
  // face orientation follows descending x from right to left; ring quads
  // explicitly reversed so cream stone faces the arriving guest (+z).
  quad('trim',c,[[a[0],a[1],front+.061],[b[0],b[1],front+.061],[D[0],D[1],front+.061],[A[0],A[1],front+.061]]);
  quad('stone','#777b77',[[a[0],a[1],front-.03],[b[0],b[1],front-.03],[b[0],b[1],front-2.65],[a[0],a[1],front-2.65]]);
  rod('trim',ivory,[a[0],a[1],front+.115],[b[0],b[1],front+.115],.070,6);
 }
 // Side jamb ashlar, carved cream lining, stone abutments and plinths.
 if(!walkThrough)for(const s of [-1,1]){
  box('trim',cream,s*3.43,1.79,front+.045,.72,3.46,.19);for(let y=.35;y<3.45;y+=.50)box('stone','#b8b4a8',s*3.41,y,front+.13,.62,.026,.06);
  box('stone','#777970',s*3.13,1.73,front-1.39,.11,3.35,2.66);
  box('trim',cream,s*3.51,3.48,front+.085,.78,.14,.22);
 }
 box('stone','#a69f91',0,8.79,front-2.85,6.25,.55,5.63);
 box('stone','#9b968b',0,.12,front-1.43,6.18,.20,2.9);
 // The portal always has an exterior collision boundary. When the gallery
 // is available, recessed doors are folded back to frame a warmly lit
 // passage; its actual playable continuation is the explicit room portal.
 if(tourReady){
  if(!walkThrough)polygon('plain','#292729',archOutline(0,.25,5.95,3.25,3.45,12),front-2.70);
  if(!walkThrough)for(const side of [-1,1]){
   box('wood','#493a30',side*2.73,1.96,front-1.52,1.96,3.42,.14,side*Math.PI/2);
   for(let z=front-2.35;z<front-.65;z+=.29)box('wood','#694b3c',side*2.65,1.97,z,.065,3.32,.22);
   for(const y of [1.03,2.66])box('metal','#46382d',side*2.61,y,front-1.52,.06,.12,1.88);
   box('trim','#bbaa92',side*2.50,2.36,front-2.42,.24,2.7,.22);
   box('metal','#504339',side*2.25,2.61,front-2.26,.29,.08,.29);
   box('lamp','#f2ca83',side*2.25,2.82,front-2.26,.20,.30,.20);
   box('metal','#695341',side*2.25,3.01,front-2.26,.28,.085,.28);
  }
  if(!walkThrough)box('trim','#bfb7a4',0,.21,front-2.40,4.6,.10,.44);
 }else{
 // Solid closed gate on existing collider, set back under arch. Rich wood
 // planks, wrought rails and small gold hinges reveal future route without
 // allowing players to enter unfinished rooms.
 polygon('wood','#493a30',archOutline(0,.25,5.95,3.25,3.45,12),front-2.70);
 for(let x=-2.78;x<=2.8;x+=.37){const h=3.05+2.85*Math.sqrt(Math.max(0,1-(x/3.1)**2));box('wood','#574236',x,.25+h/2,front-2.66,.29,h,.064);}
 box('metal','#352f2b',0,2.20,front-2.60,.082,3.82,.061);for(const s of [-1,1]){for(const y of [1.03,2.65])box('metal','#473b30',s*1.46,y,front-2.58,2.67,.15,.045);ball('gold','#a88b52',s*.25,1.35,front-2.51,.075,.10,.042);}
 }
 // Portcullis grille in upper tunnel, not a collision prop.
 if(!walkThrough)for(let x=-2.85;x<=2.86;x+=.34){const top=3.45+3.0*Math.sqrt(Math.max(0,1-(x/3.02)**2));rod('metal','#6b5b44',[x,top-1.15,front-.32],[x,top-.04,front-.32],.035,5);}
 if(!walkThrough)for(let y=4.62;y<=6.12;y+=.38){const w=5.6*Math.sqrt(Math.max(.05,1-((y-3.45)/3.33)**2));box('metal','#725f45',0,y,front-.33,w,.051,.055);}
 // Outer arch stone ledge and raised horizontal decorative band.
 box('trim','#c7bbab',0,9.18,front-.19,8.18,.27,.43);
 for(const s of [-1,1]){box('trim','#c7bbab',s*6.85,7.31,wingFront-.17,5.42,.24,.41);for(let x=4.65;x<=9.15;x+=.70){box('trim','#c8beac',s*x,6.93,wingFront+.04,.20,.39,.20);box('stone',gray,s*x,7.57,wingFront-.10,.42,.34,.42);}}

 // Carved crest and iron decorative tracery over the pointed arch.
 polygon('trim','#c8beab',circlePts(0,8.27,.29,.36,18),front+.079);ellipseTrim('trim',cream,0,8.27,front+.11,.30,.36,.034,18);
 // Curtain walls extend to the right (world -x) with arcades, battlements
 // and an additional low tower; left hill is taller and irregular.
 box('stone',gray,-11.7,3.25,-76.60,7.6,6.25,7.90);
 box('stone','#aaa599',11.6,2.13,-79.1,7.4,3.92,8.60);
 for(const s of [-1,1]){
  const z=s<0?-72.60:-74.77,y=s<0?6.36:4.12;
  box('trim','#c4bba8',s*11.65,y,z,7.3,.23,.36);
  for(let x=8.6;x<15.1;x+=1.20){box('stone',gray,s*x,y+.29,z,.64,.45,.47);box('trim','#d0c3aa',s*x,y+.57,z,.72,.12,.54);}
  for(const u of [9.2,11.2,13.1]){
   const X=s*u,zf=z+.035;polygon('plain','#625f57',archOutline(X,.75,1.17,1.51,.64,8),zf);
   const pts=archTop(X,1.29,2.27,.70,8);for(let i=0;i<pts.length-1;i++)rod('trim',cream,[pts[i][0],pts[i][1],zf+.047],[pts[i+1][0],pts[i+1][1],zf+.047],.047,5);
   for(const t of [-1,1])box('trim','#c8beaa',X+t*.63,1.51,zf+.02,.13,1.56,.11);
  }
 }
 // Two massive flanking entrance turrets: grey rough masonry, machicolation,
 // pink circular drums, curved blue tile roofs. Front silhouette asymmetric.
 function gateTower(x,z,top,r,roofH){cyl('stone',gray,x,top*.5,z,r,top,compact?24:36,.98);cyl('stone','#989b92',x,.28,z,r+.10,.52,24,.98);cyl('trim','#c8bdab',x,top-.25,z,r+.15,.22,24);corbelRing(x,z,top-.18,r+.22,compact?16:22);
  cyl('trim',cream,x,top+.02,z,r+.27,.24,28);cyl('pink',lightPink,x,top+.71,z,r*.87,1.19,28);cyl('trim',cream,x,top+1.27,z,r*.96,.18,28);
  for(const u of [-.52,.52]){const zz=z+r*.86+.045;lancet(x+u,top+.73,zz,.45,.55,'#dfccad',1,'#cab7a1');}
  for(const a of [Math.PI*.22,Math.PI*.5,Math.PI*.78]){const X=x+(r+.12)*Math.cos(a),Z=z+(r+.12)*Math.sin(a);box('trim',cream,X,top+.22,Z,.22,.28,.20);}
  spire(x,z,top+1.37,r*.98,roofH,slate,'roof',true,0);
 }
 gateTower(4.90,-72.30,8.30,2.38,5.63);gateTower(-4.93,-72.32,8.73,2.40,5.80);
 gateTower(-10.38,-73.92,6.78,2.01,6.33);
 tower({x:-14.13,z:-75.73,bottom:2.55,top:6.72,r:1.07,roofH:3.42,roofCol:royal,stoneBase:true,col:gray});
 tower({x:-12.72,z:-83.25,bottom:3.22,top:8.23,r:1.45,roofH:4.28,roofCol:blue,stoneBase:true,col:gray});
 // Grey stone foundations continuously support the hillside's smaller
 // pink turrets instead of ending abruptly above uneven rock ledges.
 cyl('stone','#8e9288',13.12,2.61,-80.87,1.14,5.22,20,.96);
 cyl('trim','#b5b29f',13.12,5.05,-80.87,1.22,.16,20);
 tower({x:13.12,z:-80.87,bottom:5.16,top:9.45,r:1.22,roofH:3.70,roofCol:blue,col:deepPink});
 // A terraced grassy slope and small geometric topiary compose the
 // Paris-specific picture on the photo-left hillside. Each tree sits on a
 // constrained stone plinth rooted at ground; no separate walkable terrain.
 function hillTopiary(x,z,y,w,d,treeH){
  box('rock','#a2a497',x,y*.5,z,w,y,d);
  box('trim','#c0b7a3',x,y+.04,z,w+.03,.10,d+.03);
  box('plain','#66804e',x,y+.11,z,w-.12,.10,d-.12);
  const X=x+.04,Z=z+.02;
  cyl('wood','#77604a',X,y+.17+treeH*.36,Z,.095,treeH*.74,8,.62);
  const crownY=y+.20+treeH*.86;
  box('plain','#527044',X,crownY,Z,.99,.51,.74);
  box('plain','#66834c',X,crownY+.23,Z,.92,.11,.68);
  for(const [dx,dz] of [[-.37,-.25],[.37,-.25],[-.37,.25],[.37,.25]])ball('plain','#5d7849',X+dx,crownY,Z+dz,.18,.25,.18);
 }
 hillTopiary(14.05,-77.34,3.27,1.70,1.40,1.86);
 hillTopiary(12.31,-83.01,6.10,1.72,1.42,1.89);
 hillTopiary(10.25,-87.63,8.84,1.61,1.38,1.71);
  // Tall and layered upper castle emerges from rocky foundations. Central
 // building is not a tall rectangular monolith: stepped wings, roofs,
 // buttresses, recessed upper chambers, varying pink stone courses.
 box('pink',pink,.40,13.27,-79.30,11.8,8.10,10.8);
 box('stone','#a59e90',5.12,9.50,-82.15,5.43,5.40,8.14);
 box('trim','#c5bba7',5.12,12.13,-82.15,5.53,.19,8.25);
 box('pink',deepPink,5.15,16.2,-82.15,5.5,8.2,8.3);
 box('pink',lightPink,-4.65,13.35,-82.26,5.4,6.70,9.6);
 box('trim',cream,.38,17.27,-79.28,12.0,.25,10.9);
 for(const x of [-5.28,-3.45,3.45,5.82]){
  box('trim',cream,x,13.41,-73.84,.24,7.3,.23);box('trim',ivory,x,17.07,-73.78,.44,.18,.39);
 }
 for(const x of [-4.38,2.65,4.60])lancet(x,14.62,-73.78,.85,2.65,cream,0);
 // Main gatehouse rose window and tall peaked ornamental gable.
 box('pink',lightPink,0,11.87,-72.54,6.30,4.91,4.16);
 box('trim',cream,0,9.49,-70.39,6.77,.28,.34);
 box('trim',cream,0,10.05,-70.37,6.63,.18,.27);
 for(const x of [-2.97,2.97]){
  box('trim',cream,x,12.02,-70.32,.30,3.75,.32);box('trim',ivory,x,10.23,-70.29,.43,.18,.43);box('trim',ivory,x,13.80,-70.28,.47,.21,.43);
 }
 const gable=[[-3.22,13.72],[3.22,13.72],[2.54,14.8],[1.39,16.42],[0,17.79],[-1.39,16.42],[-2.54,14.8]];
 polygon('pink',pink,gable,-70.34); // broad convex-ish front face
 // Closed steep sculpted blue roof between front gable and rear wall.
 const profile=[[-3.42,13.77],[-2.76,14.62],[-1.66,16.57],[0,18.02],[1.66,16.57],[2.76,14.62],[3.42,13.77]];
 for(let j=0;j<profile.length-1;j++){const a=profile[j],b=profile[j+1];quad('roofPattern',blue,[[a[0],a[1],-70.46],[a[0],a[1],-74.66],[b[0],b[1],-74.66],[b[0],b[1],-70.46]],[[0,0],[0,2.4],[1,2.4],[1,0]]);rod('gold',gold,[a[0],a[1],-70.30],[b[0],b[1],-70.30],.061,6);}
 // Narrow but visible tiled bargeboard beyond the pink gable.
 polygon('roofPattern',blue,[[-3.42,13.78],[-2.95,13.78],[-2.17,14.82],[-.98,16.65],[0,17.54],[0,18.02],[-1.66,16.57],[-2.76,14.62]],-70.275);
 polygon('roofPattern',blue,[[2.95,13.78],[3.42,13.78],[2.76,14.62],[1.66,16.57],[0,18.02],[0,17.54],[.98,16.65],[2.17,14.82]],-70.275);
 rose(0,13.74,-70.205,1.12,1.50,0); // distinct tall oval rose window
 for(const s of [-1,1]){
  rod('trim',cream,[s*3.20,13.72,-70.24],[s*1.19,16.65,-70.24],.075,6);
  cyl('gold',gold,s*2.93,14.0,-70.31,.075,.46,8,.55);ball('gold',gold,s*2.93,14.29,-70.31,.10,.12,.10);
  lancet(s*2.23,12.13,-70.30,.63,1.34,cream,1);
 }
 ball('gold',gold,0,18.13,-70.42,.14,.17,.14);rod('gold',gold,[0,18.19,-70.42],[0,18.62,-70.42],.05,6);
 // Upper side roof volumes with hard-edged ridgelines and broad, flared
 // slate slopes, matching the French historic roof shapes.
 function mansard(x,z,w,d,base,h,col=slate){const L=[[w/2,d/2,base],[w*.40,d*.39,base+h*.68],[w*.29,d*.26,base+h]];
  for(let j=0;j<L.length-1;j++){const [a,b,Yy]=L[j],[c,e,YY]=L[j+1],A=[[-a,-b],[a,-b],[a,b],[-a,b]],D=[[-c,-e],[c,-e],[c,e],[-c,e]];for(let k=0;k<4;k++){const n=(k+1)%4;quad('roof',col,[[x+A[k][0],Yy,z+A[k][1]],[x+A[n][0],Yy,z+A[n][1]],[x+D[n][0],YY,z+D[n][1]],[x+D[k][0],YY,z+D[k][1]]],[[0,0],[w*.45,0],[w*.45,1.4],[0,1.4]]);}}
  box('roof',col,x,base+h,z,w*.58,.08,d*.52);
  box('trim',cream,x,base-.08,z,w+.10,.17,d+.08);
 }
 mansard(3.91,-80.02,5.65,7.3,20.22,3.37,royal);
 mansard(-4.48,-82.13,5.10,7.8,16.79,3.65,blue);
 mansard(.60,-82.37,8.90,7.82,17.45,4.10,slate);
 // Gallery of small lancet bays and a carved balustrade above the upper
 // gatehouse, framed by side Gothic pinnacles in varied pink shades.
 box('pink',deepPink,2.82,17.93,-76.70,5.1,3.45,4.7);
 box('trim',cream,2.82,19.72,-74.32,5.38,.17,.40);
 for(const x of [.84,2.18,3.50,4.76])lancet(x,18.02,-74.30,.84,1.60,ivory,0);
 box('trim',cream,2.83,16.16,-74.02,5.52,.22,.40);
 for(let x=.23;x<=5.45;x+=.31){cyl('trim',cream,x,16.57,-73.93,.045,.58,6);if(!compact)ball('trim',cream,x,16.56,-73.93,.070,.12,.070);}
 box('trim',cream,2.83,16.90,-73.93,5.48,.11,.13);
 // Major side towers at different depths; their varied crowns and gilded
 // finials produce the recognizable spiral-ascent silhouette.
 tower({x:5.42,z:-79.03,bottom:14.70,top:24.15,r:1.63,roofH:5.47,roofCol:royal,col:'#dba3a0',ornate:true});
 cyl('stone','#96988f',7.93,9.15,-81.96,.94,6.70,20,.90);
 tower({x:7.93,z:-81.96,bottom:12.35,top:17.79,r:1.05,roofH:3.49,roofCol:blue,col:'#d1918d'});
 tower({x:4.40,z:-85.63,bottom:17.21,top:26.10,r:1.21,roofH:5.01,roofCol:slate,col:lightPink,gilt:true,ornate:false});
 tower({x:-4.83,z:-77.21,bottom:13.03,top:23.65,r:1.21,roofH:5.15,roofCol:blue,col:'#dca6a3',ornate:true});
 tower({x:-7.11,z:-80.54,bottom:8.54,top:17.08,r:.95,roofH:4.28,roofCol:royal,col:'#d4a09a',gilt:true});
 tower({x:-2.88,z:-84.21,bottom:19.35,top:26.55,r:1.20,roofH:5.35,roofCol:royal,col:deepPink,ornate:false});
 cyl('stone','#9b9c91',8.72,9.16,-86.53,.81,5.62,20,.93);
 tower({x:8.72,z:-86.53,bottom:11.90,top:16.22,r:.88,roofH:3.68,roofCol:slate,col:lightPink});
 tower({x:-8.80,z:-84.11,bottom:8.65,top:13.71,r:1.30,roofH:4.02,roofCol:royal,col:deepPink});
 // Two gilt spires and tiny original spiral snails, a reference to the
 // castle's Burgundy culinary detail, not copied decorative artwork.
 function goldSpire(x,z,bottom,roofBase,r,h){cyl('pink',lightPink,x,(bottom+roofBase)/2,z,r,roofBase-bottom,16,.95);cyl('trim',cream,x,roofBase-.10,z,r+.15,.24,16);corbelRing(x,z,roofBase-.13,r+.12,12);
  spire(x,z,roofBase+.06,r*.93,h,'#a68b4a','roofPattern',true,2);
  for(const q of [.29,.48,.69]){const a=q*4.1,R=r*(1-q)*.71,Yy=roofBase+h*q,X=x+Math.cos(a)*R,Z=z+Math.sin(a)*R;ball('gold',gold,X,Yy,Z,.11,.105,.10,5);rod('gold',gold,[X,Yy+.02,Z],[X+.07,Yy+.15,Z],.018,5);}
 }
 goldSpire(2.72,-80.00,20.28,25.35,.76,6.62);
 goldSpire(-7.23,-76.95,9.35,14.65,.69,5.88);
 // The iconic tallest tower: elongated pink stone shaft offset to the right
 // of axis, vertically scalloped cream ribs, several richly carved galleries,
 // a slender upper turret with stained glass medallion, and high blue spire.
 const tx=-1.47,tz=-79.32,R=1.97;
 cyl('pink','#d49b99',tx,21.0,tz,R,13.50,compact?28:40,.85);
 cyl('trim',cream,tx,14.37,tz,R+.12,.25,28);
 for(let j=0;j<8;j++){const a=j*Math.PI/4,xx=tx+(R-.025)*Math.cos(a),zz=tz+(R-.025)*Math.sin(a);rod('trim',cream,[xx,14.60,zz],[tx+R*.85*Math.cos(a),27.35,tz+R*.85*Math.sin(a)],.085,8);}
 lancet(tx,22.72,tz+1.92,.67,3.06,ivory,1,'#cbbfb2');
 cyl('trim',cream,tx,27.43,tz,1.94,.24,28);balcony(tx,tz,27.72,2.18,cream,true);
 // Gothic scalloped collar beneath gallery with diagonally carved supports.
 for(let j=0;j<16;j++){const a=j*2*Math.PI/16,b=(j+.5)*2*Math.PI/16;rod('trim',ivory,[tx+1.73*Math.cos(a),26.58,tz+1.73*Math.sin(a)],[tx+2.12*Math.cos(b),27.52,tz+2.12*Math.sin(b)],.074,6);rod('trim',ivory,[tx+1.73*Math.cos(b),26.64,tz+1.73*Math.sin(b)],[tx+2.12*Math.cos(a),27.48,tz+2.12*Math.sin(a)],.049,6);}
 cyl('pink','#e6b5ab',tx,31.51,tz,1.28,6.91,28,.93);cyl('trim',cream,tx,28.22,tz,1.42,.18,28);
 for(let j=0;j<6;j++){const a=j*Math.PI/3;rod('trim',cream,[tx+1.25*Math.cos(a),28.4,tz+1.25*Math.sin(a)],[tx+1.18*Math.cos(a),34.80,tz+1.18*Math.sin(a)],.052,6);}
 cyl('trim',ivory,tx,34.96,tz,1.42,.29,28);corbelRing(tx,tz,34.92,1.38,18);
 cyl('pink','#deb2a9',tx,35.67,tz,1.15,1.20,28);cyl('trim',cream,tx,36.27,tz,1.28,.18,28);
 rose(tx,35.75,tz+1.184,.52,.68,1);
 spire(tx,tz,36.34,1.28,5.90,blue,'roofPattern',true,1);
 // Delicate upper subsidiary turret attached to main shaft, nested like a
 // French Gothic stair tower. Its finial sits lower than main summit.
 tower({x:-2.67,z:-80.42,bottom:30.7,top:35.66,r:.65,roofH:3.08,roofCol:royal,col:lightPink,ornate:false,windows:true});
 // Smaller decorative porch buttresses, gilded leaf motifs and period
 // stone lanterns on the principal entrance walls, all above ground.
 for(const s of [-1,1]){
  const x=s*2.94;
  rod('metal','#4d4b43',[x,1.76,front+.06],[x,2.91,front+.06],.038,6);rod('metal','#4d4b43',[x,2.91,front+.06],[x,3.05,front+.17],.035,6);
  box('metal','#4e4d45',x,3.13,front+.17,.17,.11,.15);box('lamp','#ebc995',x,3.30,front+.17,.13,.25,.12);box('metal','#5b5141',x,3.48,front+.17,.19,.095,.15);
  for(const y of [6.68,7.18])ball('trim',cream,s*8.58,y,-71.35,.14,.18,.10);
 }
 // The original exterior was authored as a solid sculpture. Cut a true
 // ground-level central void through all original lower masonry/rock triangles,
 // rather than relying on invisible collision exceptions or a teleport.
 if(walkThrough){
  const cutHalf=2.68,clearY=6.35;
  for(const b of groups.values()){
   const old=b.i;let result=[];
   const get=i=>[...b.p.slice(3*i,3*i+3),...b.n.slice(3*i,3*i+3),...b.uv.slice(2*i,2*i+2),...b.c.slice(4*i,4*i+4)];
   function clip(poly,axis,limit,positive){
    if(!poly.length)return poly;const output=[],inside=v=>positive?v[axis]>=limit:v[axis]<=limit;
    for(let k=0;k<poly.length;k++){const a=poly[k],d=poly[(k+1)%poly.length],ia=inside(a),ib=inside(d);if(ia)output.push(a);if(ia!==ib){const t=(limit-a[axis])/(d[axis]-a[axis]);output.push(a.map((v,j)=>v+(d[j]-v)*t));}}return output;
   }
   function emit(poly){if(poly.length<3)return;const start=b.p.length/3;for(const v of poly){b.p.push(...v.slice(0,3));const n=new V(...v.slice(3,6)).normalize();b.n.push(n.x,n.y,n.z);b.uv.push(...v.slice(6,8));b.c.push(...v.slice(8,12));}for(let j=1;j<poly.length-1;j++)result.push(start,start+j,start+j+1);}
   for(let i=0;i<old.length;i+=3){
    const ids=old.slice(i,i+3),xs=ids.map(j=>b.p[j*3]),ys=ids.map(j=>b.p[j*3+1]);
    if(xs.every(x=>x<=-cutHalf)||xs.every(x=>x>=cutHalf)||ys.every(y=>y>=clearY)){result.push(...ids);continue;}
    if(xs.every(x=>x>-cutHalf&&x<cutHalf)&&ys.every(y=>y<clearY))continue;
    const poly=ids.map(get);emit(clip(poly,0,-cutHalf,false));emit(clip(poly,0,cutHalf,true));emit(clip(clip(clip(poly,0,-cutHalf,true),0,cutHalf,false),1,clearY,true));
   }
   // Subtract the wider, enclosed ground-floor hall as a second volume.
   // Partition each polygon against the five bounding planes; only the
   // portion wholly inside the hall is discarded. Exterior facades remain.
   const central=result;result=[];
   const planes=[[0,-castleHall.halfW-.25,true],[0,castleHall.halfW+.25,false],[2,castleHall.endZ,true],[2,castleHall.startZ,false],[1,castleHall.ceiling,false]];
   for(let i=0;i<central.length;i+=3){
    const ids=central.slice(i,i+3),poly=ids.map(get);
    if(planes.some(([axis,lim,pos])=>poly.every(v=>pos?v[axis]<=lim:v[axis]>=lim))){result.push(...ids);continue;}
    if(planes.every(([axis,lim,pos])=>poly.every(v=>pos?v[axis]>=lim:v[axis]<=lim)))continue;
    let rest=poly;for(const [axis,lim,pos] of planes){emit(clip(rest,axis,lim,!pos));rest=clip(rest,axis,lim,pos);if(rest.length<3)break;}
   }
   b.i=result;
  }
  // A single continuous Gothic opening profile for facade mouth, rear
  // opening, tunnel ceiling and all the ribs. No intersecting semicircles,
  // no open triangular areas above a mismatched arch.
  const aZ=front-.025,bZ=-90.88,half=2.59,spring=3.47,rise=2.75,N=compact?11:16;
  const profile=archTop(0,half*2,spring,rise,N),surface=(i,z,outer=false)=>{
   const [x,y]=profile[i];return [outer?x*1.18:x,outer?spring+(y-spring)*1.12+.08:y,z];
  };
  const spans=[[aZ,castleHall.startZ],[castleHall.endZ,bZ]];
  // Structural extruded continuous walls connect the carved stone doors to
  // the expanded hall. Stop short of the side-room threshold.
  for(const [frontZ,rearZ] of spans){
   const mid=(frontZ+rearZ)/2,depth=frontZ-rearZ;
   box('stone','#b7ae9b',0,.075,mid,5.30,.14,depth);
   for(const side of [-1,1]){
    box('stone','#b3ad9c',side*2.73,1.78,mid,.28,3.56,depth+.025);
    box('trim','#cbc1aa',side*2.59,.14,mid,.17,.28,depth);
    box('trim','#cfc3a9',side*2.59,3.42,mid,.16,.16,depth);
    for(let z=frontZ-.85;z>rearZ+.45;z-=2.20){
     box('trim','#c5b8a0',side*2.59,1.78,z,.17,3.42,.37);
     box('trim','#e0d1b6',side*2.59,3.42,z,.39,.21,.54);
     box('trim','#d7c7ae',side*2.56,.16,z,.31,.30,.52);
     box('metal','#6b5841',side*2.30,2.52,z,.24,.07,.24);
     box('lamp','#f4cf8b',side*2.30,2.68,z,.15,.25,.15);
     box('metal','#544a3a',side*2.30,2.84,z,.26,.08,.26);
    }
   }
   for(let i=0;i<profile.length-1;i++){
    const A=surface(i,rearZ),D=surface(i+1,rearZ),C=surface(i+1,frontZ),E=surface(i,frontZ);
    quad('stone','#c2b9a6',[A,D,C,E]);
    // Full, gently inset ribs conform exactly to the vault's profile, rather
    // than intersecting the front face and leaving jagged protrusions.
    for(let z=frontZ-.32;z>rearZ+.16;z-=2.65)rod('trim','#d7c7ac',surface(i,z).map((v,k)=>k===1?v-.065:v),surface(i+1,z).map((v,k)=>k===1?v-.065:v),.057,7);
   }
  }
  // Continuous rear/front face extrusions use the exact inner vault edge.
  // Each annular voussoir and masonry spandrel joins edge-to-edge; the
  // solid shoulders run all the way to existing fortress walls.
  function mouth(z,face,top,width){
   const edge=z+face*.13,far=z-face*.17;
   function wall(k,h,points){quad(k,h,face===1?points:[...points].reverse());}
   for(let i=0;i<profile.length-1;i++){
    const A=surface(i,edge),D=surface(i+1,edge),U=surface(i,edge,true),Vv=surface(i+1,edge,true);
    wall('trim',i%3===0?'#d4c6ac':i%3===1?'#c5b69e':'#daccb5',[A,D,Vv,U]);
    // Spandrel is truly solid from the carved outer ring to the top course.
    wall('stone','#b1aea4',[U,Vv,[Vv[0],top,edge],[U[0],top,edge]]);
    // Narrow stone-sided reveal connects the visible front rim to the
    // first real vault segment; its inner face meets with no air gap.
    const P=surface(i,far),Qq=surface(i+1,far);
    wall('trim','#beaf97',[P,Qq,D,A]);
    rod('trim','#e1d3b9',[A[0],A[1],edge+face*.018],[D[0],D[1],edge+face*.018],.050,7);
   }
   const outerHalf=half*1.18;
   for(const side of [-1,1]){
    box('stone','#b0ada3',side*(outerHalf+width)/2,top*.5,edge-face*.095,width-outerHalf,top,.21);
    box('trim','#cbbda5',side*(half+outerHalf)/2,spring*.5,edge-face*.06,outerHalf-half,spring,.28);
    box('trim','#e2d2b6',side*(outerHalf+.11),.24,edge+face*.018,.39,.41,.35);
    box('trim','#d9c9ac',side*(outerHalf+.10),spring-.08,edge+face*.018,.37,.19,.36);
   }
  }
  mouth(front,1,9.12,4.15);
  const rear=-90.82;
  for(const side of [-1,1]){
   box('stone','#aea89b',side*5.25,3.52,rear+.46,4.15,6.95,.91);
   box('trim','#c2b7a4',side*5.05,6.98,rear+.18,4.85,.23,.47);
   box('pink',lightPink,side*4.28,8.31,rear+.84,3.58,2.45,1.59);
   box('trim',cream,side*4.28,9.57,rear+.10,3.72,.22,.35);
  }
  mouth(rear,-1,7.12,3.90);
  box('trim',cream,0,7.12,rear+.07,14.9,.23,.47);
  box('pink',pink,0,8.35,rear+.62,6,2.32,1.18);
  // Fantasyland identity: the real Paris rear is a polygonal Gothic
  // stained-glass gallery beneath a steep dark copper lantern roof, with
  // a projecting stone balcony, bright pink stair turrets and three lower
  // arch bays. Author it into the *same* exterior batches, not a stand-in.
  // Reference: https://www.disneyphotoblography.com/2016/09/le-chateau-de-larriere.html
  // https://www.dein-dlrp.de/en/disneyland-resort-paris/disneyland-park/fantasyland/sleeping-beauty-castle.html
  // All added geometry remains inside the existing z=-91.2 footprint.
  function rearLancet(x,y,z,w,h,tint=cream,shadeGlass='#cbd1c8',variant=0){
   const bot=y-h/2,sh=h*.56,rise=h*.44;
   polygon('trim',tint,archOutline(x,bot-.045,w+.16,sh+.04,rise+.08,9),z,[0,0,1,1],-1);
   polygon('glass',shadeGlass,archOutline(x,bot+.07,w-.12,sh-.03,rise-.12,9),z-.025,variant?[.5,0,1,.5]:[0,0,.5,.5],-1);
   box('trim',tint,x,bot-.10,z-.055,w+.26,.14,.17);
   box('trim',tint,x,y-.16,z-.047,.055,h*.58,.065);
   const P=archTop(x,w+.02,bot+sh,rise+.025,compact?6:9);
   for(let i=0;i<P.length-1;i++)rod('trim',tint,[P[i][0],P[i][1],z-.067],[P[i+1][0],P[i+1][1],z-.067],.036,5);
  }
  // Tall blind upper arches, cream jambs, sill courses and rear-facing
  // tower windows make the same pink keep legible when viewed in reverse.
  for(const [x,z,lo,hi,w] of [[-4.65,-87.065,10.15,16.78,5.38],[5.15,-86.31,12.45,20.25,5.45],[.4,-84.73,9.51,17.45,11.65]]){
   box('trim',cream,x,hi-.13,z-.04,w+.08,.19,.13);box('trim','#dcc7ae',x,lo+.28,z-.03,w+.05,.16,.10);
   for(const s of [-1,1]){box('trim',cream,x+s*(w*.43),(hi+lo)/2,z-.032,.25,hi-lo-.13,.20);box('trim',ivory,x+s*(w*.43),hi-.4,z-.10,.40,.20,.30);}
   if(w<6){for(const s of [-1,1])rearLancet(x+s*w*.19,lo+(hi-lo)*.65,z-.09,1.00,2.30,ivory,'#ccd8d5',1);box('trim',cream,x,lo+(hi-lo)*.35,z-.07,w*.85,.11,.16);}
  }
  for(const [x,z,y,r,h] of [[4.40,-85.63,22.8,1.21,2.35],[-2.88,-84.21,23.8,1.20,2.25],[8.72,-86.53,14.58,.88,1.42],[-8.80,-84.11,11.75,1.30,1.56],[tx,tz,24,1.8,2.70]]){
   rearLancet(x,y,z-r-.03,Math.min(.76,r*.63),h,ivory,'#cbd4d0',1);
  }
  // Landing facade: two blind Gothic arcade bays flank the central real
  // portal (the surrounding walkable radius and tunnel remain unchanged).
  const baseFace=rear-.18;
  for(const side of [-1,1]){
   const x=side*5.08;
   polygon('plain','#45423d',archOutline(x,1.02,2.48,2.65,1.39,12),baseFace,[0,0,1,1],-1);
   polygon('plain','#706e69',archOutline(x,1.10,2.22,2.50,1.32,10),baseFace-.013,[0,0,1,1],-1);
   // leaded blind/closed stone bays: no ambiguous extra room entrances
   for(let j=-2;j<=2;j++)rod('metal','#676a63',[x+j*.36,1.14,baseFace-.037],[x+j*.36,3.53,baseFace-.037],.031,5);
   for(let y=1.38;y<3.65;y+=.44)box('metal','#686c66',x,y,baseFace-.038,2.12,.052,.04);
   const P=archTop(x,2.56,3.67,1.39,compact?8:12);
   for(let i=0;i<P.length-1;i++)rod('trim',cream,[P[i][0],P[i][1],baseFace-.078],[P[i+1][0],P[i+1][1],baseFace-.078],.10,6);
   for(const s of [-1,1]){
    const X=x+s*1.29;box('trim','#dfc9a7',X,2.26,baseFace-.047,.19,2.80,.21);box('trim',ivory,X,3.63,baseFace-.058,.33,.16,.24);box('trim',ivory,X,.82,baseFace-.057,.32,.20,.27);
   }
   box('stone','#b6b5a8',x,.60,baseFace-.026,2.82,.98,.20);
   box('trim',ivory,x,1.14,baseFace-.062,2.91,.18,.20);
   // Shallow buttress and masonry bands, with cast corbels below parapet.
   box('stone','#b8b5aa',side*7.20,3.42,rear+.15,.32,6.82,.48);
   box('trim',cream,side*7.20,6.77,rear-.07,.56,.22,.47);
   for(let k=0;k<5;k++)box('trim','#d9cbb4',side*(3.48+k*.77),6.75,rear-.04,.25,.38,.33);
  }
  // Rear gallery polygon. Each facet has true outward-facing normals and
  // individual gothic window geometry; no billboards or duplicate model.
  const plan=[[-1.86,-90.83],[1.86,-90.83],[4.05,-88.80],[4.05,-84.92],[1.86,-82.85],[-1.86,-82.85],[-4.05,-84.92],[-4.05,-88.80]],cz=-86.84;
  const facets=plan.map((a,i)=>{const b=plan[(i+1)%plan.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);return {a,b,len,ux:dx/len,uz:dz/len,nx:dz/len,nz:-dx/len,mx:(a[0]+b[0])/2,mz:(a[1]+b[1])/2,yaw:Math.atan2(-dz,dx)}});
  const pt=(f,u,y,o=0)=>[f.mx+u*f.ux+o*f.nx,y,f.mz+u*f.uz+o*f.nz];
  function facetFace(k,hue,f,pts,o=0,region=[0,0,1,1]){
   const b=bucket(k),st=b.p.length/3,C=color(hue),xmin=Math.min(...pts.map(p=>p[0])),xmax=Math.max(...pts.map(p=>p[0])),ymin=Math.min(...pts.map(p=>p[1])),ymax=Math.max(...pts.map(p=>p[1]));
   for(const [u,y] of pts){b.p.push(...pt(f,u,y,o));b.n.push(f.nx,0,f.nz);b.uv.push(region[0]+(region[2]-region[0])*(u-xmin)/(xmax-xmin||1),region[1]+(region[3]-region[1])*(y-ymin)/(ymax-ymin||1));b.c.push(C.r,C.g,C.b,1);}
   for(let j=1;j<pts.length-1;j++)b.i.push(st,st+j,st+j+1);
  }
  function facetBox(k,hue,f,u,y,w,h,d,o=0){const q=pt(f,u,y,o);box(k,hue,...q,w,h,d,f.yaw);}
  const floorY=7.38,glassBot=8.20,glassSpring=10.20,roofBase=12.05,roofPeak=17.45;
  for(let j=0;j<facets.length;j++){
   const f=facets[j],w=f.len;
   // Solid dark rose-brown gallery walls; profile faces emerge from the
   // existing keep, forming a single polygonal turret, not a second castle.
   facetBox('stone','#b2afa8',f,0,7.57,w,.46,.24,.01);
   facetBox('trim','#d2c7b2',f,0,7.81,w+.05,.17,.27,.04);
   facetBox('plain','#92766a',f,0,(floorY+roofBase)/2,w,roofBase-floorY,.18,-.035);
   facetBox('stone','#9f9b91',f,0,8.03,w,.58,.15,.07);
   facetBox('trim',cream,f,0,8.35,w+.04,.10,.24,.11);
   // Gothic tracery in large, deep sapphire windows. Two on the wide
   // central facet, one on the angled facets (as seen in real rear photos).
   const n=j===0?2:1,winW=j===0?1.53:Math.min(2.26,w-.36);
   for(let k=0;k<n;k++){
    const u=n===2?(k-.5)*1.75:0,archH=1.13;
    facetFace('trim',ivory,f,archOutline(u,glassBot+.16,winW+.24,glassSpring-glassBot-.10,archH+.15,compact?7:10),.09);
    facetFace('glass','#d4dfed',f,archOutline(u,glassBot+.28,winW-.03,glassSpring-glassBot-.15,archH-.07,compact?7:10),.115,[.5,0,1,.5]);
    const P=archTop(u,winW+.10,glassSpring+.06,archH+.07,compact?8:12);
    for(let i=0;i<P.length-1;i++)rod('trim',ivory,pt(f,P[i][0],P[i][1],.16),pt(f,P[i+1][0],P[i+1][1],.16),.052,6);
    for(const s of [-1,1]){facetBox('trim',cream,f,u+s*(winW/2+.04),9.24,.12,2.02,.17,.12);facetBox('trim',ivory,f,u+s*winW*.25,9.34,.043,1.88,.06,.155);}
    facetBox('trim',ivory,f,u,9.58,.07,2.46,.08,.155);
    rod('trim',cream,pt(f,u-winW*.35,9.78,.155),pt(f,u+winW*.35,9.78,.155),.035,5);
   }
   // Alternating pilasters and carved capitals at octagonal joints.
   const [ax,az]=f.a;
   cyl('trim',ivory,ax,10.06,az,.15,3.68,compact?8:12,.86);
   cyl('trim',cream,ax,8.32,az,.23,.19,10);
   cyl('trim',cream,ax,11.82,az,.25,.23,10,.8);
   const bands=compact?3:5;for(let k=0;k<bands;k++){
    const t=k/(bands-1);facetBox('stone','#b6b3a8',f,(t-.5)*(w-.22),8.04,.28,.34,.13,.14);
    facetBox('trim',cream,f,(t-.5)*(w-.3),7.24,.22,.35,.18,.12);
   }
   facetBox('trim',ivory,f,0,11.98,w+.07,.27,.27,.06);
  }
  // Copper standing-seam roof, faceted and gently flared at eaves. The
  // dark bronze is intentionally unlike the blue spires, a Paris detail.
  const roofRings=[[1.035,roofBase],[.88,12.76],[.62,14.20],[.34,15.77],[.075,roofPeak]];
  for(let row=0;row<roofRings.length-1;row++){
   const [r,y]=roofRings[row],[R,Y]=roofRings[row+1],P=(j,a,b)=>[plan[j][0]*a,b,cz+(plan[j][1]-cz)*a];
   for(let j=0;j<plan.length;j++){const k=(j+1)%plan.length,A=P(j,r,y),B=P(k,r,y),C=P(k,R,Y),D=P(j,R,Y);
    quad('plain',['#725744','#856652','#8e6c56','#735c50'][j%4],[A,B,C,D]);
    rod('metal','#584438',A,D,.044,5);rod('metal','#9d8065',A,B,.028,5);
    if(!compact){const mix=(v,w,t)=>v.map((a,i)=>a+(w[i]-a)*t);for(const t of [.30,.65])rod('metal','#594737',mix(A,B,t),mix(D,C,t),.032,5);}
   }
  }
  cyl('trim','#c9ae7c',0,roofPeak,cz,.30,.20,10);
  cyl('metal','#6f5140',0,roofPeak+.35,cz,.25,.61,8,.55);
  ball('gold',gold,0,roofPeak+.68,cz,.15,.16,.15);
  rod('gold',gold,[0,roofPeak+.80,cz],[0,roofPeak+1.14,cz],.043,6);
  // Two miniature pink stair towers at the feet of the copper gallery.
  // Their bases are completely above ground and behind the collision line.
  for(const side of [-1,1]){
   const x=side*6.28,z=-89.95;
   cyl('stone','#b3afa6',x,3.48,z,.81,6.96,compact?14:20,.97);
   cyl('trim',cream,x,6.98,z,.98,.23,18);corbelRing(x,z,6.85,.94,compact?8:12);
   tower({x,z,bottom:7.15,top:10.41,r:.73,col:lightPink,roofH:2.70,roofCol:royal,n:compact?12:18,windows:false});
   rearLancet(x,8.76,z-.75,.44,1.02,ivory,'#b8c6c9',1);
  }
  // Decorative open parapet on the raised gallery landing: stout stone
  // arches appear at ground level, the gallery above is not a player portal.
  for(const s of [-1,1]){
   const X=s*5.10;
   box('stone','#b8b5aa',X,7.65,rear+.1,2.37,.84,.41);
   box('trim',cream,X,8.10,rear-.02,2.54,.17,.44);
   for(let j=0;j<3;j++)box('trim',ivory,X+(j-1)*.78,7.89,rear-.12,.44,.38,.18);
  }
  // Real Fantasyland-facing lower fortress is continuous masonry. The
  // original central/hall Boolean carve left visible blue sky and the
  // underside of the vault between the rear pavilion and the side
  // towers. Permanently close those shoulders with structural ashlar
  // foundations and stepped curtain walls; do NOT fill the hall itself.
  // All work is inside the already-solid castle envelope. Keep the
  // authentic Paris hillside above the wall, not exposed blocky rock feet.
  const shoulderTop=7.15,sideRear=-90.52;
  const supportTone='#b8b3a6',ashlarTone='#b5b3a7',copingTone='#d7c9b2';
  for(const side of [-1,1]){
   // Outboard foundations stop at x=6.45, outside the expanded hall.
   // Tie the existing suspended lower pink turrets into the ground.
   const coreX=side*(side<0?8.65:9.00),coreW=side<0?4.40:5.10;
   const coreY=side<0?9.0:10.55;
   box('stone',supportTone,coreX,coreY*.5,-83.2,coreW,coreY,10.35);
   box('trim',copingTone,coreX,coreY-.12,-83.2,coreW+.14,.24,10.40);
   // Inner upper support is entirely above the 7.15m hall ceiling.
   // It fills the floating gap below the existing pink wing without
   // placing any surface in the playable vaulted space.
   const capTop=side<0?10.12:12.15;
   const capBottom=castleHall.ceiling+.08;
   const capX=side<0?-4.65:5.15,capZ=side<0?-82.26:-82.15,capW=side<0?5.4:5.5,capD=side<0?9.60:8.30;
   box('stone','#afa89a',capX,(capBottom+capTop)/2,capZ,capW,capTop-capBottom,capD);
   box('trim',copingTone,capX,capTop-.055,capZ,capW+.08,.13,capD+.08);
   // Rear solid spandrels are beyond the wider hall end, with the
   // central 5.18m Gothic opening preserved through every course.
   box('stone',ashlarTone,side*5.11,4.19,-89.08,4.18,8.38,3.10);
   box('trim',copingTone,side*5.11,8.34,-89.08,4.28,.18,3.14);
   // Outer side curtain intersects the existing round towers. Its
   // top follows the terrain in three masonry tiers like a retaining
   // fortress, with no open void visible through to backstage.
   const sideX=side*13.84;
   const steps=[[-79.5,-82.25,5.25],[-82.25,-86.2,6.4],[-86.2,-90.55,6.0]];
   for(const [za,zb,h] of steps){
    const len=za-zb,zm=(za+zb)*.5;
    box('stone',ashlarTone,sideX,h*.5,zm,.88,h,len+.04);
    box('stone','#aaa89b',sideX,.32,zm,1.08,.60,len+.055);
    box('trim',copingTone,sideX,h-.095,zm,1.03,.19,len+.09);
    box('trim',copingTone,sideX,h-.58,zm,.97,.12,len+.045);
    // Cream corbels and shallow crenellations reveal the wall's relief.
    for(let z=zb+.36;z<za-.27;z+=.78){
     box('trim','#cbbda8',sideX+side*.43,h-.42,z,.34,.38,.25);
     box('stone',ashlarTone,sideX,h+.21,z,.83,.44,.45);
     box('trim',copingTone,sideX,h+.44,z,.96,.12,.51);
    }
    // A taper-like stepped buttress at each section seam.
    const z=zb+.20;
    box('stone',supportTone,sideX+side*.48,h*.28,z,.68,h*.56,.88);
    box('stone','#bdb8a8',sideX+side*.29,h*.70,z,.62,h*.28,.72);
    box('trim',copingTone,sideX+side*.29,h*.84,z,.71,.16,.82);
   }
   // Rear cross-wall fills the low rocky side yard to the outside
   // of the decorated pavilion. Lower than the gallery to retain the
   // asymmetrical pink/blue spire skyline and rear stained-glass view.
   const edge0=7.12,edge1=14.28,wallW=edge1-edge0,wallX=side*(edge0+edge1)*.5,wallH=side<0?5.89:5.35;
   box('stone','#b6b3a6',wallX,wallH*.5,sideRear,wallW,wallH,.79);
   box('stone','#a7a598',wallX,.28,sideRear-.03,wallW+.04,.52,.90);
   box('trim',copingTone,wallX,wallH-.12,sideRear-.02,wallW+.09,.22,.94);
   box('trim','#cec0a8',wallX,wallH-.66,sideRear-.03,wallW,.13,.87);
   for(let u=edge0+.42;u<edge1-.32;u+=.81){
    const x=side*u;
    box('trim','#caba9f',x,wallH-.42,sideRear-.40,.29,.44,.31);
    box('stone',ashlarTone,x,wallH+.28,sideRear,.48,.46,.74);
    box('trim',copingTone,x,wallH+.53,sideRear,.56,.11,.86);
   }
   // Raised ashlar piers and narrow blind arrow slits break up large
   // stone spans, borrowing the actual Paris retaining wall's language.
   for(const u of [8.0,11.08,13.72]){
    const x=side*u;
    box('stone','#beb8a8',x,wallH*.26,sideRear-.34,.66,wallH*.52,.53);
    box('stone',supportTone,x,wallH*.67,sideRear-.26,.53,wallH*.32,.39);
    box('trim',copingTone,x,wallH*.84,sideRear-.29,.65,.14,.48);
   }
   const recessZ=sideRear-.417;
   for(const u of [9.48,12.23]){
    const x=side*u,y=wallH*.58,sh=.87,rise=.44,w=.57;
    polygon('plain','#585955',archOutline(x,y-.78,w,sh,rise,compact?5:7),recessZ,[0,0,1,1],-1);
    const P=archTop(x,w+.10,y+.09,rise+.05,compact?5:7);
    for(let i=0;i<P.length-1;i++)rod('trim',copingTone,[P[i][0],P[i][1],recessZ-.018],[P[i+1][0],P[i+1][1],recessZ-.018],.039,5);
    box('trim',copingTone,x,y-.80,recessZ-.02,.75,.12,.17);
   }
  }
  // Individual stone tower drums underneath pink turrets replace the
  // conspicuous hanging circular base rings in the player's photograph.
  for(const [x,z,r,h] of [[-8.80,-84.11,1.36,8.66],[-7.11,-80.54,1.02,8.55],[7.93,-81.96,1.12,12.36],[8.72,-86.53,.92,11.91]]){
   cyl('stone',supportTone,x,h*.5,z,r,h,compact?14:20,.96);
   cyl('trim',copingTone,x,h-.085,z,r+.12,.21,compact?14:20);
   cyl('trim','#c4b79d',x,Math.min(h-.54,h*.72),z,r+.055,.12,16);
  }
  root.metadata={walkThrough:true};
 }
 let vertices=0,triangles=0,minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity,maxY=-Infinity;
 for(const [key,b] of groups){const vd=new B.VertexData();vd.positions=b.p;vd.normals=b.n;vd.uvs=b.uv;vd.colors=b.c;vd.indices=b.i;const m=new B.Mesh('paris-castle-'+key+'-batch',scene);vd.applyToMesh(m);m.material=mats[key];m.parent=root;m.isPickable=false;m.receiveShadows=false;vertices+=m.getTotalVertices();triangles+=m.getTotalIndices()/3;for(let i=0;i<b.p.length;i+=3){minX=Math.min(minX,b.p[i]);maxX=Math.max(maxX,b.p[i]);maxY=Math.max(maxY,b.p[i+1]);minZ=Math.min(minZ,b.p[i+2]);maxZ=Math.max(maxZ,b.p[i+2]);}if(shadows&&['stone','pink','roof','roofPattern','rock'].includes(key))shadows.addShadowCaster(m);}
 root.metadata={authored:true,detailPass:walkThrough?5:tourReady?2:1,closedInterior:!walkThrough,tourPortal:tourReady,walkThrough,rearGallery:walkThrough,closedShoulders:walkThrough,roseWindow:true,asymmetric:true,highTower:43.3,staticBatches:groups.size,vertices,triangles,bounds:{minX,maxX,minZ,maxZ,maxY},frontZ:castleExteriorLayout.frontZ};return root;
}
