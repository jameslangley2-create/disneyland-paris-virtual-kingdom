// Authored Paris-inspired street tree crowns and lantern flower baskets.
// Static geometry, three material batches, no textures/lights or animation.
// All solid ground footprints are exported; hanging greenery begins above
// avatar head height and remains separated from shopfronts.
import {createCourtCanopyKit} from '../park-landscape/court-trees.js?v=phase2a';
export const streetTrees=Object.freeze([-1,1].flatMap(side=>[5,-7,-38].map(z=>Object.freeze({x:side*10.1,z,r:.26}))));
const TAU=Math.PI*2;
function random(i,s){const n=Math.sin((i+1)*177.43+s*23.785)*43758.5453;return n-Math.floor(n);}
export function buildStreetGreenery(scene,root,lamps,compact=false,{detailedCrowns=false}={}){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,groups=new Map();
 const crownKit=detailedCrowns?createCourtCanopyKit(B,scene,root,{compact,lowMemory:compact}):null;
 const sphere=B.VertexData.CreateSphere({diameter:1,segments:compact?2:3}),petal=B.VertexData.CreateSphere({diameter:1,segments:1}),box=B.VertexData.CreateBox({size:1}),trunk=B.VertexData.CreateCylinder({height:1,diameterBottom:1,diameterTop:.72,tessellation:8});
 // Small leaf/petal diamonds interrupt the rounded clump silhouette without
 // high-poly individual leaves. Two-sided indices work from any approach.
 const leafCard={positions:[0,.5,0,.5,0,0,0,-.5,.016,-.5,0,0],normals:[0,0,1,0,0,1,0,0,1,0,0,1],uvs:[.5,1,1,.5,.5,0,0,.5],indices:[0,1,2,0,2,3,2,1,0,3,2,0]};
 const colorCache=new Map();
 function hue(hex){if(!colorCache.has(hex))colorCache.set(hex,B.Color3.FromHexString(hex));return colorCache.get(hex);}
 function append(k,source,x,y,z,sx,sy,sz,c,rotation=Q.Identity()){
  if(!groups.has(k))groups.set(k,{positions:[],normals:[],colors:[],indices:[],uvs:[]});
  const g=groups.get(k),idx=g.positions.length/3,col=hue(c),m=B.Matrix.FromQuaternionToRef(rotation,new B.Matrix()),v=new V(),n=new V(),out=new V();
  for(let j=0;j<source.positions.length;j+=3){
   v.set(source.positions[j]*sx,source.positions[j+1]*sy,source.positions[j+2]*sz);V.TransformCoordinatesToRef(v,m,out);g.positions.push(x+out.x,y+out.y,z+out.z);
   n.set(source.normals[j]/sx,source.normals[j+1]/sy,source.normals[j+2]/sz);V.TransformNormalToRef(n,m,out);out.normalize();g.normals.push(out.x,out.y,out.z);
   const shade=k==='foliage'?(.88+.12*(source.positions[j+1]+.5)):1;g.colors.push(col.r*shade,col.g*shade,col.b*shade,1);g.uvs.push(source.uvs[j/3*2]||0,source.uvs[j/3*2+1]||0);
  }
  for(const q of source.indices)g.indices.push(idx+q);
 }
 function rod(k,a,b,r,col){
  const A=V.FromArray(a),D=V.FromArray(b).subtract(A),length=D.length(),mid=A.add(D.scale(.5)),q=Q.FromUnitVectorsToRef(V.Up(),D.normalize(),new Q());
  append(k,trunk,mid.x,mid.y,mid.z,r*2,length,r*2,col,q);
 }
 function oval(k,x,y,z,rx,ry,rz,col){append(k,Math.max(rx,ry,rz)<.16?petal:sphere,x,y,z,rx*2,ry*2,rz*2,col);}
 function cub(k,x,y,z,w,h,d,col){append(k,box,x,y,z,w,h,d,col);}
 const greens=['#396b37','#4f8244','#62974a','#8ca85b','#285d37','#48763c','#719748'],browns=['#695546','#786454','#51483c'];
 for(const [j,t] of streetTrees.entries()){
  const {x,z}=t,offset=j*.41;
  // Root flare, tapered trunk, and forked branches visible beneath the canopy.
  rod('wood',[x,.15,z],[x+.035,2.95,z+.025],.105,browns[j%3]);
  for(let i=0;i<5;i++){
   const a=i*TAU/5+offset;
   rod('wood',[x,.19,z],[x+.2*Math.cos(a),.18,z+.2*Math.sin(a)],.053,'#655342');
   rod('wood',[x,2.20+i*.07,z],[x+.66*Math.cos(a),3.34+.2*Math.sin(a),z+.66*Math.sin(a)],.047,'#716052');
  }
  // Narrow ornamental tree grate is recessed/flush; trunk alone is solid.
  cub('ironwork',x,.138,z,.88,.018,.88,'#5b6453');
  for(let i=-5;i<=5;i++){
    cub('ironwork',x+i*.074,.150,z,.028,.005,.82,'#283f38');
    cub('ironwork',x,.150,z+i*.074,.82,.005,.028,'#405349');
  }
  // Clustered leaves differ subtly by height and tilt. An irregular clipped
  // crown has real silhouette depth, not a billboard or one giant sphere.
  if(crownKit){
   // Original tree positions, trunk and grates remain unchanged. A set of
   // dense solid cores with individually textured, tilted leaf silhouettes
   // replaces the very visible near-player stack of polygonal green balls.
   const count=compact?9:13,base=hue('#61954c');
   crownKit.lobe('street-trees',x,3.40,z,.81,.72,.82,[base.r,base.g,base.b],offset);
   for(let i=0;i<count;i++){
    const a=i*2.399+offset,u=(i+.5)/count,v=u*2-1,rad=Math.sqrt(1-v*v),r=.54+random(i,j)*.29;
    const c=hue(greens[(i+j*2)%greens.length]),rr=.43+random(i,j+49)*.18;
    crownKit.lobe('street-trees',x+rad*r*Math.cos(a),3.49+v*.64,z+rad*r*Math.sin(a),rr,rr*(.82+random(i,j+89)*.33),rr*(.92+random(i,j+93)*.18),[c.r,c.g,c.b],a);
   }
   continue;
  }
  oval('foliage',x,3.40,z,.80,.72,.82,greens[j%greens.length]);
  const count=compact?18:27;
  for(let i=0;i<count;i++){
   const a=i*2.399+offset,u=(i+.5)/count,dy=(u*2-1),rad=Math.sqrt(1-dy*dy),r=.78+random(i,j)*.23;
   const cx=x+rad*r*Math.cos(a),cz=z+rad*r*Math.sin(a),cy=3.48+dy*.75;
   const rr=.29+random(i,j+49)*.20;
   oval('foliage',cx,cy,cz,rr,rr*(.78+random(i,j+89)*.38),rr*(.9+random(i,j+93)*.25),greens[(i+j*2)%greens.length]);
   for(let q=0;q<3;q++){
    const aa=a+(q-1)*.72,leafY=cy+(random(i*3+q,j+103)-.5)*rr*1.05;
    const px=cx+Math.cos(aa)*rr*.87,pz=cz+Math.sin(aa)*rr*.87;
    append('foliage',leafCard,px,leafY,pz,.12+random(i*3+q,j)*.07,.17,1,greens[(i+q+j+1)%greens.length],Q.RotationYawPitchRoll(Math.PI/2-aa,-.15+.6*random(i,q),aa*.18));
   }

  }
 }
 // Victorian lamps in the actual Paris park support suspended magenta
 // petunia baskets. Each basket is attached to the existing lamp at head-
 // clear height, so it doesn't create a new walking obstruction.
 const flowers=['#ed3b87','#f592c7','#d92c7a','#fbe2ad','#b12470','#f4dce8'];
 for(const [j,l] of lamps.entries())for(const d of [-1,1]){
  const x=l.x,z=l.z+d*.47,basketY=2.99;
  rod('ironwork',[l.x,2.72,l.z],[x,3.12,z],.027,'#2c554a');
  rod('ironwork',[x,3.12,z],[x,3.24,z],.022,'#2a5045');
  // Woven bowl and foliage spilling over its rim.
  oval('wood',x,basketY,z,.29,.19,.29,'#8a6241');
  for(let i=0;i<8;i++){
   const a=i*TAU/8;rod('ironwork',[x+.27*Math.cos(a),basketY+.055,z+.27*Math.sin(a)],[x+.17*Math.cos(a),basketY-.145,z+.17*Math.sin(a)],.012,'#594632');
  }
  oval('foliage',x,basketY+.14,z,.32,.21,.32,'#416b46');
  const count=compact?11:17;
  for(let i=0;i<count;i++){
   const a=i*2.399+j*.42+d,u=random(i,j+77),rr=.13+.20*u,cy=basketY+.18+.13*(1-u)-random(i,j+92)*.07;
   const px=x+rr*Math.cos(a),pz=z+rr*Math.sin(a);
   oval('foliage',px,cy-.045,pz,.084,.07,.084,greens[(i+j)%greens.length]);
   oval('foliage',px,cy,pz,.078,.048,.078,flowers[(i+j)%flowers.length]);
  }
  for(let i=0;i<6;i++){const a=i*TAU/6;oval('foliage',x+.29*Math.cos(a),basketY-.025,z+.29*Math.sin(a),.085,.13,.082,greens[(i+j)%greens.length]);}
  // A belt of facing blossoms spills over the lip; guests approaching from
  // either direction see the characteristic pink flowers, not only leaves.
  for(let i=0;i<(compact?10:16);i++){
   const a=i*TAU/(compact?10:16)+j*.28,px=x+.305*Math.cos(a),pz=z+.305*Math.sin(a);
   append('foliage',leafCard,px,basketY+.17+.07*Math.sin(i*2.4),pz,.105,.112,1,flowers[(i+j+1)%flowers.length],Q.RotationYawPitchRoll(Math.PI/2-a,-.24,a*.16));
  }

 }
 let vertices=0,triangles=0;
 for(const [kind,g] of groups){
  const mat=new B.StandardMaterial('ms-street-'+kind+'-material',scene);mat.diffuseColor.set(1,1,1);mat.specularColor.set(.03,.04,.03);
  const vd=new B.VertexData();Object.assign(vd,g);const mesh=new B.Mesh('ms-street-'+kind+'-batch',scene);vd.applyToMesh(mesh);mesh.parent=root;mesh.material=mat;mesh.useVertexColors=true;mesh.isPickable=false;mesh.receiveShadows=true;mesh.freezeWorldMatrix();vertices+=mesh.getTotalVertices();triangles+=mesh.getTotalIndices()/3;
 }
 const crowns=crownKit?.finishSegment('street-trees');
 if(crowns){vertices+=crowns.vertices;triangles+=crowns.triangles;}
 return {trees:streetTrees.length,baskets:lamps.length*2,batches:groups.size+(crowns?.batches??0),vertices,triangles,...(crownKit?{authoredCrowns:crownKit.metadata}:{})};
}
