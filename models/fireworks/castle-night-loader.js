// Original Virtual Kingdom château, offline Blender-decimated to a 22k-tri
// distance LOD, quantized float reconstruction. One data buffer is fetched
// only when opening Fireworks, not during initial park or avatar loading.
const base=new URL('./vistas/',import.meta.url);let promise=null;
export function preloadNightCastle(){if(!promise)promise=Promise.all([fetch(new URL('castle-lod.json?v=2',base)).then(r=>{if(!r.ok)throw Error('Night castle manifest missing');return r.json();}),fetch(new URL('castle-lod.bin?v=2',base)).then(r=>{if(!r.ok)throw Error('Night castle geometry missing');return r.arrayBuffer();})]).then(([meta,buffer])=>({meta,buffer})).catch(e=>{promise=null;throw e;});return promise;}
export async function mountNightCastle(scene,{B=globalThis.BABYLON,parent,disposed=()=>false}={}){
 const {meta,buffer}=await preloadNightCastle();if(disposed()||scene.isDisposed)return null;
 if(!Array.isArray(meta.groups)||meta.groups.length>12||buffer.byteLength>1800000)throw Error('Invalid night castle geometry');
 const root=new B.TransformNode('fw-night-actual-paris-castle',scene);root.position.set(10,0,44);if(parent)root.parent=parent;let vertices=0,triangles=0;
 function take(group,key,Type){const range=group[key];if(!Array.isArray(range)||range.length!==2||range[0]<0||range[1]<0||range[0]+range[1]>buffer.byteLength||range[0]%Type.BYTES_PER_ELEMENT||range[1]%Type.BYTES_PER_ELEMENT)throw Error('Invalid night castle range');return new Type(buffer,range[0],range[1]/Type.BYTES_PER_ELEMENT);}
 try{for(const g of meta.groups){const pos=Float32Array.from(take(g,'p',Int16Array),n=>n/1024),norm=Float32Array.from(take(g,'n',Int8Array),n=>n/124),uv=Float32Array.from(take(g,'u',Int16Array),n=>n/256),color=Float32Array.from(take(g,'c',Uint8Array),n=>n/252),indices=take(g,'i',g.index32?Uint32Array:Uint16Array);if(pos.length!==g.count*3||norm.length!==pos.length||uv.length!==g.count*2||color.length!==g.count*4||indices.length!==g.triangles*3)throw Error('Invalid night castle mesh lengths');
  const m=new B.Mesh('fw-night-actual-castle-'+g.name,scene),vd=new B.VertexData();vd.positions=pos;vd.normals=norm;vd.uvs=uv;vd.colors=color;vd.indices=indices;vd.applyToMesh(m);m.parent=root;m.isPickable=false;m.hasVertexAlpha=false;m.useVertexColors=true;
  const mat=new B.StandardMaterial('fw-night-castle-lod-'+g.name,scene);mat.diffuseColor.set(1,1,1);mat.specularColor.set(.08,.07,.10);if(g.name==='gold')mat.specularColor.set(.24,.20,.11);if(g.texture){if(!/^[a-zA-Z]+\.webp$/.test(g.texture))throw Error('Invalid night texture');mat.diffuseTexture=new B.Texture(new URL(g.texture+'?v=1',base).href,scene,false,true);}
  if(g.name==='glass')mat.emissiveColor.set(.23,.13,.07);else if(g.name==='lamp')mat.emissiveColor.set(.60,.43,.18);else if(Array.isArray(g.emissive))mat.emissiveColor.set(...g.emissive);m.material=mat;vertices+=g.count;triangles+=g.triangles;
 }root.metadata={vertices,triangles,authored:true,source:'Original park castle distance LOD'};return root;}catch(e){root.dispose(false,true);throw e;}
}
