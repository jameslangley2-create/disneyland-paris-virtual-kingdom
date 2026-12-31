// Authored Victorian glass, slate and limestone. Pixel-generated materials
// are deterministic; no photographs or environment capture. Four glazing
// panes vary by architectural bay, with baked recess/fold/contact shading.
// Material atlases avoid per-window materials, live reflection probes or
// expensive transparency; compact uses a single 256px atlas.
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
function hash(x,y,s=1){let n=Math.imul(x+173,374761393)^Math.imul(y+271,668265263)^Math.imul(s,2246822519);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
const fract=x=>x-Math.floor(x),mod=(x,n)=>((x%n)+n)%n;
function noise(u,v,n,s){const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),a=fract(x),b=fract(y),t=a*a*(3-2*a),q=b*b*(3-2*b);return mix(mix(hash(mod(i,n),mod(j,n),s),hash(mod(i+1,n),mod(j,n),s),t),mix(hash(mod(i,n),mod(j+1,n),s),hash(mod(i+1,n),mod(j+1,n),s),t),q);}
function colour(a,b,t){return a.map((v,i)=>mix(v,b[i],t));}
function write(out,i,rgb){out[i]=Math.round(clamp(rgb[0],0,255));out[i+1]=Math.round(clamp(rgb[1],0,255));out[i+2]=Math.round(clamp(rgb[2],0,255));out[i+3]=255;}
export function glazingAtlasPixels(size=256){
 if(![256,512].includes(size))throw Error('glazing atlas size');
 const tile=size/2,pad=5,data=new Uint8Array(size*size*4);
 // Coordinates of each pane are clamped into its inner image; duplicated
 // border pixels keep the mip filtering away from neighbouring variants.
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const tx=Math.floor(x/tile),ty=Math.floor(y/tile),variant=ty*2+tx,u=clamp((x-tx*tile-pad)/(tile-2*pad)),v=clamp((y-ty*tile-pad)/(tile-2*pad));
  // UV v=0 is bottom. Dark internal room at the lower part, pale reflected
  // sky at the top and varied architectural silhouettes in the glazing.
  let rgb=colour([42,53,57],[137,180,200],Math.pow(v,.94));
  if(variant===1)rgb=colour([50,52,48],[117,151,163],Math.pow(v,1.18));
  if(variant===2)rgb=colour([82,59,44],[164,157,125],Math.pow(v,.75));
  if(variant===3)rgb=colour([33,48,59],[137,165,181],Math.pow(v,1.52));
  const cloud=clamp((noise(u*.83+.07,v*.70,5,61+variant)-.45)*2.25)*Math.pow(v,1.9);
  rgb=colour(rgb,[207,221,224],cloud*.36);
  // Approximate Main Street rooflines reflected in slightly aged glass.
  const roof=.25+.08*Math.sin(u*8.6+variant*.7)+.085*Math.abs(Math.sin(u*14.0+variant));
  if(v<roof&&variant!==2)rgb=colour(rgb,[46,67,69],.35*(1-clamp(v/roof,.0,1)));
  if(variant===1||variant===2){
   const edge=Math.min(u,1-u),fold=clamp((.25-edge)/.18),pleat=.68+.26*Math.cos(edge*84)+.06*Math.sin(v*9);
   const curtain=variant===1?[154,143,116]:[175,131,81];rgb=colour(rgb,curtain.map(q=>q*pleat),fold*.60);
  }
  // Narrow reflected window bars and angled specular glints, not the
  // geometric bright stripes of an opaque blue poster.
  const stripe=1-clamp(Math.abs(u-.76+.26*(v-.5))/.024);
  rgb=colour(rgb,[217,231,233],stripe*.15);
  const edge=Math.min(u,1-u,v,1-v),recess=.71+.29*clamp(edge/.13),grain=(hash(x,y,117)-.5)*2.3;
  write(data,(y*size+x)*4,rgb.map(c=>c*recess+grain));
 }
 return data;
}
export function glazingUV(u,v,variant,size=256){
 const tile=size/2,pad=6,x=(variant%2)*tile,y=Math.floor(variant/2)*tile;
 return [(x+pad+clamp(u)*(tile-2*pad))/size,(y+pad+clamp(v)*(tile-2*pad))/size];
}
export function glazingVariant(worldX,worldZ,centerY){
 const key=Math.round(worldX*11)+Math.round(worldZ*13)+Math.round(centerY*7);
 return mod(key,4);
}
export function limestonePixels(size=128){
 const out=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=(x+.5)/size,v=(y+.5)/size,cloud=noise(u,v,5,34)-.5,pore=noise(u,v,36,72)-.5,fine=hash(x,y,17)-.5,seam=Math.sin(v*6.283*2+noise(u,v,3,18)*2.5);
  const tone=231+cloud*15+pore*7+fine*5+seam*2;
  write(out,(y*size+x)*4,[tone+3,tone,tone-8]);
 }return out;
}
export function slatePixels(size=256){
 const out=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=(x+.5)/size,v=(y+.5)/size,row=Math.floor(v*16),fy=fract(v*16),X=u*8+(row%2)*.5,col=Math.floor(X),fx=fract(X),edge=Math.min(fx,1-fx);
  const variance=hash(mod(col,8),mod(row,16),44)-.5,cloud=noise(u,v,9,71)-.5,grain=hash(x,y,29)-.5;
  const curved=.03+.055*Math.pow(Math.abs(2*fx-1),4),joint=Math.min(edge,fy-curved),bevel=clamp(joint/.065);
  const shadow=1-clamp(joint/.045),tone=183+variance*25+cloud*13+grain*6+bevel*17-shadow*29;
  // Irregular lower lips cast a narrow baked shadow in compact mode; color
  // is tinted by the per-building slate / terracotta palette in geometry.
  write(out,(y*size+x)*4,[tone,tone+1,tone+3]);
 }return out;
}
export function createVictorianMaterialAssets(scene,{compact=false}={}){
 const B=BABYLON,size=compact?256:512;
 const raw=(bytes,side,name,wrap=true)=>{const t=B.RawTexture.CreateRGBATexture(bytes,side,side,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);t.name=name;t.wrapU=t.wrapV=wrap?B.Texture.WRAP_ADDRESSMODE:B.Texture.CLAMP_ADDRESSMODE;t.anisotropicFilteringLevel=compact?2:4;return t;};
 return {glazing:raw(glazingAtlasPixels(size),size,'ms-victorian-glazing-atlas',false),stone:raw(limestonePixels(),128,'ms-victorian-limestone'),roof:raw(slatePixels(),256,'ms-victorian-slate'),size};
}
