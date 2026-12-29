// Original illustrated glass and textile panels for the public-domain
// Sleeping Beauty tale; not reproductions of Disneyland or film artwork.
export function makeGalleryArt(B,scene,compact){
 const aw=compact?1024:2048,ah=aw,cw=aw/4,ch=ah/2,glass=new B.DynamicTexture('gallery-original-story-glass-atlas-v2',{width:aw,height:ah},scene,true),c=glass.getContext(),rg=[];
 const palette=['#436e9f','#7660a4','#b34f69','#d5a653','#75a08b','#529eb0','#dbcc8c','#734465','#b9d3c6'];
 function rect(c,x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h);}
 function path(c,pts,fill,stroke='#534a47',lw=1.25){c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
 function ellipse(c,x,y,rx,ry,fill,stroke='#564c42',lw=1.2){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
 function line(c,pts,stroke='#534a47',lw=1.25){c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}
 function star(c,x,y,r,fill){const p=[];for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,R=i%2?r*.37:r;p.push([x+R*Math.cos(a),y+R*Math.sin(a)]);}path(c,p,fill);}
 function leaf(c,x,y,a=0,s=1,col='#88a174'){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-8,-10,0,-20);c.quadraticCurveTo(9,-10,0,0);c.fillStyle=col;c.fill();c.strokeStyle='#55694f';c.lineWidth=.8;c.stroke();line(c,[[0,0],[0,-17]],'#bfb48a',.7);c.restore();}
 function rose(c,x,y,r,fill='#b45d77'){for(let j=0;j<6;j++){const a=j*Math.PI/3;ellipse(c,x+r*.55*Math.cos(a),y+r*.55*Math.sin(a),r*.55,r*.46,fill,'#734d56',.8);}ellipse(c,x,y,r*.39,r*.39,'#d8ad65','#746149',.8);}
 function vine(c,x,y,h,col='#789578'){c.strokeStyle='#71906d';c.lineWidth=2.1;c.beginPath();c.moveTo(x,y+h);c.bezierCurveTo(x-31,y+h*.7,x+30,y+h*.3,x,y);c.stroke();for(let j=0;j<9;j++){const t=j/8,X=x+Math.sin(t*2*Math.PI)*12,Y=y+h*(1-t);leaf(c,X,Y,j%2?-Math.PI/3:Math.PI/3,.73,col);if(j%3===0)rose(c,X,Y,5.6);}
 }
 function castle(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);
  path(c,[[-62,53],[62,53],[62,-4],[43,-4],[43,-20],[25,-20],[25,7],[-25,7],[-25,-20],[-43,-20],[-43,-4],[-62,-4]],'#c2b9a5');
  for(const [X,H,R] of [[-50,48,10],[-28,73,12],[0,103,13],[28,62,11],[50,42,10]]){rect(c,X-R,52-H,R*2,H,'#dba8a6');for(let j=0;j<Math.max(1,Math.floor(H/18));j++)rect(c,X-2,45-j*18,4,8,'#4a5d72');path(c,[[X-R-3,52-H],[X,28-H],[X+R+3,52-H]],'#4c7194');line(c,[[X,28-H],[X,22-H]],'#b49d6a',1.5);ellipse(c,X,22-H,1.7,2,'#e7c575');}
  path(c,[[-9,53],[9,53],[9,34],[0,24],[-9,34]],'#4e4c56');
  for(let j=-2;j<=2;j++)rect(c,j*18-2,17,4,10,'#795e6e');c.restore();}
 function tree(c,x,y,s=1,col='#69886c'){c.save();c.translate(x,y);c.scale(s,s);path(c,[[-3,0],[3,0],[2,-34],[19,-61],[11,-67],[1,-43],[-8,-64],[-17,-60],[-2,-34]],'#836447');ellipse(c,0,-62,18,19,col);ellipse(c,-13,-49,15,16,col);ellipse(c,15,-49,14,15,col);for(let j=0;j<5;j++)leaf(c,-16+j*7,-50-(j%2)*8,j%2?.4:-.5,.47,'#9aac7b');c.restore();}
 function crown(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);path(c,[[-38,20],[-45,-14],[-23,1],[0,-28],[23,1],[45,-14],[38,20]],'#c8a258');rect(c,-38,20,76,9,'#efcf83');for(const X of [-24,0,24])ellipse(c,X,15,5,6,'#b3536f');for(const [X,Y] of [[-45,-14],[0,-28],[45,-14]])ellipse(c,X,Y,3.7,4,'#edcb79');c.restore();}
 // Non-character-specific medieval figure, designed from scratch and based
 // on ordinary illuminated-manuscript clothing, not Disney's film costume.
 function figure(c,x,y,s=1,style='court',hue='#97657a',pose=0){c.save();c.translate(x,y);c.scale(s,s);
  const skirt=style==='knight'?'#708698':hue,skin='#e0b590';ellipse(c,0,-74,12,15,'#8c624f');
  ellipse(c,1,-72,8.4,11,skin);path(c,[[-9,-77],[-3,-87],[8,-84],[12,-75],[8,-70],[4,-79],[-5,-77]],'#785746');
  if(style==='court'){path(c,[[-10,-78],[-6,-91],[0,-84],[6,-93],[12,-80]],'#d5ac5d');}
  path(c,[[-10,-60],[-16,-42],[-12,-25],[-23,7],[24,7],[12,-25],[16,-43],[10,-60]],skirt);
  path(c,[[-9,-58],[10,-58],[6,-41],[-5,-41]],'#d6b37d');line(c,[[-10,-27],[10,-27]],'#cba464',2);
  for(const dir of [-1,1]){const ang=pose===dir?-17:0;path(c,[[dir*10,-58],[dir*20,-45+ang],[dir*13,-27+ang],[dir*7,-31+ang]],hue);ellipse(c,dir*13,-27+ang,4,5,skin);line(c,[[dir*3,-23],[dir*12,4]],'#e2bf91',1.2);}
  for(let j=-2;j<=2;j++)line(c,[[j*3,-20],[j*7,6]],'#b98d8d',.9);
  ellipse(c,-2,-72,1.0,1.1,'#67534c',null);ellipse(c,4,-72,1.0,1.1,'#67534c',null);line(c,[[0,-66],[4,-66]],'#b47770',.7);
  c.restore();}
 function spindle(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);rect(c,-22,-2,44,6,'#9b7354');for(const X of [-13,13])path(c,[[X-3,3],[X-6,35],[X+2,35],[X+4,3]],'#a47c56');ellipse(c,0,-23,26,26,'#c8a778');ellipse(c,0,-23,21,21,'#6c7792','#735741',1.7);for(let i=0;i<8;i++){const a=i*Math.PI/4;line(c,[[0,-23],[21*Math.cos(a),-23+21*Math.sin(a)]],'#cca66e',1.8);}ellipse(c,0,-23,4,4,'#d5aa6a');line(c,[[24,-23],[37,-10],[45,-17]],'#c49a65',3);c.restore();}
 function scenePanel(c,j){const bg=c.createLinearGradient(0,40,0,320);bg.addColorStop(0,['#496d9b','#705d92','#5b7194','#547b86'][j%4]);bg.addColorStop(.58,['#94a7ab','#9c9baf','#a9a7ad','#a0b29c'][j%4]);bg.addColorStop(1,'#446e63');rect(c,38,51,180,279,bg);
  // Sun/moon and distant rolling hills cut into leaded panes.
  ellipse(c,170,117,24,24,j===2?'#c7cbd1':'#efd08a','#8f836f',1.4);
  path(c,[[38,244],[73,215],[104,237],[143,199],[183,237],[218,211],[218,330],[38,330]],'#738c77');path(c,[[38,274],[87,248],[125,270],[185,235],[218,261],[218,330],[38,330]],'#5e7f70');
  for(const [X,Y,S] of [[51,269,.66],[205,267,.66],[67,275,.48],[191,279,.50]])tree(c,X,Y,S,j%2?'#78927b':'#82a282');
  if(j===0){castle(c,128,176,.72);figure(c,104,291,.75,'court','#8b829e');figure(c,151,291,.77,'court','#954f71');crown(c,128,201,.44);rose(c,128,312,12);}
  else if(j===1){castle(c,128,156,.58);figure(c,95,298,1.0,'court','#a67a9b',1);spindle(c,153,273,.84);star(c,156,216,12,'#e8c78c');}
  else if(j===2){castle(c,128,206,.92);for(let i=0;i<6;i++){tree(c,57+i*28,316,.77,'#577a66');vine(c,54+i*29,223,94,'#7c946e');}ellipse(c,128,290,38,11,'#77927b');rose(c,128,300,9);}
  else if(j===3){castle(c,125,160,.66);figure(c,95,295,.94,'knight','#6c879b',1);figure(c,148,295,.96,'court','#b1778c',-1);for(let i=0;i<5;i++){const X=85+i*22;rose(c,X,318,6,'#ca7182');}star(c,128,202,14,'#f0d18b');}
  else if(j===4){figure(c,128,285,1.13,'court','#9a7197');for(const X of [76,181])vine(c,X,130,180);crown(c,128,121,.62);}
  else if(j===5){castle(c,128,207,1.2);for(let i=0;i<4;i++){star(c,70+i*38,96+(i%2)*26,9,'#e6c984');rose(c,80+i*31,297,7);} }
  else if(j===6){for(const X of [55,85,113,145,175,204])tree(c,X,310,.9,'#6d9779');for(let i=0;i<5;i++)vine(c,65+i*31,182,125);ellipse(c,128,189,24,30,'#c6caac');star(c,128,189,15,'#e4bf6c');}
  else{for(let i=0;i<12;i++){const a=i*Math.PI/6;const X=128+47*Math.cos(a),Y=190+47*Math.sin(a);leaf(c,X,Y,a+Math.PI/2,1,'#a8b783');rose(c,X,Y,9,'#ba6681');}ellipse(c,128,190,29,29,'#b5a16b','#d8bb76',4);star(c,128,190,24,'#e7c981');}
  // Ornamental diagonal lead segmentation through the panel, subtle enough
  // to keep figure detail legible; actual panes are not photos.
  for(let i=0;i<5;i++)line(c,[[38+i*45,51],[56+i*39,330]],'rgba(67,57,61,.42)',.75);
  for(let y=71;y<330;y+=32)line(c,[[38,y],[218,y+2]],'rgba(57,55,55,.46)',.75);
 }
 for(let j=0;j<8;j++){const x=j%4*cw,y=Math.floor(j/4)*ch;c.save();c.translate(x,y);c.scale(cw/256,ch/384);
  rect(c,0,0,256,384,'#435b86');
  for(let row=0;row<16;row++)for(let col=-1;col<10;col++){const X=col*28+(row%2)*14,Y=row*24;path(c,[[X,Y+12],[X+14,Y],[X+28,Y+12],[X+14,Y+24]],palette[(row*7+col*3+j*2+90)%palette.length],'#4d5054',.7);}
  // Raised Gothic inner medallion with paneled tracery and dense foliage.
  path(c,[[32,343],[224,343],[224,103],[198,71],[128,24],[58,71],[32,103]],'#d2b37a','#64574d',3);
  path(c,[[38,336],[218,336],[218,109],[192,79],[128,34],[64,79],[38,109]],'#526c8c','#755e48',2);
  c.save();c.beginPath();c.moveTo(42,333);c.lineTo(214,333);c.lineTo(214,110);c.lineTo(188,81);c.lineTo(128,40);c.lineTo(68,81);c.lineTo(42,110);c.closePath();c.clip();scenePanel(c,j);c.restore();
  for(const X of [20,236])vine(c,X,62,267,j%2?'#87ad86':'#b1bd83');
  for(let X=48;X<=210;X+=20){leaf(c,X,350,Math.PI/2,.55,'#b6bd86');if(X%40===8)rose(c,X,347,4.5);}
  ellipse(c,128,20,13,12,'#dcb670','#76634d',1.6);star(c,128,20,9,'#f0d68b');
  // Minute stippled imperfections produce a real coloured-glass impression
  // without making the projected room luminance noisy.
  for(let i=0;i<380;i++){const X=(i*53+j*29)%256,Y=(i*97+j*13)%384;rect(c,X,Y,1.2,.7,i%3?'rgba(255,240,208,.055)':'rgba(53,45,47,.07)');}
  c.restore();rg[j]=[(x+3)/aw,1-(y+ch-3)/ah,(x+cw-3)/aw,1-(y+3)/ah];
 }
 glass.update();glass.anisotropicFilteringLevel=compact?2:4;
 const fw=compact?1024:2048,fh=fw/2,fabric=new B.DynamicTexture('gallery-original-narrative-tapestry-v2',{width:fw,height:fh},scene,true),d=fabric.getContext();
 for(let i=0;i<2;i++){const x=i*fw/2;d.save();d.translate(x,0);d.scale(fw/1024,fh/512);
  rect(d,0,0,512,512,i?'#4f3f5b':'#466658');rect(d,8,8,496,496,'#977b52');rect(d,20,20,472,472,i?'#654e64':'#3e594b');rect(d,48,48,416,416,i?'#766179':'#4b6771');
  for(let j=0;j<20;j++){const X=33+j*23;rose(d,X,34,7,'#b87b86');rose(d,X,477,7,'#b87b86');leaf(d,36,X,Math.PI/2,.68,'#aab387');leaf(d,476,X,-Math.PI/2,.68,'#aab387');}
  d.save();d.translate(58,52);d.scale(1.54,1.29);scenePanel(d,i?3:2);d.restore();
  for(const X of [63,449])vine(d,X,76,357,'#b9bf8e');
  line(d,[[50,48],[462,48],[462,464],[50,464],[50,48]],'#d6be81',2);
  for(let j=0;j<512;j+=2){rect(d,0,j,512,.72,'rgba(255,241,214,.065)');rect(d,j,0,.72,512,'rgba(26,24,20,.07)');}
  d.restore();}
 fabric.update();fabric.anisotropicFilteringLevel=compact?2:4;return {glass,rg,fabric};
}
