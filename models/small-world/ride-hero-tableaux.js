// Bespoke original stage-craft inspired by the Paris attraction's painted
// timber, carved ornament, cloth and festive miniature architecture.
// Every piece is actual batched geometry. Local stage +z faces the canal;
// all scenery is behind the rear chorus; existing dolls/ride path untouched.
const PI=Math.PI,TAU=PI*2;
const pick=(a,i)=>a[((i%a.length)+a.length)%a.length];
const GOLD='#d9b76d',CREAM='#f2e3be',IVORY='#fff5df',WOOD='#886348',SHADOW='#554866';
const arc=(w,h,n=8)=>{const r=w/2,b=-h/2,s=h/2-r;return [[-r,b],[r,b],[r,s],...Array.from({length:n},(_,i)=>[r*Math.cos((i+1)*PI/n),s+r*Math.sin((i+1)*PI/n)])];};
function band(g,k,x,y,z,w,h=.09,d=.09){g.box(k,x,y,z,w,h,d);}
function arch(g,x,y,z,w,h,trim=CREAM,inner='#31465f',glazed=true){
 g.relief(trim,x,y,z,arc(w,h,9),.12);
 g.relief(inner,x,y-.018,z+.075,arc(w*.73,h*.80,9),.045);
 if(glazed){
  band(g,GOLD,x,y-.02,z+.106,w*.65,.043,.035);
  g.box(GOLD,x,y-.02,z+.108,.036,h*.65,.044);
  // Deep warm glass inset and stone sill, not flat black squares.
  g.ell('#f6d59a',x+w*.18,y+h*.16,z+.107,.036,.036,.012,0,'glow');
 }
 band(g,trim,x,y-h*.50-.02,z+.065,w+.13,.075,.25);
}
function rosette(g,x,y,z,r,k=GOLD,inner=CREAM,n=8){
 g.relief(k,x,y,z,Array.from({length:n*2},(_,i)=>{const a=i*PI/n,d=i%2?r*.72:r;return [Math.sin(a)*d,Math.cos(a)*d];}),.09);
 g.star(inner,x,y,z+.065,r*.58,n,.52);
 g.ell(k,x,y,z+.13,r*.14,r*.14,.034);
}
function balusters(g,x,y,z,w,colour=CREAM,posts=7){
 band(g,colour,x,y+.58,z,w+.13,.075,.12);band(g,GOLD,x,y+.12,z,w+.13,.055,.12);
 for(let i=0;i<posts;i++){const X=x-w*.46+w*.92*i/(posts-1);g.rod(colour,[X,y+.12,z],[X,y+.58,z],.027,5);g.ell(GOLD,X,y+.32,z,.052,.075,.052);}
}
function pilaster(g,x,y,z,h,k=CREAM,w=.14){
 g.box(k,x,y+h*.5,z,w,h,.12,0,'plaster');g.box(GOLD,x,y+h-.08,z,w*1.45,.13,.17);g.box(k,x,y+.08,z,w*1.50,.14,.19);
}
function door(g,x,y,z,w,h,colour='#694d4f',trim=CREAM){
 arch(g,x,y+h*.5,z,w,h,trim,colour,false);
 for(let i=0;i<3;i++){g.box('#d4b67d',x-w*.25+i*w*.25,y+h*.32,z+.103,.024,h*.55,.028);}
 g.ell(GOLD,x+w*.22,y+h*.46,z+.14,.046,.047,.031,0,'glow');
}
function flower(g,x,y,z,r,k='#dc7794',petal=6){
 g.relief(k,x,y,z,Array.from({length:petal*(r<.23?3:4)},(_,i)=>{const t=i*TAU/(petal*(r<.23?3:4)),f=r*(.76+.24*Math.cos(t*petal));return [Math.cos(t)*f,Math.sin(t)*f];}),.10);
 g.star(CREAM,x,y,z+.065,r*.38,petal,.57);g.ell(GOLD,x,y,z+.10,r*.17,r*.18,.05);
}
function foliage(g,x,y,z,r,k='#65946b'){
 const pts=[[-r*.87,-r*.3],[-r*.93,r*.20],[-r*.55,r*.62],[-r*.13,r*.51],[r*.28,r*.86],[r*.72,r*.52],[r*.94,r*.14],[r*.79,-r*.45],[r*.27,-r*.58],[-r*.46,-r*.57]];
 g.relief(k,x,y,z,pts,.15);g.relief((k==='#e6a1b2'||k==='#dc9bb8')?'#f2c8d3':'#a4bf85',x-.14*r,y+.08*r,z+.09,pts.map(([a,b])=>[a*.68,b*.66]),.07);
}
function flowerTrough(g,x,z,w,y=.6,palette=['#de7290','#f3cc78','#f9e8d3']){
 g.box(WOOD,x,y,z,w,.23,.33,0,'timber');band(g,GOLD,x,y+.10,z+.19,w+.08,.07,.08);
 const n=Math.max(2,Math.round(w/.56));for(let i=0;i<n;i++){const X=x-w*.46+i*w*.92/(n-1),Y=y+.23+.12*(i%3);g.rod('#577b4d',[X,y+.13,z],[X,Y,z],.025,5);flower(g,X,Y,z+.045,.15,pick(palette,i),5);}
}
function gabledRoof(g,x,eave,z,w,depth,rise,k='#596e90',trim=CREAM){
 const d=depth*.5+.10,W=w*.5+.15,Z0=z-d,Z1=z+d;
 // Real folded roof surfaces with continuous painted tile UVs.
 g.panel(k,[[x-W,eave,Z0],[x-W,eave,Z1],[x,eave+rise,Z1],[x,eave+rise,Z0]],'tile');
 g.panel(k,[[x,eave+rise,Z0],[x,eave+rise,Z1],[x+W,eave,Z1],[x+W,eave,Z0]],'tile');
 g.relief(k,x,eave+rise*.4,Z1,[[-W,-rise*.4],[0,rise*.6],[W,-rise*.4]],.13);
 g.rod(trim,[x-W,eave,Z1+.04],[x,eave+rise,Z1+.04],.045,6);g.rod(trim,[x,eave+rise,Z1+.04],[x+W,eave,Z1+.04],.045,6);
 g.rod(GOLD,[x,eave+rise+.015,Z0],[x,eave+rise+.015,Z1],.042,6);
 band(g,trim,x,eave-.035,Z1,w+.32,.10,.17);
}
function mansard(g,x,y,z,w,d,k='#456588'){
 const Z=z+d*.5+.10,W=w*.5;
 g.relief(k,x,y+.46,z,[[-W,-.46],[-W*.72,.52],[W*.72,.52],[W,-.46]],d+.15,0,'tile');band(g,CREAM,x,y+.98,z,w*.73,.11,d*.72);
 arch(g,x,y+.48,Z+.015,w*.30,.64,CREAM,'#374c70');g.relief(k,x,y+.94,Z+.035,[[-w*.23,-.10],[0,.22],[w*.23,-.10]],.12,0,'tile');
}
function house(g,x,z,w,h,fill,roof,kind='alpine',compact=false){
 const d=1.30,Z=z+d*.5,base=.28;
 g.box('#c9af84',x,base*.5,z,w+.14,base,d+.16,0,'plaster');
 g.box(fill,x,base+h*.5,z,w,h,d,0,kind==='western'?'timber':'plaster');
 for(const s of [-1,1])pilaster(g,x+s*(w*.45),base,Z+.04,h,kind==='alpine'?WOOD:CREAM,.14);
 band(g,CREAM,x,base+h-.07,Z+.06,w+.12,.14,.18);
 const floors=h>3.0?2:1;
 for(let f=0;f<floors;f++){
  const Y=base+h*.63-f*h*.36,W=w*.23,H=h*.27;
  for(const s of [-1,1]){const X=x+s*w*.23;arch(g,X,Y,Z+.04,W,H,CREAM,kind==='western'?'#577b92':'#45627e');
   if(kind==='alpine'){for(const k of [-1,1])g.box('#6d8e73',X+k*W*.60,Y,Z+.10,W*.24,H*.75,.055,0,'timber');}
   if(f===0&&kind!=='western')flowerTrough(g,X,Z+.19,W*.92,Y-H*.5+.02);
  }
 }
 door(g,x,base,Z+.08,w*.34,Math.min(h*.41,1.24),kind==='colonial'?'#648889':'#77584e');
 if(kind==='alpine'){
  // Carved half timber beams, balcony and roof overhang.
  for(const s of [-1,1]){g.rod(WOOD,[x+s*w*.43,base+h*.36,Z+.09],[x+s*w*.10,base+h*.55,Z+.09],.044,6);g.rod(WOOD,[x+s*w*.10,base+h*.55,Z+.09],[x+s*w*.43,base+h*.75,Z+.09],.044,6);}
  band(g,WOOD,x,base+h*.35,Z+.095,w,.10,.14);band(g,WOOD,x,base+h*.77,Z+.095,w,.085,.13);
  g.box(WOOD,x,base+h*.45,Z+.23,w*.86,.11,.42,0,'timber');balusters(g,x,base+h*.45,Z+.40,w*.83,CREAM,compact?5:8);
  gabledRoof(g,x,base+h,z,w,d,Math.min(1.28,w*.57),roof,WOOD);
  rosette(g,x,base+h+.30,Z+.24,w*.14,CREAM,GOLD,6);
 }else if(kind==='dutch'){
  for(let j=0;j<4;j++){const W=w*(1-j*.20),Y=base+h+j*.27;g.box(fill,x,Y+.14,z,W,.29,d,0,'plaster');band(g,CREAM,x,Y+.29,Z+.045,W+.07,.07,.13);}
  g.relief(roof,x,base+h+1.09,Z+.08,[[-w*.19,-.06],[0,.30],[w*.19,-.06]],.12,0,'tile');rosette(g,x,base+h+.34,Z+.08,w*.14,GOLD,CREAM,7);
 }else if(kind==='french'){
  mansard(g,x,base+h,z,w,d,roof);g.box('#9b7562',x,base+h*.39,Z+.23,w*.82,.11,.42);balusters(g,x,base+h*.40,Z+.39,w*.77,GOLD,compact?6:8);
  for(const s of [-1,1]){band(g,GOLD,x+s*w*.27,base+h*.42,Z+.15,w*.36,.044,.08);}
 }else if(kind==='colonial'){
  gabledRoof(g,x,base+h,z,w,d,.55,roof,CREAM);
  g.box(CREAM,x,base+h*.40,Z+.25,w*.89,.10,.46);balusters(g,x,base+h*.40,Z+.46,w*.82,GOLD,compact?5:8);
  for(const s of [-1,1])pilaster(g,x+s*w*.38,base,Z+.39,h*.43,CREAM,.12);
  rosette(g,x,base+h+.15,Z+.24,.20,GOLD,CREAM,8);
 }else{
  gabledRoof(g,x,base+h,z,w,d,.62,roof,CREAM);g.box(WOOD,x,.35,Z+.42,w+.1,.13,.65,0,'timber');
  for(const s of [-1,1])pilaster(g,x+s*w*.44,.42,Z+.69,h*.45,CREAM,.095);
  g.panel(roof,[[x-w*.52,h*.58,Z+.08],[x-w*.52,h*.48,Z+.73],[x+w*.52,h*.48,Z+.73],[x+w*.52,h*.58,Z+.08]],'tile');band(g,CREAM,x,h*.48,Z+.75,w+.11,.08,.10);
 }
}
function alpineMountain(g,x,z,w,h,colour='#81a7c0'){
 const Y=.25,Z=z;const pts=[[-w*.50,Y],[ -w*.36,h*.43],[ -w*.16,h*.69],[0,h],[w*.19,h*.70],[w*.39,h*.48],[w*.50,Y]];
 g.relief(colour,x,0,Z,pts,.30);
 g.relief('#b1cad5',x,0,Z+.17,[[0,h],[-w*.16,h*.69],[-w*.25,h*.43],[-w*.09,h*.44],[w*.08,h*.59],[w*.22,h*.47],[w*.19,h*.70]],.09);
 g.relief(IVORY,x,0,Z+.225,[[0,h],[-w*.16,h*.69],[-w*.07,h*.62],[w*.005,h*.72],[w*.08,h*.58],[w*.19,h*.70]],.085);
 g.relief('#c2d2e1',x,0,Z+.27,[[0,h],[w*.045,h*.78],[w*.19,h*.70],[w*.08,h*.58]],.04);
}
function pine(g,x,z,h,k='#7d9e80'){
 g.rod(WOOD,[x,.28,z],[x,h*.56,z],.07,6,'timber');
 for(let j=0;j<3;j++){const r=h*(.29-j*.061),Y=h*(.39+j*.21);g.relief(j%2?k:'#547b65',x,Y,z,[[-r,-h*.24],[0,h*.38],[r,-h*.24],[r*.35,-h*.19],[0,-h*.25],[-r*.35,-h*.19]],.18);g.relief(k,x,Y,z+.10,[[-r*.62,-h*.20],[0,h*.35],[r*.62,-h*.20]],.07);}
}
function lantern(g,x,y,z,k='#e98b80',scale=1){
 g.cyl(GOLD,x,y+.27*scale,z,.12*scale,.06*scale,1,10);g.ell(k,x,y,z,.22*scale,.29*scale,.20*scale,0,'glow');g.cyl(GOLD,x,y-.27*scale,z,.11*scale,.06*scale,1,10);
 for(let j=0;j<3;j++){const a=j*TAU/3;g.rod(GOLD,[x+.10*scale*Math.cos(a),y+.24*scale,z+.10*scale*Math.sin(a)],[x+.18*scale*Math.cos(a),y-.19*scale,z+.18*scale*Math.sin(a)],.013*scale,5);}
 g.rod(GOLD,[x,y-.30*scale,z],[x,y-.44*scale,z],.022*scale,5);
}
function strings(g,z,y,w,colours,count=7){
 const pts=Array.from({length:11},(_,i)=>[-w/2+i*w/10,y-.22*Math.sin(i*PI/10),z]);g.tube(GOLD,pts,.026,5);
 for(let i=0;i<count;i++){const t=(i+.5)/count,X=-w/2+t*w,Y=y-.22*Math.sin(PI*t);g.rod(GOLD,[X,Y,z],[X,Y-.15,z],.016,5);lantern(g,X,Y-.34,z,pick(colours,i),.65);}
}
function theatreDeck(g,k,compact,kind){
 // Deep bordered stage front with a carved inset; no large flat plank box.
 g.box('#9f775c',0,.13,-.50,8.28,.25,3.40,0,'timber');
 g.box(k,0,.43,-.50,8.18,.36,3.31,0,'plaster');g.box(CREAM,0,.64,-.50,8.32,.08,3.44);
 g.box(GOLD,0,.25,1.20,8.25,.06,.09);g.box(GOLD,0,.59,1.20,8.25,.062,.09);
 for(let i=0;i<(compact?9:13);i++){const count=compact?9:13,X=-3.8+i*7.6/(count-1);if(kind==='oceania')g.relief('#b9e1d7',X,.42,1.25,[[-.22,-.11],[0,.12],[.22,-.11],[0,-.035]],.06);else if(kind==='finale')g.star(GOLD,X,.42,1.25,.12,7,.52);else g.diamond(CREAM,X,.42,1.25,.25,.20);}
}
function pagodaRoof(g,x,y,z,w,d,k,compact){
 const pts=[[-.54,-.04],[-.46,.07],[-.31,.19],[-.17,.32],[0,.43],[.17,.32],[.31,.19],[.46,.07],[.54,-.04]].map(([a,b])=>[x+w*a,y+b*w*.46]);
 const front=z+d*.5+.08,back=z-d*.5-.08;
 // Nine coherent bay panels create a true upturned theatrical roof rather
 // than a single extruded triangle.
 for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];g.panel(k,[[a[0],a[1],back],[b[0],b[1],back],[b[0],b[1],front],[a[0],a[1],front]],'tile');g.rod(GOLD,[a[0],a[1]+.01,front],[b[0],b[1]+.01,front],.029,5);}
 g.relief(k,x,y,front,pts.map(([X,Y])=>[X-x,Y-y]).concat([[w*.49,-.14],[-w*.49,-.14]]),.10);
 band(g,'#c28663',x,y-.095,front,w*.91,.12,.13);
 for(const s of [-1,1]){g.ell(GOLD,x+s*w*.50,y+.08,front,.085,.07,.075);g.rod(GOLD,[x+s*w*.49,y-.02,front],[x+s*w*.55,y+.20,front],.032,6);}
}
function pagoda(g,x,z,w,h,k,roof,compact){
 let y=.28;const tiers=3;const step=h*.29;
 for(let j=0;j<tiers;j++){const W=w*(1-j*.20),d=1.38-j*.15,Y=y+j*step;
  g.box(k,x,Y+step*.44,z,W*.73,step*.88,d*.77,0,'plaster');
  for(const s of [-1,1])pilaster(g,x+s*W*.32,Y,z+d*.50,step*.86,'#d5ac6c',.09);
  for(const s of [-1,1]){arch(g,x+s*W*.17,Y+step*.50,z+d*.42,W*.24,step*.60,'#e6bd83','#52657e');}
  for(let k2=0;k2<(compact?4:7);k2++){const X=x-W*.33+k2*W*.66/((compact?4:7)-1);g.box('#d9af6c',X,Y+.12,z+d*.43,.06,.19,.08);}
  pagodaRoof(g,x,Y+step*.78,z,W,d,roof,compact);
 }
 g.rod(GOLD,[x,y+tiers*step-.14,z],[x,y+tiers*step+.6,z],.045,6);g.ell(GOLD,x,y+tiers*step+.49,z,.105,.14,.105,0,'glow');
}
function dome(g,x,y,z,r,h,k,compact){
 g.lathe(k,x,y,z,[[r,0],[r*.99,h*.10],[r*.90,h*.26],[r*.78,h*.48],[r*.52,h*.70],[r*.22,h*.87],[.035,h]],1,.83,compact?16:24,.035,'tile');
 g.ring(GOLD,x,y+.035,z,r,r*.83,.048,'xz',0,TAU,compact?14:22);g.rod(GOLD,[x,y+h-.06,z],[x,y+h+.23,z],.038,6);g.ell(GOLD,x,y+h+.19,z,.085,.12,.085,0,'glow');
}
function palace(g,x,z,w,h,k,compact){
 const d=1.40,Z=z+d*.5;
 g.box(k,x,.28+h*.42,z,w*.92,h*.84,d,0,'plaster');g.box(CREAM,x,.22,z,w+.12,.42,d+.22,0,'plaster');
 for(const s of [-1,1]){const X=x+s*w*.42;pilaster(g,X,.42,Z+.055,h*.72,GOLD,.18);g.box(CREAM,X,h*.91,z,.40,.63,.59,0,'plaster');dome(g,X,h*1.03,z,.32,.54,'#c78fa8',compact);}
 arch(g,x,.33+h*.36,Z+.12,w*.48,h*.63,CREAM,'#4f777f',false);
 for(const s of [-1,1])arch(g,x+s*w*.34,.44+h*.38,Z+.12,w*.19,h*.43,CREAM,'#55788d');
 band(g,GOLD,x,.33+h*.83,Z+.075,w,.11,.14);for(let j=0;j<(compact?7:11);j++){const n=compact?7:11;g.diamond('#639a90',x-w*.42+j*w*.84/(n-1),h*.78+.34,Z+.12,w*.07,.16);}
 dome(g,x,.30+h*.87,z,w*.36,h*.32,'#cf8eaa',compact);
 rosette(g,x,h*.73+.35,Z+.22,w*.085,GOLD,IVORY,8);
}
function blossomTree(g,x,z,h,col='#e6a1b2',compact=false){
 g.rod(WOOD,[x,.3,z],[x,h*.68,z],.105,7,'timber');
 for(let j=0;j<3;j++){const s=j===0?-1:j===1?1:0,X=x+s*h*.20,Y=h*(.75+j*.12);g.rod(WOOD,[x,h*.44,z],[X,Y,z],.061,6,'timber');foiliageCluster(g,X,Y,z,h*.30,col,compact,j);}
}
function foiliageCluster(g,x,y,z,r,k,compact,phase=0){
 foliage(g,x,y,z,r,k);
 for(let j=0;j<(compact?2:7);j++){const t=j*TAU/(compact?2:7)+phase,X=x+r*.62*Math.cos(t),Y=y+r*.55*Math.sin(t);flower(g,X,Y,z+.13,r*.25,k==='#e6a1b2'?'#f6c3ce':k,5);}
}
function acacia(g,x,z,h,compact){
 g.rod(WOOD,[x,.25,z],[x,h*.78,z],.13,7,'timber');
 for(const s of [-1,1]){g.rod(WOOD,[x,h*.45,z],[x+s*h*.36,h*.78,z+.05],.084,6,'timber');g.relief('#5d8568',x+s*h*.25,h*.82,z,[[-h*.36,-.10],[-h*.20,h*.11],[0,h*.19],[h*.31,h*.17],[h*.43,-.02],[h*.27,-.13],[-h*.28,-.18]],.22);g.relief('#8bab77',x+s*h*.24,h*.91,z+.13,[[-h*.25,-.10],[0,.08],[h*.20,.05],[h*.35,-.04],[h*.18,-.11],[-h*.13,-.14]],.07);}
}
function palm(g,x,z,h,compact){
 g.tube('#967251',[[x,.3,z],[x+.12,h*.4,z],[x-.03,h*.72,z],[x-.24,h,z]],.13,7,'timber');
 for(let j=0;j<7;j++){const a=j*TAU/7,u=Math.cos(a),v=Math.sin(a),X=x-.24,Y=h,len=h*(.40+.09*(j%2)),Zfor=t=>z+v*len*t;
  const at=t=>[X+u*len*t,Y+.43*Math.sin(t*PI)-.45*t,Zfor(t)],N=compact?5:7,path=Array.from({length:N+1},(_,i)=>at(i/N));g.tube('#8caf7f',path,.032,5);
  for(let i=1;i<N;i++){const t=i/N,A=at(t-.075),B=at(t+.085),width=len*.28*Math.sin(t*PI*.86)+.06;for(const q of [-1,1]){const C=[B[0]-v*q*width+u*.16,B[1]-.13,Zfor(t+.08)+u*q*width+v*.16],D=[A[0]-v*q*width*.58,A[1]-.08,A[2]+u*q*width*.58];g.panel(j%2?'#6d9d84':'#4c8475',[A,D,C,B]);}}
  g.panel('#91b995',[path.at(-2),[path.at(-2)[0]-v*.13,path.at(-2)[1]-.08,path.at(-2)[2]+u*.13],path.at(-1),[path.at(-2)[0]+v*.13,path.at(-2)[1]-.08,path.at(-2)[2]-u*.13]]);
 }
 for(let j=0;j<3;j++)g.ell('#b5a16e',x-.24+Math.cos(j*2)*.22,h-.18,z+Math.sin(j*2)*.20,.12,.17,.12);
}

function wovenHut(g,x,z,r,h,k,compact){
 g.cyl(k,x,.28+h*.5,z,r,h,1,compact?12:18,0,1,1,'plaster');g.lathe('#a9855c',x,.28+h,z,[[r*1.18,0],[r*1.10,.16],[r*.80,.48],[r*.32,.82],[.055,1.14]],1,1,compact?14:22,.035,'timber');
 g.ring(GOLD,x,.28+h-.02,z,r*1.02,r*1.02,.05,'xz',0,TAU,compact?12:20);
 for(let i=0;i<(compact?6:10);i++){const t=i*PI/(compact?5:9),X=x+r*.97*Math.cos(t),Z=z+r*.97*Math.sin(t);g.diamond('#588f89',X,.55+h*.62,Z,.23,.30,PI/2-t);g.diamond(CREAM,X,.50+h*.20,Z,.16,.22,PI/2-t);}
 arch(g,x,.75,z+r+.04,r*.70,1.03,CREAM,'#614c4a',false);
}
function pyramid(g,x,z,w,h,k,compact){
 const rows=9,d=1.53;
 for(let i=0;i<rows;i++){const f=1-i/rows;g.box(i%3===0?'#bd9767':k,x,.28+h*(i+.5)/rows,z,w*f,h/rows+.025,d*f*.7+.25,0,'plaster');}
 for(const s of [-1,1]){g.relief('#d9b36e',x+s*w*.34,h*.47+.28,z+.80,[[0,-h*.47],[s*w*.13,-h*.47],[-s*w*.24,h*.44]],.08);}
}
function temple(g,x,z,w,h,compact){
 const Z=z+.56;g.box('#aa7d56',x,.23,z,w,.43,1.3,0,'plaster');
 for(let j=0;j<4;j++){const X=x-w*.40+j*w*.80/3;g.cyl('#d0ac6d',X,.43+h*.38,z,.28,h*.77,.89,compact?10:16,0,1,1,'plaster');g.lathe(CREAM,X,.43+h*.76,z,[[.26,0],[.34,.10],[.39,.22],[.29,.31]],1,1,compact?10:16);for(let i=0;i<3;i++)g.ring('#b27b55',X,.55+i*h*.23,z,.285,.285,.024,'xz',0,TAU,compact?8:12);}
 g.box('#c79d62',x,.51+h*.86,z,w+.23,.44,1.35,0,'plaster');g.box('#e7c58b',x,.77+h*.86,z,w+.39,.15,1.48,0,'plaster');
 for(let i=0;i<(compact?7:11);i++){const N=compact?7:11,X=x-w*.42+i*w*.84/(N-1);g.diamond('#4e9090',X,.49+h*.86,Z+.14,.22,.28);}
 rosette(g,x,.93+h*.86,Z+.20,.45,GOLD,CREAM,10);
}
function steppedTemple(g,x,z,w,h,compact){
 const N=7;for(let j=0;j<N;j++){let W=w-j*w*.105,Y=.28+(j+.5)*h/N;g.box(j%2?'#d0a367':'#bf8e5f',x,Y,z,W,h/N+.025,1.45-j*.11,0,'plaster');band(g,CREAM,x,Y+h/N*.35,z+.76-j*.055,W+.045,.055,.10);}
 for(let j=0;j<N;j++){g.box('#f2cf8f',x,.26+(j+.2)*h/N,z+.98-j*.09,.85,h/N*.42,.23,0,'plaster');}
 g.box('#d3b27c',x,.35+h+.38,z,w*.33,.76,.90,0,'plaster');arch(g,x,.38+h+.40,z+.49,.61,.70,CREAM,'#775c5b',false);band(g,GOLD,x,.38+h+.82,z+.49,w*.40,.10,.13);
}
function artDeco(g,x,z,w,h,k,compact){
 const d=1.10,Z=z+d*.5;g.box(k,x,.25+h*.5,z,w,h,d,0,'plaster');
 for(const s of [-1,1]){g.box(CREAM,x+s*w*.45,.25+h*.5,Z+.05,.07,h,.09);g.box(GOLD,x+s*w*.35,.26+h*.51,Z+.06,.045,h*.83,.045);}
 for(let y=.67;y<h-.12;y+=.56)for(const s of [-1,1]){const X=x+s*w*.21;g.box('#574f79',X,y,Z+.06,w*.26,.36,.06);g.box('#f1cf92',X,y,Z+.10,w*.19,.28,.04,0,'glow');g.box(GOLD,X,y,Z+.13,.023,.25,.04);}
 for(let i=0;i<3;i++)g.box(k,x,.25+h+i*.17,z,w*(1-i*.22),.20,d*(1-i*.14),0,'plaster');
 band(g,CREAM,x,.26+h,Z+.06,w+.11,.095,.10);
 if(h>4.1){g.rod(GOLD,[x,h+.68,z],[x,h+1.10,z],.032,6);g.star('#f9d68b',x,h+1.20,Z+.03,.12,8,.51,0,'glow');}
}
function suspensionBridge(g,z,w,y,h,colour='#c77c73',compact=false){
 band(g,colour,0,y,z,w,.20,.54);band(g,GOLD,0,y+.12,z+.29,w,.055,.045);
 for(const s of [-1,1]){const X=s*w*.40;g.box(colour,X,y+h*.52,z,.23,h,.38,0,'plaster');g.box(CREAM,X,y+h,z,.51,.14,.48);g.box(GOLD,X,y+h*.68,z,.48,.08,.40);}
 const n=compact?9:15,pts=Array.from({length:n+1},(_,i)=>[-w*.4+i*w*.8/n,y+h*.28+h*.72*Math.pow(Math.abs(2*i/n-1),1.65),z+.30]);g.tube(CREAM,pts,.036,5);
 for(let i=1;i<n;i++)g.rod(GOLD,[pts[i][0],y+.12,z+.30],pts[i],.018,5);
}
function canoe(g,x,z,s,k,compact){
 g.lathe('#aa775d',x,.48,z,[[.20,0],[.33,.10],[.44,.22],[.50,.35]],s*1.82,s*.74,compact?16:24,0,'timber');g.ring(GOLD,x,.835,z,s*.90,s*.37,.036,'xz');g.relief('#aa7157',x-s*.90,.66,z,[[0,-.12],[-.22,.06],[-.34,.33],[-.31,.52],[-.17,.33],[.04,.20]],.10);g.relief(GOLD,x-s*1.02,.85,z+.06,[[-.06,-.10],[-.16,.11],[-.10,.26],[.04,.05]],.055);
 for(const q of [-1,1])g.box('#e2c79b',x+q*s*.32,.80,z,s*.32,.06,s*.59,0,'timber');
 g.rod(WOOD,[x,.84,z],[x,.92+s*1.57,z],.046,6,'timber');
 const Y=.94+s*.84,H=s*1.36,W=s*1.20,N=compact?5:8;
 for(let j=0;j<N;j++){const t=j/N,q=(j+1)/N,at=(v,u)=>{const w=W*(1-v)*(.78+.18*Math.sin(v*PI));return [x+w*u,Y-H*.50+H*v,z+.18*Math.sin(u*PI)*Math.sin(v*PI)];};g.panel(j%2?k:'#ebd7b1',[at(t,0),at(t,1),at(q,1),at(q,0)],'pattern');g.rod(CREAM,at(t,1),at(q,1),.023,5);}
 g.rod(GOLD,[x,Y-H*.50,z],[x+W*.78,Y-H*.50,z],.032,6);g.rod(CREAM,[x,Y+H*.50,z],[x+W*.78,Y-H*.50,z],.018,5);
}
function sailShell(g,x,z,w,h,k){
 const N=8,M=4,at=(t,u)=>{const left=x-w*.50+w*.60*Math.pow(t,1.14),right=x+w*.52-w*.40*Math.pow(t,.78);return [left+(right-left)*u,.34+h*t,z+.36*Math.sin(u*PI)*Math.sin(t*PI)+.34*(1-u)*(1-t)-.25*t];};
 for(let j=0;j<N;j++)for(let i=0;i<M;i++){const a=j/N,b=(j+1)/N,c=i/M,d=(i+1)/M;g.panel(k,[at(a,c),at(a,d),at(b,d),at(b,c)],'plaster');}
 for(let i=0;i<=M;i++){const u=i/M;g.tube(CREAM,Array.from({length:N+1},(_,j)=>at(j/N,u)),.024,5);}g.tube(GOLD,Array.from({length:M+1},(_,i)=>at(0,i/M)),.026,5);
}
function reef(g,x,z,s,compact){
 for(let j=0;j<4;j++){const X=x+(j-1.5)*.28*s,Y=.61+(j%2)*.57*s;g.tube('#c67a89',[[x,.33,z],[X*.70+x*.30,.65*s+.33,z+.04],[X,Y,z+.12]],.065*s,6);for(const q of [-1,1]){const C=[X+q*.20*s,Y+.16*s,z+.15];g.rod('#e5a0a0',[X,Y-.20*s,z+.10],C,.041*s,5);g.ell('#f0c0a8',C[0],C[1],C[2],.046*s,.048*s,.045*s);}}
 const r=.62*s,Y=.71+s*.35;for(let j=0;j<9;j++){const a=-PI*.07+j*PI*1.14/8,P=[x-.26*s+r*Math.cos(a),Y+r*Math.sin(a),z+.22];g.rod('#dba09a',[x-.26*s,Y-.19*s,z+.24],P,.030*s,5);}
 const pts=Array.from({length:19},(_,i)=>{const a=i*PI/18;return [Math.cos(a)*r,Math.sin(a)*r];}).concat([[0,-.19*s]]);g.relief('#e8b8a3',x-.26*s,Y,z+.18,pts,.07);
 for(let j=0;j<3;j++){const a=j*PI/3;g.relief(pick(['#e39b96','#d7bd81','#73b9b5'],j),x-.48*s+j*.37*s,.65+s*.27*Math.cos(a),z+.36,Array.from({length:10},(_,i)=>{const t=i*TAU/10,r=.24*s*(i%2?.70:1);return [Math.cos(t)*r,Math.sin(t)*r];}),.08);}
}

function whitePavilion(g,x,z,w,h,compact){
 const d=1.15,Z=z+d*.5;
 g.box(IVORY,x,.32+h*.40,z,w,h*.80,d,0,'plaster');g.box('#e8d6b5',x,.24,z,w+.18,.40,d+.16,0,'plaster');
 arch(g,x,.41+h*.33,Z+.06,w*.46,h*.60,GOLD,'#bcacd0',false);
 for(const s of [-1,1]){pilaster(g,x+s*w*.43,.40,Z+.11,h*.78,CREAM,.14);g.relief('#fff7e6',x+s*w*.31,h*.39+.35,Z+.13,arc(w*.16,h*.42,8),.10);rosette(g,x+s*w*.30,h*.83+.34,Z+.15,w*.10,GOLD,IVORY,7);}
 band(g,GOLD,x,.34+h*.79,Z+.09,w+.08,.12,.14);
 dome(g,x,.40+h*.81,z,w*.57,h*.35,'#f4e6d5',compact);
 g.star(GOLD,x,h*.55+.31,Z+.18,w*.125,8,.52,0,'glow');
}
function grandClock(g,x,z,w,h,compact){
 const Z=z+.68;
 g.box('#9ec6c9',x,.33+h*.45,z,w,h*.90,1.30,0,'plaster');
 for(const s of [-1,1]){pilaster(g,x+s*w*.45,.34,Z+.04,h*.92,CREAM,.18);g.box('#e6d4ae',x+s*w*.43,h*.96+.40,z,.52,.43,.72);g.relief('#639caa',x+s*w*.43,h*1.08+.39,Z+.04,[[ -.35,-.17],[0,.29],[.35,-.17]],.13,0,'tile');}
 band(g,GOLD,x,h*.88+.34,Z+.07,w+.15,.15,.15);band(g,CREAM,x,h*.97+.34,Z+.07,w+.25,.15,.16);
 const Y=h*.64+.30,r=w*.30;g.ell(GOLD,x,Y,Z+.09,r+.10,r+.10,.11);g.ell(IVORY,x,Y,Z+.20,r,r,.055);
 for(let j=0;j<12;j++){const t=j*TAU/12;g.rod('#547e8a',[x+r*.79*Math.cos(t),Y+r*.79*Math.sin(t),Z+.25],[x+r*.92*Math.cos(t),Y+r*.92*Math.sin(t),Z+.25],.021,5);}
 const hand=[-.21,.30];g.rod('#476775',[x,Y,Z+.28],[x+hand[0]*r*2,Y+hand[1]*r*2,Z+.28],.031,6);g.rod('#476775',[x,Y,Z+.28],[x+r*.46,Y-r*.08,Z+.28],.035,6);g.ell(GOLD,x,Y,Z+.32,.08,.08,.06);
 for(const s of [-1,1])arch(g,x+s*w*.25,h*.24+.34,Z+.08,w*.22,h*.34,CREAM,'#577d88');
 rosette(g,x,h*1.08+.34,Z+.15,w*.21,GOLD,IVORY,8);
}
// Each stage gets one recognisable hero silhouette plus dimensionally
// arranged supporting architecture and designed motifs. Six distinct
// tableaux per room are selected with the existing part/side ordering.
export function buildHeroTableau({g,r,theme,aspect,side,part,compact,motions,node,batch,legacy}){
 const deck=theme==='finale'?'#eee2ca':theme==='africa'?'#b89158':theme==='oceania'?'#71a9ae':theme==='asia'?'#c77d82':theme==='europe'?'#b8a7cc':theme==='north-america'?'#819fa8':'#d08e9b';
 const carouselBay=theme==="finale"&&side===1&&part===1;
 if(!carouselBay)theatreDeck(g,deck,compact,theme);
 const view=aspect%3;
 const subjects={boarding:['global friendship clock','painted welcome village','ornamental station arch'],europe:['Alpine chalet and mountains','Dutch windmill and gables','Paris lattice tower and boulevards'],asia:['curved palace pagodas','domed ornamental palace','mountain garden and lantern gate'],africa:['stratified temple and pyramids','painted village and acacias','savannah wildlife theatre'],'latin-america':['painted colonial festival','stepped temple and mountains','flower plaza and mountain village'],'north-america':['Art Deco skyline and bridge','mountain woodland village','Main Street porch architecture'],oceania:['harbour sails and canoes','island village and mountains','dimensional coral reef and waves'],finale:['ivory palace and rotating globe','ivory palace and rainbow medallion','ivory palace and rotating globe'],unloading:['global farewell clock','painted farewell village','ornamental station arch']};
 r.metadata={heroTableau:true,theme,aspect,subject:carouselBay?'revolving white-and-gold carousel':theme==='finale'?subjects.finale[aspect%2]:subjects[theme][view]};
 if(carouselBay){
  // The original rotating platform is already built at this bay. Only a
  // distant luminous cut-paper backdrop hugs the mural behind it.
  for(const s of [-1,1]){g.relief(IVORY,s*2.56,3.93,-2.58,arc(1.38,4.38,10),.13);g.ring(GOLD,s*2.56,4.06,-2.46,.62,1.88,.039,'xy',0,PI,compact?12:20);rosette(g,s*2.56,5.28,-2.43,.40,GOLD,IVORY,8);}
  for(let j=0;j<5;j++)rosette(g,-1.56+j*.78,5.98,-2.56,.29+(.12*(j%2)),GOLD,IVORY,8);
  return;
 }
 if(theme==='boarding'||theme==='unloading'){
  if(view===0){grandClock(g,0,-.63,3.48,4.16,compact);for(const s of [-1,1]){pagoda(g,s*3.15,-.75,1.78,3.25,'#a8c8ce','#7b96b1',compact);flowerTrough(g,s*2.85,.76,1.63,.79,['#d889a1','#f0d38a','#f3e7cd']);}}
  else if(view===1){for(const s of [-1,1])house(g,s*2.37,-.57,3.09,3.34,'#c4cbd4','#6f9ea6','french',compact);g.ring(GOLD,0,2.23,.22,1.04,1.50,.075,'xy',0,PI,compact?9:15);rosette(g,0,2.3,.26,.37,GOLD,CREAM,8);}
  else{g.box('#a6c6c8',0,2.24,-.45,6.65,3.96,1.24,0,'plaster');arch(g,0,2.25,.24,2.52,3.7,CREAM,'#6b8b9e',false);for(const s of [-1,1]){pilaster(g,s*3.12,.32,.30,3.75,CREAM,.22);arch(g,s*2.13,2.44,.28,1.30,2.45,GOLD,'#8aa1ba');rosette(g,s*2.15,3.72,.34,.32,GOLD,IVORY,8);}band(g,GOLD,0,4.31,.29,6.90,.18,.20);pagodaRoof(g,0,4.50,-.45,6.80,1.45,'#739eab',compact);rosette(g,0,4.80,.45,.47,GOLD,IVORY,8);}
  strings(g,.88,5.16,7.15,['#f0cf8e','#d891ab','#8cc3c8'],compact?6:8);
 }else if(theme==='europe'){
  if(view===0){alpineMountain(g,-2.45,-1.76,4.6,5.65,'#84a5be');alpineMountain(g,2.1,-1.88,4.1,6.10,'#a0b7ce');house(g,-2.0,-.27,2.50,2.65,'#d6b8ad','#596e8a','alpine',compact);house(g,.79,-.35,2.52,3.22,'#e9d3b4','#7b657c','alpine',compact);pine(g,3.44,.24,3.17);flowerTrough(g,-.44,1.08,3.35,.82);}
  else if(view===1){house(g,-2.73,-.37,2.05,3.54,'#b7c4ce','#6a7992','dutch',compact);house(g,2.61,-.47,2.12,3.46,'#cfc0a9','#8a6681','dutch',compact);
   g.lathe('#e7cc9e',0,.28,-.22,[[1.03,0],[1.03,.20],[.88,.44],[.67,3.62],[.73,3.77]],1,1,compact?16:22,.008,'plaster');g.lathe('#9c6569',0,4.04,-.22,[[.82,0],[.80,.16],[.57,.55],[.045,1.04]],1,1,compact?16:24,.025,'tile');arch(g,0,1.04,.66,.74,1.20,CREAM,'#79545f',false);for(const y of [1.97,2.83])arch(g,0,y,.60,.57,.72,CREAM,'#5a7289');g.ring(GOLD,0,3.88,-.22,.75,.75,.045,'xz');
   const mill=node(r,'hero-dutch-windmill',0,3.39,.74),b=batch(mill,'hero-windmill-sails');for(let j=0;j<4;j++){const a=j*PI/2+.36,U=[Math.cos(a),Math.sin(a)],V=[-U[1],U[0]],A=[U[0]*.22,U[1]*.22,0],B=[U[0]*1.84,U[1]*1.84,0];b.rod(WOOD,A,B,.055,6);const p=(t,s)=>[U[0]*t+V[0]*s,U[1]*t+V[1]*s,.035];b.panel('#f1dfbc',[p(.54,-.25),p(1.72,-.30),p(1.72,.30),p(.54,.25)],'pattern');for(let k=0;k<6;k++){let t=.62+k*.205;b.rod(WOOD,p(t,-.27),p(t,.27),.020,5);}b.rod(WOOD,p(.54,-.25),p(1.72,-.30),.023,5);b.rod(WOOD,p(.54,.25),p(1.72,.30),.023,5);}b.ell(GOLD,0,0,.085,.20,.20,.13);b.finish();motions.push({node:mill,kind:'wheel',speed:.32});
   flowerTrough(g,0,1.12,6.6,.80,['#d7869e','#eac274','#eac9da','#e8f0c6']);
  }else{
   house(g,-2.70,-.33,2.20,3.48,'#d8b2ba','#697c9d','french',compact);house(g,2.70,-.33,2.15,3.56,'#b9c9c2','#6c7794','french',compact);
   // Four actual tapering lattice legs with crossbeams and three platforms.
   const L=[[.29,1.26],[1.65,.91],[3.04,.59],[4.63,.31],[5.82,.09],[6.25,.035]];
   for(const s of [-1,1])for(const q of [-1,1])for(let j=1;j<L.length;j++){const [y,a]=L[j-1],[Y,b]=L[j];g.rod(GOLD,[s*a,y,.04+q*a*.31],[s*b,Y,.04+q*b*.31],.065,6);}
   for(let j=1;j<L.length-1;j++){const [y,a]=L[j];g.box(GOLD,0,y,.04,a*2+.24,.16,a*.63+.20);for(const s of [-1,1])g.rod(GOLD,[s*a,y,.04+.31*a],[-s*L[j+1][1],L[j+1][0],.04+.31*L[j+1][1]],.030,5);}
   g.ring(GOLD,0,1.10,.43,.74,.66,.047,'xy',0,PI,compact?10:18);g.ell('#f4d993',0,6.37,.04,.075,.09,.075,0,'glow');flowerTrough(g,0,1.04,1.3,.82);
  }
 }else if(theme==='asia'){
  if(view===0){pagoda(g,-1.58,-.57,3.45,4.97,'#c88380','#4f8090',compact);pagoda(g,2.30,-.80,2.68,4.01,'#79a4a1','#647b9b',compact);blossomTree(g,-3.65,.21,3.48,'#e6a1b2',compact);strings(g,.82,4.88,7.3,['#d87979','#ebc37b','#d6a5bf'],compact?7:10);}
  else if(view===1){palace(g,0,-.54,4.45,3.96,'#debfa3',compact);for(const s of [-1,1]){pagoda(g,s*3.26,-.74,1.60,3.45,'#b6a6cc','#6d8e9f',compact);legacy.elephant(g,s*2.63,.94,.74);}flowerTrough(g,0,.96,1.44,.70,['#d98c9e','#f4ddb4']);}
  else{alpineMountain(g,-2.30,-1.73,4.12,4.96,'#91aec3');alpineMountain(g,2.55,-1.73,4.12,5.32,'#a0b6c8');const Z=-.12;
   for(const s of [-1,1]){pilaster(g,s*1.58,.35,Z,3.56,'#c97970',.25);g.box(GOLD,s*1.58,3.82,Z,.47,.14,.47);}
   pagodaRoof(g,0,4.01,Z,3.88,1.08,'#456e82',compact);g.box('#bd8867',0,3.54,Z,3.45,.22,.72,0,'timber');for(let i=0;i<4;i++)lantern(g,-1.20+i*.80,3.25,Z+.41,'#e4ae79',.61);
   g.box('#76b0b4',0,.69,.80,3.74,.12,1.05,0,'plaster');
   const n=compact?6:10,pts=Array.from({length:n+1},(_,i)=>[-1.72+i*3.44/n,.83+.36*Math.sin(i*PI/n),1.00]);
   for(let i=0;i<n;i++){const a=pts[i],b=pts[i+1];g.panel('#bd6f6c',[[a[0],a[1],.43],[b[0],b[1],.43],b,a],'timber');}
   g.tube('#b9756b',pts.map(([x,y,z])=>[x,y+.34,z+.09]),.051,6);for(let i=0;i<=n;i++)g.rod(GOLD,pts[i],[pts[i][0],pts[i][1]+.34,pts[i][2]+.09],.025,5);
   blossomTree(g,-3.25,.23,3.68,'#e6a1b2',compact);blossomTree(g,3.15,.23,3.32,'#e6a1b2',compact);}
 }else if(theme==='africa'){
  if(view===0){pyramid(g,-2.74,-1.30,4.00,4.3,'#dbb271',compact);pyramid(g,2.77,-1.38,3.66,3.80,'#d1a269',compact);temple(g,0,-.20,5.30,3.25,compact);for(const s of [-1,1]){palm(g,s*3.67,.41,3.63,compact);flowerTrough(g,s*2.6,.81,1.52,.70,['#d3b16d','#e29283','#aac6a1']);}}
  else if(view===1){for(let j=0;j<3;j++)wovenHut(g,(j-1)*2.28,-.49,.90,2.35+(j%2)*.32,pick(['#caa06c','#d7a48a','#c7ad7e'],j),compact);for(const s of [-1,1])acacia(g,s*3.45,.31,4.00,compact);strings(g,.82,3.52,7.0,['#dab572','#c88075','#71a89b'],compact?6:8);}
  else{g.ell('#e9bf6e',0,4.83,-1.28,1.36,1.36,.11,0,'glow');g.relief('#c9a06d',0,1.19,-1.3,[[-4,-.9],[-2.9,.53],[-1.4,.83],[.15,.34],[1.85,.95],[3.7,.18],[4,-.9]],.20);for(const s of [-1,1])acacia(g,s*2.78,-.43,4.32,compact);legacy.giraffe(g,-1.72,.68,1.13);legacy.giraffe(g,1.24,.21,1.36);legacy.elephant(g,0,.98,.73);for(let j=0;j<3;j++)foliage(g,-2.1+j*2.2,.61,.95,.44,'#9d9a64');}
 }else if(theme==='latin-america'){
  if(view===0){for(let j=0;j<3;j++)house(g,(j-1)*2.58,-.43,2.32,3.05+(j%2)*.55,pick(['#d68b79','#9ccac4','#e4c07c'],j),pick(['#6d7c9a','#9c758d','#548c89'],j),'colonial',compact);
   const Z=.98;for(let i=0;i<10;i++){const X=-3.47+i*.77,Y=4.61+.14*Math.cos(i*PI/5),k=pick(['#d4849d','#f2cf7f','#8cbdb8','#b8a4c8'],i);g.relief(k,X,Y,Z,[[-.29,.22],[.29,.22],[.25,-.20],[.13,-.32],[0,-.23],[-.13,-.32],[-.25,-.20]],.07);g.star(CREAM,X,Y-.012,Z+.046,.12,6,.58);}
   g.rod(GOLD,[-3.85,4.87,Z],[3.85,4.87,Z],.022,5);
  }else if(view===1){alpineMountain(g,-2.8,-1.80,3.8,5.66,'#a3a8b7');alpineMountain(g,2.6,-1.80,3.8,5.27,'#b4adc0');steppedTemple(g,0,-.40,5.95,3.07,compact);for(const s of [-1,1]){palm(g,s*3.50,.30,3.95,compact);flowerTrough(g,s*2.73,.96,1.46,.73,['#df8c97','#edc18a']);}}
  else{for(const s of [-1,1])alpineMountain(g,s*2.16,-1.47,4.55,5.30,'#9eadd0');house(g,0,-.35,3.35,3.36,'#d2a8ba','#836f9f','colonial',compact);for(const s of [-1,1]){blossomTree(g,s*3.05,.22,3.46,'#dc9bb8',compact);for(let j=0;j<3;j++)flower(g,s*(2.12+j*.55),1.42+j*.27,.93,.35,pick(['#cb789c','#edba6f','#86b4b4'],j));}}
 }else if(theme==='north-america'){
  if(view===0){for(let j=0;j<5;j++)artDeco(g,-3.13+j*1.56,-.82+(j%2)*.09,1.36,3.14+(j%3)*.90,pick(['#7f97b8','#b4a8c6','#80b1b3','#647b9d'],j),compact);suspensionBridge(g,1.02,7.8,1.20,2.34,'#c37f77',compact);}
  else if(view===1){alpineMountain(g,-2.60,-1.63,4.89,5.6,'#87a8ba');alpineMountain(g,2.60,-1.78,4.89,6.36,'#a2acc7');house(g,-.73,-.17,3.30,2.70,'#ac825f','#6d7b83','western',compact);for(const s of [-1,1]){pine(g,s*3.23,.49,3.78,'#8da28a');flowerTrough(g,s*2.12,.91,1.34,.77,['#e2bd80','#dc8e94']);}}
  else{for(let j=0;j<3;j++)house(g,(j-1)*2.50,-.40,2.31,2.95+j%2*.70,pick(['#a4bec6','#c9a4a9','#c3cba9'],j),pick(['#677f98','#a57682','#6f948d'],j),'western',compact);strings(g,.87,4.32,7.1,['#e3c07c','#d4898e','#89b4c1'],compact?6:9);}
 }else if(theme==='oceania'){
  if(view===0){for(const s of [-1,1]){palm(g,s*3.46,-.43,4.58,compact);sailShell(g,s*1.46,-.66,2.98,3.82,s===1?'#d4cae9':'#c7e4de');}canoe(g,-1.12,.51,1.26,'#d291a7',compact);canoe(g,1.53,.29,1.06,'#ecd9b4',compact);}
  else if(view===1){for(const s of [-1,1]){palm(g,s*3.46,.12,4.25,compact);wovenHut(g,s*2.50,-.60,1.1,2.3,'#c5b28d',compact);}g.relief('#90b9c4',0,2.82,-1.40,[[-3.1,-2.0],[-1.9,.88],[0,2.31],[2.02,1.00],[3.10,-2.0]],.24);g.relief('#c8d9d2',0,4.12,-1.25,[[-.98,-.30],[0,1.01],[1.03,-.30],[0,-.10]],.10);canoe(g,0,.67,1.15,'#e4c4a5',compact);}
  else{for(const s of [-1,1])palm(g,s*3.30,-.51,4.38,compact);g.ell('#ebcc84',0,4.81,-1.38,1.28,1.28,.10,0,'glow');for(let j=0;j<4;j++){reef(g,-2.6+j*1.73,.71,1.08,compact);legacy.fish(g,-2.62+j*1.75,.95+(j%3)*.55,.98,.82,pick(['#f3c779','#de8d9e','#8cd3d0'],j));}
   // Sculptural rolling sea layers behind the coral, textured sail surfaces.
   for(let j=0;j<5;j++){const X=-3.0+j*1.50;g.relief(pick(['#7ec4c9','#62a7b8','#abd5d1'],j),X,.66,-.34,[[-.85,-.28],[-.58,.22],[0,.52],[.51,.37],[.88,-.26]],.15);}}
 }else if(theme==='finale'){
  for(const s of [-1,1])whitePavilion(g,s*2.68,-.63,2.08,3.58,compact);
  if(aspect%2===0){const globe=node(r,'hero-friendship-globe',0,3.11,.18),p=batch(globe,'hero-finale-earth');
   p.ellSmooth('#b6d4db',0,0,0,1.26,1.26,1.26);for(let j=0;j<6;j++){const a=j*TAU/6;p.ell('#e2ddbd',1.03*Math.cos(a),.33*Math.sin(j*1.9),1.03*Math.sin(a),.35,.49,.27,a);}
   p.ring(GOLD,0,0,0,1.32,1.32,.048,'xz');p.ring(GOLD,0,0,0,1.32,1.32,.048,'xy');p.finish();motions.push({node:globe,kind:'globe',speed:.23});
   g.lathe(IVORY,0,.28,.18,[[1.29,0],[1.31,.14],[1.13,.32],[.42,.53],[.30,1.49],[.81,1.71]],1,.82,compact?14:22,0,'plaster');g.ring(GOLD,0,2.02,.18,.83,.68,.040,'xz');
  }else{for(let j=0;j<4;j++)g.ring(pick([GOLD,'#e9d4b5','#d1c5df','#f3e0da'],j),0,2.44,.20,2.02-j*.19,1.83-j*.17,.083,'xy',0,PI,compact?14:22,j===1?'glow':'solid');rosette(g,0,2.55,.44,.62,GOLD,IVORY,10);g.box(IVORY,0,.58,.19,3.70,.45,1.12,0,'plaster');}
  strings(g,.78,5.18,7.3,['#f0d8aa','#eaddd9','#d4c9da'],compact?7:10);
  for(let j=0;j<5;j++)flower(g,-2.9+j*1.45,.87,.95,.29,IVORY,6);
 }
}
