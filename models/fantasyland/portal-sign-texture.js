import {zonePaintTexture} from './memory-tier.js?v=1';
// Portal signs must never prevent the entire streamed park zone opening.
// Normally use authored Canvas2D lettering; if unavailable, use a tiny
// procedural pixel-letter RawTexture (no browser canvas context required).
const GLYPHS={
 A:['01110','10001','10001','11111','10001','10001','10001'],B:['11110','10001','10001','11110','10001','10001','11110'],C:['01111','10000','10000','10000','10000','10000','01111'],D:['11110','10001','10001','10001','10001','10001','11110'],
 E:['11111','10000','10000','11110','10000','10000','11111'],F:['11111','10000','10000','11110','10000','10000','10000'],G:['01111','10000','10000','10111','10001','10001','01111'],H:['10001','10001','10001','11111','10001','10001','10001'],
 I:['111','010','010','010','010','010','111'],J:['00111','00010','00010','00010','10010','10010','01100'],K:['10001','10010','10100','11000','10100','10010','10001'],L:['10000','10000','10000','10000','10000','10000','11111'],
 M:['10001','11011','10101','10101','10001','10001','10001'],N:['10001','11001','10101','10011','10001','10001','10001'],O:['01110','10001','10001','10001','10001','10001','01110'],P:['11110','10001','10001','11110','10000','10000','10000'],
 Q:['01110','10001','10001','10001','10101','10010','01101'],R:['11110','10001','10001','11110','10100','10010','10001'],S:['01111','10000','10000','01110','00001','00001','11110'],T:['11111','00100','00100','00100','00100','00100','00100'],
 U:['10001','10001','10001','10001','10001','10001','01110'],V:['10001','10001','10001','10001','10001','01010','00100'],W:['10001','10001','10001','10101','10101','10101','01010'],X:['10001','10001','01010','00100','01010','10001','10001'],
 Y:['10001','10001','01010','00100','00100','00100','00100'],Z:['11111','00001','00010','00100','01000','10000','11111'],
 '0':['01110','10001','10011','10101','11001','10001','01110'],'1':['010','110','010','010','010','010','111'],'2':['01110','10001','00001','00010','00100','01000','11111'],'3':['11110','00001','00001','01110','00001','00001','11110'],
 '4':['00010','00110','01010','10010','11111','00010','00010'],'5':['11111','10000','10000','11110','00001','00001','11110'],'6':['01110','10000','10000','11110','10001','10001','01110'],'7':['11111','00001','00010','00100','01000','01000','01000'],'8':['01110','10001','10001','01110','10001','10001','01110'],'9':['01110','10001','10001','01111','00001','00001','01110'],
 '-':['000','000','000','111','000','000','000'],' ':['000','000','000','000','000','000','000']
};
export function safePortalCanvasTexture(scene,name,w,h,draw,lowMemory=false){
 let t=null;
 try{if(lowMemory)return zonePaintTexture(scene,name,w,h,draw,true);t=new BABYLON.DynamicTexture(name,{width:w,height:h},scene,true);const c=t.getContext();if(!c)throw Error('2D canvas unavailable');draw(c,w,h);t.update();t.anisotropicFilteringLevel=4;return t;}
 catch{t?.dispose?.();return null;}
}
export function rawPortalLabel(scene,name,lines,{background=[29,58,67],foreground=[248,223,157],border=[222,180,104]}={}){
 // Every fallback sign is very small and CPU-drawn. 512×128, nearest
 // filter; no dependency on any external image, font or text API.
 try{
  const B=BABYLON,W=512,H=128,data=new Uint8Array(W*H*4);
  function rect(x,y,w,h,color){for(let Y=Math.max(0,y);Y<Math.min(H,y+h);Y++)for(let X=Math.max(0,x);X<Math.min(W,x+w);X++){const i=(Y*W+X)*4;data[i]=color[0];data[i+1]=color[1];data[i+2]=color[2];data[i+3]=255;}}
  rect(0,0,W,H,background);rect(5,5,W-10,3,border);rect(5,H-8,W-10,3,border);rect(5,5,3,H-10,border);rect(W-8,5,3,H-10,border);
  const clean=lines.slice(0,2).map(s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9 -]/g,' ').slice(0,42));
  clean.forEach((str,i)=>{
   const glyphs=[...str].map(c=>GLYPHS[c]||GLYPHS[' ']),units=glyphs.reduce((n,g)=>n+g[0].length+1,0)-1,scale=Math.max(1,Math.min(i===0?6:4,Math.floor((W-28)/Math.max(1,units))));
   let x=Math.floor((W-units*scale)/2),y=clean.length===1?Math.floor((H-7*scale)/2):(i===0?16:80);
   for(const g of glyphs){for(let row=0;row<7;row++)for(let col=0;col<g[row].length;col++)if(g[row][col]==='1')rect(x+col*scale,y+row*scale,scale,scale,foreground);x+=(g[0].length+1)*scale;}
  });
  const t=B.RawTexture.CreateRGBATexture(data,W,H,scene,false,true,B.Texture.NEAREST_SAMPLINGMODE);t.name=name+'-raw-fallback';return t;
 }catch{return null;}
}
export const portalLettering=(scene,name,w,h,draw,lines,options)=>safePortalCanvasTexture(scene,name,w,h,draw,!!options?.lowMemory)||rawPortalLabel(scene,name,lines,options);
