// Original storybook background canopy kit for the two outer CASTLE
// COURTYARD belts only. Replaces rigid 20-face masses with a small shaded
// solid core surrounded by irregular authored leaf silhouettes. The same
// crown centers/radii/RNG as the landscape builder are retained; no
// collision, new trees, animation, cameras or per-frame work.
// Reuse the existing Fantasyland leaf/crown atlas; never fetch photographs.
import {botanicalTexture,botanicalSurfaceTexture} from '../fantasyland/foliage-atlas.js?v=vmkland1';
const TAU=Math.PI*2;
export function createCourtCanopyKit(B,scene,root,{compact=false,lowMemory=false}={}){
 const lean=compact||lowMemory,source=B.VertexData.CreateSphere({diameter:2,segments:lean?1:3}),parts=new Map(),textures=[];
 let disposed=false,vertices=0,triangles=0,batches=0;
 function material(name){const m=new B.StandardMaterial('court-backdrop-'+name,scene);m.diffuseColor.set(1,1,1);m.specularColor.set(.018,.024,.013);m.emissiveColor.set(.025,.037,.021);m.backFaceCulling=false;return m;}
 const mats={core:material('textured-core'),leaf:material('sculpted-leaf-silhouette')};
 function assign(k,t){if(disposed){t.dispose();return;}mats[k].diffuseTexture=t;textures.push(t);}
 assign('core',botanicalSurfaceTexture(scene,'court-backdrop-solid',lean,'foliage',t=>assign('core',t)));
 assign('leaf',botanicalTexture(scene,'court-backdrop-leaf',lean,'foliage',7291,t=>assign('leaf',t)));
 mats.leaf.useAlphaFromDiffuseTexture=true;mats.leaf.transparencyMode=B.Material.MATERIAL_ALPHATEST;mats.leaf.alphaCutOff=.24;mats.leaf.twoSidedLighting=true;
 const get=(id,k)=>{const key=id+'/'+k;if(!parts.has(key))parts.set(key,{p:[],n:[],i:[],u:[],c:[]});return parts.get(key);};
 const tint=col=>[Math.min(1,.73+col[0]*.66),Math.min(1,.76+col[1]*.47),Math.min(1,.73+col[2]*.62)];
 function core(id,x,y,z,rx,ry,rz,col,angle){
  // Smaller inner solid volume. Rounded smooth normals keep cards from
  // looking hollow when viewed obliquely, unlike a pure billboard tree.
  const d=get(id,'core'),a=d.p.length/3,ca=Math.cos(angle),sa=Math.sin(angle),C=tint(col);
  for(let j=0;j<source.positions.length;j+=3){
   const X=source.positions[j],Y=source.positions[j+1],Z=source.positions[j+2],r=1+.042*Math.sin(X*8.3+Y*5.7+Z*6.43+angle*3);
   const px=X*rx*r,pz=Z*rz*r;
   d.p.push(x+px*ca-pz*sa,y+Y*ry*r,z+px*sa+pz*ca);
   const nx=source.normals[j]/rx,ny=source.normals[j+1]/ry,nz=source.normals[j+2]/rz,L=Math.hypot(nx,ny,nz)||1;
   d.n.push((nx*ca-nz*sa)/L,ny/L,(nx*sa+nz*ca)/L);
   const f=.84+.16*(Y+1)/2;d.c.push(C[0]*f,C[1]*f,C[2]*f,1);
   d.u.push(source.uvs[j/3*2]*1.8,source.uvs[j/3*2+1]*1.8);
  }
  for(const i of source.indices)d.i.push(a+i);
 }
 function leafCard(id,x,y,z,w,h,col,angle,tilt=0){
  const d=get(id,'leaf'),a=d.p.length/3,ca=Math.cos(angle),sa=Math.sin(angle),cb=Math.cos(tilt),sb=Math.sin(tilt),C=tint(col);
  const normal=[-sa*cb,-sb,ca*cb];
  for(const [u,v] of [[0,0],[0,1],[1,0],[1,1]]){const X=(u-.5)*w,Y=(v-.5)*h;
   d.p.push(x+X*ca-Y*sb*sa,y+Y*cb,z+X*sa+Y*sb*ca);d.n.push(...normal);
   d.u.push(u,v);const f=.90+.10*v;d.c.push(C[0]*f,C[1]*f,C[2]*f,1);}
  d.i.push(a,a+1,a+2,a+2,a+1,a+3);
 }
 function lobe(id,x,y,z,rx,ry,rz,col,angle,bush=false){
  // In compact, each old 60-vertex 20-triangle icosahedron becomes
  // 28 vertices for the core and 8–12 vertices for leafy crossed planes.
  // Vary the plane orientation with the existing crown angle, giving
  // irregular leaf outlines from all visitor camera directions.
  core(id,x,y,z,rx*.68,ry*.71,rz*.68,col,angle);
  const N=bush?(lean?2:3):(lean?3:4);
  for(let j=0;j<N;j++){const a=angle+(j+.15)*Math.PI/N,ca=Math.cos(a),sa=Math.sin(a),
   R=Math.sqrt(rx*rx*ca*ca+rz*rz*sa*sa),offset=j%2===0?.055:-.065,
   dY=(j%2===0?.025:-.045)*ry,tilt=(j%2===0?.11:-.12)*(bush?.45:1);
   leafCard(id,x+offset*rx*ca,y+dY,z+offset*rz*sa,R*2.23,ry*(bush?2.20:2.38),col,a,tilt);
  }
 }
 function finishSegment(id){
  const report={vertices:0,triangles:0,batches:0};
  for(const k of ['core','leaf']){const key=id+'/'+k,d=parts.get(key);if(!d?.i.length)continue;
   const m=new B.Mesh('landscape-court-'+id+'-leaf-finish-'+k,scene),v=new B.VertexData();
   v.positions=Float32Array.from(d.p);v.normals=Float32Array.from(d.n);v.uvs=Float32Array.from(d.u);v.colors=Float32Array.from(d.c);
   v.indices=(d.p.length/3<=65535?Uint16Array:Uint32Array).from(d.i);v.applyToMesh(m);
   m.material=mats[k];m.parent=root;m.isPickable=false;m.receiveShadows=false;
   report.vertices+=d.p.length/3;report.triangles+=d.i.length/3;report.batches++;parts.delete(key);
  }
  vertices+=report.vertices;triangles+=report.triangles;batches+=report.batches;return report;
 }
 root.onDisposeObservable.addOnce(()=>{disposed=true;parts.clear();for(const m of Object.values(mats))m.dispose(false,false);for(const t of textures)t.dispose();});
 return {lobe,finishSegment,get metadata(){return {compact:lean,vertices,triangles,batches,textures:2,noNewTreePositions:true,sharedOriginalAtlas:true};}};
}
