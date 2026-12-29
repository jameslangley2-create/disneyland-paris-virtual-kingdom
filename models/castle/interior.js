// Original ground-level walk-throughs representing the elevated Paris
// story gallery and subterranean dragon cavern. No media or copied art.
import {castleGalleryRoom,dragonCavernRoom,galleryStair,galleryOverlook,galleryColumns,galleryLecterns,dragonEnclosure} from './interior-layout.js?v=1';
const rgb={ivory:'#e8dbc1',cream:'#d0b89a',stone:'#b4a092',gold:'#bda168',dark:'#4f4746',wood:'#72513f',iron:'#393d38',glass:'#e9e4ff',red:'#914d58'};
function makeKit(scene,root,prefix,compact){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,groups=new Map(),mats={},colors=new Map(),cyls=new Map(),unit=B.VertexData.CreateBox({size:1}),sphere=B.VertexData.CreateSphere({diameter:1,segments:compact?5:8}),zero=Q.Identity(),p=new V(),n=new V(),out=new V(),rot=new B.Matrix();
 let seed=prefix==='gallery'?811:384;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 let part='static';
 function mat(id,texture=null,opts={}){const m=new B.StandardMaterial(prefix+'-'+id,scene);m.diffuseColor.set(1,1,1);m.specularColor.set(.055,.055,.055);m.maxSimultaneousLights=5;if(texture)m.diffuseTexture=texture;if(opts.em)m.emissiveColor.set(...opts.em);if(opts.alpha!==undefined)m.alpha=opts.alpha;if(opts.double)m.backFaceCulling=false;if(opts.gloss){m.specularColor.set(...opts.gloss);m.specularPower=48;}if(opts.unlit)m.disableLighting=true;mats[id]=m;return m;}
 function tex(id,n=256){const t=new B.DynamicTexture(prefix+'-original-'+id,n,scene,true),c=t.getContext();c.fillStyle='#cec8bb';c.fillRect(0,0,n,n);
  if(id==='stone'||id==='floor'){const cols=id==='floor'?8:6,rows=id==='floor'?8:12,dx=n/cols,dy=n/rows;c.fillStyle='#aaa79e';c.fillRect(0,0,n,n);for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){const x=i*dx+(j%2)*dx/2,y=j*dy,l=185+rnd()*57;c.fillStyle='rgb('+l+','+(l-1)+','+(l-5)+')';c.fillRect(x+1,y+1,dx-2,dy-2);c.fillStyle='rgba(255,244,220,.16)';c.fillRect(x+2,y+2,dx-4,1);c.fillStyle='rgba(62,52,45,.14)';c.fillRect(x+1,y+dy-2,dx-2,1);}}
  else if(id==='grain'||id==='rock'){c.fillStyle=id==='grain'?'#d0c3ad':'#b3b1a1';c.fillRect(0,0,n,n);for(let i=0;i<(id==='rock'?2500:1000);i++){const l=135+rnd()*110;c.fillStyle='rgba('+l+','+(l-2)+','+(l-7)+',.13)';c.fillRect(rnd()*n,rnd()*n,1+rnd()*4,1+rnd()*2);}if(id==='rock')for(let i=0;i<80;i++){const x=rnd()*n,y=rnd()*n;c.strokeStyle='rgba(39,44,36,.10)';c.lineWidth=1+rnd();c.beginPath();c.moveTo(x,y);c.lineTo(x+3-rnd()*9,y+15+rnd()*23);c.stroke();}}
  else if(id==='wood'){c.fillStyle='#d3c1a7';c.fillRect(0,0,n,n);for(let x=0;x<n;x+=4){c.strokeStyle='rgba(55,38,25,'+(.035+rnd()*.14)+')';c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+4,n*.30,x-3,n*.78,x+1,n);c.stroke();}}
  else if(id==='scale'){c.fillStyle='#71836a';c.fillRect(0,0,n,n);const rows=12,dx=n/10,dy=n/rows;for(let j=0;j<rows;j++)for(let i=-1;i<10;i++){const x=i*dx+(j%2)*dx*.5,y=j*dy,l=166+rnd()*80;c.fillStyle='rgb('+Math.round(l*.83)+','+Math.round(l)+','+Math.round(l*.74)+')';c.beginPath();c.moveTo(x+1,y+1);c.quadraticCurveTo(x+dx/2,y-3,x+dx-1,y+1);c.lineTo(x+dx-1,y+dy*.53);c.quadraticCurveTo(x+dx/2,y+dy+3,x+1,y+dy*.53);c.closePath();c.fill();c.strokeStyle='rgba(22,37,25,.55)';c.lineWidth=.9;c.stroke();c.fillStyle='rgba(223,242,180,.12)';c.fillRect(x+5,y+3,dx-10,1.5);}}
  else if(id==='water'){const g=c.createLinearGradient(0,0,n,n);g.addColorStop(0,'#426d4a');g.addColorStop(.4,'#839567');g.addColorStop(1,'#294b48');c.fillStyle=g;c.fillRect(0,0,n,n);for(let j=0;j<45;j++){c.strokeStyle='rgba(193,219,151,'+(.025+rnd()*.08)+')';c.lineWidth=1+rnd();const x=rnd()*n,y=rnd()*n;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+12,y-5,x+24,y+7,x+44,y);c.stroke();}}
  t.update();t.wrapU=B.Texture.WRAP_ADDRESSMODE;t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=compact?2:4;return t;}
 const color=h=>{if(!colors.has(h))colors.set(h,B.Color3.FromHexString(h));return colors.get(h);};const bucket=k=>{const id=part+'/'+k;if(!groups.has(id))groups.set(id,{part,k,p:[],n:[],uv:[],c:[],i:[]});return groups.get(id);};
 function append(k,src,at,sc,q,hue){const b=bucket(k),start=b.p.length/3,m=B.Matrix.FromQuaternionToRef(q,rot),C=color(hue);
  for(let j=0;j<src.positions.length;j+=3){p.set(src.positions[j]*sc[0],src.positions[j+1]*sc[1],src.positions[j+2]*sc[2]);V.TransformCoordinatesToRef(p,m,out);const x=out.x+at[0],y=out.y+at[1],z=out.z+at[2];b.p.push(x,y,z);n.set(src.normals[j]/sc[0],src.normals[j+1]/sc[1],src.normals[j+2]/sc[2]);V.TransformNormalToRef(n,m,out);out.normalize();b.n.push(out.x,out.y,out.z);if(['stone','floor','rock','wood','grain'].includes(k))b.uv.push((Math.abs(out.x)>.65?z:x)/(k==='floor'?3:2.8),(Math.abs(out.y)>.65?z:y)/(k==='floor'?3:2.8));else b.uv.push(src.uvs?.[j/3*2]??0,src.uvs?.[j/3*2+1]??0);b.c.push(C.r,C.g,C.b,1);}
  for(const i of src.indices)b.i.push(start+i);
 }
 function box(k,h,x,y,z,w,H,d,yaw=0){append(k,unit,[x,y,z],[w,H,d],yaw?Q.RotationAxis(B.Axis.Y,yaw):zero,h);}
 function cyl(k,h,x,y,z,r,H,N=12,top=1,rz=1){const id=N+'/'+top;if(!cyls.has(id))cyls.set(id,B.VertexData.CreateCylinder({diameterBottom:1,diameterTop:top,height:1,tessellation:N}));append(k,cyls.get(id),[x,y,z],[2*r,H,2*r*rz],zero,h);}
 function ball(k,h,x,y,z,rx,ry=rx,rz=rx){append(k,sphere,[x,y,z],[rx*2,ry*2,rz*2],zero,h);}
 function rod(k,h,a,c,r=.04,N=6,top=1){const A=V.FromArray(a),D=V.FromArray(c).subtract(A),L=D.length();if(L<.001)return;const id=N+'/'+top;if(!cyls.has(id))cyls.set(id,B.VertexData.CreateCylinder({diameterBottom:1,diameterTop:top,height:1,tessellation:N}));append(k,cyls.get(id),A.add(D.scale(.5)).asArray(),[r*2,L,r*2],Q.FromUnitVectorsToRef(V.Up(),D.normalizeToNew(),new Q()),h);}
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
function makeGalleryArt(B,scene,compact){
 const sz=compact?1024:2048,aw=sz,ah=sz/2,cw=aw/4,ch=ah/2,glass=new B.DynamicTexture('gallery-original-heraldic-glass-atlas',{width:aw,height:ah},scene,true),c=glass.getContext(),rg=[];
 const palette=['#355e98','#7a5da6','#b85066','#daaa57','#5d9a87','#4a9eb0','#d6c283','#692f5e','#a8d1ce'];
 function rect(c,x,y,w,h,hue){c.fillStyle=hue;c.fillRect(x,y,w,h);}
 function shape(c,pts,hue,stroke='#47424a'){c.beginPath();c.moveTo(...pts[0]);for(const q of pts.slice(1))c.lineTo(...q);c.closePath();c.fillStyle=hue;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.6;c.stroke();}}
 function circle(c,x,y,r,hue){c.fillStyle=hue;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.strokeStyle='#685749';c.lineWidth=1.6;c.stroke();}
 for(let j=0;j<8;j++){const x=j%4*cw,y=Math.floor(j/4)*ch;c.save();c.translate(x,y);c.scale(cw/256,ch/384);rect(c,0,0,256,384,'#365778');
  for(let row=0;row<13;row++)for(let col=-1;col<8;col++){const X=col*34+((row%2)*17),Y=row*30;shape(c,[[X,Y+15],[X+17,Y],[X+34,Y+15],[X+17,Y+30]],palette[(row*7+col*3+j*2+80)%palette.length]);}
  // Large original medallions tell an abstract generic fairy-tale world:
  // rose, crown, forest, stars, lily, enchanted castle, moon and sun.
  circle(c,128,172,80,'#284f78');circle(c,128,172,73,'#dbc17e');circle(c,128,172,66,palette[(j+4)%palette.length]);
  if(j===0||j===4){const flower=j===0?'#b45165':'#e7d8a6';for(let k=0;k<8;k++){const a=k*Math.PI/4;circle(c,128+36*Math.cos(a),172+36*Math.sin(a),20,flower);}circle(c,128,172,22,'#d9ac61');}
  if(j===1){shape(c,[[77,192],[68,130],[100,159],[128,112],[156,159],[188,130],[179,192]],'#cfa459');rect(c,80,190,96,15,'#efd38a');for(let k=0;k<3;k++)circle(c,100+k*28,181,7,'#a75a69');}
  if(j===2){for(const X of [89,128,167]){shape(c,[[X,119],[X-25,195],[X+25,195]],'#517b62');rect(c,X-3,194,6,19,'#845841');}circle(c,128,137,15,'#efd688');}
  if(j===3||j===6){const star=[];for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,R=k%2?22:52;star.push([128+R*Math.cos(a),172+R*Math.sin(a)]);}shape(c,star,'#ead9a1');}
  if(j===5){rect(c,79,168,98,49,'#dba7ae');for(const X of [81,128,175]){rect(c,X-11,147,22,65,'#e0b7af');shape(c,[[X-14,147],[X,108],[X+14,147]],'#486d99');}rect(c,119,190,18,27,'#674d59');}
  if(j===7){circle(c,128,172,48,'#e6c26b');for(let k=0;k<12;k++){const a=k*Math.PI/6;shape(c,[[128+50*Math.cos(a-.08),172+50*Math.sin(a-.08)],[128+66*Math.cos(a),172+66*Math.sin(a)],[128+50*Math.cos(a+.08),172+50*Math.sin(a+.08)]],'#e7cb80');}}
  c.strokeStyle='rgba(244,233,189,.65)';c.lineWidth=3;c.strokeRect(8,8,240,368);for(const X of [43,128,213]){c.strokeStyle='#64594d';c.lineWidth=2;c.beginPath();c.moveTo(X,0);c.lineTo(X,384);c.stroke();}
  c.restore();rg[j]=[(x+2)/aw,1-(y+ch-2)/ah,(x+cw-2)/aw,1-(y+2)/ah];
 }
 glass.update();glass.anisotropicFilteringLevel=compact?2:4;
 const fabric=new B.DynamicTexture('gallery-original-woven-tapestries',{width:1024,height:512},scene,true),d=fabric.getContext();for(let side=0;side<2;side++){const x=side*512;d.save();d.translate(x,0);rect(d,0,0,512,512,side?'#4f3e63':'#496654');rect(d,12,12,488,488,'#b5975e');rect(d,22,22,468,468,side?'#6a4863':'#345349');rect(d,55,55,402,402,side?'#554e78':'#365e67');
  for(let j=0;j<24;j++){const X=33+j*19;circle(d,X,35,6,'#dbc48c');circle(d,X,476,6,'#dbc48c');circle(d,36,X,6,'#dbc48c');circle(d,476,X,6,'#dbc48c');}
  // Woven fantasy landscape, hand-drawn geometric trees, hills and a small
  // original castle/crown emblem rather than a reproduction of any tapestry.
  circle(d,256,176,65,side?'#caac6b':'#d9c7a0');shape(d,[[55,364],[133,280],[220,351],[310,242],[457,344],[457,457],[55,457]],'#9b9670');
  for(let i=0;i<7;i++){const X=78+i*57,Y=245+(i%3)*23;shape(d,[[X,Y-55],[X-27,Y+50],[X+27,Y+50]],['#627a62','#667b73','#9ca274'][i%3]);rect(d,X-3,Y+40,6,31,'#775b4c');}
  if(side){shape(d,[[181,288],[170,218],[211,246],[256,183],[301,246],[342,218],[331,288]],'#d0ae68');rect(d,181,288,150,18,'#e2c687');}
  else{rect(d,213,248,86,76,'#bfb0a1');for(const X of [206,256,306]){rect(d,X-12,220,24,95,'#caa3a5');shape(d,[[X-16,220],[X,181],[X+16,220]],'#496c91');}}
  for(let j=0;j<512;j+=3){rect(d,0,j,512,1,'rgba(255,240,215,.032)');rect(d,j,0,1,512,'rgba(30,24,21,.046)');}
  d.restore();}fabric.update();fabric.anisotropicFilteringLevel=2;return {glass,rg,fabric};
}
export function buildCastleGallery(scene,shadows){
 const B=BABYLON,root=new B.TransformNode('castle-stained-glass-gallery',scene);root.position.set(castleGalleryRoom.x,0,castleGalleryRoom.z);const compact=!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches,K=makeKit(scene,root,'gallery',compact);
 const {box,cyl,ball,rod,quad,frame,fbox,polygon,arc,ring,loft,mat,tex}=K;
 const {ivory,cream,stone,gold,dark,wood,iron}=rgb;
 mat('stone',tex('stone',512),{double:true});mat('grain',tex('grain',256));mat('floor',tex('floor',512),{double:true,em:[.070,.059,.062]});mat('vault',tex('grain',256),{double:true,em:[.14,.105,.071]});mat('plain',null,{double:true});mat('wood',tex('wood',256));mat('gold',null,{gloss:[.25,.23,.18]});mat('iron');mat('light',null,{em:[.43,.30,.14]});mat('colorPatch',null,{alpha:.15,em:[.17,.14,.21],double:true});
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
 for(let j=0;j<24;j++){const a=j*Math.PI/12,b=(j+1)*Math.PI/12,X=O.rx*.94*Math.cos(a),Z=O.z+O.rz*.94*Math.sin(a),U=O.rx*.94*Math.cos(b),W=O.z+O.rz*.94*Math.sin(b),mid=[(X+U)/2,.70,(Z+W)/2];rod('grain',ivory,[X,.30,Z],[X,1.03,Z],.055,6);for(const s of [-1,1]){const px=s<0?X:U,pz=s<0?Z:W;rod('grain',ivory,[px,.85,pz],[(px+mid[0])/2,1.01,(pz+mid[2])/2],.051,6);rod('grain',ivory,[(px+mid[0])/2,1.01,(pz+mid[2])/2],mid,.051,6);rod('grain',ivory,mid,[(px+mid[0])/2,.47,(pz+mid[2])/2],.051,6);rod('grain',ivory,[(px+mid[0])/2,.47,(pz+mid[2])/2],[px,.31,pz],.051,6);}}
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
  // tiny coloured pools on the floor beneath the actual glowing windows
  // (translucent, decorative only, confined to the room).
  for(let j=0;j<3;j++){const col=['#8a9de3','#cd83b3','#75bbc2'][j],c=f.at(u+(j-1)*w*.22,.077,d+1.3);
   const C=f.at(u+(j-1)*w*.22,.077,d+3.0),W=w*.15;quad('colorPatch',col,[[c[0]-W*f.c,.077,c[2]+W*f.s],[C[0]-W*f.c,.077,C[2]+W*f.s],[C[0]+W*f.c,.077,C[2]-W*f.s],[c[0]+W*f.c,.077,c[2]-W*f.s]]);
  }
 }
 // Window locations deliberately distinct from side cavern doorway.
 for(const [f,u,i] of [[Fminus,-12,0],[Fminus,-4.8,1],[Fminus,2.6,2],[Fminus,10.1,3],[Fplus,11.2,4],[Fplus,-3.2,5],[Fplus,4.2,6]])gothic(f,u,1.56,5.28,6.74,.13,art.rg[i]);
 // The back-wall rose window is visible above the grand staircase landing.
 const circ=Array.from({length:40},(_,i)=>[2.15*Math.cos(i*Math.PI/20),9.25+1.75*Math.sin(i*Math.PI/20)]);
 polygon(Fback,'grain',cream,circ,.15);polygon(Fback,'glass','#ffffff',circ.map(([x,y])=>[x*.89,9.25+(y-9.25)*.89]),.24,art.rg[7]);arc(Fback,'gold',gold,0,9.25,.27,1.98,1.59,0,Math.PI*2,.08,28);
 // Two large richly woven original medieval tapestries flank staircase.
 for(const s of [-1,1]){const u=s*10.2;fbox(Fback,'wood','#594438',u,5.20,.13,6.35,5.75,.17);polygon(Fback,'fabric','#ffffff',[[u-2.94,2.53],[u+2.94,2.53],[u+2.94,7.85],[u-2.94,7.85]],.245,s<0?[0,0,.5,1]:[.5,0,1,1]);rod('gold',gold,Fback.at(u-3.09,7.98,.30),Fback.at(u+3.09,7.98,.30),.10,8);for(const t of [-1,1])ball('gold',gold,...Fback.at(u+t*3.11,7.98,.30),.17,.17,.17);for(let j=0;j<22;j++)rod('gold','#a98b56',Fback.at(u-2.93+j*.28,2.53,.27),Fback.at(u-2.93+j*.28,2.38,.28),.022,4);}
 // Close the scenic stair honestly: a real sculptural staircase, first
 // floor landing and ornate side balusters; low rope at base prevents entry.
 const stairStart=-4.5,steps=20,tread=.48,rise=.205;
 for(let i=0;i<steps;i++){const y=rise*(i+1),z=stairStart-i*tread-.24;box('stone','#c7b5a0',0,y/2,z,8.45,y,.49);box('grain',ivory,0,y+.035,z+.19,8.52,.071,.085);}
 box('stone','#c9b7a3',0,4.11,-15.54,8.45,.27,3.05);
 for(const s of [-1,1]){for(let i=0;i<steps;i++){const y=rise*(i+1),z=stairStart-i*tread-.22,x=s*4.22;box('grain',cream,x,y+.10,z,.25,.20,.50);if(i%2===0){cyl('grain',ivory,x,y+.48,z,.069,.70,8,.8);ball('grain',ivory,x,y+.58,z,.11,.13,.11,5);}if(i<steps-1)rod('grain',ivory,[x,y+.93,z],[x,y+rise+.93,z-tread],.09,8);}
  for(const z of [-4.13,-15.0]){const y=z<-10?4.2:0;cyl('grain',ivory,s*4.42,y+.52,z,.20,1.04,10,.88);ball('gold',gold,s*4.42,y+1.10,z,.16,.17,.16);}
 }
 rod('iron','#675446',[-4.42,1.02,-4.13],[-2.9,.86,-4.13],.035,5);rod('iron','#675446',[-2.9,.86,-4.13],[0,.73,-4.13],.035,5);rod('iron','#675446',[0,.73,-4.13],[2.9,.86,-4.13],.035,5);rod('iron','#675446',[2.9,.86,-4.13],[4.42,1.02,-4.13],.035,5);
 K.label(frame(0,-4.10,0),'GRAND STAIR','UPPER LANDING · CLOSED',0,.92,.075,2.29,.54);
 // Sculpted tree-like stone supports, roots and twisting branches inspired
 // by the famous Paris Gallery columns. Feet coincide with layout colliders.
 function treeColumn(x,z){const hue='#cfc0ac';
  cyl('grain',cream,x,.14,z,.78,.27,14);cyl('grain',ivory,x,.37,z,.65,.28,14,.88);
  loft('grain',hue,[[x,.43,z,.52,.52],[x+.08,1.8,z-.03,.48,.44],[x-.10,3.65,z+.10,.42,.39],[x+.16,5.42,z-.09,.47,.43],[x,7.27,z,.58,.51]],compact?12:16,2);
  for(let j=0;j<5;j++){const a=j*2*Math.PI/5;loft('grain','#d4c7b3',[[x+.70*Math.cos(a),.22,z+.70*Math.sin(a),.13],[x+.40*Math.cos(a+.27),1.0,z+.40*Math.sin(a+.27),.11],[x+.42*Math.cos(a+.70),3.3,z+.42*Math.sin(a+.70),.09],[x+.41*Math.cos(a+1.15),5.5,z+.41*Math.sin(a+1.15),.08],[x+.58*Math.cos(a+1.45),7.05,z+.58*Math.sin(a+1.45),.06]],7,1);}
  for(let j=0;j<7;j++){const a=j*2*Math.PI/7;const X=x+Math.cos(a)*2.12,Z=z+Math.sin(a)*2.12;loft('grain',hue,[[x,5.75,z,.24],[x+.66*Math.cos(a),6.75,z+.66*Math.sin(a),.18],[x+1.22*Math.cos(a),7.34,z+1.22*Math.sin(a),.13],[X,8.28,Z,.075]],8,2);
   if(!compact||j%2===0){for(const s of [-1,1]){const t=a+s*.34;loft('grain',hue,[[x+.89*Math.cos(a),6.98,z+.89*Math.sin(a),.10],[x+1.47*Math.cos(t),7.64,z+1.47*Math.sin(t),.075],[x+2.28*Math.cos(t),8.30,z+2.28*Math.sin(t),.035]],6,1);}}
  }
  cyl('grain',ivory,x,8.28,z,.79,.22,14);cyl('grain',cream,x,8.48,z,.68,.19,14);
 }
 for(const a of galleryColumns)treeColumn(a.x,a.z);
 // Vaulted overhead pale plaster; real curved ribbed ceiling and cross
 // bracing, rather than a flat roof. Walls meet the vault near y8.6.
 const vaultY=x=>8.75+3.55*Math.sqrt(Math.max(0,1-(x/17.2)**2));
 for(let z=-18;z<18;z+=6)for(let i=0;i<24;i++){const a=-17.2+i*34.4/24,b=-17.2+(i+1)*34.4/24;quad('vault',i%5===0?'#c8b29f':'#ddcfb6',[[a,vaultY(a),z],[a,vaultY(a),z+6],[b,vaultY(b),z+6],[b,vaultY(b),z]]);}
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
 portal(Ffront,0,'EXIT','CENTRAL PLAZA');portal(Fplus,-10.5,'DRAGON’S LAIR','THE CAVERN BENEATH');
 const info=K.finish();K.lampGroup(info.meshes,[['warm-chandelier',0,8.6,4.2,'#ffe2ad',1.15,25],['glass-reflection',-11,3.9,0,'#a5afee',.55,18]]);
 root.metadata={authored:true,detailPass:1,walkable:true,stairsScenic:true,galleryOverlook:true,stainedGlass:8,tapestries:2,vertices:info.vertices,triangles:info.triangles,batches:info.meshes.length};root.setEnabled(false);return {root,inside:false};
}

export function buildDragonCavern(scene,shadows){
 const B=BABYLON,root=new B.TransformNode('castle-dragon-cavern',scene);root.position.set(dragonCavernRoom.x,0,dragonCavernRoom.z);const compact=!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches,K=makeKit(scene,root,'dragon-cavern',compact);
 const {box,cyl,ball,rod,quad,frame,fbox,polygon,arc,ring,loft,mat,tex,rnd}=K;
 const rock='#5c6256',darkRock='#41493f',gray='#7b7866',iron='#393e39',bronze='#a08c61';
 mat('rock',tex('rock',256),{double:true});mat('floor',tex('floor',256),{double:true});mat('stone',tex('stone',256));mat('plain',null,{double:true});mat('iron',null,{gloss:[.14,.15,.12]});mat('gold',null,{gloss:[.22,.16,.08]});mat('wood',tex('wood',128));mat('light',null,{em:[.46,.29,.08]});mat('scale',tex('scale',512),{double:true,em:[.035,.060,.024],gloss:[.19,.23,.13]});mat('membrane',tex('grain',256),{double:true,em:[.026,.035,.018],gloss:[.06,.08,.04]});mat('eye',null,{em:[.61,.29,.04],gloss:[.28,.20,.12]});mat('water',tex('water',256),{em:[.12,.25,.14],gloss:[.21,.30,.22],double:true});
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
  const panels=[[a,b,c,f],[f,c,d,notch],[f,notch,tip,e],[a,f,e,g]];for(let i=0;i<panels.length;i++)quad('membrane',side>0?['#51654b','#697452','#576446','#495a44'][i]:['#3c4d3c','#4d654b','#465a40','#425642'][i],panels[i],[[0,0],[0,1],[1,1],[1,0]]);
  const bones=[[a,b,c],[c,d,notch],[c,notch,tip],[c,f,e],[b,g,e]];for(const p of bones){for(let j=0;j<p.length-1;j++)rod('scale',darkSkin,p[j],p[j+1],.12-j*.028,8,.77);}
  rod('plain',spine,c,[-5.91,7.39,-10.52+side*.48],.075,8,.04);for(let j=0;j<3;j++)rod('plain','#818761',[b[0]-.05*j,b[1]-.10*j,b[2]],[e[0]+j*.47,e[1]+j*.23,e[2]+j*.11],.028,5);}
 wing(-1);wing(1);
 // Neck base under the head pivot; armour plates on the visitor-facing side.
 loft('scale',neckSkin,[[.72,2.35,-6.42,1.02,.99],[1.56,2.60,-6.10,.87,.83],[2.42,2.75,-5.76,.70,.69]],compact?16:22,3,belly);
 for(let i=0;i<5;i++){const x=.88+i*.31,y=1.60+i*.10,z=-5.65+i*.11;box('plain','#a39465',x,y,z,.20,.25,.12,.18);}
 // Moving head: angular saurian skull, long muzzle, lower jaw, narrow mouth
 // teeth and tilted amber sleeping eyes. Head movement is deliberately small.
 K.setPart('head');
 loft('scale',neckSkin,[[1.80,2.56,-6.18,.78,.69],[2.38,2.84,-5.71,.91,.76],[3.18,3.04,-5.24,1.00,.76],[4.02,2.95,-4.76,.86,.60],[4.78,2.73,-4.30,.68,.44],[5.65,2.55,-3.87,.55,.32],[6.32,2.48,-3.54,.43,.24],[6.64,2.42,-3.38,.24,.16]],compact?20:26,4.0,belly);
 // Mouth slit/closed lower jaw underneath upper snout, with visible small
 // varied teeth along gum line, characteristic long animatronic muzzle.
 loft('plain','#30362c',[[3.36,2.47,-5.12,.83,.16],[4.21,2.30,-4.60,.71,.12],[5.14,2.19,-4.04,.56,.10],[6.22,2.14,-3.57,.37,.10],[6.61,2.18,-3.38,.18,.05]],16,1.8);
 loft('scale','#536648',[[3.24,2.26,-5.22,.77,.44],[4.03,2.12,-4.72,.69,.32],[5.01,2.06,-4.14,.54,.22],[6.05,2.08,-3.64,.43,.17],[6.56,2.18,-3.43,.20,.095]],16,3,belly);
 for(let i=0;i<10;i++){const t=i/9,x=3.70+2.56*t,z=-4.97+1.40*t,y=2.51-.30*t,r=.62-.28*t;for(const s of [-1,1])rod('plain',claw,[x-.23*s,y,z+r*s],[x-.20*s,y-.16-(i%3)*.035,z+(r-.025)*s],.041+(i%3)*.009,6,.015);}
 // Angular horns, cheek fins and brows, two visible amber eyes with slit.
 for(const side of [-1,1]){
  const z=-5.14+side*.78,x=3.40-side*.25;
  ball('plain','#344a37',x,3.21,z,.36,.23,.16);
  ball('eye','#edb643',x+.06,3.22,z+side*.135,.235,.118,.050);
  ball('plain','#232b25',x+.07,3.22,z+side*.169,.044,.114,.032);
  rod('scale',darkSkin,[x-.27,3.30,z],[x+.33,3.32,z+side*.02],.09,8,.75);
  loft('plain','#9d9c76',[[2.82,3.55,-5.36+side*.66,.22],[2.45,3.94,-5.72+side*.69,.15],[1.91,4.23,-6.06+side*.74,.08],[1.53,4.29,-6.23+side*.77,.012]],9,1.5);
  for(let j=0;j<3;j++){const xx=3.0-j*.38,zz=-5.3+side*(.67+j*.09);rod('plain','#89986a',[xx,3.25,zz],[xx-.38,3.60+j*.09,zz+side*.21],.10,8,.025);}
  ball('plain','#314337',5.94-side*.16,2.63,-3.67+side*.34,.14,.075,.09);
 }
 for(let i=0;i<7;i++){const x=3.30+i*.48,y=3.63-i*.16,z=-5.25+i*.27;rod('plain','#829468',[x,y-.12,z],[x-.16,y+.16,z-.06],.085+(i%2)*.02,7,.025);}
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
 K.label(exit,'RETURN','TO THE GALLERY',0,5.66,.40,4.01,.74);
 // Front scenic name mounted low and safely off the walking path.
 const front=frame(0,-.45,0);K.label(front,'LA TANIÈRE DU DRAGON','THE DRAGON’S LAIR',0,.87,.14,3.85,.61);
 const info=K.finish({body:bodyPivot,head:headPivot});
 K.lampGroup(info.meshes,[['green-water',0,1.45,-3.7,'#9fca6e',1.65,18],['amber-dragon',5.4,4.4,-5.9,'#f2b463',1.62,21],['blue-rear',-9.0,6.2,-11.5,'#74a9cf',.86,18]]);
 root.metadata={authored:true,detailPass:1,walkable:true,dragon:true,sleepingDragon:true,viewingRail:true,idleMotion:true,vertices:info.vertices,triangles:info.triangles,batches:info.meshes.length};
 root.setEnabled(false);
 let elapsed=0;const result={root,inside:false,update(dt,reduceMotion=false){
  if(!root.isEnabled()||!result.inside)return;
  if(reduceMotion){bodyPivot.scaling.y=1;headPivot.rotation.set(0,0,0);return;}
  elapsed+=Math.max(0,Math.min(.10,Number(dt)||0));bodyPivot.scaling.y=1+.013*Math.sin(elapsed*.77);
  headPivot.rotation.y=.025*Math.sin(elapsed*.43);headPivot.rotation.z=.018*Math.sin(elapsed*.69+.6);headPivot.rotation.x=.013*Math.sin(elapsed*.53);
  K.mats.water.diffuseTexture.uOffset=(elapsed*.004)%1;K.mats.water.diffuseTexture.vOffset=(elapsed*.002)%1;
 }};return result;
}
