// Original painted scenic-fabrication finishes. One small four-quadrant
// atlas replaces the previous repeated ornament image: embroidered paper,
// matte limewash, hand-painted wood and small scalloped roof tiles.
// Shared image for all materials; no new texture residency per room.
const TAU=Math.PI*2;
export const finishRegion=Object.freeze({pattern:[0,0],plaster:[1,0],timber:[0,1],tile:[1,1]});
export function finishUV(mode,u,v){
 const r=finishRegion[mode];if(!r)return [u,v];
 const s=.484,margin=.008;return [r[0]*.5+margin+Math.max(0,Math.min(1,u))*s,r[1]*.5+margin+Math.max(0,Math.min(1,v))*s];
}
export function createHeroFinishAtlas(B,scene,compact){
 const n=compact?256:512,t=new B.DynamicTexture('small-world-artisan-finishes',{width:n,height:n},scene,true),c=t.getContext();let seed=4061;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 // Canvas coordinates are authored upside-down relative to UV v.
 function region(col,row,draw){c.save();c.translate(col*n*.5,(1-row)*n*.5);c.scale(n/512,n/512);c.beginPath();c.rect(0,0,256,256);c.clip();draw();c.restore();}
 region(0,0,()=>{
  c.fillStyle='#fff7e2';c.fillRect(0,0,256,256);
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=i*64+32,y=j*64+32;c.save();c.translate(x,y);c.fillStyle='rgba(160,113,120,.09)';c.strokeStyle='#cfb787';c.lineWidth=1.5;c.beginPath();c.moveTo(0,-29);c.bezierCurveTo(17,-24,27,-16,29,0);c.bezierCurveTo(26,16,18,24,0,29);c.bezierCurveTo(-18,24,-26,16,-29,0);c.bezierCurveTo(-27,-16,-18,-24,0,-29);c.closePath();c.fill();c.stroke();
   for(let k=0;k<6;k++){const a=k*TAU/6;c.beginPath();c.ellipse(13*Math.cos(a),13*Math.sin(a),12,5,a,0,TAU);c.fillStyle='rgba(173,135,157,.12)';c.fill();c.stroke();}
   c.fillStyle='#c8a86e';c.beginPath();c.arc(0,0,4,0,TAU);c.fill();c.restore();}
  for(let j=0;j<1200;j++){c.fillStyle=j%2?'rgba(111,91,68,.032)':'rgba(255,255,255,.08)';c.fillRect(rnd()*256,rnd()*256,1,1);}
 });
 region(1,0,()=>{
  const g=c.createLinearGradient(0,0,256,256);g.addColorStop(0,'#f7f1e1');g.addColorStop(.5,'#ede8d9');g.addColorStop(1,'#f7f0df');c.fillStyle=g;c.fillRect(0,0,256,256);
  for(let j=0;j<1700;j++){c.fillStyle=j%2?'rgba(101,87,63,.045)':'rgba(255,255,255,.13)';c.fillRect(rnd()*256,rnd()*256,1+rnd()*3,1+rnd()*2);}
  for(let j=0;j<24;j++){const x=rnd()*256,y=rnd()*256;const p=c.createRadialGradient(x,y,0,x,y,38);p.addColorStop(0,j%2?'rgba(144,117,87,.13)':'rgba(255,255,250,.18)');p.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=p;c.fillRect(x-38,y-38,76,76);}
 });
 region(0,1,()=>{
  c.fillStyle='#e4d6b9';c.fillRect(0,0,256,256);
  for(let j=0;j<9;j++){const y=j*29;c.fillStyle=j%2?'#e8dcc1':'#dcd0b5';c.fillRect(0,y,256,28);c.fillStyle='rgba(88,65,41,.18)';c.fillRect(0,y+27,256,2);c.fillStyle='rgba(255,252,232,.32)';c.fillRect(0,y+1,256,1);}
  for(let j=0;j<95;j++){let y=rnd()*256;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(62,y+4*Math.sin(j),188,y-5*Math.cos(j*.7),256,y+Math.sin(j));c.strokeStyle=j%4?'rgba(109,84,55,.08)':'rgba(102,76,46,.14)';c.lineWidth=.7;c.stroke();}
 });
 region(1,1,()=>{
  c.fillStyle='#b2aea8';c.fillRect(0,0,256,256);
  for(let j=0;j<9;j++)for(let i=-1;i<7;i++){const w=43,h=29,x=i*w+(j%2)*w/2,y=j*h;const light=204+(j*13+i*7+100)%24;
   c.fillStyle='rgb('+light+','+(light-3)+','+(light-8)+')';c.beginPath();c.moveTo(x+1,y+1);c.lineTo(x+w-1,y+1);c.lineTo(x+w-1,y+h*.67);c.quadraticCurveTo(x+w*.5,y+h+2,x+1,y+h*.67);c.closePath();c.fill();c.strokeStyle='rgba(78,77,65,.22)';c.lineWidth=1;c.stroke();c.fillStyle='rgba(255,253,244,.27)';c.fillRect(x+3,y+2,w-6,1);}
  for(let i=0;i<600;i++){c.fillStyle='rgba(75,66,54,.04)';c.fillRect(rnd()*256,rnd()*256,1,1);}
 });
 t.update();t.wrapU=t.wrapV=B.Texture.CLAMP_ADDRESSMODE;t.anisotropicFilteringLevel=compact?2:4;return t;
}
