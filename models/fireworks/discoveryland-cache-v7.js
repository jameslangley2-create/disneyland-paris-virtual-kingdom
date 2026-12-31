// Animated projected scenery on the mobile cached stage. This overlay is
// decorative and never shares the target/event generator or hit-test layer.
const TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const point=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=-.25&&p.x<=1.25&&p.y>=.40&&p.y<=1.25;
export function validateDiscoveryCache(m){
 if(!m||m.version!==1||!point(m.hub)||!Array.isArray(m.rings)||m.rings.length!==2)return false;
 if(m.rings.some(r=>!Array.isArray(r)||r.length!==48||r.some(p=>!point(p)||!Number.isFinite(p.size)||p.size<=0||p.size>.15)))return false;
 return Array.isArray(m.stars)&&m.stars.length<=12&&m.stars.every(point)&&Array.isArray(m.cannon)&&m.cannon.length<=18&&m.cannon.every(point);
}
function interp(r,a){a=((a%TAU)+TAU)%TAU;const t=a/TAU*r.length,i=Math.floor(t),f=t-i,p=r[i],q=r[(i+1)%r.length];return {x:p.x+(q.x-p.x)*f,y:p.y+(q.y-p.y)*f,size:p.size+(q.size-p.size)*f};}
export function drawDiscoveryCache(ctx,w,h,m,time,dx,dy,reduced){
 if(!validateDiscoveryCache(m))return;
 const s=reduced?0:time*.001;ctx.save();ctx.translate(dx,dy);ctx.scale(1.024,1.024);
 // Twelve physical carousel arms and cabins revolve through projected
 // ring coordinates calculated directly from the original live geometry.
 const cabins=Array.from({length:12},(_,i)=>({i,...interp(m.rings[i%2],i*TAU/12-s*.29)})).sort((a,b)=>a.y-b.y);
 const hx=m.hub.x*w,hy=m.hub.y*h;
 for(const p of cabins){const x=p.x*w,y=p.y*h,R=clamp(p.size*w,2.2,26),back=p.y<cabins[6].y;
  ctx.strokeStyle=back?'#a9875a':'#d0a46b';ctx.lineWidth=Math.max(.8,R*.13);ctx.beginPath();ctx.moveTo(hx+(x-hx)*.15,hy+(y-hy)*.15);ctx.lineTo(x,y+R*.22);ctx.stroke();
 }
 for(const p of cabins){
  const x=p.x*w,y=p.y*h,R=clamp(p.size*w,2.2,26),a=p.i%3;
  ctx.save();ctx.translate(x,y);ctx.fillStyle='#35282e';ctx.beginPath();ctx.ellipse(0,R*.20,R*1.07,R*.44,0,0,TAU);ctx.fill();
  ctx.fillStyle=['#ba824a','#427e79','#9f7045'][a];ctx.beginPath();ctx.ellipse(0,0,R*.96,R*.50,0,0,TAU);ctx.fill();
  ctx.strokeStyle='#e0b573';ctx.lineWidth=Math.max(.65,R*.12);ctx.beginPath();ctx.ellipse(0,R*.07,R*.93,R*.35,0,0,TAU);ctx.stroke();
  ctx.fillStyle='#283e48';ctx.beginPath();ctx.ellipse(-R*.13,-R*.25,R*.50,R*.31,0,0,TAU);ctx.fill();
  ctx.fillStyle='#9bd8e0';ctx.beginPath();ctx.ellipse(-R*.17,-R*.23,R*.32,R*.18,0,0,TAU);ctx.fill();
  ctx.fillStyle='#ffd6a1';ctx.beginPath();ctx.ellipse(R*.72,R*.03,Math.max(.75,R*.17),Math.max(.65,R*.13),0,0,TAU);ctx.fill();ctx.restore();
 }
 // Warm asynchronous glints stay attached to roof ornaments and the
 // illuminated scenic launch barrel. Small, slow, no target-like rings.
 ctx.globalCompositeOperation='screen';const glow=(p,r,alpha)=>{if(p.x<-.03||p.x>1.03||p.y<.49||p.y>1)return;const x=p.x*w,y=p.y*h,g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,212,135,'+alpha+')');g.addColorStop(.26,'rgba(255,173,86,'+(alpha*.40)+')');g.addColorStop(1,'rgba(255,145,55,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);};
 for(let i=0;i<m.stars.length;i++){const p=m.stars[i],alpha=reduced?.15:.10+.14*(.5+.5*Math.sin(s*.9+i*1.7));glow(p,Math.max(2.1,Math.min(w,h)*.008),alpha);}
 for(let i=0;i<m.cannon.length;i++){const p=m.cannon[i],alpha=reduced?.24:.15+.15*(.5+.5*Math.cos(s*1.9-i*.37));glow(p,Math.max(2.4,Math.min(w,h)*(i===m.cannon.length-1?.018:.009)),alpha);}
 ctx.restore();
}
