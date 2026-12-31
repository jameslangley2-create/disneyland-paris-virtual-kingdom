// Standalone, bounded loader for the authored Fort Comstock mesh. Does not
// affect the live park; later game integration can reuse this import.
const finite=v=>Array.from(v).every(Number.isFinite);
export function parseGatewayGLB(bytes){
 const d=new DataView(bytes);if(d.byteLength<28||d.getUint32(0,true)!==0x46546c67||d.getUint32(4,true)!==2||d.getUint32(8,true)!==d.byteLength)throw Error("Invalid GLB");
 const len=d.getUint32(12,true),start=len+28;if(start>d.byteLength||d.getUint32(16,true)!==0x4e4f534a||d.getUint32(start-4,true)!==0x004e4942)throw Error("Invalid GLB chunks");
 const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,len)));
 const binLength=d.getUint32(start-8,true);if(start+binLength!==bytes.byteLength||doc.buffers?.length!==1||doc.meshes?.length>15)throw Error("GLB exceeds asset budget");
 function view(id){const b=doc.bufferViews?.[id];if(!b||b.buffer!==0||b.byteStride||b.byteLength<1||(b.byteOffset||0)+b.byteLength>binLength)throw Error("Unsupported view");return new Uint8Array(bytes,start+(b.byteOffset||0),b.byteLength);}
 function accessor(id,kind,components){const a=doc.accessors?.[id];if(!a||a.sparse||a.normalized||a.count<1||a.count>450000)throw Error("Unsupported accessor");const v=view(a.bufferView),T=kind==='float'?Float32Array:a.componentType===5123?Uint16Array:Uint32Array;if(kind==='float'&&a.componentType!==5126||kind==='index'&&![5123,5125].includes(a.componentType))throw Error("Unexpected data type");const offset=a.byteOffset||0,n=a.count*components*T.BYTES_PER_ELEMENT;if(offset+n>v.byteLength)throw Error("Invalid accessor bounds");return new T(v.buffer,v.byteOffset+offset,a.count*components);}
 const parts=[];
 for(const mesh of doc.meshes){for(const p of mesh.primitives){
  if(p.mode!=null&&p.mode!==4)throw Error("Expected triangulated mesh");
  const positions=accessor(p.attributes.POSITION,'float',3),normals=accessor(p.attributes.NORMAL,'float',3),uvs=accessor(p.attributes.TEXCOORD_0,'float',2),indices=accessor(p.indices,'index',1),material=doc.materials[p.material];
  if(!material?.name.startsWith("frontier-")||normals.length!==positions.length||uvs.length/2!==positions.length/3||indices.length%3||!finite(positions)||!finite(normals)||!finite(uvs)||indices.some(i=>i>=positions.length/3))throw Error("Malformed frontier mesh");
  parts.push({name:mesh.name,positions,normals,uvs,indices,material});
 }}
 const textures=(doc.images||[]).map(i=>{if(!['image/png','image/jpeg'].includes(i.mimeType)||i.uri)throw Error("Expected embedded texture");return {bytes:view(i.bufferView),mime:i.mimeType};});
 const triangleCount=parts.reduce((s,p)=>s+p.indices.length/3,0),vertexCount=parts.reduce((s,p)=>s+p.positions.length/3,0);
 if(triangleCount>95000||vertexCount>160000||bytes.byteLength>10000000)throw Error("Gateway exceeds mobile budget");
 return {parts,triangleCount,vertexCount,textures,textureDefs:doc.textures||[]};
}
async function gatewayTextureBlob(img,compact){
 const original=new Blob([img.bytes],{type:img.mime});if(!compact||typeof document==='undefined')return original;
 let temporary=null,bitmap=null;
 try{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d');if(!ctx)return original;
  if(typeof createImageBitmap==='function'){try{bitmap=await createImageBitmap(original,{resizeWidth:256,resizeHeight:256,resizeQuality:'high'});}catch{}}
  if(!bitmap){temporary=URL.createObjectURL(original);bitmap=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=temporary;});}
  ctx.drawImage(bitmap,0,0,256,256);const resized=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));return resized||original;
 }catch{return original;}finally{if(temporary)URL.revokeObjectURL(temporary);bitmap?.close?.();}
}
export async function loadGateway(B,scene,url=new URL('./fort-comstock-gateway.glb',import.meta.url),{parent=null,mirrorX=false,compact=false}={}){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);let response;try{response=await fetch(url,{signal:controller.signal});}finally{clearTimeout(timer);}if(!response.ok)throw Error('Gateway asset unavailable');const asset=parseGatewayGLB(await response.arrayBuffer()),materials=new Map(),textures=new Map(),urls=[];
 const root=new B.TransformNode('frontierland-gateway',scene);if(parent)root.parent=parent;if(mirrorX)root.scaling.x=-1;
 for(const p of asset.parts){
  let mat=materials.get(p.material.name);
  if(!mat){const def=p.material.pbrMetallicRoughness||{};mat=new B.StandardMaterial(p.material.name,scene);mat.backFaceCulling=false;const f=def.baseColorFactor||[1,1,1,1];mat.diffuseColor=new B.Color3(...f.slice(0,3).map(v=>Math.pow(v,1/2.2)));mat.specularColor.set(.07,.055,.045);mat.specularPower=40;
   if(p.material.emissiveFactor){mat.emissiveColor=new B.Color3(...p.material.emissiveFactor.map(v=>Math.min(1,v)));}
   if(def.baseColorTexture){const source=asset.textureDefs[def.baseColorTexture.index].source;let tex=textures.get(source);if(!tex){const img=asset.textures[source],uri=URL.createObjectURL(await gatewayTextureBlob(img,compact));urls.push(uri);tex=new B.Texture(uri,scene,compact,false,compact?B.Texture.BILINEAR_SAMPLINGMODE:B.Texture.TRILINEAR_SAMPLINGMODE);tex.wrapU=tex.wrapV=B.Texture.WRAP_ADDRESSMODE;tex.anisotropicFilteringLevel=compact?2:4;textures.set(source,tex);}mat.diffuseTexture=tex;}
   materials.set(p.material.name,mat);
  }
  const mesh=new B.Mesh(p.name,scene);mesh.parent=root;const data=new B.VertexData();data.positions=p.positions;data.normals=p.normals;data.uvs=p.uvs;data.indices=p.indices;data.applyToMesh(mesh);mesh.material=mat;mesh.receiveShadows=true;
 }
 await scene.whenReadyAsync();for(const uri of urls)URL.revokeObjectURL(uri);
 return {root,meshCount:asset.parts.length,triangleCount:asset.triangleCount,vertexCount:asset.vertexCount,textureCount:asset.textures.length};
}
