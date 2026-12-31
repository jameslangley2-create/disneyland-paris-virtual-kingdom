// Material-batched Blender GLB mesh library. Imported asynchronously with the
// existing procedural geometry retained until an entire replacement is ready.
// No third-party loaders, textures or downloaded reference art are required.
export const bespokeAssets=Object.freeze({
 lantern:'victorian-lantern.glb',bench:'victorian-bench.glb',bandstand:'town-square-bandstand.glb',station:'main-street-station.glb',caseysFacade:'caseys/caseys-hero-facade.glb',caseysCanopy:'caseys/caseys-hero-canopy.glb'
});
const cache=new Map();
const allowed=new Set(['iron','iron-edge','bronze','brass','glass','glass-edge','stone','stone-shadow','ivory','cream','roof-0','roof-1','roof-2','roof-dark','wood','wood-light','wood-dark','enamel','station-sand','station-sand-dark','station-burgundy','station-slate','station-slate-light','stained-blue','stained-teal','stained-rose','stained-honey','stained-dark','casey-siding','casey-ivory','casey-cream','casey-shadow','casey-red','casey-wine','casey-teal','casey-glazing','casey-dark','casey-gold','casey-amber','casey-slate0','casey-slate1','casey-slate2','casey-shingle0','casey-shingle1','casey-shingle2']);
const finite=v=>Array.from(v).every(Number.isFinite);
export function decodeBespokeGLB(bytes){
 const v=new DataView(bytes);
 if(v.byteLength<28||v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==v.byteLength)throw Error('Invalid bespoke GLB header');
 const len=v.getUint32(12,true),base=28+len;
 if(base>v.byteLength||v.getUint32(16,true)!==0x4e4f534a||v.getUint32(24+len,true)!==0x004e4942)throw Error('Invalid GLB chunks');
 const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,len)));
 const binlen=v.getUint32(20+len,true);
 if(base+binlen>v.byteLength||!doc.meshes?.length)throw Error('No mesh content');
 function read(id,type,width){
  const a=doc.accessors[id],b=doc.bufferViews[a?.bufferView];
  if(!a||!b||b.buffer!==0||b.byteStride||a.sparse||a.normalized)throw Error('Unexpected accessor');
  const T=type==='float'?Float32Array:a.componentType===5123?Uint16Array:Uint32Array;
  if(type==='float'&&a.componentType!==5126||type==='index'&&![5123,5125].includes(a.componentType))throw Error('Unexpected component type');
  const offset=(b.byteOffset||0)+(a.byteOffset||0),size=a.count*width*T.BYTES_PER_ELEMENT;
  if(offset<0||size<=0||offset+size>binlen||size>20_000_000)throw Error('Invalid buffer range');
  return new T(bytes,base+offset,a.count*width);
 }
 const parts=[];
 for(const mesh of doc.meshes){
  if(mesh.primitives.length!==1)throw Error('Expected single material per mesh');
  const p=mesh.primitives[0],material=doc.materials[p.material],key=material?.name,finish=material?.pbrMetallicRoughness;
  if(!allowed.has(key)||!finish||p.mode!==undefined&&p.mode!==4)throw Error('Unexpected material or primitive');
  const positions=read(p.attributes.POSITION,'float',3),normals=read(p.attributes.NORMAL,'float',3),indices=read(p.indices,'index',1);
  if(normals.length!==positions.length||indices.length%3||positions.length%3||!finite(positions)||!finite(normals)||indices.some(i=>i>=positions.length/3))throw Error('Malformed mesh');
  parts.push({key,positions,normals,indices,color:finish.baseColorFactor?.slice(0,3)||[1,1,1],metal:finish.metallicFactor??0,rough:finish.roughnessFactor??.5,emissive:material.emissiveFactor||[0,0,0]});
 }
 return parts;
}
export function prepareBespokeAsset(kind){
 if(!bespokeAssets[kind])return Promise.resolve(null);
 if(cache.has(kind))return cache.get(kind);
 const request=(async()=>{
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
  try{
   const res=await fetch(new URL('./'+bespokeAssets[kind]+(kind==='station'?'?v=2':'?v=1'),import.meta.url),{signal:controller.signal});
   if(!res.ok)throw Error('Asset HTTP '+res.status);
   return decodeBespokeGLB(await res.arrayBuffer());
  }catch(e){console.warn('Bespoke '+kind+' unavailable; retaining original model',e.message);return null;}
  finally{clearTimeout(timer);}
 })();
 cache.set(kind,request);return request;
}
export function prepareBespokeAssets(){for(const key of Object.keys(bespokeAssets))if(!key.startsWith('caseys'))prepareBespokeAsset(key);}
function gamma(n){return n<=.0031308?Math.max(0,n)*12.92:1.055*Math.pow(n,1/2.4)-.055;}
const materialCache=new WeakMap();
function finishMaterial(scene,part){
 let materials=materialCache.get(scene);if(!materials){materials=new Map();materialCache.set(scene,materials);}
 if(materials.has(part.key))return materials.get(part.key);
 const B=BABYLON,material=new B.StandardMaterial('bespoke-finish-'+part.key,scene);
 material.diffuseColor=new B.Color3(...part.color.map(gamma));const shine=.04+part.metal*.42+(1-part.rough)*.09;
 material.specularColor.set(shine,shine,shine);material.specularPower=18+(1-part.rough)*65;
 if(part.key.startsWith('stained-')){material.backFaceCulling=false;material.emissiveColor=material.diffuseColor.scale(.085);material.specularPower=60;}
 if(part.key==='glass'){material.emissiveColor.set(.27,.17,.07);material.specularPower=80;}
 if(part.key.startsWith('casey-'))material.backFaceCulling=false;
 if(part.key==='casey-amber'){material.emissiveColor.set(.38,.27,.12);material.specularPower=78;}
 if(part.key==='casey-glazing'){material.specularColor.set(.27,.32,.34);material.specularPower=78;material.emissiveColor.set(.06,.085,.092);}
 if(part.key.startsWith('casey-')&&typeof document!=='undefined'){
  // Four small, shared original finish textures for the bespoke Paris hero.
  // Geometry supplies actual siding courses/shingles and relief; this is
  // micro-surface variation, not a fake building image or extra lighting.
  const kind=part.key==='casey-glazing'?'glass':part.key.includes('slate')||part.key.includes('shingle')?'roof':part.key==='casey-siding'?'siding':part.key==='casey-ivory'||part.key==='casey-cream'||part.key==='casey-shadow'?'trim':null;
  if(kind){const key='__caseys-'+kind;let tex=materials.get(key);if(!tex){const n=kind==='glass'?128:256;tex=new B.DynamicTexture('caseys-hero-'+kind,n,scene,true);const c=tex.getContext();c.fillStyle='#eee9de';c.fillRect(0,0,n,n);let seed=7342;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   if(kind==='glass'){const g=c.createLinearGradient(0,0,n,n);g.addColorStop(0,'#f6faf9');g.addColorStop(.36,'#9ab7bf');g.addColorStop(.75,'#c8d7d9');g.addColorStop(1,'#8ba2ac');c.fillStyle=g;c.fillRect(0,0,n,n);c.fillStyle='#ffffff33';c.beginPath();c.moveTo(n*.18,0);c.lineTo(n*.29,0);c.lineTo(n*.08,n);c.lineTo(0,n);c.fill();}
   else{for(let i=0;i<1100;i++){const l=Math.round(165+rand()*85);c.fillStyle='rgba('+l+','+l+','+(l-5)+',0.12)';c.fillRect(rand()*n,rand()*n,.7+rand()*2,.7+rand()*2);}if(kind==='siding')for(let i=0;i<48;i++){const y=rand()*n;c.strokeStyle='#b3a28e20';c.beginPath();c.moveTo(rand()*20,y);c.lineTo(n-rand()*20,y+rand()*2);c.stroke();}if(kind==='roof')for(let i=0;i<60;i++){const x=rand()*n;c.fillStyle='#aaa29424';c.fillRect(x,rand()*n,.8,4+rand()*12);}}
   tex.update();tex.wrapU=tex.wrapV=B.Texture.WRAP_ADDRESSMODE;tex.anisotropicFilteringLevel=2;materials.set(key,tex);}
   material.diffuseTexture=tex;
  }
 }
 if(part.key.startsWith('wood')){
  // Original subtle wood-grain finish; not a stock photograph. Use local UVs
  // so repeated benches have coherent grain direction and believable scale.
  if(typeof document!=='undefined'){
   const key='__wood-grain';let tex=materials.get(key);
   if(!tex){tex=new B.DynamicTexture('bespoke-oak-grain',{width:512,height:128},scene,true);const c=tex.getContext();c.fillStyle='#e4d5bb';c.fillRect(0,0,512,128);
    let seed=103;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<90;i++){let y=rnd()*128;let a=.035+rnd()*.15;c.strokeStyle=i%3?'rgba(75,48,25,'+a+')':'rgba(255,245,216,'+(a*.8)+')';c.lineWidth=.5+rnd()*1.5;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(160,y+(rnd()-.5)*10,355,y+(rnd()-.5)*8,512,y);c.stroke();}
    tex.update();tex.wrapU=tex.wrapV=B.Texture.WRAP_ADDRESSMODE;tex.anisotropicFilteringLevel=4;materials.set(key,tex);
   }
   material.diffuseTexture=tex;
  }
 }
 materials.set(part.key,material);return material;
}
// Bakes one combined mesh per finish in the original game's coordinates.
// glTF is right-handed; flip triangle winding for Babylon left-handed faces,
// but keep author-exported vertex normals (including hard bevel edges).
export function buildBespokeMeshes(scene,parent,kind,parts,placements,shadows){
 const B=BABYLON,made=[];
 try{
  for(const p of parts){
   const positions=[],normals=[],indices=[],uvs=[];let base=0;
   for(const place of placements){
    const [sx,sy,sz]=place.scale||[1,1,1],c=Math.cos(place.yaw||0),s=Math.sin(place.yaw||0),dy=place.y||0;
    for(let i=0;i<p.positions.length;i+=3){
     const x=p.positions[i]*sx,y=p.positions[i+1]*sy,z=p.positions[i+2]*sz;
     positions.push(place.x+c*x+s*z,dy+y,place.z-s*x+c*z);
     const nx=p.normals[i]/sx,ny=p.normals[i+1]/sy,nz=p.normals[i+2]/sz,n=Math.hypot(nx,ny,nz)||1;
     normals.push((c*nx+s*nz)/n,ny/n,(-s*nx+c*nz)/n);
     // Wood grain follows slat length, including vertical backrest surfaces.
     uvs.push(p.positions[i]/2.5,(Math.abs(ny)>.65?p.positions[i+2]:p.positions[i+1])*3);
    }
    for(let i=0;i<p.indices.length;i+=3)indices.push(base+p.indices[i],base+p.indices[i+2],base+p.indices[i+1]);
    base+=p.positions.length/3;
   }
   const mesh=new B.Mesh('bespoke-'+kind+'-'+p.key,scene),data=new B.VertexData();
   made.push(mesh);data.positions=positions;data.normals=normals;data.indices=indices;data.uvs=uvs;data.applyToMesh(mesh);
   mesh.material=finishMaterial(scene,p);mesh.parent=parent;mesh.isPickable=false;mesh.receiveShadows=true;
   mesh.setEnabled(false);mesh.metadata={asset:kind,blenderAuthored:true,instances:placements.length};
  }
  for(const mesh of made){mesh.setEnabled(true);if(shadows&&!mesh.name.includes('glass'))shadows.addShadowCaster(mesh);mesh.freezeWorldMatrix();}
  return made;
 }catch(e){for(const m of made)m.dispose(false,false);throw e;}
}
export function installBespokeAsset(scene,parent,kind,placements,fallback,shadows){
 return prepareBespokeAsset(kind).then(parts=>{
  if(!parts||scene.isDisposed||parent?.isDisposed?.())return false;
  try{
   const meshes=buildBespokeMeshes(scene,parent,kind,parts,placements,shadows);
   for(const m of fallback){shadows?.removeShadowCaster?.(m);m.dispose(false,false);}
   parent.metadata={...parent.metadata,bespoke:[...(parent.metadata?.bespoke||[]),{kind,parts:meshes.length,instances:placements.length}]};
   return true;
  }catch(e){console.warn('Bespoke model could not be installed',kind,e.message);return false;}
 });
}
