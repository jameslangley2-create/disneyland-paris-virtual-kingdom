// Bespoke original wearable geometry based on James's two supplied reference
// photos. All dimensions use the established avatar head/limb local coordinates.
const TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// Each submitted point is already a carefully sampled path; do not run it
// through the avatar's general high-LOD interpolator again. The narrow tube
// uses one ring per input point and five/six sides on handhelds.
function fineCord(surface,simple,name,points,r,material,parent,radial=7){
 const n=points.length-1,normal=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 return surface(name,n,simple?5:radial,(u,v)=>{const t=u*n,i=Math.min(n-1,Math.floor(t)),k=t-i,p=points[i].map((x,j)=>lerp(x,points[i+1][j],k)),a=points[Math.max(0,i-1)],b=points[Math.min(n,i+2)],d=normal(b.map((x,j)=>x-a[j])),ref=Math.abs(d[1])>.92?[0,0,1]:[0,1,0],e=normal(cross(d,ref)),f=normal(cross(d,e)),angle=v*TAU;
  return p.map((x,j)=>x+r*(e[j]*Math.cos(angle)+f[j]*Math.sin(angle)));},material,parent,true,true);
}
export const SORCERER_HAT_PRICE=500;
const liftHat=y=>y<=.37?y:.37+(y-.37)*1.18;
export const hatProfile=[[.313,.411,.388,0,-.010],[.370,.435,.409,0,-.010],[.420,.424,.400,.001,-.013],[.520,.373,.351,.007,-.016],[.650,.310,.288,.031,-.020],[.790,.248,.224,.068,-.026],[.925,.181,.158,.106,-.037],[1.045,.128,.112,.149,-.046],[1.145,.082,.075,.193,-.056],[1.225,.045,.045,.227,-.058],[1.260,.027,.028,.247,-.057],[1.277,.023,.024,.252,-.055],[1.291,.007,.009,.254,-.054],[1.293,.002,.002,.254,-.054]].map(([y,...v])=>[liftHat(y),...v]);
function section(y){let i=0;while(i<hatProfile.length-2&&y>hatProfile[i+1][0])i++;const a=hatProfile[i],b=hatProfile[i+1],t=clamp((y-a[0])/(b[0]-a[0]),0,1);return a.slice(1).map((x,j)=>lerp(x,b[j+1],t));}
function foldAt(a,y){return 1+.015*Math.cos(a*4+y*16)+.018*Math.cos(a*7-y*10)+.019*Math.sin(a*3+y*21)*Math.exp(-(((y-.50)/.22)**2));}
export function makeSorcererHat({simple,skinHead,surface,loft,ball,polygon,starPoints,mat,weave}){
 const cord=(...args)=>fineCord(surface,simple,...args);
 const velvet=weave('wizard-royal-velvet','#104cc4','#2363db','plush'),brim=weave('wizard-padded-velvet','#124ac0','#3979ef','plush'),seamBlue=mat('wizard-velvet-seam','#133d9a',.10,36),
  silver=weave('wizard-silver-embroidery','#d5d8e4','#f0f2fa','stripe'),silverRim=mat('wizard-silver-thread','#eef1fa',.22,62),ears=weave('wizard-black-plush','#10131c','#252b35','plush');
 velvet.specularColor.set(.13,.22,.44);velvet.specularPower=26;velvet.emissiveColor.set(.019,.037,.115);
 brim.specularColor.set(.15,.24,.44);brim.specularPower=24;brim.emissiveColor.set(.021,.037,.115);
 ears.specularColor.set(.035,.04,.053);ears.specularPower=18;
 // Smooth but slightly crumpled cone, padded brim is a full rounded toroidal
 // volume with inward underside and subtle seam, rather than a flat disc.
 loft('sorcerer-plush-crown',hatProfile,velvet,skinHead,(x,y,z,a,rx,rz)=>{const [, ,cx,cz]=section(y),f=foldAt(a,y);return[cx+(x-cx)*f,y,cz+(z-cz)*f];},48,40);
 const brimPoint=(u,v)=>{const a=v*TAU,b=u*TAU,r=.473+.111*Math.cos(b),shape=1+.025*Math.sin(a*3)+.018*Math.cos(a*2);return[r*Math.sin(a)*shape,.310+.096*Math.sin(b)+.012*Math.cos(a),r*.91*Math.cos(a)*shape-.011];};
 surface('sorcerer-padded-brim',simple?14:24,simple?36:64,brimPoint,brim,skinHead,true,true);
 cord('sorcerer-brim-seam',Array.from({length:simple?37:65},(_,i)=>brimPoint(.86,i/(simple?36:64))),.004,seamBlue,skinHead,5);
 // Rounded plush discs have a slight outward splay and attach to the crown,
 // rather than floating independently of the blue hat.
 for(const side of [-1,1]){const ear=ball('sorcerer-integrated-mickey-ear',side*.468,.437,-.018,.444,.449,.176,ears,skinHead,simple?10:18);ear.rotation.z=side*.19;ear.rotation.y=side*.21;}
 const front=(x,y,extra=.008)=>{const[rx,rz,cx,cz]=section(y),a=Math.acos(clamp((x-cx)/Math.max(rx,.001),-.98,.98)),f=foldAt(a,y);return cz+rz*f*Math.sqrt(Math.max(.008,1-((x-cx)/(rx*f))**2))+extra;};
 const ring=(name,outline)=>cord(name,[...outline,outline[0]].map(([x,y])=>[x,y,front(x,y,.014)]),.0055,silverRim,skinHead,5);
 // Original reference arrangement: one large crescent open toward upper
 // right, three individually embroidered five-point stars on velvet.
 for(const [x,y,r] of [[.133,liftHat(.988),.059],[-.095,liftHat(.686),.080],[.232,liftHat(.465),.060]]){
  const shape=starPoints(x,y,r);polygon('sorcerer-embroidered-star',silver,shape,skinHead,(x,y)=>front(x,y));ring('sorcerer-star-thread',shape);
 }
 const center=[.013,liftHat(.587)],R=.165,r=.145,offset=.076,phi=Math.PI-.62,delta=Math.acos((R*R+offset*offset-r*r)/(2*R*offset)),a0=phi+delta,a1=phi+TAU-delta;
 const moon=(u,v,extra=.011)=>{const a=lerp(a0,a1,v),c=Math.cos(a-phi),d=offset*c+Math.sqrt(Math.max(0,r*r-offset*offset*(1-c*c))),rr=lerp(d,R,u),x=center[0]+rr*Math.cos(a),y=center[1]+rr*Math.sin(a);return[x,y,front(x,y,extra)];};
 surface('sorcerer-embroidered-crescent',simple?4:6,simple?34:52,(u,v)=>moon(u,v),silver,skinHead,false,true);
 for(const side of [0,1])cord('sorcerer-crescent-thread',Array.from({length:simple?35:53},(_,i)=>moon(side,i/(simple?34:52),.016)),.0055,silverRim,skinHead,5);
}
export function makeSorcererRobe({simple,host,legs,armPivots,elbowPivots,meshes,loft,surface,ball,node,frontAt,mat,weave}){
 const cord=(...args)=>fineCord(surface,simple,...args);
 const red=weave('wizard-red-velvet','#ad1123','#e12b31','plush'),rim=mat('wizard-red-fold','#840e1e',.12,42),gold=mat('wizard-golden-rope','#dca73b',.21,54),lightGold=mat('wizard-rope-highlight','#f4ca64',.25,60),glove=mat('wizard-ivory-glove','#fff7e7',.06,32),shoe=weave('wizard-gold-shoe','#df9a21','#f4c24e','plush'),shoeSole=mat('wizard-gold-sole','#a36b17',.04,32);
 red.specularColor.set(.17,.07,.07);red.specularPower=31;red.emissiveColor.set(.060,.004,.006);
 // Soft low neckline with crossed lapel edges. The base shirt is already
 // rigged to upper body; the embellishments move with that same rig.
 const front=(x,y,off=.023)=>frontAt(x,y,off);
 for(const side of [-1,1])cord('sorcerer-robed-neckline',[[side*.14,2.28,front(side*.14,2.28)],[side*.108,2.20,front(side*.108,2.20)],[side*.07,2.14,front(side*.07,2.14)],[0,2.085,front(0,2.085)]],.009,rim,host,7);
 // Broad, rounded bell sleeves follow articulated elbow nodes. Open ends
 // stop just above wrists and hands, with a shaped folded cuff edge.
 for(let i=0;i<2;i++){const side=i?1:-1,elbow=elbowPivots[i],arm=armPivots[i];
   loft('sorcerer-gathered-shoulder',[[-.24,.15,.145,side*.035,0],[-.17,.184,.181,side*.03,0],[-.065,.184,.181,side*.01,0],[.046,.152,.148,-side*.014,0],[.10,.081,.071,-side*.028,0]],red,arm,(x,y,z,a)=>{const f=1+.025*Math.cos(a*7);return[x*f,y,z*f];},30,18);
   const shape=[[-.405,.189,.178,side*.035,.016],[-.392,.213,.196,side*.035,.014],[-.333,.195,.182,side*.030,.013],[-.23,.164,.156,side*.022,.008],[-.105,.146,.139,side*.012,.002],[.038,.139,.133,side*.008,0]];
   loft('sorcerer-flared-embroidered-sleeve',shape,red,elbow,(x,y,z,a)=>{const f=1+.028*Math.cos(a*6+y*25);return[x*f,y+.006*Math.sin(a*6),z*f];},36,18);
   loft('sorcerer-folded-cuff',[[ -.421,.164,.154,side*.035,.016],[-.413,.197,.185,side*.035,.016],[-.400,.212,.198,side*.035,.015],[-.387,.213,.197,side*.035,.012]],rim,elbow,null,32,8);
   loft('sorcerer-cuff-fine-edge',[[-.410,.200,.189,side*.035,.016],[-.405,.204,.192,side*.035,.016]],gold,elbow,null,32,3);
 }
 // Two twisted strands of gold rope across the waist, with a modeled bow
 // knot and naturally hanging ends. Existing wardrobe grant stays separate.
 const beltPoint=(a,d=0)=>[(.339+d)*Math.sin(a),1.48+.010*Math.sin(a*4)+.010*Math.cos(a*3),(.231+d)*Math.cos(a)-.005];
 for(const phase of [0,Math.PI])cord('sorcerer-twisted-rope',Array.from({length:simple?49:89},(_,i)=>{const a=i*TAU/(simple?48:88),p=beltPoint(a,.006+Math.sin(a*18+phase)*.006);p[1]+=.007*Math.cos(a*18+phase);return p;}),.013,phase?lightGold:gold,host,6);
 const knotZ=front(0,1.48,.060);
 ball('sorcerer-rope-bow-knot',0,1.48,knotZ,.078,.066,.055,lightGold,host,12);
 for(const side of [-1,1])cord('sorcerer-rope-bow-loop',Array.from({length:19},(_,i)=>{const a=i*TAU/18;return[side*(.065+.060*Math.cos(a)),1.50+.048*Math.sin(a)+.023*Math.cos(a),knotZ+.020+.012*Math.sin(a)];}),.018,gold,host,7);
 for(const side of [-1,1]){const y=side===-1?1.135:1.21;cord('sorcerer-rope-hanging-end',[[side*.015,1.48,knotZ],[side*.044,1.39,knotZ+.013],[side*.035,1.30,knotZ+.025],[side*.085,y+.026,knotZ+.037],[side*.104,y,knotZ+.041]],.015,gold,host,7);ball('sorcerer-rope-tassel',side*.108,y-.026,knotZ+.041,.038,.078,.038,lightGold,host,9);}
 // Broad split robe from the hip to mid-calf. A center-front opening reveals
 // separately equipped black trousers and never traps the feet; sides and
 // back are continuous and folded. Rig is driven by actual leg movement.
 const rig=node('sorcerer-robe-motion-rig',legs,0,1.43,0);
 const robePoint=(u,v,offset=0)=>{const gap=.075+.45*u**1.4,a=lerp(gap,TAU-gap,v),rx=.334+.285*u**.82+offset,rz=.221+.326*u**.93+offset,
   f=1+.043*(.2+.8*u)*Math.cos(a*11)+.014*Math.sin(a*5+u*9),y=-.025-.99*u+.045*u*Math.cos(a*3)+.016*u*Math.sin(a*7);
   return[rx*Math.sin(a)*f,y,rz*Math.cos(a)*f-.006];};
 surface('sorcerer-long-split-robe',simple?20:29,simple?38:58,(u,v)=>robePoint(u,v),red,rig,false,true);
 surface('sorcerer-robe-raised-hem',4,simple?38:58,(u,v)=>robePoint(1-.033*u,v,.006),rim,rig,false,true);
 surface('sorcerer-robe-gold-hem',3,simple?38:58,(u,v)=>robePoint(.987-.009*u,v,.010),gold,rig,false,true);
 for(const side of [0,1]){surface('sorcerer-front-fold',simple?16:24,4,(u,v)=>robePoint(u,side?1-.021*v:.021*v,.007),rim,rig,false,true);surface('sorcerer-front-gold-piping',simple?16:24,3,(u,v)=>robePoint(u,side?1-.010*v:.010*v,.012),gold,rig,false,true);}
 // Wearable costume shoes share each existing ankle/ground contact basis;
 // no new animation skeleton, height change, or separately sold shoe item.
 const footHosts=[...new Set(meshes.filter(x=>x.name==='avatar-shoe-sole').map(x=>x.parent))];
 for(const foot of footHosts){
  loft('sorcerer-rounded-gold-sole',[[-.744,.005,.005,0,.100],[-.738,.154,.247,0,.108],[-.719,.171,.275,0,.114],[-.698,.170,.272,0,.114],[-.687,.162,.261,0,.113]],shoeSole,foot,null,32,10);
  loft('sorcerer-rounded-gold-shoe',[[-.709,.161,.260,0,.114],[-.67,.168,.269,0,.113],[-.625,.162,.257,0,.111],[-.584,.139,.219,0,.085],[-.541,.120,.151,0,.025],[-.525,.112,.115,0,-.004],[-.506,.102,.105,0,-.007],[-.499,.099,.101,0,-.007]],shoe,foot,(x,y,z,a)=>[x,y+.004*Math.sin(a*5),z],34,20);
  loft('sorcerer-soft-shoe-collar',[[-.515,.113,.113,0,-.004],[-.504,.118,.117,0,-.004],[-.491,.113,.112,0,-.004]],shoeSole,foot,null,28,5);
 }
 return{rig,glove,footHosts};
}
