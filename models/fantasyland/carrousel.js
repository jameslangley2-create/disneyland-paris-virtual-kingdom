// Le Carrousel de Lancelot: original custom 3D recreation informed by the
// supplied Paris pavilion, antique decorated fascia and armored horses.
// Scenic only: wholly solid footprint; never grants a ride reward.
import {fantasylandCarousel} from './layout.js?v=garden-rail-combined1';
import {createCarouselMeshKit} from './carousel-mesh.js?v=royal-gardens-final';
import {fantasylandRenderProfile,virtualTexture} from './render-profile.js?v=vmkland2';
import {addLancelotHorse} from './carousel-horses.js?v=1';
const PI=Math.PI,TAU=2*PI;
export function buildFantasylandCarousel(scene,parent,reduced=()=>false,options={}){
 const B=BABYLON,root=new B.TransformNode('fantasyland-lancelot-carousel',scene),rotor=new B.TransformNode('lancelot-turntable',scene),materials={},textures=[];
 rotor.parent=root;const profile=fantasylandRenderProfile(scene,options),compact=profile.compact;
 const palette={ivory:'#f3e8ca',cream:'#dfcbae',gold:'#dcb15f',goldDeep:'#a9782c',bronze:'#715124',red:'#a33c45',redDark:'#662b43',navy:'#252649',roofBlue:'#535282',roofCream:'#f5dfab',deepRoof:'#24223c',teal:'#2a6667',tealDark:'#234b52',blueCurtain:'#153a9a',blueFold:'#254da0',wood:'#906347',deck:'#c4a381',stone:'#a77867',stoneLight:'#c99d87',lamp:'#ffdf89',leaf:'#447552',leafLight:'#72945e',flower:'#d592a8',flowerBlue:'#8a7cc1',flowerWhite:'#fff2c7',horseIvory:'#eadcc8',horseGrey:'#9dabb4',horseChestnut:'#a56c4d',horseBay:'#654038',horseBlack:'#37373b',maneGold:'#d6a449',maneDark:'#52382b',maneSilver:'#b5b9b1',horseWhite:'#faf0de',horseEye:'#261b1b',earInner:'#9e6e5a',horseNose:'#4e3b36',hoof:'#49382f',saddleLeather:'#613841',bridle:'#723e39',capBlue:'#235aa0',capTeal:'#28866e',capRed:'#a8424e',capPurple:'#69438b',capCream:'#eee2ba',mirror:'#74949f'};
 for(const [key,hex] of Object.entries(palette)){
  const mat=materials[key]=new B.StandardMaterial('lancelot-'+key,scene);mat.diffuseColor=B.Color3.FromHexString(hex);mat.specularColor.set(...(['gold','goldDeep','bronze'].includes(key)?[.31,.26,.18]:key.startsWith('horse')?[.13,.12,.11]:[.055,.055,.055]));mat.specularPower=key==='gold'?68:32;mat.backFaceCulling=false;
  if(['roofBlue','roofCream'].includes(key))mat.emissiveColor=mat.diffuseColor.scale(.18);
  if(key==='lamp'){mat.emissiveColor.set(1,.68,.24);mat.specularColor.set(0,0,0);}
  if(['capBlue','capRed','capTeal','capPurple'].includes(key))mat.emissiveColor=mat.diffuseColor.scale(.06);
 }
 function painted(name,w,h,draw){
  const tex=virtualTexture(scene,'lancelot-'+name,w,h,draw,profile,{sign:/sign/.test(name)});textures.push(tex);
  const mat=materials[name]=new B.StandardMaterial('lancelot-'+name+'-mat',scene);mat.diffuseTexture=tex;mat.specularColor.set(.07,.06,.05);mat.backFaceCulling=false;return mat;
 }
 function path(c,points,fill,stroke='#d9b565',width=2){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
 function star(c,x,y,r,color='#f0ce7e'){const p=[];for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,k=i%2?r*.38:r;p.push([x+k*Math.cos(a),y+k*Math.sin(a)]);}path(c,p,color,null);}
 function shield(c,x,y,w,h,fill,motif){
  const outline=[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w*.43,y+h*.18],[x,y+h/2],[x-w*.43,y+h*.18]];
  path(c,outline,fill,'#efcc79',4);if(motif==='diamond')path(c,[[x,y-h*.35],[x+w*.25,y],[x,y+h*.34],[x-w*.25,y]],'#f0d596',null);
  else if(motif==='stripe'){c.save();c.beginPath();outline.forEach(([X,Y],i)=>i?c.lineTo(X,Y):c.moveTo(X,Y));c.closePath();c.clip();c.lineWidth=w*.18;c.strokeStyle='#f0d596';for(let i=-1;i<3;i++){c.beginPath();c.moveTo(x-w+i*w*.62,y+h*.55);c.lineTo(x+i*w*.62,y-h*.55);c.stroke();}c.restore();}
  else{for(let i=-1;i<=1;i++)star(c,x+i*w*.22,y,.105*w);}
 }
 // Original medieval painted panels, in the spirit of the real hand-
 // painted gilt heraldic canopy: castle landscapes, knight silhouettes
 // and shield medallions. No external art is downloaded or imprinted.
 const fascia=painted('fascia-art',1024,320,(c,w,h)=>{
  for(let i=0;i<4;i++){
   const X=i*256,grad=c.createLinearGradient(X,0,X+256,h);grad.addColorStop(0,['#51456f','#4e355b','#3b5770','#513243'][i]);grad.addColorStop(1,'#1d3447');c.fillStyle=grad;c.fillRect(X,0,256,h);
   c.fillStyle='#163c68';c.fillRect(X,246,256,74);c.strokeStyle='#d5ad60';c.lineWidth=6;c.strokeRect(X+4,4,248,312);
   for(let j=0;j<9;j++){const x=X+15+j*26;star(c,x,26,6);star(c,x,270,4,'#d6b66c');}
   // Border arches and delicate gilt scrollwork.
   for(const side of [-1,1]){const x=X+128+side*90;c.strokeStyle='#d6b66a';c.lineWidth=4;c.beginPath();c.moveTo(x,235);c.bezierCurveTo(x+side*33,193,x-side*20,157,x+side*14,117);c.bezierCurveTo(x+side*31,94,x-side*16,70,x,66);c.stroke();}
   // Stylised painted knights, pennants and castle towers.
   for(const s of [-1,1]){
    const x=X+128+s*64;c.fillStyle='#b8a58b';c.fillRect(x-18,100,36,110);c.fillStyle='#604963';c.fillRect(x-20,91,40,19);
    for(let k=-1;k<=1;k++)c.fillRect(x+11*k-3,78,7,16);
    c.fillStyle='#3e4058';for(let k=0;k<2;k++)c.fillRect(x-8+k*14,121+k*22,7,13);
    shield(c,x+s*5,172,40,53,['#a23a4c','#1f6a65','#345f99','#704b93'][(i+(s>0?1:0))%4],s>0?'stripe':'star');
    c.strokeStyle='#b6a06e';c.lineWidth=3;c.beginPath();c.moveTo(x-23,208);c.lineTo(x-23,122);c.stroke();path(c,[[x-23,122],[x-4,125],[x-9,141],[x-23,139]],'#b4474b');
   }
   // Illuminated central heraldic cartouche and gilt painted frame.
   c.fillStyle='#c79e4d';c.beginPath();c.ellipse(X+128,138,52,73,0,0,TAU);c.fill();c.fillStyle='#f0d394';c.beginPath();c.ellipse(X+128,138,44,64,0,0,TAU);c.fill();c.fillStyle='#454366';c.beginPath();c.ellipse(X+128,138,38,58,0,0,TAU);c.fill();
   shield(c,X+128,140,54,84,['#365f92','#9c3948','#23776e','#61477f'][i],['diamond','stripe','star','stripe'][i]);
  }
 });fascia.diffuseTexture.uScale=3;fascia.diffuseTexture.wrapU=B.Texture.WRAP_ADDRESSMODE;
 const sign=painted('banner-sign',1024,230,(c,w,h)=>{
  c.fillStyle='#eddbad';c.fillRect(0,0,w,h);c.strokeStyle='#9a713d';c.lineWidth=9;c.strokeRect(9,9,w-18,h-18);c.strokeStyle='#b28d52';c.lineWidth=3;c.strokeRect(23,23,w-46,h-46);
  c.fillStyle='#4f3b5b';c.textAlign='center';c.textBaseline='middle';c.font='bold 60px Georgia';c.fillText('LE CARROUSEL DE LANCELOT',512,113,910);
  star(c,50,112,18,'#b58c47');star(c,974,112,18,'#b58c47');
  c.font='18px Georgia';c.fillStyle='#92734b';c.fillText('✦   CHEVAUX DE CHEVALERIE   ✦',512,180);
 });
 const d=createCarouselMeshKit(B,scene,materials,compact,compact),{box,cyl,orb,rod,sweep,surface,mesh,ring}=d;
 const N=compact?36:88;
 // Fixed raised circular stone podium, broad turned wood deck and discreet
 // flower edging. Max outer stone radius 4.65m, with all poles well inside.
 cyl('stone',0,.125,0,4.64,.25,1,N);cyl('stoneLight',0,.274,0,4.65,.07,1,N);cyl('stone',0,.325,0,4.56,.05,1,N);
 cyl('wood',0,.36,0,4.04,.12,1,N,true);cyl('deck',0,.43,0,4.00,.035,1,N,true);
 ring('goldDeep',4.02,.42,.027,true,N);
 for(let i=0;i<18;i++){const a=i*TAU/18;rod('wood',[.78*Math.cos(a),.45,.78*Math.sin(a)],[3.96*Math.cos(a),.45,3.96*Math.sin(a)],.014,true,5);}
 const flowerCount=compact?24:64;
 for(let i=0;i<flowerCount;i++){
  const a=i*TAU/flowerCount,x=4.33*Math.cos(a),z=4.33*Math.sin(a);
  orb(i%2?'leaf':'leafLight',x,.39,z,.135,.075,.116,false,0,true);
  orb(['flower','flowerBlue','flowerWhite'][i%3],x,.47,z,.070,.038,.069,false,0,true);
 }
 // Elegant fixed ivory columns and real gathered royal-blue curtains.
 const columns=8;
 for(let i=0;i<columns;i++){
  const a=(i+.5)*TAU/columns,x=4.27*Math.cos(a),z=4.27*Math.sin(a);
  cyl('stoneLight',x,.43,z,.20,.15,.87,12);cyl('tealDark',x,.59,z,.15,.23,.65,12);cyl('ivory',x,2.49,z,.092,3.56,.95,12);
  cyl('cream',x,4.22,z,.16,.19,1.30,12); // slim silver/ivory profile
  const radial=[Math.cos(a),Math.sin(a)],tangent=[-Math.sin(a),Math.cos(a)];
  // Drapery hangs inward and is tied at about a third of its length; the
  // ruffled hem and vertical folds remain real curved geometry.
  surface('blueCurtain',compact?12:18,compact?12:16,(u,v)=>{
   const y=.65+3.46*u,w=.10+.29*Math.pow(Math.abs(u-.27)/.73,.77),g=v*2-1;
   const fold=(.017+.035*Math.abs(u-.27))*Math.cos(2*PI*v*5);
   const inward=.12+.07*Math.sin(PI*u)+fold,side=g*w;
   return [x-radial[0]*inward+tangent[0]*side,y+.035*g*g*(1-u),z-radial[1]*inward+tangent[1]*side];
  });
  // A real gold rope tieback and dangling tassel across the gathered folds.
  const X=x-radial[0]*.14,Z=z-radial[1]*.14,y=1.58;
  rod('gold',[X-tangent[0]*.142,y,Z-tangent[1]*.142],[X+tangent[0]*.142,y-.024,Z+tangent[1]*.142],.022);
  rod('gold',[X+tangent[0]*.12,y,Z+tangent[1]*.12],[X+tangent[0]*.16,y-.18,Z+tangent[1]*.16],.015);orb('goldDeep',X+tangent[0]*.16,y-.205,Z+tangent[1]*.16,.038,.067,.038,false,0,true);
 }
 // Fixed roof: deep blue radial underside, layered teal/red/gold mouldings,
 // exactly like the broad ornamental Paris pavilion frame.
 cyl('deepRoof',0,4.33,0,4.64,.12,1,N);
 cyl('tealDark',0,4.43,0,4.65,.14,1,N);
 cyl('teal',0,4.55,0,4.64,.10,1,N);ring('gold',4.655,4.49,.025,false,N);ring('goldDeep',4.64,4.60,.023,false,N);
 ring('redDark',4.62,4.36,.040,false,N);ring('ivory',4.57,4.28,.023,false,N);
 for(let i=0;i<(compact?36:112);i++){const a=i*TAU/(compact?36:112);orb('lamp',4.652*Math.cos(a),4.36,4.652*Math.sin(a),.026,.026,.026,false,0,true);}
 // Gold crenellated fleur-de-lis finials on the outer roof edge.
 const fleurN=compact?22:64;
 for(let i=0;i<fleurN;i++){
  const a=TAU*i/fleurN,c=Math.cos(a),s=Math.sin(a),P=(u,y,v=0)=>[(4.58+v)*c-u*s,y,(4.58+v)*s+u*c];
  rod('goldDeep',P(0,4.59),P(0,4.75),.024);
  const pts=[P(-.076,4.68),P(-.067,4.78),P(-.022,4.765),P(0,4.916),P(.022,4.765),P(.067,4.78),P(.076,4.68),P(0,4.715)];
  mesh('gold',pts.flat(),[0,1,2,0,2,7,2,3,4,2,4,7,4,5,6,4,6,7],[],false);
 }
 // Curved cream scroll title mounted at the castle-facing edge, with
 // a bronze shield crest and ribbon tails.
 surface('banner-sign',8,30,(u,v)=>{
  const X=(.5-v)*3.48,Y=4.86+(u-.5)*.58+.115*Math.cos((v-.5)*PI),Z=Math.sqrt(4.635**2-X*X)+.03;
  return [X,Y,Z];
 },false,null,true);
 for(const u of [0,1])for(let i=0;i<24;i++){const point=v=>{const X=(.5-v)*3.48;return [X,4.86+(u-.5)*.58+.115*Math.cos((v-.5)*PI),Math.sqrt(4.635**2-X*X)+.057];};rod('goldDeep',point(i/24),point((i+1)/24),.024);}
 const crest=[[0,5.39,4.25],[-.30,5.68,4.19],[.30,5.68,4.19],[.25,5.34,4.25],[0,5.23,4.28],[-.25,5.34,4.25]];
 mesh('gold',crest.flat(),[1,2,3,1,3,5,3,4,5],[]);mesh('roofBlue',[[-.24,5.63,4.22],[.24,5.63,4.22],[.18,5.36,4.29],[0,5.295,4.31],[-.18,5.36,4.29]].flat(),[0,1,2,0,2,4,2,3,4],[]);
 rod('ivory',[-.17,5.37,4.31],[.14,5.61,4.25],.038);rod('gold',[.035,5.33,4.32],[.255,5.52,4.26],.024);
 // The actual Paris jousting-tent roof rises in one graceful billowing
 // cone rather than a flat circular slab and narrow hat. Full-width blue
 // and ivory panels, fine gilt seams and golden lozenges catch blue hour.
 const roof=[[4.67,4.60],[4.18,4.68],[3.64,4.84],[3.04,5.13],[2.43,5.53],[1.82,6.00],[1.25,6.51],[.76,7.05],[.39,7.46],[.12,7.72]];
 const gores=16;
 function roofY(r){for(let i=0;i<roof.length-1;i++){const [a,y]=roof[i],[b,Y]=roof[i+1];if(r<=a&&r>=b)return y+(Y-y)*(a-r)/(a-b);}return r>roof[0][0]?roof[0][1]:roof[roof.length-1][1];}
 for(let i=0;i<gores;i++){
  for(let j=0;j<roof.length-1;j++){
   const A=roof[j],C=roof[j+1];surface(i%2?'roofCream':'roofBlue',compact?2:3,5,(u,v)=>{const a=(i+v)*TAU/gores,r=A[0]+(C[0]-A[0])*u,y=A[1]+(C[1]-A[1])*u-.027*Math.sin(PI*v)*Math.sin(u*PI);return [r*Math.cos(a),y,r*Math.sin(a)];},false,null,false);
  }
  const a=i*TAU/gores;for(let j=0;j<roof.length-1;j++){const [r,y]=roof[j],[R,Y]=roof[j+1];rod('goldDeep',[r*Math.cos(a),y+.024,r*Math.sin(a)],[R*Math.cos(a),Y+.024,R*Math.sin(a)],.018);}
  if(i%2===1){const center=(i+.5)*TAU/gores;for(const [rr,dr,da] of [[3.54,.22,.052],[2.60,.24,.077],[1.72,.18,.087]]){const P=[[rr-dr,center],[rr,center-da],[rr+dr,center],[rr,center+da]].map(([r,a])=>[r*Math.cos(a),roofY(r)+.039,r*Math.sin(a)]);mesh('gold',P.flat(),[0,1,2,0,2,3],[]);}}
 }
 ring('goldDeep',4.67,4.61,.046,false,compact?64:112);
 const outerBulbs=compact?112:140;
 for(let j=0;j<outerBulbs;j++){const a=j*TAU/outerBulbs;orb('lamp',4.663*Math.cos(a),4.592,4.663*Math.sin(a),.037,.037,.037,false,0,true);}
 ring('gold',.855,roofY(.855),.066,false,40);ring('redDark',.76,roofY(.76)+.08,.045,false,32);cyl('goldDeep',0,7.76,0,.105,.17,.55,12);orb('gold',0,7.91,0,.12,.15,.12,false,0,true);
 // Four heraldic standards atop the fixed roof, actual swept textile shapes.
 for(let i=0;i<4;i++){
  const a=(i+.3)*PI/2,x=3.52*Math.cos(a),z=3.52*Math.sin(a),tx=-Math.sin(a),tz=Math.cos(a);rod('bronze',[x,4.64,z],[x,6.39,z],.038);orb('gold',x,6.48,z,.078,.145,.078,false,0,true);rod('gold',[x-tx*.32,6.20,z-tz*.32],[x+tx*.32,6.20,z+tz*.32],.021);
  const flag=['capRed','capBlue','capTeal','capPurple'][i];
  surface(flag,9,10,(u,v)=>{const edge=.095*Math.cos(2*PI*v),y=6.17-1.04*u+edge*u,w=.58*(v-.5),flap=.10*Math.sin(PI*u)*Math.sin(2.6*PI*v+u);return [x+tx*w+Math.cos(a)*flap,y,z+tz*w+Math.sin(a)*flap];});
  const p=(u,v)=>[x+tx*.58*(v-.5)+Math.cos(a)*.112,6.17-1.04*u,z+tz*.58*(v-.5)+Math.sin(a)*.112];
  for(let t=.2;t<.85;t+=.23){rod('gold',p(t,.24),p(t+.13,.5),.015);rod('gold',p(t+.13,.5),p(t,.76),.015);}
 }
 // Separate rotating scalloped inner canopy, gilt painted panels and
 // glowing bulbs along curves. Dark star-painted ceiling and radial ribs.
 const R=3.82,lobes=12,scallop=t=>Math.cos(TAU*lobes*t);
 const low=t=>3.22+.15*scallop(t),high=t=>3.87+.20*scallop(t);
 surface('fascia-art',12,compact?96:144,(u,v)=>{const a=TAU*v,y=low(v)+(high(v)-low(v))*u;return [R*Math.cos(a),y,R*Math.sin(a)];},true,null,true);
 ring('goldDeep',R+.012,3.22,.052,true,compact?72:216,t=>.15*scallop(t));
 ring('red',R+.016,3.30,.045,true,compact?72:216,t=>.15*scallop(t));
 ring('teal',R+.015,3.42,.036,true,compact?72:216,t=>.15*scallop(t));
 ring('gold',R+.005,3.87,.064,true,compact?72:216,t=>.20*scallop(t));
 ring('redDark',R+.010,3.81,.039,true,compact?72:216,t=>.19*scallop(t));
 const bulbN=compact?144:204;
 for(let i=0;i<bulbN;i++){
  const t=i/bulbN,a=TAU*t;for(const y of [low(t)+.025,high(t)-.045])orb('lamp',(R+.052)*Math.cos(a),y,(R+.052)*Math.sin(a),.035,.035,.035,true,0,true);
 }
 for(let i=0;i<lobes;i++){
  const a=(i+.5)*TAU/lobes,x=(R+.060)*Math.cos(a),z=(R+.060)*Math.sin(a),t=(i+.5)/lobes,y=(high(t)+low(t))/2;
  orb('goldDeep',x,y,z,.115,.19,.12,true,0,false);orb('gold',x+.031*Math.cos(a),y+.025,z+.031*Math.sin(a),.072,.114,.075,true,0,false);
  const P=(u,Y,r=R+.071)=>[r*Math.cos(a)-Math.sin(a)*u,Y,r*Math.sin(a)+Math.cos(a)*u];
  for(const s of [-1,1])sweep('gold',[ [...P(s*.06,y+.08),.021,.021],[...P(s*.13,y+.15),.024,.024],[...P(s*.19,y+.09),.017,.017],[...P(s*.14,y+.035),.007,.007]],{moving:true,sides:6,steps:2,ref:[0,1,0]});
 }
 cyl('deepRoof',0,3.78,0,R-.04,.07,1,N,true);
 for(let i=0;i<12;i++){
  const a=i*TAU/12;
  rod('roofBlue',[.67*Math.cos(a),3.735,.67*Math.sin(a)],[3.80*Math.cos(a),3.735,3.80*Math.sin(a)],.035,true,6);
  const ribBulbs=compact?12:10;for(let j=0;j<ribBulbs;j++){const r=.80+j*(2.88/ribBulbs);orb('lamp',r*Math.cos(a),3.702,r*Math.sin(a),.029,.029,.029,true,0,true);}
 }
 for(let i=0;i<(compact?24:40);i++){const a=i*2.39996,r=.8+((i*11)%17)/17*2.70,x=r*Math.cos(a),z=r*Math.sin(a),verts=[];for(let j=0;j<10;j++){const t=j*PI/5,k=j%2?.033:.077;verts.push([x+k*Math.cos(t),3.718,z+k*Math.sin(t)]);}const indices=[];for(let j=1;j<9;j++)indices.push(0,j,j+1);mesh('goldDeep',verts.flat(),indices,[],true);}
 // Decorated central carousel drum: deep violet, gilt columns, blue-green
 // mirror panels and scalloped medieval ornamental crowns.
 cyl('redDark',0,1.97,0,.69,3.08,1,32,true);cyl('goldDeep',0,.57,0,.84,.19,1,32,true);cyl('gold',0,.69,0,.79,.075,1,32,true);
 cyl('tealDark',0,3.42,0,.89,.20,1,36,true);ring('gold',.89,3.51,.052,true,48);ring('goldDeep',.88,3.31,.033,true,48);
 for(let i=0;i<10;i++){
  const a=i*TAU/10,c=Math.cos(a),s=Math.sin(a),u=[.66*c,0,.66*s],X=.704*c,Z=.704*s;
  box('goldDeep',X,1.91,Z,.36,1.94,.085,true,PI/2-a);
  box('mirror',.755*c,1.94,.755*s,.284,1.75,.035,true,PI/2-a);
  for(const k of [-1,1])rod('gold',[(.73*c)-k*.18*s,.72,(.73*s)+k*.18*c],[(.73*c)-k*.18*s,3.14,(.73*s)+k*.18*c],.028,true,8);
  orb('gold',.77*c,3.12,.77*s,.11,.12,.11,true,0,true);orb('capRed',.806*c,3.12,.806*s,.048,.047,.048,true,0,true);
 }
 // Two circles of lavish individually coloured jousting horses; the
 // mobile version reduces only repeats and curve tessellation.
 const outer=compact?6:10,inner=compact?2:6;
 for(let row=0;row<2;row++){
  const count=row===0?outer:inner,r=row===0?3.0:1.78,scale=row===0?.93:.74;
  for(let i=0;i<count;i++){const a=(i+(row?.36:0))*TAU/count;addLancelotHorse(d,{x:r*Math.cos(a),z:r*Math.sin(a),yaw:-a,index:i+row*4,scale,offset:i%3===0?.065:0});}
 }
 const meshes=d.finish(root,rotor);
 root.position.set(fantasylandCarousel.x,0,fantasylandCarousel.z);root.parent=parent;
 // Parent collision radius is authoritative; radius-aware for old cached
 // layouts during rollout, avoids overhanging an older physical boundary.
 const scale=fantasylandCarousel.r/4.65;root.scaling.setAll(scale);
 const obs=scene.onBeforeRenderObservable.add(()=>{const c=scene.activeCamera?.position;if(c&&Math.abs(c.x)<40&&c.z<-88&&c.z>-130&&root.isEnabled()&&!reduced())rotor.rotation.y=(rotor.rotation.y-Math.min(scene.getEngine().getDeltaTime(),70)*.00023)%(TAU);});
 root.onDisposeObservable.add(()=>{scene.onBeforeRenderObservable.remove(obs);for(const m of Object.values(materials))m.dispose(false,false);for(const t of textures)t.dispose();});
 root.metadata={scenic:true,horses:outer+inner,animated:true,authored:true,parisReference:true,compact,solidRadius:fantasylandCarousel.r,brimRadius:4.72*scale,meshes:meshes.length,triangles:meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0)};return root;
}
