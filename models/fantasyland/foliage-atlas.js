// Original layered botanical cutout atlas. Not copied from screenshots.
// Each card contains dozens of individually painted leaves or blossoms;
// the actual canopy consists of many oriented 3D cards around real crowns.
import {seeded} from './art-surfaces.js?v=vmkland1';
const TAU=Math.PI*2;
function hsv(h,s,v){const f=n=>{const k=(n+h/60)%6;return Math.round(255*v*(1-s*Math.max(0,Math.min(k,4-k,1))));};return `rgb(${f(5)},${f(3)},${f(1)})`;}
function leaf(c,x,y,r,angle,hue,sat,val){
 c.save();c.translate(x,y);c.rotate(angle);const W=r*(.37+.12*Math.sin(angle*2.8));const g=c.createLinearGradient(-W,0,W,r);g.addColorStop(0,hsv(hue,sat,val*.66));g.addColorStop(.45,hsv(hue,sat,val));g.addColorStop(1,hsv(hue+5,sat*.83,Math.min(.92,val*1.16)));
 c.beginPath();c.moveTo(0,-r*.50);c.bezierCurveTo(W,-r*.31,W*.87,r*.21,0,r*.68);c.bezierCurveTo(-W*.95,r*.26,-W,-r*.28,0,-r*.50);c.fillStyle=g;c.fill();
 c.strokeStyle='rgba(211,227,150,.22)';c.lineWidth=Math.max(.45,r*.035);c.beginPath();c.moveTo(0,-r*.37);c.quadraticCurveTo(W*.13,r*.08,0,r*.59);c.stroke();c.restore();
}
function blossom(c,x,y,r,rot,hue,val){
 c.save();c.translate(x,y);c.rotate(rot);for(let j=0;j<5;j++){
  c.save();c.rotate(j*TAU/5);
  const grad=c.createLinearGradient(0,0,0,-r);grad.addColorStop(0,hsv(hue,.36,val*.91));grad.addColorStop(.40,hsv(hue,.22,val));grad.addColorStop(1,hsv(hue+7,.15,Math.min(.99,val*1.12)));
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-r*.42,-r*.24,-r*.61,-r*.78,-r*.22,-r*.91);c.bezierCurveTo(-r*.06,-r*1.01,r*.04,-r*.84,r*.14,-r*.97);c.bezierCurveTo(r*.47,-r*.94,r*.54,-r*.38,0,0);c.fillStyle=grad;c.fill();c.restore();
 }c.fillStyle=hsv(hue+43,.39,.91);c.beginPath();c.arc(0,0,r*.18,0,TAU);c.fill();
 for(let k=0;k<5;k++){let a=k*TAU/5;c.fillStyle='#f5dfad';c.beginPath();c.arc(Math.cos(a)*r*.25,Math.sin(a)*r*.25,Math.max(.4,r*.045),0,TAU);c.fill();}c.restore();
}
export function drawBotanicalAtlas(c,size,kind='foliage',seed=6342){
 const R=seeded(seed),pink=kind==='blossom',center=size*.5;
 c.clearRect(0,0,size,size);
 // A multi-lobed natural silhouette with transparent breaks along the
 // edge. Cards overlap as a 3D canopy; no square or opaque tree billboard.
 const lobes=[[-.18,-.17,.27],[.19,-.12,.24],[-.22,.11,.23],[.18,.19,.24],[.03,.00,.34]];
  // Dense painted shadow cores prevent a black speckle/mesh effect at
 // normal third-person distance, while the hand-painted leaves break up
 // the irregular outside edge.
 for(const [X,Y,r] of lobes){const x=center+X*size,y=center+Y*size,rr=r*size*.91,g=c.createRadialGradient(x-rr*.18,y-rr*.20,0,x,y,rr);g.addColorStop(0,pink?'#cf8cb6':'#668f46');g.addColorStop(.65,pink?'#b775a1':'#477239');g.addColorStop(1,pink?'#986387':'#315c34');c.fillStyle=g;c.beginPath();c.ellipse(x,y,rr,rr*.89,0,0,TAU);c.fill();}
 const points=[];
 for(let i=0;i<(pink?280:240);i++){
  const [X,Y,r]=lobes[i%lobes.length],angle=R()*TAU,D=Math.sqrt(R())*r,sizeFactor=.62+.55*R();
  const x=center+(X+D*Math.cos(angle))*size,y=center+(Y+D*Math.sin(angle)*.87)*size;
  points.push({x,y,r:size*(pink?.033:.061)*sizeFactor,angle:R()*TAU,shade:R(),order:R()});
 }
 // Dark interior foliage first, smaller luminous surfaces on top.
 points.sort((a,b)=>a.order-b.order);
 for(let j=0;j<points.length;j++){const q=points[j],h=pink?318+18*R():102+24*R();leaf(c,q.x,q.y,q.r*(pink?1.35:1.0),q.angle,pink?112+24*R():h,pink?.34:.45+.17*R(),pink?.42+.31*q.shade:.49+.38*q.shade);}
 if(pink){for(let j=0;j<points.length;j++){const q=points[j];if(j%7===0)continue;blossom(c,q.x,q.y,q.r*(.80+.46*R()),q.angle,311+29*R(),.77+.22*q.shade);}}
 else{for(let i=0;i<55;i++){const q=points[(i*17)%points.length];leaf(c,q.x+(R()-.5)*q.r,q.y+(R()-.5)*q.r,q.r*.71,q.angle+.19,90+25*R(),.47,.59+.20*R());}}
 // Preserve thin alpha coverage on mipmapped edges while leaving the
 // outer silhouette irregular, with many genuine individual leaf shapes.
}
// Opaque, seamlessly wrapped original leaf/blossom surface for actual
// low-memory 3D sculpted crowns. Rather than dozens of crossed alpha planes,
// mobile foliage gets texture depth and a continuous solid silhouette.
export function drawBotanicalSurface(c,size,kind='foliage',seed=1642){
 const R=seeded(seed),pink=kind==='blossom';c.fillStyle=pink?'#bf82a6':'#4f763d';c.fillRect(0,0,size,size);
 const N=pink?240:185;
 for(let j=0;j<N;j++){const x=R()*size,y=R()*size,r=size*(pink?.024:.049)*(.65+R()*.70),a=R()*TAU,h=pink?312+27*R():95+34*R(),v=pink?.70+.29*R():.41+.42*R();
  for(const dx of [-size,0,size])for(const dy of [-size,0,size]){const X=x+dx,Y=y+dy;if(X<-size*.12||Y<-size*.12||X>size*1.12||Y>size*1.12)continue;if(pink){if(j%13===0)leaf(c,X,Y,r*1.4,a,105+20*R(),.50,.61);else blossom(c,X,Y,r,a,h,v);}else leaf(c,X,Y,r,a,h,.49,v);}
 }
}
export function botanicalSurfaceTexture(scene,name,compact,kind,onFallback=()=>{}){
 const B=BABYLON,key=(kind==='blossom'?'pink-crown':'green-crown'),configure=t=>{t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=compact?1:4;return t;};
 let t;const fallback=()=>{const tex=new B.DynamicTexture(name+'-surface-fallback',{width:256,height:256},scene,!compact);drawBotanicalSurface(tex.getContext(),256,kind);tex.update();onFallback(configure(tex));t?.dispose();};
 t=new B.Texture(new URL('./art/'+key+'.webp?v=vmkland2',import.meta.url).href,scene,compact,true,B.Texture.TRILINEAR_SAMPLINGMODE,undefined,fallback);return configure(t);
}
export function botanicalTexture(scene,name,compact,kind,seed,onFallback=()=>{}){
 const B=BABYLON,key=(kind==='blossom'?'pink-blossoms':'green-leaves')+(compact?'-compact':''),configure=t=>{t.hasAlpha=true;t.wrapU=t.wrapV=B.Texture.CLAMP_ADDRESSMODE;t.anisotropicFilteringLevel=compact?2:4;return t;};
 let t;const fallback=()=>{const size=compact?256:384,texture=new B.DynamicTexture(name+'-fallback',{width:size,height:size},scene,true);drawBotanicalAtlas(texture.getContext(),size,kind,seed);texture.update();onFallback(configure(texture));t?.dispose();};
 t=new B.Texture(new URL('./art/'+key+'.webp?v=vmkland1',import.meta.url).href,scene,compact,true,B.Texture.TRILINEAR_SAMPLINGMODE,undefined,fallback);return configure(t);
}
