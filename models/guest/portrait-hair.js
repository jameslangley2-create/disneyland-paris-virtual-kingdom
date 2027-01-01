import {hasBakedPortrait,makeBakedPortrait} from "./portrait-baked.js?v=premium-avatar-0053";
// Purpose-built cartoon hair volumes. A continuous, rounded silhouette and
// overlapping broad ribbons replace the old vertical tube curtain. Every
// style is built lazily and shares the existing head rig and hair tint.
const TAU=Math.PI*2,PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
export const PORTRAIT_HAIR_STYLES=Object.freeze(['classic','curly','side part','long','layered waves','long curls','bob','curly bob','ponytail','taper fade','textured crop','slick back']);
export const CHAMPION_HAIR_STYLES=Object.freeze(['long','layered waves','long curls','bob','curly bob','ponytail']);
export function buildPortraitHair({B,scene,skinHead,hair,add,simple,style,bakeSource=false}){
 const V=B.Vector3,parts=[],buckets=new Map(),usingBake=!bakeSource&&hasBakedPortrait(style,simple);
 const group=(key)=>{if(!buckets.has(key))buckets.set(key,{positions:[],indices:[],normals:[],uvs:[],colors:[]});return buckets.get(key);};
 function append(key,position,index,uv,colors){
  const g=group(key),base=g.positions.length/3;g.positions.push(...position);g.uvs.push(...uv);g.colors.push(...colors);for(const i of index)g.indices.push(i+base);
 }
 // Rounded double-layered continuous surface; the core never shows gaps
 // between foreground locks. Curved hem scallops are deliberate and
 // softened by actual volumetric end sections.
 function patch(key,rows,cols,fn,{flip=false,shade=()=>1}={}){
  if(usingBake&&(key==="crown"||key==="fringe"))return;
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
  if(usingBake&&(key==="crown"||key==="fringe"))return;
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
    const tint=.88+.080*Math.cos(a)+.027*Math.sin(seed*2.13)+.070*Math.sin(t*PI);c.push(tint*1.018,tint,tint*.985,1);
    if(j){const r=(j-1)*cols+i,s=(j-1)*cols+(i+1)%cols;ix.push(r,r+cols,s,s,r+cols,s+cols);}
   }
  }
  // Closed tapered ends, no cut-off tube bottoms.
  for(let i=1;i<cols-1;i++){ix.push(0,i+1,i);const k=rows*cols;ix.push(k,k+i,k+i+1);}
  append(key,p,ix,uv,c);
 }
 const isClassic=style==='classic'||style==='side part',shortCurly=style==='curly',pony=style==='ponytail',bob=style==='bob'||style==='curly bob',curly=style==='long curls'||style==='curly bob',waves=style==='layered waves'||curly,shortGroom=['taper fade','textured crop','slick back'].includes(style),fade=style==='taper fade',crop=style==='textured crop',slick=style==='slick back';
 // Full continuous fitted crown with a shaped, asymmetrical hairline.
 // Surface flow is sculpted into broad overlapping masses, not a scalp
 // plastered with uniform vertical cylindrical strands.
 const part=style==='classic'?.14:style==='side part'?.20:slick?.16:fade?.11:crop?.025:style==='layered waves'?-.096:style==='long'?.018:shortCurly?.06:-.023;
 const prof=[[-.23,.301,.279,0,.012],[-.12,.369,.330,0,-.004],[.015,.404,.366,0,-.010],[.16,.390,.370,0,-.014],[.28,.35,.335,0,-.018],[.37,.29,.284,0,-.023],[.43,.19,.195,0,-.023],[.465,.07,.077,0,-.025],[.475,.002,.002,0,-.025]];
 function ringProfile(y){
  let i=0;while(i<prof.length-2&&y>prof[i+1][0])i++;const A=prof[i],C=prof[i+1],t=clamp((y-A[0])/(C[0]-A[0]));
  const P=prof[Math.max(0,i-1)],N=prof[Math.min(prof.length-1,i+2)],h=C[0]-A[0];return A.slice(1).map((v,j)=>{let k=j+1,d0=(C[k]-P[k])/(C[0]-P[0]||h)*h,d1=(N[k]-A[k])/(N[0]-A[0]||h)*h;return mix(v,C[k],t*t*(3-2*t))+t*(1-t)*(d0*(1-t)-d1*t);});
 }
 function crownPoint(u,v){
  const a=TAU*v,fr=Math.max(0,Math.cos(a)),side=Math.sin(a),rear=Math.max(0,-Math.cos(a)),nearPart=Math.exp(-(((side-part)/.15)**2))*fr;
  const hairline=shortGroom?(fade?.012+.224*fr**.75-.095*rear+.021*nearPart+.034*Math.sin(a)**2*(1-fr):crop?-.030+.224*fr**.72-.122*rear+.011*Math.sin(a*13)*fr:slick?-.026+.288*fr**.72-.136*rear+.031*nearPart:0)
    :isClassic?(style==='classic'?-.014+.271*fr**.72-.134*rear+.044*side*fr+.044*nearPart:-.032+.267*fr**.72-.145*rear+.041*side*fr+.037*nearPart)
    :shortCurly?-.038+.285*fr**.75-.134*rear:pony?-.052+.30*fr**.74-.16*rear
    :-.061+.28*fr**.78-.13*rear+.032*nearPart+.038*side*fr;
  const y=mix(hairline,.474,u),[rx,rz,,cz]=ringProfile(y);
  const embedded=.91+.092*smooth(0,.145,u),flow=Math.sin(PI*u)**.65;
  const skew=(isClassic?1.24:pony?.62:.63)*u+.30*Math.sin(a)*u;
  const ridge=(shortGroom?.004+.006*fr:isClassic?.009+.009*fr:.014+.012*fr+(curly||shortCurly?.010:0))*Math.cos(a*(shortGroom?(slick?14:17):isClassic?10:curly?9:11)+skew*(curly?7:5))*flow;
  const waveFront=Math.exp(-(((Math.sin(a)+.36)/.66)**2))*fr*flow;
  const bulk=(shortGroom?(fade?(.004+.011*fr+.010*smooth(.30,.78,u)):crop?.019:.025):isClassic?(style==='side part'?.021:.022):shortCurly?.045:.028)*flow*(.45+.55*fr)+(isClassic?.043:slick?.021:0)*waveFront-(isClassic?.029:slick?.016:0)*nearPart*flow;
  const Y=y+(shortGroom?(fade?.019:crop?.023:.052):isClassic?(style==='side part'?.035:.068):shortCurly?.037:.035)*fr*flow*(.75+.40*Math.sin(a+.9))+(isClassic?.029*waveFront:slick?.014*waveFront:0)+(shortCurly?.045*u**1.3:0);
  const shift=isClassic?-.031*fr*flow:slick?-.020*fr*flow:part*.08*fr*flow;
  const closeFit=shortGroom?(fade?.942+.048*smooth(.12,.64,u)+.015*fr*(1-u):.982+.012*smooth(.24,.76,u)):isClassic?(style==='classic'?.955+.038*fr*flow:.975+.02*fr*flow):1;
  return [(rx*embedded*closeFit+ridge+bulk)*Math.sin(a)+shift,Y,cz+(rz*embedded*closeFit+ridge+bulk)*Math.cos(a)];
 }
 function smooth(a,b,x){let t=clamp((x-a)/(b-a));return t*t*(3-2*t);}
 const crownRows=simple?25:38,crownCols=simple?44:72;
 patch('crown',crownRows,crownCols,crownPoint,{flip:true,shade:(u,v)=>shortGroom?(fade?.63+.35*smooth(.05,.62,u)+.09*Math.max(0,Math.cos(v*TAU))*(1-u):.92)+.038*Math.cos(v*TAU*(slick?14:18)+2.1*u)*Math.sin(PI*u):.91+.060*Math.cos(v*TAU*9+2.1*u)*Math.sin(PI*u)});
 // The tall fireworks hat covers only the fitted upper crown. Keeping a
 // separate low, continuous hairline preserves the original long style's
 // temple silhouette without intersecting the brim or exposing the generic
 // compact scalp beneath its disconnected lower locks.
 if(CHAMPION_HAIR_STYLES.includes(style)&&!bakeSource){
  const safeTop=v=>{const a=TAU*v,target=.282+.031*Math.sin(a)**2;let lo=0,hi=1;for(let i=0;i<12;i++){const mid=(lo+hi)/2;if(crownPoint(mid,v)[1]<=target)lo=mid;else hi=mid;}return Math.max(.02,lo);};
  const columns=simple?48:64,top=Array.from({length:columns+1},(_,i)=>safeTop(i/columns));
  patch('champion-cap',simple?15:21,columns,(u,v)=>{
   const a=TAU*v,[x,y,z]=crownPoint(u*top[Math.round(v*columns)],v);
   // A tiny outward blend keeps the continuous cap above shaped skin at
   // the temple seam; the tapered edge still sinks naturally into the scalp.
   const inset=.014+.008*Math.sin(Math.PI*u);
   return [x+Math.sin(a)*inset,y,z+Math.cos(a)*inset];
  },{flip:true,shade:(u,v)=>.92+.045*Math.cos(v*TAU*9+2.1*u)*Math.sin(PI*u)});
 }

 // A closed interior volume for Blender's sculpt union, kept inside the
 // skull envelope. Runtime fallback need not render interior triangles.
 if(bakeSource){
  const inner=(u,v)=>{const [x,y,z]=crownPoint(u,v),a=v*TAU,w=.057*Math.max(.025,Math.cos(PI*u*.5));return [x-Math.sin(a)*w,y-.035*Math.sin(PI*u*.5),z-Math.cos(a)*w];};
  patch('crown',crownRows,crownCols,inner,{flip:false,shade:()=>.8});
  for(const edge of [0,1])patch('crown',1,crownCols,(t,v)=>{const p=crownPoint(edge,v),q=inner(edge,v);return p.map((x,k)=>mix(x,q[k],t));},{flip:edge===0});
 }
 if(isClassic){
  // Separate, ordered side-swept sculpt ribbons emerging at the part.
  // Their shallow overlap follows the actual scalp; taper each root and
  // tip, creating a defined, natural hairline and a groomed silhouette
  // rather than inflated round tufts. Side Part is a lower, tidier style.
  function onCrown(u,v,w,d,inset=0){const [x,y,z]=crownPoint(u,v);const radial=new V(x,Math.max(.025,y+.02)*.68,z).normalize();return [x-radial.x*inset,y-radial.y*inset,z-radial.z*inset,w,d];}
  const comb=style==='side part'?.77:1;
  for(let i=0;i<9;i++){
    const t=i/8,v=.042+.031*t,w=(.036+.012*Math.sin(t*PI))*comb;
    ribbon('crown',[onCrown(.08+.05*t,v,.004,.003,.018),
      onCrown(.23+.082*t,v-.027,w*.76,.017*comb,-.003),
      onCrown(.42+.08*t,v-.077,w,.025*comb,-.011),
      onCrown(.51+.065*t,v-.148,w*.92,.021*comb,-.009),
      onCrown(.38+.04*t,v-.218,w*.67,.014*comb,-.002),
      onCrown(.15+.027*t,v-.267,.004,.003,.016)],i);
  }
  for(let i=0;i<5;i++){
    const t=i/4,v=.046+.022*t;
    ribbon('crown',[onCrown(.09,v,.004,.003,.017),onCrown(.29+.055*t,v+.032,.032*comb,.018*comb,-.003),
      onCrown(.28+.035*t,v+.10,.034*comb,.016*comb,-.004),onCrown(.085,v+.188,.004,.003,.017)],20+i);
  }
  // Subtle front sweep across the brow with a tapered temple tip; never
  // crosses the eye or disconnects from the scalp.
  ribbon('crown',[[.122,.313,.248,.005,.003],[.024,.358,.323,.039,.020],[-.091,.373,.350,.048,.025],
    [-.207,.315,.324,.046,.023],[-.293,.219,.244,.027,.014],[-.322,.169,.171,.004,.003]],42);
  if(style==='classic')for(let i=0;i<4;i++){
    const t=i/3,v=.025+.017*t;
    // Short tapered contour locks carve a believable asymmetrical front
    // hairline. The root stays in the main swept crown; tips curve along
    // the forehead without becoming dangling noodle shapes.
    ribbon('crown',[onCrown(.30+.031*t,v,.004,.003,.012),onCrown(.25+.027*t,v-.035,.024,.013,-.005),
      onCrown(.16+.04*t,v-.075,.022,.012,-.004),onCrown(.085+.03*t,v-.13,.015,.008,-.001),onCrown(.07+.02*t,v-.17,.003,.002,.009)],56+i);
  }
 }else if(shortGroom){
  // Three stand-alone original short-hair sculpts, not the legacy tube
  // grooms. Rounded, tightly fitted side/nape volume, deliberately groomed
  // hairlines and closed overlapping strands on the crown. All their
  // underside geometry remains within existing headwear clearance.
  function combOn(u,v,w,d,inset=0){const [x,y,z]=crownPoint(u,v);const radial=new V(x,Math.max(.025,y+.02)*.70,z).normalize();return[x-radial.x*inset,y-radial.y*inset,z-radial.z*inset,w,d];}
  if(fade){
    // Faded sides keep the low silhouette while the top is swept across
    // one deliberate part. Ends are irregular, close to the scalp.
    for(let i=0;i<14;i++){
      const t=i/13,v=.012+.136*t,w=.020+.012*Math.sin(t*PI),j=Math.sin(i*4.2);
      ribbon('crown',[combOn(.20+.055*t,v,.003,.002,.014),combOn(.39+.055*t,v-.024,w*.80,.012,-.003),combOn(.57+.045*t,v-.075,w,.020,-.008),
        combOn(.64+.038*t,v-.145,w*.88,.016,-.006),combOn(.47+.04*t,v-.205,w*.60,.010,.000),combOn(.23+.028*j,v-.267,.003,.002,.015)],i+180);
    }
    for(let i=0;i<6;i++){const v=.055+i*.027; ribbon('crown',[combOn(.26,v,.003,.003,.013),combOn(.44,v+.035,.022,.013,-.002),combOn(.38,v+.082,.025,.012,-.003),combOn(.21,v+.14,.003,.002,.012)],i+210);}
  }else if(crop){
    // Short irregular textured locks sweep up and subtly forward, not
    // upright pegs. Small variations across three fitted rows create
    // a natural cropped edge and sculpts readable at park distance.
    const rings=[{n:16,u:.22},{n:21,u:.44},{n:17,u:.67}];let id=0;
    for(const f of rings)for(let i=0;i<f.n;i++){
      const v=(i+.21*f.u)/f.n,j=Math.sin(i*3.7+f.u*8),u=f.u+.025*j,w=.019+.010*(.5+.5*Math.cos(i*2.91));
      ribbon('crown',[combOn(u-.09,v,.003,.002,.014),combOn(u+.015,v+.011*j,w*.78,.014,-.003),combOn(u+.13,v+.020+.01*j,w,.018,-.006),combOn(u+.22,v+.043,w*.65,.010,-.001),combOn(u+.26,v+.049,.003,.002,.013)],id++);
    }
    for(let i=0;i<6;i++){const v=.015+.032*i,j=Math.sin(i*3.4);ribbon('crown',[combOn(.28,v,.003,.002,.010),combOn(.16+.02*j,v+.012,.025,.014,-.004),combOn(.09+.014*j,v+.020,.018,.011,-.001),combOn(.066,v+.031,.003,.002,.013)],i+267);}
  }else{
    // Slick back has uninterrupted combed ridges from the raised
    // forehead over the crown into a fitted nape, with a clean side part.
    for(let i=0;i<13;i++){
      const t=i/12,v=-.11+.22*t,w=.019+.009*Math.sin(PI*t),curve=.020*(t-.5);
      ribbon('crown',[combOn(.12,v,.003,.003,.016),combOn(.34,v+curve,w*.9,.014,-.004),combOn(.61,v+curve*1.4,w,.018,-.006),combOn(.84,v+.018,w*.77,.013,-.004),combOn(.95,v+.028,w*.49,.007,-.001),combOn(.87,.49-v,w*.54,.009,-.002),combOn(.49,.50-v,w*.76,.009,-.001),combOn(.15,.50-v,.003,.002,.013)],i+285);
    }
  }
 }else if(shortCurly){
  // Curled quiff sculpt: coils lie against a full crown, like individual
  // overlapping comma-shaped locks. Radial roots are embedded into the
  // authored scalp and the Blender union fuses each soft curl seam.
  // This replaces the old floating 'pretzel' arches.
  const fields=[{count:9,u:.77,size:.061},{count:15,u:.51,size:.071},{count:19,u:.25,size:.057},{count:21,u:.11,size:.039}];
  const up=new V(0,1,0);let id=0;
  for(const f of fields)for(let i=0;i<f.count;i++){
   const phase=(i+.37*f.u)*TAU/f.count,at=(i+.21*Math.sin(i*2.4+f.u))/f.count;
   const pos=V.FromArray(crownPoint(f.u,at)),normal=new V(pos.x,Math.max(.05,pos.y+.10)*.70,pos.z).normalize();
   let tangent=V.Cross(up,normal);if(tangent.lengthSquared()<.001)tangent=new V(1,0,0);tangent.normalize();const bitangent=V.Cross(normal,tangent).normalize();
   const size=f.size*(.88+.15*Math.sin(i*3.79+f.u*5)),hand=i%3===1?-1:1,turn=(5.08+.48*Math.sin(i*2.71))*hand,path=[];
   for(let j=0;j<=12;j++){
    const t=j/12,theta=phase+turn*t,R=size*(1.02-.62*t),lift=size*(.13+.46*Math.sin(PI*t))-.018*(1-smooth(0,.15,t));
    const q=pos.add(tangent.scale(Math.cos(theta)*R)).add(bitangent.scale(Math.sin(theta)*R*.90)).add(normal.scale(lift));
    const w=size*.59*Math.sin(PI*t)**.56+.003;
    path.push([q.x,q.y,q.z,w,w*.68]);
   }
   ribbon('crown',path,id++);
  }
  // Sweeping front curl with a natural lifted quiff and tucked tips.
  ribbon('crown',[[-.19,.342,.243,.008,.006],[-.165,.395,.315,.039,.026],[-.097,.431,.358,.053,.037],[-.024,.392,.397,.051,.035],[.014,.325,.389,.043,.029],[-.014,.285,.358,.024,.016],[-.060,.306,.333,.005,.004]],60);
  ribbon('crown',[[.106,.355,.251,.007,.005],[.177,.408,.308,.042,.029],[.238,.375,.345,.051,.035],[.259,.305,.331,.043,.027],[.211,.261,.313,.024,.017],[.177,.282,.28,.005,.004]],61);
  // Uneven short front curls break the hairline and fall naturally
  // over the upper forehead, without reaching the brow or eye envelope.
  ribbon('crown',[[.054,.337,.323,.006,.004],[.022,.325,.360,.033,.025],[-.030,.290,.373,.028,.023],[-.057,.246,.363,.022,.018],[-.022,.226,.361,.020,.016],[.001,.248,.354,.015,.012],[-.021,.264,.341,.004,.004]],63);
  ribbon('crown',[[.165,.310,.280,.006,.004],[.128,.277,.323,.025,.020],[.100,.239,.339,.020,.017],[.123,.217,.326,.016,.013],[.146,.232,.307,.004,.004]],64);
  ribbon('crown',[[-.225,.294,.241,.007,.005],[-.261,.254,.276,.027,.019],[-.247,.213,.282,.021,.016],[-.223,.208,.262,.004,.003]],65);
  ribbon('crown',[[-.287,.265,.121,.007,.006],[-.337,.264,.178,.039,.026],[-.363,.203,.192,.045,.031],[-.335,.159,.177,.024,.018],[-.306,.178,.15,.003,.003]],62);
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
  const length=bob?.68:style==='long'?1.23:1.39,A=.25,D=-PI-.25,rows=simple?26:40,cols=simple?40:64;
  // Continuous flowing fall. Sculpted broad ridge waves follow the
  // curve of the head down into a rounded, layered and irregular hem.
  function field(u,v,inner=false){
   const mid=Math.sin(PI*u),fall=Math.pow(u,.85),twist=(waves?.082:.018)*Math.sin(u*6.8+v*TAU*.81)*mid;
   const a=mix(A,D,v)+twist,s=Math.cos(a),back=Math.sin(a),edge=Math.abs(s);
   const amp=style==='long'?.024:style==='layered waves'?.085:curly?.072:.030;
   const phase=v*TAU*(curly?9:11)+(waves?3.4:1.4)*Math.sin(u*4.65)+u*1.7;
   const groove=(.012+.011*mid)*Math.cos(phase);
   const surfWave=Math.sin(u*(curly?13.5:8.3)+v*TAU*.78),swell=(.355+.057*mid+amp*surfWave*(.18+.82*mid)+groove);
   const longBack=(1-edge)*.15;
   const layered=.100*Math.sin(v*TAU*3+.5)+.066*Math.cos(v*TAU*7+.8);
   const y=.235-(length+.24+longBack)*u+layered*u*u*(bob?.55:1);
   const sideWave=(style==='long'?.018:curly?.073:.083)*Math.sin(7.6*u+v*TAU*.32)*Math.sin(PI*u);
   const x=s*(swell+.095*fall*(bob?.5:1)-.048*u**4+sideWave);
   const z=back*(.330+.126*fall+.035*mid+groove+amp*.83*surfWave*(.17+.83*mid)-.048*u**4)+(back<0?-.085*fall:-.18*fall)+.040*mid*Math.sin(u*7+v*TAU)*(waves?1:.34);
   const thickness=inner?.079*(1-.32*u):0;
   return [x-s*thickness,y+(inner?.014:0),z-back*thickness];
  }
  patch('fall',rows,cols,(u,v)=>field(u,v,false),{flip:false,shade:(u,v)=>.93+.052*Math.cos(v*TAU*11+(waves?3.4:1.4)*Math.sin(u*4.65)+u*1.7)});
  patch('fall',rows,cols,(u,v)=>field(u,v,true),{flip:true,shade:()=>.82});
  patch('fall',3,cols,(u,v)=>{
   const p=field(1,v,false),q=field(1,v,true),t=.5-.5*Math.cos(PI*u);
   return [mix(p[0],q[0],t),mix(p[1],q[1],t)-.019*Math.sin(PI*u),mix(p[2],q[2],t)];
  },{flip:false,shade:()=>.91});
  for(const v of [0,1])patch('fall',rows,2,(u,t)=>{const p=field(u,v,false),q=field(u,v,true);return p.map((n,k)=>mix(n,q[k],t));},{flip:v===1});
  if(bakeSource)patch('fall',2,cols,(t,v)=>{const p=field(0,v,false),q=field(0,v,true);return p.map((n,k)=>mix(n,q[k],t));},{flip:true,shade:()=>.84});
  // A few broad side-swept sculpted locks cross the crown/fall junction
  // and frame the face. The crown itself is full; these embellish rather
  // than hanging like unrelated noodles.
  for(const s of [-1,1])for(let i=0;i<3;i++){
   const t=i/2,rootZ=.273-.13*t,w=.055+.023*Math.sin(t*PI),asym=s*part,frontLength=length*((bob?.83+.15*t:.65+.41*t)+(waves?.045*s:0));
   const wave=waves?(curly?.121:.105):.025;
   const path=[[part+s*.042,.300+.041*t,rootZ-.123,.004,.003],
    [part+s*(.105+.026*t),.321+.04*t,rootZ-.006,w*.78,.020],
    [s*(.212+.027*t)+asym*.36,.256+.05*t,rootZ+.080,w*1.09,.039],
    [s*(.320+.014*t),.137+.06*t,rootZ+.018,w*.97,.032],
    [s*(.365+.024*t),-.019,rootZ-.117,w*.94,.038],
    [s*(.381+.032*t+wave*.66*Math.sin(1.8+i*.8+s*.5)),-frontLength*.29,rootZ-.153+(waves?.041:0),w*1.03,.046],
    [s*(.389+.029*t-wave*.51*Math.cos(i*.72+s*.4)),-frontLength*.51,rootZ-.184,w*.89,.037],
    [s*(.417+.032*t+wave*.61*Math.cos(i*.82+s*.6)),-frontLength*.73,rootZ-.228+(waves?.051:0)*Math.cos(i),w*.69,.030],
    [s*(.409+.027*t-wave*.22),-frontLength*.88-t*.035,rootZ-.281,.023,.016],
    [s*(.361+.021*t+wave*.39),-frontLength-.06*t,rootZ-.354,.0015,.002]];
   ribbon('fringe',path,i+12*s);
   const lower=path.slice(3);lower[0]=[...lower[0].slice(0,3),.013,.009];ribbon('hat-fall',lower,i+12*s);
   if(!bakeSource){
    // Connect the existing tapered under-hat lower lock to the side of the
    // fitted cap. Stop at the overlap, rather than duplicating the long fall.
    const temple=path.slice(1,5).map(k=>[...k]);temple[0]=[...temple[0].slice(0,3),.007,.005];temple[temple.length-1]=[...temple.at(-1).slice(0,3),.012,.008];
    ribbon('champion-temple',temple,i+12*s);
   }

  }
  for(const s of [-1,1]){
   const under=[ [s*.326,.12,.083,.005,.005],[s*.377,-.034,.093,.048,.032],[s*.363,-length*.31,.033,.055,.036],[s*.382,-length*.58,-.074,.055,.034],[s*.353,-length*.81,-.167,.036,.027],[s*.331,-length*.93,-.235,.003,.004] ];
   ribbon('fall',under,64+s);
  }
  if(curly){
   // Clearly recognisable styled ringlets: variable spring radius,
   // alternating handedness, broad sculpted curls and tapered ends. The
   // underlying mass closes gaps between curls without a flat curtain.
   // Sculpted face-framing C/S curls start below the ear/hat plane and
   // weave into the side mass. These make ringlets recognizable from the
   // actual front portrait, not just from the rear. Keep below-brim locks
   // independent of the crown for all existing hats.
   for(const side of [-1,1])for(let j=0;j<2;j++){
    const len=length*(.69+.24*j),parts=[],phase=j*1.48+side*.28;
    for(let i=0;i<=15;i++){
      const u=i/15,amp=.046*Math.sin(PI*u)**.58,w=(.031+.014*Math.sin(PI*u))*(1-.34*u),angle=phase+(bob?1.06:1.66)*TAU*u;
      const x=side*(.373+.040*j+.042*u+amp*Math.sin(angle)),y=-.054-len*u,z=.137-.087*j-.145*u+amp*.92*Math.cos(angle);
      parts.push([x,y,z,i===0?.003:i===15?.001:w,i===0?.003:i===15?.002:w*.72]);
    }
    ribbon('fall',parts,122+j+side*4);
   }
   const count=bob?(simple?8:10):(simple?10:13);
   for(let i=0;i<count;i++){
    const t=(i+.4)/count,a=.16+(-PI-.32)*t,s=Math.cos(a),back=Math.sin(a),turns=(bob?1.25:2.05)+.34*Math.sin(i*2.7),hand=i%3===0?-1:1,phase=i*1.91;
    const l=length*(.88+.17*Math.sin(i*2.1+.6))+.052*Math.sin(i),path=[],sections=bob?13:16;
    for(let j=0;j<=sections;j++){
     const u=j/sections,arc=phase+hand*TAU*turns*u,reach=(.017+.047*Math.sin(PI*u)**.67)*smooth(0,.16,u);
     const R=.356+.075*Math.sin(PI*u)+.055*u+.024*Math.sin(u*8.3+i)-.064*(1-smooth(0,.21,u));
     const tang=reach*.90*Math.sin(arc),radial=reach*.70*Math.cos(arc);
     const X=(R+radial)*s-tang*back,Z=(R+.081*u+radial)*back+tang*s-.085*u;
     const Y=.135-(l+.11)*u+.024*Math.sin(arc+1)*Math.sin(PI*u);
     const w=(.037+.012*Math.sin(PI*u))*(1-.29*u);
     path.push([X,Y,Z,j===0?.004:j===sections?.002:w,j===0?.004:j===sections?.003:w*.79]);
    }
    ribbon('fall',path,80+i);
   }
  }else {
   // Broad surface-attached wave ridges, derived from the underlying
   // sculpt rather than free-floating tube curves. Their roots and
   // tapered ends remain within the same outer shell, so the finished
   // Blender union has continuous side and back silhouettes.
   const count=waves?11:8;
   for(let i=0;i<count;i++){
    const t=(i+.5)/count,phase=i*1.73,l=.90+.075*Math.sin(i*3.17),path=[];
    for(let j=0;j<=10;j++){
     const u=.055+l*j/10,v=clamp(t+(waves?.040:.012)*Math.sin(u*TAU*1.3+phase)*Math.sin(u*PI));
     const P=field(Math.min(.985,u),v,false),a=mix(A,D,v),nx=Math.cos(a),nz=Math.sin(a);
     const endpoint=j===0||j===10,mid=Math.sin(j/10*PI),inset=endpoint?.024:.009+.005*Math.cos(i);
     const w=endpoint?.003:(waves?.061:.052)*(1-.31*u)*mid**.47;
     path.push([P[0]-nx*inset,P[1],P[2]-nz*inset,w,endpoint?.003:(waves?.043:.033)*mid**.55]);
    }
    ribbon('fall',path,90+i);
   }
  }

 }
 if(usingBake){const mesh=makeBakedPortrait(B,scene,style,simple);if(mesh){add(mesh,hair,skinHead);parts.push(mesh);}}
 for(const [key,g] of buckets){
  const mesh=new B.Mesh('avatar-portrait-hair-'+key+'-'+style.replaceAll(' ','-'),scene),vd=new B.VertexData();
  B.VertexData.ComputeNormals(g.positions,g.indices,g.normals);
  // Determine every outer surface's front orientation at build time. A
  // two-sided hair material is unnecessary; closed volume from both sides.
  Object.assign(vd,g);vd.applyToMesh(mesh);
  mesh.metadata={portraitHair:style,crown:key==='crown'||key==='fringe',hatOnly:key==='hat-fall'||key.startsWith('champion-')||usingBake,championOnly:key.startsWith('champion-')};
  add(mesh,hair,skinHead);parts.push(mesh);
 }
 return parts;
}

// Optional secondary hair movement on an authored closed mesh. The upper
// hairline, skull, hat anchor and ears are mathematically fixed: only the
// strands below the nape bend. Two tiny GPU morphs retain skin/cloth contact
// far more safely than rotating the entire hairstyle or uploading a mesh
// every frame. Distant/simple guests skip these optional buffers entirely.
export function attachHairMotion(B,scene,mesh,style){
 if(!['long','layered waves','long curls','bob','curly bob','ponytail','high curls'].includes(style))return null;
 const P=B.VertexBuffer.PositionKind,N=B.VertexBuffer.NormalKind,base=mesh.getVerticesData(P),indices=mesh.getIndices();
 if(!base?.length||!indices?.length||mesh.morphTargetManager)return null;
 let lowest=Infinity;for(let i=1;i<base.length;i+=3)lowest=Math.min(lowest,base[i]);if(lowest>-.35)return null;
 const manager=new B.MorphTargetManager(scene);manager.useTextureToStoreTargets=false;
 const targets=[];const length=Math.max(.42,-lowest-.13),strength=style.endsWith('bob')?.026:.047;
 for(const sign of [-1,1]){
  const positions=Float32Array.from(base),normals=new Float32Array(base.length);
  for(let i=0;i<positions.length;i+=3){const y=base[i+1];if(y>=-.13)continue;const u=clamp((-y-.13)/length,0,1),w=u*u*(3-2*u);
   positions[i]+=sign*strength*w;
   positions[i+2]-=.010*w*Math.sin(Math.PI*u*.5);
  }
  B.VertexData.ComputeNormals(positions,indices,normals);
  // Keep both GPU morph attributes live from the first frame, even at
  // neutral, avoiding shader/VAO changes as sway crosses zero.
  const morph=new B.MorphTarget('portrait-hair-lower-'+(sign<0?'left':'right'),.008,scene);morph.setPositions(positions);morph.setNormals(normals);manager.addTarget(morph);targets.push(morph);
 }
 mesh.morphTargetManager=manager;mesh.metadata={...(mesh.metadata||{}),lowerHairMotion:true,upperBindY:-.13};
 mesh.onDisposeObservable.addOnce(()=>manager.dispose());
 return {pose(time,walk,sprint,flight,lean,twist){
  if(!mesh.isEnabled())return;
  const flow=clamp(.075*Math.sin(time*1.1)+walk*(.46+.25*sprint)*Math.sin(time*5.1+twist*.8)+.25*lean+.16*flight*Math.cos(time*4.4),-.88,.88);
  targets[0].influence=.008+Math.max(0,-flow);targets[1].influence=.008+Math.max(0,flow);
 }};
}
