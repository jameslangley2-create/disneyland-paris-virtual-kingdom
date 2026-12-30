import {laneX,rowY} from "./rules.js?v=3";
// Real-time Babylon.js safari scene. All riverbanks, boat, wildlife and props are
// actual 3D meshes. The fixed diagonal orthographic camera preserves the
// original arcade game's readable aiming field without using background cards.
const W=720,H=760,TAU=Math.PI*2;
export const riverBend=y=>(y-380)*.29+Math.sin(y/118)*24;
const rand=(seed=7)=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
export function createSafariWorld(canvas,{onReady=()=>{},quality=1}={}){
 const B=globalThis.BABYLON;if(!B)throw Error('Safari requires Babylon.js');
 const engine=new B.Engine(canvas,true,{preserveDrawingBuffer:true,stencil:true,antialias:true,adaptToDeviceRatio:false});
 engine.setHardwareScalingLevel(Math.max(1,1/quality));
 const scene=new B.Scene(engine);scene.clearColor=new B.Color4(.10,.22,.17,1);scene.ambientColor=new B.Color3(.16,.19,.15);scene.imageProcessingConfiguration.toneMappingEnabled=true;scene.imageProcessingConfiguration.exposure=.98;scene.imageProcessingConfiguration.contrast=1.15;
 const camera=new B.FreeCamera('safari-isometric',new B.Vector3(19,22,-27),scene);camera.setTarget(B.Vector3.Zero());camera.mode=B.Camera.ORTHOGRAPHIC_CAMERA;camera.minZ=.1;camera.maxZ=200;
 const height=22.8,width=height*1.37;
 camera.orthoLeft=-width/2;camera.orthoRight=width/2;camera.orthoTop=height/2;camera.orthoBottom=-height/2;
 const sun=new B.DirectionalLight('warm-jungle-sun',new B.Vector3(-.5,-1,.35),scene);sun.position.set(15,30,-15);sun.intensity=.90;sun.diffuse=new B.Color3(1,.92,.76);
 const sky=new B.HemisphericLight('tropical-ambient',new B.Vector3(0,1,0),scene);sky.intensity=.71;sky.diffuse=new B.Color3(.79,.94,1);sky.groundColor=new B.Color3(.27,.37,.22);
 const m=(name,hex,spec=.025,em=0)=>{const o=new B.StandardMaterial(name,scene);o.diffuseColor=B.Color3.FromHexString(hex);o.specularColor=new B.Color3(spec,spec,spec);o.specularPower=32;o.emissiveColor=o.diffuseColor.scale(em);return o;};
 const mat={sand:m('ochre sand','#b8a06e'),cliff:m('weathered earth','#7b6845'),soil:m('forest-floor','#596745'),leaf:[m('fern deep','#24532b'),m('fern bright','#507c31'),m('fern jade','#326842'),m('fern lime','#789440')],bark:m('palm bark','#735c36'),wood:m('wood teak','#91542c'),dark:m('dark wood','#573721'),plank:m('deck plank','#c39857'),brass:m('polished brass','#d0a654',.62),red:m('canvas burgundy','#b64e37'),cream:m('canvas ivory','#ead7ab'),canopyGreen:m('safari launch canvas','#386c4f'),rock:[m('warm shale','#827f68'),m('moss stone','#687759'),m('sandstone','#aca489')],water:m('jade river','#238d84',.75,.09),foam:m('wake foam','#9adbc5',.15,.22),rope:m('hemp rope','#b99b5e'),eye:m('eye','#332a25',.42),ivory:m('ivory','#f2dfb4',.18),ruin:m('temple stone','#ad9562')};
 const tex=(file,scale=1)=>{const t=new B.Texture(new URL('./materials/'+file+'.webp',import.meta.url).href,scene);t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.uScale=t.vScale=scale;t.anisotropicFilteringLevel=4;return t;};
 const barkTex=tex('wood',2),leafTex=tex('leaf',1),stoneTex=tex('rock',1),soilTex=tex('soil',1);
 mat.wood.diffuseTexture=tex('wood');mat.wood.diffuseColor.set(.92,.85,.72);mat.dark.diffuseTexture=barkTex;mat.dark.diffuseColor.set(.55,.46,.34);mat.plank.diffuseTexture=tex('wood',2);mat.plank.diffuseColor.set(1.0,.94,.76);mat.bark.diffuseTexture=barkTex;mat.bark.diffuseColor.set(.75,.74,.54);
 for(let i=0;i<mat.leaf.length;i++){mat.leaf[i].diffuseTexture=leafTex;mat.leaf[i].diffuseColor.set(.74+i*.06,.83+i*.04,.65+i*.06);mat.leaf[i].specularColor.set(.10,.12,.10);}
 for(let i=0;i<mat.rock.length;i++){mat.rock[i].diffuseTexture=stoneTex;mat.rock[i].diffuseColor.set(.82+i*.06,.84+i*.04,.77+i*.06);}
 mat.ruin.diffuseTexture=stoneTex;mat.ruin.diffuseColor.set(1,.93,.77);
 const axisRight=camera.getDirection(B.Axis.X),axisUp=camera.getDirection(B.Axis.Y),forward=camera.getForwardRay().direction;
 const point=(px,py,y=0)=>{
  const a=axisRight.scale(((px+riverBend(py))/W-.5)*width).add(axisUp.scale((.5-py/H)*height));
  return a.add(forward.scale((y-a.y)/forward.y));
 };
 const node=(name,parent)=>{const r=new B.TransformNode(name,scene);if(parent)r.parent=parent;return r;};
 const add=(mesh,p,material,parent)=>{mesh.parent=parent||null;mesh.position.copyFrom(p);mesh.material=material;mesh.isPickable=false;mesh.receiveShadows=true;return mesh;};
 const V=(x,y,z)=>new B.Vector3(x,y,z);
 const box=(n,x,y,z,w,h,d,mt,p)=>add(B.MeshBuilder.CreateBox(n,{width:w,height:h,depth:d},scene),V(x,y,z),mt,p);
 const sphere=(n,x,y,z,w,h,d,mt,p,segments=12)=>{const a=add(B.MeshBuilder.CreateSphere(n,{diameter:1,segments},scene),V(x,y,z),mt,p);a.scaling.set(w,h,d);return a;};
 const cyl=(n,x,y,z,h,bot,top,mt,p,sides=12)=>add(B.MeshBuilder.CreateCylinder(n,{height:h,diameterBottom:bot,diameterTop:top,tessellation:sides},scene),V(x,y,z),mt,p);
 const tube=(n,pts,r,mt,parent,radii=null)=>add(B.MeshBuilder.CreateTube(n,{path:pts.map(p=>V(...p)),radius:r,radiusFunction:radii?i=>radii[i]:null,tessellation:9,cap:B.Mesh.CAP_ALL},scene),V(0,0,0),mt,parent);
 const custom=(n,positions,indices,material,parent,uvs,colors)=>{const mesh=new B.Mesh(n,scene);const normals=[];B.VertexData.ComputeNormals(positions,indices,normals);const data=new B.VertexData();data.positions=positions;data.indices=indices;data.normals=normals;data.uvs=uvs||Array(positions.length/3*2).fill(0);if(colors)data.colors=colors;data.applyToMesh(mesh);mesh.material=material;mesh.parent=parent;mesh.isPickable=false;mesh.receiveShadows=true;return mesh;};
 const oriented=(parent,px,py,y=0)=>{parent.position.copyFrom(point(px,py,y));parent.rotation.y=Math.atan2(axisUp.x,axisUp.z);};
 const bufferMat=m('water glints','#95e8d0',.2,.4);bufferMat.alpha=.40;
 // Animated water shader based on world-space waves. Geometry remains real.
 B.Effect.ShadersStore['safariRiverVertexShader']='precision highp float; attribute vec3 position; uniform mat4 worldViewProjection; uniform mat4 world; varying vec3 vPos; void main(){vPos=(world*vec4(position,1.)).xyz;gl_Position=worldViewProjection*vec4(position,1.);}';
 B.Effect.ShadersStore['safariRiverFragmentShader']='precision highp float; varying vec3 vPos; uniform float time; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}void main(){vec2 p=vPos.xz;float broad=noise(p*.24+vec2(time*.018,-time*.025));float warp=noise(p*.71+vec2(time*.05,-time*.06));float v=noise(vec2(p.x*.92+warp*2.2,p.y*4.5+warp*1.3-time*.24));float wave=smoothstep(.71,.94,v)*.12;float caust=pow(max(0.,sin(p.x*1.8+sin(p.y*1.5+time*.2)*1.5+warp*3.)*sin(p.y*2.1+p.x*.7-time*.24)),4.)*.07;vec3 c=mix(vec3(.025,.22,.22),vec3(.13,.46,.35),broad);c+=(wave+caust)*vec3(.54,.78,.60);gl_FragColor=vec4(c,1.);}';
 const riverMaterial=new B.ShaderMaterial('animated jade river',scene,{vertex:'safariRiver',fragment:'safariRiver'},{attributes:['position'],uniforms:['world','worldViewProjection','time']});
 riverMaterial.backFaceCulling=false;
 const water=B.MeshBuilder.CreateGround('navigable river',{width:120,height:120,subdivisions:2},scene);water.material=riverMaterial;water.position.y=-.12;water.isPickable=false;
 const groundTexture=new B.DynamicTexture('sandy jungle floor',{width:512,height:512},scene,true);{const c=groundTexture.getContext(),r=rand(714);c.fillStyle='#d9ccb0';c.fillRect(0,0,512,512);
 for(let i=0;i<5200;i++){const x=r()*512,y=r()*512,rad=.4+r()*2.7;c.fillStyle=r()>.55?'rgba(92,79,56,.19)':'rgba(255,247,209,.24)';c.beginPath();c.ellipse(x,y,rad,rad*.7,0,0,TAU);c.fill();}
 for(let i=0;i<70;i++){const x=r()*512,y=r()*512,rad=4+r()*13;const g=c.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,'rgba(82,101,51,.19)');g.addColorStop(1,'rgba(82,101,51,0)');c.fillStyle=g;c.fillRect(x-rad,y-rad,rad*2,rad*2);}groundTexture.update();groundTexture.wrapU=groundTexture.wrapV=B.Texture.WRAP_ADDRESSMODE;}
 const regionRoots=[],waterRipples=[];let shadow=null;
 function shoreX(side,py,region){return (side<0?193:527)+Math.sin(py/94+region)*10+Math.cos(py/47+side*1.5)*5;}
 function bank(side,region,parent){
  const pos=[],idx=[],colors=[],uv=[],rows=43,cols=13;
  for(let j=0;j<=rows;j++){const py=-120+j*1000/rows,shore=shoreX(side,py,region);
   for(let i=0;i<=cols;i++){
    const q=i/cols,px=shore+side*q*300,y=.03+Math.min(1,q*6)*(.82+.25*Math.sin(py/68+i))+.14*Math.sin(py/41+i*2);
    const v=point(px,py,Math.max(.025,y));pos.push(v.x,v.y,v.z);uv.push(v.x*.22,v.z*.22);
    const color=B.Color3.Lerp(B.Color3.FromHexString('#bba474'),B.Color3.FromHexString('#536c3b'),Math.min(1,q*2.3));const f=.91+.08*Math.sin(i*3+j*2);colors.push(color.r*f,color.g*f,color.b*f,1);
   }
  }
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){let a=j*(cols+1)+i,b=a+cols+1;idx.push(a,b,a+1,a+1,b,b+1);}
  const v0=V(pos[0],pos[1],pos[2]),v1=V(pos[3*idx[1]],pos[3*idx[1]+1],pos[3*idx[1]+2]),v2=V(pos[3*idx[2]],pos[3*idx[2]+1],pos[3*idx[2]+2]);if(B.Vector3.Cross(v1.subtract(v0),v2.subtract(v0)).y>0)for(let i=0;i<idx.length;i+=3){const a=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=a;}const ground=custom('sculpted-bank',pos,idx,mat.sand,parent,uv,colors);const mm=m('bank-vertex-material-'+side+region,'#ffffff');mm.backFaceCulling=false;
    mm.diffuseTexture=soilTex;ground.material=mm;ground.useVertexColors=true;
 }
 function rock(parent,px,py,size,rng,y=.15){
  const r=B.MeshBuilder.CreateIcoSphere('weathered boulder',{radius:1,subdivisions:2,flat:false},scene);
  const pp=r.getVerticesData(B.VertexBuffer.PositionKind),ix=r.getIndices();for(let i=0;i<pp.length;i+=3){let d=1+.13*Math.sin(pp[i]*13+pp[i+1]*19+pp[i+2]*17);pp[i]*=d;pp[i+1]*=d;pp[i+2]*=d;}const nn=[];B.VertexData.ComputeNormals(pp,ix,nn);r.updateVerticesData(B.VertexBuffer.PositionKind,pp);r.updateVerticesData(B.VertexBuffer.NormalKind,nn);
  add(r,point(px,py,y),mat.rock[Math.floor(rng()*3)],parent);r.scaling.set(size,.57*size,.71*size);r.rotation.y=rng()*TAU;return r;
 }
 // Sculpted arched broad leaves, with a creased midrib and tapered silhouette.
 const leafBatches=new Map();
 function leaf(parent,origin,angle,length,wide,rise,material){
  const pp=[],ii=[],uv=[],steps=14;
  for(let i=0;i<=steps;i++){const t=i/steps,s=Math.sin(t*Math.PI),dx=Math.cos(angle)*length*t,dz=Math.sin(angle)*length*t;
   const y=origin[1]+rise*Math.sin(t*Math.PI*.84)-.20*length*t*t,wx=-Math.sin(angle)*wide*s,wz=Math.cos(angle)*wide*s;
   pp.push(origin[0]+dx-wx,y-.10*s,origin[2]+dz-wz,origin[0]+dx,y+.13*s,origin[2]+dz,origin[0]+dx+wx,y-.10*s,origin[2]+dz+wz);uv.push(0,t,.5,t,1,t);
   if(i){const a=(i-1)*3,b=i*3;ii.push(a,b,a+1,a+1,b,b+1,a+1,b+1,a+2,a+2,b+1,b+2);}
  }
  material.backFaceCulling=false;
  let region=parent;while(region.parent)region=region.parent;
  const map=leafBatches.get(region)||new Map();leafBatches.set(region,map);let batch=map.get(material);if(!batch){batch={positions:[],indices:[],uvs:[]};map.set(material,batch);}
  const base=batch.positions.length/3,matrix=parent.computeWorldMatrix(true);for(let i=0;i<pp.length;i+=3){const q=B.Vector3.TransformCoordinates(V(pp[i],pp[i+1],pp[i+2]),matrix);batch.positions.push(q.x,q.y,q.z);}for(const x of ii)batch.indices.push(base+x);batch.uvs.push(...uv);
  return null;
 }
 function palm(parent,px,py,s,rng){
  const t=node('custom palm',parent);oriented(t,px,py,.46);const h=3.1*s,lean=(rng()-.5)*.9*s;
  const pts=[];for(let i=0;i<=10;i++){const q=i/10;pts.push([lean*q*q,h*q,Math.sin(q*1.7)*.29*s]);}
  tube('ringed trunk',pts,.13*s,mat.bark,t,pts.map((_,i)=>(.20-.08*i/10)*s));
  for(let i=1;i<10;i++){const p=pts[i],ring=B.MeshBuilder.CreateTorus('trunk ring',{diameter:(.38-.14*i/10)*s,thickness:.027*s,tessellation:9},scene);add(ring,V(...p),mat.dark,t);}
  for(let i=0;i<11;i++){const a=i*TAU/11+rng()*.18;leaf(t,[lean,h,.30*s],a,(1.65+rng()*.65)*s,.36*s,.52*s,mat.leaf[i%4]);}
  for(let i=0;i<3;i++)sphere('coconut',lean+.15*Math.cos(i*2),h-.12,.3+.16*Math.sin(i*2),.27*s,.31*s,.27*s,mat.dark,t,8);
 }
 function fern(parent,px,py,s,rng){
  const t=node('broad rainforest foliage',parent);oriented(t,px,py,.4);
  for(let i=0;i<7;i++){let a=i*TAU/7+rng()*.25;leaf(t,[0,0,0],a,(.58+rng()*.4)*s,.19*s,.48*s,mat.leaf[(i+Math.floor(rng()*3))%4]);}
 }
 function tree(parent,px,py,s,rng){const t=node('tropical hardwood',parent);oriented(t,px,py,.4);
  tube('growing trunk',[[0,0,0],[.12*s,1.3*s,.12],[0,2.7*s,.05]],.20*s,mat.bark,t,[.37*s,.25*s,.17*s]);
  for(let i=0;i<7;i++){let a=i*TAU/7;const x=Math.cos(a)*1.1*s,z=Math.sin(a)*1.1*s;tube('buttressed branch',[[0,1.6*s,0],[x*.45,2.1*s,z*.45],[x,2.68*s,z]],.10*s,mat.bark,t,[.15*s,.10*s,.05*s]);for(let k=0;k<3;k++)sphere('irregular canopy foliage',x+.22*s*Math.cos(k*2),2.79*s+k*.22*s,z+.24*s*Math.sin(k*2),1.35*s,1.0*s,1.16*s,mat.leaf[(i+k)%3],t,8);}sphere('central canopy',0,3.3*s,0,2.3*s,1.3*s,2.0*s,mat.leaf[2],t,9);
 }
 function hut(parent,px,py){
  const t=node('thatched safari lodge',parent);oriented(t,px,py,.4);
  box('raised timber floor',0,.4,0,2.8,.29,2.5,mat.wood,t);
  for(let s of [-1,1])for(let d of [-1,1]){box('stilt',s*1.13,.72,d*.95,.16,1.35,.17,mat.dark,t);box('column',s*1.13,1.53,d*.95,.15,1.72,.15,mat.plank,t);}
  for(let i=0;i<12;i++)box('deck board',0,.57,-1.2+i*.22,2.77,.055,.2,mat.plank,t);
  box('back hut wall',0,1.28,1.02,2.42,1.4,.12,mat.wood,t);box('gable wall',0,1.65,.02,2.42,.15,2.45,mat.dark,t);
  const roof=m('woven thatch','#af9458');
  for(let side of [-1,1]){const p=box('pitched thatched roof',side*.76,2.28,0,1.88,.18,2.87,roof,t);p.rotation.z=-side*.49;for(let i=0;i<18;i++){const q=box('thatch strips',side*.76,2.39,-1.31+i*.15,1.83,.055,.065,mat.rope,t);q.rotation.z=-side*.49;}}
  for(let i=0;i<5;i++)box('wood railing',-1.34+i*.55,.97,-1.15,.10,.7,.1,mat.plank,t);box('dock rail',0,1.26,-1.15,2.8,.10,.11,mat.wood,t);
  for(let i=0;i<4;i++)box('stair tread',0,.15+i*.11,-2.05+i*.23,1.15,.12,.26,mat.plank,t);
  for(let s of [-1,1]){cyl('barrel',s*1.05,.85,-.6,.55,.47,.46,mat.wood,t);for(const y of [.65,.99])cyl('barrel hoop',s*1.05,y,-.6,.055,.48,.48,mat.dark,t);}
 }
 function temple(parent,px,py,s=1){
  const t=node('ancient stone temple',parent);oriented(t,px,py,.42);t.scaling.setAll(s);
  for(let i=0;i<5;i++){const w=3.9-i*.53;box('stepped sandstone tier',0,.22+i*.35,0,w,.38,w*.75,mat.ruin,t);for(let j=0;j<7-i;j++)box('weathered block joint',-w/2+.27+j*(w-.54)/(7-i),.26+i*.35,-w*.375-.01,.03,.30,.025,mat.rock[0],t);}
  for(const side of [-1,1])box('weathered portal column',side*.62,2.12,-.29,.30,1.25,.33,mat.ruin,t);
  box('temple lintel',0,2.82,-.29,1.65,.35,.54,mat.ruin,t);box('shadowed entrance',0,2.0,-.09,.91,1.39,.11,mat.dark,t);
  for(let i=0;i<7;i++)box('stone staircase',0,.14+i*.21,-1.93+i*.22,1.45,.25,.29,mat.rock[2],t);
  for(let i=0;i<5;i++)leaf(t,[-.8+i*.33,2.9,-.18],-1.3+i*.4,.7,.17,.25,mat.leaf[2]);
 }
 function tiki(parent,px,py){
  const r=node('Tiki island carving and bamboo',parent);oriented(r,px,py,.46);const timber=m('ancient carved teak','#a87c43');
  for(let j=0;j<3;j++){const t=node('carved totem',r);t.position.set((j-1)*.74,0,(j%2)*.26);const h=1.00+(j===1?.66:.20);
   cyl('carved tapering pole',0,h*.5,0,h,.58,.48,timber,t,10);box('tiki brow',0,h*.67,-.26,.51,.12,.12,mat.dark,t);for(const sx of [-1,1])sphere('carved eye',sx*.13,h*.60,-.29,.12,.11,.07,mat.brass,t,9);box('nose relief',0,h*.53,-.30,.13,.20,.15,mat.wood,t);box('carved mouth',0,h*.37,-.29,.35,.13,.08,mat.dark,t);for(let k=0;k<3;k++)box('incised carving',0,h*.22+k*.052,-.29,.26,.022,.04,mat.brass,t);}
  for(let j=0;j<3;j++){const x=(j-1)*.8;const q=node('tiki lantern',r);q.position.set(x,.0,-.86);cyl('bamboo shaft',0,.54,0,1.08,.08,.08,mat.rope,q);sphere('tiki lantern amber',0,1.1,0,.17,.28,.17,mat.brass,q,10);}
 }
 function camp(parent,px,py,s=1){
  const t=node('Explorer canvas tent camp',parent);oriented(t,px,py,.42);t.scaling.setAll(s);const canvas=m('aged khaki expedition canvas','#b9aa7b');canvas.backFaceCulling=false;
  const positions=[],indices=[];for(let z of [-1.3,1.3])for(let xy of [[-1.2,.03],[0,1.8],[1.2,.03]])positions.push(xy[0],xy[1],z);
  indices.push(0,3,1,1,3,4,1,4,2,2,4,5);custom('pitched tent canvas',positions,indices,canvas,t);
  box('dark tent interior',0,.12,0,2.25,.20,2.48,mat.dark,t);for(let z of [-1.35,1.35])cyl('wood tent pole',0,.90,z,1.8,.08,.08,mat.wood,t);
  for(let sx of [-1,1])for(let sz of [-1,1])tube('guy line',[[sx*1.09,1.00,sz*1.12],[sx*1.75,.06,sz*1.48]],.025,mat.rope,t);
  for(let i=0;i<3;i++){let x=-.85+i*.37;box('safari equipment crate',x,.20,-1.8,.36,.40,.36,mat.plank,t);box('wood crate strap',x,.20,-2,.07,.42,.055,mat.dark,t);}
  for(let j=0;j<5;j++){let a=j*TAU/5;const p=sphere('fire ring stone',1.7+.35*Math.cos(a),.07,-.8+.35*Math.sin(a),.28,.18,.25,mat.rock[0],t,8);}
  tube('camp lantern post',[[1.6,0,-1.5],[1.6,1.25,-1.5],[1.9,1.24,-1.5]],.034,mat.wood,t);sphere('amber field lantern',1.89,1.0,-1.5,.17,.27,.17,mat.brass,t,12);
 }
 function lostParty(parent,px,py){
  const r=node('lost safari party rocky hideout',parent);oriented(r,px,py,.5);
  for(let j=0;j<7;j++){const a=j*Math.PI/6;const q=add(B.MeshBuilder.CreateIcoSphere('weathered cave arch',{radius:1,subdivisions:2},scene),V(1.5*Math.cos(a),.36+1.48*Math.sin(a),0),mat.rock[j%3],r);q.scaling.set(.67,.73,.64);}
  box('shadow inside cave',0,.79,.12,2.15,1.45,.06,mat.dark,r);for(let i=0;i<4;i++){const h=.35+i*.11;const p=box('scattered expedition trunk',-1.1+i*.61,h/2,-1.0,.60,h,.49,mat.plank,r);p.rotation.y=.10*i;box('trunk latch',-1.1+i*.61,h/2,-1.26,.12,.10,.05,mat.brass,r);}
  for(let j=0;j<4;j++)leaf(r,[-1.1+j*.70,0,-.70],Math.PI+j*.33,.78,.23,.35,mat.leaf[j%4]);
 }
 function createRegion(id){
  const r=node('safari-region-'+id),rng=rand(413+id*19);
  for(let side of [-1,1]){
   bank(side,id,r);
   for(let j=0;j<16;j++){const py=j*55-25+(rng()-.5)*48;const shore=shoreX(side,py,id);rock(r,shore+side*(5+rng()*21),py,.38+rng()*.57,rng,.19);}
   // Dense layers behind the animal staging beaches, not across the channel.
   for(let j=0;j<12;j++){const py=j*79-70+(rng()-.5)*48,px=side<0?7+rng()*65:713-rng()*65;
    if(j%3===0)tree(r,px,py,.70+rng()*.25,rng);else palm(r,px,py,.68+rng()*.36,rng);
   }
   for(let j=0;j<(quality<1?44:70);j++){const py=j*(quality<1?22:14)-30+(rng()-.5)*63,px=side<0?22+rng()*90:698-rng()*90;fern(r,px,py,.58+rng()*.85,rng);}
   for(let j=0;j<(quality<1?17:26);j++){const py=j*(quality<1?49:32)-24+(rng()-.5)*32,px=side<0?65+rng()*42:655-rng()*42;const shrub=node('layered tropical understory',r);oriented(shrub,px,py,.56);for(let k=0;k<9;k++){const a=k*TAU/9;leaf(shrub,[0,.1,0],a,.58+rng()*.42,.14+rng()*.11,.3+rng()*.24,mat.leaf[k%4]);}if(j%4===0){for(let k=0;k<3;k++){const a=k*TAU/3;const pos=[Math.cos(a)*.23,.34,Math.sin(a)*.23];sphere('small tropical blossom',...pos,.11,.07,.11,mat.red,shrub,8);}}}

   for(let j=0;j<13;j++){const py=j*71+(rng()-.5)*28,px=shoreX(side,py,id)+side*(24+rng()*22);if(j%2===0)fern(r,px,py,.38+rng()*.42,rng);else for(let k=0;k<3;k++){const v=point(px+side*k*6,py+k*5,.52);sphere('native broad-leaf groundcover',v.x,v.y,v.z,.24+rng()*.24,.16,.28+rng()*.23,mat.leaf[k%3],r,8);}}
   for(let j=0;j<11;j++){const py=j*75+20;const px=shoreX(side,py,id)-side*(8+rng()*12);const p=point(px,py,.03);const l=cyl('floating lily pad',p.x,p.y,p.z,.026,.4+.2*rng(),.4+.2*rng(),mat.leaf[j%3],r,16);if(j%3===0)sphere('lily blossom',p.x,.11,p.z,.17,.13,.17,mat.cream,r,8);}
  }
  if(id===0){hut(r,55,185);rock(r,585,520,1.7,rng,.22);}
  if(id===0){tree(r,42,140,1.1,rng);rock(r,160,488,1.4,rng,.15);rock(r,574,135,1.3,rng,.2);
   const ledge=node('Elephant bathing pool cascade',r);oriented(ledge,660,121,.35);
   for(let j=0;j<6;j++){const xx=(j-2.5)*.48;const rr=add(B.MeshBuilder.CreateIcoSphere('cascade ledge',{radius:1,subdivisions:2},scene),V(xx,.95+(j%2)*.24,.05),mat.rock[j%3],ledge);rr.scaling.set(.72,1.32,.65);}
   const falling=m('waterfall glimmer','#86d3d1',.30,.14);falling.alpha=.85;falling.backFaceCulling=false;
   for(let j=0;j<6;j++){const xx=(j-2.5)*.16;tube('cascading water strand',[[xx,2.0,-.14],[xx+.05,1.45,-.62],[xx-.03,.65,-.80],[xx,.12,-1.19]],.078,falling,ledge,[.08,.09,.07,.035]);}
   for(let j=0;j<9;j++){const xx=(rng()-.5)*1.8;const pp=add(B.MeshBuilder.CreateDisc('waterfall pool foam',{radius:.08+rng()*.15,tessellation:12},scene),V(xx,.13,-1.0-rng()*.6),bufferMat,ledge);pp.rotation.x=Math.PI/2;}
   }
  if(id===1){tiki(r,65,160);tiki(r,650,470);}
  if(id===2){temple(r,60,185,1.35);temple(r,663,430,1.18);}
  if(id===3){camp(r,60,195,1.1);camp(r,654,545,.9);}
  if(id===4){lostParty(r,650,200);camp(r,62,530,.8);}
  // Merge all static meshes by material. Separate regions are switched as boats travel.
  const leaves=leafBatches.get(r);if(leaves){for(const [material,batch] of leaves)custom('sculpted foliage batch',batch.positions,batch.indices,material,r,batch.uvs);leafBatches.delete(r);}
  const buckets=new Map();for(const mesh of r.getChildMeshes()){if(!mesh.material||mesh.name==='sculpted-bank')continue;const key=mesh.material.name+":"+mesh.getVerticesDataKinds().sort().join(",");const arr=buckets.get(key)||[];arr.push(mesh);buckets.set(key,arr);}
  for(const [,meshes] of buckets){if(meshes.length<2)continue;const material=meshes[0].material;const merged=B.Mesh.MergeMeshes(meshes,true,true,undefined,false,true);if(merged){merged.parent=r;merged.material=material;merged.isPickable=false;merged.receiveShadows=true;}}
  regionRoots[id]=r;r.setEnabled(id===0);if(shadow)for(const mesh of r.getChildMeshes())if(mesh.name!=='sculpted-bank')shadow.addShadowCaster(mesh,false);
 }
 createRegion(0);
 // Custom hull: connected tapered cross-sections, true curved wooden planks.
 const boat=node('player safari riverboat');
 const hullPos=[],hullInd=[],hullUV=[];const stations=[[-1.70,.13],[-1.38,.48],[-.93,.67],[0,.71],[.86,.61],[1.48,.22],[1.72,.025]];
 for(let j=0;j<stations.length;j++){const [z,r]=stations[j];for(let k=0;k<=12;k++){const a=Math.PI+k*Math.PI/12;hullPos.push(Math.cos(a)*r,.52+Math.sin(a)*.46,z);hullUV.push(k/12,j/(stations.length-1));if(j&&k){const i=j*13+k;hullInd.push(i-14,i-1,i-13,i-13,i-1,i);}}}
 mat.wood.backFaceCulling=false;custom('curved mahogany hull',hullPos,hullInd,mat.wood,boat,hullUV);
 const deckPos=[],deckIdx=[],deckUV=[];for(let i=0;i<stations.length;i++){const [z,r]=stations[i];deckPos.push(-r,.53,z,r,.53,z);deckUV.push(0,i/6,1,i/6);if(i){const a=(i-1)*2;deckIdx.push(a,a+2,a+1,a+1,a+2,a+3);}}
 custom('fitted wooden deck',deckPos,deckIdx,mat.plank,boat,deckUV);
 for(let i=0;i<stations.length-1;i++){const [z,r]=stations[i],next=stations[i+1];for(let side of [-1,1])tube('brass gunwale',[[side*r,.58,z],[side*next[1],.58,next[0]]],.035,mat.brass,boat);}
 for(let j=0;j<12;j++){const z=-1.22+j*.215,w=.98*(1-Math.max(0,Math.abs(z)-.75)*.42);box('deck planks',0,.54,z,w,.05,.20,mat.plank,boat);}
 for(let y of [-.56,.02,.55]){box('passenger bench',0,.71,y,1.05,.13,.24,mat.canopyGreen,boat);for(let side of [-1,1])box('bench leg',side*.37,.61,y,.1,.14,.11,mat.wood,boat);}
 for(const x of [-.53,.53])for(const z of [-.78,.74]){cyl('brass canopy post',x,1.12,z,1.13,.055,.055,mat.brass,boat,10);}
 // Striped curved fabric canopy, rounded raised ridge and hanging valance.
 for(let strip=0;strip<8;strip++){
  const x=-.61+strip*.153;const p=[],ind=[];
  for(let j=0;j<=6;j++){const z=-.98+j*1.96/6;for(const xx of [x,x+.153]){p.push(xx,1.69+.19*(1-(xx/.66)**2)+.02*Math.cos(z*3),z);}if(j){let n=j*2;ind.push(n-2,n,n-1,n-1,n,n+1);}}
  const mm=strip%2?mat.cream:mat.canopyGreen;mm.backFaceCulling=false;for(let k=0;k<ind.length;k+=3){let v=ind[k+1];ind[k+1]=ind[k+2];ind[k+2]=v;}custom('woven canopy stripe',p,ind,mm,boat);
  for(const z of [-1,1]) box('scalloped canvas valance',x+.076,1.60,z,.155,.15,.035,mm,boat);
 }
 cyl('wheel column',0,.89,1.14,.49,.09,.10,mat.brass,boat);const wheel=B.MeshBuilder.CreateTorus('captain wheel',{diameter:.34,thickness:.037,tessellation:18},scene);add(wheel,V(0,1.12,1.14),mat.dark,boat);wheel.rotation.x=Math.PI/2.7;
 for(let i=0;i<5;i++){const a=i*TAU/5;const q=box('wheel spoke',0,1.12,1.14,.035,.032,.30,mat.brass,boat);q.rotation.y=a;}
 for(const z of [-1.27,1.29]){cyl('brass lantern post',0,.77,z,.36,.055,.055,mat.brass,boat);sphere('lantern globe',0,1.02,z,.15,.22,.15,mat.cream,boat);}
 const wake=node('moving boat wake');for(let i=0;i<5;i++){const z=-1.15-i*.38,w=.30+i*.24;tube('rolling wake',[[-w-.26,0,z],[-w*.45,0,z-.13],[0,0,z-.23],[w*.45,0,z-.13],[w+.26,0,z]],.025,bufferMat,wake);}
 // Reusable rock obstacle meshes.
 const obstacles=[];for(let i=0;i<30;i++){const r=node('river obstacle');for(let j=0;j<3;j++){const rockMesh=add(B.MeshBuilder.CreateIcoSphere('river stone',{radius:1,subdivisions:2},scene),V((j-1)*.32,.23+(j===1?.15:0),(j%2)*.08),mat.rock[j],r);rockMesh.scaling.set(.42,.34+(j===1?.16:0),.43);}r.setEnabled(false);obstacles.push(r);}
 const pickups=[];for(let i=0;i<30;i++){const r=node('floating safari supply');const body=box(i%2?'camera film box':'fuel canister',0,.24,0,.35,.43,.31,i%2?mat.cream:mat.red,r);box('supplies band',0,.28,-.162,.34,.10,.04,mat.brass,r);box('carry handle',0,.49,0,.20,.055,.12,mat.dark,r);if(i%2){sphere('camera spool emblem',0,.27,-.19,.15,.15,.06,mat.dark,r,12);}else{cyl('fuel cap',.10,.48,.01,.12,.11,.11,mat.brass,r);}
 const icon=node('glint',r);icon.position.y=.6;const star=B.MeshBuilder.CreatePolyhedron('supply sparkle',{type:1,size:.10},scene);add(star,V(0,.08,0),mat.brass,icon);r.setEnabled(false);pickups.push(r);}
 const wildlife=createWildlife(B,scene,{node,box,sphere,cyl,tube,custom,mat,m,V});
 boat.scaling.setAll(1.17);wake.scaling.setAll(1.17);
 wildlife.forEach(a=>a.root.scaling.setAll(1.10));
 shadow=new B.ShadowGenerator(quality<1?512:1024,sun);sun.shadowFrustumSize=42;shadow.usePercentageCloserFiltering=true;shadow.filteringQuality=B.ShadowGenerator.QUALITY_LOW;shadow.setDarkness(.28);shadow.bias=.003;
 for(const r of regionRoots)for(const mesh of r.getChildMeshes())if(mesh.name!=='sculpted-bank')shadow.addShadowCaster(mesh,false);
 for(const mesh of boat.getChildMeshes())shadow.addShadowCaster(mesh,false);
 for(const a of wildlife)for(const mesh of a.root.getChildMeshes())shadow.addShadowCaster(mesh,false);
 // Merge authored static parts by shared GPU material, retaining animated tails/trunks.
 function batchActor(root,keepAnimated=false){const groups=new Map();
  for(const mesh of root.getChildMeshes()){if(!mesh.material)continue;
   if(keepAnimated&&mesh.parent!==root)continue;
   const key=mesh.material.name+":"+mesh.getVerticesDataKinds().sort().join(","),a=groups.get(key)||[];a.push(mesh);groups.set(key,a);
  }
  for(const [,a] of groups){if(a.length<2)continue;const material=a[0].material;const merged=B.Mesh.MergeMeshes(a,true,true,undefined,false,true);if(merged){merged.parent=root;merged.material=material;merged.isPickable=false;merged.receiveShadows=true;shadow.addShadowCaster(merged,false);}}
 }
 batchActor(boat);for(const a of wildlife)batchActor(a.root,true);const map=shadow.getShadowMap();if(map?.renderList)map.renderList=map.renderList.filter(mesh=>!mesh.isDisposed());
 const views=[];let lastRenderOptions=null,disposed=false,initialReady=false;
 function actorFor(species){return wildlife[species];}
 function setRegion(n){if(!regionRoots[n])createRegion(n);regionRoots.forEach((r,i)=>r.setEnabled(i===n));}
 function render(options={}){if(disposed)return;lastRenderOptions=options;const {time=0,region=0,lane=2,row=1,boatX=laneX(lane),boatY=rowY(row),animals=[],rocks=[],supplies=[],picked=[],seen=[],preview=false}=options;
  riverMaterial.setFloat('time',time/1000);setRegion(region);
  boat.position.copyFrom(point(boatX,boatY,.01));boat.rotation.y=Math.atan2(axisUp.x,axisUp.z);boat.position.y+=.028*Math.sin(time/230);
  wake.position.copyFrom(boat.position);wake.position.y=.015;wake.rotation.y=boat.rotation.y;
  wildlife.forEach(a=>a.root.setEnabled(false));views.length=0;
  for(const a of animals){if(seen.includes(a.id)||(!preview&&Math.abs(time-a.t)>1550-150*(a.round||0)))continue;const model=actorFor(a.species);if(!model)continue;
   model.root.setEnabled(true);const side=a.x<360?-1:1;const q=Math.max(0,Math.min(1,Math.abs(a.x-shoreX(side,a.y,region))/300)),i=q*13;const ground=Math.max(.025,.03+Math.min(1,q*6)*(.82+.25*Math.sin(a.y/68+i))+.14*Math.sin(a.y/41+i*2));
   const scale=preview?1.1:1.1*Math.max(.30,Math.min(1,(1550-150*(a.round||0)-Math.abs(time-a.t))/220));model.root.scaling.setAll(scale);
   model.root.position.copyFrom(point(a.x,a.y,ground+model.height*.44*scale));model.root.position.y=ground;model.root.rotation.y=(a.x<360?Math.PI/2:-Math.PI/2)+Math.atan2(axisUp.x,axisUp.z);model.animate?.(time/1000);
   views.push(a);
  }
  rocks.forEach((r,i)=>{const q=obstacles[i];if(!q)return;const dt=r.t-time,visible=dt<=3500&&dt>=-650;q.setEnabled(visible);if(visible)q.position.copyFrom(point(laneX(r.lane),655-dt*.105,.01));});
  for(let i=rocks.length;i<obstacles.length;i++)obstacles[i].setEnabled(false);
  pickups.forEach((q,i)=>{const r=supplies[i];const dt=r?r.t-time:10000;const visible=!!r&&dt<3900&&dt>-900&&!picked.includes(r.id);q.setEnabled(visible);if(visible){q.position.copyFrom(point(laneX(r.lane),655-dt*.105,.12+Math.sin(time/180)*.028));q.rotation.y=time/1500;}});
  scene.render();if(!initialReady){initialReady=true;scene.executeWhenReady(()=>{if(!disposed&&lastRenderOptions)render(lastRenderOptions);});}
 }
 function resize(){engine.resize();}
 const dispose=()=>{disposed=true;scene.dispose();engine.dispose();};
 onReady();
 return {render,resize,dispose,scene,engine,camera,point,boat,wildlife,regionRoots};
}
function createWildlife(B,scene,{node,box,sphere,cyl,tube,custom,mat,m,V}){
 const animals=[];
 const grey=m('elephant warm grey','#899393'),greyLight=m('elephant highlight','#a5aaa2'),ear=m('ear dusty inner','#aa9991'),charcoal=m('charcoal fur','#45433f'),fur=m('gorilla warm face','#878478'),brown=m('warm hide','#b4844c'),gold=m('giraffe gold','#d6aa65'),spot=m('giraffe patches','#92613a'),orange=m('tiger warm ochre','#d98337'),darkStripe=m('tiger black stripes','#3a2f26'),white=m('cream fur','#efe2c5'),green=m('crocodile olive','#61784a'),olive=m('crocodile lighter scales','#9aaa5f'),pink=m('flamingo pink','#d68788'),pinkLight=m('feather pale pink','#efb5aa'),hippo=m('hippo grey mauve','#a39190'),hippoDark=m('hippo dark grey','#7d7477'),bill=m('toucan gold bill','#e5a33c'),billTip=m('toucan red bill','#b75420');
 function make(name,height,fn){const root=node(name);root.setEnabled(false);const result=fn(root)||{};animals.push({root,height,...result});return root;}
 function eye(p,x,y,z,s=.055){sphere('dark eye',x,y,z,s,s*.88,s,mat.eye,p,12);sphere('eye glint',x-.012,y+.016,z-.021,s*.27,s*.27,s*.27,mat.ivory,p,6);}
 function limb(p,name,a,b,r,col,foot=true){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],h=Math.hypot(dx,dy,dz);const l=cyl(name,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,h,r*2,r*2.3,col,p,12);l.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(B.Vector3.Up(),V(dx,dy,dz).normalize(),new B.Quaternion());sphere(name+' joint',...a,r*2.22,r*2.22,r*2.22,col,p,12);if(foot)sphere(name+' paw',b[0],b[1]+.04,b[2]+r*.20,r*2.3,r*1.6,r*2.6,col,p,12);return l;}
 // 0: toucan; large readable beak, layered feathers and perching claws.
 make('toucan',1.28,p=>{
  sphere('black feather torso',0,.57,0,.51,.73,.54,charcoal,p,18);sphere('cream throat',0,.69,.19,.37,.43,.21,white,p,16);sphere('head',0,1.03,.07,.41,.40,.40,charcoal,p,16);
  for(const side of [-1,1]){sphere('folded wing',side*.21,.54,-.04,.18,.44,.44,charcoal,p,14);for(let j=0;j<4;j++)sphere('wing feather',side*.25,.31+j*.055,-.19+j*.035,.10,.16,.20,brown,p,10);eye(p,side*.19,1.08,.20,.08);}
  const beak=sphere('swept orange bill',0,.99,.40,.29,.22,.67,bill,p,18);beak.rotation.x=.15;sphere('dark bill tip',0,.94,.69,.26,.16,.19,billTip,p,12);sphere('under bill',0,.89,.34,.25,.08,.42,bill,p,12);
  for(let side of [-1,1]){limb(p,'bird foot',[side*.10,.30,0],[side*.12,.09,.03],.035,grey,false);for(let k=0;k<3;k++)tube('tiny claws',[[side*.12,.09,.03],[side*.12+(k-1)*.055,.05,.15]],.014,grey,p);}
  const tail=sphere('long tail feathers',0,.36,-.34,.28,.17,.58,charcoal,p,12);tail.rotation.x=.35;
 });
 // 1: Elephant; large mass, articulated trunk, curved ears, tusks and feet.
 make('elephant',2.35,p=>{
  sphere('rounded elephant torso',0,1.22,-.10,1.33,1.52,2.03,grey,p,24);sphere('shoulder mass',0,1.47,.53,1.25,1.45,1.13,grey,p,20);
  for(const sx of [-1,1])for(const sz of [-1,1]){const x=sx*.40,z=sz*.67;limb(p,'column leg',[x,1.08,z],[x,.23,z],.21,grey);sphere('broad foot',x,.13,z+.06,.50,.24,.49,grey,p,16);for(let k=0;k<3;k++)sphere('toe nail',x+(k-1)*.105,.10,z+.28,.078,.09,.035,greyLight,p,10);}
  sphere('elephant head',0,1.69,.93,.98,1.12,.98,grey,p,22);sphere('forehead',0,2.02,1.02,.82,.57,.74,greyLight,p,18);
  for(const sx of [-1,1]){const e=sphere('sculpted floppy ear',sx*.56,1.71,.85,.69,1.02,.24,grey,p,20);e.rotation.z=sx*.27;e.rotation.y=sx*.45;const inside=sphere('soft inner ear',sx*.59,1.71,.96,.49,.77,.07,ear,p,16);inside.rotation.z=sx*.27;inside.rotation.y=sx*.45;eye(p,sx*.39,1.78,1.20,.085);}
  const trunk=node('animated trunk',p);trunk.position.set(0,1.56,1.31);tube('curved tapering trunk',[[0,0,0],[0,-.30,.13],[0,-.65,.23],[0,-.91,.38],[.08,-1.11,.53],[.14,-1.03,.68]],.18,grey,trunk,[.22,.19,.16,.13,.10,.085]);
  for(let sx of [-1,1])tube('ivory tusk',[[sx*.31,1.39,1.23],[sx*.35,1.17,1.52],[sx*.38,1.20,1.78],[sx*.43,1.34,1.91]],.11,mat.ivory,p,[.13,.10,.065,.017]);
  tube('tail',[[0,1.45,-1.05],[.13,1.10,-1.29],[.22,.70,-1.44]],.06,grey,p,[.075,.06,.035]);sphere('tail tuft',.22,.66,-1.44,.15,.20,.13,charcoal,p,10);
  return {animate:t=>{trunk.rotation.y=Math.sin(t*1.4)*.13;trunk.rotation.x=Math.sin(t*.9)*.06;}};
 });
 // 2: crocodile; tapering segmented body, scale plates and jaw.
 make('crocodile',.84,p=>{
  sphere('long reptile torso',0,.31,0,.71,.46,1.74,green,p,20);sphere('neck',0,.32,.66,.65,.43,.75,green,p,16);sphere('upper muzzle',0,.31,1.20,.64,.29,.94,olive,p,20);sphere('lower jaw',0,.15,1.24,.59,.17,.90,green,p,16);
  for(const sx of [-1,1]){sphere('eye ridge',sx*.22,.47,.92,.21,.20,.30,olive,p,14);eye(p,sx*.23,.49,1.03,.065);
   for(let i=0;i<5;i++)cyl('small crocodile tooth',sx*(.25-i*.012),.20,1.06+i*.13,.105,.043,.012,mat.ivory,p,6);
   for(let sz of [-1,1])limb(p,'low clawed leg',[sx*.26,.22,sz*.51],[sx*.52,.09,sz*.63],.11,green);
  }
  const tail=node('croc swishing tail',p);tail.position.z=-.73;tube('sinuous tail',[[0,.30,0],[0,.23,-.50],[.13,.18,-.87],[.39,.13,-1.18],[.52,.10,-1.32]],.24,green,tail,[.32,.24,.17,.10,.02]);for(let i=0;i<6;i++)for(let sx of [-1,1]){const spike=cyl('armoured back plate',sx*.13,.51,-.55+i*.22,.13,.18,.055,olive,p,4);spike.rotation.y=Math.PI/4;}
  return {animate:t=>tail.rotation.y=Math.sin(t*1.7)*.18};
 });
 // 3: gorilla; broad shoulders, long loaded forearms, sculpted face.
 make('gorilla',1.75,p=>{
  sphere('shoulder chest',0,1.04,.1,1.02,1.14,.73,charcoal,p,22);sphere('barrel belly',0,.65,-.11,.75,.72,.70,charcoal,p,18);sphere('head',0,1.54,.36,.52,.58,.47,charcoal,p,20);
  sphere('face mask',0,1.52,.54,.40,.44,.22,fur,p,20);sphere('strong brow',0,1.64,.66,.43,.13,.13,charcoal,p,14);sphere('broad muzzle',0,1.37,.63,.33,.20,.19,fur,p,18);sphere('nose',0,1.48,.72,.19,.13,.12,charcoal,p,14);
  for(let sx of [-1,1]){eye(p,sx*.12,1.61,.70,.07);sphere('ear',sx*.255,1.54,.34,.10,.16,.10,fur,p,10);limb(p,'heavy upper arm',[sx*.40,1.28,.11],[sx*.58,.67,.27],.19,charcoal);limb(p,'long forearm',[sx*.58,.67,.27],[sx*.67,.17,.55],.20,charcoal);sphere('knuckles',sx*.67,.16,.56,.40,.24,.38,fur,p,14);limb(p,'bent rear leg',[sx*.28,.63,-.25],[sx*.36,.16,-.42],.19,charcoal);}
 });
 // 4: giraffe; custom giraffe pelt texture across body and towering neck.
 const giraffeTex=new B.DynamicTexture('giraffe-pelt',{width:256,height:256},scene,false);{
  const c=giraffeTex.getContext(),r=rand(39);c.fillStyle='#e9bb79';c.fillRect(0,0,256,256);
  for(let j=-1;j<6;j++)for(let i=-1;i<7;i++){const x=i*43+(j%2?19:0),y=j*46;c.beginPath();for(let k=0;k<6;k++){const a=k*TAU/6;const rr=17+r()*5;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}c.closePath();c.fillStyle=['#93603a','#a46e42','#855533'][Math.floor(r()*3)];c.fill();}giraffeTex.update();}
 const pelt=m('giraffe tawny pattern','#ffffff');pelt.diffuseTexture=giraffeTex;
 make('giraffe',3.02,p=>{
  sphere('giraffe torso',0,1.24,-.08,.63,.77,1.26,pelt,p,22);
  for(const x of [-.23,.23])for(const z of [-.47,.46]){limb(p,'long slender leg',[x,1.12,z],[x,.19,z+.05],.095,pelt);sphere('dark hoof',x,.11,z+.075,.16,.15,.20,charcoal,p,12);}
  tube('elegant sloping neck',[[0,1.38,.43],[0,1.88,.53],[0,2.46,.69],[0,2.72,.76]],.18,pelt,p,[.29,.22,.17,.17]);sphere('giraffe head',0,2.79,.83,.35,.39,.53,pelt,p,20);sphere('muzzle',0,2.70,1.09,.30,.22,.32,gold,p,16);
  for(let sx of [-1,1]){limb(p,'short ossicone',[sx*.105,2.94,.76],[sx*.125,3.13,.74],.038,gold,false);sphere('ossicone tuft',sx*.125,3.13,.74,.09,.10,.09,brown,p,10);const e=sphere('large giraffe ear',sx*.22,2.86,.74,.27,.13,.10,gold,p,12);e.rotation.z=sx*.4;eye(p,sx*.15,2.84,1.0,.06);}
  tube('giraffe tail',[[0,1.46,-.65],[.14,1.19,-.98],[.20,.87,-1.08]],.045,gold,p,[.055,.04,.025]);sphere('tail tuft',.2,.86,-1.08,.12,.21,.11,brown,p,10);
 });
 // 5: flamingo; articulated long legs and S-shaped curved neck.
 make('flamingo',1.8,p=>{
  sphere('pink rounded body',0,.97,0,.44,.53,.67,pink,p,18);for(let s of [-1,1]){sphere('folded feather wing',s*.17,1,-.08,.18,.38,.49,pinkLight,p,16);limb(p,'long pink leg',[s*.095,.75,.05],[s*.12,.48,-.07],.032,pink,false);limb(p,'slender lower leg',[s*.12,.48,-.07],[s*.14,.10,.09],.026,pink,false);sphere('webbed foot',s*.14,.07,.15,.15,.04,.21,pink,p,10);}
  tube('graceful curved neck',[[0,1.04,.23],[0,1.23,.42],[0,1.40,.27],[0,1.62,.29],[0,1.70,.44]],.07,pinkLight,p,[.10,.075,.066,.065,.08]);sphere('small flamingo head',0,1.68,.48,.21,.24,.25,pinkLight,p,14);sphere('curved beak',0,1.61,.67,.18,.19,.26,white,p,12);sphere('black hook',0,1.54,.75,.15,.14,.16,charcoal,p,12);for(const s of [-1,1])eye(p,s*.10,1.71,.56,.049);
 });
 // 6: tiger; mesh body and custom striped texture; curved tail and face.
 const stripeTex=new B.DynamicTexture('tiger-stripes',{width:256,height:256},scene,false);{
  const c=stripeTex.getContext();c.fillStyle='#e3a05a';c.fillRect(0,0,256,256);c.fillStyle='#322b23';
  for(let i=-1;i<8;i++){const x=i*38;c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+23,83,x-11,158,x+16,256);c.lineTo(x+22,256);c.bezierCurveTo(x+11,158,x+37,83,x+12,0);c.closePath();c.fill();}stripeTex.update();}
 const stripes=m('tiger stripe pelt','#ffffff');stripes.diffuseTexture=stripeTex;
 make('tiger',1.45,p=>{
  sphere('powerful feline torso',0,.82,-.10,.78,.89,1.62,stripes,p,22);sphere('shoulder muscles',0,.91,.50,.81,.85,.77,stripes,p,20);sphere('pale chest',0,.78,.79,.58,.70,.23,white,p,16);
  for(const sx of [-1,1])for(const sz of [-1,1])limb(p,'muscular paw',[sx*.27,.75,sz*.56],[sx*.31,.16,sz*.57+.12],.14,stripes);
  sphere('tiger head',0,1.15,.83,.72,.66,.60,stripes,p,22);sphere('white cheek left',-.22,.99,1.03,.34,.28,.29,white,p,16);sphere('white cheek right',.22,.99,1.03,.34,.28,.29,white,p,16);sphere('nose',0,1.06,1.22,.16,.10,.12,darkStripe,p,14);
  for(let sx of [-1,1]){sphere('rounded ear',sx*.25,1.45,.69,.24,.24,.13,orange,p,14);sphere('inner ear',sx*.25,1.46,.77,.15,.14,.06,white,p,10);eye(p,sx*.185,1.20,1.09,.075);for(let i=0;i<3;i++)tube('fine whisker',[[sx*.18,.99,1.22],[sx*.46,.95+i*.05,1.23]],.011,white,p);}
  const tail=node('tiger tail',p);tail.position.z=-.88;tube('long striped tail',[[0,.82,0],[.14,.75,-.35],[.39,.66,-.70],[.59,.90,-.93]],.08,stripes,tail,[.12,.10,.085,.05]);return {animate:t=>tail.rotation.y=Math.sin(t*1.8)*.22};
 });
 // 7: hippopotamus; broad muzzle, ears, teeth, and gentle jaw.
 make('hippopotamus',1.42,p=>{
  sphere('rotund river body',0,.83,-.14,1.15,1.13,1.82,hippo,p,24);
  for(const x of [-.36,.36])for(const z of [-.48,.51])limb(p,'hippo stocky leg',[x,.72,z],[x,.18,z],.17,hippoDark);
  sphere('heavy neck',0,.93,.68,1.00,.95,.77,hippo,p,20);sphere('hippo head',0,1.03,1.03,.88,.82,.87,hippo,p,22);sphere('rounded muzzle',0,.75,1.44,.92,.50,.70,hippo,p,24);
  for(const sx of [-1,1]){sphere('round ear',sx*.30,1.43,.90,.22,.24,.15,hippoDark,p,16);sphere('nostril',sx*.24,.92,1.70,.10,.065,.08,hippoDark,p,12);eye(p,sx*.32,1.24,1.27,.08);}
  tube('mouth seam',[[-.42,.68,1.55],[-.22,.56,1.72],[.22,.56,1.72],[.42,.68,1.55]],.033,hippoDark,p);
 });
 // 8: zebra, diagonal stripe pattern and upright mane.
 const zebraTex=new B.DynamicTexture('zebra-pelt',{width:256,height:256},scene,false);{
  const c=zebraTex.getContext();c.fillStyle='#ede5ce';c.fillRect(0,0,256,256);c.fillStyle='#35342e';for(let i=-3;i<12;i++){const x=i*27;c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+15,80,x-22,170,x+12,256);c.lineTo(x+24,256);c.bezierCurveTo(x-3,170,x+34,80,x+12,0);c.closePath();c.fill();}zebraTex.update();}
 const zebra=m('zebra stripe coat','#ffffff');zebra.diffuseTexture=zebraTex;
 make('zebra',1.82,p=>{
  sphere('zebra torso',0,.99,-.12,.69,.86,1.48,zebra,p,22);
  for(const x of [-.24,.24])for(const z of [-.50,.49]){limb(p,'slender striped leg',[x,.99,z],[x,.16,z+.06],.10,zebra,false);sphere('hoof',x,.105,z+.09,.17,.16,.20,charcoal,p,12);}
  tube('curved striped neck',[[0,1.02,.53],[0,1.43,.68],[0,1.62,.82]],.19,zebra,p,[.28,.21,.17]);sphere('zebra head',0,1.65,.99,.35,.46,.55,zebra,p,20);sphere('black muzzle',0,1.49,1.27,.29,.23,.30,charcoal,p,15);
  for(let sx of [-1,1]){const e=sphere('upright ear',sx*.12,1.93,.89,.13,.28,.13,zebra,p,12);e.rotation.z=sx*.2;eye(p,sx*.15,1.71,1.12,.061);}
  for(let i=0;i<6;i++)sphere('upright dark mane',0,1.21+i*.1,.35+i*.068,.12,.25,.18,charcoal,p,10);
  tube('zebra tail',[[0,1.12,-.83],[.13,.90,-1.10],[.21,.55,-1.22]],.05,zebra,p,[.06,.04,.028]);sphere('tail tuft',.21,.53,-1.22,.10,.25,.10,charcoal,p,10);
 });
 return animals;
}
