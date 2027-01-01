import {compactRod} from '../fantasyland/carousel-mesh.js?v=royal-gardens-final';
import {zonePaintTexture} from '../fantasyland/memory-tier.js?v=1';
// Batched original geometric models; shared deterministic transform utility.
export function builder(scene,root,prefix,colors,{lowMemory=false}={}){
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
 function rod(key,a,b,r,n=6){const A=V.FromArray(a),D=V.FromArray(b).subtract(A),mid=A.add(D.scale(.5));const weld=lowMemory&&prefix.startsWith('imports-facade-')&&r<=.16,id='rod/'+n;if(weld&&!cache.has(id))cache.set(id,compactRod(n));append(key,weld?cache.get(id):cylinderSrc(n,1),mid.x,mid.y,mid.z,2*r,D.length(),2*r,Q.FromUnitVectorsToRef(V.Up(),D.normalizeToNew(),new Q()));}
 function arch(key,x,y,z,w,h,r=.07,yaw=0,n=24){
  // Rectangular lower legs plus a softly arched crown; y = shoulder/spring.
  const p=t=>[x+Math.cos(yaw)*w*Math.cos(t),y+h*Math.sin(t),z-Math.sin(yaw)*w*Math.cos(t)];
  for(let i=0;i<n;i++)rod(key,p(i*Math.PI/n),p((i+1)*Math.PI/n),r,7);
 }
 function ring(key,x,y,z,r,width=.055,n=32){for(let i=0;i<n;i++){const p=t=>[x+r*Math.cos(t),y,z+r*Math.sin(t)];rod(key,p(i*2*Math.PI/n),p((i+1)*2*Math.PI/n),width,6);}}
 function paint(name,w,h,draw){
  const tex=zonePaintTexture(scene,prefix+name,w,h,draw,lowMemory);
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
 function surface(key,nu,nv,point){
  const p=[],n=[],u=[],i=[];for(let j=0;j<=nv;j++)for(let k=0;k<=nu;k++){p.push(...point(k/nu,j/nv));u.push(k/nu,j/nv);}
  for(let j=0;j<nv;j++)for(let k=0;k<nu;k++){let a=j*(nu+1)+k,b=a+nu+1;i.push(a,b,a+1,a+1,b,b+1);}
  B.VertexData.ComputeNormals(p,i,n);append(key,{positions:p,normals:n,uvs:u,indices:i},0,0,0);
 }
 return {materials,box,cylinder,sphere,rod,arch,ring,paint,plane,floor,surface,finish};
}
