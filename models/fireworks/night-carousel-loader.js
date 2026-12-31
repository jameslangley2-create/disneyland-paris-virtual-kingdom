// Distance LOD of Virtual Kingdom's own authored Lancelot carousel. The
// fixed roof and the rotating inner decorated turntable remain separate.
const base=new URL('./vistas/',import.meta.url);let promise=null;
export function preloadNightCarousel(){if(!promise)promise=Promise.all([fetch(new URL('carousel-lod.json?v=1',base)).then(r=>{if(!r.ok)throw Error('Night carousel manifest missing');return r.json();}),fetch(new URL('carousel-lod.bin?v=1',base)).then(r=>{if(!r.ok)throw Error('Night carousel geometry missing');return r.arrayBuffer();})]).then(([meta,buffer])=>({meta,buffer})).catch(e=>{promise=null;throw e;});return promise;}
export async function mountNightCarousel(scene,{B=globalThis.BABYLON,parent,disposed=()=>false,compact=false}={}){
 const {meta,buffer}=await preloadNightCarousel();if(disposed()||scene.isDisposed)return null;
 if(!Array.isArray(meta.groups)||meta.groups.length!==6||buffer.byteLength>500000)throw Error('Invalid night carousel geometry');
 const root=new B.TransformNode('fw-night-authored-lancelot',scene),rotor=new B.TransformNode('fw-night-lancelot-turntable',scene);rotor.parent=root;root.position.set(-7,.10,29);root.scaling.setAll(1.12);root.rotation.y=Math.PI;root.parent=parent||null;
 let vertices=0,triangles=0;
 function take(g,key,Type){const range=g[key];if(!Array.isArray(range)||range.length!==2||range[0]<0||range[1]<0||range[0]+range[1]>buffer.byteLength||range[0]%Type.BYTES_PER_ELEMENT||range[1]%Type.BYTES_PER_ELEMENT)throw Error('Invalid night carousel range');return new Type(buffer,range[0],range[1]/Type.BYTES_PER_ELEMENT);}
 try{for(const g of meta.groups){const pos=Float32Array.from(take(g,'p',Int16Array),n=>n/1024),norm=Float32Array.from(take(g,'n',Int8Array),n=>n/124),uv=Float32Array.from(take(g,'u',Int16Array),n=>n/256),colors=Float32Array.from(take(g,'c',Uint8Array),n=>n/252),indices=take(g,'i',g.index32?Uint32Array:Uint16Array);
 if(pos.length!==g.count*3||norm.length!==pos.length||uv.length!==g.count*2||colors.length!==g.count*4||indices.length!==g.triangles*3)throw Error('Invalid night carousel mesh lengths');
 const mesh=new B.Mesh('fw-night-lancelot-'+g.name,scene),vd=new B.VertexData();vd.positions=pos;vd.normals=norm;vd.uvs=uv;vd.colors=colors;vd.indices=indices;vd.applyToMesh(mesh);mesh.parent=g.moving?rotor:root;mesh.isPickable=false;mesh.hasVertexAlpha=false;mesh.useVertexColors=true;const mat=new B.StandardMaterial('fw-night-lancelot-'+g.name,scene);mat.diffuseColor.set(1,1,1);mat.specularColor.set(.13,.10,.06);mat.backFaceCulling=false;if(Array.isArray(g.emissive))mat.emissiveColor.set(...g.emissive);
 if(g.texture){if(!['banner-sign.webp','fascia-art.webp'].includes(g.texture))throw Error('Invalid night carousel texture');mat.diffuseTexture=new B.Texture(new URL(g.texture+'?v=1',base).href,scene,false,true);mat.diffuseTexture.uScale=g.uScale||1;mat.emissiveColor.set(.16,.12,.06);}
 mesh.material=mat;vertices+=g.count;triangles+=g.triangles;
 }root.metadata={vertices,triangles,authored:true,source:'Original Lancelot distance LOD (rotating turntable)'};return {root,rotor};}catch(error){root.dispose(false,true);throw error;}
}
