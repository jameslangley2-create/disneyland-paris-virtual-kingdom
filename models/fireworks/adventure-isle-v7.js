// Original scene-only Adventure Isle vista for Castle Fireworks. All forms are
// authored geometry; no imported photos, external meshes or new textures.
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=(a,l,h)=>Math.max(l,Math.min(h,a));
const TAU=Math.PI*2;
export function buildAdventureIsleVista({B,scene,root,g,lamps,compact,materials,rawMesh,outcrop,lantern,reflectionPatch}){
 const V=B.Vector3,mesh=(name,key,p,ix,uv,col=null)=>rawMesh(B,scene,root,"fw-adventure-isle-"+name,materials[key],p,ix,uv,col);
 const localRandom=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const r=localRandom(192212);
 // Skull Rock's weathered stone relief, not a painted skull. Each eye,
 // nose and mouth is carved into the front mesh with actual depth, shaded
 // cavity pigment and irregular brow/cheek ridges merging into the cliff.
 const cx=-10.5,fz=29.25;
 const bands=[[.42,.53,.49],[.54,.60,.55],[.47,.56,.52],[.61,.65,.56],[.53,.62,.54]];
 outcrop(root,"fw-adventure-skull-rear-crag",cx,36.8,7.0,12.5,1.13,.67,1947,"jRock",bands);
 outcrop(root,"fw-adventure-skull-left-base",-15.9,33.2,4.7,6.9,1.18,.9,1952,"jStoneDark",bands);
 outcrop(root,"fw-adventure-skull-right-base",-4.9,35.2,4.0,7.1,.92,1.1,1958,"jRock",bands);
 const profile=[[2.2,1.6],[3.0,2.95],[4.2,4.05],[5.4,4.72],[6.5,5.33],[7.6,5.85],[8.6,6.05],[9.8,5.92],[10.8,4.95],[11.7,3.26],[12.0,1.8],[12.32,.36]];
 function halfWidth(y){for(let i=0;i<profile.length-1;i++)if(y<=profile[i+1][0])return mix(profile[i][1],profile[i+1][1],clamp((y-profile[i][0])/(profile[i+1][0]-profile[i][0]),0,1));return profile.at(-1)[1];}
 const p=[],ix=[],uv=[],col=[],cols=compact?30:42,rows=compact?29:40;
 for(let j=0;j<=rows;j++){
  const t=j/rows,y=mix(2.2,12.32,t),hw=halfWidth(y);
  for(let i=0;i<=cols;i++){
   const u=i/cols*2-1,x=u*hw;
   const edge=Math.abs(u),rough=.06*Math.sin(x*2.7+y*2.1)+.09*Math.cos(x*4.2-y*.63);
   function hollow(sign){const dx=x-sign*2.32,dy=y-8.10+sign*dx*.20,q=(Math.abs(dx)/1.65)**1.8+(Math.abs(dy)/1.47)**1.7;return Math.max(0,1-q)**.66;}
   const eyes=Math.max(hollow(-1),hollow(1));
   const noseWidth=.37+.66*clamp((6.95-y)/1.60,0,1),nose=Math.max(0,1-(x/noseWidth)**2-((y-6.13)/1.05)**2)**.73;
   const jawY=4.33+.08*Math.abs(x),mouth=Math.max(0,1-(x/3.35)**2-((y-jawY)/.78)**2)**.73;
   const recess=Math.max(eyes,nose*.88,mouth*.94);
   const forehead=.28*Math.exp(-(((y-10.45)/1.08)**2)),cheek=.67*Math.exp(-(((Math.abs(x)-4.36)/1.50)**2)-((y-6.60)/1.04)**2);
   const brow=.58*Math.exp(-(((Math.abs(x)-2.44)/2.03)**2)-((y-(9.30+.14*Math.cos(x*.9)))/.56)**2);
   const z=fz+.92*edge*edge+.31*(t-.55)**2+rough-forehead-cheek-brow+2.08*eyes+1.50*nose+1.42*mouth;
   const shade=clamp(.75+.12*Math.sin(y*1.86+x*.5)+.06*Math.cos(x*3-y*.78)-recess*.80,.035,.94);
   p.push(cx+x,y+rough*.43,z);uv.push(i/cols*2.4,t*2.5);col.push(shade*.96,shade,shade*.95,1);
   if(j&&i){const a=j*(cols+1)+i;ix.push(a,a-1,a-cols-1,a-1,a-cols-2,a-cols-1);}
  }
 }
 mesh("skull-carved-relief","jSkullRelief",p,ix,uv,col);
 // Brow and cheek contours are integrated into the carved relief above;
 // only the outer edges merge into the backing rock. No separate bright
 // stones sitting on the face. Weathered angular hanging teeth form the
 // natural broken roof of the cavern mouth, like eroded stalactites.
 for(const side of [-1,1]){
  g.ell("jRock",cx+side*5.38,6.05,fz+1.17,2.75,2.7,3.0);
  g.ell("jCliff",cx+side*3.15,2.90,fz+1.18,2.95,1.55,2.70);
 }
 const tp=[],ti=[],tu=[],tc=[];
 for(let i=0;i<7;i++){
  const local=(i-3)*.87,x=cx+local,top=5.48+.11*Math.cos(i*1.42),height=.79+r()*.35,w=.58+r()*.23,z=fz-.08+.06*Math.abs(i-3),base=tp.length/3;
  const points=[[-w*.53,top,z+.05],[w*.52,top+.03,z+.10],[w*.46,top-height*.57,z-.045],[w*.27,top-height,z+.035],[-w*.29,top-height*.91,z+.01],[-w*.49,top-height*.52,z-.06]];
  for(let side=0;side<2;side++)for(let q=0;q<6;q++){const [px,yy,zz]=points[q];tp.push(x+px,yy,zz+side*.55);tu.push((px/w)+.5,(yy-top+height)/height);const sh=side?.52:.64+.13*r();tc.push(sh*.96,sh,sh*.94,1);}
  for(let q=1;q<5;q++){ti.push(base,base+q+1,base+q,base+6,base+6+q,base+6+q+1);}
  for(let q=0;q<6;q++){const k=(q+1)%6;ti.push(base+q,base+k,base+q+6,base+k,base+k+6,base+q+6);}
 }
 mesh("skull-weathered-cave-teeth","jSkullRelief",tp,ti,tu,tc);
 for(let i=0;i<9;i++){
  const x=cx-4.8+i*1.22,y=10.7+1.15*(1-Math.abs(i-4)/5),z=32.15+.24*(i%3);
  g.canopy(i%2?"jMoss":"jCanopyDeep",x,y,z,1.7+r()*.62,.50+r()*.36,1.6+r()*.55);
 }
 for(let i=0;i<6;i++){const x=cx-5.35+i*.96,y=.46+r()*.7,z=28.9+r()*1.7;g.ell(i%2?"jCliff":"jStoneDark",x,y,z,1.4+r()*1.65,.7+r()*.75,1.2+r()*1.15);}
 // A broadside, curved timber galleon. Sectioned hull, separate deck,
 // raised stern gallery, tapered masts, sewn canvas and individual ropes.
 const sx=9.1,sz=22.15,len=15.0,beam=4.9,steps=compact?12:18,levels=[0,.56,1.30,2.10,2.65],radii=[.26,.62,.91,1,.91];
 function section(u){const x=sx+u*len*.5,breadth=beam*.5*Math.max(.11,Math.sin((u+1)*Math.PI*.5)**.54)*(u<-.68?.93:1),top=2.65+(u<-.55?1.18*((-u-.55)/.45)**1.3:u>.62?.78*((u-.62)/.38)**1.4:0);return {x,breadth,top};}
 const hp=[],hi=[],hu=[],hc=[];
 for(const side of [-1,1]){const base=hp.length/3;
  for(let i=0;i<=steps;i++){const u=i/steps*2-1,a=section(u);
   for(let j=0;j<levels.length;j++){const f=levels[j]/2.65,yy=.10+f*a.top,zz=sz+side*a.breadth*radii[j];hp.push(a.x,yy,zz);hu.push(i/steps*3,j*.48);const shade=.77+.17*f+.05*Math.sin(i*1.2+j);hc.push(shade,shade*.94,shade*.87,1);
    if(i&&j){const v=base+i*levels.length+j;if(side<0)hi.push(v,v-levels.length,v-1,v-1,v-levels.length,v-levels.length-1);else hi.push(v,v-1,v-levels.length,v-1,v-levels.length-1,v-levels.length);}
   }
  }
 }
 mesh("galleon-carved-hull","jShipHull",hp,hi,hu,hc);
 const dp=[],di=[],du=[];
 for(let i=0;i<=steps;i++){const a=section(i/steps*2-1),y=.10+a.top;dp.push(a.x,y,sz-a.breadth*.89,a.x,y,sz+a.breadth*.89);du.push(i/steps*3,0,i/steps*3,1);if(i){const k=i*2;di.push(k-2,k,k-1,k,k+1,k-1);}}
 mesh("galleon-deck","jPlank",dp,di,du);
 for(const side of [-1,1]){
  for(let i=0;i<steps;i++){
   const a=section(i/steps*2-1),b=section((i+1)/steps*2-1),za=sz+side*a.breadth*.95,zb=sz+side*b.breadth*.95;
   g.rod("jShipTrim",[a.x,a.top+.07,za],[b.x,b.top+.07,zb],.084,6);
   g.rod("jShipRed",[a.x,a.top*.73,za*.15+ (sz+side*a.breadth)*.85],[b.x,b.top*.73,zb*.15+(sz+side*b.breadth)*.85],.11,5);
   if(i%2===0&&i>1&&i<steps-1){const yy=a.top+.09;g.rod("jShipHull",[a.x,yy,za],[a.x,yy+.57,za],.045,5);g.rod("jShipTrim",[a.x,yy+.56,za],[b.x,yy+.56,zb],.04,5);}
  }
  // Warm ornamental window/port trim only, no weapon props.
  for(let i=0;i<7;i++){const u=-.62+i*.18,a=section(u),z=sz+side*(a.breadth+.027);g.box("jShipTrim",a.x,1.92,z,.43,.42,.12);g.box("jCave",a.x,1.92,z+side*.063,.29,.29,.055);}
 }
 // Raised stern gallery with small warm windows, railing and roof.
 const stern=sx-4.65;
 g.box("jShipHull",stern,3.49,sz,3.5,1.36,3.38);
 g.box("jShipTrim",stern,4.15,sz,3.7,.17,3.54);g.roof("jShipRed",stern,4.24,sz,3.78,.67,3.62);
 for(const side of [-1,1])for(let i=0;i<4;i++){
  const x=stern-1.22+i*.79,z=sz+side*1.71;
  g.box("jShipTrim",x,3.56,z,.61,.70,.11);g.box("landLamp",x,3.56,z+side*.063,.43,.50,.066);
  g.box("jShipHull",x,3.56,z+side*.11,.055,.51,.04);g.box("jShipHull",x,3.57,z+side*.11,.44,.053,.04);
 }
 const aft=stern-1.79;for(let i=0;i<3;i++){const z=sz-.99+i*.99;g.box("jShipTrim",aft,3.62,z,.11,.69,.67);g.box("landLamp",aft-.07,3.62,z,.06,.50,.48);}
 const bow=sx+len*.50;
 g.rod("jShipHull",[bow-.45,3.24,sz],[bow+2.26,4.36,sz-.21],.15,8);g.rod("jShipTrim",[bow+.1,3.55,sz],[bow+2.20,4.37,sz-.21],.045,6);
 g.ell("jShipTrim",bow+.27,2.90,sz-.06,.28,.86,.32);
 // The curved canvas is indexed with actual folds and faint seam lines.
 // Three masts remain in the lower scenic silhouette; no movement or mesh
 // crosses the input sky overlay.
 function canvasSail(x,y,z,w,h,seed){
  const pp=[],ii=[],uu=[],cc=[],nx=compact?8:12,ny=compact?5:8,rand=localRandom(seed);
  for(let j=0;j<=ny;j++){const v=j/ny;for(let i=0;i<=nx;i++){const u=i/nx,xx=x+(u-.5)*w*(.90+.13*v),yy=y-h*v+.30*Math.sin(u*Math.PI)*v,zz=z-.78*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)+.055*Math.cos(u*19+v*1.6);
    pp.push(xx,yy,zz);uu.push(u,v);const shade=.82+.14*Math.sin(Math.PI*u)+.035*rand();cc.push(shade,shade*.96,shade*.88,1);
    if(i&&j){const a=j*(nx+1)+i;ii.push(a,a-1,a-nx-1,a-1,a-nx-2,a-nx-1);}
  }}
  mesh("galleon-canvas-"+seed,"jSail",pp,ii,uu,cc);
  for(const side of [-1,1]){g.rod("jRig",[x+side*w*.45,y,z],[x+side*w*.515,y-h,z+.025],.025,4);g.rod("jRig",[x+side*w*.515,y-h,z],[x,y-h+.2,z-.08],.026,4);}
  g.rod("jSailShadow",[x,y-.12,z-.07],[x,y-h+.20,z-.12],.025,4);
 }
 const mastData=[[-4.05,10.25,3.85],[-.05,12.05,4.65],[4.12,10.65,3.5]];
 for(let k=0;k<mastData.length;k++){
  const [offset,top,sailW]=mastData[k],x=sx+offset,z=sz,baseY=3.05;
  g.rod("jShipHull",[x,baseY,z],[x+.13,top,z],.13,8);g.rod("jShipTrim",[x+.13,top-.36,z],[x+.13,top,z],.11,6);
  g.tube("jShipHull",x+.10,top-2.05,z,.35,.23,9);
  for(let row=0;row<2;row++){
   const y=top-(row===0?1.10:4.0),w=sailW*(row===0?.60:1),h=row===0?1.82:2.70;
   g.rod("jShipHull",[x-w*.62,y,z-.06],[x+w*.62,y,z-.06],row===0?.053:.084,6);
   canvasSail(x,y-.11,z-.22,w,h,400+k*13+row);
  }
  // A black swallow-tail pennant against the moonlit lower skyline.
  const py=top-.13;mesh("galleon-pennant-"+k,"jRig",[x+.12,py,z,x+1.46,py-.11,z+.09,x+1.13,py-.42,z+.07,x+1.46,py-.63,z+.04,x+.12,py-.61,z],[0,1,2,0,2,4,2,3,4],[0,0,1,0,.7,.5,1,1,0,1]);
  for(const side of [-1,1])for(let j=0;j<2;j++)g.rod("jRig",[x+.10,top-1.93,z],[x-1.70+j*3.42,3.02,sz+side*1.6],.025,4);
  if(k<2)g.rod("jRig",[x+.13,top-.22,z],[sx+mastData[k+1][0],mastData[k+1][1]-1.4,z],.026,4);
 }
 g.rod("jRig",[sx+mastData[2][0],mastData[2][1]-.25,sz],[bow+2.26,4.38,sz-.21],.027,4);
 for(const [x,y,z] of [[stern-1.36,4.2,sz-1.6],[stern+.98,4.2,sz+1.46],[sx-.2,3.25,sz-1.98],[sx+5.9,3.4,sz-1.37],[bow-.2,3.63,sz]])lantern(g,lamps,x,y-.65,z,"jShipTrim",.50);
 for(const x of [sx-5,sx-1,sx+3,sx+6])lamps.push(new V(x,3.5,sz-1.75));
 // Two sagging timber rope bridges: a high cliff crossing emerging beside
 // Skull Rock, and a low foreground crossing on weathered stone footings.
 function bridge(name,a,b,sag,wide){
  const dx=b[0]-a[0],dz=b[2]-a[2],distance=Math.hypot(dx,dz),nx=-dz/distance,nz=dx/distance,steps=compact?12:17,yaw=Math.atan2(dx,dz);
  function at(t,side=0,yOff=0){return [mix(a[0],b[0],t)+nx*side,mix(a[1],b[1],t)-Math.sin(t*Math.PI)*sag+yOff,mix(a[2],b[2],t)+nz*side];}
  for(let i=0;i<=steps;i++){
   const t=i/steps,q=at(t);
   g.box("jPlank",q[0],q[1],q[2],wide,.10,distance/steps*.84,yaw);
   for(const side of [-1,1]){
    const x=at(t,side*wide*.48,.81),bt=at(t,side*wide*.48,.03);
    if(i%3===0||i===steps){g.rod("jTrunk",bt,x,.068,6);g.ell("jTrim",x[0],x[1],x[2],.13,.16,.13);}
    else g.rod("jRig",bt,x,.028,4);
    if(i<steps){const n=at((i+1)/steps,side*wide*.48,.81),low=at((i+1)/steps,side*wide*.48,-.05);
     g.rod("jTrim",x,n,.040,5);g.rod("jRig",bt,low,.032,4);}
   }
  }
  for(const t of [0,1]){const q=at(t);g.ell("jStoneDark",q[0],q[1]-.37,q[2],wide*1.55,.9,1.8);for(const side of [-1,1]){const e=at(t,side*wide*.53);g.rod("jTrunk",[e[0],e[1]-.46,e[2]],[e[0],e[1]+1.22,e[2]],.095,6);}
    lantern(g,lamps,q[0]+nx*wide*.67,q[1],q[2]+nz*wide*.67,"jTrim",.57);}
 }
 bridge("cliff",[-6.9,8.0,34.05],[5.9,7.5,39.4],.82,1.32);
 bridge("lagoon",[-16.2,1.9,13.5],[-7.9,1.49,19.3],.39,1.58);
 // Lantern reflections confined to water, authored in one low-cost batch.
 reflectionPatch(root,"fw-adventure-galleon-amber-reflections",[[sx-4,18.6,4.2,8.7,compact?22:36],[sx+1.5,18.5,5.1,9.5,compact?20:32],[-12.2,13.9,5.7,4.7,compact?13:21]],"jAmberGlint",249112);
}
