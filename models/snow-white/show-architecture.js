// Original purpose-built dark-ride architecture. These are stage-local
// scenic shells, carved moldings and irregular rock surfaces, designed for
// the real seated camera, not decorative primitive stacks. Existing track,
// cast positions and timing remain the sole route authority.
const P=Math.PI,T=P*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
export function createShowArchitecture(scene,kit){
 const B=BABYLON,{mat,M,mesh,box,ell,cylinder,tube,beam,node,raw,taper,ashlar,rockShape,ring,scenicShadow,compact,woodDark,woodLight,woodEdge,stoneA,stoneB,stoneC,ore,heroSurfaces,voidM,bark,barkLo,leafA,leafB,leafC,leafD,pottery,shadowMat}=kit;
 const sootStone=mat('atelier-aged-vault','#686e78',.19,.035),ribStone=mat('atelier-rib-limestone','#96938a',.18,.045),
 oldMortar=mat('atelier-deep-mortar','#343548',.075,.026),stationPlaster=mat('atelier-station-plaster','#e0c5a3',.14,.028),
 stationRoof=mat('atelier-station-oak-ceiling','#946f50',.28,.045),stationTile=mat('atelier-station-terracotta','#987058',.14,.041),stationTileLight=mat('atelier-station-tile-light','#c6a47e',.16,.043),
 iron=mat('atelier-iron-black','#353239',.10,.155),ironEdge=mat('atelier-aged-iron-edge','#8b796c',.13,.18),
 dampRock=mat('atelier-cavern-shale','#66727f',.18,.075),cliffRock=mat('atelier-cliff-granite','#827e82',.18,.044),
 mossRock=mat('atelier-damp-mineral','#425b57',.15,.056),splash=mat('atelier-flow-reflection','#699ca8',.35,.21);
 for(const m of [sootStone,ribStone,oldMortar]){m.diffuseTexture=heroSurfaces.ashlar.albedo;if(heroSurfaces.ashlar.normal)m.bumpTexture=heroSurfaces.ashlar.normal;m.backFaceCulling=false;m.twoSidedLighting=true;}
 stationRoof.diffuseTexture=heroSurfaces.oak.albedo;stationRoof.backFaceCulling=false;stationRoof.twoSidedLighting=true;stationPlaster.diffuseTexture=M.cream.diffuseTexture;stationTile.diffuseTexture=M.stone.diffuseTexture;stationTileLight.diffuseTexture=M.stone.diffuseTexture;stationTileLight.backFaceCulling=false;stationTileLight.twoSidedLighting=true;
 for(const m of [dampRock,cliffRock,mossRock]){m.diffuseTexture=heroSurfaces.grotto.albedo;if(heroSurfaces.grotto.normal)m.bumpTexture=heroSurfaces.grotto.normal;m.backFaceCulling=false;m.twoSidedLighting=true;}
 const rnd=(x,y=0,z=0)=>{const n=Math.sin(x*123.4+y*331.77+z*13.929+836.31)*43758.5453;return n-Math.floor(n);};
 function quadMesh(g,m,quads){
  const p=[],i=[],u=[],col=[];
  for(const q of quads){const n=p.length/3;for(let j=0;j<4;j++){p.push(...q.p[j]);u.push(...(q.uv?.[j]||[[0,0],[1,0],[1,1],[0,1]][j]));const c=q.c?.[j]??1;col.push(c,c,c,1);}i.push(n,n+1,n+2,n,n+2,n+3);}
  return raw(g,m,p,i,u,col);
 }
 // Milled curved moulding: a continuous timber profile, with separate
 // two raised ribs and shadow reveal. Unlike a many-box arch, every
 // shoulder meets at a tangency and has proper face normals/UVs.
 function curvedTrim(g,m,pts,width,depth,z,front=1){
  const qs=[];const layers=[[-.5,0],[-.42,.25],[-.30,.36],[.20,.36],[.40,.19],[.5,0]];
  for(let j=0;j<pts.length-1;j++){
   const n1=pts[Math.max(j-1,0)],a=pts[j],b=pts[j+1],n2=pts[Math.min(j+2,pts.length-1)];
   const tangent=(p1,p2)=>{const dx=p2[0]-p1[0],dy=p2[1]-p1[1],l=Math.hypot(dx,dy)||1;return[-dy/l,dx/l];};
   const nA=tangent(n1,b),nB=tangent(a,n2);
   const pt=(p,n,k)=>[p[0]+n[0]*layers[k][0]*width,p[1]+n[1]*layers[k][0]*width,z+front*layers[k][1]*depth];
   for(let k=0;k<layers.length-1;k++)qs.push({p:[pt(a,nA,k),pt(b,nB,k),pt(b,nB,k+1),pt(a,nA,k+1)],uv:[[j*.22,k/5],[(j+1)*.22,k/5],[(j+1)*.22,(k+1)/5],[j*.22,(k+1)/5]],c:[.70+k*.065,.72+k*.06,.72+k*.06,.70+k*.065]});
  }
  return quadMesh(g,m,qs);
 }
 const roundArch=(w,h,base=0,n=24)=>Array.from({length:n+1},(_,i)=>{const a=P*i/n;return[w*Math.cos(a),base+h*Math.sin(a)];});
 function rosette(g,x,y,z,r=.14){
  // Single custom low-poly relief per carved rosette, not nine spheres.
  // Petals have darker bevel edges and raised facets under raking light.
  const pp=[],ii=[],uv=[],co=[];
  for(let k=0;k<8;k++){
   const a=k*T/8,dx=Math.cos(a),dy=Math.sin(a),sx=-dy,sy=dx,pts=[
    [x+dx*r*.18,y+dy*r*.18,z],[x+dx*r*.47+sx*r*.24,y+dy*r*.47+sy*r*.24,z+.014],
    [x+dx*r*1.02,y+dy*r*1.02,z+.008],[x+dx*r*.47-sx*r*.24,y+dy*r*.47-sy*r*.24,z+.014],
    [x+dx*r*.62,y+dy*r*.62,z+.042]];
   const n=pp.length/3;for(let j=0;j<5;j++){pp.push(...pts[j]);uv.push(.5+(pts[j][0]-x)/(r*2),.5+(pts[j][1]-y)/(r*2));const c=j===4?1:j===0?.67:.79;co.push(c,c,c,1);}
   ii.push(n,n+1,n+4,n+1,n+2,n+4,n+2,n+3,n+4,n+3,n,n+4);
  }
  raw(g,woodEdge,pp,ii,uv,co);
  box(g,M.brass,x,y,z+.034,r*.32,r*.32,.035,0,P/4);
 }
 function carvedPost(g,x,z,top=4.30){
  const n=node('station-carved-oak-column',g,x,0,z);
  box(n,woodDark,0,.23,0,.49,.35,.49);box(n,woodEdge,0,.39,0,.42,.075,.42);
  box(n,woodLight,0,(.43+top-.36)/2,0,.29,top-.79,.29);
  // Narrow inset faces catch warm practical light without four more lights.
  for(const s of [-1,1]){box(n,woodDark,s*.153,top*.50,0,.023,top-1.10,.15);box(n,woodEdge,s*.165,top*.52,0,.018,top-1.25,.034);
    box(n,woodDark,0,top*.50,s*.153,.15,top-1.10,.023);box(n,woodEdge,0,top*.52,s*.165,.034,top-1.25,.018);}
  for(const [y,w,h] of [[top-.43,.42,.12],[top-.27,.51,.14],[top-.14,.57,.10]])box(n,woodDark,0,y,0,w,h,w);
  box(n,woodEdge,0,top-.33,0,.52,.054,.52);
  for(const s of [-1,1]){beam(n,woodDark,[0,top-.77,0],[s*.66,top-.06,0],.18);beam(n,woodEdge,[s*.028,top-.68,.102],[s*.59,top-.064,.102],.045);}
  return n;
 }
 function station(g,L,unload=false){
  // Side platform edges are far outside the clear mine-car envelope.
  // Entire wall is framed into original medieval plaster bays and timber
  // wainscot, rather than plain cream pillars. Painted terracotta is
  // broken into individually tinted panels and runs under the queue rail.
  for(const s of [-1,1]){
   box(g,oldMortar,s*4.30,.055,0,3.55,.12,L-.22);
   box(g,stationTile,s*4.32,.115,0,3.46,.05,L-.28);
   box(g,ribStone,s*2.58,.111,0,.18,.12,L-.25);
   const tiles=[];const rows=Math.ceil((L-.38)/.58),dz=(L-.38)/rows;
   for(let row=0;row<rows;row++)for(let k=0;k<6;k++){
    const z=-L/2+.19+(row+.5)*dz,x=s*(2.74+k*.53+.265),w=.51,h=dz-.022;
    tiles.push({p:[[x-w/2,.143,z-h/2],[x-w/2,.143,z+h/2],[x+w/2,.143,z+h/2],[x+w/2,.143,z-h/2]],c:Array(4).fill(.75+.25*rnd(row,k,s))});
   }
   quadMesh(g,stationTileLight,tiles);
   // The inward-facing railway-style wall is panelled in alternating
   // mouldings. Mural stays on its original separate plane.
   const bayCount=Math.max(3,Math.round(L/2.5)),bay=L/bayCount;
   for(let k=0;k<bayCount;k++){
    const z=-L/2+(k+.5)*bay,wall=node('carved-station-wall-bay',g,s*5.66,0,z);wall.rotation.y=-s*P/2;
    box(wall,stationPlaster,0,2.60,0,bay-.07,4.85,.10);
    box(wall,woodDark,0,.68,.075,bay-.12,1.20,.15);
    box(wall,woodLight,0,.68,.164,bay-.48,.89,.07);
    box(wall,woodEdge,0,1.27,.18,bay-.15,.12,.15);
    box(wall,woodDark,0,.11,.18,bay-.10,.13,.14);
    for(const x of [-(bay-.49)/2,(bay-.49)/2]){
      box(wall,woodDark,x,.70,.216,.075,.92,.058);
      for(const j of [-1,1])box(wall,woodEdge,x*.98,.68+j*.41,.254,.12,.045,.032);
    }
    box(wall,woodDark,0,2.92,.09,bay-.12,.14,.21);
    const rad=Math.min(.92,bay*.39),a=roundArch(rad,.78,3.34,compact?13:25);
    curvedTrim(wall,woodDark,a,.25,.37,.09);curvedTrim(wall,woodEdge,a,.055,.15,.26);
    for(const j of [-1,1])rosette(wall,j*(bay*.33),3.12,.22,.105);
    box(wall,woodDark,0,4.46,.05,bay-.09,.20,.25);
    if(k===0||k===bayCount-1)beam(wall,woodDark,[-bay*.43,3.14,.16],[bay*.31,4.30,.16],.12);
   }
   for(let z=-L/2+.64;z<L/2;z+=2.95){
     if(s>0||Math.abs(z-.4)>3.15)carvedPost(g,s*5.23,z,4.62);
     // Cast bronze queue handrail and shaped posts. The center remains
     // clear, the original queue rails are preserved by layout.
     box(g,woodDark,s*2.90,.22,z,.19,.22,.19);cylinder(g,iron,s*2.90,.62,z,.05,.075,.79,0,0,12);
     ell(g,M.brass,s*2.90,1.04,z,.13,.19,.13,0,10);
   }
   box(g,woodEdge,s*2.90,1.01,0,.105,.09,L-.7);
   box(g,iron,s*2.90,.47,0,.051,.055,L-.6);
   // Supporting beams above the show frame, not close to the guest's
   // ears or camera. Exposed roof keeps a coherent architectural depth.
   for(let z=-L/2+.95;z<L/2;z+=3.1){
    beam(g,woodDark,[s*5.2,4.50,z],[0,5.02,z],.22,.30);
    beam(g,woodEdge,[s*5.02,4.47,z+.13],[0,4.94,z+.13],.065,.08);
   }
  }
  // A full warm, slightly pitched plank soffit and roof ridge replaces
  // the previously black overhead void. Long seams run the length of
  // the station and reveal the carved structural beams.
  const boards=[],cols=28,step=11.7/cols;
  for(let k=0;k<cols;k++){
    const x0=-5.85+k*step+.008,x1=x0+step-.016,y=x=>5.12-.38*Math.abs(x)/5.85;
    const q=[ [x0,y(x0),-L/2+.12],[x1,y(x1),-L/2+.12],[x1,y(x1),L/2-.12],[x0,y(x0),L/2-.12] ];
    const tone=.74+.22*rnd(k,9,unload?1:2);
    boards.push({p:q,uv:[[0,0],[1,0],[1,L*.52],[0,L*.52]],c:Array(4).fill(tone)});
  }
  quadMesh(g,stationRoof,boards);
  box(g,woodDark,0,5.045,0,.22,.24,L-.17);
  for(const end of [-1,1]){
   const nn=node('atelier-station-carved-portal',g,0,0,end*(L/2-.29));
   const a=roundArch(2.02,.67,3.58,compact?17:26);
   curvedTrim(nn,woodDark,a,.31,.38,0);curvedTrim(nn,woodEdge,a,.092,.24,-end*.135,-end);
   for(const s of [-1,1]){box(nn,woodDark,s*2.05,1.91,0,.28,3.36,.35);box(nn,woodEdge,s*2.05,3.58,-end*.07,.43,.14,.43);}
  }
  // Painted shadow around platform edges rather than full shadowmaps.
  for(const s of [-1,1])scenicShadow(g,s*3.26,.150,0,.58,L-.3,0);
 }
 // Barrel masonry, generated as a continuous quad surface subdivided in
 // clay/stone bays; vertex tone bakes the deep arch springline shadows.
 // Individual raised ribs give the ceiling real depth against the profile.
 function barrel(g,L,id){
  const h0=id==='dungeon'?3.08:3.30,apex=id==='dungeon'?4.75:4.95,span=5.67;
  const n=compact?18:28,nz=Math.ceil(L/.88),p=[],idx=[],uv=[],c=[];
  const surface=(i,j)=>{const a=P*i/n,x=span*Math.cos(a),z=-L/2+.10+j*(L-.20)/nz,y=h0+(apex-h0)*Math.sin(a);return[x,y,z];};
  for(let j=0;j<=nz;j++)for(let i=0;i<=n;i++){
   p.push(...surface(i,j));uv.push(i/n*10,j*.34);const t=Math.sin(P*i/n),q=.52+.32*t+.09*rnd(i,j,id.length);c.push(q,q,q,1);
   if(j&&i){const A=(j-1)*(n+1)+i-1,B=A+1,C=A+n+1,D=C+1;idx.push(A,B,C,B,D,C);}
  }
  raw(g,sootStone,p,idx,uv,c);
  for(let z=-L/2+.60;z<L/2-.24;z+=id==='dungeon'?2.28:3.15){
    const arch=roundArch(5.55,apex-h0-.01,h0,compact?20:30);
    // Slightly deep cross beam moulding below the continuous vault.
    curvedTrim(g,ribStone,arch,.40,.54,z-.14);curvedTrim(g,oldMortar,arch,.48,.18,z+.16);
    for(const s of [-1,1]){
      for(let j=0;j<6;j++)ashlar(g,j%3?sootStone:ribStone,s*5.50,.27+j*.47,z,.57,.455,.37,.03,-s*P/2);
      for(const [y,w,h] of [[.26,.61,.20],[.53,.47,.11],[2.84,.53,.15],[3.03,.69,.18]])box(g,ribStone,s*5.48,y,z,w,h,.68);
    }
  }
 }
 // True masonry arch face built from individual extruded voussoirs,
 // radial joints and carved bevel; the shape is wide and above car envelope.
 function gateArch(g,x,y,z,rx,ry,depth,stone=ribStone,rotation=0){
   const n=node('atelier-voussoir-gate',g,x,y,z);n.rotation.y=rotation;
   const quads=[],segments=compact?13:19;
   for(let i=0;i<segments;i++){
    const a=P*(i+.012)/segments,b=P*(i+.988)/segments;
    const f=(r,t,z)=>[r[0]*Math.cos(t),r[1]*Math.sin(t),z];
    const inside=[rx,ry],outside=[rx+.35,ry+.30],bevel=[rx+.31,ry+.27],shade=.78+.18*rnd(i,rx);
    const iA=f(inside,a,depth*.5),iB=f(inside,b,depth*.5),oA=f(bevel,a,depth*.54),oB=f(bevel,b,depth*.54);
    quads.push({p:[iA,iB,oB,oA],c:[shade*.79,shade*.79,shade,shade]},
     {p:[oA,oB,f(outside,b,depth*.39),f(outside,a,depth*.39)],c:[shade,shade,shade*.82,shade*.82]},
     {p:[f(inside,a,-depth*.5),f(inside,b,-depth*.5),iB,iA],c:Array(4).fill(shade*.62)},
     {p:[f(outside,a,depth*.39),f(outside,b,depth*.39),f(outside,b,-depth*.5),f(outside,a,-depth*.5)],c:Array(4).fill(shade*.72)},
     {p:[f(inside,a,-depth*.5),iA,oA,f(outside,a,-depth*.5)],c:Array(4).fill(shade*.68)});
   }
   quadMesh(n,stone,quads);return n;
 }
 function polyFinial(g,x,y,z){const tip=new B.Mesh('atelier-iron-finial',scene);const vd=new B.VertexData();vd.positions=[x-.04,y-.09,z-.035,x+.04,y-.09,z-.035,x+.04,y-.09,z+.035,x-.04,y-.09,z+.035,x,y+.10,z];vd.indices=[0,1,4,1,2,4,2,3,4,3,0,4,0,3,2,0,2,1];vd.normals=[];B.VertexData.ComputeNormals(vd.positions,vd.indices,vd.normals);vd.uvs=[0,0,1,0,1,1,0,1,.5,.5];vd.applyToMesh(tip);tip.parent=g;tip.material=ironEdge;tip.isPickable=false;}
 function vaultPortal(g,z){
  const n=node('atelier-vault-portal',g,0,0,z),rx=1.83,ry=1.55,sy=2.31;
  gateArch(n,0,sy,0,rx,ry,.34,ribStone,0);
  for(const s of [-1,1]){
   for(let row=0;row<6;row++)ashlar(n,row%3?sootStone:ribStone,s*2.02,.2+row*.39,0,.36,.376,.46,.022);
   box(n,sootStone,s*1.81,1.135,0,.16,2.26,.32);box(n,ribStone,s*2.02,2.30,0,.49,.17,.58);
  }
  const q=[];
  for(let j=0;j<16;j++){
   const a=-1.82+j*(3.64/16),b=a+3.64/16,bot=x=>sy+.3+(ry+.03)*Math.sqrt(Math.max(0,1-(x/(rx+.28))**2)),t=4.94;
   q.push({p:[[a,bot(a),0],[b,bot(b),0],[b,t,0],[a,t,0]],uv:[[a*.65,bot(a)*.45],[b*.65,bot(b)*.45],[b*.65,t*.45],[a*.65,t*.45]],c:Array(4).fill(.74+.09*rnd(j,8))});
  }
  quadMesh(n,sootStone,q);
 }
 function portalArch(g,x,z,w,h,m){
  const r=w*.5,sy=h-r;gateArch(g,x,sy,z,r,r,.65,m===M.stone3?sootStone:ribStone,0);
  const rows=Math.ceil(sy/.43);
  for(const side of [-1,1])for(let j=0;j<rows;j++)ashlar(g,j%3?(m===M.stone3?sootStone:ribStone):stoneA,x+side*(r+.22),(j+.5)*sy/rows,z,.44,sy/rows-.012,.65,.025);
 }
 function prisonCell(g,s,z,offset=4.92){
  const n=node('atelier-dungeon-cell-frame',g,s*offset,0,z);n.rotation.y=-s*P/2;
  // Frame set outside cast sculptures. Black recessed opening remains
  // behind lattice, as opposed to painting bars onto a wall.
  box(n,voidM,0,1.39,-.20,1.72,2.65,.14);
  gateArch(n,0,2.03,-.03,.83,.60,.28,sootStone,0);
  for(const j of [-1,1]){
   for(let k=0;k<4;k++)box(n,k%2?ribStone:sootStone,j*.94,.36+k*.49,.04,.22,.465,.37);
   box(n,ribStone,j*.93,.13,.06,.38,.20,.47);
   box(n,ribStone,j*.93,1.98,.06,.34,.19,.43);
  }
  for(let j=-3;j<=3;j++){
    cylinder(n,iron,j*.229,1.37,.10,.037,.040,2.49,0,0,8);
    if(j%2!==0)polyFinial(n,j*.229,2.64,.10);
  }
  for(const h of [.37,2.30]){box(n,iron,0,h,.14,1.71,.086,.08);for(let i=-3;i<=3;i++)box(n,ironEdge,i*.229,h,.195,.065,.065,.028,0,P/4);}
  // Wrought latch plate and handle.
  box(n,ironEdge,.74,1.26,.21,.17,.23,.060);
  ring(n,iron,.73,1.25,.268,.085,.074,.025);
  box(n,oldMortar,.73,1.22,.259,.042,.084,.025);
 }
 function dungeon(g,L){
   barrel(g,L,'dungeon');
   for(const s of [-1,1])for(let z=-L/2+1.25;z<L/2-.8;z+=2.38)prisonCell(g,s,z,z>2.1&&z<3.6?3.55:4.92);
   for(const end of [-1,1])vaultPortal(g,end*(L/2-.29));
 }
 // Authored dimensional continuous rocky wall with jagged seam planes:
 // unlike scattered boulders it reads as one geological mass. Broad
 // folded strata receive directional stage lights while pigment variation
 // preserves the depth on compact clients with one normal map.
 function rockWall(g,L,id,s){
  const ny=compact?12:18,nz=Math.ceil(L/(compact?.55:.38)),m=id==='boat'?dampRock:cliffRock;
  const pp=[],ii=[],uu=[],cc=[];
  const set=(r,k)=>{
   const y=4.98*r/ny,z=-L/2+.12+(L-.24)*k/nz;
   const ridge=Math.sin(z*.87+Math.sin(y*1.75)*1.12)*.31+Math.sin(z*2.39+y*.85)*.15;
   const strata=Math.sin(y*4.4+z*.38+Math.sin(z*.74))*.22+.085*Math.sin(y*13.1-z*.5);
   const bevel=(r===0||r===ny)?.09:0;
   const base=id==='cliff'?(s>0?4.82:4.90):(s>0?5.37:4.63);
   const slope=id==='cliff'&&s>0?-.35*Math.sin(P*y/5):-.23*Math.sin(P*y/5);
   const x=s*clamp(base+slope+ridge+strata+(rnd(r,k,s)-.5)*.20+bevel,id==='cliff'?(s>0?4.37:3.85):4.14,5.77);
   return[x,y,z];
  };
  for(let k=0;k<=nz;k++)for(let r=0;r<=ny;r++){
   const p=set(r,k),ridge=.5+.5*Math.sin(p[1]*4.4+p[2]*.38+Math.sin(p[2]*.74));
   pp.push(...p);uu.push(p[2]*.39,p[1]*.49);const a=.64+.23*ridge+.09*rnd(r,k,s);cc.push(a,a*(s>0?.98:1.02),a*(id==='boat'?1.08:1.02),1);
   if(k&&r){const A=(k-1)*(ny+1)+r-1,B=A+1,C=A+ny+1,D=C+1;ii.push(...(s>0?[A,C,B,B,C,D]:[A,B,C,B,D,C]));}
  }
  return raw(g,m,pp,ii,uu,cc);
 }
 function grotto(g,L,id){
   for(const s of [-1,1]){
    rockWall(g,L,id,s);
    // Angular, discontinuous outcrops partially embedded in the rock
    // shell instead of horizontal green pipes.
    for(let j=0;j<(id==='boat'?4:5);j++){
     const y=.48+j*.77,offset=(j*.618%1)*.81;
     for(let z=-L/2+.38+offset;z<L/2-.28;z+=1.15+.63*rnd(j,z,s)){
      if(rnd(j,z,4+s)<.26)continue;
      const base=id==='boat'?(s>0?5.21:4.68):(s>0?4.69:4.83),w=.21+.20*rnd(j,z,1),h=.11+.12*rnd(j,z,2),d=.77+.62*rnd(j,z,3),yy=y+.11*Math.sin(z*.93+j),xx=s*(base-.10-.16*rnd(j,z,6));
      const A=[xx+s*w*.5,yy-h*.5,z-d*.5],B=[xx-s*w*.53,yy-h*.24,z-d*.44],C=[xx-s*w*.46,yy+h*.09,z+d*.42],D=[xx+s*w*.5,yy+h*.52,z+d*.5],E=[xx+s*w*.40,yy+h*.63,z-d*.46],F=[xx-s*w*.32,yy+h*.30,z-d*.37],G=[xx-s*w*.39,yy+h*.43,z+d*.34],H=[xx+s*w*.45,yy-h*.36,z+d*.48],q=[[A,B,F,E],[B,C,G,F],[C,H,D,G],[E,F,G,D],[A,H,C,B]];
      quadMesh(g,j%3?(id==='boat'?dampRock:cliffRock):mossRock,q.map((p,k)=>({p,uv:p.map(q=>[q[2]*.45,q[1]*.65]),c:Array(4).fill(.65+.10*k)})));
     }
    }
    for(let z=-L/2+.65;z<L/2-.4;z+=1.85){
      const x=s*(4.81+.37*rnd(z,s)),len=.66+.91*rnd(z,2,s);
      taper(g,id==='boat'?dampRock:cliffRock,[[x,5.06,z],[x-s*.16,4.65,z+.15],[x-s*.32,5.05-len,z+.29]],[.28,.19,.008],12,.22);
      rockShape(g,mossRock,s*(4.06+.30*rnd(z,5,s)),.18,z+.21,.94,.39,1.03,rnd(z,6,s)*T);
    }
   }
   if(id==='boat'){
     // The cavern ceiling curves up across the route. No low rock
     // intrudes into the seated vehicle/camera envelope.
     const quads=[];let nx=compact?12:22,nz=Math.ceil(L/.84);
     const at=(i,j)=>{const a=i/nx*P,x=5.58*Math.cos(a),z=-L/2+.15+j*(L-.30)/nz;return[x,3.88+1.14*Math.sin(a)+.11*Math.sin(z*1.7+a*3),z];};
     for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const q=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)],tone=.56+.29*Math.sin(P*(i+.5)/nx)+.08*rnd(i,j);quads.push({p:q,uv:q.map(v=>[v[0]*.33,v[2]*.42]),c:Array(4).fill(tone)});}
     quadMesh(g,dampRock,quads);
     // A handful of dark, narrow mineral flow lines hint at the
     // reflected pool light on the carved cavern surface.
     for(let z=-L/2+1.05;z<L/2-.7;z+=2.3)taper(g,splash,[[5.14,.20,z],[5.06,.61,z+.10],[5.25,1.06,z-.05]],[.024,.018,.005],6,.08);
   }
 }
 function fortress(g,L,id){
  // Monumental approach arch around the existing route mask. Sides
  // remain in the stage wing; actual camera can see layered stone lips.
  const z=id==='vultures'?L/2-.68:L/2-.42,n=node('atelier-fortress-frame',g,0,0,z);
  // The existing main portal is already a custom detached voussoir
  // arch. Keep only the fortress piers here to avoid coplanar crossing rings.
  for(const s of [-1,1]){
   for(let k=0;k<7;k++)box(n,k%2?sootStone:ribStone,s*2.28,.18+k*.345,-.20,.49,.333,.64);
   box(n,ribStone,s*2.25,.14,-.18,.68,.22,.80);
   box(n,ribStone,s*2.24,2.54,-.20,.64,.29,.76);
   for(let j=0;j<9;j++)ashlar(n,j%3?sootStone:ribStone,s*3.03,.24+j*.445,-.10,.76,.43,.85,.025);
   for(let k=0;k<2;k++)box(n,ribStone,s*3.03,3.92+k*.20,-.08,.92+k*.12,.15,1.02);
   for(let j=0;j<3;j++)box(n,sootStone,s*3.03+(j-1)*.30,4.44,-.13,.21,.52,.72);
  }
 }
 return {station,barrel,dungeon,grotto,fortress,gateArch,curvedTrim,vaultPortal,portalArch};
}
