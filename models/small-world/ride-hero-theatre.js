// Purpose-built theatre surround for the nine Paris-inspired show rooms.
// A compact continuous shell, deep matte sky, raised moulded stage edges,
// country-specific trim and real recessed waterway portals. All geometry is
// batched with the existing root; no lighting targets or additional scenes.
const PI=Math.PI,TAU=PI*2,GOLD='#c5a66c',CREAM='#f3dfb8',DARK='#151c34';
const palettes={
 boarding:{base:'#4d8e99',edge:'#b1d9d2',accent:'#c58fae',sky:'#203c58',bounce:'#537680',motif:'star'},
 europe:{base:'#8c7cae',edge:'#d8c7dd',accent:'#be8fa4',sky:'#253251',bounce:'#657888',motif:'rosette'},
 asia:{base:'#8d536d',edge:'#dba88b',accent:'#739fa3',sky:'#352641',bounce:'#5c587e',motif:'fan'},
 africa:{base:'#a87b54',edge:'#e6c18a',accent:'#669b86',sky:'#35453e',bounce:'#7a835d',motif:'diamond'},
 'latin-america':{base:'#b1718d',edge:'#e1b4b3',accent:'#82b9af',sky:'#392e50',bounce:'#6d668a',motif:'flower'},
 'north-america':{base:'#538498',edge:'#b7ccd3',accent:'#bf8e98',sky:'#253952',bounce:'#5b8290',motif:'star'},
 oceania:{base:'#428b93',edge:'#b5d9d2',accent:'#c89c9e',sky:'#224353',bounce:'#548894',motif:'wave'},
 finale:{base:'#c9b2cd',edge:'#fff1d8',accent:'#dbb774',sky:'#372e53',bounce:'#a095c3',motif:'sun'},
 unloading:{base:'#4d8e99',edge:'#b1d9d2',accent:'#c58fae',sky:'#203c58',bounce:'#537680',motif:'star'}
};
const pick=(a,i)=>a[((i%a.length)+a.length)%a.length];
function seeded(seed){return()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}
function darken(h,n){const v=parseInt(h.slice(1),16);return '#'+[v>>16&255,v>>8&255,v&255].map(c=>Math.min(255,Math.round(c*n)).toString(16).padStart(2,'0')).join('');}
function archShape(w,h){const r=w*.5,s=h*.5-r,b=-h*.5;return [[-r,b],[r,b],[r,s],...Array.from({length:14},(_,i)=>[r*Math.cos((i+1)*PI/14),s+r*Math.sin((i+1)*PI/14)])];}
function archBand(g,z,rx,ry,y,width,colour,compact,mode='solid'){
 const N=compact?16:24;
 // True continuous bevel strip with front and underside faces. No rod gaps.
 for(let i=0;i<N;i++){const a=i*PI/N,b=(i+1)*PI/N;
  const A=[rx*Math.cos(a),y+ry*Math.sin(a),z],B=[rx*Math.cos(b),y+ry*Math.sin(b),z],C=[(rx-width)*Math.cos(b),y+(ry-width)*Math.sin(b),z-.045],D=[(rx-width)*Math.cos(a),y+(ry-width)*Math.sin(a),z-.045];
  g.panel(colour,[A,B,C,D],mode);g.panel(darken(colour,.71),[D,C,[C[0],C[1],z+.18],[D[0],D[1],z+.18]],mode);
 }
}
function motif(g,p,x,y,z,side,r,compact){
 const yaw=-side*PI/2;
 if(p.motif==='wave'){
  g.relief(p.edge,x,y,z,[[-r,-r*.20],[-r*.45,r*.40],[0,r*.58],[r*.48,r*.32],[r,-r*.20],[r*.52,-r*.28],[0,r*.13],[-r*.52,-r*.28]],.055,yaw);
 }else if(p.motif==='fan'){
  g.relief(p.edge,x,y,z,[[-r,-r*.13],[-r*.78,r*.40],[-r*.42,r*.74],[0,r*.88],[r*.42,r*.74],[r*.78,r*.40],[r,-r*.13],[0,-r*.62]],.055,yaw);
  g.diamond(GOLD,x-side*.035,y,z,r*.45,r*.43,yaw);
 }else if(p.motif==='diamond'){
  g.diamond(p.edge,x,y,z,r*1.80,r*1.22,yaw);g.diamond(p.accent,x-side*.053,y,z,r*.82,r*.58,yaw);
 }else if(p.motif==='flower'||p.motif==='rosette'||p.motif==='sun'){
  const n=p.motif==='sun'?8:6,outline=Array.from({length:n*2},(_,i)=>{const a=i*PI/n,d=i%2?r*.60:r;return [Math.cos(a)*d,Math.sin(a)*d];});
  g.relief(p.edge,x,y,z,outline,.065,yaw);g.ell(GOLD,x-side*.055,y,z,r*.23,r*.23,.035,yaw);
 }else g.star(p.edge,x,y,z,r*.76,5,.52,yaw);
}
export function buildHeroTheatre({g,theme,compact}){
 const p=palettes[theme],rand=seeded(790+theme.length*13);
 // Continuous dark enclosure. A broad gently arched ceiling hides
 // distracting industrial rail grids, with muted side cornices and sparse
 // inset warm theatre lights. The painted wall is separate and behind sets.
 g.box(DARK,0,-.39,0,29,.30,44,0,'shell');
 for(const side of [-1,1])g.box(DARK,side*14.2,4.15,0,.30,8.6,44,0,'shell');
 for(const z of [-21,21])g.box(DARK,0,4.1,z,29,8.8,.30,0,'shell');
 const ceil=[[-14.1,7.0],[-9.4,7.76],[-5.45,8.18],[0,8.45],[5.45,8.18],[9.4,7.76],[14.1,7.0]];
 for(let i=0;i<ceil.length-1;i++){const [a,y]=ceil[i],[b,Y]=ceil[i+1];g.panel(i%2===0?p.sky:darken(p.sky,.91),[[a,y,-21.5],[b,Y,-21.5],[b,Y,21.5],[a,y,21.5]],'shell');}
 for(const side of [-1,1]){
  g.box(darken(p.sky,.71),side*8.82,7.75,0,.13,.14,42,0,'shell');g.box(darken(p.bounce,.72),side*8.69,7.67,0,.043,.07,42,0,'shell');
  for(let j=0;j<7;j++){const Z=-17.25+j*5.75,X=side*(7.00+(j%2)*.22);g.box(darken(p.sky,.70),X,7.87,Z,.65,.12,.50,0,'shell');g.box(darken(p.edge,.61),X,7.79,Z,.37,.041,.27,0,'shell');g.ell(p.edge,X,7.72,Z,.080,.048,.093,0,'glow');}
  // A fine flush painted celestial trail along the upper showline.
  for(let j=0;j<(compact?8:14);j++){const Z=-18+j*(36/(compact?7:13)),X=side*(4.9+rand()*2.0),Y=7.75;g.star(darken(p.edge,.85),X,Y,Z,.12+(j%3)*.05,5,.52,side*PI/2,'glow');}
 }
 // Complete fallback wall even if the local single mural fails to load.
 // Sparse dimensional scalloped landscape layers sit behind the show
 // architecture, not a second expensive wall of hidden columns.
 for(const side of [-1,1]){
  g.box(darken(p.base,.58),side*12.92,3.90,0,.26,7.80,42.0,0,'shell');
  g.box(darken(p.edge,.65),side*11.04,7.90,0,.105,.16,42.0);
  for(let j=0;j<3;j++){const Z=-12.0+j*12.0;
   const pts=[[-6.0,-2.0],[-6.0,.33],[-4.4,.78],[-2.9,1.24],[-1.3,.58],[.4,1.30],[2.2,1.73],[4.05,.83],[6.0,1.22],[6.0,-2.0]];
   g.relief(darken(p.bounce,.85),side*11.45,2.35,Z,pts,.15,-side*PI/2);
   // Thin scenic frame pilasters anchor the artwork like actual theatre
   // scenic flats. No frame is in front of a performer or camera.
   for(const z of [Z-5.63,Z+5.63]){g.box(darken(p.edge,.80),side*10.98,5.95,z,.10,3.65,.12);g.ell(GOLD,side*10.89,7.64,z,.10,.13,.11,0,'glow');}
  }
 }
 // Real water channel keeps exactly the existing 6.2m clear width.
 g.box('#337d91',0,-.10,0,6.2,.17,42,0,'water');
 for(let j=0;j<(compact?30:70);j++){const X=(rand()-.5)*5.75,Z=(rand()-.5)*41;g.box(j%3?'#6baeb7':'#4b98ac',X,-.003,Z,.10+rand()*.44,.008,.023,rand()*.12-.06,'water');}
 for(const side of [-1,1]){
  g.box(darken(p.base,.77),side*8.63,.16,0,10.4,.42,42);
  // Continuous painted retaining wall with rounded elevated gold coping.
  // A regional hand-cut inset replaces the old single repeating diamond.
  g.box(darken(p.base,.64),side*3.20,.30,0,.28,.60,42,0,'timber');
  g.box(p.base,side*3.060,.31,0,.036,.39,42,0,'plaster');
  g.box(GOLD,side*3.04,.574,0,.12,.08,42);g.box(p.edge,side*3.045,.455,0,.063,.060,42);g.box(darken(p.accent,.60),side*3.045,.125,0,.06,.07,42);
  const count=compact?21:26;
  for(let j=0;j<count;j++){const Z=-19.85+j*39.7/(count-1);
   motif(g,p,side*3.033,.305,Z,side,.20,compact);
   if(j%2===0)g.ell(p.edge,side*3.10,.548,Z,.046,.052,.05,0,'glow');
  }
  // The original articulated foreground performers stand on these podiums.
  // Their top height and center position have not changed.
  for(let j=0;j<3;j++){const Z=-10.3+j*10.3,X=side*4.20,n=compact?14:22;
   g.cyl(darken(p.base,.80),X,.43,Z,1,.17,1,n,0,.93,2.97,'plaster');g.cyl(p.accent,X,.53,Z,1,.16,1,n,0,.89,2.92,'pattern');
   g.cyl(p.edge,X,.625,Z,1,.035,1,n,0,.86,2.87,'plaster');g.box(darken(p.base,.84),side*5.47,.59,Z,1.05,.33,5.50,0,'plaster');
  }
 }
 // Genuine deep theatrical gateways. There is a clear 6.2m centre,
 // a continuous warm inner arch, a shaped stepped reveal and the original
 // soft curtain fade covers scene replacement at the same elapsed times.
 for(const z of [-18.5,18.5]){
  for(const s of [-1,1]){
   g.box(darken(p.base,.63),s*8.83,3.64,z,9.85,7.4,.44,0,'shell');
   g.relief(p.base,s*7.9,3.66,z-.25,[[-3.7,-3.33],[-3.7,-.6],[-2.8,1.2],[-1.67,2.0],[-.55,2.42],[.91,1.73],[2.32,2.07],[3.68,1.0],[3.68,-3.33]],.12,PI,'plaster');
   g.relief(p.edge,s*7.86,3.67,z-.34,archShape(3.14,5.30),.11,PI,'pattern');g.relief(darken(p.base,.78),s*7.86,3.67,z-.42,archShape(2.70,4.82),.075,PI,'plaster');
   g.star(p.accent,s*7.86,4.20,z-.48,.57,8,.52,PI);g.star(GOLD,s*7.86,4.20,z-.53,.31,8,.59,PI,'glow');
   g.box(p.base,s*3.53,2.10,z,.66,4.2,.56,0,'plaster');g.box(GOLD,s*3.22,2.10,z-.28,.095,4.12,.12);g.box(CREAM,s*3.55,.21,z,.84,.32,.77);g.box(CREAM,s*3.55,4.13,z,.86,.24,.76);
   g.box(p.accent,s*4.17,2.89,z-.29,.19,5.75,.14,0,'plaster');g.box(GOLD,s*4.07,2.89,z-.37,.046,5.55,.06);
  }
  archBand(g,z-.25,3.72,2.44,4.08,.21,p.base,compact);
  archBand(g,z-.28,3.50,2.23,4.08,.13,p.edge,compact);
  archBand(g,z-.32,3.37,2.10,4.08,.075,GOLD,compact);
  const N=compact?9:14;for(let i=0;i<=N;i++){const a=i*PI/N;g.ell(p.edge,3.57*Math.cos(a),4.08+2.30*Math.sin(a),z-.34,.054,.054,.043,0,'glow');}
  g.box(darken(p.base,.73),0,7.54,z,7.40,1.0,.55,0,'plaster');g.box(GOLD,0,7.16,z-.30,7.25,.06,.09);
  g.relief(p.edge,0,6.84,z-.36,[[-1.30,0],[0,.41],[1.30,0],[0,-.37]],.13);g.star(GOLD,0,6.84,z-.46,.22,8,.49,0,'glow');
 }
 // Illuminated frame deeper in the exit tunnel and a curved dark return
 // wall. The visitor still never sees the chapter switch itself.
 for(const z of [19.60,20.16]){archBand(g,z,3.17,1.72,3.78,.13,darken(p.edge,z<20?.70:.48),compact);for(const s of [-1,1])g.box(darken(p.base,.57),s*3.31,1.92,z,.31,3.84,.17);}
 g.relief(darken(p.sky,.53),0,3.0,20.73,archShape(6.42,5.78),.15);
 for(let j=0;j<5;j++){const X=-1.70+j*.85,Y=4.75+.22*Math.cos(j);g.star(darken(p.edge,.72),X,Y,20.50,.11,5,.55,0,'glow');}
}
