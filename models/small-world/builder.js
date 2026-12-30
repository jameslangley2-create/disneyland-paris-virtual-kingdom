// Original material-batched, visitor-scale forms for the east Fantasyland.
// All geometry and hand-painted motifs are local. No external media/audio.
import {smallWorldBounds as bounds,smallWorldConnection,smallWorldFacade as F,smallWorldBoarding,smallWorldExit,smallWorldGlobe as G,smallWorldWater as W,smallWorldCanopies,smallWorldBeds,smallWorldPosts,smallWorldLamps,smallWorldQueueRails,smallWorldPaths} from './layout.js?v=wide2';
import {zonePaintTexture,compactVertexData} from '../fantasyland/memory-tier.js?v=1';
const PI=Math.PI,TAU=PI*2;
function createBuilder(scene,root,prefix,compact=!!globalThis.window?.matchMedia?.("(pointer: coarse)")?.matches,lowMemory=false){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,groups=new Map(),mats={},cache=new Map();
 const palette={cream:'#fae7c8',ivory:'#fff0d3',creamShadow:'#d6bb98',rose:'#cc8e9c',pink:'#e5b0bd',palePink:'#f0cbd3',coral:'#d97381',burgundy:'#986176',blue:'#79b2c5',aqua:'#9bced0',teal:'#518f8a',blueDark:'#476f91',mint:'#b3d7c0',lavender:'#b7a9ca',lilac:'#d5c6e4',gold:'#d4ae55',goldLight:'#f1d087',goldDark:'#a97e3a',shade:'#5d6273',window:'#568a9c',stone:'#cdbba3',stoneDark:'#999a89',dark:'#434d5e',water:'#78aeb1',leaf:'#427448',leaf2:'#65924f',leaf3:'#315944',grass:'#78a35d',soil:'#79614a',flower:'#db7297',yellow:'#eac45c',white:'#f4e6d5',lamp:'#ffe1a0',wood:'#956d49'};
 function makeMaterial(k,h){const m=new B.StandardMaterial(prefix+k,scene);m.diffuseColor=B.Color3.FromHexString(h);const gloss=['gold','goldLight','goldDark','teal','water','window'].includes(k)?.30:.07;m.specularColor.set(gloss,gloss,gloss);m.specularPower=42;if(k==='lamp')m.emissiveColor=m.diffuseColor.scale(.45);if(k==='water')m.emissiveColor.set(.05,.12,.13);return m;}
 for(const [k,h] of Object.entries(palette)){if(lowMemory){let material;Object.defineProperty(mats,k,{enumerable:true,get:()=>material||(material=makeMaterial(k,h))});}else mats[k]=makeMaterial(k,h);}
 const unit=B.VertexData.CreateBox({size:1}),sph=B.VertexData.CreateSphere({diameter:1,segments:lowMemory?2:compact?4:6}),tiny=B.VertexData.CreatePolyhedron({type:1,size:.5}),rodCache=new Map(),zero=Q.Identity(),a=new V(),n=new V(),o=new V();
 function append(k,src,x,y,z,sx,sy,sz,q=zero){
  if(!groups.has(k))groups.set(k,{p:[],n:[],uv:[],i:[]});const g=groups.get(k),base=g.p.length/3,R=B.Matrix.FromQuaternionToRef(q,new B.Matrix());
  for(let j=0;j<src.positions.length;j+=3){a.set(src.positions[j]*sx,src.positions[j+1]*sy,src.positions[j+2]*sz);V.TransformCoordinatesToRef(a,R,o);g.p.push(x+o.x,y+o.y,z+o.z);n.set(src.normals[j]/sx,src.normals[j+1]/sy,src.normals[j+2]/sz);V.TransformNormalToRef(n,R,o);o.normalize();g.n.push(o.x,o.y,o.z);g.uv.push(src.uvs?.[j/3*2]??0,src.uvs?.[j/3*2+1]??0);}for(const i of src.indices)g.i.push(i+base);
 }
 const box=(k,x,y,z,w,h,d,yaw=0)=>append(k,unit,x,y,z,w,h,d,yaw?Q.RotationAxis(B.Axis.Y,yaw):zero);
 function cyl(k,x,y,z,r,h,n=compact?12:20,top=1,axis='y',yaw=0,sx=1,sz=1){
  if(lowMemory)n=Math.max(6,Math.min(n,16));const id=n+'/'+top;if(!cache.has(id))cache.set(id,B.VertexData.CreateCylinder({height:1,diameterTop:top,diameterBottom:1,tessellation:n}));
  const q=axis==='z'?Q.RotationAxis(B.Axis.X,PI/2):axis==='x'?Q.RotationAxis(B.Axis.Z,PI/2):Q.RotationAxis(B.Axis.Y,yaw);
  append(k,cache.get(id),x,y,z,r*2*sx,h,r*2*sz,q);
 }
 const ball=(k,x,y,z,rx,ry=rx,rz=rx)=>append(k,Math.max(rx,ry,rz)<.38?tiny:sph,x,y,z,rx*2,ry*2,rz*2);
 function rod(k,A,D,r=.035,seg=6){if(lowMemory)seg=Math.max(4,Math.min(seg,5));const p=V.FromArray(A),v=V.FromArray(D).subtract(p),len=v.length();if(len<1e-5)return;if(!rodCache.has(seg)){const positions=[],normals=[],uvs=[],indices=[];for(let j=0;j<seg;j++){const a=j*TAU/seg,x=Math.cos(a),z=Math.sin(a);for(const y of [-.5,.5]){positions.push(x*.5,y,z*.5);normals.push(x,0,z);uvs.push(j/seg,y+.5);}}for(let j=0;j<seg;j++){const a=j*2,b=((j+1)%seg)*2;indices.push(a,b,a+1,b,b+1,a+1);}rodCache.set(seg,{positions,normals,uvs,indices});}const m=p.add(v.scale(.5));append(k,rodCache.get(seg),m.x,m.y,m.z,2*r,len,2*r,Q.FromUnitVectorsToRef(V.Up(),v.normalize(),new Q()));}
 function disk(k,x,y,z,r,depth=.10,n=compact?24:40){cyl(k,x,y,z,r,depth,n,1,'z');}
 function ring(k,x,y,z,rx,ry,r=.045,plane='xy',start=0,span=TAU,count=compact?16:28){
  if(lowMemory)count=Math.max(6,Math.ceil(count*.6));const p=t=>plane==='xz'?[x+rx*Math.cos(t),y,z+ry*Math.sin(t)]:[x+rx*Math.cos(t),y+ry*Math.sin(t),z];
  for(let j=0;j<count;j++)rod(k,p(start+j*span/count),p(start+(j+1)*span/count),r);
 }
 // Extruded planar convex fan with explicit front/back and flat side faces;
 // works for simple concave radial silhouettes with a central fan point.
 function relief(k,x,y,z,points,depth=.10){
  const P=[],N=[],U=[],I=[];const c=points.reduce((a,p)=>[a[0]+p[0]/points.length,a[1]+p[1]/points.length],[0,0]);
  const put=(p,Z)=>{P.push(p[0]+x,p[1]+y,Z+z);U.push(.5+p[0]/10,.5+p[1]/10);};
  for(const s of [-1,1]){const base=P.length/3;put(c,s*depth/2);for(const p of points)put(p,s*depth/2);for(let j=0;j<points.length;j++){const a=base+1+j,b=base+1+(j+1)%points.length;I.push(base,s>0?b:a,s>0?a:b);}}
  for(let j=0;j<points.length;j++){const a=points[j],b=points[(j+1)%points.length],base=P.length/3;put(a,-depth/2);put(a,depth/2);put(b,depth/2);put(b,-depth/2);I.push(base,base+1,base+2,base,base+2,base+3);}
  B.VertexData.ComputeNormals(P,I,N);append(k,{positions:P,normals:N,uvs:U,indices:I},0,0,0,1,1,1);
 }
 const diamond=(k,x,y,z,w,h,depth=.08)=>relief(k,x,y,z,[[0,h/2],[w/2,0],[0,-h/2],[-w/2,0]],depth);
 const star=(k,x,y,z,r,n=8,inner=.45,depth=.08)=>relief(k,x,y,z,Array.from({length:2*n},(_,i)=>{const a=PI/2+i*PI/n,L=r*(i%2?inner:1);return [L*Math.cos(a),L*Math.sin(a)]}),depth);
 function paint(name,w,h,draw,{alpha=false,glow=.10}={}){
  const tex=zonePaintTexture(scene,prefix+name,w,h,draw,lowMemory);if(!lowMemory)tex.anisotropicFilteringLevel=compact?2:4;
  const m=new B.StandardMaterial(prefix+name+'-material',scene);m.diffuseTexture=tex;m.specularColor.set(.045,.045,.045);m.emissiveColor.set(glow,glow,glow);m.backFaceCulling=false;
  if(alpha){tex.hasAlpha=true;m.useAlphaFromDiffuseTexture=true;}return m;
 }
 function plane(name,x,y,z,w,h,yaw,m,parent=root){const p=B.MeshBuilder.CreatePlane(prefix+name,{width:w,height:h},scene);p.position.set(x,y,z);p.rotation.y=yaw;p.material=m;p.parent=parent;p.isPickable=false;return p;}
 function ground(name,x,z,w,d,m,y=.127){const p=B.MeshBuilder.CreateGround(prefix+name,{width:w,height:d},scene);p.position.set(x,y,z);p.material=m;p.parent=root;p.isPickable=false;p.receiveShadows=!lowMemory;return p;}
 function surface(k,nu,nv,point){if(lowMemory){nu=Math.max(2,Math.ceil(nu*.65));nv=Math.max(2,Math.ceil(nv*.65));}const p=[],n=[],u=[],i=[];for(let j=0;j<=nv;j++)for(let l=0;l<=nu;l++){p.push(...point(l/nu,j/nv));u.push(l/nu,j/nv);}for(let j=0;j<nv;j++)for(let l=0;l<nu;l++){const a=j*(nu+1)+l,b=a+nu+1;i.push(a,a+1,b,a+1,b+1,b);}B.VertexData.ComputeNormals(p,i,n);append(k,{positions:p,normals:n,uvs:u,indices:i},0,0,0,1,1,1);}
 function finish(){let vertices=0,triangles=0;for(const [k,g] of groups){if(!g.i.length)continue;const mesh=new B.Mesh(prefix+k+'-batch',scene),v=new B.VertexData();v.positions=g.p;v.normals=g.n;v.uvs=g.uv;v.indices=g.i;compactVertexData(v,lowMemory).applyToMesh(mesh);mesh.material=mats[k];mesh.parent=root;mesh.isPickable=false;mesh.receiveShadows=!lowMemory;vertices+=g.p.length/3;triangles+=g.i.length/3;}const batches=groups.size;groups.clear();cache.clear();rodCache.clear();return {batches,vertices,triangles};}
 return {compact,mats,box,cyl,ball,rod,disk,ring,relief,diamond,star,paint,plane,ground,surface,finish};
}
function label(c,w,h,title,subtitle,bg='#53877d',fg='#fff0d2'){
 c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle='#e7bf70';c.lineWidth=h*.056;c.strokeRect(h*.055,h*.055,w-h*.11,h*.89);c.strokeStyle='#fff1cf';c.lineWidth=h*.011;c.strokeRect(h*.107,h*.107,w-h*.214,h*.786);
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg;c.font='bold '+Math.round(h*(subtitle?.38:.50))+'px Georgia';c.fillText(title,w/2,h*(subtitle?.40:.51),w-h*.20);
 if(subtitle){c.font='bold '+Math.round(h*.17)+'px Georgia';c.fillText(subtitle,w/2,h*.74,w-h*.22);}
}
export function buildSmallWorldDistrict(scene,shadows,{reducedMotion=()=>false,compact:requestedCompact=!!globalThis.window?.matchMedia?.("(pointer: coarse)")?.matches,lowMemory=false}={}){
 const B=BABYLON,root=new B.TransformNode('fantasyland-small-world-district',scene),g=createBuilder(scene,root,'small-world-',requestedCompact||lowMemory,lowMemory),{compact,box,cyl,ball,rod,disk,ring,relief,diamond,star,paint,plane,ground,surface}=g;
 let seed=18499;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),motions=[];
 const w=bounds.maxX-bounds.minX,d=bounds.maxZ-bounds.minZ,cx=(bounds.maxX+bounds.minX)/2,cz=(bounds.maxZ+bounds.minZ)/2;
 // Formal warm plaza, flared promenade and delicate fan-paving lines.
 const pavement=paint('plaza-paving',compact?1024:1536,compact?1024:1536,(c,P,H)=>{
  c.fillStyle='#bba995';c.fillRect(0,0,P,H);const tile=P/w*.65,th=H/d*.42;
  for(let j=0,y=0;y<H;j++,y+=th)for(let i=-1,x=-tile;x<P;i++,x+=tile){const v=Math.floor(192+rand()*21),xx=x+(j%2)*tile/2;c.fillStyle='rgb('+v+','+(v-15)+','+(v-28)+')';c.fillRect(xx+.65,y+.65,tile-1.3,th-1.3);c.fillStyle='rgba(255,241,205,.20)';c.fillRect(xx+1,y+1,tile-2,.8);}
  const project=(x,z)=>[(x-bounds.minX)/w*P,(z-bounds.minZ)/d*H];
  function path(pts,width,col){c.beginPath();for(const [i,p] of pts.entries()){const a=project(...p);i?c.lineTo(...a):c.moveTo(...a);}c.lineJoin='round';c.lineCap='round';c.strokeStyle=col;c.lineWidth=width*P/w;c.stroke();}
  for(const [id,p] of Object.entries(smallWorldPaths)){path(p,id==='arrival'?6.9:4.25,'rgba(232,217,189,.52)');path(p,id==='arrival'?6.4:3.76,'rgba(189,146,133,.34)');}
  // Radial bands fan around the prominent globe rather than painting into it.
  const [X,Z]=project(G.x,G.z);for(const r of [3.45,3.75,4.15]){c.beginPath();c.ellipse(X,Z,r*P/w,r*H/d,0,0,TAU);c.strokeStyle=r===4.15?'rgba(173,119,104,.55)':'rgba(240,220,186,.72)';c.lineWidth=1.65;c.stroke();}
  for(const b of smallWorldBeds){const [x,z]=project(b.x,b.z);c.beginPath();c.ellipse(x,z,(b.rx+.16)*P/w,(b.rz+.16)*H/d,0,0,TAU);c.strokeStyle='#ceb795';c.lineWidth=2;c.stroke();}
 });
 ground('district-pavement',cx,cz,w,d,pavement,.136);
 // Facade uses its own local u/v coordinates. Positive v is toward guests.
 // All scenic pieces stay on the shared building footprint or within its
 // existing player-radius collision margin.
 const fz=F.frontZ-.17,fx=F.x,at=(u,y,v)=>[fx+u,y,fz+v],b=(k,u,y,v,W,H,D)=>box(k,...at(u,y,v),W,H,D),cy=(k,u,y,v,r,h,n=20,top=1,sx=1,sz=1)=>cyl(k,...at(u,y,v),r,h,n,top,'y',0,sx,sz),ds=(k,u,y,v,r,dep=.10,n=36)=>disk(k,...at(u,y,v),r,dep,n),di=(k,u,y,v,W,H,dep=.08)=>diamond(k,...at(u,y,v),W,H,dep),st=(k,u,y,v,r,n=8,inner=.5,dep=.08)=>star(k,...at(u,y,v),r,n,inner,dep),rr=(k,u,y,v,r,r2,th=.04,start=0,span=TAU,n=24)=>ring(k,...at(u,y,v),r,r2,th,'xy',start,span,n);
 const rel=(k,u,y,v,points,dep=.10)=>relief(k,...at(u,y,v),points,dep),r=(k,a,c,R=.045)=>rod(k,at(...a),at(...c),R);
 // Broad show building backing sits low enough to preserve the varied skyline.
 b('palePink',0,2.68,-6.92,F.halfW*2-.15,5.3,13.8);b('cream',0,5.38,-7.05,F.halfW*2-.10,.17,13.8);
 // Main frieze: a three-dimensional procession of arches and inlaid lozenges.
 b('cream',0,1.76,-.43,36.95,3.50,.62);b('pink',0,3.56,-.28,37.1,.31,.40);b('gold',0,3.76,-.16,37.15,.13,.23);b('rose',0,.22,-.27,37.1,.37,.43);
 function archedPanel(u,y,v,ww,hh,color='window',border='cream',trim=.11){
  const R=ww*.5,spring=y+hh*.09,base=y-hh*.5,curve=hh*.41,pts=[[-R,base-y],[R,base-y],[R,spring-y]];
  for(let j=1;j<=18;j++){const a=j*PI/18;pts.push([R*Math.cos(a),spring-y+curve*Math.sin(a)]);}
  pts.push([-R,base-y]);rel(color,u,y,v,pts,.08);
  for(const s of [-1,1])r(border,[u+s*R,base,v+.055],[u+s*R,spring,v+.055],trim);
  rr(border,u,spring,v+.055,R,curve,trim,0,PI,18);
 }
 for(let j=0;j<12;j++){const u=(j-5.5)*3.03;
  if(Math.abs(u-11.3)<1.7||Math.abs(u+11.8)<1.7)continue;
  archedPanel(u,1.92,-.045,1.45,2.35,j%3===0?'aqua':'rose','ivory',.07);di('gold',u,2.17,.045,.51,.67);ds('cream',u,1.2,.04,.15,.04,12);
 }
 // A covered arched gateway is visually open/recessed, but the show building
 // stays solid until the future boat experience has its own actual transfer.
 for(const [u,name] of [[smallWorldBoarding.x-fx,'EMBARQUEMENT'],[smallWorldExit.x-fx,'SORTIE']]){
  archedPanel(u,1.93,.0,2.55,3.28,'dark','ivory',.14);
  b('teal',u,.67,.04,2.22,.12,.10);for(let j=0;j<7;j++)r('teal',[u-1.04+j*.34,.40,.065],[u-1.04+j*.34,1.04,.065],.025);
  const tex=paint(name.toLowerCase(),384,112,(c,w,h)=>label(c,w,h,name,'“IT’S A SMALL WORLD”','#467b77'));
  plane('ride-'+name.toLowerCase(),fx+u,3.56,fz+.19,2.65,.62,PI,tex);
 }
 // Sculptural silhouettes of a global architecture collage. Roofs are made
 // from original stacked reliefs, domes, steps and finely profiled finials.
 function column(u,y,v,h,colour='cream',r0=.17){
  b(colour,u,y-h*.5+.16,v,.49,.31,.36);cy(colour,u,y,v,r0,h-.50,12,.82,1,1);b('goldLight',u,y+h*.5-.17,v,.44,.23,.34);
 }
 function cornice(u,Y,v,ww,color='cream',depth=.24){b('goldDark',u,Y-.095,v,ww+.18,.10,depth+.15);b(color,u,Y,v+.018,ww+.36,.19,depth+.16);b('goldLight',u,Y+.12,v,ww+.18,.06,depth+.08);}
 function panel(u,y,v,ww,hh,color,trim='cream'){
  b(trim,u,y,v-.07,ww+.22,hh+.22,.22);b(color,u,y,v+.045,ww,hh,.12);
  for(const s of [-1,1]){b('goldLight',u+s*(ww/2-.055),y,v+.12,.036,hh,.055);b('goldLight',u,y+s*(hh/2-.055),v+.12,ww,.036,.055);}
 }
 function patterned(u,y,v,ww,hh,col='aqua',motif='diamond'){
  panel(u,y,v,ww,hh,col);
  if(motif==='diamond')for(let j=0;j<3;j++){const Y=y+(j-1)*hh*.24;di('ivory',u,Y,v+.17,ww*.58,hh*.23,.065);di('gold',u,Y,v+.22,ww*.23,hh*.10,.038);}
  else if(motif==='rays'){st('goldLight',u,y,v+.16,Math.min(ww,hh)*.36,8,.40,.08);ds('cream',u,y,v+.23,Math.min(ww,hh)*.12,.08,16);}
  else{for(let j=0;j<5;j++){const a=j*TAU/5;ds('ivory',u+Math.cos(a)*ww*.28,y+Math.sin(a)*hh*.25,v+.16,Math.min(ww,hh)*.095,.07,14);}ds('gold',u,y,v+.19,Math.min(ww,hh)*.10,.07,16);}
 }
 function spire(u,base,v,rad,height,colour='blueDark'){
  const profile=[[1,0],[.92,.12],[.69,.34],[.43,.58],[.22,.79],[.035,1]];
  for(let j=0;j<profile.length-1;j++){const [a,y]=profile[j],[c,Y]=profile[j+1];cy(colour,u,base+(y+Y)*height*.5,v,rad*a,(Y-y)*height,compact?12:20,c/a);}
  cy('gold',u,base+.08,v,rad*1.03,.12,16);cy('goldLight',u,base+height+.12,v,.08,.30,10);ball('goldLight',...at(u,base+height+.28,v),.13,.20,.13);
 }
 function dome(u,base,v,radius,height,colour='blue'){
  const profile=[[1,0],[.95,.10],[.86,.25],[.68,.45],[.47,.65],[.22,.86],[.035,1]];
  for(let j=0;j<profile.length-1;j++){const [a,y]=profile[j],[q,Y]=profile[j+1];cy(colour,u,base+(y+Y)*height*.5,v,radius*a,(Y-y)*height,compact?12:20,q/a);}
  cy('cream',u,base-.04,v,radius*1.04,.14,16);
  for(let j=0;j<8;j++){const a=j*TAU/8;for(let k=0;k<profile.length-1;k++){let [R,Y]=profile[k],[R2,Y2]=profile[k+1];r('goldLight',[u+radius*R*Math.cos(a),base+Y*height,v+radius*R*Math.sin(a)],[u+radius*R2*Math.cos(a),base+Y2*height,v+radius*R2*Math.sin(a)],.026);}}
  cy('gold',u,base+height+.10,v,.095,.29,12);ball('goldLight',...at(u,base+height+.29,v),.12,.18,.12);
 }
 const tower=(u,W,H,colour,v=-.62)=>{b(colour,u,(H+3.55)/2,v,W,H-3.55,1.52);cornice(u,H,v+.65,W,'cream');};
 // Dutch/Belgian stepped gables on the left, a fluted domed pavilion, and
 // fine central spires. They break the roofline at deliberately varied heights.
 tower(-15.9,4.3,7.6,'aqua');for(let i=0;i<4;i++)b(i%2?'mint':'aqua',-15.9,7.76+i*.42,-.62,4.05-i*.90,.46,1.25);
 for(let s of [-1,1])column(-15.9+s*1.9,5.52,-.01,3.55,'ivory',.16);
 patterned(-15.9,5.74,.18,1.62,2.65,'blue','diamond');st('goldLight',-15.9,8.58,.05,.40,8,.36);
 tower(-11.3,4.45,8.75,'pink');for(const u of [-12.56,-10.04])archedPanel(u,6.05,.15,1.31,2.98,'aqua','cream',.075);
 cornice(-11.3,8.82,-.10,4.45,'ivory');dome(-11.3,8.87,-.85,1.94,2.23,'rose');
 for(const s of [-1,1])column(-11.3+s*2.0,6.13,-.05,4.6,'cream',.18);
 tower(-7.3,2.7,9.75,'lavender');patterned(-7.3,7.1,.16,1.45,3.15,'palePink','diamond');
 cornice(-7.3,9.8,-.04,2.75);spire(-7.3,9.91,-.68,1.34,2.50,'blueDark');
 // Middle clock tower: the Paris attraction's unique sun and crescent moon,
 // set into a layered geometric pink face and ornamental golden framing.
 tower(0,7.25,11.57,'palePink',-.70);b('pink',0,8.12,-.12,5.55,5.23,.38);b('cream',0,11.72,-.29,7.58,.33,.75);
 for(const s of [-1,1]){
  column(s*3.12,7.74,-.015,7.55,'ivory',.24);b('gold',s*2.72,8.22,-.01,.075,6.3,.13);
  patterned(s*2.38,8.73,.04,.77,3.77,'aqua','diamond');b('rose',s*2.38,4.77,.07,1.10,1.31,.12);di('goldLight',s*2.38,4.77,.16,.59,.94);
 }
 // Stepped crown with suns, twin pink finials and center lantern.
 for(let i=0;i<4;i++)b(i%2?'cream':'rose',0,11.99+i*.31,-.47,5.7-i*1.30,.32,.87);
 cy('gold',0,13.02,-.45,.42,.58,8,.66);spire(0,13.31,-.51,.38,.54,'rose');
 for(const s of [-1,1]){cy('cream',s*3.06,12.02,-.58,.46,.75,8);spire(s*3.06,12.42,-.58,.50,1.03,'rose');}
 ds('goldDark',0,8.79,.025,2.00,.13,40);ds('goldLight',0,8.79,.105,1.91,.08,40);ds('cream',0,8.79,.165,1.72,.075,40);
 const sunMoon=paint('paris-sun-moon-clock',512,512,(c,w,h)=>{
  c.clearRect(0,0,w,h);c.translate(w/2,h/2);
  // The original graphic is a new stylised celestial face, not a traced photo.
  c.fillStyle='#f5ce72';c.beginPath();for(let i=0;i<40;i++){const a=i*TAU/40,R=i%2?179:224;c.lineTo(R*Math.cos(a),R*Math.sin(a));}c.closePath();c.fill();
  c.fillStyle='#e99f51';c.beginPath();c.arc(0,0,173,0,TAU);c.fill();c.fillStyle='#f6d48c';c.beginPath();c.arc(0,0,159,0,TAU);c.fill();
  c.fillStyle='#f9edd0';c.beginPath();c.arc(0,0,157,-PI/2,PI/2);c.bezierCurveTo(-65,116,-58,44,3,13);c.bezierCurveTo(-36,-17,-43,-82,0,-157);c.closePath();c.fill();
  c.strokeStyle='#a96d44';c.lineWidth=7;c.beginPath();c.moveTo(-95,-30);c.quadraticCurveTo(-67,-50,-43,-23);c.moveTo(38,-23);c.quadraticCurveTo(62,-50,91,-31);c.stroke();
  c.fillStyle='#6d5749';for(const x of [-69,66]){c.beginPath();c.ellipse(x,-18,7,12,0,0,TAU);c.fill();}
  c.strokeStyle='#9e6545';c.lineWidth=6;c.beginPath();c.moveTo(0,-10);c.quadraticCurveTo(-10,24,13,28);c.moveTo(-55,61);c.quadraticCurveTo(0,98,55,61);c.stroke();
  c.fillStyle='#d98c76';for(const x of [-94,94]){c.beginPath();c.ellipse(x,34,21,11,0,0,TAU);c.fill();}
  c.strokeStyle='#fff0c2';c.lineWidth=4;c.beginPath();c.arc(0,0,166,0,TAU);c.stroke();
 },{alpha:true,glow:.08});
 const celestial=new B.TransformNode('small-world-moving-sun-moon',scene);celestial.parent=root;celestial.position.set(fx,8.79,fz+.245);
 plane('celestial-face',0,0,0,3.72,3.72,PI,sunMoon,celestial);motions.push({node:celestial,mode:'rock',speed:.72,angle:.09});
 // Lower detailed time dial and hands. The sun/moon rocks, while the visible
 // hands represent the local time without needing any soundtrack.
 ds('goldDark',0,5.23,.075,1.12,.13,36);ds('ivory',0,5.23,.14,1.01,.10,36);
 const face=paint('clock-dial',256,256,(c,w,h)=>{c.clearRect(0,0,w,h);c.translate(w/2,h/2);c.fillStyle='#fff0cc';c.beginPath();c.arc(0,0,127,0,TAU);c.fill();c.strokeStyle='#b18b49';c.lineWidth=7;c.beginPath();c.arc(0,0,117,0,TAU);c.stroke();c.fillStyle='#6a5860';c.textAlign='center';c.textBaseline='middle';c.font='bold 19px Georgia';for(let j=1;j<=12;j++){const a=j*PI/6-PI/2;c.fillText(String(j),94*Math.cos(a),94*Math.sin(a));}}, {alpha:true});
 plane('clock-dial',fx,5.23,fz+.22,1.96,1.96,PI,face);
 const hand=(name,len,width)=>{const pivot=new B.TransformNode('small-world-'+name+'-hand',scene);pivot.parent=root;pivot.position.set(fx,5.23,fz+.245);const m=B.MeshBuilder.CreateBox(name+'-hand',{width,height:len,depth:.035},scene);m.parent=pivot;m.position.y=len*.37;m.material=g.mats.goldDark;m.isPickable=false;return pivot;};
 const hour=hand('hour',.63,.052),minute=hand('minute',.81,.038);motions.push({node:hour,mode:'hour'},{node:minute,mode:'minute'});
 // Ornament towers on the other side evoke domed Asian/Indian silhouettes,
 // gables and stylised pagoda roofs, without a literal replica texture.
 tower(7.25,2.8,9.24,'mint');patterned(7.25,6.64,.12,1.40,3.15,'aqua','petal');cornice(7.25,9.31,-.09,2.88);dome(7.25,9.36,-.77,1.35,2.30,'aqua');
 tower(11.30,4.55,8.58,'blue');for(const u of [10.03,12.57])archedPanel(u,6.20,.11,1.40,3.30,'palePink','ivory',.073);
 cornice(11.3,8.68,-.05,4.61);for(let i=0;i<3;i++)b('lavender',11.3,8.95+i*.34,-.61,3.75-i*1.0,.36,1.2);spire(11.3,9.77,-.63,.80,1.88,'rose');
 tower(15.55,4.60,7.78,'rose');
 for(let j=0;j<3;j++){const Y=7.91+j*.82,W=4.1-j*1.08;b('goldLight',15.55,Y,-.68,W,.14,1.52);rel('blueDark',15.55,Y+.24,-.64,[[-W/2,0],[W/2,0],[W*.36,.44],[-W*.36,.44]],1.5);}
 spire(15.55,10.10,-.73,.54,1.08,'aqua');
 for(const u of [15.55,-15.9])patterned(u,4.9,.09,2.34,1.18,'mint','rays');
 // Smaller layered landmarks knit the main towers into a silhouette of
 // stacked international architecture. The pastel facade is intentionally
 // dense with gold relief and cut-paper geometric ornament, not blank walls.
 for(const [u,Y,ww,col,roof] of [[-4.80,7.65,1.46,'aqua','rose'],[4.85,7.72,1.44,'pink','blueDark'],[-13.65,7.32,1.34,'lilac','teal'],[13.63,7.55,1.38,'mint','rose']]){
  b('cream',u,(Y+4.12)/2,-.34,ww+.20,Y-4.12,.85);b(col,u,(Y+4.12)/2,.09,ww,Y-4.12,.16);
  for(const s of [-1,1])b('goldLight',u+s*(ww*.45),(Y+4.12)/2,.19,.044,Y-4.23,.08);
  archedPanel(u,Y-.86,.20,ww*.61,1.22,'blueDark','ivory',.055);
  cornice(u,Y,-.10,ww+.15,'cream',.40);for(let i=0;i<3;i++)b(i%2?'cream':col,u,Y+.17+i*.25,-.12,ww-i*.37,.26,.73);
  spire(u,Y+.76,-.18,.37,1.18,roof);
 }
 function tiledBand(u,Y,ww,v=.19,color='ivory'){
  b(color,u,Y,v,ww,.14,.16);b('goldDark',u,Y-.105,v+.03,ww,.042,.10);b('goldLight',u,Y+.105,v+.03,ww,.045,.12);
  const n=Math.max(3,Math.round(ww/.37));
  for(let j=0;j<n;j++){const X=u-ww*.45+(j+.5)*ww*.90/n;di(j%2?'gold':'cream',X,Y,v+.105,Math.min(.24,ww/n*.63),.19,.05);}
 }
 for(const [u,Y,ww] of [[-15.9,4.17,4.15],[-15.9,7.07,4.0],[-11.3,4.25,4.18],[-11.3,7.95,4.10],[-7.3,4.35,2.55],[-7.3,8.93,2.46],[7.25,4.46,2.60],[7.25,8.47,2.60],[11.3,4.27,4.30],[11.3,7.97,4.22],[15.55,4.25,4.36],[15.55,7.10,4.20]])tiledBand(u,Y,ww);
 // Gold spindle muntins in the tall arches, repeating geometric lattice in
 // the lower bays, tiny leaf finials, scalloped friezes, and inset medallions.
 for(const [u,Y] of [[-12.56,6.05],[-10.04,6.05],[10.03,6.2],[12.57,6.2]]){
  b('goldLight',u,Y-.20,.215,.045,2.08,.07);b('goldLight',u,Y-.10,.215,1.21,.043,.07);
  for(const s of [-1,1]){r('goldDark',[u,Y+.31,.23],[u+s*.55,Y+.80,.23],.025);di('goldLight',u+s*.28,Y-.67,.23,.32,.42,.05);}
  ds('goldLight',u,Y+1.10,.24,.14,.045,12);
 }
 for(let j=0;j<15;j++){
  const u=(j-7)*2.45;
  st('goldLight',u,3.99,.105,.19,6,.42,.042);
  if(j%2===0)ball('cream',...at(u,3.89,.10),.073,.075,.047);
 }
 for(const [u,Y,R,colour] of [[-17.40,6.75,.36,'cream'],[-14.40,6.75,.36,'cream'],[-11.30,8.08,.38,'goldLight'],[-7.3,8.91,.28,'cream'],[7.25,8.54,.30,'goldLight'],[11.30,8.06,.35,'cream'],[15.55,6.81,.31,'cream']]){
  ds('goldDark',u,Y,.19,R+.045,.075,18);ds(colour,u,Y,.245,R,.06,18);st('goldDark',u,Y,.282,R*.59,8,.32,.045);
 }
 for(const s of [-1,1]){
  tiledBand(s*2.33,10.89,1.5,.24,'goldLight');st('goldLight',s*2.38,5.14,.26,.40,8,.33,.075);
  for(let j=0;j<3;j++){const Y=6.16+j*.43;di('cream',s*2.57,Y,.205,.31,.35,.07);di('gold',s*2.57,Y,.255,.11,.19,.04);}
  b('goldLight',s*3.28,10.51,.13,.28,.14,.23);ball('goldLight',...at(s*3.28,10.71,.11),.12,.17,.10);
 }
 // Smaller gable relief panels and a gilded scallop line across the upper
 // archways, recalling the clockwork playfulness of the Paris facade.
 for(const [u,Y,ww,k] of [[-15.9,7.66,3.6,'blue'],[-11.3,8.42,3.4,'palePink'],[-7.3,9.45,2.1,'lilac'],[7.25,8.87,2.1,'aqua'],[11.3,8.32,3.6,'palePink'],[15.55,7.55,3.4,'mint']]){
  for(let j=0;j<Math.floor(ww/.52);j++){const q=u-ww/2+.26+j*.52;ds(k,q,Y,.18,.15,.06,12);st('goldLight',q,Y,.22,.085,6,.42,.035);}
 }
 // Small front-mounted whirling flowers and ornamental gear-like discs,
 // individually batched into dynamic nodes instead of per-petal draw calls.
 function kinetic(u,Y,R,colour,dir=1){
  const pivot=new B.TransformNode('small-world-flower-pivot',scene);pivot.parent=root;pivot.position.set(fx+u,Y,fz+.19);
  const k=createBuilder(scene,pivot,'small-world-kinetic-',compact,lowMemory);k.disk('goldDark',0,0,-.03,R*.82,.07,24);
  for(let j=0;j<8;j++){const a=j*TAU/8;k.ball(colour,Math.cos(a)*R*.57,Math.sin(a)*R*.57,.02,R*.32,R*.32,.075);k.ball('goldLight',Math.cos(a)*R*.74,Math.sin(a)*R*.74,.06,R*.10,R*.10,.045);}
  k.disk('cream',0,0,.10,R*.30,.10,18);k.disk('gold',0,0,.17,R*.14,.06,14);k.finish();motions.push({node:pivot,mode:'spin',speed:.38*dir});
 }
 for(const [u,Y,R,k,dir] of [[-13.5,4.94,.53,'coral',1],[-9.1,4.92,.48,'blue',-1],[-5.1,5.28,.72,'aqua',1],[5.2,5.30,.72,'pink',-1],[9.38,4.94,.48,'rose',1],[13.63,4.94,.52,'aqua',-1]])kinetic(u,Y,R,k,dir);
 // Flags above entrance: original multilingual/colour-block banners.
 const banner=paint('arrival-flag',256,320,(c,w,h)=>{c.fillStyle='#cc839c';c.fillRect(0,0,w,h);c.fillStyle='#f5dca8';c.fillRect(0,0,w,17);c.fillRect(0,h-17,w,17);c.textAlign='center';c.fillStyle='#fff0d0';c.font='bold 39px Georgia';c.fillText("it’s a",w/2,104);c.fillText("small",w/2,157);c.fillText("world",w/2,210);for(let j=0;j<5;j++){c.beginPath();c.arc(43+j*43,267,7,0,TAU);c.fill();}});
 for(const [u,Y] of [[-17.9,8.95],[-9.1,8.36],[9.2,8.13],[17.7,8.75]]){
  r('goldDark',[u,Y,-.62],[u,Y+1.58,-.62],.035);ball('goldLight',...at(u,Y+1.64,-.62),.075);plane('facade-flag',fx+u+.32,Y+.90,fz-.55,.66,1.07,PI,banner);
 }
 const attractionSign=paint('attraction-main-sign',1024,192,(c,w,h)=>label(c,w,h,'“IT’S A SMALL WORLD”','FANTASYLAND · UN MONDE DE BONHEUR','#578782'));
 // The clock tower itself carries the central label low on the entrance bay.
 plane('main-attraction-label',fx,3.34,fz+.235,6.55,.98,PI,attractionSign);
 // Globe monument with a brightly coloured boat and original simple figures.
 cyl('stone',G.x,.16,G.z,G.r,.25,40);cyl('cream',G.x,.32,G.z,G.r-.04,.16,40);cyl('teal',G.x,.44,G.z,G.r-.20,.12,40);
 const globeRoot=new B.TransformNode('small-world-globe-monument',scene);globeRoot.parent=root;globeRoot.position.set(G.x,0,G.z);const gg=createBuilder(scene,globeRoot,'small-world-globe-',compact,lowMemory);
 gg.cyl('cream',0,.66,0,1.65,.39,24,.88);gg.cyl('gold',0,.95,0,1.39,.22,24,.93);
 // A painted spherical globe rather than a flat sign; original simplified
 // land masses drawn as whimsical shapes around the whole object.
 const map=gg.paint('stylised-world-map',512,256,(c,w,h)=>{
  c.fillStyle='#65a8c7';c.fillRect(0,0,w,h);c.strokeStyle='#d7eddd88';c.lineWidth=2;
  for(let i=0;i<12;i++){c.beginPath();c.moveTo(i*w/12,0);c.lineTo(i*w/12,h);c.stroke();}for(let i=1;i<7;i++){c.beginPath();c.moveTo(0,i*h/7);c.lineTo(w,i*h/7);c.stroke();}
  const land=[[[58,45],[91,34],[130,45],[119,74],[95,87],[100,112],[69,102],[54,69]],[[100,124],[134,125],[160,145],[143,176],[127,207],[104,188],[95,150]],[[225,39],[257,40],[268,68],[239,80],[228,62]],[[222,92],[267,89],[290,115],[269,160],[249,173],[232,132]],[[269,36],[321,33],[360,52],[406,79],[399,106],[357,110],[338,141],[305,123],[289,90]],[[381,165],[424,155],[449,177],[423,202],[382,192]]];
  for(const p of land){c.fillStyle='#9ab77c';c.strokeStyle='#e5e3b8';c.lineWidth=3;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();c.stroke();}
 });
 const sphere=B.MeshBuilder.CreateSphere('small-world-blue-globe',{diameter:2.62,segments:lowMemory?12:compact?18:28},scene);sphere.parent=globeRoot;sphere.position.set(0,2.29,0);sphere.material=map;sphere.isPickable=false;
 gg.cyl('goldLight',0,3.57,0,.65,.10,20);gg.box('yellow',0,3.78,0,2.20,.46,.88);gg.ball('yellow',-1.10,3.80,0,.38,.23,.43);gg.ball('yellow',1.10,3.80,0,.38,.23,.43);gg.box('goldDark',0,4.02,0,2.16,.09,.72);
 // Original child-like wooden parade figures (small decorated sculpture,
 // not replacement meet-and-greet NPCs), visible from both paths.
 for(let j=0;j<5;j++){
  const X=(j-2)*.44,c=['rose','teal','blueDark','coral','lavender'][j],skin=['goldLight','creamShadow','cream','goldDark','ivory'][j];gg.cyl(c,X,4.27,0,.15,.43,10,.82);gg.ball(skin,X,4.58,0,.145,.16,.13);gg.ball(j%2?'wood':'goldDark',X,4.68,-.015,.15,.09,.13);gg.cyl(c,X,4.75,0,.13,.12,10,.55);
  for(const s of [-1,1])gg.rod(c,[X+s*.11,4.40,0],[X+s*.22,4.53,.03],.055);
  for(const s of [-1,1])gg.ball('dark',X+s*.046,4.60,.117,.014,.018,.012);
 }
 // Seasonal flower wreath and curved parade-flag assembly within the
 // pedestal footprint, echoing the well-known real arrival sculpture.
 for(let j=0;j<36;j++){const a=j*TAU/36,x=Math.cos(a)*(G.r-.35),z=Math.sin(a)*(G.r-.35);gg.ball('leaf',x,.56,z,.21,.17,.21);gg.ball(j%3===0?'rose':j%3===1?'yellow':'white',x,.70,z,.12,.085,.12);}
 gg.finish();
 const globeSign=paint('globe-base-sign',640,160,(c,w,h)=>label(c,w,h,'“IT’S A SMALL WORLD”','BIENVENUE · WELCOME','#477f86'));
 plane('globe-welcome-sign',G.x,.83,G.z+G.r-.12,3.0,.75,PI,globeSign);
 // Separate ornamental water basin and disabled wooden boat. The open
 // boarding/exit corridors remain dry, safe and future ride-ready.
 cyl('stone',W.x,.16,W.z,1,.28,48,1,'y',0,W.rx,W.rz);
 cyl('ivory',W.x,.31,W.z,1,.13,48,1,'y',0,W.rx+.015,W.rz+.015);
 cyl('water',W.x,.385,W.z,1,.03,48,1,'y',0,W.rx-.18,W.rz-.18);
 const waterTex=paint('water-ripples',512,256,(c,w,h)=>{const grad=c.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#4b8d9b');grad.addColorStop(1,'#98c9c2');c.fillStyle=grad;c.fillRect(0,0,w,h);for(let j=0;j<230;j++){const x=rand()*w,y=rand()*h,x2=x+3+rand()*28;c.strokeStyle=j%3?'rgba(228,247,231,.18)':'rgba(29,104,124,.17)';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+x2)/2,y-1.6,x2,y);c.stroke();}}).diffuseTexture;
 g.mats.water.diffuseTexture=waterTex;g.mats.teal.backFaceCulling=false;g.mats.aqua.backFaceCulling=false;g.mats.teal.emissiveColor.set(.045,.08,.07);g.mats.aqua.emissiveColor.set(.04,.06,.055);
 for(let j=0;j<48;j++){
  const a=j*TAU/48,b=(j+1)*TAU/48,p=(t,y)=>[W.x+(W.rx-.07)*Math.cos(t),y,W.z+(W.rz-.07)*Math.sin(t)];
  rod('teal',p(a,.91),p(b,.91),.032);if(j%2===0)rod('teal',p(a,.36),p(a,.91),.027);if(j%6===0)ball('goldLight',...p(a,.94),.065);
 }
 // Visible miniature future boats in the lagoon, separated by the railing.
 for(const [X,Z] of [[W.x-1.8,W.z+.55],[W.x+1.7,W.z-.67]]){
  box('teal',X,.48,Z,2.46,.21,.83);ball('teal',X-1.23,.50,Z,.45,.15,.39);ball('teal',X+1.23,.50,Z,.45,.15,.39);
  box('ivory',X,.62,Z,2.42,.13,.66);for(const z of [-.23,.23])box('gold',X,.73,Z+z,2.41,.07,.065);
  for(let j=0;j<3;j++)box('wood',X+(j-1)*.64,.76,Z,.22,.13,.58);
 }
 // Teal fabric/metal queue shelters, perforated borders and low handrails.
 for(const q of smallWorldCanopies){
  const {x,z,halfW:rx,halfD:rz}=q;
  // Roof is a series of convex arched segments. Both sides stay open.
  for(let j=0;j<12;j++){const a=j/12,b=(j+1)/12;
   surface(j%3===0?'aqua':'teal',8,2,(u,v)=>{const N=a+(b-a)*v;return [x+(u*2-1)*rx,3.55+Math.sin(N*PI)*.86,z+(N*2-1)*rz];});
  }
  for(const s of [-1,1]){
   box('cream',x,3.53,z+s*rz,rx*2+.12,.15,.16);box('gold',x,3.64,z+s*rz,rx*2+.12,.065,.12);
   for(let j=0;j<Math.floor(rx*4);j++)ball('goldLight',x-rx+.25+j*.5,3.52,z+s*(rz+.09),.040,.045,.04);
  }
  const m=paint(q.id+'-queue-sign',512,128,(c,w,h)=>label(c,w,h,q.id==='boarding'?'RIDE ENTRANCE':'RIDE EXIT',q.id==='boarding'?'EMBARQUEMENT · SOON':'SORTIE','#467a76'));
  plane(q.id+'-queue-sign',x,3.16,z+rz+.12,Math.min(rx*1.55,4.5),.65,PI,m);
 }
 for(const p of smallWorldPosts){
  cyl('stone',p.x,.14,p.z,.23,.26,12);cyl('teal',p.x,1.74,p.z,.113,3.04,12,.83);cyl('cream',p.x,3.31,p.z,.20,.19,12);ball('gold',p.x,3.42,p.z,.105);
 }
 for(const p of smallWorldQueueRails){
  const x=p.x,z=p.z;
  for(const y of [.41,.86])rod('teal',[x-p.halfW,y,z],[x+p.halfW,y,z],.031);
  const n=Math.ceil(p.halfW*2/.45);for(let j=0;j<=n;j++){const X=x-p.halfW+j*p.halfW*2/n;rod('teal',[X,.12,z],[X,.87,z],j%5===0?.045:.018);if(j%5===0)ball('goldLight',X,.91,z,.055);}
 }
 // Decorative lanterns and raised flower beds. Shapes remain within the
 // shared collision ellipses, with layered foliage and tufts for depth.
 for(const p of smallWorldLamps){
  const {x,z}=p;cyl('stone',x,.14,z,.235,.27,12);cyl('teal',x,.60,z,.12,.73,12,.66);cyl('teal',x,1.70,z,.064,1.90,12,.66);cyl('gold',x,2.60,z,.112,.12,12);cyl('teal',x,2.73,z,.19,.13,8,.62);ball('lamp',x,2.96,z,.18,.25,.18);cyl('teal',x,3.19,z,.18,.08,8);ball('gold',x,3.28,z,.065);
 }
 function shrub(x,y,z,rx,ry,rz,color='leaf'){
  ball(color,x,y,z,rx,ry,rz);const N=lowMemory?3:compact?6:10;
  for(let j=0;j<N;j++){const a=j*2.39996,v=(j+.5)/N*2-1,L=Math.sqrt(1-v*v);ball(j%4===0?'leaf2':j%3===0?'leaf3':color,x+rx*.63*L*Math.cos(a),y+ry*.54*v,z+rz*.63*L*Math.sin(a),rx*.39,ry*.43,rz*.39);}
 }
 for(const b of smallWorldBeds){
  cyl('stone',b.x,.13,b.z,1,.24,32,1,'y',0,b.rx,b.rz);cyl('cream',b.x,.27,b.z,1,.10,32,1,'y',0,b.rx+.035,b.rz+.035);cyl('grass',b.x,.33,b.z,1,.065,32,1,'y',0,b.rx-.10,b.rz-.10);
  const count=lowMemory?12:compact?26:38;
  for(let j=0;j<count;j++){const a=j*TAU/count,x=b.x+(b.rx-.30)*Math.cos(a),z=b.z+(b.rz-.30)*Math.sin(a);ball(j%3?'leaf':'leaf2',x,.55,z,.28,.24,.28);ball(j%3===0?'yellow':j%3===1?'flower':'white',x,.72+.07*rand(),z,.11,.09,.11);}
  const tall=b.rx>=2.9&&b.rz>=2.0;
  if(tall){const x=b.x,z=b.z,scale=Math.min(1.2,Math.min(b.rx,b.rz)*.42);
   cyl('wood',x,1.08,z,.16*scale,1.46*scale,12,.7);
   shrub(x,2.20*scale,z,1.17*scale,1.02*scale,1.14*scale);
   shrub(x-.55*scale,2.85*scale,z+.34*scale,.81*scale,.85*scale,.84*scale);
   shrub(x+.55*scale,2.70*scale,z-.29*scale,.82*scale,.89*scale,.81*scale);
  }else shrub(b.x,.75,b.z,Math.min(.70,b.rx*.45),.65,Math.min(.8,b.rz*.43));
 }
 // Perimeter rail only on the true exterior edges. The x=-31 opening and
 // the Imports plot remain unobstructed and entirely controlled by the owner.
 const segments=[[[-77.7,-149.65],[-77.7,-93.35]],[[-77.7,-93.35],[-31.35,-93.35]],[[-31.35,-93.35],[-31.35,smallWorldConnection.maxZ]],[[-31.35,smallWorldConnection.minZ],[-31.35,-149.65]]];
 for(const [a,b] of segments){const len=Math.hypot(b[0]-a[0],b[1]-a[1]),N=Math.ceil(len/1.4),p=(t,y)=>[a[0]+(b[0]-a[0])*t,y,a[1]+(b[1]-a[1])*t];for(const y of [.35,.77])rod('teal',p(0,y),p(1,y),.032);for(let j=0;j<=N;j++){const q=p(j/N,0);cyl('cream',q[0],.13,q[2],.14,.25,8);rod('teal',p(j/N,.11),p(j/N,.86),.044);ball('gold',...p(j/N,.91),.061);}}
 const metrics=g.finish();
 // Preserve normal park shadow behavior, but avoid registering hundreds of
 // individual ornaments: only the already-material-batched taller forms.
 if(shadows?.addShadowCaster)for(const m of root.getChildMeshes())if(/^small-world-(cream|palePink|pink|rose|blue|aqua|blueDark|leaf3|leaf|wood)-batch$/.test(m.name))shadows.addShadowCaster(m);
 const clockState=(time,reduce=false)=>{for(const m of motions){
  if(m.mode==='rock')m.node.rotation.z=reduce?0:Math.sin(time*m.speed)*m.angle;
  else if(m.mode==='spin')m.node.rotation.z=reduce?0:time*m.speed;
  else if(m.mode==='hour'){const now=new Date();m.node.rotation.z=-(now.getHours()%12+now.getMinutes()/60)*TAU/12;}
  else if(m.mode==='minute'){const now=new Date();m.node.rotation.z=-(now.getMinutes()+now.getSeconds()/60)*TAU/60;}
 }waterTex.uOffset=reduce?0:.012*Math.sin(time*.44);};
 const observer=scene.onBeforeRenderObservable.add(()=>clockState(performance.now()*.001,reducedMotion()||!!globalThis.window?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches));
 root.onDisposeObservable.addOnce(()=>scene.onBeforeRenderObservable.remove(observer));
 root.metadata={authored:true,district:'small-world',clock:'Paris sun and moon',rideAvailable:false,movingDecorations:motions.length,queueShelters:smallWorldCanopies.length,board:smallWorldBoarding,exit:smallWorldExit,clockState,...metrics};
 return root;
}
