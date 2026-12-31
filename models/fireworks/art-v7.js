import {FIREWORK_TYPES} from "./rules-v7.js?v=finale7";
const TAU=Math.PI*2;
function seeded(seed){let s=seed;return ()=>{s=(s*48271)%2147483647;return s/2147483647;};}
function path(ctx,points,fill,stroke=null,width=1){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}}
function circle(ctx,x,y,r,fill,stroke=null,width=1){ctx.beginPath();ctx.arc(x,y,r,0,TAU);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}}
function ellipse(ctx,x,y,rx,ry,fill,angle=0,stroke=null,width=1){ctx.beginPath();ctx.ellipse(x,y,Math.max(.001,rx),Math.max(.001,ry),angle,0,TAU);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}}
function line(ctx,pts,color,width=1){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin="round";ctx.lineCap="round";ctx.stroke();}
export function drawIcon(ctx,type,x,y,r,color=FIREWORK_TYPES[type].color){
  ctx.save();ctx.translate(x,y);ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=Math.max(1.2,r*.135);
  if(type===0){
    const p=[];for(let i=0;i<8;i++){const a=-Math.PI/2+i*Math.PI/4,k=i%2?.27:1;p.push([r*k*Math.cos(a),r*k*Math.sin(a)]);}path(ctx,p,color);
    circle(ctx,0,0,r*.25,"#fbf5e3");
  }else if(type===1){
    circle(ctx,0,0,r*.48,color);for(let i=0;i<10;i++){const a=i*TAU/10;line(ctx,[[Math.cos(a)*r*.65,Math.sin(a)*r*.65],[Math.cos(a)*r,Math.sin(a)*r]],color,r*.14);}
  }else if(type===2){
    circle(ctx,0,r*.13,r*.53,color);circle(ctx,-r*.44,-r*.39,r*.34,color);circle(ctx,r*.44,-r*.39,r*.34,color);
  }else if(type===3){
    circle(ctx,0,0,r*.61,color);ellipse(ctx,0,0,r*.99,r*.36,null,-.37,"#ffe8dd",r*.12);circle(ctx,-r*.17,-r*.19,r*.16,"#fff0d9");
  }else if(type===4){
    ctx.beginPath();for(let i=0;i<=46;i++){const t=i/46,a=t*TAU*2.2,radius=r*(.07+.92*t);const xx=Math.cos(a)*radius,yy=Math.sin(a)*radius;i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);}ctx.stroke();
    circle(ctx,0,0,r*.10,"#effbed");
  }else if(type===5){
    for(let i=0;i<8;i++){const a=i*TAU/8;line(ctx,[[Math.cos(a)*r*.26,Math.sin(a)*r*.26],[Math.cos(a)*r,Math.sin(a)*r]],color,r*.19);}
    circle(ctx,0,0,r*.2,color);
  }else{
    circle(ctx,r*.32,-r*.32,r*.38,color);line(ctx,[[-r*.82,r*.82],[r*.13,-r*.14]],color,r*.16);line(ctx,[[-r*.81,r*.15],[r*.03,-r*.47]],color,r*.10);line(ctx,[[-r*.10,r*.81],[r*.48,-r*.06]],color,r*.10);
  }
  ctx.restore();
}
function distantHills(ctx,w,h,seed,color,base){
  const rng=seeded(seed),points=[[0,h],[0,base]];
  for(let i=0;i<=24;i++)points.push([w*i/24,base-(.015+rng()*.095)*h]);points.push([w,h]);path(ctx,points,color);
}
function archWindow(ctx,x,y,w,h,color="#e4bd71"){
  ctx.beginPath();ctx.moveTo(x-w/2,y+h);ctx.lineTo(x-w/2,y+h*.3);ctx.quadraticCurveTo(x,y-h*.15,x+w/2,y+h*.3);ctx.lineTo(x+w/2,y+h);ctx.closePath();ctx.fillStyle=color;ctx.fill();
  ctx.fillStyle="#273150";ctx.fillRect(x-.6,y+h*.26,1.2,h*.74);
}
function tower(ctx,x,y,w,h,roofH,body="#202f52",roof="#14243f",flag=true){
  // y is base, h is body height. Original stylised architectural silhouette.
  const side=x+w*.5,top=y-h;
  ctx.fillStyle=body;ctx.fillRect(x-w*.5,top,w,h);
  ctx.fillStyle="#33435e";ctx.fillRect(x-w*.58,top,w*1.16,Math.max(2,w*.12));ctx.fillStyle="#14243e";ctx.fillRect(side-w*.13,top+w*.12,w*.13,h-w*.12);
  path(ctx,[[x-w*.62,top],[x,top-roofH],[x+w*.62,top]],roof,"#4a6685",Math.max(.5,w*.016));
  line(ctx,[[x,top-roofH],[x,top-roofH-w*.13]],"#cfac67",Math.max(.7,w*.035));
  if(flag)path(ctx,[[x,top-roofH-w*.12],[x+w*.5,top-roofH-w*.06],[x,top-roofH]],"#a85d73");
  archWindow(ctx,x,top+h*.27,w*.22,h*.21);
  if(h>w*2.0)archWindow(ctx,x,top+h*.60,w*.19,h*.13,"#96b8cc");
}
function castle(ctx,x,y,s){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  // Layered blue and rose castle façade with varied roofs, windows and
  // pointed gate; intentionally original storybook skyline artwork.
  ctx.fillStyle="#263952";ctx.fillRect(-128,-81,256,81);
  for(let i=0;i<10;i++)ctx.fillRect(-128+i*28,-93,14,14);
  tower(ctx,-100,0,54,138,48,"#344462","#193552");
  tower(ctx,100,0,52,133,46,"#344462","#193552");
  tower(ctx,-59,0,48,172,70,"#3b4d6a","#1c3d61");
  tower(ctx,54,0,48,185,67,"#3d506f","#213b62");
  tower(ctx,-131,0,37,102,37,"#2c3b59","#182740");
  tower(ctx,133,0,36,105,39,"#2d3c58","#172a48");
  ctx.fillStyle="#4c5873";ctx.fillRect(-41,-116,82,116);
  path(ctx,[[-47,-116],[0,-164],[47,-116]],"#2d4166","#597090",1);
  tower(ctx,0,-92,44,136,77,"#53617a","#26466c");
  archWindow(ctx,0,-69,37,69,"#0c1628");
  archWindow(ctx,-30,-98,13,25);archWindow(ctx,30,-98,13,25);
  circle(ctx,0,-119,12,"#d9b977","#6e5b52",2);line(ctx,[[0,-119],[0,-126],[4,-122]],"#453548",1.6);
  for(const x1 of [-84,84]){archWindow(ctx,x1,-66,12,25,"#a3b8d6");}
  ctx.restore();
}
function palm(ctx,x,y,s,flip=1){
  ctx.save();ctx.translate(x,y);ctx.scale(s*flip,s);
  ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(4,-30,13,-70,2,-111);ctx.strokeStyle="#283b39";ctx.lineWidth=8;ctx.stroke();
  for(let i=0;i<8;i++){const angle=-Math.PI*.95+i*Math.PI*.28,ex=Math.cos(angle)*52,ey=-107+Math.sin(angle)*27;
    ctx.beginPath();ctx.moveTo(2,-111);ctx.quadraticCurveTo(ex*.6,-134+ey*.02,ex,ey);ctx.quadraticCurveTo(ex*.55,-110,2,-105);ctx.fillStyle=i%2?"#244a45":"#1a3639";ctx.fill();}
  ctx.restore();
}
function dome(ctx,x,y,w,h,color){
  ctx.fillStyle=color;ctx.fillRect(x-w*.5,y-h*.54,w,h*.54);
  ctx.beginPath();ctx.ellipse(x,y-h*.54,w*.50,h*.46,0,Math.PI,0);ctx.fillStyle=color;ctx.fill();
  ctx.strokeStyle="#607b97";ctx.lineWidth=Math.max(1,w*.012);ctx.stroke();
}
function oldTown(ctx,w,h){
  const base=h*.95,s=Math.min(w/820,h/540)*.92;ctx.save();ctx.translate(w*.23,base);ctx.scale(s,s);
  for(let i=0;i<5;i++){const xx=i*65-120,hh=45+i%3*20;ctx.fillStyle="#28354b";ctx.fillRect(xx,-hh,60,hh);path(ctx,[[xx-5,-hh],[xx+29,-hh-24],[xx+65,-hh]],"#293e56");archWindow(ctx,xx+20,-hh+10,8,15);}
  ctx.restore();
}
export function paintBackdrop(ctx,w,h,stage){
  const rng=seeded(21907+stage*563),palettes=[
    ["#08172f","#172f53","#685071"],["#071a27","#103648","#6c5764"],["#10182e","#203560","#65588c"],["#12182d","#354059","#805b60"],["#08162f","#1e365a","#835c77"]
  ],p=palettes[stage];
  const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,p[0]);sky.addColorStop(.59,p[1]);sky.addColorStop(.95,p[2]);ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
  const glow=ctx.createRadialGradient(w*.52,h*.88,0,w*.52,h*.88,Math.max(w,h)*.64);glow.addColorStop(0,"#f0a74b22");glow.addColorStop(1,"#07091600");ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  for(let i=0;i<95;i++){const x=rng()*w,y=rng()*h*.79,r=.35+rng()*1.10;circle(ctx,x,y,r,i%7===0?"#d7b98399":"#b8d9e36b");}
  for(let i=0;i<6;i++){const x=rng()*w,y=h*(.18+rng()*.46);ellipse(ctx,x,y,w*(.17+rng()*.13),h*(.013+rng()*.022),"#c8c0d509",rng()*.10-.05);}
  const moonX=stage===2?w*.73:w*.18,moonY=h*.18,moonR=Math.min(w,h)*.042;
  circle(ctx,moonX,moonY,moonR,"#e3d2ba4a");circle(ctx,moonX,moonY,moonR*.82,"#e9d7b68c");
  distantHills(ctx,w,h,2451+stage,"#1b2a40",h*.90);distantHills(ctx,w,h,8821+stage,"#122135",h*.95);
  const base=h*.95;
  if(stage===0){
    const s=Math.min(w/780,h/510)*.72;castle(ctx,w*.54,base,s);oldTown(ctx,w,h);
    for(const x of [w*.07,w*.92]){const m=s*.8;ctx.fillStyle="#112c37";ctx.fillRect(x-2,base-55*m,4,55*m);for(let j=0;j<3;j++)path(ctx,[[x-23*m,base-15*m-j*22*m],[x,base-60*m-j*22*m],[x+23*m,base-15*m-j*22*m]],"#1d3741");}
  }else if(stage===1){
    // Last-resort procedural silhouette matches the authored Adventure Isle
    // scene; the normal low-GPU route uses its authentic WebGL capture.
    const s=Math.min(w/720,h/540),px=(x)=>x*w,py=(y)=>y*h;
    path(ctx,[[0,py(.91)],[px(.07),py(.80)],[px(.15),py(.76)],[px(.23),py(.82)],[px(.34),py(.77)],[px(.48),py(.79)],[px(.56),py(.73)],[px(.67),py(.79)],[px(.83),py(.75)],[w,py(.84)],[w,h],[0,h]],"#243e43");
    path(ctx,[[px(.49),py(.80)],[px(.51),py(.72)],[px(.56),py(.70)],[px(.59),py(.79)],[px(.64),base],[px(.47),base]],"#3e5c61");
    path(ctx,[[px(.53),py(.74)],[px(.56),py(.74)],[px(.57),py(.88)],[px(.60),base],[px(.51),base]],"#548d9b");
    // Broken natural stone skull facade, openings are dark recesses.
    path(ctx,[[px(.13),py(.94)],[px(.12),py(.87)],[px(.18),py(.84)],[px(.17),py(.79)],[px(.23),py(.73)],[px(.33),py(.71)],[px(.42),py(.74)],[px(.45),py(.82)],[px(.42),py(.87)],[px(.38),py(.90)],[px(.37),py(.94)]],"#536568","#304a4f",1.5);
    ellipse(ctx,px(.25),py(.81),px(.047),py(.028),"#13242b",-.22);ellipse(ctx,px(.36),py(.81),px(.047),py(.028),"#13242b",.21);
    path(ctx,[[px(.305),py(.825)],[px(.285),py(.858)],[px(.325),py(.858)]],"#192a2d");ellipse(ctx,px(.305),py(.895),px(.071),py(.019),"#192a2d");for(let i=0;i<6;i++)path(ctx,[[px(.245+i*.024),py(.88)],[px(.258+i*.024),py(.88)],[px(.257+i*.024),py(.897)],[px(.243+i*.024),py(.897)]],"#64726b");
    // Sagging rope bridge connects the rocky island to the cascade.
    ctx.beginPath();ctx.moveTo(px(.40),py(.82));ctx.quadraticCurveTo(px(.47),py(.86),px(.56),py(.81));ctx.strokeStyle="#a38159";ctx.lineWidth=Math.max(1.5,s*3);ctx.stroke();
    // Broadside three-masted galleon, warm gallery windows and timber band.
    const sy=py(.925);
    path(ctx,[[px(.57),sy-py(.025)],[px(.62),sy-py(.045)],[px(.85),sy-py(.025)],[px(.91),sy-py(.060)],[px(.88),sy+py(.02)],[px(.64),sy+py(.025)]],"#604438","#aa885e",Math.max(1,s*1.8));
    path(ctx,[[px(.59),sy-py(.055)],[px(.68),sy-py(.055)],[px(.68),sy-py(.025)],[px(.59),sy-py(.025)]],"#6b5040");
    for(let i=0;i<4;i++){ctx.fillStyle="#ffd693";ctx.fillRect(px(.603+i*.019),sy-py(.048),px(.012),py(.015));}
    for(const [x,ht,sw] of [[.65,.15,.078],[.745,.20,.092],[.835,.16,.073]]){
      const top=sy-py(ht);line(ctx,[[px(x),sy-py(.025)],[px(x),top]],"#917550",Math.max(1.6,s*3));line(ctx,[[px(x)-px(sw*.58),top+py(.028)],[px(x)+px(sw*.58),top+py(.028)]],"#806849",Math.max(1.2,s*2));
      path(ctx,[[px(x-sw*.49),top+py(.033)],[px(x+sw*.49),top+py(.033)],[px(x+sw*.40),top+py(.095)],[px(x-sw*.41),top+py(.095)]],"#857f69","#534f43",.8);
      path(ctx,[[px(x),top],[px(x+.040),top+py(.006)],[px(x),top+py(.013)]],"#563f39");
      line(ctx,[[px(x),top+py(.019)],[px(x-sw*.45),sy-py(.025)]],"#574f47",.7);
    }
    for(let i=0;i<6;i++)palm(ctx,w*(.015+i*.196),base,s*(.55+rng()*.40),i%2?1:-1);
    for(let i=0;i<15;i++){const x=w*(.16+rng()*.76),yy=h*(.955+rng()*.04);line(ctx,[[x,yy],[x+w*(.007+rng()*.014),yy]],i%3?"#426d72":"#9b784d",.8);}
  }else if(stage===2){
    const s=Math.min(w/730,h/540);
    for(let i=0;i<5;i++){const x=w*(.12+i*.18);dome(ctx,x,base,w*(.14+rng()*.04),h*(.10+rng()*.10),"#273954");line(ctx,[[x-w*.055,base-h*.035],[x+w*.055,base-h*.035]],"#72b7df",1.4);}
    const x=w*.53,y=base-h*.025;path(ctx,[[x-w*.035,y],[x-w*.018,y-h*.21],[x,y-h*.31],[x+w*.018,y-h*.21],[x+w*.035,y]],"#456382","#83abc6",1);ellipse(ctx,x,y-h*.10,w*.115,h*.028,null,-.18,"#7cbbd2",3*s);
    const pX=w*.81,pY=base-h*.15;circle(ctx,pX,pY,h*.040,"#705b84");ellipse(ctx,pX,pY,h*.075,h*.018,null,-.38,"#a48eb4",1.8*s);
  }else if(stage===3){
    // Last-resort silhouette of the same Paris Big Thunder island and
    // riverboat. Normal mobile gameplay uses the actual WebGL cache plus
    // the continuously projected train.
    const px=x=>x*w,py=y=>y*h,r2=seeded(78123),ground=py(.935);
    const peaks=[[.36,.80,.14],[.46,.70,.16],[.54,.66,.15],[.62,.60,.14],[.70,.68,.14],[.78,.74,.17],[.89,.80,.16]];
    for(const [cx,top,wide] of peaks){const left=cx-wide*.5,right=cx+wide*.5,shade=cx>.55?"#805843":"#684b40";
     path(ctx,[[px(left-.07),ground],[px(left),py(top+.09)],[px(cx-.018),py(top)],[px(cx+.014),py(top+.025)],[px(right),py(top+.10)],[px(right+.06),ground]],shade,"#58423b",.8);
     for(let j=1;j<6;j++){const y=py(top+(ground/h-top)*j/6),extent=wide*(.23+j*.065);line(ctx,[[px(cx-extent),y],[px(cx),y+py(.009)],[px(cx+extent),y]],"#a27550",Math.max(.8,w*.0013));}
    }
    // Warm tunnel portals and gently curved trestle across the island.
    line(ctx,[[px(.30),py(.877)],[px(.42),py(.858)],[px(.56),py(.825)],[px(.68),py(.813)],[px(.82),py(.845)]],"#b68d67",Math.max(1.4,w*.0028));
    for(const x of [.30,.82]){archWindow(ctx,px(x),py(.823),px(.034),py(.047),"#201922");circle(ctx,px(x+.027),py(.855),Math.max(1.2,w*.003),"#ffd592");}
    for(let i=0;i<9;i++){const x=.33+i*.052,y=.872-i*.006;line(ctx,[[px(x),py(y)],[px(x),ground]],"#73513f",Math.max(1,w*.002));}
    // Western false fronts and softly lit shop windows in the distance.
    for(let i=0;i<3;i++){const x=.06+i*.087,h1=.072+(i%2)*.02;ctx.fillStyle=i%2?"#846044":"#664a3e";ctx.fillRect(px(x-.045),ground-py(h1),px(.086),py(h1));path(ctx,[[px(x-.05),ground-py(h1)],[px(x),ground-py(h1+.025)],[px(x+.05),ground-py(h1)]],"#4e4140");for(let j=0;j<2;j++)archWindow(ctx,px(x-.020+j*.04),ground-py(.045),px(.016),py(.026),"#d9aa6b");}
    // Warm cream paddle steamer and tiered promenade decks.
    const bx=.32,sy=py(.935);path(ctx,[[px(.105),sy-py(.012)],[px(.54),sy-py(.018)],[px(.51),sy+py(.025)],[px(.151),sy+py(.03)]],"#4e342c","#bd925a",1);
    for(const [cx,y,ww,hh] of [[bx,.854,.29,.055],[bx+.01,.803,.23,.052],[bx+.07,.762,.086,.043]]){ctx.fillStyle="#a99678";ctx.fillRect(px(cx-ww*.5),py(y),px(ww),py(hh));ctx.fillStyle="#d4bd90";ctx.fillRect(px(cx-ww*.54),py(y-.007),px(ww*1.08),py(.009));for(let j=0;j<Math.max(2,Math.floor(ww/.035));j++){const xx=cx-ww*.41+j*.035;ctx.fillStyle="#f0c883";ctx.fillRect(px(xx),py(y+.018),px(.018),py(.020));}}
    for(const x of [.27,.32]){line(ctx,[[px(x),py(.82)],[px(x),py(.748)]],"#30272b",Math.max(3,w*.006));line(ctx,[[px(x-.009),py(.75)],[px(x+.009),py(.75)]],"#b28b58",2);}
    ellipse(ctx,px(.224),py(.913),px(.041),py(.032),"#743c31",0,"#ccaa75",1);
    for(let i=0;i<8;i++){const q=i*TAU/8;line(ctx,[[px(.224),py(.913)],[px(.224+Math.cos(q)*.036),py(.913+Math.sin(q)*.028)]],"#b6794e",1);}
    for(let i=0;i<22;i++){const xx=.15+r2()*.76,y=.955+r2()*.04;line(ctx,[[px(xx),py(y)],[px(xx+.012+r2()*.021),py(y)]],i%3?"#3a5065":"#aa8056",.7);}
  }else{
    const s=Math.min(w/790,h/520)*.85;castle(ctx,w*.5,base,s);
    oldTown(ctx,w,h);
    for(let i=0;i<4;i++){const x=w*(.67+i*.075);tower(ctx,x,base,w*.045,h*(.10+rng()*.09),h*.04,"#2c435b","#19304a",false);}
    // Stately illuminated promenades frame the Paris-style castle view.
    for(let i=0;i<8;i++){const x=w*(.04+i*.13);line(ctx,[[x,base],[x,base-h*.066]],"#66594f",1.4);circle(ctx,x,base-h*.07,2.3,"#e4bb78");}
  }
  const ground=ctx.createLinearGradient(0,h*.86,0,h);ground.addColorStop(0,"#111f3033");ground.addColorStop(1,"#080d1c");ctx.fillStyle=ground;ctx.fillRect(0,h*.86,w,h*.14);
}
export function drawShell(ctx,shell,pose,time,w,h,reduced=false){
  const type=FIREWORK_TYPES[shell.type],r=Math.max(14,Math.min(21,w*.042)),distance=Math.abs(time-shell.target),apex=pose.apex;
  ctx.save();
  // Soft trajectory tail for orientation, not a flash or a loud strobe.
  const tail=ctx.createLinearGradient(pose.x,pose.y,pose.x,pose.y+Math.max(16,r*2.9));tail.addColorStop(0,type.color+"aa");tail.addColorStop(1,type.color+"00");
  ctx.strokeStyle=tail;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(pose.x,pose.y);ctx.lineTo(pose.x,pose.y+r*3);ctx.stroke();
  const halo=ctx.createRadialGradient(pose.x,pose.y,1,pose.x,pose.y,r*2.5);halo.addColorStop(0,type.color+"70");halo.addColorStop(1,type.color+"00");ctx.fillStyle=halo;ctx.fillRect(pose.x-r*2.5,pose.y-r*2.5,r*5,r*5);
  circle(ctx,pose.x,pose.y,r*1.55,"#0a162dc7",distance<=250?"#f8e0a3":type.color+"80",distance<=250?2:1);
  const u=1-Math.min(1,distance/1000);ctx.beginPath();ctx.arc(pose.x,pose.y,r*1.76,-Math.PI/2,-Math.PI/2+TAU*u);ctx.strokeStyle=apex?"#fff5d9":type.color;ctx.lineWidth=apex?3:1.6;ctx.stroke();
  drawIcon(ctx,shell.type,pose.x,pose.y,r,type.color);
  if(apex){
    // The classic unmistakable bright apex star, while retaining the
    // symbol's outline so matching is still possible on a phone.
    const p=[];for(let i=0;i<8;i++){const a=i*Math.PI/4,k=i%2?.23:1;p.push([pose.x+Math.cos(a)*r*.48*k,pose.y+Math.sin(a)*r*.48*k]);}path(ctx,p,"#fff9e3");
    circle(ctx,pose.x,pose.y,r*1.87,null,"#fff4cd",2);
    // Crisp apex spokes around, not across, the original colored icon.
    ctx.globalAlpha=.86;for(let i=0;i<4;i++){const a=i*TAU/4;line(ctx,[[pose.x+Math.cos(a)*r*1.95,pose.y+Math.sin(a)*r*1.95],[pose.x+Math.cos(a)*r*2.23,pose.y+Math.sin(a)*r*2.23]],"#fff6db",1.8);}
  }
  ctx.restore();
}
// Decorative fireworks: petal, chrysanthemum, mouse-shaped triple burst,
// ringed planet and spiral. All effects are purely visual; grade and hit
// positions remain exactly the original rule system.
export const BURST_LIFE=2350;
export function makeBurst(shell,x,y,now,grade,reduced,compact=false,scale=1){
  const rng=seeded(3371+shell.id*711+shell.type*13),count=reduced?12:grade.points?(compact?66:112):10,particles=[],color=FIREWORK_TYPES[shell.type].color;
  const s=Math.max(.65,Math.min(1.35,scale)),quality=grade.quality==="flawless"?1:grade.points?.78:.43;
  for(let i=0;i<count;i++){
    const a=TAU*i/count+(rng()-.5)*.15;let speed=(96+rng()*172)*s*quality,offsetX=0,offsetY=0,delay=rng()*.12,gravity=36*s,kind='petal';
    if(shell.type===0){speed*=.78+.27*Math.cos(5*a);kind='star';}
    else if(shell.type===1){speed*=.90+rng()*.22;gravity*=1.25;kind='chrysanthemum';}
    else if(shell.type===2){const group=i%3,theta=TAU*Math.floor(i/3)/Math.ceil(count/3);if(group){offsetX=(group===1?-1:1)*38*s;offsetY=-37*s;speed*=.58;}else speed*=.88;kind='triple';}
    else if(shell.type===3){speed*=i%3===0?.7:1.07;gravity*=.65;kind='ring';}
    else if(shell.type===4){delay+=i/count*.24;speed*=.67+i/count*.48;kind='spiral';}
    else if(shell.type===5){speed*=1.03+(i%8===0?.23:0);gravity*=.82;kind='burst';}
    else{delay+=i/count*.12;speed*=.75+(i%3)*.32;gravity*=1.55;kind='comet';}
    const theta=shell.type===2?TAU*Math.floor(i/3)/Math.ceil(count/3):a;
    let vx=Math.cos(theta)*speed,vy=Math.sin(theta)*speed;if(shell.type===3&&i%3!==0){vx*=1.1;vy*=.38;const ax=vx*.94-vy*.34;vy=vx*.34+vy*.94;vx=ax;}
    particles.push({vx,vy,offsetX,offsetY,delay,gravity,kind,life:1.30+rng()*.94,color:i%5===0?"#fff4d2":i%7===0?"#d4eeff":color,size:(.62+rng()*1.48)*s,twinkle:rng()*TAU});
  }
  return {x,y,now,grade,particles,type:shell.type,reduced,compact,scale:s,color};
}
function particlePoint(b,p,t){const travel=(1-Math.exp(-t*1.5))/1.5;return {x:b.x+p.offsetX*Math.min(1,t*3)+p.vx*travel,y:b.y+p.offsetY*Math.min(1,t*3)+p.vy*travel+p.gravity*t*t*.47};}
const starRng=seeded(31701);const starField=Array.from({length:132},()=>[starRng(),starRng()*.59,.32+starRng()*.74,.17+starRng()*.47,starRng()*TAU]);
export function drawAtmosphere(ctx,w,h,time,reduced,stage=0,lamps=[]){
  ctx.save();for(const [x,y,r,alpha,phase] of starField){if(stage===4&&(x<.11||x>.89))continue;const twinkle=reduced?1:.80+.20*Math.sin(time*.0011+phase);ctx.globalAlpha=alpha*twinkle;circle(ctx,x*w,y*h,r,"#b8cfff");}ctx.globalAlpha=.34;for(const p of lamps){const r=p.r*2.7,g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);g.addColorStop(0,"#ffe9b988");g.addColorStop(.32,"#ffdc8f55");g.addColorStop(1,"#ffc47700");ctx.fillStyle=g;ctx.fillRect(p.x-r,p.y-r,r*2,r*2);}ctx.restore();
}
export function drawBursts(ctx,bursts,time){
  for(const b of bursts){const t=(time-b.now)/1000;if(t<0||t>BURST_LIFE/1000)continue;
    ctx.save();ctx.globalCompositeOperation=b.reduced?"source-over":"lighter";
    if(!b.reduced&&b.grade.points){const halo=Math.max(0,1-t/1.1),radius=Math.max(25,100*b.scale);if(halo>0){const glow=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,radius);glow.addColorStop(0,b.color+"55");glow.addColorStop(.25,b.color+"25");glow.addColorStop(1,b.color+"00");ctx.globalAlpha=halo*.58;ctx.fillStyle=glow;ctx.fillRect(b.x-radius,b.y-radius,2*radius,2*radius);}}
    for(const p of b.particles){const age=t-p.delay;if(age<0||age>p.life)continue;const fade=(1-age/p.life)**.98,travel=b.reduced?.24:age,point=particlePoint(b,p,travel),prior=particlePoint(b,p,Math.max(0,travel-.18));
      const twinkle=b.reduced?1:.78+.22*Math.sin(p.twinkle+age*19);ctx.globalAlpha=fade*.18;circle(ctx,point.x,point.y,p.size*3.8,p.color);
      if(!b.reduced&&age>.035){ctx.globalAlpha=fade*.46;line(ctx,[[prior.x,prior.y],[point.x,point.y]],p.color,Math.max(1.0,p.size*2.1));ctx.globalAlpha=fade*.84;line(ctx,[[prior.x,prior.y],[point.x,point.y]],p.color,Math.max(.65,p.size*.9));}
      ctx.globalAlpha=fade*twinkle;circle(ctx,point.x,point.y,p.size,p.color);if(!b.reduced&&p.size>1.05){ctx.globalAlpha=fade*.78;circle(ctx,point.x,point.y,p.size*.42,"#fff8e8");}
    }
    ctx.globalCompositeOperation="source-over";ctx.globalAlpha=Math.max(0,1-t/1.5);
    ctx.font="700 15px system-ui,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineWidth=3;ctx.strokeStyle="#0b1023";ctx.fillStyle=b.grade.points?"#ffe4a1":"#efc5ca";
    const message=b.grade.label+(b.grade.points?" +"+b.grade.points:"");ctx.strokeText(message,b.x,b.y-33-t*10);ctx.fillText(message,b.x,b.y-33-t*10);ctx.restore();
  }
}
