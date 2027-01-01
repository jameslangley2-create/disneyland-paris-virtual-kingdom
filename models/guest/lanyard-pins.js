// Actual selected catalogue art, not decorative placeholder gems. One tiny
// alpha texture atlas per lanyard, shared by five independently visible pins.
import {pinById,pinArtwork} from '../pins/catalogue.js?v=magic-authentic1';
import {normalizeLanyard} from '../pins/lanyard-selection.js?v=magic-authentic1';
const WIDTH=512,HEIGHT=128,TILE=96,PAD=3;
const decoded=new Map(),MAX_CACHE=72;
const validLocal=url=>{try{return new URL(url,location.href).origin===location.origin&&/^https?:$/.test(new URL(url,location.href).protocol);}catch{return false;}};
function image(src){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Pin image unavailable'));img.src=src;});}
async function loadArt(id){
 const pin=pinById(id);if(!pin)return null;
 const holder=document.createElement('div');holder.innerHTML=pinArtwork(pin,'small');
 const svg=holder.querySelector('svg'),embedded=svg?.querySelector('image'),source=embedded?.getAttribute('href')||holder.querySelector('img')?.getAttribute('src');
 // Photographed pins already have transparent art cutouts. Use the exact
 // original pin image, not the separate retail/Pinbook card surround.
 let img;
 if(source&&validLocal(source))img=await image(source);
 else if(svg){
  // The cloned SVG already belongs to the SVG namespace; XMLSerializer
  // supplies its namespace declaration. A plain duplicate xmlns attribute
  // can make some browsers reject this otherwise valid pin artwork.
  const copy=svg.cloneNode(true);copy.setAttribute('width',String(TILE));copy.setAttribute('height',String(TILE));
  copy.removeAttribute('role');copy.removeAttribute('aria-label');
  const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml'}));
  try{img=await image(url);}finally{URL.revokeObjectURL(url);}
 }else return null;
 const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;if(!w||!h)return null;
 const canvas=document.createElement('canvas');canvas.width=TILE;canvas.height=TILE;const c=canvas.getContext('2d');if(!c)return null;
 const size=Math.min((TILE-PAD*2)/w,(TILE-PAD*2)/h);
 c.drawImage(img,(TILE-w*size)/2,(TILE-h*size)/2,w*size,h*size);
 return canvas;
}
function cachedArt(id){
 if(decoded.has(id)){const a=decoded.get(id);decoded.delete(id);decoded.set(id,a);return a;}
 const promise=loadArt(id).catch(()=>null);
 decoded.set(id,promise);if(decoded.size>MAX_CACHE)decoded.delete(decoded.keys().next().value);
 // A transient asset failure is retryable, never rendered as a fake pin.
 promise.then(result=>{if(!result&&decoded.get(id)===promise)decoded.delete(id);});
 return promise;
}
export function buildLanyardPins({B,scene,parent,positions,simple=false}){
 let seq=0,current=[],disposed=false,texture=null,material=null,planes=[],retryTimer=null,retries=0;
 function init(){
  if(texture)return true;
  if(typeof document==='undefined'||typeof Image==='undefined')return false;
  try{
   texture=new B.DynamicTexture('collector-pin-atlas',{width:WIDTH,height:HEIGHT},scene,false,B.Texture.BILINEAR_SAMPLINGMODE);
   texture.hasAlpha=true;texture.wrapU=B.Texture.CLAMP_ADDRESSMODE;texture.wrapV=B.Texture.CLAMP_ADDRESSMODE;
   material=new B.StandardMaterial('collector-pin-art',scene);material.diffuseTexture=texture;material.useAlphaFromDiffuseTexture=true;material.backFaceCulling=false;material.specularColor=new B.Color3(.16,.13,.08);material.specularPower=70;material.emissiveColor=new B.Color3(.38,.38,.38);material.transparencyMode=B.Material.MATERIAL_ALPHATESTANDBLEND;
   planes=positions.map(({x,y,z,size,angle=0},i)=>{
    const mesh=B.MeshBuilder.CreatePlane('collector-favorite-pin-'+(i+1),{size,sideOrientation:B.Mesh.FRONTSIDE},scene);
    mesh.parent=parent;mesh.position.set(x,y,z);mesh.rotation.y=Math.PI+angle;mesh.material=material;mesh.isPickable=false;
    const uv=mesh.getVerticesData(B.VertexBuffer.UVKind),u0=(i*TILE+.5)/WIDTH,u1=((i+1)*TILE-.5)/WIDTH,v0=.5/HEIGHT,v1=(TILE-.5)/HEIGHT;
    for(let j=0;j<uv.length;j+=2){uv[j]=u0+(u1-u0)*uv[j];uv[j+1]=v0+(v1-v0)*uv[j+1];}
    mesh.setVerticesData(B.VertexBuffer.UVKind,uv,true);mesh.setEnabled(false);return mesh;
   });
   return true;
  }catch(error){dispose();return false;}
 }
 function set(ids,retrying=false){
  if(disposed)return;
  const next=normalizeLanyard(ids,'favorites');
  if(!retrying&&next.length===current.length&&next.every((id,i)=>id===current[i]))return;
  if(!retrying){clearTimeout(retryTimer);retryTimer=null;retries=0;}
  current=next;const generation=++seq;
  for(const p of planes)p.setEnabled(false);
  if(!next.length||!init())return;
  const c=texture.getContext();c.clearRect(0,0,WIDTH,HEIGHT);
  Promise.all(next.map(cachedArt)).then(art=>{
   if(disposed||scene.isDisposed||parent.isDisposed?.()||generation!==seq)return;
   c.clearRect(0,0,WIDTH,HEIGHT);
   for(let i=0;i<art.length;i++)if(art[i])c.drawImage(art[i],i*TILE,HEIGHT-TILE,TILE,TILE);
   texture.update(true);
   for(let i=0;i<planes.length;i++)planes[i].setEnabled(!!art[i]);
   if(art.some(a=>!a)&&retries++<1)retryTimer=setTimeout(()=>{if(!disposed&&!scene.isDisposed&&generation===seq)set(current,true);},2200);
  }).catch(()=>{});
 }
 function dispose(){
  if(disposed)return;disposed=true;seq++;clearTimeout(retryTimer);retryTimer=null;
  for(const p of planes)try{p.dispose(false,false);}catch{}planes=[];
  try{material?.dispose(false,false);}catch{}try{texture?.dispose();}catch{}material=texture=null;
 }
 return {set,dispose,getSelected:()=>[...current]};
}
