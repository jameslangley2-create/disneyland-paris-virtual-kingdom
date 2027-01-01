// Original sculpt-fused Blender hair assets. The fallback avatar never
// loads them. Studio boot requests only the required LODs; mobile downloads
// compact geometry, desktop also keeps compact peer geometry available.
// The native gzip path is optional and bounded, so an older browser or
// slow connection uses the closed authored procedural fallback.
const loaders=Object.freeze({
 classic:{desktop:()=>import('./portrait-baked-assets/classic-desktop.js?v=portrait-quality-0051'),compact:()=>import('./portrait-baked-assets/classic-compact.js?v=portrait-quality-0051')},
 curly:{desktop:()=>import('./portrait-baked-assets/curly-desktop.js?v=portrait-quality-0051'),compact:()=>import('./portrait-baked-assets/curly-compact.js?v=portrait-quality-0051')},
 long:{desktop:()=>import('./portrait-baked-assets/long-desktop.js?v=portrait-quality-0051'),compact:()=>import('./portrait-baked-assets/long-compact.js?v=portrait-quality-0051')},
 'layered waves':{desktop:()=>import('./portrait-baked-assets/layered-waves-desktop.js?v=portrait-quality-0051'),compact:()=>import('./portrait-baked-assets/layered-waves-compact.js?v=portrait-quality-0051')},
 'long curls':{desktop:()=>import('./portrait-baked-assets/long-curls-desktop.js?v=portrait-quality-0051'),compact:()=>import('./portrait-baked-assets/long-curls-compact.js?v=portrait-quality-0051')},
 bob:{desktop:()=>import('./portrait-baked-assets/bob-desktop.js?v=portrait-quality-0051'),compact:()=>import('./portrait-baked-assets/bob-compact.js?v=portrait-quality-0051')},
 'curly bob':{desktop:()=>import('./portrait-baked-assets/curly-bob-desktop.js?v=portrait-quality-0051'),compact:()=>import('./portrait-baked-assets/curly-bob-compact.js?v=portrait-quality-0051')},
 'taper fade':{desktop:()=>import('./portrait-baked-assets/taper-fade-desktop.js?v=premium-sculpt-1'),compact:()=>import('./portrait-baked-assets/taper-fade-compact.js?v=premium-sculpt-1')},
 'textured crop':{desktop:()=>import('./portrait-baked-assets/textured-crop-desktop.js?v=premium-sculpt-1'),compact:()=>import('./portrait-baked-assets/textured-crop-compact.js?v=premium-sculpt-1')},
 'slick back':{desktop:()=>import('./portrait-baked-assets/slick-back-desktop.js?v=premium-sculpt-1'),compact:()=>import('./portrait-baked-assets/slick-back-compact.js?v=premium-sculpt-1')}
});
const cache=new Map(),rawAssets=new Map(),pending=new Map();
async function prime(style,mode,load){
 const key=style+'/'+mode;
 if(rawAssets.has(key))return true;
 if(pending.has(key))return pending.get(key);
 const task=(async()=>{try{
  const {default:asset}=await load();
  const binary=atob(asset.data),bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
  const stream=new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'));
  const data=new Uint8Array(await new Response(stream).arrayBuffer());
  if(data.length!==asset.bytes)throw Error('Invalid baked asset length');
  rawAssets.set(key,{data,asset});return true;
 }catch(err){console.warn('Using procedural portrait hair fallback',style,mode,err);return false;}
 finally{pending.delete(key);}})();
 pending.set(key,task);return task;
}
export async function prepareBakedPortraits({compact=false,timeoutMs=2600}={}){
 if(typeof globalThis.DecompressionStream!=='function')return 0;
 const modes=compact?['compact']:['desktop','compact'];
 const tasks=Object.entries(loaders).flatMap(([style,load])=>modes.map(mode=>prime(style,mode,load[mode])));
 let timer;try{await Promise.race([Promise.allSettled(tasks),new Promise(r=>{timer=setTimeout(r,timeoutMs);})]);}finally{clearTimeout(timer);}
 return rawAssets.size;
}
export const hasBakedPortrait=(style,simple=false)=>rawAssets.has(style+'/'+(simple?'compact':'desktop'));
export function makeBakedPortrait(B,scene,style,simple){
 const mode=simple?'compact':'desktop',key=style+'/'+mode,loaded=rawAssets.get(key);if(!loaded)return null;
 const {asset,data:bytes}=loaded;
 let meshData=cache.get(key);
 if(!meshData){
  const n=asset.vertices,positions=new Float32Array(n*3),uvs=new Float32Array(n*2),colors=new Float32Array(n*4),indices=new Uint16Array(asset.indices);
  let off=0;
  const vInt=()=>{let k=0,s=0,b;do{b=bytes[off++];if(b===undefined||s>28)throw Error('Invalid portrait varint');k|=(b&127)<<s;s+=7;}while(b&128);return k;};
  const unzig=k=>(k&1)?-(k+1)/2:k/2;
  const prev=[0,0,0];
  for(let i=0;i<positions.length;i++){const a=i%3;prev[a]+=unzig(vInt());positions[i]=prev[a]/12000;}
  for(let i=0;i<uvs.length;i++)uvs[i]=bytes[off++]/255;
  for(let i=0;i<n;i++){const shade=bytes[off++]/225;colors[i*4]=shade*1.012;colors[i*4+1]=shade;colors[i*4+2]=shade*.992;colors[i*4+3]=1;}
  let index=0;for(let i=0;i<indices.length;i++){index+=unzig(vInt());if(index<0||index>=n)throw Error('Portrait index outside mesh');indices[i]=index;}
  if(off!==bytes.length)throw Error('Invalid portrait hair mesh '+style);
  const normals=new Float32Array(positions.length);B.VertexData.ComputeNormals(positions,indices,normals);
  meshData={positions,indices,uvs,colors,normals};cache.set(key,meshData);
 }
 const mesh=new B.Mesh('avatar-portrait-baked-'+style.replaceAll(' ','-'),scene),vd=new B.VertexData();Object.assign(vd,meshData);vd.applyToMesh(mesh);
 mesh.metadata={portraitHair:style,crown:true,hatOnly:false,bakedByBlender:true,lod:mode,assetVertices:asset.vertices};
 return mesh;
}
