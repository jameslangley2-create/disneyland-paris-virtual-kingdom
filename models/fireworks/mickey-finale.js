// Cosmetic Stage 5 finale only. No scorer, clock, reward or input state is
// mutated by this module. All glitter is rendered from moving particles,
// not a logo, texture, solid outline or popup.
export const MICKEY_FINALE_LIFE=2350;
const TAU=2*Math.PI,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const GOLD="#ffba55",PALE="#fff0b4",WHITE="#fffaf0";
export function isMickeyFinale(action,result,lastRound){
  return action?.kind==="finale"&&lastRound&&result?.points>0&&result.hits?.length===8;
}
export function makeMickeyFinale(wallNow,reduced=false,compact=false){
  let seed=15122026;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const particles=[];
  // The three rings meet very slightly at their rims. Angles are spread
  // evenly, while size, temperature, drift and lifetime are independent.
  for(const [cx,cy,r,count] of [[0,0,1,compact?200:286],[-.98,-1.08,.57,compact?115:164],[.98,-1.08,.57,compact?115:164]]){
    for(let i=0;i<count;i++){
      const a=TAU*i/count+(random()-.5)*.044;
      particles.push({cx,cy,r,a,jitter:(random()-.5)*.108,delay:random()*.09,drift:.022+random()*.09,fall:.02+random()*.055,life:1.92+random()*.43,size:.85+random()*1.45,phase:random()*TAU,white:random()>.71});
    }
  }
  const rays=Array.from({length:compact?84:126},(_,i)=>{
    const a=TAU*i/(compact?84:126)+(random()-.5)*.06;
    const [cx,cy,r]=[[0,0,1],[-.98,-1.08,.57],[.98,-1.08,.57]][i%3];
    return {a,cx,cy,r,reach:.36+random()*.58,delay:random()*.21,life:1.15+random()*.95,phase:random()*TAU,pink:i%9===0};
  });
  return {wallNow,reduced,particles,rays};
}
export function mickeyGeometry(w,h){
  // The portrait opening is narrow near the arch crown; constrain rings
  // to the middle clear sky on both aspect ratios (above skyline).
  const r=Math.min(w*.221,h*.166);
  return {x:w*.5,y:h*.355,r};
}
function circle(c,x,y,r,color,alpha){
  c.globalAlpha=alpha;c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
}
export function drawMickeyFinale(c,w,h,burst,now){
  if(!burst)return false;
  const age=(now-burst.wallNow)/1000;if(age<0||age>=MICKEY_FINALE_LIFE/1000)return false;
  const {x,y,r}=mickeyGeometry(w,h),reduced=burst.reduced;
  const expansion=reduced?1:.23+.77*(1-Math.pow(1-clamp(age/.44,0,1),3));
  const scale=Math.max(.7,Math.min(1.7,r/96));
  const fade=Math.pow(clamp((2.35-age)/1.50,0,1),.85);
  c.save();
  // High enough to warm the castle and balcony, but no full-screen strobe.
  if(!reduced&&age<1.1){
    const warm=c.createRadialGradient(x,y+r*.9,0,x,y+r*.9,Math.max(w*.62,h*.65));
    warm.addColorStop(0,"#ffba5560");warm.addColorStop(.48,"#f9b85c31");warm.addColorStop(1,"#ffb45c00");
    c.globalCompositeOperation="screen";c.globalAlpha=.70*(1-age/1.1);c.fillStyle=warm;c.fillRect(0,0,w,h);
  }
  c.globalCompositeOperation=reduced?"source-over":"lighter";
  // Rays emerge radially from the three-rim burst. Each is a string of
  // little independently fading sparks, rather than a permanent line.
  if(!reduced)for(const ray of burst.rays){
    const t=age-ray.delay;if(t<0||t>ray.life)continue;
    const travel=clamp(t/.95,0,1),glow=clamp(1-t/ray.life,0,1);
    const dx=Math.cos(ray.a),dy=Math.sin(ray.a);
    // Omit rays pointing into another ring, keeping the three holes clear.
    if(ray.cy===0&&dy<-.38&&Math.abs(dx)>.23)continue;
    if(ray.cy<0&&dy>.20&&dx*Math.sign(ray.cx)<.36)continue;
    for(let j=0;j<12;j++){
      const u=Math.max(0,travel-j*.056),dist=ray.r*expansion+ray.reach*u;
      const px=x+r*(ray.cx*expansion+dx*dist),py=y+r*(ray.cy*expansion+dy*dist+.13*t*t);
      // Avoid the arch frame at the extreme sides.
      if(px<w*.085||px>w*.915||py<h*.035||py>h*.56)continue;
      circle(c,px,py,Math.max(.45,scale*(j===0?1.38:.83)),j===0&&ray.pink?"#ff8cbe":GOLD,glow*(1-j/12)*(.60+.32*Math.sin(ray.phase+t*9)**2));
    }
  }
  for(const p of burst.particles){
    const t=age-p.delay;if(t<0||t>=p.life)continue;
    const theta=p.a,cos=Math.cos(theta),sin=Math.sin(theta);
    const drift=reduced?0:Math.max(0,t-.38)*p.drift,fall=reduced?0:p.fall*t*t;
    const radius=p.r*expansion+p.jitter+drift,px=x+r*(p.cx*expansion+radius*cos),py=y+r*(p.cy*expansion+radius*sin+fall);
    const alpha=fade*clamp((p.life-t)/.47,0,1)*(reduced?.86:.72+.28*Math.sin(p.phase+t*24)**2);
    const size=p.size*scale*(reduced?.85:1);
    if(alpha<.008)continue;
    circle(c,px,py,size*3.6,GOLD,alpha*.26);
    if(!reduced&&t>.12){
      const trail=r*(.010+Math.min(t,.8)*.042);
      c.globalAlpha=alpha*.76;c.strokeStyle=GOLD;c.lineWidth=Math.max(.55,size*.65);c.lineCap="round";c.beginPath();c.moveTo(px-cos*trail,py-sin*trail-r*.014*t);c.lineTo(px,py);c.stroke();
    }
    circle(c,px,py,size*1.30,GOLD,alpha*.88);
    circle(c,px,py,size,p.white?WHITE:PALE,alpha*.94);
    if(p.white&&size>1.25&&!reduced&&Math.sin(p.phase+t*24)>.67){
      const n=size*3.0;c.globalAlpha=alpha*.83;c.lineWidth=Math.max(.5,size*.36);c.strokeStyle=WHITE;c.beginPath();c.moveTo(px-n,py);c.lineTo(px+n,py);c.moveTo(px,py-n);c.lineTo(px,py+n);c.stroke();
    }
  }
  c.restore();return true;
}
