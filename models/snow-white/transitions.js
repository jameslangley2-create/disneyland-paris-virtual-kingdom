// Three original folded-route scenic transitions conceal backstage voids
// between the show rooms. Swept geometry follows the unchanged rail exactly,
// and every decorative element lies outside the existing car clearance.
import {railSamples} from "./layout.js";
const profiles=[
 {id:"mine-approach",sign:1,minX:-1,maxX:14,threshold:25.1,colour:"#47526c",light:"#a0b4ed",floor:"#34323c"},
 {id:"underground-passage",sign:-1,minX:12,maxX:27,threshold:25.1,colour:"#394858",light:"#85c9bc",floor:"#343c42"},
 {id:"enchanted-grove",sign:1,minX:25,maxX:40,threshold:25.1,colour:"#263d45",light:"#9aa6e2",floor:"#293a37"}
];
export function snowTransitionSamples(){
 const samples=railSamples(.45);
 return profiles.map(p=>({...p,samples:samples.filter(q=>q.x>p.minX&&q.x<p.maxX&&q.z*p.sign>p.threshold)}));
}
export function buildSnowTransitions(scene,shell,S){
 const B=BABYLON,V=B.Vector3,turns=[];
 // Small tileable, authored stone blocks with varied pigment, carved mortar
 // and directional relief; avoids adding expensive normal maps to the ride.
 const size=128,data=new Uint8Array(size*size*4),rand=(a,b)=>{const n=Math.sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n);};
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const row=Math.floor(y/16),u=(x+(row%2)*16)%32,v=y%16,edge=Math.min(u,31-u,v,15-v);
  const tile=rand(Math.floor((x+(row%2)*16)/32)%4,row),noise=rand(x,y),base=151+tile*64+(noise-.5)*23;
  const value=Math.max(0,Math.min(255,edge<1?base*.34:edge<2?base*.62:v===2?base*1.16:base));
  data.set([value,value,value,255],(y*size+x)*4);
 }
 const masonry=B.RawTexture.CreateRGBATexture(data,size,size,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
 masonry.name="snow-transition-carved-stone";masonry.wrapU=masonry.wrapV=B.Texture.WRAP_ADDRESSMODE;S.textures.push(masonry);
 for(const p of snowTransitionSamples()){
  const pts=p.samples;if(pts.length<3)continue;
  const root=S.node("snow-transition-"+p.id,shell),wall=S.mat("transition-"+p.id,p.colour,.34,.025),floor=S.mat("transition-floor-"+p.id,p.floor,.22,.025);
  wall.diffuseTexture=masonry;wall.backFaceCulling=false;wall.twoSidedLighting=true;
  floor.diffuseTexture=masonry;floor.backFaceCulling=false;floor.twoSidedLighting=true;
  const arch=[[-2.58,-.06],[-2.58,2.76],[-2.28,3.57],[-1.52,4.16],[0,4.51],[1.52,4.16],[2.28,3.57],[2.58,2.76],[2.58,-.06]];
  function sweep(name,section,mat){
   const positions=[],normals=[],uvs=[],indices=[],len=section.length;
   for(let k=0;k<pts.length;k++){const q=pts[k],nx=Math.cos(q.yaw),nz=-Math.sin(q.yaw);for(let j=0;j<len;j++){const [offset,y]=section[j],isWall=len>2,rock=isWall?.11*Math.sin(k*.99+j*2.1)+.065*Math.cos(k*.43-j*1.7):0;
      const off=offset+Math.sign(offset)*Math.abs(rock);positions.push(q.x+nx*off,y+(isWall&&y>3.0?rock:0),q.z+nz*off);
      const a=section[Math.max(0,j-1)],b=section[Math.min(len-1,j+1)],dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1;
      normals.push(isWall?nx*dy/m:0,isWall?-dx/m:1,isWall?nz*dy/m:0);uvs.push(k*.17,isWall?y*.45+offset*.025:offset*.28);}
    if(k)for(let j=0;j<len-1;j++){const a=(k-1)*len+j,b=a+1,c=k*len+j,d=c+1;indices.push(a,b,c,b,d,c);}}
   const vd=new B.VertexData();Object.assign(vd,{positions,normals,uvs,indices});const mesh=new B.Mesh("snow-transition-"+p.id+"-"+name,scene);vd.applyToMesh(mesh);mesh.parent=root;mesh.material=mat;mesh.isPickable=false;return mesh;
  }
  sweep("arch",arch,wall);sweep("floor",[[-2.58,-.045],[2.58,-.045]],floor);
  const theme=p.id==="enchanted-grove"?S.M.darkWood:p.id==="mine-approach"?S.M.darkWood:S.M.stone2;
  // The arches are placed as a succession of shallow supported ribs, not
  // a second full-size set. The narrowest side remains at 2.30m off centre.
  const details=[];
  const trackPoint=(q,x,y)=>new V(q.x+Math.cos(q.yaw)*x,y,q.z-Math.sin(q.yaw)*x);
  for(let k=2;k<pts.length-2;k+=7){
   const q=pts[k],at=(x,y,z=0)=>{const a=trackPoint(q,x,y);return [a.x+Math.sin(q.yaw)*z,a.y,a.z+Math.cos(q.yaw)*z];};
   for(let i=0;i<arch.length-1;i++){const [x,y]=arch[i],[X,Y]=arch[i+1];const a=at(x*.96,Math.max(.15,y-.10)),b=at(X*.96,Math.max(.15,Y-.10));details.push(S.beam(root,theme,a,b,.18,.24));}
   for(const side of [-1,1]){
    const [x,y,z]=at(side*2.29,2.25);
    const s=S.box(root,S.M.iron,x,y,z,.19,.50,.19,q.yaw);details.push(s);
    const l=at(side*2.19,2.25);details.push(S.box(root,p.id==="underground-passage"?S.M.blueGlow:S.M.warm,...l,.11,.33,.15,q.yaw));
    // Thickened stone footing embedded in the actual tunnel wall. Small
    // angular boss stones join the ribs rather than floating off them.
    const foot=at(side*2.46,.23,0);
    details.push(S.box(root,p.id==="enchanted-grove"?S.M.darkGreen:S.M.stone2,...foot,.23,.45,1.41,q.yaw));
    if(p.id==="mine-approach"&&k%14===2){
     const ore=at(side*2.51,1.26,.38);details.push(S.box(root,S.M.blueGlow,...ore,.13,.20,.16,q.yaw,.18*side));
    }
    if(p.id==="enchanted-grove"){
     // Roots climb the outer face and break the broad flat silhouette.
     details.push(S.beam(root,S.M.wood,at(side*2.46,.15,-.72),at(side*2.44,2.85,.13),.22,.31));
     details.push(S.beam(root,S.M.darkGreen,at(side*2.45,2.66,.12),at(side*1.76,4.01,.7),.15,.19));
    }
   }
  }
  // Batch scenic ribs and sconces by material, keeping the whole passage
  // lightweight on mobile. Root is at identity in the local ride shell.
  const groups=new Map();for(const mesh of details){if(!groups.has(mesh.material))groups.set(mesh.material,[]);groups.get(mesh.material).push(mesh);}
  for(const [material,meshes] of groups){if(meshes.length<2)continue;for(const m of meshes)m.computeWorldMatrix(true);const batch=B.Mesh.MergeMeshes(meshes,true,true);if(batch){batch.parent=root;batch.material=material;batch.isPickable=false;}}
  const middle=pts[Math.floor(pts.length/2)],light=new B.PointLight("snow-transition-fill-"+p.id,new V(middle.x,3.8,middle.z),scene);
  light.diffuse=B.Color3.FromHexString(p.light);light.intensity=1.85;light.range=20;
  light.includedOnlyMeshes=root.getChildMeshes();light.setEnabled(false);S.lights.push(light);
  turns.push({light,sign:p.sign,minX:p.minX,maxX:p.maxX});
  root.metadata={transition:p.id,points:pts.length,clearWidth:4.9,visualOnly:true};
 }
 return turns;
}
