// Low-GPU fallback only. Transparent panorama and foreground balcony
// layers were rendered from our own live 3D meshes at full source quality.
// The 2D timing controller remains live, with true shell input, parallax,
// sky twinkle, particle bursts and a gentle colored lighting approximation.
const base=new URL('./vistas/backdrops/',import.meta.url),images=new Map();
let glowMeta=null,glowPromise=null,glowLayer=null,glowKey=null;
function preloadGlow(){if(!glowPromise)glowPromise=fetch(new URL('glows.json?v=1',base)).then(r=>{if(!r.ok)throw new Error('glow metadata unavailable');return r.json()}).then(meta=>{for(const v of ['wide','portrait'])if(!Array.isArray(meta[v])||meta[v].length!==5||meta[v].some(a=>!Array.isArray(a)||a.length>100||a.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y)||!Number.isFinite(p.r)||p.x<0||p.x>1||p.y<0||p.y>1||p.r<=0||p.r>.04)))throw new Error('invalid skyline glow data');glowMeta=meta;}).catch(()=>{});}
function glowCanvas(variant,index,w,h){if(!glowMeta){preloadGlow();return null;}const key=variant+'-'+index+'-'+w+'-'+h;if(key===glowKey)return glowLayer;const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');if(!ctx)return null;ctx.globalCompositeOperation='screen';for(const p of glowMeta[variant][index]){const x=p.x*w,y=p.y*h,r=Math.max(2.5,p.r*Math.min(w,h)*1.5),g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#ffeebd65');g.addColorStop(.3,'#ffcf7a30');g.addColorStop(1,'#ffb75b00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);}glowKey=key;glowLayer=c;return c;}
const variantFor=(w,h)=>w/h<1.02?'portrait':'wide';
function load(variant,id){
 const key=variant+'-'+id;
 if(!images.has(key)){const img=new Image();img.decoding='async';img.src=new URL(key+'.webp?v=2',base).href;images.set(key,img);}
 return images.get(key);
}
const ready=img=>img?.complete&&img.naturalWidth>0;
export function preloadCachedNightBackdrops(w,h){
 try{preloadGlow();const variant=variantFor(Math.max(1,w),Math.max(1,h));for(let i=0;i<5;i++)load(variant,i);load(variant,'balcony');}catch{}
}
function drawFlash(ctx,w,h,time,bursts,reduced){
 if(reduced)return;const b=bursts.filter(b=>b.grade?.points>0&&time-(b.wallNow??b.now)>=0&&time-(b.wallNow??b.now)<1050).at(-1);if(!b)return;
 const age=(time-(b.wallNow??b.now))/1050,col=b.color||'#a5c9ff',x=w*.28+b.x*.44,y=h*.80,r=Math.max(w*.62,h*.38),g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col+'60');g.addColorStop(.45,col+'24');g.addColorStop(1,col+'00');ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.48*Math.pow(1-age,1.3);ctx.fillStyle=g;ctx.fillRect(0,h*.43,w,h*.57);ctx.restore();
}
export function drawCachedNightBackdrop(ctx,w,h,index,time,bursts,reduced){
 const variant=variantFor(w,h),scape=load(variant,index),frame=index===4?load(variant,'balcony'):null;if(!ready(scape)||(frame&&!ready(frame)))return false;
 const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#050c28');g.addColorStop(.56,'#111c42');g.addColorStop(.72,'#282c56');g.addColorStop(.90,'#403251');g.addColorStop(1,'#523756');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 // A separate drift layer makes the faint night haze and skyline move
 // independently of the anchored carved balcony, without moving targets.
 const hazeX=w*(.43+(reduced?0:.12*Math.sin(time*.00013+index))),hazeY=h*.42,rad=Math.max(w,h)*.56;
 const haze=ctx.createRadialGradient(hazeX,hazeY,0,hazeX,hazeY,rad);haze.addColorStop(0,'#7c89bd14');haze.addColorStop(.46,'#596fa30a');haze.addColorStop(1,'#6f7eac00');ctx.fillStyle=haze;ctx.fillRect(0,0,w,h);
 const drift=reduced?0:Math.sin(time*.00030+index*.72)*Math.min(4.5,w*.009),rise=reduced?0:Math.cos(time*.00021+index)*Math.min(2.1,h*.003);
 ctx.drawImage(scape,-w*.012+drift,-h*.012+rise,w*1.024,h*1.024);
 const glow=glowCanvas(variant,index,w,h);if(glow){ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=reduced?.80:.80+Math.sin(time*.0009+index)*.07;ctx.drawImage(glow,-w*.012+drift,-h*.012+rise,w*1.024,h*1.024);ctx.restore();}
 if(frame)ctx.drawImage(frame,0,0,w,h);
 drawFlash(ctx,w,h,time,bursts,reduced);return true;
}
