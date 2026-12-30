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
  const grad=c.createLinearGradient(0,0,0,-r);grad.addColorStop(0,hsv(hue,.44,val*.80));grad.addColorStop(.40,hsv(hue,.25,val));grad.addColorStop(1,hsv(hue+7,.15,Math.min(.99,val*1.12)));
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
 const points=[];
 for(let i=0;i<(pink?620:590);i++){
  const [X,Y,r]=lobes[i%lobes.length],angle=R()*TAU,D=Math.sqrt(R())*r,sizeFactor=.62+.55*R();
  const x=center+(X+D*Math.cos(angle))*size,y=center+(Y+D*Math.sin(angle)*.87)*size;
  points.push({x,y,r:size*(pink?.018:.034)*sizeFactor,angle:R()*TAU,shade:R(),order:R()});
 }
 // Dark interior foliage first, smaller luminous surfaces on top.
 points.sort((a,b)=>a.order-b.order);
 for(let j=0;j<points.length;j++){const q=points[j],h=pink?318+18*R():102+24*R();leaf(c,q.x,q.y,q.r*(pink?1.35:1.0),q.angle,pink?112+24*R():h,pink?.34:.45+.17*R(),pink?.27+.26*q.shade:.33+.41*q.shade);}
 if(pink){for(let j=0;j<points.length;j++){const q=points[j];if(j%7===0)continue;blossom(c,q.x,q.y,q.r*(.80+.46*R()),q.angle,312+26*R(),.56+.40*q.shade);}}
 else{for(let i=0;i<100;i++){const q=points[(i*17)%points.length];leaf(c,q.x+(R()-.5)*q.r,q.y+(R()-.5)*q.r,q.r*.71,q.angle+.19,90+25*R(),.47,.59+.20*R());}}
 // Preserve thin alpha coverage on mipmapped edges while leaving the
 // outer silhouette irregular, with many genuine individual leaf shapes.
}
export function botanicalTexture(scene,name,compact,kind,seed){
 const B=BABYLON,size=compact?384:512,texture=new B.DynamicTexture(name,{width:size,height:size},scene,true);
 drawBotanicalAtlas(texture.getContext(),size,kind,seed);texture.update();texture.hasAlpha=true;texture.wrapU=texture.wrapV=B.Texture.CLAMP_ADDRESSMODE;texture.anisotropicFilteringLevel=compact?2:4;return texture;
}
