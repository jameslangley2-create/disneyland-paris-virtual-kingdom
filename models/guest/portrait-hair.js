// Purpose-built cartoon hair volumes. A continuous, rounded silhouette and
// overlapping broad ribbons replace the old vertical tube curtain. Every
// style is built lazily and shares the existing head rig and hair tint.
const TAU=Math.PI*2,PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
export const PORTRAIT_HAIR_STYLES=Object.freeze(['classic','long','layered waves','long curls','bob','curly bob','ponytail']);
export function buildPortraitHair({B,scene,skinHead,hair,add,simple,style}){
 const V=B.Vector3,parts=[],buckets=new Map();
 const group=(key)=>{if(!buckets.has(key))buckets.set(key,{positions:[],indices:[],normals:[],uvs:[],colors:[]});return buckets.get(key);};
 function append(key,position,index,uv,colors){
  const g=group(key),base=g.positions.length/3;g.positions.push(...position);g.uvs.push(...uv);g.colors.push(...colors);for(const i of index)g.indices.push(i+base);
 }
 // Rounded double-layered continuous surface; the core never shows gaps
 // between foreground locks. Curved hem scallops are deliberate and
 // softened by actual volumetric end sections.
 function patch(key,rows,cols,fn,{flip=false,shade=()=>1}={}){
  const p=[],ix=[],uv=[],c=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const u=j/rows,v=i/cols,P=fn(u,v);p.push(...P);uv.push(v,u);const b=shade(u,v);c.push(b,b,b,1);
  }
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i,b=a+1,c=a+cols+1,d=c+1;ix.push(...(flip?[a,c,b,b,c,d]:[a,b,c,b,d,c]));}
  append(key,p,ix,uv,c);
 }
 function sample(knots,t){
  const f=clamp(t)*(knots.length-1),i=Math.min(knots.length-2,Math.floor(f)),u=f-i,A=knots[Math.max(0,i-1)],C=knots[i],D=knots[i+1],E=knots[Math.min(knots.length-1,i+2)];
  return C.map((v,k)=>.5*((2*v)+(-A[k]+D[k])*u+(2*A[k]-5*v+4*D[k]-E[k])*u*u+(-A[k]+3*v-3*D[k]+E[k])*u*u*u));
 }
 // Wide sculpted, shallow elliptical cross sections form sweeping
 // clumps. Transported surface frames and taper provide true flowing
 // locks in all views rather than flat cards or identical cylinders.
 function ribbon(key,knots,seed=0){
  const dense=knots.length>12,rows=(knots.length-1)*(dense?(simple?2:3):(simple?3:5)),cols=simple?8:dense?10:12,p=[],ix=[],uv=[],c=[];
  let prev=null;
  for(let j=0;j<=rows;j++){
   const t=j/rows,K=sample(knots,t),A=V.FromArray(sample(knots,Math.max(0,t-.006)).slice(0,3)),D=V.FromArray(sample(knots,Math.min(1,t+.006)).slice(0,3)),dir=D.subtract(A).normalize();
   // Broad ribbon tangent to scalp, transitioning into vertical side/back
   // mass. Prefer radial outward depth, with stable transport at the pole.
   const radial=new V(K[0],Math.max(.03,K[1]+.05)*.66,K[2]).normalize();
   if(K[1]<-.18)radial.y=.045;
   let depth=radial.subtract(dir.scale(V.Dot(radial,dir)));
   if(depth.lengthSquared()<1e-5)depth=prev||new V(0,0,1);
   depth.normalize();if(prev&&V.Dot(depth,prev)<0)depth.scaleInPlace(-1);prev=depth;
   const lateral=V.Cross(dir,depth).normalize(),W=Math.max(.001,K[3]),T=Math.max(.001,K[4]??W*.44);
   for(let i=0;i<cols;i++){
    const a=TAU*i/cols,groove=.027*Math.sin(a*3+seed+t*PI),P=depth.scale(Math.cos(a)*T*(1+groove)).add(lateral.scale(Math.sin(a)*W));
    p.push(K[0]+P.x,K[1]+P.y,K[2]+P.z);uv.push(i/cols,t);
    const tint=.91+.05*Math.cos(a)+.025*Math.sin(seed*2.13)+.055*Math.sin(t*PI);c.push(tint,tint,tint,1);
    if(j){const r=(j-1)*cols+i,s=(j-1)*cols+(i+1)%cols;ix.push(r,r+cols,s,s,r+cols,s+cols);}
   }
  }
  // Closed tapered ends, no cut-off tube bottoms.
  for(let i=1;i<cols-1;i++){ix.push(0,i+1,i);const k=rows*cols;ix.push(k,k+i,k+i+1);}
  append(key,p,ix,uv,c);
 }
 const isClassic=style==='classic',pony=style==='ponytail',bob=style==='bob'||style==='curly bob',curly=style==='long curls'||style==='curly bob',waves=style==='layered waves'||curly;
 // Full continuous fitted crown with a shaped, asymmetrical hairline.
 // Surface flow is sculpted into broad overlapping masses, not a scalp
 // plastered with uniform vertical cylindrical strands.
 const part=style==='classic'?.09:style==='layered waves'?-.069:style==='long'?.017:-.023;
 const prof=[[-.23,.301,.279,0,.012],[-.12,.369,.330,0,-.004],[.015,.404,.366,0,-.010],[.16,.390,.370,0,-.014],[.28,.35,.335,0,-.018],[.37,.29,.284,0,-.023],[.43,.19,.195,0,-.023],[.465,.07,.077,0,-.025],[.475,.002,.002,0,-.025]];
 function ringProfile(y){
  let i=0;while(i<prof.length-2&&y>prof[i+1][0])i++;const A=prof[i],C=prof[i+1],t=clamp((y-A[0])/(C[0]-A[0]));
  const P=prof[Math.max(0,i-1)],N=prof[Math.min(prof.length-1,i+2)],h=C[0]-A[0];return A.slice(1).map((v,j)=>{let k=j+1,d0=(C[k]-P[k])/(C[0]-P[0]||h)*h,d1=(N[k]-A[k])/(N[0]-A[0]||h)*h;return mix(v,C[k],t*t*(3-2*t))+t*(1-t)*(d0*(1-t)-d1*t);});
 }
 function crownPoint(u,v){
  const a=TAU*v,fr=Math.max(0,Math.cos(a)),side=Math.sin(a),rear=Math.max(0,-Math.cos(a)),nearPart=Math.exp(-(((side-part)/.15)**2))*fr;
  const hairline=isClassic?-.035+.25*fr**.66-.155*rear+.033*side*fr
    :pony?-.052+.30*fr**.74-.16*rear
    :-.061+.28*fr**.78-.13*rear+.032*nearPart+.038*side*fr;
  const y=mix(hairline,.474,u),[rx,rz,,cz]=ringProfile(y);
  const embedded=.91+.092*smooth(0,.145,u),flow=Math.sin(PI*u)**.65;
  const skew=(isClassic?1.24:pony?.62:.63)*u+.30*Math.sin(a)*u;
  const ridge=(.011+.009*fr+(curly?.009:0))*Math.cos(a*(isClassic?8:curly?9:11)+skew*(curly?7:5))*flow;
  const bulk=(isClassic?.038:.023)*flow*(.45+.55*fr);
  const Y=y+(isClassic?.045:.026)*fr*flow*(.85+.28*Math.sin(a+.9));
  const shift=isClassic?-.037*fr*flow:part*.06*fr*flow;
  return [(rx*embedded+ridge+bulk)*Math.sin(a)+shift,Y,cz+(rz*embedded+ridge+bulk)*Math.cos(a)];
 }
 function smooth(a,b,x){let t=clamp((x-a)/(b-a));return t*t*(3-2*t);}
 patch('crown',simple?20:32,simple?36:60,crownPoint,{flip:true,shade:(u,v)=>.96+.035*Math.cos(v*TAU*9+2.1*u)*Math.sin(PI*u)});
 if(isClassic){
  // Six shallow sculpted brush-sweeps follow the curvature of the
  // continuous crown precisely. The root and temple ends disappear into
  // the scalp; no floating tuft caps or separately coloured blocks.
  function onCrown(u,v,w,d,inset=0){const [x,y,z]=crownPoint(u,v);const radial=new V(x,Math.max(.025,y+.02)*.68,z).normalize();return [x-radial.x*inset,y-radial.y*inset,z-radial.z*inset,w,d];}
  for(let i=0;i<6;i++){
   const t=i/5,v=.035+.025*t,w=.035+.007*Math.sin(t*PI);
   ribbon('crown',[onCrown(.06+.035*t,v,.005,.004,.020),
    onCrown(.24+.07*t,v-.028,w*.75,.018,.008),
    onCrown(.43+.09*t,v-.078,w,.020,.007),
    onCrown(.50+.07*t,v-.148,w*.94,.018,.006),
    onCrown(.34+.055*t,v-.229,w*.70,.013,.008),
    onCrown(.12+.025*t,v-.275,.004,.003,.020)],i);
  }
  for(let i=0;i<3;i++){const t=i/2,v=.04+.024*t;ribbon('crown',[onCrown(.08,v,.005,.004,.020),onCrown(.30,v+.039,.040,.019,.008),onCrown(.27,v+.10,.043,.018,.008),onCrown(.075,v+.19,.005,.004,.02)],20+i);}
 }else if(pony){
  // Smooth pulled-back temple locks feed a unified tied ponytail. The
  // tail is one tapered sculpted mass with several subtle outer ribbons.
  for(const s of [-1,1])for(let i=0;i<6;i++){
   const t=i/5;ribbon('crown',[[s*(.04+.23*t),.343-.09*t,.265-.03*t,.006,.006],
    [s*(.14+.18*t),.383-.04*t,.157-.025*t,.043,.019],[s*(.25+.08*t),.33-.045*t,-.09,.05,.024],
    [s*(.159+.11*t),.25-.013*t,-.28,.043,.019],[s*.05,.225,-.351,.006,.005]],i+10*s);
  }
  const knot=[[0,.225,-.337,.065,.069],[0,.173,-.428,.115,.104],[.025,-.018,-.476,.119,.107],
   [.046,-.26,-.535,.115,.103],[.015,-.50,-.58,.087,.078],[-.04,-.74,-.56,.045,.045],[-.063,-.88,-.53,.002,.003]];
  ribbon('tail',knot,1);
  for(let i=0;i<6;i++){const a=i*TAU/6;ribbon('tail',knot.map(([x,y,z,w,d],j)=>[x+Math.cos(a)*w*.80,y+.035*Math.sin(j*.9+i),z+Math.sin(a)*d*.82,w*.38,d*.34]),13+i);}
  // Tiny neutral tie nestled securely behind the head.
  const ring=[];for(let i=0;i<=12;i++){const a=i*TAU/12;ring.push([.074*Math.cos(a),.2+.024*Math.sin(a),-.396+.06*Math.sin(a),.014,.013]);}ribbon('tail',ring,7);
 }else{
  const length=bob?.66:style==='long'?1.16:1.32,A=.25,D=-PI-.25,rows=simple?26:40,cols=simple?40:64;
  // Continuous flowing fall. Sculpted broad ridge waves follow the
  // curve of the head down into a rounded, layered and irregular hem.
  function field(u,v,inner=false){
   const a=mix(A,D,v),s=Math.cos(a),back=Math.sin(a),mid=Math.sin(PI*u),fall=Math.pow(u,.85),edge=Math.abs(s);
   const amp=style==='long'?.024:style==='layered waves'?.069:curly?.080:.030;
   const phase=v*TAU*(curly?9:11)+(waves?3.4:1.4)*Math.sin(u*4.65)+u*1.7;
   const groove=(.012+.011*mid)*Math.cos(phase);
   const surfWave=Math.sin(u*(curly?13.5:8.3)+v*TAU*.78),swell=(.355+.057*mid+amp*surfWave*(.18+.82*mid)+groove);
   const longBack=(1-edge)*.15;
   const layered=.084*Math.sin(v*TAU*3+.5)+.061*Math.cos(v*TAU*7+.8);
   const y=.235-(length+.24+longBack)*u+layered*u*u*(bob?.55:1);
   const sideWave=(style==='long'?.018:curly?.073:.083)*Math.sin(7.6*u+v*TAU*.32)*Math.sin(PI*u);
   const x=s*(swell+.095*fall*(bob?.5:1)-.024*u*u+sideWave);
   const z=back*(.330+.126*fall+.035*mid+groove)+(back<0?-.085*fall:-.18*fall)+.040*mid*Math.sin(u*7+v*TAU)*(waves?1:.34);
   const thickness=inner?.047*(1-.35*u):0;
   return [x-s*thickness,y+(inner?.014:0),z-back*thickness];
  }
  patch('fall',rows,cols,(u,v)=>field(u,v,false),{flip:false,shade:(u,v)=>.93+.052*Math.cos(v*TAU*11+(waves?3.4:1.4)*Math.sin(u*4.65)+u*1.7)});
  patch('fall',rows,cols,(u,v)=>field(u,v,true),{flip:true,shade:()=>.82});
  patch('fall',3,cols,(u,v)=>{
   const p=field(1,v,false),q=field(1,v,true),t=.5-.5*Math.cos(PI*u);
   return [mix(p[0],q[0],t),mix(p[1],q[1],t)-.019*Math.sin(PI*u),mix(p[2],q[2],t)];
  },{flip:false,shade:()=>.91});
  for(const v of [0,1])patch('fall',rows,2,(u,t)=>{const p=field(u,v,false),q=field(u,v,true);return p.map((n,k)=>mix(n,q[k],t));},{flip:v===1});
  // A few broad side-swept sculpted locks cross the crown/fall junction
  // and frame the face. The crown itself is full; these embellish rather
  // than hanging like unrelated noodles.
  for(const s of [-1,1])for(let i=0;i<2;i++){
   const t=i,rootZ=.267-.075*t,w=.064+.013*Math.sin(t*PI),asym=s*part,frontLength=length*(bob?.96:i===0?.84:1.025);
   const wave=waves?(curly?.102:.111):.026;
   const path=[[part+s*.042,.294+.034*t,rootZ-.123,.004,.003],
    [part+s*(.105+.026*t),.321+.04*t,rootZ-.006,w*.78,.020],
    [s*(.212+.027*t)+asym*.36,.256+.05*t,rootZ+.080,w*1.09,.039],
    [s*(.320+.014*t),.137+.06*t,rootZ+.018,w*.97,.032],
    [s*(.381+.015*t),-.019,rootZ-.093,w*.91,.035],
    [s*(.389+.023*t+wave*.72*Math.sin(1.8+i*.8)),-frontLength*.28,rootZ-.146+(waves?.048:0),w*1.06,.047],
    [s*(.399+.020*t-wave*.58*Math.cos(i*.41)),-frontLength*.49,rootZ-.175,w*.96,.039],
    [s*(.430+.022*t+wave*.64*Math.cos(i*.7)),-frontLength*.73,rootZ-.241+(waves?.058:0)*Math.cos(i),w*.78,.036],
    [s*(.440+.023*t-wave*.31),-frontLength*.89-t*.035,rootZ-.285,.036,.025],
    [s*(.384+.017*t+wave*.34),-frontLength-.058*t,rootZ-.365,.002,.003]];
   ribbon('fringe',path,i+12*s);
   const lower=path.slice(3);lower[0]=[...lower[0].slice(0,3),.013,.009];ribbon('hat-fall',lower,i+12*s);
  }
  for(const s of [-1,1]){
   const under=[ [s*.326,.12,.083,.005,.005],[s*.377,-.034,.093,.048,.032],[s*.363,-length*.31,.033,.055,.036],[s*.382,-length*.58,-.074,.055,.034],[s*.353,-length*.81,-.167,.036,.027],[s*.331,-length*.93,-.235,.003,.004] ];
   ribbon('fall',under,64+s);
  }
  if(curly){
   // Clearly recognisable styled ringlets: variable spring radius,
   // alternating handedness, broad sculpted curls and tapered ends. The
   // underlying mass closes gaps between curls without a flat curtain.
   const count=bob?(simple?8:10):(simple?10:13);
   for(let i=0;i<count;i++){
    const t=(i+.4)/count,a=.16+(-PI-.32)*t,s=Math.cos(a),back=Math.sin(a),turns=(bob?1.25:2.05)+.34*Math.sin(i*2.7),hand=i%3===0?-1:1,phase=i*1.91;
    const l=length*(.88+.17*Math.sin(i*2.1+.6))+.052*Math.sin(i),path=[],sections=bob?13:16;
    for(let j=0;j<=sections;j++){
     const u=j/sections,arc=phase+hand*TAU*turns*u,reach=(.022+.066*Math.sin(PI*u)**.67)*smooth(0,.16,u);
     const R=.356+.075*Math.sin(PI*u)+.055*u+.024*Math.sin(u*8.3+i)-.064*(1-smooth(0,.21,u));
     const tang=reach*Math.sin(arc),radial=reach*Math.cos(arc);
     const X=(R+radial)*s-tang*back,Z=(R+.081*u+radial)*back+tang*s-.085*u;
     const Y=.135-(l+.11)*u+.024*Math.sin(arc+1)*Math.sin(PI*u);
     const w=(.034+.013*Math.sin(PI*u))*(1-.30*u);
     path.push([X,Y,Z,j===0?.004:j===sections?.002:w,j===0?.004:j===sections?.003:w*.79]);
    }
    ribbon('fall',path,80+i);
   }
  }else for(let i=0;i<5;i++){
   const t=(i+.5)/5,a=-.20+(-PI+.4)*t,w=.055+.016*Math.sin(PI*t),l=length+.1+.052*Math.sin(i*4.4);
   const path=[];
   for(let j=0;j<=7;j++){
    const u=j/7,theta=a+(waves?.15:.031)*Math.sin(u*7.1+i*.84),
      rr=.355+.066*Math.sin(PI*u)+(waves?.031:.011)*Math.sin(u*8.3+i*.7);
    const x=rr*Math.cos(theta),z=(rr+.076*u)*Math.sin(theta)-.087*u;
    path.push([x*(j===0?.91:1),.195-(l+.15)*u,z+(j===0?.044:0),j===0?.005:j===7?.003:w*(1-.50*u),j===0?.004:j===7?.004:.018*(1-.29*u)]);
   }
   ribbon('fall',path,80+i);
  }

 }
 for(const [key,g] of buckets){
  const mesh=new B.Mesh('avatar-portrait-hair-'+key+'-'+style.replaceAll(' ','-'),scene),vd=new B.VertexData();
  B.VertexData.ComputeNormals(g.positions,g.indices,g.normals);
  // Determine every outer surface's front orientation at build time. A
  // two-sided hair material is unnecessary; closed volume from both sides.
  Object.assign(vd,g);vd.applyToMesh(mesh);
  mesh.metadata={portraitHair:style,crown:key==='crown'||key==='fringe',hatOnly:key==='hat-fall'};
  add(mesh,hair,skinHead);parts.push(mesh);
 }
 return parts;
}
