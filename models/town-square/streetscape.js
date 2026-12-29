// Reference-led Victorian Town Square streetscape. Original meshes and canvas
// art; no photograph, copied logo artwork or downloadable texture required.
// These two footprints are deliberately solid (entrance teleports via game).
import {boxBlocks} from '../../park-collision.js?v=2';
export const storybookStore=Object.freeze({id:'storybook-store',name:'The Storybook Store',x:29.425,z:20.15,halfW:4.075,halfD:4.05,entry:Object.freeze({x:23.8,z:20.2}),frontX:25.35,doorZ:20.2,openInterior:true});
export const transportationCompany=Object.freeze({id:'main-street-transportation',name:'Main Street Transportation Co.',x:-29.425,z:29.65,halfW:4.075,halfD:5.25,frontX:-25.35,openInterior:false});
export const townSquareStreetscapeBuildings=[storybookStore,transportationCompany];
export const townSquareStreetscapeBlocks=(x,z,pad=.34)=>townSquareStreetscapeBuildings.some(b=>boxBlocks(b,x,z,pad));
export function buildTownSquareStreetscape(scene,shadows){
 const B=BABYLON,M=B.MeshBuilder,V=B.Vector3,Q=B.Quaternion,root=new B.TransformNode('town-square-streetscape',scene),compact=!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches;
 const groups=new Map(),mats={},hex={brick:'#b9634d',redBrick:'#a65449',blue:'#82adbd',bluePale:'#b9d3d7',blueDark:'#36616e',iron:'#25515c',slate:'#476d70',tile:'#a85445',cream:'#e9d9ba',ivory:'#f4e6d0',stone:'#c1b19b',gold:'#bda16d',wood:'#6c493e',darkWood:'#473c36',glass:'#7a9ca4',black:'#2d3a3b',green:'#3c5d57',lamp:'#f4d9a2',red:'#994c45',paving:'#bca58d',rail:'#6e665d',brickPaving:'#c0a087'};
 for(const [key,col] of Object.entries(hex)){const m=new B.StandardMaterial('town-street-'+key,scene);m.diffuseColor=B.Color3.FromHexString(col);m.specularColor.set(.065,.065,.065);if(['glass','gold','iron'].includes(key)){m.specularColor.set(.24,.25,.24);m.specularPower=38;}if(key==='lamp')m.emissiveColor.set(.36,.24,.12);mats[key]=m;}
 function pattern(name,kind){const t=new B.DynamicTexture(name,256,scene,true),c=t.getContext();c.fillStyle=kind==='paving'?'#bbb4a7':'#cec4b8';c.fillRect(0,0,256,256);
  if(kind==='brick'){for(let j=0;j<16;j++)for(let i=-1;i<8;i++){const x=i*32+(j%2)*16,y=j*16,k=Math.round(205+28*Math.abs(Math.sin(j*27.17+i*8.37)));c.fillStyle='rgb('+k+','+(k-3)+','+(k-5)+')';c.fillRect(x+1,y+1,30,14);c.fillStyle='rgba(255,245,226,.17)';c.fillRect(x+2,y+2,28,1);c.fillStyle='rgba(95,65,49,.13)';c.fillRect(x+2,y+13,28,1);}}
  if(kind==='roof'){for(let j=0;j<13;j++)for(let i=-1;i<8;i++){const x=i*32+(j%2)*16,y=j*20,k=Math.round(182+51*Math.abs(Math.sin(j*5.31+i*6.7)));c.fillStyle='rgb('+k+','+k+','+(k-4)+')';c.fillRect(x+1,y+1,31,18);c.fillStyle='rgba(60,52,47,.27)';c.fillRect(x+2,y+17,30,2);}}
  if(kind==='paving'){for(let j=0;j<8;j++)for(let i=-1;i<8;i++){const x=i*32+(j%2)*16,y=j*32,k=Math.round(196+28*Math.abs(Math.sin(j*2.12+i*6.17)));c.fillStyle='rgb('+k+','+(k-3)+','+(k-9)+')';c.fillRect(x+1,y+1,30,30);}}
  t.update();t.anisotropicFilteringLevel=compact?2:4;return t;}
 const bricks=pattern('storybook-original-brick-pattern','brick');bricks.uScale=2;bricks.vScale=2;mats.brick.diffuseTexture=bricks;mats.redBrick.diffuseTexture=bricks;
 const roofTex=pattern('town-square-original-roof-pattern','roof');roofTex.uScale=2;roofTex.vScale=2;mats.tile.diffuseTexture=roofTex;mats.slate.diffuseTexture=roofTex;
 const pavement=pattern('town-square-sidewalk-pattern','paving');pavement.uScale=5;pavement.vScale=5;mats.paving.diffuseTexture=pavement;
 function f(x,z,yaw){const c=Math.cos(yaw),s=Math.sin(yaw);return {yaw,at:(u,y,d)=>new V(x+c*u+s*d,y,z-s*u+c*d)};}
 const S=f(26.35,20.15,-Math.PI/2),T=f(-26.35,29.65,Math.PI/2);
 function put(m,key,pos,rot){if(pos)m.position.copyFrom(pos);if(rot)m.rotationQuaternion=rot;m.parent=root;m.material=mats[key];m.isPickable=false;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(m);return m;}
 function box(f,key,u,y,d,w,h,dep){return put(M.CreateBox('town-detail-box',{width:w,height:h,depth:dep},scene),key,f.at(u,y,d),Q.RotationAxis(B.Axis.Y,f.yaw));}
 function cyl(f,key,u,y,d,r,h,n=10,top=1){return put(M.CreateCylinder('town-detail-cylinder',{diameterBottom:r*2,diameterTop:r*2*top,height:h,tessellation:n},scene),key,f.at(u,y,d),Q.RotationAxis(B.Axis.Y,f.yaw));}
 function sphere(f,key,u,y,d,rx,ry=rx,rz=rx,n=5){const m=M.CreateSphere('town-detail-orb',{diameter:1,segments:n},scene);m.scaling.set(rx*2,ry*2,rz*2);return put(m,key,f.at(u,y,d),Q.RotationAxis(B.Axis.Y,f.yaw));}
 function rod(f,key,a,b,r=.035,n=6){const A=f.at(...a),D=f.at(...b).subtract(A),p=A.add(D.scale(.5));return put(M.CreateCylinder('town-detail-rod',{diameter:r*2,height:D.length(),tessellation:n},scene),key,p,Q.FromUnitVectorsToRef(V.Up(),D.normalize(),new Q()));}
 function arc(f,key,u,y,d,rx,ry,a0,a1,r=.04,n=12){for(let j=0;j<n;j++){const a=a0+(a1-a0)*j/n,b=a0+(a1-a0)*(j+1)/n;rod(f,key,[u+rx*Math.cos(a),y+ry*Math.sin(a),d],[u+rx*Math.cos(b),y+ry*Math.sin(b),d],r,5);}}
 function poly(f,key,points,d){const p=[],ix=[],uv=[];let lo=Math.min(...points.map(j=>j[0])),hi=Math.max(...points.map(j=>j[0])),yl=Math.min(...points.map(j=>j[1])),yh=Math.max(...points.map(j=>j[1]));for(const [u,y] of points){p.push(...f.at(u,y,d).asArray());uv.push((u-lo)/(hi-lo||1),(y-yl)/(yh-yl||1));}for(let j=1;j<points.length-1;j++)ix.push(0,j+1,j);const vd=new B.VertexData();vd.positions=p;vd.indices=ix;vd.uvs=uv;vd.normals=[];B.VertexData.ComputeNormals(p,ix,vd.normals);const m=new B.Mesh('town-detail-panel',scene);vd.applyToMesh(m);return put(m,key,null);}
 function roof(f,key,u,d,levels){const p=[],indices=[],uv=[];for(let j=0;j<levels.length-1;j++){const [a,b,y]=levels[j],[c,e,h]=levels[j+1];const A=[[-a,-b],[a,-b],[a,b],[-a,b]],D=[[-c,-e],[c,-e],[c,e],[-c,e]];for(let k=0;k<4;k++){const n=(k+1)%4,off=p.length/3;for(const [x,Y,z] of [[A[k][0],y,A[k][1]],[A[n][0],y,A[n][1]],[D[n][0],h,D[n][1]],[D[k][0],h,D[k][1]]])p.push(...f.at(u+x,Y,d+z).asArray());indices.push(off,off+1,off+2,off,off+2,off+3);uv.push(0,0,1,0,1,1,0,1);}}
  const v=new B.VertexData();v.positions=p;v.indices=indices;v.uvs=uv;v.normals=[];B.VertexData.ComputeNormals(p,indices,v.normals);const m=new B.Mesh('town-detail-roof-volume',scene);v.applyToMesh(m);return put(m,key,null);}
 // Period type-only signage drawn from scratch. Text orientation correct on
 // each street-facing sign; no Disney artwork or book covers reproduced.
 function sign(f,key,u,y,d,w,h,lines,bg,fg,curve=false){
  const t=new B.DynamicTexture('town-square-sign-'+key,{width:1024,height:384},scene,true),c=t.getContext();c.clearRect(0,0,1024,384);c.fillStyle=bg;c.strokeStyle='#9c8060';c.lineWidth=8;
  if(curve){c.beginPath();c.moveTo(16,366);c.lineTo(16,137);c.lineTo(176,137);c.quadraticCurveTo(204,18,512,18);c.quadraticCurveTo(820,18,848,137);c.lineTo(1008,137);c.lineTo(1008,366);c.closePath();c.fill();c.stroke();}
  else{c.fillRect(0,0,1024,384);c.strokeRect(12,12,1000,360);}
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg;for(let i=0;i<lines.length;i++){const size=lines.length===1?122:(i===0?58:113);c.font=(i===0?'bold ':'')+size+'px Georgia';c.fillText(lines[i],512,lines.length===1?200:lines[0]==='THE'?110+i*128:105+i*118,955);}
  t.hasAlpha=curve;t.update();const m=new B.StandardMaterial('town-square-sign-material-'+key,scene);m.diffuseTexture=t;m.emissiveColor.set(.20,.16,.11);m.useAlphaFromDiffuseTexture=curve;m.backFaceCulling=false;m.specularColor.set(.04,.04,.04);
  const p=M.CreatePlane('town-square-sign-'+key,{width:w,height:h},scene);p.position.copyFrom(f.at(u,y,d));p.rotation.y=f.yaw+Math.PI;p.material=m;p.parent=root;p.isPickable=false;return p;
 }
 function window(f,u,y,d,w,h,trim='bluePale',arched=true){
  const bottom=y-h/2,top=y+h/2;
  box(f,trim,u,y,d,w+.18,h+.16,.13);box(f,'glass',u,y,d+.08,w-.08,h-.10,.055);box(f,trim,u,y,d+.114,.055,h-.06,.039);box(f,trim,u,y+.05,d+.114,w-.08,.055,.039);box(f,trim,u,bottom-.07,d+.13,w+.25,.14,.22);
  if(arched)arc(f,trim,u,top-.10,d+.15,w*.48,.33,0,Math.PI,.065,10);
 }
 function quoins(f,halfW,baseY,topY,d,material){for(const s of [-1,1])for(let y=baseY+.18,j=0;y<topY;y+=.38,j++)box(f,material,s*(halfW-.20),y,d,j%2?.28:.39,.32,.15);}
 function scrollwork(f,u,y,d,span,depth=.0){ // interconnected ornamental iron curls
  const n=compact?7:10,rr=span*.17;for(const s of [-1,1]){
   const center=u+s*span*.25;
   arc(f,'iron',center,y,d,rr,rr,0,Math.PI*1.75,.028,n);
   arc(f,'iron',center+s*rr*.45,y+.025,d,rr*.52,rr*.52,0,Math.PI*1.5,.022,n);
   rod(f,'iron',[center,y+rr,d],[center+s*rr,y+.24,d],.025,5);
  }
  rod(f,'iron',[u-span*.46,y-.18,d],[u+span*.46,y-.18,d],.031,5);
 }
 // Street forecourt: continuous flush path from Town Square brick plaza.
 // Keep a clear east-west route to arcade mouths at z=12 via z≈14.5.
 function ground(name,x,z,w,l,key,y=.097){const o=M.CreateGround(name,{width:w,height:l},scene);return put(o,key,new V(x,y,z));}
 ground('storybook-paved-approach',19.20,24.13,12.30,16.86,'paving');
 ground('transportation-paved-approach',-19.20,29.65,12.30,11.0,'paving');
 // STORYBOOK STORE: warm coral brick upper shell; pastel blue cast iron
 // arcade, projecting cream scrolled sign and curved red-tile cupola.
 const bodyD=-3.52;
 box(S,'stone',0,.15,bodyD,7.90,.26,6.90);
 box(S,'blueDark',0,1.75,bodyD,7.90,3.28,6.90);
 box(S,'brick',0,5.06,bodyD,7.90,3.22,6.90);
 box(S,'bluePale',0,3.48,.02,7.91,.22,.22);
 box(S,'bluePale',0,6.69,.02,7.91,.20,.25);
 box(S,'blue',0,6.85,.07,7.98,.16,.29);
 quoins(S,3.95,3.63,6.59,.08,'bluePale');
 // Tall arched upper windows; bay midline with date crest above portal.
 for(const u of [-2.47,0,2.47]){window(S,u,5.11,.08,u===0?1.28:1.12,1.65,'bluePale',true);box(S,'blueDark',u,4.13,.14,1.30,.12,.18);}
 // Main retail glass bays backed by miniature hand-drawn book shelves.
 const vt=new B.DynamicTexture('storybook-original-window-vignettes',{width:512,height:512},scene,true),vc=vt.getContext(),g=vc.createLinearGradient(0,0,0,512);g.addColorStop(0,'#e8c99a');g.addColorStop(.42,'#a37a54');g.addColorStop(1,'#553a2b');vc.fillStyle=g;vc.fillRect(0,0,512,512);
 vc.fillStyle='#412e25';vc.fillRect(0,0,30,512);vc.fillRect(482,0,30,512);const book=['#8d3b40','#849886','#d2ac69','#3f6272','#b9875a','#a5a0aa'];
 for(const y of [160,315,465]){for(let i=0;i<13;i++){const h=64+Math.abs(Math.sin(i*6.1+y))*57,x=48+i*32;vc.fillStyle=book[(i+y)%book.length];vc.fillRect(x,y-h,25,h);vc.fillStyle='#d7b975';vc.fillRect(x+2,y-h+10,21,5);vc.fillRect(x+3,y-14,18,4);}vc.fillStyle='#573c2e';vc.fillRect(31,y,450,14);}
 vc.fillStyle='rgba(255,247,215,.12)';vc.beginPath();vc.moveTo(160,0);vc.lineTo(220,0);vc.lineTo(62,512);vc.lineTo(0,512);vc.closePath();vc.fill();vc.fillStyle='rgba(255,245,218,.08)';vc.beginPath();vc.moveTo(386,0);vc.lineTo(414,0);vc.lineTo(260,512);vc.lineTo(232,512);vc.closePath();vc.fill();vt.update();
 const vitrine=new B.StandardMaterial('storybook-illuminated-original-books',scene);vitrine.diffuseTexture=vt;vitrine.emissiveColor.set(.26,.20,.10);vitrine.specularColor.set(.11,.10,.08);vitrine.backFaceCulling=false;
 function display(u){box(S,'bluePale',u,1.67,.06,2.20,2.74,.23);const p=M.CreatePlane('storybook-book-display',{width:1.98,height:2.18},scene);p.position.copyFrom(S.at(u,1.88,.195));p.rotation.y=S.yaw+Math.PI;p.parent=root;p.material=vitrine;p.isPickable=false;box(S,'blueDark',u,1.87,.223,.067,2.18,.04);box(S,'blueDark',u,2.42,.223,2.00,.062,.04);box(S,'bluePale',u,.62,.19,2.12,.16,.22);box(S,'blueDark',u,.34,.11,2.11,.39,.15);}
 display(-2.42);display(2.42);
 // Portal is visually recessed; physical shell intentionally solid; root
 // enters the separate interior through the existing game interaction.
 box(S,'bluePale',.05,1.51,.078,1.61,2.92,.21);box(S,'darkWood',.05,1.52,.205,1.39,2.62,.08);
 for(const s of [-1,1]){box(S,'glass',.05+s*.34,1.72,.252,.53,1.75,.03);box(S,'blue',.05+s*.34,.50,.265,.52,.49,.035);sphere(S,'gold',.05+s*.075,1.16,.28,.038,.045,.028,5);}
 box(S,'bluePale',.05,2.93,.25,1.63,.15,.21);
 // Ornate blue porch extends to within exact building footprint, with no
 // pillar directly in front of center door. Finely layered scroll frieze.
 box(S,'blue',0,3.36,.47,7.96,.22,.90);box(S,'bluePale',0,3.51,.46,7.98,.13,.95);box(S,'blueDark',0,3.13,.76,7.91,.13,.15);
 for(const u of [-3.71,-1.39,1.39,3.71]){
  box(S,'blueDark',u,.21,.78,.27,.32,.27);box(S,'bluePale',u,.42,.78,.28,.13,.28);
  cyl(S,'iron',u,1.64,.78,.083,2.30,10,.82);for(let a=0;a<6;a++){const t=a*Math.PI/3;rod(S,'blueDark',[u+.066*Math.cos(t),.53,.78+.066*Math.sin(t)],[u+.057*Math.cos(t),2.76,.78+.057*Math.sin(t)],.010,4);}
  cyl(S,'bluePale',u,2.88,.78,.15,.18,8);cyl(S,'iron',u,3.01,.78,.135,.12,8);
 }
 for(const [a,b] of [[-3.71,-1.39],[-1.39,1.39],[1.39,3.71]]){scrollwork(S,(a+b)/2,3.04,.82,b-a);rod(S,'iron',[a,2.64,.78],[a+.42,2.96,.78],.042);rod(S,'iron',[b,2.64,.78],[b-.42,2.96,.78],.042);}
 for(const u of [-2.41,0,2.41])sphere(S,'lamp',u,2.83,.52,.075,.13,.075,6);
 // Main stepped curved cream cartouche sited above porch, not obscuring
 // the doorway. Lettering original, distinct from real commercial artwork.
 const plaquePts=[[-2.01,3.63],[2.01,3.63],[2.01,4.44],[1.48,4.44],[1.26,4.73],[.72,4.90],[0,4.98],[-.72,4.90],[-1.26,4.73],[-1.48,4.44],[-2.01,4.44]];
 // Conservative plane behind the shaped sign ensures no edge holes.
 box(S,'blueDark',0,4.04,.25,4.20,.86,.18);poly(S,'blueDark',plaquePts,.36);
 sign(S,'storybook',0,4.29,.376,4.08,1.54,['THE','STORYBOOK STORE'],'#f0e0be','#943f3d',true);
 for(const s of [-1,1]){cyl(S,'bluePale',s*2.04,4.26,.30,.105,1.24,8);sphere(S,'blueDark',s*2.04,4.91,.28,.15,.085,.14,5);}
 // Roof behind central bell-like red mansard. Layered roof bands and finial.
 roof(S,'tile',0,bodyD,[[3.98,3.50,6.92],[3.35,2.82,7.64],[2.55,2.20,7.98]]);
 box(S,'tile',0,7.99,bodyD,5.10,.08,4.40);
 box(S,'blueDark',0,6.78,-.58,2.74,.38,1.54);box(S,'brick',0,7.40,-.60,2.50,1.02,1.48);
 box(S,'bluePale',0,7.94,-.59,2.71,.18,1.57);box(S,'blue',0,8.09,-.58,2.82,.12,1.65);
 const towerD=-.57;
 roof(S,'tile',0,towerD,[[1.48,.94,8.16],[1.35,.82,8.48],[1.13,.67,8.84],[.87,.54,9.17],[.53,.34,9.43]]);
 box(S,'blueDark',0,9.49,towerD,1.25,.17,.78);box(S,'bluePale',0,9.61,towerD,1.34,.09,.82);
 for(const x of [-.57,-.28,0,.28,.57]){rod(S,'iron',[x,9.63,towerD+.32],[x,9.88,towerD+.32],.022,4);sphere(S,'gold',x,9.89,towerD+.32,.027,.035,.027,4);}
 rod(S,'blueDark',[-1.37,7.91,.17],[0,8.27,.17],.083,8);rod(S,'blueDark',[0,8.27,.17],[1.37,7.91,.17],.083,8);
 sign(S,'storybook-date',0,7.63,.19,.92,.39,['1891'],'#bed7db','#406975');
 for(const u of [-3.55,-3.15,-2.75,-2.35,-1.95,-1.55,1.55,1.95,2.35,2.75,3.15,3.55])box(S,'bluePale',u,6.63,.22,.106,.23,.22);
 // Adjacent side elevations visible when approaching from either side.
 for(const u of [-3.85,3.85])for(const d of [-1.6,-3.75,-5.88]){box(S,'bluePale',u,5.15,d,.13,1.62,1.00);box(S,'glass',u+Math.sign(u)*.07,5.15,d,.035,1.39,.80);box(S,'blueDark',u+Math.sign(u)*.09,5.15,d,.045,1.39,.06);}
 // MAIN STREET TRANSPORTATION CO. Opposite Town Square: closed Edwardian
 // red brick stable with stepped gable, pale masonry and two shuttered arches.
 const TW=10.34,TD=-3.51;
 box(T,'stone',0,.15,TD,TW,.27,6.93);
 box(T,'redBrick',0,3.36,TD,TW,6.44,6.93);
 box(T,'cream',0,6.62,.03,TW,.22,.24);box(T,'ivory',0,6.79,.06,TW,.15,.28);
 quoins(T,TW/2,3.58,6.54,.075,'cream');
 for(const u of [-4.18,4.18]){window(T,u,4.62,.10,.91,1.92,'cream',true);box(T,'stone',u,.45,.10,.89,.61,.16);}
 // Real twin carriage apertures represented as closed recessed boarded doors.
 function closedArch(u){const w=2.66,h=3.23,b=.10,archBase=2.39,rr=w/2;
  const p=[[u-rr,b],[u+rr,b],[u+rr,archBase]];for(let j=1;j<=14;j++){const a=j*Math.PI/14;p.push([u+rr*Math.cos(a),archBase+.70*Math.sin(a)]);}
  poly(T,'black',p,.14);
  // Vertical slats and diagonal details remain behind thick arch surrounds.
  const doorW=w-.24;box(T,'green',u,1.22,.164,doorW,2.15,.07);for(let i=-5;i<=5;i++)box(T,'darkWood',u+i*.20,1.22,.207,.024,2.12,.025);
  box(T,'darkWood',u,1.15,.22,.055,2.23,.038);box(T,'green',u,.45,.237,doorW,.13,.05);box(T,'green',u,2.05,.237,doorW,.13,.05);
  for(const s of [-1,1]){rod(T,'green',[u+s*.09,.56,.24],[u+s*(doorW/2-.10),1.96,.24],.044,6);sphere(T,'gold',u+s*.12,1.20,.255,.045,.05,.03,5);}
  arc(T,'cream',u,archBase,.27,rr,.70,0,Math.PI,.15,14);
 }
 closedArch(-1.49);closedArch(1.49);
 for(const u of [-3.04,0,3.04]){box(T,'stone',u,.36,.25,.58,.56,.41);box(T,'ivory',u,1.58,.26,.36,1.96,.38);for(const x of [-.105,0,.105])box(T,'cream',u+x,1.60,.465,.035,1.67,.025);box(T,'cream',u,2.57,.25,.56,.22,.44);box(T,'ivory',u,2.72,.27,.66,.12,.47);}
 // Central brick stepped gable and cream cornice finials.
 // Continuous backing fills the sloped gable to the roof plane; stepped
 // brick corbels project as relief instead of leaving gaps behind diagonal trim.
 poly(T,'redBrick',[[-3.48,6.69],[3.48,6.69],[1.13,8.63],[-1.13,8.63]],.12);
 for(const side of [-1,1])for(let i=0;i<5;i++)box(T,'redBrick',side*(3.15-i*.52),6.87+i*.36,.15,.36,.32,.23);
 for(const s of [-1,1]){rod(T,'cream',[s*3.50,6.70,.20],[s*1.15,8.53,.20],.137,8);for(let i=0;i<4;i++)box(T,'cream',s*(3.20-i*.54),6.65+i*.39,.27,.25,.19,.23);}
 box(T,'redBrick',0,8.07,-1.25,2.45,1.75,2.52);box(T,'ivory',0,8.88,-1.22,2.79,.22,2.68);
 roof(T,'slate',0,-1.22,[[1.50,1.45,9.00],[.78,.68,9.66],[.12,.12,10.0]]);sphere(T,'gold',0,10.09,-1.22,.112,.15,.112,6);
 // Two panel windows and a period sign with raised arch trim.
 window(T,0,7.53,.20,.76,1.14,'cream',true);
 box(T,'cream',0,5.15,.09,5.46,.83,.15);sign(T,'transport',0,5.15,.185,5.29,.77,['MAIN STREET','TRANSPORTATION CO.'],'#e8d6b7','#355c59');
 sign(T,'transport-date',0,8.44,.17,.83,.35,['1883'],'#a15448','#f2dabe');
 // Cartouche medallion between arches and sign.
 const med=M.CreateCylinder('transport-medallion',{diameter:.59,height:.095,tessellation:20},scene);put(med,'gold',T.at(0,4.41,.21),Q.FromUnitVectorsToRef(V.Up(),T.at(0,0,1).subtract(T.at(0,0,0)).normalize(),new Q())); // decorative face
 for(const u of [-4.76,4.76])sphere(T,'lamp',u,3.09,.32,.095,.17,.095,6);
 // Secondary right-side tower and pitched slate roof, authentic varied skyline.
 roof(T,'slate',0,TD,[[5.15,3.47,6.90],[4.05,2.73,7.81],[3.35,2.15,8.06]]);box(T,'slate',0,8.06,TD,6.7,.08,4.30);
 box(T,'redBrick',3.68,7.26,-1.0,2.62,1.25,2.03);box(T,'ivory',3.68,8.00,-1.0,2.83,.22,2.14);
 window(T,3.68,7.35,.08,1.02,1.04,'cream',false);roof(T,'slate',3.68,-1.0,[[1.45,1.11,8.12],[.93,.70,8.65],[.49,.41,9.60]]);box(T,'cream',3.68,9.63,-1.0,1.05,.13,.86);sphere(T,'gold',3.68,9.80,-1.0,.09,.12,.09,6);
 // Flush tramway indication ends at closed doors; it is scenery, not a
 // moving vehicle trigger. Side court remains traversable toward arcades.
 for(const side of [-1,1])for(const offset of [-.36,.36]){
  const zz=29.65+side*1.49+offset;const a=[-25.29,.112,zz],b=[-19.3,.112,zz+side*.13],c=[-13.2,.112,zz+side*.51];
  function flatRail(p,q){const mid=new V((p[0]+q[0])/2,.111,(p[2]+q[2])/2),dx=q[0]-p[0],dz=q[2]-p[2],m=M.CreateBox('town-transportation-flush-rail',{width:.045,height:.013,depth:Math.hypot(dx,dz)},scene);put(m,'rail',mid,Q.RotationAxis(B.Axis.Y,Math.atan2(dx,dz)));}
  flatRail(a,b);flatRail(b,c);
 }
 let vertices=0,triangles=0;
 for(const [key,meshes] of groups){const o=B.Mesh.MergeMeshes(meshes,true,true);if(!o)continue;o.name='town-streetscape-'+key+'-batch';o.parent=root;o.isPickable=false;o.receiveShadows=true;vertices+=o.getTotalVertices();triangles+=o.getTotalIndices()/3;if(shadows&&['brick','redBrick','slate','tile','blue','blueDark'].includes(key))shadows.addShadowCaster(o);}
 root.metadata={authored:true,detailPass:1,storybookStore:true,transportationCompany:true,transportationOperational:false,footprints:townSquareStreetscapeBuildings.length,staticBatches:groups.size,vertices,triangles};return root;
}
