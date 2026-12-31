// Paris-inspired Victorian street dressing. Original geometry; no external
// assets or per-lantern point lights. All ground obstructions share collision
// coordinates with street-ground.js. Animation is cosmetic and reduced-motion aware.
export const streetUrns=Object.freeze([-1,1].flatMap(side=>[.6,-10.2,-29.3,-47.3].map(z=>Object.freeze({x:side*9.72,z,r:.53}))));
const TAU=Math.PI*2;
const rnd=(i,s)=>{const n=Math.sin(i*192.738+s*91.73)*43758.5453;return n-Math.floor(n);};
export function buildStreetAtmosphere(scene,root,lamps,compact=false,reducedMotion=()=>false){
 const B=BABYLON,V=B.Vector3,M=B.MeshBuilder,Q=B.Quaternion;
 const batches=new Map(),cache=new Map();
 const sphere=B.VertexData.CreateSphere({diameter:1,segments:2}),bud=B.VertexData.CreatePolyhedron({type:1,size:.5}),pot=B.VertexData.CreateCylinder({height:1,diameter:1,tessellation:12});
 const tapered=B.VertexData.CreateCylinder({height:1,diameterTop:1,diameterBottom:.55,tessellation:12});
 const box=B.VertexData.CreateBox({size:1}),leaf={positions:[0,0,0,-.5,.45,0,0,1,.08,.5,.45,0],indices:[0,1,2,0,2,3,2,1,0,3,2,0],normals:[0,0,-1,0,0,-1,0,0,-1,0,0,-1],uvs:[.5,0,0,.5,.5,1,1,.5]};
 const petal={positions:[0,0,0,-.43,.15,.08,-.43,.76,.08,0,1,0,.43,.76,.08,.43,.15,.08],indices:[0,1,2,0,2,3,0,3,4,0,4,5,2,1,0,3,2,0,4,3,0,5,4,0],normals:Array(6).fill([0,0,1]).flat(),uvs:[.5,0,0,.15,0,.76,.5,1,1,.76,1,.15]};
 function append(key,vd,x,y,z,sx,sy,sz,hex,q=Q.Identity()){
  let g=batches.get(key);if(!g)batches.set(key,g={positions:[],normals:[],colors:[],indices:[]});
  let c=cache.get(hex);if(!c)cache.set(hex,c=B.Color3.FromHexString(hex));
  const m=B.Matrix.FromQuaternionToRef(q,new B.Matrix()),p=new V(),out=new V(),n=new V(),base=g.positions.length/3;
  for(let i=0;i<vd.positions.length;i+=3){
   p.set(vd.positions[i]*sx,vd.positions[i+1]*sy,vd.positions[i+2]*sz);V.TransformCoordinatesToRef(p,m,out);g.positions.push(x+out.x,y+out.y,z+out.z);
   n.set(vd.normals[i]/sx,vd.normals[i+1]/sy,vd.normals[i+2]/sz);V.TransformNormalToRef(n,m,out);out.normalize();g.normals.push(out.x,out.y,out.z);
   const shade=key==='plants'?.86+.14*Math.max(0,Math.min(1,vd.positions[i+1]+.5)):1;
   g.colors.push(c.r*shade,c.g*shade,c.b*shade,1);
  }for(const i of vd.indices)g.indices.push(i+base);
 }
 const foliage=['#355d31','#4c7739','#648b42','#7fa34d','#265a3a'],palette=['#e73c73','#ac2866','#fa7da5','#f9dd9c','#f6e9dc','#9b54c2'];
 let flowers=0;
 function bloom(x,y,z,size,idx){
  // Five shaped petals, contrasting golden throat and a ring of distinct
  // leaves. At guest eye level the flowers read as flowers, not beads.
  const col=palette[idx%palette.length],tilt=Q.RotationYawPitchRoll(idx*2.399,-Math.PI/2+.24*Math.sin(idx),.30*Math.cos(idx));
  for(let k=0;k<5;k++){const a=k*TAU/5,q=tilt.multiply(Q.RotationAxis(B.Axis.Z,a));append('plants',petal,x,y,z,size,size,.085,col,q);}
  append('plants',bud,x,y+.012,z,.075,.045,.075,'#dca42a');flowers++;
 }
 function plant(x,y,z,i,density=1){
  const h=.14+rnd(i,27)*.17,a=rnd(i,92)*TAU;
  for(let k=0;k<(compact?2:3);k++){
   append('plants',leaf,x,y,z,.12* density,.23*density,1,foliage[(i+k)%foliage.length],Q.RotationYawPitchRoll(a+k*2.09,-.70,.18));
  }
  append('plants',bud,x,y+h*.65,z,.105,.15,.105,foliage[i%foliage.length]);
  bloom(x,y+h,z,.101+rnd(i,8)*.035,i);
 }
 // Fluted cast-iron urns with bronze lips and moulded stone bases.
 for(const [j,b] of streetUrns.entries()){
  const {x,z}=b;
  for(const [y,w,h,col] of [[.16,.70,.10,'#a69b83'],[.23,.58,.10,'#cfbf9f'],[.32,.37,.17,'#284f45'],[.40,.53,.08,'#427263']])append('fittings',pot,x,y,z,w,h,w,col);
  append('fittings',tapered,x,.58,z,.89,.35,.89,'#37675a');
  append('fittings',pot,x,.755,z,1.02,.085,1.02,'#ac935b');
  append('fittings',pot,x,.791,z,.88,.035,.88,'#493c2b');
  for(let k=0;k<12;k++){
   const a=k*TAU/12;append('fittings',sphere,x+.36*Math.cos(a),.60,z+.36*Math.sin(a),.07,.25,.07,'#214c40');
  }
  const n=compact?22:34;
  for(let i=0;i<n;i++){const a=i*2.399+j*1.3,r=.40*Math.sqrt((i+.5)/n);plant(x+r*Math.cos(a),.795,z+r*Math.sin(a),i+j*41);}
 }
 // Rich planting in the existing two Town Square entrance planters. Their
 // original 3.5 x 2.5 collision footprints remain unchanged.
 for(const side of [-1,1]){
  const x=side*10,z=12;
  append('fittings',box,x,.23,z,3.5,.24,2.5,'#a99a82');
  append('fittings',box,x,.39,z,3.48,.10,2.48,'#e1ccab');
  append('fittings',box,x,.445,z,3.25,.08,2.23,'#564831');
  for(let i=0;i<(compact?45:70);i++){
   const cols=compact?9:10,row=Math.floor(i/cols),a=(i%cols+.5)/cols,b=(row+.5)/(compact?5:7);
   plant(x+(a-.5)*2.95,.48,z+(b-.5)*1.92,i+(side+1)*77);
  }
  for(let i=0;i<9;i++){const a=i*TAU/9;append('plants',sphere,x+.92*Math.cos(a),.63,z+.57*Math.sin(a),.51,.39,.50,foliage[i%foliage.length]);}
 }
 // Bright period glass bulbs under little iron arms on the facade edge.
 // These decorative lamps glow in daylight without adding expensive lights.
 for(const side of [-1,1])for(const z of [8.5,-3,-10.7,-23.1,-32.3,-40.3]){
  const x=side*12.98;
  append('fittings',box,x,3.10,z,.14,.26,.20,'#2b5249');
  append('fittings',box,x-side*.25,3.17,z,.51,.065,.065,'#2b5249');
  append('fittings',pot,x-side*.46,3.10,z,.30,.08,.30,'#b39b60');
  append('glowing',sphere,x-side*.46,2.91,z,.23,.34,.23,'#ffe0a0');
  append('fittings',pot,x-side*.46,2.71,z,.27,.075,.27,'#2b5249');
 }
 // Four narrow painted stone borders follow the sidewalks; flush and
 // non-pickable and deliberately below grates, kerbs and doorway thresholds.
 for(const side of [-1,1])for(let z=10;z>-48;z-=.65){
  append('paving',box,side*9.38,.145,z,.19,.008,.58,'#ad8871');
  append('paving',box,side*9.62,.145,z,.17,.008,.58,'#e2c8a3');
 }
 let triangles=0,vertices=0;
 for(const [key,g] of batches){
  const mat=new B.StandardMaterial('ms-atmosphere-'+key,scene);mat.diffuseColor.set(1,1,1);mat.specularColor.set(.035,.035,.035);
  if(key==='glowing'){mat.emissiveColor.set(.48,.34,.14);mat.specularColor.set(.12,.10,.06);}
  if(key==='plants'){mat.backFaceCulling=false;mat.emissiveColor.set(.09,.09,.075);}
  const vd=new B.VertexData();Object.assign(vd,g);const mesh=new B.Mesh('ms-atmosphere-'+key,scene);vd.applyToMesh(mesh);mesh.parent=root;mesh.material=mat;mesh.isPickable=false;mesh.receiveShadows=key!=='glowing';mesh.freezeWorldMatrix();triangles+=mesh.getTotalIndices()/3;vertices+=mesh.getTotalVertices();
 }
 // Warm radial ground reflections: one texture, one mesh, no extra lights.
 const n=32,pixels=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const r=Math.hypot((x+.5-n/2)/(n/2),(y+.5-n/2)/(n/2));pixels.set([255,200,118,Math.round(30*Math.max(0,1-r)**1.5)],(y*n+x)*4);}
 const tex=B.RawTexture.CreateRGBATexture(pixels,n,n,scene,false,false,B.Texture.BILINEAR_SAMPLINGMODE);tex.hasAlpha=true;tex.wrapU=tex.wrapV=B.Texture.CLAMP_ADDRESSMODE;
 const glow=new B.StandardMaterial('ms-atmosphere-warm-pools',scene);glow.diffuseTexture=tex;glow.emissiveTexture=tex;glow.useAlphaFromDiffuseTexture=true;glow.disableLighting=true;glow.transparencyMode=B.Material.MATERIAL_ALPHABLEND;glow.backFaceCulling=false;glow.specularColor.set(0,0,0);
 const pools=[];for(const l of lamps){const o=M.CreateGround('ms-light-pool',{width:2.1,height:2.5},scene);o.position.set(l.x,.150,l.z);o.material=glow;pools.push(o);}
 const pool=B.Mesh.MergeMeshes(pools,true,true);pool.name='ms-light-pools';pool.parent=root;pool.isPickable=false;pool.freezeWorldMatrix();
 // Fluttering swallowtail pennants. Hung well above the walking route.
 // Each has its own small mesh, original gold stripe & teal/crimson cloth.
 const bracketMat=new B.StandardMaterial('ms-pennant-brass',scene);bracketMat.diffuseColor=B.Color3.FromHexString('#aa8751');bracketMat.specularColor.set(.16,.13,.08);
 const flags=[],flagMat=new B.StandardMaterial('ms-victorian-pennants',scene);flagMat.diffuseColor.set(1,1,1);flagMat.backFaceCulling=false;flagMat.specularColor.set(.04,.04,.04);
 for(const side of [-1,1])for(const [j,originalZ] of [8.1,-5.6,-24.8,-36.9].entries()){
  // Shift only the teal Emporium flag and its bracket between the two
  // shop marquees. Other seven flags, flowers and street lamps stay put.
  const z=side===1&&j===0?4.12:originalZ;
  const x=side*12.92,top=4.83,L=1.1,w=.63;
  const arm=M.CreateCylinder('pennant-brass-bracket',{height:1.1,diameter:.045,tessellation:8},scene);arm.rotation.z=Math.PI/2;arm.position.set(x-side*.52,top+.04,z);arm.parent=root;arm.isPickable=false;arm.material=bracketMat;
  // 6 x 4 tessellation, central golden heraldic stripe, swallow-tail hem.
  const p=[],ix=[],colors=[],rows=4,cols=6;for(let v=0;v<=rows;v++)for(let u=0;u<=cols;u++){
   const fu=u/cols,fv=v/rows,notch=v===rows?.20*(1-Math.abs(fu-.5)*2):0;
   p.push(x-side*(.13+w*fu),top-L*fv+notch,z);const c=B.Color3.FromHexString(u===0||u===cols?'#d5b575':u===3?'#eec98a':j%2?'#963b47':'#2d6963');colors.push(c.r,c.g,c.b,1);
   if(v<rows&&u<cols){const i=v*(cols+1)+u;ix.push(i,i+1,i+cols+1,i+1,i+cols+2,i+cols+1);}
  }
  const vd=new B.VertexData();vd.positions=p;vd.indices=ix;vd.colors=colors;vd.normals=[];B.VertexData.ComputeNormals(p,ix,vd.normals);
  const f=new B.Mesh('ms-wind-pennant',scene);vd.applyToMesh(f,true);f.material=flagMat;f.parent=root;f.isPickable=false;flags.push({f,p,ix,phase:z*.3});
 }
 // Two VMK-inspired, tethered balloon bouquets: original park decorations.
 // Tethers end inside existing urns. Their motion uses the same budget and
 // reduced-motion switch as flags; there is no AI or new walking obstacle.
 const balloons=[],balloonMats=['#d43c51','#edbc48','#3285b8','#e96d9a','#4ca97d','#a77acc'].map((col,i)=>{const m=new B.StandardMaterial('ms-balloon-'+i,scene);m.diffuseColor=B.Color3.FromHexString(col);m.emissiveColor=m.diffuseColor.scale(.16);m.specularColor.set(.35,.35,.35);m.specularPower=42;return m;});
 const cordMat=new B.StandardMaterial('ms-balloon-cord',scene);cordMat.diffuseColor=B.Color3.FromHexString('#b3a081');cordMat.specularColor.set(0,0,0);
 for(const [j,u] of [streetUrns[0],streetUrns[6]].entries()){
  const bouquet=new B.TransformNode('ms-balloon-bouquet',scene);bouquet.parent=root;bouquet.position.set(u.x,.86,u.z);
  for(let i=0;i<(compact?6:8);i++){
   const a=i*2.399+j,rad=.39+(i%3)*.09,y=2.25+(i%4)*.24,x=rad*Math.cos(a),z=rad*Math.sin(a);
   const o=M.CreateSphere('ms-balloon',{diameter:1,segments:compact?5:8},scene);o.scaling.set(.47,.62,.46);o.position.set(x,y,z);o.material=balloonMats[(i+j*2)%balloonMats.length];o.parent=bouquet;o.isPickable=false;
   const end=new V(x,y-.34,z),len=end.length(),cord=M.CreateCylinder('ms-balloon-tether',{diameter:.012,height:len,tessellation:5},scene);cord.position.copyFrom(end.scale(.5));cord.rotationQuaternion=Q.FromUnitVectorsToRef(V.Up(),end.normalize(),new Q());cord.material=cordMat;cord.parent=bouquet;cord.isPickable=false;
  }
  balloons.push({bouquet,phase:j*2.9});
 }
 let last=0,active=false;
 const tick=()=>{const cam=scene.activeCamera?.position;if(!cam)return;
  const t=performance.now();const visible=Math.abs(cam.x)<38&&cam.z<32&&cam.z>-62&&Math.abs(cam.y)<30;
  const motion=visible&&!reducedMotion();
  if(!motion&&!active)return;
  if(t-last<85&&motion)return;last=t;active=motion;
  for(const {bouquet,phase} of balloons){bouquet.rotation.x=motion?.028*Math.sin(t*.0017+phase):0;bouquet.rotation.z=motion?.044*Math.cos(t*.0021+phase):0;}
  for(const {f,p,ix,phase} of flags){
   const pos=p.slice();for(let i=0;i<pos.length;i+=3){const row=Math.floor(i/3/7),col=(i/3)%7;pos[i+2]+=motion?.11*(row/4)*Math.sin(t*.0024+phase+col*.57+row*.43):0;}
   f.updateVerticesData(B.VertexBuffer.PositionKind,pos);const normals=[];B.VertexData.ComputeNormals(pos,ix,normals);f.updateVerticesData(B.VertexBuffer.NormalKind,normals);
  }
 };
 const observer=scene.onBeforeRenderObservable.add(tick);root.onDisposeObservable.add(()=>scene.onBeforeRenderObservable.remove(observer));
 return {urns:streetUrns.length,flowerBeds:2,flowers,wallLanterns:12,pennants:flags.length,balloonBouquets:balloons.length,triangles,vertices,extraLights:0};
}
