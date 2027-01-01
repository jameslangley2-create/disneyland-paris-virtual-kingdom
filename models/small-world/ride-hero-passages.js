// Sculpted centre-passage scenic pieces. Real thick arch surfaces and
// painted roof panels replace the overpowering block-like former cutouts.
// All spans remain above the protected moving first-person boat canal.
const PI=Math.PI,TAU=PI*2,CREAM='#f4e3c7',GOLD='#d4b27a',IVORY='#f8eddf',WOOD='#856955';
const pick=(a,i)=>a[((i%a.length)+a.length)%a.length];
function arch(w,h){const r=w*.5,b=-h*.5,s=h*.5-r;return [[-r,b],[r,b],[r,s],...Array.from({length:8},(_,i)=>[r*Math.cos((i+1)*PI/8),s+r*Math.sin((i+1)*PI/8)])];}
function window(g,x,y,z,w,h){g.relief(CREAM,x,y,z,arch(w,h),.10,PI,'plaster');g.relief('#47627b',x,y,z-.060,arch(w*.70,h*.77),.065,PI);g.box(GOLD,x,y,z-.095,.032,h*.65,.034);g.box(GOLD,x,y-.02,z-.095,w*.68,.032,.032);g.box(CREAM,x,y-h*.50,z-.08,w+.08,.090,.18);}
function column(g,x,z,h,k,r=.23){g.cyl(CREAM,x,.36,z,r*1.40,.23,1,12,0,1,1,'plaster');g.cyl(k,x,.48+h*.5,z,r,h,.93,14,0,1,1,'plaster');g.cyl(GOLD,x,h+.42,z,r*1.28,.12,1,12);g.cyl(CREAM,x,h+.52,z,r*1.47,.13,1,12);}
function archBand(g,z,rx,ry,y,width,k,compact,mode='solid'){
 const N=compact?16:24;for(let j=0;j<N;j++){const a=j*PI/N,b=(j+1)*PI/N,A=[rx*Math.cos(a),y+ry*Math.sin(a),z],B=[rx*Math.cos(b),y+ry*Math.sin(b),z],C=[(rx-width)*Math.cos(b),y+(ry-width)*Math.sin(b),z-.055],D=[(rx-width)*Math.cos(a),y+(ry-width)*Math.sin(a),z-.055];g.panel(k,[A,B,C,D],mode);g.panel(k,[D,C,[C[0],C[1],z+.22],[D[0],D[1],z+.22]],mode);}
}
function curvedRoof(g,x,y,z,w,d,k,compact){
 const N=compact?12:18,profile=t=>.33*Math.sin(PI*t)+.32*Math.pow(Math.abs(2*t-1),4)-.09;
 const at=(t,f)=>[x-w*.5+w*t,y+profile(t),z+(f?d*.5:-d*.5)];
 for(let j=0;j<N;j++){const a=j/N,b=(j+1)/N,A=at(a,false),B=at(b,false),C=at(b,true),D=at(a,true);g.panel(k,[A,B,C,D],'tile');g.panel(k,[D,C,[C[0],C[1]-.16,C[2]],[D[0],D[1]-.16,D[2]]],'tile');g.rod(GOLD,[D[0],D[1]+.012,D[2]],[C[0],C[1]+.012,C[2]],.037,6);}
 for(const s of [-1,1])g.rod(GOLD,[x+s*w*.48,y+.15,z+d*.5],[x+s*w*.52,y+.43,z+d*.5],.052,6);
}
function lantern(g,x,y,z,k,s=1){g.ell(k,x,y,z,.19*s,.26*s,.18*s,0,'glow');g.cyl(GOLD,x,y+.245*s,z,.10*s,.05*s,1,10);g.cyl(GOLD,x,y-.245*s,z,.095*s,.048*s,1,10);for(const q of [-1,1])g.tube(GOLD,[[x+q*.08*s,y+.21*s,z-.10*s],[x+q*.19*s,y,z-.10*s],[x+q*.08*s,y-.21*s,z-.10*s]],.012*s,5);}
export function buildHeroFocalPassage({g,theme,compact,motions,node,batch,root}){
 const Z=5.8;
 if(theme==='europe'){
  for(const side of [-1,1]){const x=side*4.17;g.box('#c5a685',x,.51,Z,1.69,1.02,1.68,0,'plaster');g.box('#b86f70',x,2.76,Z,1.51,4.52,1.48,0,'plaster');for(const q of [-1,1]){g.box(CREAM,x+q*.69,2.75,Z-.77,.11,4.31,.12,0,'plaster');g.box(GOLD,x+q*.69,2.75,Z-.85,.040,4.27,.045);}
   for(let j=0;j<3;j++){const y=1.48+j*1.16;g.box(CREAM,x,y-.42,Z,1.59,.11,1.56);for(const s of [-1,1])window(g,x+s*.33,y,Z-.765,.53,.82);}
   g.box(CREAM,x,4.98,Z,1.78,.24,1.79);g.box(GOLD,x,5.16,Z,1.66,.12,1.66);for(let j=0;j<4;j++){const X=x-.62+j*.42;g.box(CREAM,X,5.33,Z-.76,.20,.28,.20,0,'plaster');g.box('#c27d79',X,5.49,Z-.76,.24,.065,.24);}
   g.lathe('#995f76',x,5.47,Z,[[.84,0],[.80,.12],[.58,.46],[.25,.80],[.045,1.03]],1,1,compact?12:20,0,'tile');g.rod(GOLD,[x,6.48,Z],[x,6.76,Z],.035,6);g.ell(GOLD,x,6.70,Z,.076,.102,.076,0,'glow');
  }
  g.box('#678097',0,4.39,Z,7.90,.37,.99,0,'plaster');g.box(CREAM,0,4.60,Z-.49,7.87,.13,.14);archBand(g,Z-.51,3.25,1.06,3.28,.18,GOLD,compact);archBand(g,Z-.55,3.08,.90,3.29,.09,CREAM,compact);
  for(let j=0;j<(compact?9:13);j++){const n=compact?9:13,X=-3.55+j*7.10/(n-1);g.rod(GOLD,[X,4.21,Z-.53],[X,4.52,Z-.53],.027,5);g.ell(CREAM,X,4.38,Z-.56,.044,.044,.044);}
  const bus=node(root,'red-omnibus',-1.25,4.76,Z-.10),b=batch(bus,'omnibus');
  b.box('#bd555e',0,.34,0,1.65,.64,.63,0,'plaster');b.box('#c96b70',-.04,.96,0,1.52,.57,.65,0,'plaster');b.box(CREAM,-.04,1.26,0,1.59,.11,.71);
  for(let j=0;j<4;j++)for(const y of [.35,.96]){const X=-.59+j*.36;b.box('#586e86',X,y,-.34,.28,.29,.064);b.box('#efcd91',X,y,-.380,.23,.24,.033,0,'glow');b.box(GOLD,X,y,-.406,.026,.26,.03);}
  b.box('#e3bd7d',.85,.25,0,.17,.15,.70);for(const x of [-.56,.56])for(const z of [-.36,.36]){b.ell('#302d3b',x,.06,z,.18,.18,.07);b.ell(GOLD,x,.06,z*1.19,.070,.070,.022);}b.finish();motions.push({node:bus,kind:'bus',speed:.35,origin:-1.25});
 }else if(theme==='asia'){
  for(const s of [-1,1]){const x=s*4.15;column(g,x,Z,4.42,'#c27c77',.25);g.box('#6f8e94',x,3.86,Z,.65,.25,.69,0,'plaster');g.star(GOLD,x,4.13,Z-.41,.21,6,.55,PI);}
  g.box('#b86c6b',0,5.04,Z,8.89,.28,.80,0,'timber');g.box(GOLD,0,5.24,Z,9.07,.11,.95);curvedRoof(g,0,5.45,Z,9.31,1.25,'#4e758c',compact);curvedRoof(g,0,6.08,Z,5.14,.84,'#6d94a0',compact);
  for(let j=0;j<(compact?7:11);j++){const n=compact?7:11,x=-3.43+j*6.86/(n-1);g.rod(GOLD,[x,4.93,Z-.10],[x,4.67,Z-.10],.019,5);lantern(g,x,4.47,Z-.13,pick(['#d88c8b','#eec77e','#d2a3be'],j),.86);}
 }else if(theme==='africa'){
  for(const s of [-1,1]){const x=s*4.36;g.tube(WOOD,[[x,.40,Z],[x+s*.09,2.50,Z],[x-s*.14,4.02,Z],[x-s*.36,5.67,Z]],.19,7,'timber');for(let j=0;j<3;j++){const X=x-s*(j*.56+.13),Y=5.63+j*.17;g.rod(WOOD,[x-s*.11,4.40+j*.20,Z],[X,Y,Z],.077,6,'timber');const pts=[[-1.15,-.14],[-.90,.24],[-.48,.44],[.04,.46],[.58,.29],[1.13,.06],[.90,-.15],[.13,-.23],[-.57,-.22]];g.relief(pick(['#537e61','#7fa27d','#a1bf87'],j),X,Y,Z,pts,.17);g.relief('#a2bd86',X,Y+.08,Z-.11,pts.map(([a,b])=>[a*.82,b*.71]),.065,PI);}}
  const pts=Array.from({length:13},(_,j)=>[-3.88+j*7.76/12,5.79-.20*Math.sin(j*PI/12),Z]);g.tube(GOLD,pts,.025,5);
  for(let i=0;i<7;i++){const X=-3.15+i*1.05,Y=5.55+(i%2)*.14;g.rod(GOLD,[X,5.66,Z],[X,Y-.25,Z],.020,5);g.star(pick(['#dcb87b','#86b49b','#d78c80'],i),X,Y-.37,Z,.19,7,.59,PI);g.ell(GOLD,X,Y-.60,Z,.050,.062,.043,0,'glow');}
 }else if(theme==='latin-america'){
  for(const s of [-1,1]){column(g,s*4.12,Z,4.76,'#e2c6a9',.18);g.relief('#c77b9b',s*4.12,3.74,Z-.25,[[-.20,-.42],[-.34,.02],[-.19,.37],[.19,.37],[.34,.02],[.20,-.42]],.11,PI,'pattern');g.star(GOLD,s*4.12,3.72,Z-.32,.14,7,.49,PI);}
  for(let line=0;line<2;line++){const z=Z+line*.85,y=5.51+line*.17,n=compact?9:12,pts=Array.from({length:13},(_,j)=>[-4.1+j*8.2/12,y-.35*Math.sin(j*PI/12),z]);g.tube(GOLD,pts,.027,5);for(let j=0;j<n;j++){const x=-3.76+j*7.52/(n-1),Y=y-.35*Math.sin((j+.5)*PI/n),k=pick(['#dc8da7','#d6a9cd','#edd18b','#87bfb4','#cd8c86'],j);g.relief(k,x,Y-.27,z,[[-.28,.24],[.28,.24],[.27,-.18],[.14,-.31],[0,-.26],[-.14,-.31],[-.27,-.18]],.055,PI,'pattern');g.star(CREAM,x,Y-.26,z-.042,.12,6,.56,PI);}}
 }else if(theme==='north-america'){
  for(const s of [-1,1]){const x=s*4.12;g.box('#bb746e',x,2.74,Z,.53,5.48,.68,0,'plaster');g.box(GOLD,x,5.50,Z,1.08,.12,.71);g.box(CREAM,x,5.60,Z,1.14,.15,.75);g.box('#b57876',x,3.80,Z,.94,.17,.70);g.box(GOLD,x,3.90,Z,1.02,.075,.76);g.star(CREAM,x,4.46,Z-.38,.20,6,.55,PI);}
  g.box('#bd827a',0,4.07,Z,8.24,.35,.90,0,'plaster');g.box(GOLD,0,4.28,Z-.46,8.27,.055,.10);
  for(const s of [-1,1]){const z=Z+s*.43,n=compact?12:18,pts=Array.from({length:n+1},(_,i)=>[-4.12+i*8.24/n,4.36+1.06*Math.pow(Math.abs(2*i/n-1),1.6),z]);g.tube(GOLD,pts,.048,6);for(let i=1;i<n;i++)g.rod(CREAM,[pts[i][0],4.22,z],[pts[i][0],pts[i][1],z],.020,5);}
 }else if(theme==='oceania'){
  for(const s of [-1,1]){const x=s*4.45;for(let j=0;j<3;j++){const X=x-s*j*.53,Y=4.98+j*.34,pts=[[-s*.88,-.34],[-s*.66,-.01],[-s*.27,.40],[s*.22,.51],[s*.71,.20],[s*.99,-.13],[s*.57,-.41],[s*.08,-.27]];g.relief(pick(['#73afb8','#70a4b9','#9accc8'],j),X,Y,Z,pts,.18,PI);g.relief('#d4e3d3',X,Y+.06,Z-.11,pts.map(([a,b])=>[a*.74,b*.60]),.08,PI);}}
  for(let j=0;j<7;j++){const x=-2.67+j*.89,Y=5.55+.24*Math.sin(j*.84),k=pick(['#e0b4b0','#e6ca87','#8dc1bd'],j),s=.39;g.rod('#778d91',[x,Y+.48,Z],[x,Y+.16,Z],.014,5);g.relief(k,x,Y,Z,[[-s*.87,.01],[-s*.58,.23],[-s*.16,.31],[s*.48,.19],[s*.88,-.03],[s*.48,-.24],[-s*.31,-.25]],.095,PI);g.relief(CREAM,x-s*.80,Y,Z,[[-.18,.18],[.12,.01],[-.18,-.18]],.055,PI);g.ell(GOLD,x+s*.48,Y+.052,Z-.07,.041,.048,.033,0,'glow');}
 }else if(theme==='finale'){
  for(const s of [-1,1])column(g,s*4.06,Z,3.88,IVORY,.25);for(let j=0;j<4;j++)archBand(g,Z-.26-j*.046,3.82-j*.15,1.98-j*.13,3.86,.113,pick([GOLD,IVORY,'#dccde1','#f2dfd0'],j),compact,j===1?'glow':'solid');
  const N=compact?11:16;for(let j=0;j<=N;j++){const a=j*PI/N,X=3.77*Math.cos(a),Y=3.86+1.94*Math.sin(a);g.star(j%2?IVORY:GOLD,X,Y,Z-.39,.11,6,.54,PI,j%2?'solid':'glow');}
  g.star(GOLD,0,6.23,Z-.33,.48,10,.55,PI,'glow');g.star(IVORY,0,6.23,Z-.40,.26,8,.59,PI,'glow');
  for(const x of [-2.70,2.40]){const balloon=node(root,'celebration-balloon',x,5.95,Z+3.4),p=batch(balloon,'hero-balloon');p.lathe('#e0c6d9',0,-.69,0,[[.16,0],[.37,.15],[.54,.40],[.56,.78],[.40,1.15],[.12,1.37],[.025,1.42]],1,1,compact?14:22,.065,'pattern');p.ring(GOLD,0,.08,0,.57,.57,.028,'xz',0,TAU,compact?12:18);for(const s of [-1,1])for(const z of [-1,1])p.rod(GOLD,[s*.25,-.54,z*.25],[s*.17,-.99,z*.17],.017,5);p.box('#e4c7a1',0,-1.09,0,.39,.33,.38,0,'timber');p.ring(GOLD,0,-.93,0,.23,.23,.029,'xz');p.finish();motions.push({node:balloon,kind:'balloon',speed:.33,origin:5.95,phase:x});}
 }
}
