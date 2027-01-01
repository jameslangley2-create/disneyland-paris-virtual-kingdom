// Deterministic collision/road sampling from the exact local GLB. This
// intentionally parses only selected triangle primitives; Babylon renders
// the full embedded file using its ordinary glTF loader. No remote URIs.
const identity=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const multiply=(a,b)=>Array.from({length:16},(_,i)=>{const r=i%4,c=i>>2;return a[r]*b[c*4]+a[r+4]*b[c*4+1]+a[r+8]*b[c*4+2]+a[r+12]*b[c*4+3];});
const transform=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];
function nodeMatrix(n){
 if(n.matrix){if(n.matrix.length!==16||n.matrix.some(v=>!Number.isFinite(v)))throw Error('Invalid GLB node matrix');return n.matrix;}
 const t=n.translation||[0,0,0],s=n.scale||[1,1,1],q=n.rotation||[0,0,0,1];if(t.length!==3||s.length!==3||q.length!==4||[...t,...s,...q].some(x=>!Number.isFinite(x)))throw Error('Invalid GLB node transform');
 const len=Math.hypot(...q);if(len<1e-9)throw Error('Invalid node quaternion');const [x,y,z,w]=q.map(v=>v/len);
 return [(1-2*(y*y+z*z))*s[0],2*(x*y+z*w)*s[0],2*(x*z-y*w)*s[0],0,
  2*(x*y-z*w)*s[1],(1-2*(x*x+z*z))*s[1],2*(y*z+x*w)*s[1],0,
  2*(x*z+y*w)*s[2],2*(y*z-x*w)*s[2],(1-2*(x*x+y*y))*s[2],0,t[0],t[1],t[2],1];
}
export function parseEmbeddedGLB(bytes){
 const b=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);if(b.byteLength<32||b.byteLength>128*1024*1024)throw Error('Invalid local GLB size');
 const d=new DataView(b.buffer,b.byteOffset,b.byteLength);if(d.getUint32(0,true)!==0x46546c67||d.getUint32(4,true)!==2||d.getUint32(8,true)!==b.byteLength)throw Error('Invalid GLB header');
 let doc=null,bin=null,off=12;
 while(off+8<=b.byteLength){const size=d.getUint32(off,true),tag=d.getUint32(off+4,true);off+=8;if(size%4||off+size>b.byteLength)throw Error('Invalid GLB chunk bounds');
  if(tag===0x4e4f534a){if(doc)throw Error('Duplicate GLB JSON');doc=JSON.parse(new TextDecoder().decode(b.subarray(off,off+size)));}else if(tag===0x004e4942){if(bin)throw Error('Duplicate GLB BIN');bin=new DataView(b.buffer,b.byteOffset+off,size);}off+=size;
 }
 if(off!==b.byteLength||!doc||!bin||doc.asset?.version!=='2.0')throw Error('GLB must contain embedded glTF2 JSON and BIN');
 if(doc.buffers?.length!==1||doc.buffers[0].uri||doc.buffers[0].byteLength>bin.byteLength||doc.images?.some(i=>i.uri!==undefined))throw Error('Only embedded local geometry and textures; no external URLs');
 const denied=['KHR_draco_mesh_compression','EXT_meshopt_compression','KHR_texture_basisu','EXT_texture_webp'];if(doc.extensionsRequired?.some(x=>denied.includes(x))||doc.extensionsUsed?.some(x=>denied.includes(x)))throw Error('Collision accessors must be uncompressed');
 return {doc,bin};
}
function readAccessor(doc,bin,index,kind){
 const a=doc.accessors?.[index],v=doc.bufferViews?.[a?.bufferView];if(!a||!v||v.buffer!==0||a.sparse||a.type!==kind||!Number.isSafeInteger(a.count)||a.count<1||a.count>1500000)throw Error('Unsupported road geometry accessor');
 const components=kind==='VEC3'?3:1,sizes={5126:4,5125:4,5123:2,5121:1},size=sizes[a.componentType];
 if(!size||kind==='VEC3'&&a.componentType!==5126||kind==='SCALAR'&&a.componentType===5126)throw Error('Wrong collision component type');
 const stride=v.byteStride||components*size,base=(v.byteOffset||0)+(a.byteOffset||0);
 if(!Number.isSafeInteger(stride)||stride<components*size||!Number.isSafeInteger(base)||base<0||base+(a.count-1)*stride+components*size>bin.byteLength||((a.byteOffset||0)+(a.count-1)*stride+components*size)>v.byteLength)throw Error('Collision accessor outside buffer');
 const out=new Array(a.count);for(let i=0;i<a.count;i++){const o=base+i*stride;if(kind==='VEC3'){out[i]=[bin.getFloat32(o,true),bin.getFloat32(o+4,true),bin.getFloat32(o+8,true)];if(out[i].some(x=>!Number.isFinite(x)))throw Error('Nonfinite road vertex');}else out[i]=a.componentType===5125?bin.getUint32(o,true):a.componentType===5123?bin.getUint16(o,true):bin.getUint8(o);}
 return out;
}
export function buildRoadSurface(bytes,roadNodes,{cellSize=6}={}){
 if(!Array.isArray(roadNodes)||!roadNodes.length||roadNodes.length>128||roadNodes.some(n=>typeof n!=='string'||!n.trim()||n.length>150)||new Set(roadNodes).size!==roadNodes.length)throw Error('Explicit reviewed road node names required');
 const {doc,bin}=parseEmbeddedGLB(bytes),triangles=[],found=new Set(),seen=new Set(),grid=new Map();
 const addTri=(a,b,c)=>{
  const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...normal);
  if(len<1e-9||Math.abs(normal[1])/len<.25)return; // ignore steep walls
  const det=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(det)<1e-9)return;
  if(triangles.length>=400000)throw Error('Road triangle budget exceeded');
  const ix0=Math.floor(Math.min(a[0],b[0],c[0])/cellSize),ix1=Math.floor(Math.max(a[0],b[0],c[0])/cellSize),iz0=Math.floor(Math.min(a[2],b[2],c[2])/cellSize),iz1=Math.floor(Math.max(a[2],b[2],c[2])/cellSize);
  if((ix1-ix0+1)*(iz1-iz0+1)>4096)throw Error('Collision triangle spans too many grid cells');
  const tri={a,b,c,det};triangles.push(tri);for(let x=ix0;x<=ix1;x++)for(let z=iz0;z<=iz1;z++){let key=x+','+z;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(tri);}
 };
 function walk(i,parent,stack){
  if(!Number.isSafeInteger(i)||i<0||i>=doc.nodes?.length||stack.has(i)||seen.has(i))throw Error('Ambiguous GLB scene hierarchy');seen.add(i);const n=doc.nodes[i],world=multiply(parent,nodeMatrix(n)),next=new Set(stack).add(i);
  if(roadNodes.includes(n.name)){if(found.has(n.name)||!Number.isSafeInteger(n.mesh)||n.skin!==undefined)throw Error('Road node must be a unique static mesh');found.add(n.name);
   for(const primitive of doc.meshes?.[n.mesh]?.primitives||[]){if((primitive.mode??4)!==4||primitive.targets?.length||primitive.extensions?.KHR_draco_mesh_compression)throw Error('Road requires static triangle primitives');const local=readAccessor(doc,bin,primitive.attributes?.POSITION,'VEC3'),verts=local.map(p=>{const q=transform(world,p);return [-q[0],q[1],q[2]];}); // same LH as Babylon loader
    const indices=primitive.indices===undefined?Array.from({length:verts.length},(_,k)=>k):readAccessor(doc,bin,primitive.indices,'SCALAR');if(indices.length%3||indices.some(j=>j<0||j>=verts.length))throw Error('Invalid road indices');
    for(let j=0;j<indices.length;j+=3)addTri(verts[indices[j]],verts[indices[j+1]],verts[indices[j+2]]);
   }
  }for(const child of n.children||[])walk(child,world,next);
 }
 const root=doc.scenes?.[doc.scene??0];if(!root)throw Error('Missing GLB default scene');for(const n of root.nodes||[])walk(n,identity(),new Set());
 if(found.size!==roadNodes.length||!triangles.length)throw Error('Reviewed road mesh missing or no usable road triangles');
 function query(x,z,expectedY,maxDelta=Infinity){
  if(![x,z,expectedY].every(Number.isFinite))throw Error('Invalid surface probe');const key=Math.floor(x/cellSize)+','+Math.floor(z/cellSize),hits=[];
  for(const t of grid.get(key)||[]){const {a,b,c,det}=t,u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/det,v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/det,w=1-u-v;
   if(u<-.0001||v<-.0001||w<-.0001)continue;const y=u*a[1]+v*b[1]+w*c[1];if(!hits.some(h=>Math.abs(h-y)<.02))hits.push(y);
  }
  hits.sort((a,b)=>Math.abs(a-expectedY)-Math.abs(b-expectedY)||a-b);if(!hits.length||Math.abs(hits[0]-expectedY)>maxDelta)return null;
  return {y:hits[0],delta:Math.abs(hits[0]-expectedY),layers:hits.length};
 }
 return Object.freeze({query,triangles:triangles.length,cells:grid.size,roadNodes:[...found]});
}
