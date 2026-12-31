// Original materials for the storybook courtyard. The source is the physical
// scale, palette and irregular outlines of VMK's Fantasyland, never a captured
// game texture. Deterministic, seamless, lightweight procedural atlases.
const TAU=Math.PI*2;
export function seeded(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);}
function wrapIndex(i,n){return ((i%n)+n)%n;}
function rgb(r,g,b){return `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;}
function smoothPolygon(c,pts){c.beginPath();for(let j=0;j<pts.length;j++){const p=pts[j],a=pts[(j+pts.length-1)%pts.length],b=pts[(j+1)%pts.length];const S=[p[0]+(a[0]-p[0])*.18,p[1]+(a[1]-p[1])*.18],E=[p[0]+(b[0]-p[0])*.18,p[1]+(b[1]-p[1])*.18];if(j===0)c.moveTo(...S);else c.lineTo(...S);c.quadraticCurveTo(...p,...E);}c.closePath();}
function tileNoise(rand,columns,rows){const v=Array.from({length:columns*rows},()=>rand());return (x,y)=>v[wrapIndex(y,rows)*columns+wrapIndex(x,columns)];}
// Hand-laid setts: jittered staggered rows, neighbour-matched outlines,
// rounded uneven edges, soft contact shadow, mineral flecks. The drawing
// wraps in both directions; no repeated large photograph or false tiling seam.
export function drawStorybookSetts(c,w,h,{seed=5621,warmth=0}={}){
 const R=seeded(seed),cols=16,rows=18,C=w/cols,D=h/rows;
 const Jx=tileNoise(R,cols,rows),Jy=tileNoise(R,cols,rows),mott=tileNoise(R,cols,rows),chips=tileNoise(R,cols,rows);
 // A periodic staggered field of irregular sites. Exact bisector clips make
 // neighbouring stone outlines share the same joints all around the atlas.
 const site=(i,j)=>[(i+(j%2===0?0:.49))*C+(Jx(i,j)-.5)*C*.67,j*D+(Jy(i,j)-.5)*D*.60];
 function clip(poly,P,V){const out=[],dx=V[0]-P[0],dy=V[1]-P[1],mx=(P[0]+V[0])*.5,my=(P[1]+V[1])*.5,f=A=>(A[0]-mx)*dx+(A[1]-my)*dy;for(let k=0;k<poly.length;k++){const A=poly[k],B=poly[(k+1)%poly.length],a=f(A),b=f(B);if(a<.001)out.push(A);if((a<0)!==(b<0)){const t=a/(a-b);out.push([A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t]);}}return out;}
 function stone(i,j){const P=site(i,j);let poly=[[-2,-2],[2,-2],[2,2],[-2,2]].map(([x,y])=>[P[0]+x*C,P[1]+y*D]);for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)if(dx||dy)poly=clip(poly,P,site(i+dx,j+dy));return poly;}

 c.fillStyle='#8a818a';c.fillRect(0,0,w,h);
 for(let j=-2;j<rows+2;j++)for(let i=-2;i<cols+2;i++){
  const pts=stone(i,j);if(pts.length<3)continue;const N=pts.length;
  const mx=pts.reduce((a,p)=>a+p[0]/N,0),my=pts.reduce((a,p)=>a+p[1]/N,0);
  const q=pts.map(p=>[mx+(p[0]-mx)*.937,my+(p[1]-my)*.937]);

  const mix=mott(i,j),v=151+mix*43,red=v+warmth*8+(chips(i,j)-.5)*8,green=v-8+warmth*3,blue=v-8-warmth*5+(chips(i+5,j+4)-.5)*12;
  smoothPolygon(c,q);c.fillStyle='#756c75';c.save();c.translate(1.3,2);c.fill();c.restore();
  smoothPolygon(c,q);const grad=c.createLinearGradient(mx-D*.45,my-D*.57,mx+D*.45,my+D*.60);
  grad.addColorStop(0,rgb(red+13,green+13,blue+12));grad.addColorStop(.40,rgb(red+3,green+3,blue+2));grad.addColorStop(.76,rgb(red,green,blue));grad.addColorStop(1,rgb(red-12,green-12,blue-11));c.fillStyle=grad;c.fill();c.strokeStyle='rgba(72,61,67,.31)';c.lineWidth=1.2;c.stroke();
  c.save();c.clip();
  // Cell-local random field is stable across wrapped repeat edges.
  const F=seeded(seed+wrapIndex(i,cols)*34921+wrapIndex(j,rows)*8761);
  for(let k=0;k<40;k++){const X=mx+(F()-.5)*C*1.55,Y=my+(F()-.5)*D*1.25,r=.35+F()*2.3;
   c.fillStyle=F()<.48?'rgba(63,49,61,.16)':'rgba(248,229,213,.18)';c.beginPath();c.ellipse(X,Y,r,r*(.38+F()*.55),F()*TAU,0,TAU);c.fill();}
  // Broad worn micro-clouds naturally interrupt the flat stone surface.
  for(let k=0;k<6;k++){const X=mx+(F()-.5)*C,Y=my+(F()-.5)*D,r=(.08+.16*F())*C;const g=c.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,F()<.5?'rgba(69,57,67,.08)':'rgba(255,244,225,.10)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(X-r,Y-r,r*2,r*2);}
  c.restore();
  c.strokeStyle='rgba(255,240,221,.29)';c.lineWidth=1.7;for(let k=0;k<q.length;k++){const A=q[k],B=q[(k+1)%q.length];if((A[1]+B[1])*.5>my)continue;c.beginPath();c.moveTo(A[0]*.94+mx*.06,A[1]*.94+my*.06);c.lineTo(B[0]*.94+mx*.06,B[1]*.94+my*.06);c.stroke();}
 }
}
// Leaded glass atlas: glowing honey glass, individual pane variation,
// dark lead seams and original subtle scroll rose. No emissive blur texture.
export function drawHoneyGlass(c,w,h,{seed=933}={}){
 const R=seeded(seed);c.fillStyle='#443d4b';c.fillRect(0,0,w,h);
 const X=w/2,Y=h/2,grad=c.createRadialGradient(X,Y,0,X,Y,h*.72);
 grad.addColorStop(0,'#fff0ae');grad.addColorStop(.5,'#e6b75f');grad.addColorStop(1,'#a96b3c');c.fillStyle=grad;c.fillRect(4,4,w-8,h-8);
 const dx=w/4,dy=h/5;
 for(let j=-1;j<6;j++)for(let i=-1;i<5;i++){
  const x=i*dx+(j%2)*dx*.5,y=j*dy;const v=R();c.fillStyle=v<.22?'rgba(138,76,39,.23)':v>.65?'rgba(255,244,188,.28)':'rgba(255,185,85,.08)';
  c.beginPath();c.moveTo(x,y-dy*.5);c.lineTo(x+dx*.5,y);c.lineTo(x,y+dy*.5);c.lineTo(x-dx*.5,y);c.closePath();c.fill();c.strokeStyle='#795640aa';c.lineWidth=Math.max(1,w*.012);c.stroke();}
 c.strokeStyle='#523d37';c.lineWidth=w*.025;c.strokeRect(4,4,w-8,h-8);
}
export function createStorybookPaving(scene,name,compact=false,{warmth=0,repeatU=1,repeatV=1}={}){
 const B=BABYLON,m=new B.StandardMaterial(name+'-story-paving',scene);
 const configure=t=>{t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=compact?4:8;t.uScale=repeatU;t.vScale=repeatV;return t;};
 const key=compact?'court-setts-compact':warmth>.5?'small-world-setts':'court-setts',url=key=>new URL('./art/'+key+'.webp?v=vmkland1',import.meta.url).href;
 let t;const fallback=()=>{const size=compact?256:768,tex=new B.DynamicTexture(name+'-fallback-setts',{width:size,height:size},scene,!compact);drawStorybookSetts(tex.getContext(),size,size,{warmth});tex.update();m.diffuseTexture=configure(tex);t?.dispose();};
 t=new B.Texture(url(key),scene,compact,true,B.Texture.TRILINEAR_SAMPLINGMODE,undefined,fallback);m.diffuseTexture=configure(t);
 if(!compact){const normal=new B.Texture(url('sett-normal'),scene,false,true,B.Texture.TRILINEAR_SAMPLINGMODE,undefined,()=>{m.bumpTexture=null;normal.dispose();});m.bumpTexture=configure(normal);m.bumpTexture.level=.37;}
 m.diffuseColor.set(1,compact&&warmth>.5?.96:1,compact&&warmth>.5?.91:1);m.specularColor.set(.022,.020,.027);m.specularPower=35;m.emissiveColor.set(.028,.024,.034);return m;
}
// Original decorative alpha for shallow ground-level pools. Kept visually
// understated in daylight and independent from the expensive real light cap.
export function lampPoolMaterial(scene,name){
 const B=BABYLON,t=new B.DynamicTexture(name+'-pool',{width:128,height:128},scene,true),c=t.getContext(),g=c.createRadialGradient(64,64,1,64,64,63);
 g.addColorStop(0,'rgba(255,216,148,.39)');g.addColorStop(.25,'rgba(255,198,114,.27)');g.addColorStop(.6,'rgba(255,172,93,.12)');g.addColorStop(1,'rgba(255,141,60,0)');c.fillStyle=g;c.fillRect(0,0,128,128);t.update();t.hasAlpha=true;
 const m=new B.StandardMaterial(name+'-pool-mat',scene);m.disableLighting=true;m.emissiveTexture=t;m.diffuseTexture=t;m.useAlphaFromDiffuseTexture=true;m.disableDepthWrite=true;m.specularColor.setAll(0);m.backFaceCulling=false;return m;
}
