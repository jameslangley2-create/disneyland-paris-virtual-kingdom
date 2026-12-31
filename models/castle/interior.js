// Original ground-level walk-throughs representing the elevated Paris
// story gallery and subterranean dragon cavern. The gallery entrance uses the supplied Remixed attraction artwork.
import {makeGalleryArt} from './interior-art.js?v=2';
import {castleGalleryRoom,dragonCavernRoom,galleryStair,galleryOverlook,galleryColumns,galleryLecterns,dragonEnclosure} from './interior-layout.js?v=hall1';
const rgb={ivory:'#e8dbc1',cream:'#d0b89a',stone:'#b4a092',gold:'#bda168',dark:'#4f4746',wood:'#72513f',iron:'#393d38',glass:'#e9e4ff',red:'#914d58'};
function makeKit(scene,root,prefix,compact){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,groups=new Map(),mats={},colors=new Map(),cyls=new Map(),unit=B.VertexData.CreateBox({size:1}),sphere=B.VertexData.CreateSphere({diameter:1,segments:compact?5:8}),zero=Q.Identity(),p=new V(),n=new V(),out=new V(),rot=new B.Matrix();
 let seed=prefix==='gallery'?811:384;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 let part='static';
 function mat(id,texture=null,opts={}){const m=new B.StandardMaterial(prefix+'-'+id,scene);m.diffuseColor.set(1,1,1);m.specularColor.set(.055,.055,.055);m.maxSimultaneousLights=5;if(texture)m.diffuseTexture=texture;if(opts.em)m.emissiveColor.set(...opts.em);if(opts.alpha!==undefined)m.alpha=opts.alpha;if(opts.double)m.backFaceCulling=false;if(opts.gloss){m.specularColor.set(...opts.gloss);m.specularPower=48;}if(opts.unlit)m.disableLighting=true;mats[id]=m;return m;}
 function tex(id,n=256){const t=new B.DynamicTexture(prefix+'-original-'+id,n,scene,true),c=t.getContext();c.fillStyle='#cec8bb';c.fillRect(0,0,n,n);
  if(id==='galleryFloor'){const cols=4,rows=5,dx=n/cols,dy=n/rows;c.fillStyle='#a99b8c';c.fillRect(0,0,n,n);for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){const x=i*dx+(j%2)*dx/2,y=j*dy,l=212+rnd()*25,g=c.createLinearGradient(x,y,x+dx,y+dy);g.addColorStop(0,'rgb('+Math.round(l+4)+','+Math.round(l)+','+Math.round(l-6)+')');g.addColorStop(1,'rgb('+Math.round(l-9)+','+Math.round(l-12)+','+Math.round(l-18)+')');c.fillStyle=g;c.fillRect(x+1.4,y+1.4,dx-2.7,dy-2.7);c.fillStyle='rgba(255,246,222,.22)';c.fillRect(x+2.5,y+2.5,dx-5,1);c.fillStyle='rgba(104,89,72,.14)';c.fillRect(x+2,y+dy-2.4,dx-4,1);
   for(let q=0;q<70;q++){const l=140+rnd()*95;c.fillStyle='rgba('+Math.floor(l)+','+Math.floor(l-2)+','+Math.floor(l-7)+',.055)';c.fillRect(x+4+rnd()*(dx-8),y+4+rnd()*(dy-8),1+rnd()*2,1+rnd()*2);}if((i+j)%4===0){c.strokeStyle='rgba(130,113,91,.12)';c.lineWidth=.65;c.beginPath();c.moveTo(x+dx*.13,y+dy*.68);c.quadraticCurveTo(x+dx*.42,y+dy*.48,x+dx*.85,y+dy*.62);c.stroke();}}}
  else if(id==='vaultPaint'){c.fillStyle='#e7d9c4';c.fillRect(0,0,n,n);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=i*n/4,y=j*n/4,w=n/4;c.strokeStyle='rgba(164,132,105,.30)';c.lineWidth=1.5;c.strokeRect(x+3,y+3,w-6,w-6);c.strokeStyle='rgba(165,143,108,.16)';c.strokeRect(x+7,y+7,w-14,w-14);const X=x+w/2,Y=y+w/2,r=w*.095;
   c.strokeStyle='rgba(100,132,135,.45)';c.lineWidth=1.1;c.beginPath();c.arc(X,Y,r*1.80,0,Math.PI*2);c.stroke();for(let a=0;a<4;a++){const t=a*Math.PI/2;c.save();c.translate(X,Y);c.rotate(t);c.fillStyle='rgba(126,149,142,.47)';c.beginPath();c.moveTo(0,-r*.12);c.quadraticCurveTo(-r*.64,-r*.95,0,-r*1.50);c.quadraticCurveTo(r*.64,-r*.95,0,-r*.12);c.fill();c.restore();}c.fillStyle='rgba(170,135,97,.63)';c.beginPath();c.arc(X,Y,r*.30,0,Math.PI*2);c.fill();}
   for(let i=0;i<1200;i++){c.fillStyle='rgba(123,107,87,.035)';c.fillRect(rnd()*n,rnd()*n,1+rnd()*2,1+rnd()*2);}}
  else if(id==='leather'){const g=c.createLinearGradient(0,0,n,n);g.addColorStop(0,'#a5a891');g.addColorStop(.5,'#7c886a');g.addColorStop(1,'#525d4c');c.fillStyle=g;c.fillRect(0,0,n,n);for(let j=0;j<90;j++){const x=rnd()*n,y=rnd()*n;c.strokeStyle='rgba(45,50,38,'+(.06+rnd()*.17)+')';c.lineWidth=.8+rnd()*1.15;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+10,y-16,x+24,y+12,x+35,y-4);c.stroke();}for(let i=0;i<700;i++){c.fillStyle='rgba(218,219,173,.075)';c.fillRect(rnd()*n,rnd()*n,1,1);}}
  else if(id==='stone'||id==='floor'){const cols=id==='floor'?8:6,rows=id==='floor'?8:12,dx=n/cols,dy=n/rows;c.fillStyle='#aaa79e';c.fillRect(0,0,n,n);for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){const x=i*dx+(j%2)*dx/2,y=j*dy,l=185+rnd()*57;c.fillStyle='rgb('+l+','+(l-1)+','+(l-5)+')';c.fillRect(x+1,y+1,dx-2,dy-2);c.fillStyle='rgba(255,244,220,.16)';c.fillRect(x+2,y+2,dx-4,1);c.fillStyle='rgba(62,52,45,.14)';c.fillRect(x+1,y+dy-2,dx-2,1);}}
  else if(id==='grain'||id==='rock'){c.fillStyle=id==='grain'?'#d0c3ad':'#b3b1a1';c.fillRect(0,0,n,n);for(let i=0;i<(id==='rock'?2500:1000);i++){const l=135+rnd()*110;c.fillStyle='rgba('+l+','+(l-2)+','+(l-7)+',.13)';c.fillRect(rnd()*n,rnd()*n,1+rnd()*4,1+rnd()*2);}if(id==='rock'){for(let i=0;i<110;i++){const x=rnd()*n,y=rnd()*n;c.strokeStyle='rgba(37,42,33,.15)';c.lineWidth=.7+rnd()*1.5;c.beginPath();c.moveTo(x,y);c.lineTo(x+3-rnd()*9,y+15+rnd()*23);c.stroke();}for(let i=0;i<20;i++){const y=rnd()*n;c.strokeStyle=i%2?'rgba(190,181,151,.14)':'rgba(56,68,49,.15)';c.lineWidth=2+rnd()*4;c.beginPath();c.moveTo(0,y);for(let x=15;x<n;x+=15)c.lineTo(x,y+Math.sin(x*.06+i)*3+rnd()*2);c.stroke();}}}
  else if(id==='wood'){c.fillStyle='#d3c1a7';c.fillRect(0,0,n,n);for(let x=0;x<n;x+=4){c.strokeStyle='rgba(55,38,25,'+(.035+rnd()*.14)+')';c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+4,n*.30,x-3,n*.78,x+1,n);c.stroke();}}
  else if(id==='scale'){c.fillStyle='#71836a';c.fillRect(0,0,n,n);const rows=12,dx=n/10,dy=n/rows;for(let j=0;j<rows;j++)for(let i=-1;i<10;i++){const x=i*dx+(j%2)*dx*.5,y=j*dy,l=166+rnd()*80;c.fillStyle='rgb('+Math.round(l*.83)+','+Math.round(l)+','+Math.round(l*.74)+')';c.beginPath();c.moveTo(x+1,y+1);c.quadraticCurveTo(x+dx/2,y-3,x+dx-1,y+1);c.lineTo(x+dx-1,y+dy*.53);c.quadraticCurveTo(x+dx/2,y+dy+3,x+1,y+dy*.53);c.closePath();c.fill();c.strokeStyle='rgba(22,37,25,.55)';c.lineWidth=.9;c.stroke();c.fillStyle='rgba(223,242,180,.12)';c.fillRect(x+5,y+3,dx-10,1.5);}}
  else if(id==='water'){const g=c.createLinearGradient(0,0,n,n);g.addColorStop(0,'#355e4c');g.addColorStop(.36,'#77935b');g.addColorStop(.68,'#53775e');g.addColorStop(1,'#244e52');c.fillStyle=g;c.fillRect(0,0,n,n);for(let j=0;j<8;j++){const x=rnd()*n,y=rnd()*n,r=n*(.13+rnd()*.17),G=c.createRadialGradient(x,y,1,x,y,r);G.addColorStop(0,j%3?'rgba(194,218,130,.31)':'rgba(226,181,90,.26)');G.addColorStop(1,'rgba(118,152,114,0)');c.fillStyle=G;c.fillRect(x-r,y-r,2*r,2*r);}for(let j=0;j<120;j++){c.strokeStyle='rgba(193,219,151,'+(.04+rnd()*.14)+')';c.lineWidth=.5+rnd()*1.2;const x=rnd()*n,y=rnd()*n;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+12,y-3,x+24,y+4,x+40+j%9*5,y);c.stroke();}}
  t.update();t.wrapU=B.Texture.WRAP_ADDRESSMODE;t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=compact?2:4;return t;}
 const color=h=>{if(!colors.has(h))colors.set(h,B.Color3.FromHexString(h));return colors.get(h);};const bucket=k=>{const id=part+'/'+k;if(!groups.has(id))groups.set(id,{part,k,p:[],n:[],uv:[],c:[],i:[]});return groups.get(id);};
 function append(k,src,at,sc,q,hue){const b=bucket(k),start=b.p.length/3,m=B.Matrix.FromQuaternionToRef(q,rot),C=color(hue);
  for(let j=0;j<src.positions.length;j+=3){p.set(src.positions[j]*sc[0],src.positions[j+1]*sc[1],src.positions[j+2]*sc[2]);V.TransformCoordinatesToRef(p,m,out);const x=out.x+at[0],y=out.y+at[1],z=out.z+at[2];b.p.push(x,y,z);n.set(src.normals[j]/sc[0],src.normals[j+1]/sc[1],src.normals[j+2]/sc[2]);V.TransformNormalToRef(n,m,out);out.normalize();b.n.push(out.x,out.y,out.z);if(['stone','floor','rock','wood','grain'].includes(k))b.uv.push((Math.abs(out.x)>.65?z:x)/(k==='floor'?3:2.8),(Math.abs(out.y)>.65?z:y)/(k==='floor'?3:2.8));else b.uv.push(src.uvs?.[j/3*2]??0,src.uvs?.[j/3*2+1]??0);b.c.push(C.r,C.g,C.b,1);}
  for(const i of src.indices)b.i.push(start+i);
 }
 function box(k,h,x,y,z,w,H,d,yaw=0){append(k,unit,[x,y,z],[w,H,d],yaw?Q.RotationAxis(B.Axis.Y,yaw):zero,h);}
 function cyl(k,h,x,y,z,r,H,N=12,top=1,rz=1){const id=N+'/'+top;if(!cyls.has(id))cyls.set(id,B.VertexData.CreateCylinder({diameterBottom:1,diameterTop:top,height:1,tessellation:N}));append(k,cyls.get(id),[x,y,z],[2*r,H,2*r*rz],zero,h);}
 function ball(k,h,x,y,z,rx,ry=rx,rz=rx){append(k,sphere,[x,y,z],[rx*2,ry*2,rz*2],zero,h);}
 function rod(k,h,a,c,r=.04,N=6,top=1){const A=V.FromArray(a),D=V.FromArray(c).subtract(A),L=D.length();if(L<.001)return;const open=r<.13,id='rod/'+N+'/'+top+'/'+open;if(!cyls.has(id))cyls.set(id,B.VertexData.CreateCylinder({diameterBottom:1,diameterTop:top,height:1,tessellation:N,cap:open?B.Mesh.NO_CAP:B.Mesh.CAP_ALL}));append(k,cyls.get(id),A.add(D.scale(.5)).asArray(),[r*2,L,r*2],Q.FromUnitVectorsToRef(V.Up(),D.normalizeToNew(),new Q()),h);}
 function quad(k,h,pts,uv=null){const b=bucket(k),start=b.p.length/3,A=V.FromArray(pts[0]),N=V.Cross(V.FromArray(pts[2]).subtract(A),V.FromArray(pts[1]).subtract(A)).normalize(),C=color(h);for(let j=0;j<4;j++){const [x,y,z]=pts[j];b.p.push(x,y,z);b.n.push(N.x,N.y,N.z);b.uv.push(...(uv?uv[j]:[(Math.abs(N.x)>.65?z:x)/2.8,(Math.abs(N.y)>.65?z:y)/2.8]));b.c.push(C.r,C.g,C.b,1);}b.i.push(start,start+1,start+2,start,start+2,start+3);}
 function frame(x,z,yaw){const c=Math.cos(yaw),s=Math.sin(yaw);return {c,s,yaw,at:(u,y,d)=>[x+c*u+s*d,y,z-s*u+c*d]};}
 function fbox(f,k,h,u,y,d,w,H,dep){append(k,unit,f.at(u,y,d),[w,H,dep],Q.RotationAxis(B.Axis.Y,f.yaw),h);}
 function polygon(f,k,h,pts,d,r=[0,0,1,1]){const b=bucket(k),start=b.p.length/3,C=color(h),x0=Math.min(...pts.map(p=>p[0])),x1=Math.max(...pts.map(p=>p[0])),y0=Math.min(...pts.map(p=>p[1])),y1=Math.max(...pts.map(p=>p[1]));for(const [x,y] of pts){b.p.push(...f.at(x,y,d));b.n.push(f.s,0,f.c);b.uv.push(r[0]+(r[2]-r[0])*(x1-x)/(x1-x0||1),r[1]+(r[3]-r[1])*(y-y0)/(y1-y0||1));b.c.push(C.r,C.g,C.b,1);}for(let j=1;j<pts.length-1;j++)b.i.push(start,start+j+1,start+j);}
 function arc(f,k,h,u,y,d,rx,ry,a0,a1,r=.045,N=14){for(let j=0;j<N;j++){const a=a0+(a1-a0)*j/N,b=a0+(a1-a0)*(j+1)/N;rod(k,h,f.at(u+rx*Math.cos(a),y+ry*Math.sin(a),d),f.at(u+rx*Math.cos(b),y+ry*Math.sin(b),d),r,6);}}
 function ring(k,h,x,y,z,r,rz=r,N=32,t=.045){for(let j=0;j<N;j++){const a=j*2*Math.PI/N,b=(j+1)*2*Math.PI/N;rod(k,h,[x+r*Math.cos(a),y,z+rz*Math.sin(a)],[x+r*Math.cos(b),y,z+rz*Math.sin(b)],t,6);}}
 function loft(k,h,paths,N=compact?12:18,scaleUV=3,lower=null){const b=bucket(k),C=color(h),low=lower?color(lower):C,start=b.p.length/3;
  for(let j=0;j<paths.length;j++){const [x,y,z,rx,ry=rx]=paths[j],A=V.FromArray(paths[Math.max(0,j-1)].slice(0,3)),D=V.FromArray(paths[Math.min(paths.length-1,j+1)].slice(0,3)).subtract(A).normalize(),ref=Math.abs(D.y)>.92?new V(1,0,0):V.Up(),side=V.Cross(ref,D).normalize(),up=V.Cross(D,side).normalize();for(let i=0;i<=N;i++){const a=i*2*Math.PI/N,cos=Math.cos(a),sin=Math.sin(a),v=new V(x,y,z).add(side.scale(cos*rx)).add(up.scale(sin*ry)),norm=side.scale(cos/Math.max(rx,.005)).add(up.scale(sin/Math.max(ry,.005))).normalize(),mix=lower?Math.max(0,-sin)*.80:0;b.p.push(...v.asArray());b.n.push(...norm.asArray());b.uv.push(i/N*scaleUV,j/Math.max(1,paths.length-1)*scaleUV*1.5);b.c.push(C.r*(1-mix)+low.r*mix,C.g*(1-mix)+low.g*mix,C.b*(1-mix)+low.b*mix,1);}}
  for(let j=0;j<paths.length-1;j++)for(let i=0;i<N;i++){const a=start+j*(N+1)+i,c=a+N+1;b.i.push(a,c,a+1,a+1,c,c+1);}
 }
 function finish(pivots={}){let vertices=0,triangles=0,meshes=[];for(const [id,b] of groups){const vd=new B.VertexData();vd.positions=b.p;vd.normals=b.n;vd.uvs=b.uv;vd.colors=b.c;vd.indices=b.i;const m=new B.Mesh(prefix+'-'+id.replace('/','-')+'-batch',scene);vd.applyToMesh(m);m.material=mats[b.k];const pivot=pivots[b.part];m.parent=pivot||root;if(pivot)m.position.copyFrom(pivot.position.negate());m.isPickable=false;m.receiveShadows=false;meshes.push(m);vertices+=m.getTotalVertices();triangles+=m.getTotalIndices()/3;}return {vertices,triangles,meshes};}
 function label(f,txt,sub,u,y,d,w,h){const t=new B.DynamicTexture(prefix+'-original-sign-'+txt,{width:768,height:256},scene,true),c=t.getContext();c.fillStyle='#51463a';c.fillRect(0,0,768,256);c.strokeStyle='#c9ad72';c.lineWidth=6;c.strokeRect(9,9,750,238);c.strokeStyle='#927445';c.lineWidth=2;c.strokeRect(20,20,728,216);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f7e5b9';c.font='bold 70px Georgia';c.fillText(txt,384,sub?98:128,710);if(sub){c.font='30px Georgia';c.fillText(sub,384,176,710);}t.update();const m=new B.StandardMaterial(prefix+'-sign-'+txt,scene);m.emissiveTexture=t;m.disableLighting=true;m.backFaceCulling=false;const o=B.MeshBuilder.CreatePlane(prefix+'-'+txt+'-sign',{width:w,height:h},scene);o.position.set(...f.at(u,y,d));o.rotation.y=f.yaw+Math.PI;o.parent=root;o.material=m;o.isPickable=false;}
 function lampGroup(meshes,lights){for(const [name,x,y,z,hex,intensity,range] of lights){const l=new B.PointLight(prefix+'-'+name,new V(x,y,z),scene);l.parent=root;l.diffuse=B.Color3.FromHexString(hex);l.specular=B.Color3.FromHexString(hex);l.intensity=intensity;l.range=range;l.includedOnlyMeshes=[...meshes];}}
 return {B,V,Q,mat,tex,mats,box,cyl,ball,rod,quad,frame,fbox,polygon,arc,ring,loft,finish,label,lampGroup,rnd,setPart:p=>part=p};
}
function archPts(u,bottom,w,h,n=14){const r=w/2,s=bottom+h*.61,rise=h*.39,P=[[u-r,bottom],[u+r,bottom],[u+r,s]];for(let j=1;j<=n;j++){const a=j*Math.PI/3/n;P.push([u-r+2*r*Math.cos(a),s+rise*Math.sin(a)/(.8660254)]);}for(let j=n-1;j>=0;j--){const a=j*Math.PI/3/n;P.push([u+r-2*r*Math.cos(a),s+rise*Math.sin(a)/(.8660254)]);}return P;}
function archTop(u,bottom,w,h,n=12){const r=w/2,s=bottom+h*.61,rise=h*.39,P=[];for(let j=0;j<=n;j++){const a=j*Math.PI/3/n;P.push([u-r+2*r*Math.cos(a),s+rise*Math.sin(a)/.8660254]);}for(let j=n-1;j>=0;j--){const a=j*Math.PI/3/n;P.push([u+r-2*r*Math.cos(a),s+rise*Math.sin(a)/.8660254]);}return P;}
export function buildCastleGallery(scene,shadows){
 const B=BABYLON,root=new B.TransformNode('castle-stained-glass-gallery',scene);root.position.set(castleGalleryRoom.x,0,castleGalleryRoom.z);const compact=!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches,K=makeKit(scene,root,'gallery',compact);
 const {box,cyl,ball,rod,quad,frame,fbox,polygon,arc,ring,loft,mat,tex}=K;
 const {ivory,cream,stone,gold,dark,wood,iron}=rgb;
 mat('stone',tex('stone',512),{double:true});mat('grain',tex('grain',256));mat('floor',tex('galleryFloor',512),{double:true,em:[.045,.038,.040],gloss:[.075,.070,.066]});mat('vault',tex('vaultPaint',512),{double:true,em:[.14,.105,.071]});mat('plain',null,{double:true});mat('wood',tex('wood',256));mat('gold',null,{gloss:[.25,.23,.18]});mat('iron');mat('light',null,{em:[.43,.30,.14]});mat('colorPatch',null,{alpha:.15,em:[.17,.14,.21],double:true});
 const art=makeGalleryArt(B,scene,compact);mat('glass',art.glass,{em:[.76,.73,.78],unlit:true,double:true});K.mats.glass.emissiveTexture=art.glass;mat('fabric',art.fabric,{em:[.08,.06,.035],double:true});
 // Annular, tiled gallery floor with authentic upstairs overlook. The safe
 // collider encloses the entire central well and every railing segment.
 const O=galleryOverlook,N=compact?56:80,angles=Array.from({length:N},(_,i)=>i*Math.PI*2/N);
 for(const X of [-17,17])for(const Z of [-18,18])angles.push((Math.atan2(Z-O.z,X)+Math.PI*2)%(Math.PI*2));
 angles.sort((a,b)=>a-b);
 function floorPt(t,outer){const x=Math.cos(t),z=Math.sin(t);if(!outer)return [O.x+O.rx*.91*x,.055,O.z+O.rz*.91*z];const a=Math.abs(x)>.0001?17/Math.abs(x):Infinity,b=Math.abs(z)>.0001?(z>0?18-O.z:18+O.z)/Math.abs(z):Infinity,r=Math.min(a,b);return [x*r,.055,O.z+z*r];}
 for(let i=0;i<angles.length;i++){const a=angles[i],b=angles[(i+1)%angles.length];if(Math.abs(a-b)<.00001)continue;quad('floor','#d5cbbc',[floorPt(a,false),floorPt(a,true),floorPt(b,true),floorPt(b,false)]);}
 // Glimpse a lower ornamental vestibule through the protected balcony well.
 box('floor','#918a94',0,-2.9,O.z,8.25,.18,8.35);
 for(let i=0;i<12;i++){const a=i*Math.PI/6,x=4.05*Math.cos(a),z=O.z+4.15*Math.sin(a);cyl('stone','#b5a68e',x,-1.38,z,.24,2.62,12);ball('light','#e2bf83',x,-.72,z,.07,.13,.07,5);}
 ring('grain','#c7b28e',0,.09,O.z,O.rx*.93,O.rz*.93,compact?40:56,.15);ring('grain',ivory,0,1.06,O.z,O.rx*.94,O.rz*.94,compact?40:56,.095);
 ring('grain',cream,0,.29,O.z,O.rx*.94,O.rz*.94,compact?40:56,.075);
 // Paris-inspired carved heart-scroll balustrade around the central well.
 for(let j=0;j<24;j++){const a=j*Math.PI/12,b=(j+1)*Math.PI/12,X=O.rx*.94*Math.cos(a),Z=O.z+O.rz*.94*Math.sin(a),U=O.rx*.94*Math.cos(b),W=O.z+O.rz*.94*Math.sin(b);
  rod('grain',ivory,[X,.30,Z],[X,1.03,Z],.060,6);
  const pts=[[-.42,.80],[-.32,.91],[-.18,.93],[-.06,.85],[0,.75],[.06,.85],[.18,.93],[.32,.91],[.42,.80],[.38,.65],[.25,.51],[0,.34],[-.25,.51],[-.38,.65],[-.42,.80]];
  for(let i=0;i<pts.length-1;i++){const P=([u,y])=>[X+(U-X)*(u+.5),y,Z+(W-Z)*(u+.5)];rod('grain',ivory,P(pts[i]),P(pts[i+1]),.046,5);}
  for(const sign of [-1,1]){const t=sign<0?.10:.90;ball('grain',cream,X+(U-X)*t,.42,Z+(W-Z)*t,.066,.085,.066);}
 }
  // Continuous carved sandstone wall envelope, paneled lower dados and pilasters.
 for(const s of [-1,1]){box('stone','#bbac99',s*17.12,5.0,0,.53,10.0,36.55);box('grain','#c2ab8a',s*16.76,.65,0,.27,1.11,36.4);box('grain',cream,s*16.63,1.25,0,.21,.15,36.3);
  box('stone','#c1ae9f',0,5.0,s*18.13,34.55,10.0,.53);box('grain','#bca687',0,.65,s*17.78,34.2,1.11,.25);box('grain',cream,0,1.25,s*17.64,34.2,.15,.20);
 }
 const Fminus=frame(-16.75,0,Math.PI/2),Fplus=frame(16.75,0,-Math.PI/2),Fback=frame(0,-17.73,0),Ffront=frame(0,17.73,Math.PI);
 function gothic(f,u,bottom,w,h,d,region,shade='#ffffff'){
  polygon(f,'grain',cream,archPts(u,bottom-.10,w+.40,h+.22),d);
  polygon(f,'plain','#554b45',archPts(u,bottom+.07,w-.02,h-.06),d+.105);
  polygon(f,'glass',shade,archPts(u,bottom+.14,w-.25,h-.21),d+.145,region);
  const p=archTop(u,bottom-.05,w+.24,h+.12,14);for(let j=0;j<p.length-1;j++){rod('grain',ivory,f.at(p[j][0],p[j][1],d+.18),f.at(p[j+1][0],p[j+1][1],d+.18),.11,8);}
  for(const s of [-1,1]){fbox(f,'grain',ivory,u+s*w*.49,bottom+h*.31,d+.18,.16,h*.61,.18);fbox(f,'grain',cream,u+s*w*.28,bottom+h*.34,d+.20,.10,h*.65,.12);}
  rod('grain',ivory,f.at(u,bottom+.25,d+.22),f.at(u,bottom+h*.72,d+.22),.075,7);
  const r=w*.15;arc(f,'grain',ivory,u,bottom+h*.76,d+.225,r,r*.83,0,Math.PI*2,.047,16);
  fbox(f,'grain',ivory,u,bottom-.13,d+.23,w+.49,.20,.37);
 // Fine Gothic inner tracery: paired slender lancets in each major window
 // and a small sculpted quatrefoil at the upper aperture.
 for(const s of [-1,1]){const X=u+s*w*.22;const A=archTop(X,bottom+.2,w*.34,h*.58,8);for(let i=0;i<A.length-1;i++)rod('grain','#e3d3b6',f.at(A[i][0],A[i][1],d+.26),f.at(A[i+1][0],A[i+1][1],d+.26),.043,5);}
 for(let i=0;i<4;i++){const a=i*Math.PI/2;arc(f,'grain','#d6c2a0',u+Math.cos(a)*r*.44,bottom+h*.76+Math.sin(a)*r*.37,d+.26,r*.31,r*.28,0,Math.PI*2,.026,8);}

  // tiny coloured pools on the floor beneath the actual glowing windows
  // (translucent, decorative only, confined to the room).
  for(let j=0;j<3;j++){const col=['#8a9de3','#cd83b3','#75bbc2'][j],c=f.at(u+(j-1)*w*.22,.077,d+1.3);
   const C=f.at(u+(j-1)*w*.22,.077,d+3.0),W=w*.15;quad('colorPatch',col,[[c[0]-W*f.c,.077,c[2]+W*f.s],[C[0]-W*f.c,.077,C[2]+W*f.s],[C[0]+W*f.c,.077,C[2]-W*f.s],[c[0]+W*f.c,.077,c[2]-W*f.s]]);
  }
 }
 // Window locations deliberately distinct from side cavern doorway.
 for(const [f,u,i] of [[Fminus,-12,0],[Fminus,-4.8,1],[Fminus,2.6,2],[Fminus,10.1,3],[Fplus,11.2,4],[Fplus,-3.2,5],[Fplus,4.2,6]])gothic(f,u,1.56,5.28,6.74,.13,art.rg[i]);
 // The back-wall rose window is visible above the grand staircase landing.
 // Set the rose just above the new Remixed attraction plaque, leaving a
 // physical clearance between the sign, lancet arch and coloured glass.
 const roseY=10.53,roseRX=2.00,roseRY=1.28;
 const circ=Array.from({length:40},(_,i)=>[roseRX*Math.cos(i*Math.PI/20),roseY+roseRY*Math.sin(i*Math.PI/20)]);
 polygon(Fback,'grain',cream,circ,.15);polygon(Fback,'glass','#ffffff',circ.map(([x,y])=>[x*.89,roseY+(y-roseY)*.89]),.24,art.rg[7]);arc(Fback,'gold',gold,0,roseY,.27,roseRX*.92,roseRY*.91,0,Math.PI*2,.08,28);
 // Two large richly woven original medieval tapestries flank staircase.
 for(const s of [-1,1]){const u=s*10.2;fbox(Fback,'wood','#594438',u,5.20,.13,6.35,5.75,.17);polygon(Fback,'fabric','#ffffff',[[u-2.94,2.53],[u+2.94,2.53],[u+2.94,7.85],[u-2.94,7.85]],.245,s<0?[0,0,.5,1]:[.5,0,1,1]);rod('gold',gold,Fback.at(u-3.09,7.98,.30),Fback.at(u+3.09,7.98,.30),.10,8);for(const t of [-1,1])ball('gold',gold,...Fback.at(u+t*3.11,7.98,.30),.17,.17,.17);for(let j=0;j<22;j++)rod('gold','#a98b56',Fback.at(u-2.93+j*.28,2.53,.27),Fback.at(u-2.93+j*.28,2.38,.28),.022,4);}
 // Traversable physical flight with ornate balusters and a top-floor door.
 const stairStart=-4.5,steps=20,tread=.48,rise=.205;
 for(let i=0;i<steps;i++){const y=rise*(i+1),z=stairStart-i*tread-.24;box('stone','#c7b5a0',0,y/2,z,8.45,y,.49);box('grain',ivory,0,y+.035,z+.19,8.52,.071,.085);}
 box('stone','#c9b7a3',0,4.11,-15.54,8.45,.27,3.05);
 // Upper landing doorway for the fireworks rooftop lobby.
 polygon(Fback,'grain','#dec8a8',archPts(0,4.30,3.92,3.52),.27);
 polygon(Fback,'wood','#715442',archPts(0,4.42,3.50,3.15),.34);
 const stairArch=archTop(0,4.30,3.92,3.52,13);for(let j=0;j<stairArch.length-1;j++)rod('grain',ivory,Fback.at(stairArch[j][0],stairArch[j][1],.39),Fback.at(stairArch[j+1][0],stairArch[j+1][1],.39),.079,7);
 for(const side of [-1,1]){fbox(Fback,'gold',gold,side*.08,5.55,.45,.07,.60,.06);for(const y of [4.92,5.58,6.24])fbox(Fback,'grain','#9e7e62',side*.88,y,.405,1.37,.075,.055);}
 for(const side of [-1,1])for(let i=2;i<steps;i+=4){const z=stairStart-i*tread,y=rise*(i+1);box('grain','#dcc6a5',side*4.31,y*.52,z,.10,y*.81,.46);box('grain','#b49b80',side*4.31,y*.20,z,.12,.12,.50);}

 for(const s of [-1,1]){for(let i=0;i<steps;i++){const y=rise*(i+1),z=stairStart-i*tread-.22,x=s*4.22;box('grain',cream,x,y+.10,z,.25,.20,.50);if(i%2===0){cyl('grain',ivory,x,y+.48,z,.069,.70,8,.8);ball('grain',ivory,x,y+.58,z,.11,.13,.11,5);}if(i<steps-1)rod('grain',ivory,[x,y+.93,z],[x,y+rise+.93,z-tread],.09,8);}
  for(const z of [-4.13,-15.0]){const y=z<-10?4.2:0;cyl('grain',ivory,s*4.42,y+.52,z,.20,1.04,10,.88);ball('gold',gold,s*4.42,y+1.10,z,.16,.17,.16);}
 }
 K.label(Fback,'FIREWORKS','UPSTAIRS TO ROOFTOP',-5.65,2.62,.32,2.92,.62);
 // Actual illustrated attraction sign mounted above the rooftop door.
 // Use one mipmapped local WebP; light the artwork, not the entire wall.
 // This is decoration only and does not change traversable door/stair bounds.
 const signY=8.51, signW=3.08, signH=signW*605/1440, signD=.42;
 fbox(Fback,'wood','#574031',0,signY,signD-.12,signW+.19,signH+.16,.14);
 fbox(Fback,'gold','#ba9050',0,signY,signD-.035,signW+.10,signH+.10,.055);
 const remixedTex=new B.Texture(new URL('../fireworks/castle-fireworks-logo.webp?v=remixed1',import.meta.url).href,scene,false,true);
 remixedTex.wrapU=B.Texture.CLAMP_ADDRESSMODE;remixedTex.wrapV=B.Texture.CLAMP_ADDRESSMODE;remixedTex.anisotropicFilteringLevel=compact?2:4;
 const remixedMat=new B.StandardMaterial('gallery-fireworks-remixed-sign-material',scene);
 remixedMat.diffuseColor.set(0,0,0);remixedMat.specularColor.set(0,0,0);remixedMat.emissiveTexture=remixedTex;remixedMat.emissiveColor.set(1,1,1);remixedMat.disableLighting=true;remixedMat.backFaceCulling=false;
 const remixedSign=B.MeshBuilder.CreatePlane('gallery-fireworks-remixed-entrance-sign',{width:signW,height:signH},scene);
 remixedSign.parent=root;remixedSign.position.set(...Fback.at(0,signY,signD+.025));remixedSign.rotation.y=Fback.yaw+Math.PI;remixedSign.material=remixedMat;remixedSign.isPickable=false;remixedSign.receiveShadows=false;
 remixedSign.metadata={attraction:'Castle Fireworks Remixed',artwork:'supplied-restored-logo',wallMounted:true};
 for(const side of [-1,1]){ball('gold',gold,...Fback.at(side*(signW/2+.095),signY,signD+.037),.06,.06,.03);}

 // Sculpted tree-like stone supports, roots and twisting branches inspired
 // by the famous Paris Gallery columns. Feet coincide with layout colliders.
 function treeColumn(x,z){const hue='#cfc0ac';
  cyl('grain',cream,x,.14,z,.78,.27,14);cyl('grain',ivory,x,.37,z,.65,.28,14,.88);
  loft('grain',hue,[[x,.43,z,.52,.52],[x+.08,1.8,z-.03,.48,.44],[x-.10,3.65,z+.10,.42,.39],[x+.16,5.42,z-.09,.47,.43],[x,7.27,z,.58,.51]],compact?12:16,2);
  for(let j=0;j<5;j++){const a=j*2*Math.PI/5;loft('grain','#d4c7b3',[[x+.70*Math.cos(a),.22,z+.70*Math.sin(a),.13],[x+.40*Math.cos(a+.27),1.0,z+.40*Math.sin(a+.27),.11],[x+.42*Math.cos(a+.70),3.3,z+.42*Math.sin(a+.70),.09],[x+.41*Math.cos(a+1.15),5.5,z+.41*Math.sin(a+1.15),.08],[x+.58*Math.cos(a+1.45),7.05,z+.58*Math.sin(a+1.45),.06]],7,1);}
  for(let j=0;j<7;j++){const a=j*2*Math.PI/7;const X=x+Math.cos(a)*2.12,Z=z+Math.sin(a)*2.12;loft('grain',hue,[[x,5.75,z,.24],[x+.66*Math.cos(a),6.75,z+.66*Math.sin(a),.18],[x+1.22*Math.cos(a),7.34,z+1.22*Math.sin(a),.13],[X,8.28,Z,.075]],8,2);
   if(!compact||j%2===0){for(const s of [-1,1]){const t=a+s*.34;loft('grain',hue,[[x+.89*Math.cos(a),6.98,z+.89*Math.sin(a),.10],[x+1.47*Math.cos(t),7.64,z+1.47*Math.sin(t),.075],[x+2.28*Math.cos(t),8.30,z+2.28*Math.sin(t),.035]],6,1);}}
  }
  for(let j=0;j<7;j++){const a=j*2*Math.PI/7,X=x+1.98*Math.cos(a),Z=z+1.98*Math.sin(a);ball('grain','#dfd0b7',X,8.14,Z,.16,.21,.16);}
  cyl('grain',ivory,x,8.28,z,.79,.22,14);cyl('grain',cream,x,8.48,z,.68,.19,14);
 }
 for(const a of galleryColumns)treeColumn(a.x,a.z);
 // Vaulted overhead pale plaster; real curved ribbed ceiling and cross
 // bracing, rather than a flat roof. Walls meet the vault near y8.6.
 const vaultY=x=>8.75+3.55*Math.sqrt(Math.max(0,1-(x/17.2)**2));
 for(let z=-18;z<18;z+=6)for(let i=0;i<24;i++){const a=-17.2+i*34.4/24,b=-17.2+(i+1)*34.4/24;quad('vault','#eee0cb',[[a,vaultY(a),z],[a,vaultY(a),z+6],[b,vaultY(b),z+6],[b,vaultY(b),z]],[[i/4,z/6],[i/4,z/6+1],[(i+1)/4,z/6+1],[(i+1)/4,z/6]]);}
 // Closed lunette ends beneath the curved ceiling: no exposed black sky
 // between the rectangular lower masonry and the ribbed vault.
 const endLunette=[[-17.05,8.70],[17.05,8.70]];for(let i=0;i<=30;i++){const x=17.05-i*34.10/30;endLunette.push([x,vaultY(x)-.035]);}
 polygon(Fback,'vault','#d4c3aa',endLunette,.055);polygon(Ffront,'vault','#d4c3aa',endLunette,.055);

 function rib(z,lean=0){let last=null;for(let i=0;i<=28;i++){const x=-16.8+i*33.6/28,P=[x,vaultY(x)-.12,z+lean*x/16.8];if(last){rod('grain',cream,last,P,.13,8);rod('gold','#a99677',[last[0],last[1]-.08,last[2]],[P[0],P[1]-.08,P[2]],.042,5);}last=P;}}
 for(const z of [-15,-9.5,0,9.5,15])rib(z);
 for(const z of [-12.25,-4.75,4.75,12.25]){rib(z,3.0);rib(z,-3.0);ball('grain',cream,0,12.06,z,.28,.17,.28);ball('gold',gold,0,11.90,z,.12,.10,.12,5);}
 rod('grain',cream,[0,12.15,-18],[0,12.15,18],.16,10);
 // Ornamental iron candle chandeliers hung from the vaulted ribs.
 for(const z of [-3.9,10.3]){rod('iron','#58483b',[0,11.93,z],[0,9.12,z],.045,8);ring('iron','#66513b',0,8.83,z,1.72,1.72,24,.065);ring('gold',gold,0,8.63,z,1.29,1.29,20,.045);for(let j=0;j<12;j++){const a=j*Math.PI/6,x=1.65*Math.cos(a),zz=z+1.65*Math.sin(a);rod('iron','#5e5142',[0,9.16,z],[x,8.90,zz],.033,5);cyl('gold',gold,x,8.78,zz,.11,.11,8);cyl('plain','#f1d4a3',x,8.98,zz,.055,.31,8);ball('light','#ffe2a0',x,9.17,zz,.073,.14,.073,6);}}
 for(const a of galleryLecterns){box('wood','#805c40',a.x,.12,a.z,.84,.21,.91);cyl('wood','#76523c',a.x,.67,a.z,.12,.98,10);box('wood','#8d694d',a.x,1.14,a.z,.84,.15,.74);box('grain','#ead7b6',a.x,1.25,a.z,.53,.081,.51);box('gold',gold,a.x,1.31,a.z,.05,.035,.46);}
 // Inward-facing portal frames and legible signs. All doors are visual
 // thresholds; game teleports to the adjacent interior/outdoor destination.
 function portal(f,u,label,sub){const w=3.98,h=5.55;polygon(f,'grain',cream,archPts(u,.12,w+.42,h+.25),.19);polygon(f,'plain','#423c3e',archPts(u,.20,w-.05,h-.10),.24);for(const s of [-1,1]){fbox(f,'wood','#71533f',u+s*.88,1.70,.30,1.65,3.12,.10);fbox(f,'gold',gold,u+s*.13,1.46,.39,.06,.55,.06);}const P=archTop(u,.12,w+.17,h+.11,14);for(let j=0;j<P.length-1;j++)rod('grain',ivory,f.at(P[j][0],P[j][1],.28),f.at(P[j+1][0],P[j+1][1],.28),.11,7);K.label(f,label,sub,u,5.86,.35,4.26,.87);}
 portal(Ffront,0,'DOWNSTAIRS','CASTLE GROUND FLOOR');portal(Fplus,-10.5,'FANTASYLAND','DOWNSTAIRS TO COURTYARD');
 const info=K.finish();K.lampGroup(info.meshes,[['warm-chandelier',0,8.6,4.2,'#ffe2ad',1.15,25],['glass-reflection',-11,3.9,0,'#a5afee',.55,18]]);
 root.metadata={authored:true,detailPass:2,walkable:true,stairsScenic:false,walkableFireworksStair:true,galleryOverlook:true,stainedGlass:8,tapestries:2,vertices:info.vertices,triangles:info.triangles,batches:info.meshes.length};root.setEnabled(false);return {root,inside:false};
}

export function buildDragonCavern(scene,shadows){
 const B=BABYLON,root=new B.TransformNode('castle-dragon-cavern',scene);root.position.set(dragonCavernRoom.x,0,dragonCavernRoom.z);const compact=!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches,K=makeKit(scene,root,'dragon-cavern',compact);
 const {box,cyl,ball,rod,quad,frame,fbox,polygon,arc,ring,loft,mat,tex,rnd}=K;
 const rock='#5c6256',darkRock='#41493f',gray='#7b7866',iron='#393e39',bronze='#a08c61';
 mat('rock',tex('rock',256),{double:true});mat('floor',tex('floor',256),{double:true});mat('stone',tex('stone',256));mat('plain',null,{double:true});mat('iron',null,{gloss:[.14,.15,.12]});mat('gold',null,{gloss:[.22,.16,.08]});mat('wood',tex('wood',128));mat('light',null,{em:[.46,.29,.08]});mat('scale',tex('scale',512),{double:true,em:[.035,.060,.024],gloss:[.19,.23,.13]});mat('membrane',tex('leather',512),{double:true,em:[.045,.050,.026],gloss:[.09,.10,.06]});mat('eye',null,{em:[.61,.29,.04],gloss:[.28,.20,.12]});mat('water',tex('water',512),{em:[.08,.16,.10],gloss:[.32,.41,.33],double:true});
 const pool=dragonEnclosure,walkY=.035;
 // Closed cave shell and a continuous U-shaped stone viewing walk. Pool is
 // below grade and entirely enclosed by the matching collision rectangle.
 box('floor','#797568',0,walkY-.12,7.04,35.75,.24,15.0);box('floor','#6c6e60',-14.92,walkY-.12,-7.55,5.80,.24,14.42);box('floor','#6c6e60',14.92,walkY-.12,-7.55,5.80,.24,14.42);
 box('water','#86ad6c',0,-.19,-7.6,23.74,.055,14.24);
 box('rock','#4c5045',0,-.51,0,36.2,.35,30.2);
 for(const [X,Z,R] of [[4.7,-2.7,.84],[-6.3,-2.7,1.10],[8.3,-8.6,1.03],[-8.3,-6.3,.91]]){
  ring('water','#a8c28a',X,-.151,Z,R,R*.56,20,.012);
  ring('water','#9bb77a',X,-.150,Z,R*.68,R*.42,18,.010);
 }
 // Raised rim and iron viewing rails run directly along the safe collider,
 // side turns leave broad walkways but never expose the underwater ledge.
 for(const [a,b] of [[[-11.9,-.45],[11.9,-.45]],[[-11.9,-.45],[-11.9,-14.75]],[[11.9,-.45],[11.9,-14.75]]]){
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz);
  box('stone','#898679',(a[0]+b[0])/2,.17,(a[1]+b[1])/2,.35,.29,length,yaw);const n=Math.ceil(length/2.05);
  for(let i=0;i<=n;i++){const t=i/n,x=a[0]+dx*t,z=a[1]+dz*t;cyl('iron',iron,x,.74,z,.065,1.10,8,.82);cyl('stone',gray,x,.27,z,.14,.15,8);ball('gold',bronze,x,1.31,z,.088,.10,.088,5);}
  for(const y of [.47,1.27])rod('iron','#3b4742',[a[0],y,a[1]],[b[0],y,b[1]],.05,6);
  for(let i=1;i<Math.ceil(length/.46);i++){const t=i/Math.ceil(length/.46),x=a[0]+dx*t,z=a[1]+dz*t;rod('iron','#414b42',[x,.47,z],[x,1.27,z],.025,5);}
 }
 // Jagged stone walls and roof. Angular rock slabs, distinct warm/cool
 // crevices, stalactites and ancient grotto textured strata.
 box('rock',darkRock,0,5.6,-15.20,36.4,11.4,.7);box('rock','#595c50',0,5.6,15.22,36.4,11.4,.73);
 box('rock','#4e554a',-18.18,5.6,0,.75,11.4,30.5);box('rock','#51564b',18.18,5.6,0,.75,11.4,30.5);
 function angular(x,y,z,rx,ry,rz,hue,variation=0){
  const N=compact?6:8,r=[],levels=[[-.96,.64],[-.71,1],[.24,.91],[.84,.65],[.99,.27]];
  for(let j=0;j<N;j++)r.push(.79+rnd()*.21);
  for(let l=0;l<levels.length-1;l++){const [y0,r0]=levels[l],[y1,r1]=levels[l+1];for(let j=0;j<N;j++){const a=j*Math.PI*2/N,b=(j+1)%N*Math.PI*2/N,k=(j+1)%N,P=(t,i,L,R)=>[x+Math.cos(t)*rx*r[i]*R,y+ry*L,z+Math.sin(t)*rz*r[i]*R];quad('rock',hue,[P(a,j,y0,r0),P(b,k,y0,r0),P(b,k,y1,r1),P(a,j,y1,r1)]);}}
  for(let j=0;j<N;j++){const a=j*Math.PI*2/N,b=(j+1)%N*Math.PI*2/N;quad('rock',hue,[[x+Math.cos(a)*rx*r[j]*.27,y+ry*.99,z+Math.sin(a)*rz*r[j]*.27],[x+Math.cos(b)*rx*r[(j+1)%N]*.27,y+ry*.99,z+Math.sin(b)*rz*r[(j+1)%N]*.27],[x,y+ry,z],[x,y+ry,z]]);}
 }
 for(const side of [-1,1]){
  for(let v=-12.6;v<=12.6;v+=3.65){const h=4.8+rnd()*1.3;angular(side*17.82,h*.89,v,1.12,h,2.30,['#596157','#6a695c','#4b5048','#626957'][Math.floor(rnd()*4)]);}
  for(let u=-14.6;u<=14.6;u+=3.55){if(side>0&&Math.abs(u)<3.5)continue;const h=4.5+rnd()*1.65;angular(u,h*.93,side*14.95,2.4,h,1.01,['#50554a','#636458','#646858'][Math.floor(rnd()*3)]);}
 }
 // Vaulted irregular rock ceiling and long drips above the protected pool.
 for(let z=-13.9;z<=13.9;z+=4.0)for(let x=-16.5;x<=16.5;x+=4.7){const h=.80+rnd()*1.2;angular(x,10.9,z,3.30,h,2.85,['#3f4a43','#636457','#51594c','#504f45'][Math.floor(rnd()*4)]);}
 for(let j=0;j<(compact?35:58);j++){const x=-15.3+rnd()*30.6,z=-13.2+rnd()*25.8,inside=Math.abs(x)<11.4&&z<-.9,top=10.0+rnd()*.9,len=inside?2.4+rnd()*3.7:1.1+rnd()*2.4,r=.19+rnd()*.36,lean=(rnd()-.5)*.44;
  loft('rock',['#676957','#88816b','#526454'][j%3],[[x,top,z,r*1.11],[x+lean*.22,top-len*.36,z+.09,r*.72],[x+lean*.78,top-len*.79,z+.13,r*.32],[x+lean,top-len,z+.19,.023]],compact?7:10,2);
 }
 // Dragon's rocky sleeping ledges and submerged bank. Entirely behind rail.
 for(const [x,y,z,rx,ry,rz] of [[-4.8,.66,-9.3,5.8,.84,3.6],[-.5,.54,-6.4,4.3,.85,2.5],[4.3,.32,-3.8,3.4,.48,1.94],[-9.6,.14,-10.9,1.6,.44,1.4],[8.6,.16,-11.4,2.6,.63,2.4],[-7.9,.12,-3.0,1.8,.55,1.1]]){
  angular(x,y,z,rx,ry,rz,rock);angular(x+.12,y+ry*.5,z+.15,rx*.79,ry*.35,rz*.79,gray);
 }
 for(const s of [-1,1])for(let j=0;j<7;j++){const x=s*(9.8+rnd()*1.1),z=-10.5+rnd()*8.7;angular(x,.13,z,.28+rnd()*.62,.36+rnd()*.47,.50+rnd()*.63,'#747563');}
 // Original animatronic-style dragon model: long textured body, curling tail,
 // armoured crocodilian muzzle and layered wings. The skin is sculpted as
 // curved elliptical sections and each spike is physically modeled.
 const bodyPivot=new B.TransformNode('sleeping-dragon-breathing-body',scene);bodyPivot.parent=root;bodyPivot.position.set(-2.65,1.2,-8.0);
 const headPivot=new B.TransformNode('sleeping-dragon-head',scene);headPivot.parent=root;headPivot.position.set(1.80,2.38,-6.25);
 const skin='#627c52',darkSkin='#495f47',neckSkin='#748558',belly='#b5a077',spine='#93916b',claw='#dfcf9f';
 K.setPart('body');
 loft('scale',skin,[[-7.9,1.50,-9.9,.88,.77],[-6.7,1.70,-9.55,1.45,1.20],[-5.20,1.94,-9.12,2.03,1.63],[-3.35,2.13,-8.35,2.35,1.97],[-1.55,2.18,-7.56,2.10,1.74],[.01,2.21,-6.77,1.49,1.34],[1.20,2.28,-6.25,.94,.87]],compact?22:30,4.7,belly);
 // Powerful folded back haunch and curling tapering tail across rear ledge.
 for(const s of [-1,1]){
  loft('scale',darkSkin,[[-5.00,1.80,-8.3+s*.90,1.02,.91],[-5.80,1.35,-8.1+s*1.65,.85,.75],[-4.85,.76,-7.65+s*1.83,.44,.42],[-3.7,.60,-7.35+s*1.82,.36,.25]],compact?13:17,2.7,belly);
  for(let j=0;j<3;j++){const x=-3.9+j*.34,Z=-7.09+s*1.87;loft('scale',skin,[[x,.57,Z,.24,.19],[x+.46,.49,Z+.18,.16,.12],[x+.67,.45,Z+.35,.06,.055]],9,2);rod('plain',claw,[x+.51,.47,Z+.29],[x+.83,.42,Z+.42],.075,8,.055);}
 }
 const tail=[[-7.2,1.60,-9.75,1.12,.84],[-8.6,1.38,-10.9,.88,.65],[-9.8,1.05,-12.1,.68,.50],[-8.85,.93,-13.05,.55,.37],[-6.75,.79,-12.9,.40,.28],[-4.48,.67,-12.46,.31,.22],[-2.65,.54,-11.95,.20,.16],[-1.65,.47,-11.19,.05,.04]];
 loft('scale',darkSkin,tail,compact?16:20,3.9,belly);
 // Layered oval scutes hug the belly and side of the chest; scaly
 // surfaces now have modeled ridges rather than a single cylinder texture.
 for(let i=0;i<9;i++){const x=-5.15+i*.60,y=1.68+Math.sin(i*Math.PI/8)*.43,z=-6.95+i*.18;ball('scale','#7e8b5d',x,y,z,.31,.37,.095);ball('scale','#9a9865',x,y-.20,z+.045,.27,.13,.08);}
  // Back plates: irregular raised bony spines along body's crest and tail.
 for(let j=0;j<11;j++){const x=-7.45+j*.68,y=2.12+Math.sin(j/10*Math.PI)*1.37,z=-9.65+j*.31;rod('plain',spine,[x,y,z],[x-.21,y+.59+(j%3)*.11,z-.20],.16+(j%3)*.025,8,.035);}
 for(let j=1;j<tail.length-1;j++){const [x,y,z,r]=tail[j];rod('plain','#96936a',[x,y+r*.55,z],[x-.18,y+r*.55+.47,z-.13],r*.28,7,.03);}
 // Forelimbs curled toward the viewing side: long jointed toes and ivory claws.
 for(const s of [-1,1]){const Z=-6.37+s*.90;loft('scale',neckSkin,[[.00,2.02,Z,.68,.64],[.8,1.18,Z+s*.52,.55,.48],[1.61,.63,Z+s*.63,.38,.29],[2.33,.49,Z+s*.54,.32,.21]],compact?13:16,3,belly);
  for(let j=0;j<3;j++){const z=Z+s*.47+(j-1)*.30;loft('scale',skin,[[2.22,.51,z,.17],[2.71,.40,z+.10,.12],[2.98,.35,z+.19,.06]],8,1.5);rod('plain',claw,[2.83,.39,z+.14],[3.17,.31,z+.28],.09,8,.04);}
 }
 // Folded bat-like membrane wings. Broad organic bone curves, three fingers
 // and pleated membranes with highlights, all situated in protected pool.
 function wing(side){const a=[-2.7,3.08,-8.36+side*.55],b=[-3.27,5.20,-9.22+side*.82],c=[-5.75,7.06,-10.48+side*.48],d=[-10.12,5.02,-11.78+side*.15],e=[-7.82,2.92,-10.93+side*.42],f=[-6.05,4.02,-9.72+side*.82],g=[-4.12,3.17,-8.89+side*.92],tip=[-9.0,3.83,-11.30+side*.36],notch=[-8.60,4.37,-11.11+side*.38];
  const panels=[[a,b,c,f],[f,c,d,notch],[f,notch,tip,e],[a,f,e,g]];for(let i=0;i<panels.length;i++)quad('membrane',side>0?['#779073','#87967a','#727e61','#677b5e'][i]:['#5d7158','#658569','#68795c','#62785f'][i],panels[i],[[0,0],[0,1],[1,1],[1,0]]);
  const bones=[[a,b,c],[c,d,notch],[c,notch,tip],[c,f,e],[b,g,e]];for(const p of bones){for(let j=0;j<p.length-1;j++)rod('scale',darkSkin,p[j],p[j+1],.12-j*.028,8,.77);}
  rod('plain',spine,c,[-5.91,7.39,-10.52+side*.48],.075,8,.04);for(let j=0;j<4;j++){const X=e[0]+j*.37,Y=e[1]+j*.22,Z=e[2]+j*.075;loft('membrane','#859273',[[b[0]-.07*j,b[1]-.12*j,b[2],.026],[b[0]*.5+X*.5,b[1]*.5+Y*.5+.13,b[2]*.5+Z*.5-.16,.032],[X,Y,Z,.021]],5,1.3);}}
 wing(-1);wing(1);
 // Neck base under the head pivot; armour plates on the visitor-facing side.
 loft('scale',neckSkin,[[.72,2.35,-6.42,1.02,.99],[1.56,2.60,-6.10,.87,.83],[2.42,2.75,-5.76,.70,.69]],compact?16:22,3,belly);
 for(let i=0;i<5;i++){const x=.88+i*.31,y=1.60+i*.10,z=-5.65+i*.11;box('plain','#a39465',x,y,z,.20,.25,.12,.18);}
 // Moving head: angular saurian skull, long muzzle, lower jaw, narrow mouth
 // teeth and tilted amber sleeping eyes. Head movement is deliberately small.
 K.setPart('head');
 // Broader, expressive reptilian/dragon cranium, with raised brows and
 // layered armored cheek planes. The snout is shorter and heavier than
 // the first crocodilian silhouette, and nostrils sit on a blunt bony tip.
 loft('scale',neckSkin,[[1.80,2.56,-6.18,.78,.69],[2.38,2.86,-5.71,1.06,.88],[3.12,3.22,-5.28,1.20,.94],[3.85,3.11,-4.84,1.03,.78],[4.48,2.83,-4.44,.78,.57],[5.17,2.69,-4.04,.68,.45],[5.75,2.59,-3.75,.57,.36],[6.02,2.53,-3.62,.39,.27]],compact?22:30,3.6,belly);
 loft('plain','#2c342b',[[3.36,2.47,-5.12,.93,.18],[4.16,2.27,-4.72,.82,.14],[4.92,2.17,-4.20,.64,.13],[5.70,2.19,-3.79,.49,.10],[6.04,2.25,-3.61,.28,.065]],18,1.8);
 loft('scale','#526648',[[3.18,2.25,-5.32,.86,.47],[3.94,2.05,-4.82,.78,.38],[4.74,2.00,-4.31,.65,.29],[5.52,2.08,-3.88,.54,.23],[5.99,2.23,-3.63,.27,.14]],18,2.7,belly);
 for(let j=0;j<8;j++){const t=j/7,x=3.70+2.13*t,z=-4.99+1.19*t,y=2.51-.22*t,r=.70-.26*t;for(const side of [-1,1])rod('plain',claw,[x-.22*side,y,z+r*side],[x-.19*side,y-.20-(j%3)*.055,z+(r-.035)*side],.047+(j%3)*.013,7,.015);}
 // Paired sculpted cheekbones, heavy angular crown ridges, long curving
 // horns and an original folded frill with several pointed bony tips.
 for(const side of [-1,1]){
  const z=-5.22+side*.92,x=3.37-side*.24;
  loft('scale','#5a7151',[[x-.50,2.94,z-side*.16,.22,.25],[x-.12,3.11,z+side*.085,.30,.32],[x+.39,2.95,z+side*.13,.24,.20],[x+.72,2.71,z-side*.03,.10,.095]],12,1.8);
  ball('plain','#293f31',x,3.44,z,.43,.29,.22);
  ball('eye','#eab640',x+.045,3.43,z+side*.175,.245,.126,.063);
  ball('plain','#1f2921',x+.05,3.43,z+side*.222,.047,.124,.031);
  loft('scale','#71865b',[[x-.44,3.57,z-side*.11,.13],[x-.12,3.73,z+side*.125,.17],[x+.25,3.56,z+side*.14,.13],[x+.52,3.35,z,.075]],10,1.4);
  loft('scale','#667a54',[[2.54,3.69,-5.65+side*.65,.34,.30],[2.30,3.94,-5.76+side*.87,.25,.22],[2.04,3.81,-5.97+side*1.02,.14,.11]],11,1.6);
  loft('plain','#a8a27b',[[2.73,3.80,-5.42+side*.72,.29],[2.48,4.28,-5.76+side*.82,.23],[2.02,4.76,-6.04+side*.91,.17],[1.46,5.01,-6.25+side*.97,.081],[1.08,5.01,-6.44+side*1.02,.012]],12,1.8);
  for(let j=0;j<4;j++){const xx=2.87-j*.36,zz=-5.40+side*(.80+j*.11);rod('plain','#9a9b6d',[xx,3.50-j*.04,zz],[xx-.38,3.85+j*.12,zz+side*.27],.13,8,.025);}
  for(let j=0;j<3;j++){const xx=3.62-j*.36,zz=-5.0+side*(.70+j*.12);rod('plain','#a0a27c',[xx,2.85,zz],[xx-.16,2.57-j*.08,zz+side*.28],.092,7,.035);}
  ball('scale','#829363',5.40-side*.12,2.84,-3.86+side*.36,.25,.19,.18);
  ball('plain','#2e4131',5.56-side*.14,2.86,-3.80+side*.43,.15,.085,.095);
 }
 // Ridge plates taper to the blunt snout, unlike a row of uniform spikes.
 for(let i=0;i<6;i++){const x=3.10+i*.46,y=4.11-i*.235,z=-5.32+i*.25;rod('plain','#9c9d73',[x,y-.14,z],[x-.18,y+.22,z-.07],.11+(i%2)*.025,8,.022);}
 K.setPart('static');
 // A few modest rocky stalagmites inside the protected pool, framing the
 // dragon rather than obscuring its face. No frightening audio or fire.
 for(const [x,z,h,r] of [[-10.9,-2.8,1.96,.36],[10.6,-8.8,2.84,.56],[-10.4,-5.8,1.4,.34],[7.9,-12.7,2.9,.52]])loft('rock','#82836b',[[x,.02,z,r],[x+.1,h*.40,z+.04,r*.74],[x-.05,h*.83,z-.07,r*.31],[x,h,z,.042]],8,2);
 // Decorative iron lanterns illuminate safe viewing walkway; extra theatrical
 // spot colours are restricted to cave meshes, never outdoor architecture.
 for(const [x,z] of [[-17.27,3.8],[17.27,3.8],[-17.27,-8.2],[17.27,-8.2]]){
  cyl('iron',iron,x,.79,z,.07,1.48,10);cyl('iron',iron,x,1.53,z,.18,.12,8);cyl('light','#e3bd79',x,1.72,z,.14,.29,8,.82);cyl('iron',iron,x,1.93,z,.19,.15,8,.16);
 }
 // Return threshold in the south wall; always displayed and reachable.
 const exit=frame(0,14.70,Math.PI),E=archPts(0,.10,4.05,5.2),A=archPts(0,.10,4.46,5.48);
 polygon(exit,'stone','#b1a288',A,.16);polygon(exit,'plain','#343e39',E,.23);for(const s of [-1,1])fbox(exit,'wood','#664e3d',s*.92,1.60,.31,1.73,2.92,.12);
 const P=archTop(0,.1,4.20,5.32,12);for(let j=0;j<P.length-1;j++)rod('stone',gray,exit.at(P[j][0],P[j][1],.34),exit.at(P[j+1][0],P[j+1][1],.34),.13,7);
 K.label(exit,'EXIT','WEST CASTLE PATH',0,5.66,.40,4.01,.74);
 // Front scenic name mounted low and safely off the walking path.
 const front=frame(0,-.45,0);K.label(front,'LA TANIÈRE DU DRAGON','THE DRAGON’S LAIR',0,.87,.14,3.85,.61);
 const info=K.finish({body:bodyPivot,head:headPivot});
 K.lampGroup(info.meshes,[['green-water',0,1.45,-3.7,'#9fca6e',1.65,18],['amber-dragon',5.4,4.4,-5.9,'#f2b463',1.62,21],['blue-rear',-9.0,6.2,-11.5,'#74a9cf',.86,18]]);
 root.metadata={authored:true,detailPass:2,walkable:true,dragon:true,sleepingDragon:true,viewingRail:true,idleMotion:true,vertices:info.vertices,triangles:info.triangles,batches:info.meshes.length};
 root.setEnabled(false);
 let elapsed=0;const result={root,inside:false,update(dt,reduceMotion=false){
  if(!root.isEnabled()||!result.inside)return;
  if(reduceMotion){bodyPivot.scaling.y=1;headPivot.rotation.set(0,0,0);return;}
  elapsed+=Math.max(0,Math.min(.10,Number(dt)||0));bodyPivot.scaling.y=1+.013*Math.sin(elapsed*.77);
  headPivot.rotation.y=.025*Math.sin(elapsed*.43);headPivot.rotation.z=.018*Math.sin(elapsed*.69+.6);headPivot.rotation.x=.013*Math.sin(elapsed*.53);
  K.mats.water.diffuseTexture.uOffset=(elapsed*.004)%1;K.mats.water.diffuseTexture.vOffset=(elapsed*.002)%1;
 }};return result;
}
