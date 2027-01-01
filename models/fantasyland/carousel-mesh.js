import {compactVertexData} from './memory-tier.js?v=1';
// Compact jewel/bulb: six welded octahedron vertices, smooth vertex normals.
// Same radius and silhouettes as former duplicated-flat faces, 75% fewer
// vertex allocations for several hundred tiny emissive pavilion bulbs.
export function compactBead(B){const positions=[0,.5,0,.5,0,0,0,0,.5,-.5,0,0,0,0,-.5,0,-.5,0],indices=[0,1,2,0,2,3,0,3,4,0,4,1,5,2,1,5,3,2,5,4,3,5,1,4],normals=positions.map(a=>a*2),uvs=[.5,1,1,.5,.75,.5,0,.5,.25,.5,.5,0];return {positions,indices,normals,uvs};}
// Slim compact ornament shafts use welded end rings and a closed cap.
// No duplicated triangle corners; the few tiny end surfaces are softly
// rounded by shared normals (all full-detail rods keep the original mesh).
export function compactRod(sides){const positions=[],normals=[],uvs=[],indices=[];for(let j=0;j<2;j++)for(let i=0;i<sides;i++){const a=i*2*Math.PI/sides,x=Math.cos(a),z=Math.sin(a);positions.push(.5*x,j-.5,.5*z);normals.push(x,0,z);uvs.push(i/sides,j);}for(let i=0;i<sides;i++){const b=(i+1)%sides,t=i+sides,u=b+sides;indices.push(i,b,t,b,u,t);}const b0=positions.length/3;positions.push(0,-.5,0,0,.5,0);normals.push(0,-1,0,0,1,0);uvs.push(.5,.5,.5,.5);for(let i=0;i<sides;i++){const j=(i+1)%sides;indices.push(b0,j,i,b0+1,i+sides,j+sides);}return {positions,normals,uvs,indices};}
// Direct geometry batches for authentic but browser-friendly ornamentation.
// All vertices are baked into material groups; there is no mesh per bulb,
// panel, horse limb or decorative carved lock.
export function createCarouselMeshKit(B,scene,materials,compact,lowMemory=false){
 const groups=[new Map(),new Map()],V=B.Vector3,Q=B.Quaternion,unitBox=B.VertexData.CreateBox({size:1}),sphere=B.VertexData.CreateSphere({diameter:1,segments:lowMemory?2:compact?3:5}),bead=lowMemory?compactBead(B):B.VertexData.CreateIcoSphere({radius:.5,subdivisions:1,flat:false}),cylinders=new Map();
 const p=new V(),n=new V(),o=new V(),zero=Q.Identity(),I=new B.Matrix();
 function group(key,moving){const g=groups[moving?1:0];if(!g.has(key))g.set(key,{positions:[],normals:[],indices:[],uvs:[]});return g.get(key);}
 function append(key,src,x=0,y=0,z=0,sx=1,sy=1,sz=1,q=zero,moving=false){
  const b=group(key,moving),base=b.positions.length/3,m=B.Matrix.FromQuaternionToRef(q,I),ps=src.positions,ns=src.normals;
  for(let i=0;i<ps.length;i+=3){
   p.set(ps[i]*sx,ps[i+1]*sy,ps[i+2]*sz);V.TransformCoordinatesToRef(p,m,o);b.positions.push(o.x+x,o.y+y,o.z+z);
   n.set(ns[i]/sx,ns[i+1]/sy,ns[i+2]/sz);V.TransformNormalToRef(n,m,o);o.normalize();b.normals.push(o.x,o.y,o.z);
   b.uvs.push(src.uvs?.[i/3*2]??0,src.uvs?.[i/3*2+1]??0);
  }
  for(const i of src.indices)b.indices.push(base+i);
 }
 function mesh(key,pos,idx,uv=[],moving=false,xf=null){
  if(xf){for(let i=0;i<pos.length;i+=3){const p=xf(pos[i],pos[i+1],pos[i+2]);pos[i]=p[0];pos[i+1]=p[1];pos[i+2]=p[2];}}
  const normals=[];B.VertexData.ComputeNormals(pos,idx,normals);append(key,{positions:pos,indices:idx,normals,uvs:uv},0,0,0,1,1,1,zero,moving);
 }
 function surface(key,rows,cols,point,moving=false,xf=null,flip=false){if(lowMemory){rows=Math.max(2,Math.ceil(rows*.75));cols=Math.max(2,Math.ceil(cols*.75));}
  const pos=[],idx=[],uv=[],w=cols+1;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){const [x,y,z]=point(j/rows,i/cols);pos.push(x,y,z);uv.push(i/cols,j/rows);}
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1;idx.push(...(flip?[a,c,b,b,c,d]:[a,b,c,b,d,c]));}
  mesh(key,pos,idx,uv,moving,xf);
 }
 function box(key,x,y,z,w,h,d,moving=false,yaw=0){append(key,unitBox,x,y,z,w,h,d,yaw?Q.RotationAxis(B.Axis.Y,yaw):zero,moving);}
 function cyl(key,x,y,z,r,h,top=1,sides=24,moving=false){
  if(lowMemory)sides=Math.max(5,Math.min(sides,36));const k=sides+'/'+top;if(!cylinders.has(k))cylinders.set(k,B.VertexData.CreateCylinder({diameterBottom:1,diameterTop:top,height:1,tessellation:sides}));append(key,cylinders.get(k),x,y,z,r*2,h,r*2,zero,moving);
 }
 function orb(key,x,y,z,rx,ry=rx,rz=rx,moving=false,yaw=0,tiny=false){append(key,(tiny||Math.max(rx,ry,rz)<.135)?bead:sphere,x,y,z,rx*2,ry*2,rz*2,yaw?Q.RotationAxis(B.Axis.Y,yaw):zero,moving);}
 function rod(key,a,b,r,moving=false,sides=6){
  const A=V.FromArray(a),D=V.FromArray(b).subtract(A),len=D.length();if(len<1e-6)return;
  if(lowMemory)sides=Math.max(4,Math.min(sides,5));const k='rod/'+sides;if(!cylinders.has(k))cylinders.set(k,lowMemory?compactRod(sides):B.VertexData.CreateCylinder({diameter:1,height:1,tessellation:sides}));
  const mid=A.add(D.scale(.5)),q=Q.FromUnitVectorsToRef(V.Up(),D.normalize(),new Q());append(key,cylinders.get(k),mid.x,mid.y,mid.z,r*2,len,r*2,q,moving);
 }
 // Smooth elliptical loft along a chain of authored centreline controls.
 // Unlike primitive balls, the continuous skin preserves sculpted profiles.
 function sweep(key,knots,{moving=false,xf=null,sides=compact?8:12,steps=compact?3:4,ref=[1,0,0]}={}){
  sides=Math.min(sides,lowMemory?6:compact?7:10);steps=Math.min(steps,lowMemory?1:compact?2:3);
  const slices=(knots.length-1)*steps,interp=t=>{
   const j=Math.min(knots.length-2,Math.max(0,Math.floor(t*(knots.length-1)))),f=t*(knots.length-1)-j,A=knots[Math.max(0,j-1)],B=knots[j],C=knots[j+1],D=knots[Math.min(knots.length-1,j+2)];
   return B.map((b,k)=>.5*((2*b)+(-A[k]+C[k])*f+(2*A[k]-5*b+4*C[k]-D[k])*f*f+(-A[k]+3*b-3*C[k]+D[k])*f*f*f));
  };
  const R=V.FromArray(ref);
  surface(key,slices,sides,(u,v)=>{
   const K=interp(u),a=V.FromArray(interp(Math.max(0,u-.008)).slice(0,3)),b=V.FromArray(interp(Math.min(1,u+.008)).slice(0,3)),T=b.subtract(a).normalize();
   let U=R.subtract(T.scale(V.Dot(R,T)));if(U.lengthSquared()<1e-5)U=V.Cross(T,new V(0,1,0));U.normalize();const W=V.Cross(T,U).normalize(),theta=v*Math.PI*2,r=Math.max(.002,K[3]),d=Math.max(.002,K[4]??K[3]);
   return [K[0]+U.x*r*Math.cos(theta)+W.x*d*Math.sin(theta),K[1]+U.y*r*Math.cos(theta)+W.y*d*Math.sin(theta),K[2]+U.z*r*Math.cos(theta)+W.z*d*Math.sin(theta)];
  },moving,xf,true);
 }
 function ring(key,r,y,thick,moving=false,segments=compact?64:96,profile=()=>0){
  surface(key,segments,compact?5:7,(u,v)=>{
   const a=u*2*Math.PI,t=v*2*Math.PI,R=r+thick*Math.cos(t);return [R*Math.cos(a),y+profile(u)+thick*Math.sin(t),R*Math.sin(a)];
  },moving);
 }
 function finish(staticNode,rotor){
  const all=[];for(let i=0;i<2;i++)for(const [key,b] of groups[i]){
   const m=new B.Mesh('lancelot-'+(i?'moving-':'static-')+key,scene),d=new B.VertexData();d.positions=b.positions;d.normals=b.normals;d.indices=b.indices;d.uvs=b.uvs;compactVertexData(d,lowMemory).applyToMesh(m);
   m.material=materials[key];m.parent=i?rotor:staticNode;m.isPickable=false;m.receiveShadows=!lowMemory;all.push(m);
  }groups[0].clear();groups[1].clear();cylinders.clear();return all;
 }
 return {append,mesh,surface,box,cyl,orb,rod,sweep,ring,finish,compact};
}
