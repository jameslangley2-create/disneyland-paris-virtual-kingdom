// Disney-style sightline control: landscaped berms, clipped low foliage and
// a second layer of taller, irregular deciduous trees. No scenery is placed
// on the playable side of the existing colliders, or across future entrances.
// Original batched geometry and authored leaf textures for the courtyard.
import {createCourtCanopyKit} from './court-trees.js?v=phase2a';
import {flagGarden} from '../town-square/layout.js?v=arrival2';
export const frontLandscape=Object.freeze([
 // Esplanade and Fantasia gardens; leave the Village gateway wide open.
 {a:[-47,55],b:[-47,150],width:8,h:2.15},
 {a:[-48,151],b:[42,151],width:8,h:2.1},
 {a:[47,57],b:[47,94],width:7,h:2.2},
 {a:[47,150],b:[132,150],width:7,h:2.4,village:true},
 {a:[52,94],b:[132,94],width:7,h:2.2,village:true},
 {a:[133,92],b:[133,151],width:7,h:2.4,village:true},
 // Outer arcades: tall canopy above the Victorian rooftops.
 {a:[-39,-49],b:[-39,30],width:7,h:1.6},
 {a:[39,-49],b:[39,30],width:7,h:1.6},
 // Station shoulders and Central Plaza outside existing iron rails.
 {a:[-21,36.8],b:[-21,43.6],width:4.8,h:1.5},
 {a:[21,36.8],b:[21,43.6],width:4.8,h:1.5},
 {a:[-39,-67],b:[-39,-50],width:7,h:1.8},
 {a:[39,-67],b:[39,-50],width:7,h:1.8},
 // Keep the new northwest/northeast approaches free of the former diagonal
 // plant berms. Reuse the existing four woodland segments outside the
 // branch edges and behind both closed entrances.
 {a:[-39,-67],b:[-45,-80.5],width:6.5,h:2.3},
 {a:[39,-67],b:[45,-80.5],width:6.5,h:2.3},
 {a:[-44.5,-83.4],b:[-21.6,-83.4],width:5.3,h:2.1},
 {a:[44.5,-86.0],b:[22.0,-86.0],width:3.2,h:2.1},
]);
export const courtLandscape=Object.freeze([
 {a:[45,-137],b:[45,-91.5],width:7,h:2.1},
 {a:[-28,-137],b:[45,-137],width:7,h:2.1},
 // North of new passage is outside both districts; leave the passage free.
 {a:[-36,-121],b:[-36,-113],width:4.5,h:1.5,courtOnly:true},
 {a:[-36,-97],b:[-36,-91],width:4.5,h:1.5,courtOnly:true}
]);
// Only the outer edge, with a clear approach to the Imports and boat plaza.
export const eastLandscape=Object.freeze([
 {a:[-84,-151],b:[-84,-91],width:8,h:2.1},
 {a:[-85,-155],b:[-35,-155],width:8,h:2.3},
 {a:[-83,-87.5],b:[-34,-87.5],width:7,h:2.2},
]);
// Tall distant forest blocks long sightlines even before a neighbouring zone loads.
export const horizonLandscape=Object.freeze([
 {a:[-96,-157],b:[-96,151],width:16,h:3.8},
 {a:[-97,-174],b:[63,-174],width:16,h:3.7},
 {a:[-95,168],b:[146,168],width:16,h:3.6},
 {a:[146,-171],b:[146,168],width:16,h:3.6}
]);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(x,z,s)=>{const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],l2=dx*dx+dz*dz,t=clamp(((x-s.a[0])*dx+(z-s.a[1])*dz)/l2,0,1);return Math.hypot(x-(s.a[0]+dx*t),z-(s.a[1]+dz*t));};
export function landscapeCameraRadius(x,z,alpha,beta,desired,{village=true,rear=false,east=false}={}){
 const lines=rear?[...courtLandscape.filter(s=>!s.courtOnly),...(east?eastLandscape:[])]:frontLandscape.filter(s=>village||!s.village);
 const dx=Math.cos(alpha)*Math.sin(beta),dz=Math.sin(alpha)*Math.sin(beta);
 // The narrow Town Square flagstaff can sit directly between the camera
 // and the avatar on an otherwise open Main Street axis. Solve its actual
 // cylindrical boom intersection (with a modest near-plane margin) rather
 // than adding a large collision box to the walkable plaza.
 let limit=desired;
 if(!rear&&Math.abs(z-flagGarden.z)<=desired+1&&Math.abs(x-flagGarden.x)<=desired+1){
  const ox=x-flagGarden.x,oz=z-flagGarden.z,a=dx*dx+dz*dz,b=ox*dx+oz*dz,radius=.22,c=ox*ox+oz*oz-radius*radius,disc=b*b-a*c;
  if(a>1e-8&&disc>=0){const hit=(-b-Math.sqrt(disc))/a,y=1.5+Math.cos(beta)*hit;if(hit>=.85&&hit<limit&&y>=.62&&y<=5.28)limit=Math.max(.8,hit-.30);}
 }
 for(let r=.85;r<=limit;r+=.28){const X=x+dx*r,Z=z+dz*r;if(lines.some(s=>dist(X,Z,s)<s.width*.46))return Math.max(.8,r-.42);}
 return limit;
}
export function buildLandscapeGround(scene){
 const B=BABYLON,root=new B.TransformNode('park-distant-terrain',scene);
 // Continuous land under all existing floors, including new zone edges.
 // Kept well outside isolated shop coordinates. Height does not affect walking.
 const m=new B.StandardMaterial('park-distant-grass',scene);m.diffuseColor.set(.36,.50,.32);m.specularColor.set(.015,.02,.012);
 const base=B.MeshBuilder.CreateGround('park-horizon-ground',{width:470,height:480,subdivisions:1},scene);
 base.position.set(15,-.075,-8);base.material=m;base.parent=root;base.isPickable=false;base.receiveShadows=false;root.metadata={authored:true,horizonGround:true};
 return root;
}
export function buildLandscapeBelts(scene,kind,{parent=null,compact=false,village=true,lowMemory=false,enhancedCanopies=false}={}){
 const B=BABYLON,V=B.Vector3,root=new B.TransformNode('park-landscape-'+kind,scene);if(parent)root.parent=parent;
 // Optional Phase 3 visual finish for the wooded skyline beyond the existing
 // Main Street arcades and plaza, and the distant horizon seen from Fantasyland.
 // No new land, trees, camera constraints or walking geometry.
 const enhanced=enhancedCanopies&&(kind==='front'||kind==='horizon');
 const courtCanopy=kind==='court'||enhanced?createCourtCanopyKit(B,scene,root,{compact:compact||kind==='horizon',lowMemory}):null;
 // Use separate segment batches so normal frustum culling and front zone
 // suspension continue to work. Avoid geometry/material churn per tree.
 const source=B.VertexData.CreateIcoSphere({radius:1,subdivisions:lowMemory||kind==='horizon'?1:2,flat:false});
 const trunk=B.VertexData.CreateCylinder({height:1,diameterTop:.56,diameterBottom:1,tessellation:compact?5:7});
 const mats={};
 for(const name of ['growth','earth','bark']){const m=mats[name]=new B.StandardMaterial('landscape-'+kind+'-'+name,scene);m.diffuseColor.set(1,1,1);m.specularColor.set(.022,.027,.012);m.backFaceCulling=false;}
 let seed= (kind==='court'?2471:kind==='east'?9712:92710),trees=0,bushes=0,triangles=0,batches=0;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const palette=[[.12,.28,.14],[.18,.36,.17],[.22,.41,.19],[.29,.45,.20],[.15,.34,.20],[.30,.45,.25]];
 const lines=kind==='court'?[...courtLandscape.filter(s=>!s.courtOnly),...eastLandscape]:kind==='east'?[]:kind==='horizon'?horizonLandscape:frontLandscape.filter(s=>village||!s.village);
 function makeBatch(){return {p:[],n:[],i:[],c:[]};}
 function instance(d,src,x,y,z,sx,sy,sz,colour,rough=0,angle=0){
  const base=d.p.length/3,ca=Math.cos(angle),sa=Math.sin(angle);
  for(let k=0;k<src.positions.length;k+=3){const X=src.positions[k],Y=src.positions[k+1],Z=src.positions[k+2],noise=1+rough*Math.sin(X*8.31+Z*5.7+Y*6.43+angle*3);
   const px=X*sx*noise,pz=Z*sz*noise;d.p.push(x+px*ca-pz*sa,y+Y*sy*noise,z+px*sa+pz*ca);
   const nx=src.normals[k]/sx,ny=src.normals[k+1]/sy,nz=src.normals[k+2]/sz,l=Math.hypot(nx,ny,nz)||1;
   d.n.push((nx*ca-nz*sa)/l,ny/l,(nx*sa+nz*ca)/l);
   const shade=.80+.18*clamp((Y+1)*.5,0,1)+.045*Math.sin(X*8+Z*12+angle);
   d.c.push(colour[0]*shade,colour[1]*shade,colour[2]*shade,1);
  }
  for(const i of src.indices)d.i.push(base+i);
 }
 function finish(d,k,s){if(!d.i.length)return;const mesh=new B.Mesh('landscape-'+kind+'-'+s+'-'+k,scene),v=new B.VertexData();v.positions=lowMemory?Float32Array.from(d.p):d.p;v.normals=lowMemory?Float32Array.from(d.n):d.n;v.colors=lowMemory?Float32Array.from(d.c):d.c;v.indices=lowMemory?(d.p.length/3<=65535?Uint16Array:Uint32Array).from(d.i):d.i;v.applyToMesh(mesh);mesh.material=mats[k];mesh.parent=root;mesh.isPickable=false;mesh.receiveShadows=false;triangles+=d.i.length/3;batches++;}
 for(let si=0;si<lines.length;si++){
  const s=lines[si],dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,nx=-uz,nz=ux;
  const refined=!!courtCanopy&&((kind==='court'&&courtLandscape.includes(s)&&!s.courtOnly)||(enhanced&&(kind==='horizon'||frontLandscape.indexOf(s)>=6)));
  const earth=makeBatch(),bark=makeBatch(),growth=makeBatch(),steps=Math.max(2,Math.ceil(L/3.5)),across=6;
  // Both faces slope softly into the terrain, not a straight retaining wall.
  for(let i=0;i<=steps;i++){const t=i/steps,U=t*L,top=s.h*(.84+.16*Math.sin(U*.29+si));for(let j=0;j<=across;j++){
   const q=j/across*2-1,off=q*s.width*.5,height=Math.max(.015,top*Math.cos(q*Math.PI/2)**1.5);
   earth.p.push(s.a[0]+ux*U+nx*off,height,s.a[1]+uz*U+nz*off);const g=.75+.15*Math.cos(q*Math.PI/2);earth.c.push(.20*g,.35*g,.17*g,1);
   if(i<steps&&j<across){const v=i*(across+1)+j;earth.i.push(v,v+across+1,v+1,v+1,v+across+1,v+across+2);}
  }}
  B.VertexData.ComputeNormals(earth.p,earth.i,earth.n);
  const treeCount=Math.max(2,Math.ceil(L/(kind==='horizon'?14:lowMemory?8.5:compact?6.2:5.4)));
  for(let i=0;i<treeCount;i++){
   const along=(i+.5)*L/treeCount+(rnd()-.5)*1.15,baseX=s.a[0]+ux*along,baseZ=s.a[1]+uz*along;
   const off=(rnd()-.5)*s.width*.28,X=baseX+nx*off,Z=baseZ+nz*off,ground=s.h*.83;
   const H=(kind==='horizon'?11.2:kind==='court'?9.4:kind==='east'?8.8:kind==='front'&&si>=6?8.0:7.0)+rnd()*3.9,spread=(kind==='horizon'?4.7:2.55)+rnd()*.83,rot=rnd()*Math.PI*2,col=palette[(rnd()*palette.length)|0];
   // Tapered trunk and slight asymmetry, foliage high enough to hide rooflines.
   instance(bark,trunk,X,ground+H*.31,Z,.46,H*.64,.46,[.34,.25,.16],0,rot);
   const n=kind==='horizon'||lowMemory?2:compact?3:4;
   for(let j=0;j<n;j++){const a=rot+j*Math.PI*2/n,r=j===0?.15:spread*.45,sy=H*(j===0?.27:.21),Y=ground+H*(j===0?.78:.61)+rnd()*.39,cx=X+Math.cos(a)*r,cz=Z+Math.sin(a)*r,rx=spread*(j===0?.82:.72),rz=spread*(j===0?.88:.74);
    if(refined)courtCanopy.lobe(si,cx,Y,cz,rx,sy,rz,col,a);else instance(growth,source,cx,Y,cz,rx,sy,rz,col,.08,a);
   }
   trees++;
   // Low clipped foliage bridges the gaps and hides visible trunks/stage edges.
   for(const sign of (kind==='horizon'||lowMemory?[0]:[-1,0,1])){const off2=sign*s.width*.29,shade=palette[(rnd()*palette.length)|0],bx=baseX+nx*off2,bz=baseZ+nz*off2,rx=2.0+rnd()*.35,ry=1.2+rnd()*.40;
    if(refined)courtCanopy.lobe(si,bx,s.h*.67+.7,bz,rx,ry,2.7,shade,rot+.5,true);else instance(growth,source,bx,s.h*.67+.7,bz,rx,ry,2.7,shade,.09,rot+.5);
    bushes++;
   }
  }
  finish(earth,'earth',si);finish(bark,'bark',si);finish(growth,'growth',si);
  if(refined){const detail=courtCanopy.finishSegment(si);triangles+=detail.triangles;batches+=detail.batches;}
 }
 root.metadata={authored:true,kind,trees,bushes,triangles,batches,...(courtCanopy?{[enhanced?'scenicCanopy':'courtyardCanopy']:courtCanopy.metadata}:{})};
 return root;
}
