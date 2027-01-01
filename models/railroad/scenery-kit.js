// Original low-cost railway geometry and atlases. All assets are created
// synchronously in the caller-owned scene and disposed with its zone/ride.
export const railwayTones=Object.freeze({
 cream:'#efdbb4',ivory:'#fff0d2',sand:'#c6aa83',stone:'#9e9b91',mortar:'#b5ab98',brick:'#97563e',red:'#903b3e',ruby:'#662b36',
 dark:'#332f2d',wood:'#996640',woodDark:'#684631',roof:'#345647',iron:'#284b45',black:'#222b2d',rail:'#a2aaa6',brass:'#c9a65c',gold:'#e3c57c',
 glass:'#416d75',lamp:'#ffdfa0',gravel:'#8d8375',earth:'#92714d',grass:'#77875b',hedge:'#38593c',leaf:'#648249',leafLight:'#87a45f',pine:'#385846',pineLight:'#547552',
 rose:'#d27793',flower:'#f4dce5',lavender:'#a88ac4',water:'#5b8f91',rock:'#777f74',rockShade:'#555f5a',tunnel:'#50483c',tunnelDark:'#312a25',smoke:'#d4d9d6'
});
const TAU=Math.PI*2;
export function seededRailway(seed=420){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}
export function railwayKit(scene,root,{compact=false,prefix='railroad',textures=true,materialPool=null,lowMemory=false,farGeometry=false}={}){
 const B=BABYLON,M=B.MeshBuilder,Q=B.Quaternion,V=B.Vector3,mats=materialPool||new Map(),dynamicTextures=[],batches=new Map();
 function material(key){
  if(mats.has(key))return mats.get(key);
  const color=railwayTones[key]||key,m=new B.StandardMaterial(prefix+'-'+key,scene);m.diffuseColor=B.Color3.FromHexString(color);
  m.specularColor.set(.085,.085,.075);m.specularPower=28;
  if(['rail','brass','gold','iron'].includes(key)){m.specularColor.set(.28,.26,.21);m.specularPower=62;}
  if(key==='lamp'){m.emissiveColor.set(.52,.34,.10);m.disableLighting=true;}
  if(key==='glass'){m.specularColor.set(.22,.26,.28);}
  if(key==='smoke'){m.alpha=.19;m.diffuseColor.set(.7,.73,.73);m.emissiveColor.set(.15,.16,.16);}
  if(key==='water'){m.specularColor.set(.30,.37,.36);m.specularPower=57;m.emissiveColor.set(.025,.045,.045);}
  if(textures&&['wood','woodDark','brick','roof','gravel','grass','stone','tunnel'].includes(key)){
   const size=lowMemory?64:compact?128:256,t=new B.DynamicTexture(prefix+'-atlas-'+key,{width:size,height:size},scene,true),c=t.getContext(),r=seededRailway(175+key.length),S=size;dynamicTextures.push(t);
   c.fillStyle=color;c.fillRect(0,0,S,S);
   if(key==='brick'||key==='stone'||key==='tunnel'){
    const cols=4,rows=8,W=S/cols,H=S/rows;
    c.fillStyle=key==='brick'?'#c39f87':'#777368';c.fillRect(0,0,S,S);
    for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){const x=i*W+(j%2?W/2:0),y=j*H;c.fillStyle=color;c.fillRect(x+1.2,y+1.2,W-2.4,H-2.4);c.fillStyle=r()>.45?'#ffffff0e':'#00000016';c.fillRect(x+2,y+2,W-4,H-4);c.fillStyle='#ffffff16';c.fillRect(x+2,y+2,W-4,1);}
   }else if(key==='roof'){
    for(let j=0;j<10;j++)for(let i=-1;i<9;i++){const x=i*S/8+(j%2?S/16:0),y=j*S/10;c.strokeStyle='#112c2640';c.beginPath();c.moveTo(x,y);c.lineTo(x,y+S/10*.57);c.quadraticCurveTo(x+S/16,y+S/10*1.05,x+S/8,y+S/10*.57);c.lineTo(x+S/8,y);c.stroke();c.fillStyle=r()>.6?'#ffffff18':'#00000010';c.fillRect(x+2,y+2,S/8-4,S/10*.56);}
   }else if(key==='wood'||key==='woodDark'){
    for(let i=0;i<85;i++){const y=r()*S;c.strokeStyle=r()>.53?'#f2d2ad18':'#38261729';c.lineWidth=.4+r()*1.2;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(S*.28,y+7*(r()-.5),S*.75,y+10*(r()-.5),S,y);c.stroke();}
    for(let i=0;i<6;i++){const y=i*S/6;c.fillStyle='#37291d44';c.fillRect(0,y,S,1.1);c.fillStyle='#ffe2bb18';c.fillRect(0,y+1,S,.65);}
   }else for(let i=0;i<(key==='grass'?900:560);i++){const x=r()*S,y=r()*S,w=.7+r()*3;c.fillStyle=r()>.55?'#fff9df15':'#29312618';c.fillRect(x,y,w,w*.72);}
   t.update();t.anisotropicFilteringLevel=compact?1:4;m.diffuseTexture=t;m.diffuseColor.set(.95,.93,.90);
  }
  mats.set(key,m);return m;
 }
 function node(name,parent=root,x=0,y=0,z=0){const o=new B.TransformNode(prefix+'-'+name,scene);o.parent=parent;o.position.set(x,y,z);return o;}
 function add(mesh,key,x=0,y=0,z=0,parent=root,batch=true){mesh.name=prefix+'-'+mesh.name;mesh.parent=parent;mesh.position.set(x,y,z);mesh.material=typeof key==='string'?material(key):key;mesh.isPickable=false;mesh.receiveShadows=false;if(batch){if(!batches.has(parent))batches.set(parent,new Map());const m=batches.get(parent);if(!m.has(mesh.material))m.set(mesh.material,[]);m.get(mesh.material).push(mesh);}return mesh;}
 function box(key,x,y,z,w,h,d,parent=root,batch=true){return add(M.CreateBox('box',{width:w,height:h,depth:d},scene),key,x,y,z,parent,batch);}
 function cyl(key,x,y,z,r,h,axis='y',top=1,n=12,parent=root,batch=true){const o=add(M.CreateCylinder('cyl',{diameterBottom:r*2,diameterTop:r*2*top,height:h,tessellation:farGeometry?Math.min(n,8):lowMemory?Math.min(n,16):n},scene),key,x,y,z,parent,batch);if(axis==='x')o.rotation.z=Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;return o;}
 function ball(key,x,y,z,rx,ry,rz,n=6,parent=root,batch=true){const o=add(M.CreateSphere('ball',{diameter:1,segments:farGeometry?Math.min(n,3):lowMemory?Math.min(n,5):n},scene),key,x,y,z,parent,batch);o.scaling.set(rx*2,ry*2,rz*2);return o;}
 function rod(key,a,b,r=.035,n=6,parent=root,batch=true){
 const p=V.FromArray(a),q=V.FromArray(b),diff=q.subtract(p),mid=p.add(diff.scale(.5));let o;
 if(lowMemory){
  // Caps on joined tiny ironwork are hidden in adjoining geometry.
  // A reusable open prism has only 2(n+1) vertices, not cylinder caps.
  n=Math.max(4,Math.min(n,farGeometry?4:6));const P=[],N=[],U=[],I=[];
  for(let j=0;j<=n;j++){const c=Math.cos(j/n*TAU),s=Math.sin(j/n*TAU);for(const y of [-.5,.5]){P.push(c*.5,y,s*.5);N.push(c,0,s);U.push(j/n,y+.5);}if(j){const k=j*2;I.push(k-2,k,k-1,k,k+1,k-1);}}
  const data=new B.VertexData();data.positions=P;data.normals=N;data.uvs=U;data.indices=I;o=add(new B.Mesh('open-rod',scene),key,mid.x,mid.y,mid.z,parent,batch);data.applyToMesh(o);o.scaling.set(r*2,diff.length(),r*2);
 }else o=cyl(key,mid.x,mid.y,mid.z,r,diff.length(),'y',1,n,parent,batch);
 o.rotationQuaternion=Q.FromUnitVectorsToRef(V.Up(),diff.normalize(),new Q());return o;
}
 function poly(key,p,ix,parent=root,batch=true){const n=[];B.VertexData.ComputeNormals(p,ix,n);const uv=[];for(let i=0;i<p.length;i+=3)uv.push((p[i]+p[i+2])*.25,p[i+1]*.25);const data=new B.VertexData();data.positions=p;data.indices=ix;data.normals=n;data.uvs=uv;const o=new B.Mesh('poly',scene);data.applyToMesh(o);return add(o,key,0,0,0,parent,batch);}
 function arch(key,x,y,z,r,thick=.18,depth=.24,sections=15,parent=root){
  // True masonry wedge segments across semicircular spring line.
  for(let j=0;j<sections;j++){const a=Math.PI*j/sections+.006,b=Math.PI*(j+1)/sections-.006,p=[];for(const zz of [-depth/2,depth/2])for(const [rr,t] of [[r,a],[r+thick,a],[r+thick,b],[r,b]])p.push(x+rr*Math.cos(t),y+rr*Math.sin(t),z+zz);poly(key,p,[0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7],parent);}
 }
 function gableRoof(x,y,z,w,d,rise,parent=root){
  const run=w/2,angle=Math.atan2(rise,run),len=Math.hypot(run,rise);
  for(const side of [-1,1]){const b=box('roof',x+side*run/2,y+rise/2,z,len+.14,.17,d+.22,parent);b.rotation.z=-side*angle;}rod('dark',[x,y+rise,z-d*.5],[x,y+rise,z+d*.5],.079,8,parent);
  for(const sign of [-1,1])poly('cream',[x-w/2,y,z+sign*d/2,x+w/2,y,z+sign*d/2,x,y+rise,z+sign*d/2],sign>0?[0,1,2]:[0,2,1],parent);
  for(const sign of [-1,1]){rod('woodDark',[x-w/2,y,z+sign*(d*.5+.045)],[x,y+rise,z+sign*(d*.5+.045)],.08,7,parent);rod('woodDark',[x,y+rise,z+sign*(d*.5+.045)],[x+w/2,y,z+sign*(d*.5+.045)],.08,7,parent);}
 }
 function sign(text,sub,x,y,z,w,h,parent=root,back=false){
  // Reuse the same small, crisp coach lettering at both ends of the
  // parked train. Actual station signs remain type-only authored artwork.
  const cacheKey='sign-text:'+text+'|'+sub,prior=lowMemory?mats.get(cacheKey):null;let m=prior;
  if(!m){
   const t=new B.DynamicTexture(prefix+'-sign-'+String(text).replace(/\W/g,'-'),{width:lowMemory?(w>2?256:128):compact?384:512,height:lowMemory?64:compact?144:192},scene,!lowMemory),c=t.getContext(),S=t.getSize();dynamicTextures.push(t);
   const W=S.width,H=S.height,margin=lowMemory?3:5;c.fillStyle='#244940';c.fillRect(0,0,W,H);c.strokeStyle='#e5c17e';c.lineWidth=Math.max(1.5,W/90);c.strokeRect(margin,margin,W-2*margin,H-2*margin);c.lineWidth=lowMemory?1:1.5;c.strokeRect(margin*2,margin*2,W-4*margin,H-4*margin);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f6e8c7';c.font='bold '+Math.round(H*(sub?.29:.35))+'px Georgia';c.fillText(text,W/2,H*(sub?.40:.50),W-margin*5);if(sub){c.font='bold '+Math.round(H*.17)+'px Georgia';c.fillStyle='#dabd81';c.fillText(sub,W/2,H*.72,W-margin*5);}t.update();
   m=new B.StandardMaterial(prefix+'-sign-material-'+mats.size,scene);m.disableLighting=true;m.emissiveTexture=t;m.backFaceCulling=false;mats.set(lowMemory?cacheKey:'sign-'+mats.size,m);
  }
  const panel=box('brass',x,y,z-w*.001,w+.08,h+.07,.06,parent);const q=add(M.CreatePlane('plaque',{width:w,height:h},scene),m,x,y,z+(back?-.04:.04),parent,false);q.rotation.y=back?0:Math.PI;return q;
 }
 function lamp(x,y,z,parent=root,scale=1){
  cyl('iron',x,y+scale*.78,z,.065*scale,1.56*scale,'y',1,10,parent);cyl('brass',x,y+scale*1.48,z,.13*scale,.10*scale,'y',1,10,parent);
  box('black',x,y+scale*1.58,z,.31*scale,.10*scale,.31*scale,parent);box('lamp',x,y+scale*1.77,z,.23*scale,.30*scale,.23*scale,parent);
  for(const dx of [-.10,.10])for(const dz of [-.10,.10])box('iron',x+scale*dx,y+scale*1.77,z+scale*dz,.025*scale,.36*scale,.025*scale,parent);
  cyl('black',x,y+scale*1.97,z,.22*scale,.16*scale,'y',.15,8,parent);ball('brass',x,y+scale*2.08,z,.08*scale,.08*scale,.08*scale,5,parent);
 }
 function batch(parent){
  const g=batches.get(parent);if(!g)return;for(const [m,list] of g){const live=list.filter(o=>!o.isDisposed());if(live.length<2)continue;for(const o of live)o.parent=null;const merged=B.Mesh.MergeMeshes(live,true,true);if(merged){merged.parent=parent;merged.material=m;merged.name=prefix+'-batch-'+m.name;merged.isPickable=false;}}batches.delete(parent);
 }
 function batchAll(){for(const parent of [...batches.keys()])batch(parent);}
 return {scene,root,compact,node,add,box,cyl,ball,rod,poly,arch,gableRoof,sign,lamp,batch,batchAll,material,materials:mats,dynamicTextures};
}
