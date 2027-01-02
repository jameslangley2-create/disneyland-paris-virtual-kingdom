// Original authored VMK-inspired scenic construction. Existing dock collision
// footprints remain the source of truth; all trim is scenic and non-pickable.
const TAU=Math.PI*2;
const seedRng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
export function buildRefinedDockArchitecture(t,root,decks,buildings){
 const {B,M,V,root:unused,mat,texture,box,beam,tube,cyl,ball,mesh,sign,lantern,rope,iron,brass,glass,green,red,ivory}=t;
 const rand=seedRng(66127);
 const palette={
  wood:mat('refined-siding','#917b62',.025,.06),plank:mat('refined-deck','#8f7459',.015,.06),
  plankDark:mat('refined-deck-shade','#856b52',.012,.05),plankLight:mat('refined-deck-sun','#a08465',.02,.06),
  frame:mat('refined-ochre-timber','#b39565',.035,.08),end:mat('refined-end-grain','#6a5948',.02,.04),
  shadow:mat('refined-deep-shadow','#39352c',.012,.025),dark:mat('refined-dark-timber','#594c3c',.02,.05),
  roof:mat('refined-weathered-roof','#989486',.04,.12),roofSide:mat('refined-roof-shade','#72776f',.035,.09),
  fascia:mat('refined-aged-roof-edge','#655d48',.02,.08),
  shutter:mat('refined-burgundy-shutters','#785343',.025,.05),sash:mat('refined-window-sash','#a4865b',.025,.11),
  recess:mat('refined-window-recess','#273e39',.018,.04),warmGlass:mat('refined-warm-window','#695c45',.12,.16),
  ropeDark:mat('refined-weathered-rope','#8c785b',.01,.04),canvas:mat('refined-canvas','#d5be8e',.035,.03),
  vine:mat('refined-vine','#47642d',.035,.04),leaf0:mat('refined-vine-sun','#a4c650',.17,.03),
  leaf1:mat('refined-vine-leaf','#658e37',.12,.03),leaf2:mat('refined-vine-shadow','#416936',.075,.025),
 };
 const p=palette;
 // Shared small paint textures add grain, plank seams, bolt marks and weathered roof
 // without extra texture per board. Geometry creates actual bevel-depth silhouettes.
 const grain=texture('refined-timber-grain',512,128,(c,w,h)=>{
  const r=seedRng(675);c.fillStyle='#d2c0a7';c.fillRect(0,0,w,h);
  for(let i=0;i<160;i++){const y=r()*h;c.strokeStyle=i%4===0?'#f7e6ce70':i%3===0?'#6b5a4870':'#99816740';c.lineWidth=.4+r()*1.75;c.beginPath();c.moveTo(-8,y);c.bezierCurveTo(w*.24,y+r()*5-2,w*.7,y-r()*6,w+8,y+r()*5);c.stroke();}
  for(let k=0;k<9;k++){const x=r()*w,y=r()*h,rx=6+r()*16;for(let i=0;i<5;i++){c.strokeStyle='#6b493655';c.lineWidth=.7;c.beginPath();c.ellipse(x,y,rx+i*5,1.3+i*.7,0,0,TAU);c.stroke();}}
  for(let i=0;i<22;i++){c.fillStyle=i%2?'#5d48363b':'#fff4d144';c.fillRect(r()*w,r()*h,2+r()*13,.5+r()*2);}
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#4e453655');g.addColorStop(.07,'#00000000');g.addColorStop(.92,'#00000000');g.addColorStop(1,'#41382a4c');c.fillStyle=g;c.fillRect(0,0,w,h);
 });
 for(const m of [p.wood,p.plank,p.plankDark,p.plankLight,p.frame,p.dark,p.fascia,p.shutter]){m.diffuseTexture=grain;}
 const roofTex=texture('refined-aged-corrugated-roof',512,512,(c,w,h)=>{
  const r=seedRng(787);c.fillStyle='#a29e91';c.fillRect(0,0,w,h);
  for(let i=0;i<33;i++){const x=i*w/33+.2,dr=w/33;const g=c.createLinearGradient(x,0,x+dr,0);g.addColorStop(0,'#3c423d');g.addColorStop(.16,'#696859');g.addColorStop(.36,'#b6b4a1');g.addColorStop(.57,'#e2d9be');g.addColorStop(.74,'#aaa89b');g.addColorStop(1,'#545950');c.fillStyle=g;c.fillRect(x,0,dr+1,h);
   c.fillStyle='#7b5c3e30';for(let k=0;k<5;k++)c.fillRect(x+r()*dr,r()*h,1+r()*4,16+r()*75);}
  for(let j=0;j<5;j++){const y=j*h/4;c.fillStyle='#433e3455';c.fillRect(0,y,w,3);c.fillStyle='#ded5ae44';c.fillRect(0,y+4,w,1);}
  for(let i=0;i<160;i++){c.fillStyle=i%2?'#d7c59a27':'#38382d20';c.fillRect(r()*w,r()*h,.5+r()*4,1+r()*16);}
 });
 if(roofTex){p.roof.diffuseTexture=roofTex;p.roofSide.diffuseTexture=roofTex;}
 const boardMats=[p.plank,p.plank,p.plank,p.plank,p.plankDark,p.plankLight];
 const materialFor=()=>boardMats[Math.floor(rand()*boardMats.length)];
 function timberDeck(d){
  const x=d.x-730,z=d.z,w=d.halfW*2,dep=d.halfD*2,bridge=d.id==='rope-bridge';
  box(d.id+'-underdeck',x,-.19,z,w,.24,dep,p.shadow);
  const count=Math.ceil(dep/(bridge?.31:.40)),dz=dep/count;
  for(let i=0;i<count;i++){
   const zz=z-dep/2+(i+.5)*dz,y=-.018-(bridge?.055*Math.sin(Math.PI*(i+.5)/count):0);
   if(bridge||w<2.5){box('aged-bridge-plank',x,y,zz,w-.032,.14,dz-.023,materialFor());}
   else {
    const n=Math.ceil(w/4.6);let at=x-w/2+.025;
    for(let j=0;j<n;j++){const end=j===n-1?x+w/2-.025:x-w/2+(j+1)*w/n+(rand()-.5)*.9;
     const len=end-at-.016;box('staggered-wharf-board',at+len/2,y,zz,len,.148,dz-.021,materialFor());at=end;}
   }
  }
  for(const side of [-1,1]){
   const xx=x+side*(w/2-.12);box('berth-weathered-rim',xx,-.065,z,.24,.25,dep,p.dark);
   box('berth-rim-highlights',xx,-.001,z,.16,.035,dep,p.frame);
   for(let j=0;j<Math.ceil(dep/2.55);j++){const zz=z-dep/2+.30+j*2.55;
    if(zz>z+dep/2-.2)continue;box('pier-pile',xx-side*.19,-.61,zz,.34,1.08,.36,p.dark);box('old-pile-end',xx-side*.19,-.02,zz,.39,.10,.43,p.end);
    beam('waterline-brace',[xx-side*.19,-1.08,zz],[xx-side*1.1,-.23,zz],.17,.18,p.dark);
    for(let k=0;k<2;k++)box('iron-pile-strap',xx-side*.19,-.25-k*.22,zz,.38,.049,.40,iron);
   }
  }
 }
 for(const d of decks)if(d.id!=='landing')timberDeck(d);
 // Angled standing seam roofing, faded silver ridges and golden fascia.
 function oldRoof(x,y,z,w,d,h){
  const hw=w/2,hd=d/2,ridge=Math.max(.22,(w-d)*.5),P=(a,b,c)=>[x+a,y+b,z+c];
  const faces=[[[-hw,0,-hd],[hw,0,-hd],[ridge,h,0],[-ridge,h,0]],[[hw,0,hd],[-hw,0,hd],[-ridge,h,0],[ridge,h,0]],[[-hw,0,hd],[-hw,0,-hd],[-ridge,h,0]],[[hw,0,-hd],[hw,0,hd],[ridge,h,0]]];
  for(let i=0;i<faces.length;i++){const f=faces[i],quad=f.length===4;mesh('refined-roof-plane',f.flatMap(q=>P(...q)),quad?[0,1,2,0,2,3]:[0,1,2],quad?[0,0,1,0,1,1,0,1]:[0,0,1,0,.5,1],i===0||i===2?p.roofSide:p.roof);}
  for(const s of [-1,1]){
   beam('aged-eave-fascia',P(-hw,0,s*hd),P(hw,0,s*hd),.18,.16,p.fascia);
   beam('aged-eave-fascia',P(s*hw,0,-hd),P(s*hw,0,hd),.18,.16,p.fascia);
   beam('roof-hip-cap',P(s*hw,.035,s*hd),P(s*ridge,h+.035,0),.15,.13,p.fascia);
   beam('roof-hip-cap',P(s*hw,.035,-s*hd),P(s*ridge,h+.035,0),.15,.13,p.fascia);
   const n=Math.ceil(w/.62);
   for(let i=0;i<n;i++){const u=(i+.5)/n,xx=-hw+u*w,rx=-ridge+u*ridge*2;
    beam('standing-seam-roof-ridge',P(xx,.02,s*hd),P(rx,h+.02,0),.045,.035,p.roof);}
  }
  beam('old-roof-ridge',P(-ridge,h+.035,0),P(ridge,h+.035,0),.16,.16,p.fascia);
 }
 const window=(x,y,z,w,h,shutters=false)=>{
  box('window-deep-recess',x,y,z,w,h,.07,p.recess);
  box('window-panels',x,y,z+.052,w-.15,h-.12,.044,p.warmGlass);
  for(const s of [-1,1]){box('window-upright',x+s*(w/2),y,z+.09,.10,h+.12,.10,p.sash);box('window-sill',x,y+s*h/2,z+.10,w+.1,.1,.14,p.frame);}
  box('window-divider',x,y,z+.11,.075,h,.07,p.sash);
  box('window-crossbar',x,y+.12,z+.11,w,.07,.07,p.sash);
  if(shutters)for(const s of [-1,1]){
   const sx=x+s*(w*.5+.24);
   const pan=box('shutter-aged-red',sx,y,z+.16,.44,h,.12,p.shutter);pan.rotation.y=s*.16;
   for(let j=0;j<8;j++){const q=box('shutter-louvre',sx,y-h*.40+j*h*.10,z+.233,.40,.052,.058,p.dark);q.rotation.x=.22;}
   for(const q of [-1,1])box('shutter-end-trim',sx,y+q*h*.46,z+.245,.45,.064,.055,p.frame);
  }
 }
 function vine(x,y,z,len,seed){
  const rnd=seedRng(seed),steps=Math.ceil(len/.22),path=[];
  for(let j=0;j<=steps;j++){const u=j/steps;path.push([x+.13*Math.sin(j*.8)+u*.16,y-len*u,z+.07*Math.sin(j*.6)]);}
  tube('climbing-jungle-vine',path,.022,p.vine);
  for(let j=0;j<steps;j++){
   const [a,b,c]=path[j],s=j%2?1:-1,w=.11+rnd()*.10,h=.13+rnd()*.16,lm=[p.leaf0,p.leaf1,p.leaf2][j%3];
   const pos=[a,b,c,a+s*w*.70,b+h*.14,c+.04,a+s*w*1.45,b-h*.30,c+.06,a+s*w*.65,b-h*.68,c+.02,a+s*w*.66,b-h*.20,c+.11];
   mesh('folded-sunlit-vine-leaf',pos,[0,1,4,1,2,4,2,3,4,3,0,4],[.1,.1,.5,0,1,.5,.45,1,.5,.45],lm);
  }
 }
 for(const m of [p.leaf0,p.leaf1,p.leaf2]){m.backFaceCulling=false;m.twoSidedLighting=true;}
 function hut(b,{tower=false,title,subtitle}){
  const x=b.x-730,z=b.z,w=b.halfW*2,d=b.halfD*2,front=z+b.halfD;
  const low=3.25,upper=6.08,roofY=tower?7.62:6.34;
  box('stone-pier-base',x,.12,z,w+.12,.24,d+.12,p.shadow);
  box('lower-hut-shadow-core',x,1.69,z,w-.20,3.15,d-.22,p.shadow);
  box('upper-hut-shadow-core',x,4.77,z,w-.22,3.0,d-.20,p.shadow);
  // Individual horizontal lapped siding is shaded and broken by heavy posts.
  for(let j=0;j<12;j++){
   const y=.34+j*.246;for(const s of [-1,1]){
    box('lower-pine-lap',x,y,z+s*(d/2-.035),w-.24,.226,.11,j%5===0?p.plankDark:p.wood);
    box('lower-side-pine-lap',x+s*(w/2-.035),y,z,.11,.226,d-.15,j%4===0?p.plankDark:p.wood);
   }
  }
  for(let j=0;j<13;j++){
   const y=3.30+j*.215;for(const s of [-1,1]){
    box('upper-weathered-siding',x,y,z+s*(d/2-.05),w-.19,.197,.08,j%6===0?p.plankDark:p.dark);
    box('upper-side-siding',x+s*(w/2-.05),y,z,.08,.197,d-.19,j%6===0?p.plankDark:p.dark);
   }
  }
  for(const s of [-1,1])for(const q of [-1,1]){
   const xx=x+s*(w/2-.15),zz=z+q*(d/2-.13);
   box('heavy-hut-corner-column',xx,roofY/2,zz,.28,roofY,.27,p.frame);
   box('column-sill-foot',xx,.18,zz,.37,.13,.37,p.dark);
   for(const h of [3.15,6.15]){box('column-iron-band',xx,h,zz,.31,.065,.31,iron);}
   for(let k=0;k<2;k++)box('timber-side-stud',x+s*(w/2-.05),4.5,z+(k?1:-1)*d*.17,.13,2.44,.17,p.frame);
  }
  for(const y of [.31,3.22,6.14]){box('heavy-hut-crossbeam',x,y,front+.04,w+.10,.18,.22,p.frame);for(const s of [-1,1])box('hut-side-crossbeam',x+s*w/2,y,z,.18,.18,d,p.frame);}
  // Ground-level doorway dark interior and ticket windows with a deep sill.
  box('ticket-office-door-recess',x,1.46,front+.075,1.42,2.48,.08,p.shadow);
  box('closed-vertical-ticket-door',x,1.41,front+.135,1.13,2.30,.08,p.recess);
  for(let j=0;j<5;j++)box('ticket-door-stave',x-.43+j*.215,1.41,front+.19,.185,2.22,.045,p.dark);
  for(const q of [-1,1]){box('ticket-door-frame',x+q*.67,1.49,front+.16,.115,2.64,.13,p.frame);window(x+q*w*.28,1.87,front+.105,w*.27,1.54,false);}
  box('ticket-overdoor',x,2.70,front+.17,1.47,.13,.16,p.frame);
  ball('brass-door-handle',x+.39,1.25,front+.23,.08,.08,.08,brass);
  // Bayed windows with red shutters, realistic recess and a balcony with
  // crossing rails like the historical VMK expedition building.
  const winW=(w-1.05)/3;
  for(let k=0;k<3;k++)window(x+(k-1)*w*.28,4.96,front+.11,winW*.64,1.75,true);
  for(const s of [-1,1])for(let j=0;j<2;j++){
   const zz=z+(j-.5)*d*.48;
   box('side-window-recess',x+s*(w/2+.083),4.89,zz,.09,1.72,1.26,p.recess);
   for(const q of [-1,1])box('side-window-jamb',x+s*(w/2+.14),4.89,zz+q*.64,.11,1.87,.09,p.frame);
   for(const q of [-1,1])box('side-window-sash',x+s*(w/2+.14),4.89+q*.86,zz,.10,.09,1.35,p.frame);
   box('side-window-sash-middle',x+s*(w/2+.14),4.89,zz,.11,.075,1.26,p.sash);
  }
  box('balcony-support',x,3.22,front+.31,w+.15,.25,.68,p.dark);
  box('balcony-floor-edge',x,3.36,front+.37,w+.12,.12,.84,p.frame);
  const zrail=front+.71;
  for(let j=0;j<4;j++){
   const xa=x-w/2+j*w/4,xb=xa+w/4;
   box('balcony-support-post',xa+.05,3.91,zrail,.13,1.06,.14,p.frame);
   beam('balcony-cross-brace',[xa+.10,3.51,zrail],[xb-.10,4.26,zrail],.083,.078,p.frame);
   beam('balcony-cross-brace',[xb-.10,3.51,zrail],[xa+.10,4.26,zrail],.083,.078,p.frame);
  }
  box('balcony-end-post',x+w/2-.08,3.91,zrail,.13,1.06,.14,p.frame);
  for(const y of [3.50,4.42])box('balcony-hand-rail',x,y,zrail,w+.04,.13,.13,p.frame);
  // Canopy is high above guest head space, scenic posts behind collision line.
  const eave=3.24,awWidth=w+.36;
  const awning=[[x-awWidth/2,eave,front+.05],[x+awWidth/2,eave,front+.05],[x+awWidth/2,eave-.13,front+1.11],[x-awWidth/2,eave-.13,front+1.11]];
  mesh('sheltered-ticket-porch',awning.flat(),[0,1,2,0,2,3],[0,0,1,0,1,1,0,1],p.roofSide);
  beam('porch-fascia',awning[3],awning[2],.15,.19,p.frame);
  for(const s of [-1,1]){
   const px=x+s*(w/2-.18);beam('cantilever-porch-bracket',[px,2.65,front+.10],[px,3.10,front+1.05],.16,.15,p.frame);
   lantern(px-s*.18,2.42,front+.38,.82);
   vine(px-.14*s,6.26,front+.27,4.8,Math.round(x*100)+s*111+555);
  }
  sign('refined-hut-'+b.id,title,subtitle,x,2.75,front+.99,w*.80,.69,root);
  if(tower){
   box('watchtower-upper-core',x,6.82,z,w-.60,1.46,d-.62,p.recess);
   for(const s of [-1,1])for(const q of [-1,1])box('watchtower-braced-post',x+s*(w/2-.34),6.85,z+q*(d/2-.33),.20,1.78,.21,p.frame);
   for(const s of [-1,1]){
    box('tower-window-rail',x,6.27,z+s*(d/2-.24),w-.4,.12,.14,p.frame);
    box('tower-window-rail',x,7.37,z+s*(d/2-.24),w-.4,.12,.14,p.frame);
    for(let j=0;j<3;j++){const a=x-w/2+.35+j*(w-.7)/3,bb=a+(w-.7)/3;
     beam('tower-cross-braced-spandrel',[a,6.34,z+s*(d/2-.23)],[bb,7.27,z+s*(d/2-.23)],.088,.088,p.frame);
     beam('tower-cross-braced-spandrel',[bb,6.34,z+s*(d/2-.23)],[a,7.27,z+s*(d/2-.23)],.088,.088,p.frame);
    }
   }
   oldRoof(x,7.62,z,w+.88,d+.89,1.41);
  }else{
   oldRoof(x,6.34,z,w+.9,d+.92,2.1);
   box('dormer-timber-body',x,7.12,front-.87,1.95,1.06,.99,p.wood);
   window(x,7.12,front-.35,1.25,.62,false);
   oldRoof(x,7.73,front-.87,2.24,1.41,.68);
  }
  vine(x-w*.29,roofY+.30,front+.03,tower?5.7:3.4,885+Math.round(x*15));
 }
 hut(buildings[0],{tower:true,title:'Jungle Cruise',subtitle:'EXPEDITION DISPATCH'});
 hut(buildings[1],{title:'Photo Safari',subtitle:'SKIPPERS & SUPPLIES'});
 // Low-cost authored shade under the high verandas and eaves. This is
 // separate from real avatar shadows, and remains entirely scenic.
 const shadeTex=texture('expedition-porch-contact-shade',128,64,(c,w,h)=>{
  const img=c.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const u=i/(w-1),v=j/(h-1),edge=Math.min(1,u*10,(1-u)*10),fade=Math.pow(Math.sin(Math.PI*v),.64)*(1-v*.42),k=(i+j*w)*4;
   img.data[k]=27;img.data[k+1]=30;img.data[k+2]=23;img.data[k+3]=Math.round(105*edge*fade);}
  c.putImageData(img,0,0);
 });
 if(shadeTex){shadeTex.hasAlpha=true;const shade=mat('porch-soft-shade','#ffffff',0,0);shade.diffuseTexture=shadeTex;shade.useAlphaFromDiffuseTexture=true;shade.disableLighting=true;shade.backFaceCulling=false;shade.transparencyMode=B.Material.MATERIAL_ALPHABLEND;
  for(const b of buildings.slice(0,2)){const x=b.x-730,z=b.z+b.halfD+.86,q=M.CreateGround('expedition-veranda-painted-contact-shade',{width:b.halfW*2+.45,height:1.72},root.getScene());t.add(q,x,.061,z,shade,root,false);}
 }

 // Expedition supplies live on existing blocked props and behind railing;
 // original red barrel and wooden sign are recognizable VMK visual cues.
 function compactCrate(x,z,w=.80,h=.68,y0=0){
  box('expedition-crate-body',x,y0+h/2,z,w,h,w*.88,p.plankDark);
  for(const q of [-1,1]){box('crate-hardware-frame',x+q*w*.43,y0+h*.5,z+w*.45,.09,h+.035,.08,p.frame);box('crate-edge',x,y0+(q+1)*h*.48+.045,z+w*.45,w,.09,.08,p.frame);}
  beam('crate-crossed-timber',[x-w*.39,y0+.12,z+w*.46],[x+w*.39,y0+h-.10,z+w*.46],.072,.075,p.dark);
 }
 function cask(x,z,s=1,color=p.plankDark){
  const rings=[.70,.88,.91,.88,.70],heights=[0,.22,.50,.78,1],P=[],UV=[],I=[],segments=16;
  for(let j=0;j<rings.length;j++)for(let k=0;k<=segments;k++){const a=k*TAU/segments,r=rings[j]*.45*s;P.push(x+Math.cos(a)*r,heights[j]*s,z+Math.sin(a)*r);UV.push(k/segments,j/(rings.length-1));if(j<rings.length-1&&k<segments){const i=j*(segments+1)+k,q=i+segments+1;I.push(i,q,i+1,i+1,q,q+1);}}
  mesh('bulged-stave-cask',P,I,UV,color);
  cyl('barrel-lid',x,s+.008,z,.04*s,.69*s,.69*s,p.end,16);
  for(const [y,r] of [[.13,.81],[.86,.81]])cyl('barrel-iron-hoop',x,y*s,z,.075*s,r*s,r*s,iron,16);
  for(let j=0;j<8;j++){const a=j*TAU/8,r=.41*s;beam('barrel-stave-seams',[x+Math.cos(a)*r,.23*s,z+Math.sin(a)*r],[x+Math.cos(a)*r,.75*s,z+Math.sin(a)*r],.014*s,.014*s,p.dark);}
 }
 compactCrate(-8.8,1.45,.92,.77);compactCrate(-8.78,1.45,.58,.43,.77);
 cask(-8.03,1.48,.97,red);cask(9.6,-5.85,1.16,red);compactCrate(10.2,-5.85,.68,.56);
 // Rolled expedition chart and canvas bundles atop far crate (not walkable).
 for(const x of [-8.97,-8.64]){const r=cyl('rolled-safari-chart',x,1.28,1.46,.42,.16,.16,p.canvas,10);r.rotation.z=Math.PI/2;}
 for(const x of [-9.3,9.3])lantern(x,0,1.5,1.02);
 return p;
}
