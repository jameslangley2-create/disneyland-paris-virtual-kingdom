// Original Victorian clockwork cabinet character. Four small articulated
// material-batched groups keep the room's animation cheap. No downloaded art,
// no humanoid avatar dressing-room rig, and no collision of its own.
export function buildEsmeralda(scene,root){
  const B=BABYLON,V=B.Vector3,C=B.Color3,TAU=Math.PI*2;
  const groups=[],meshes=[];
  function group(name){const g=new B.TransformNode("esmeralda-"+name,scene);g.parent=root;groups.push(g);return g;}
  const torso=group("body"),head=group("head"),left=group("left-hand"),right=group("right-hand");
  function material(name,hex,spec=.075,emit=0){
    const m=new B.StandardMaterial("esmeralda-"+name,scene);m.diffuseColor=C.FromHexString(hex);m.specularColor=new C(spec,spec,spec);m.specularPower=42;m.emissiveColor=m.diffuseColor.scale(emit);return m;
  }
  const plum=material("velvet","#54345e",.035,.12),burgundy=material("burgundy","#743b51",.043,.10),shadow=material("velvet-shadow","#352a48",.02,.12),
    satin=material("satin","#b16a79",.095,.08),linen=material("ivory","#e3cbb0",.045,.08),cream=material("lace","#e9d8b8",.04,.10),
    gold=material("antique-brass","#b88c4d",.27,.12),goldHi=material("embroidery","#e5bd72",.18,.12),gem=material("garnet","#853c66",.25,.14),
    skin=material("painted-porcelain","#c99b80",.055,.12),cheek=material("face-detail","#a86e63",.03,.09),lip=material("rose-lips","#985452",.035,.09),
    mouth=material("smile","#6c4340",.02,.10),ivory=material("eye-white","#e5d8bf",.04,.15),iris=material("hazel","#55776a",.07,.10),
    pupil=material("pupil","#273431",.045,.08),hair=material("chestnut","#4a2a27",.065,.10),hairHi=material("silver-strand","#947d71",.08,.10);
  const darkHair=material("shadow-hair","#362326",.04,.08);
  function put(mesh,g,m,x=0,y=0,z=0){mesh.parent=g;mesh.material=m;mesh.position.set(x,y,z);mesh.isPickable=true;return mesh;}
  function ell(g,name,m,x,y,z,wx,hy,dz,rx=0,rz=0,seg=12){
    const mesh=put(B.MeshBuilder.CreateSphere("esmeralda-"+name,{diameter:1,segments:Math.max(5,Math.floor(seg*.77))},scene),g,m,x,y,z);
    mesh.scaling.set(wx,hy,dz);mesh.rotation.set(rx,0,rz);return mesh;
  }
  function tube(g,name,m,points,r=.012){
    return put(B.MeshBuilder.CreateTube("esmeralda-"+name,{path:points.map(p=>new V(...p)),radius:r,tessellation:7,cap:B.Mesh.CAP_ALL},scene),g,m);
  }
  function curved(g,name,m,points,r=.012){
    const path=B.Curve3.CreateCatmullRomSpline(points.map(p=>new V(...p)),5,false).getPoints();
    return put(B.MeshBuilder.CreateTube("esmeralda-"+name,{path,radius:r,tessellation:7,cap:B.Mesh.CAP_ALL},scene),g,m);
  }
  function ring(g,name,m,x,y,z,r,thickness,rx=Math.PI/2){
    const mesh=put(B.MeshBuilder.CreateTorus("esmeralda-"+name,{diameter:r*2,thickness,tessellation:22},scene),g,m,x,y,z);mesh.rotation.x=rx;return mesh;
  }
  function shape(g,name,m,rows,cols,fn,colors=null){
    const p=[],ix=[],uv=[],normals=[],rgba=[];
    for(let i=0;i<=rows;i++)for(let j=0;j<cols;j++){
      const u=i/rows,v=j/cols,pt=fn(u,v);p.push(...pt);uv.push(v,u);if(colors)rgba.push(...colors(pt,u,v),1);
    }
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*cols+j,b=i*cols+(j+1)%cols,c=a+cols,d=b+cols;ix.push(a,b,c,b,d,c);}
    B.VertexData.ComputeNormals(p,ix,normals);const vd=new B.VertexData();Object.assign(vd,{positions:p,indices:ix,normals,uvs:uv});if(colors)vd.colors=rgba;
    const mesh=new B.Mesh("esmeralda-"+name,scene);vd.applyToMesh(mesh);return put(mesh,g,m);
  }
  const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,u)=>a+(b-a)*u;
  const gauss=(x,y,w,h)=>Math.exp(-((x/w)**2+(y/h)**2));
  function sample(profile,y){
    let i=0;while(i<profile.length-2&&y>profile[i+1][0])i++;
    const a=profile[i],b=profile[i+1],t=clamp((y-a[0])/(b[0]-a[0]));
    const before=profile[Math.max(0,i-1)],after=profile[Math.min(profile.length-1,i+2)];
    return a.slice(1).map((v,j)=>{j++;const d0=(b[j]-before[j])/(b[0]-before[0])*(b[0]-a[0]),d1=(after[j]-a[j])/(after[0]-a[0])*(b[0]-a[0]);return (2*t*t*t-3*t*t+1)*v+(t*t*t-2*t*t+t)*d0+(-2*t*t*t+3*t*t)*b[j]+(t*t*t-t*t)*d1;});
  }
  function loft(g,name,m,profile,rows=20,cols=30,detail=null,colors=null){
    return shape(g,name,m,rows,cols,(u,v)=>{const y=mix(profile[0][0],profile.at(-1)[0],u),[w,d,c=0]=sample(profile,y),a=v*TAU,x=w*Math.cos(a),z=c+d*Math.sin(a);return detail?detail(x,y,z,a):[x,y,z];},colors);
  }
  function star(g,name,m,x,y,z,r=.035){
    for(let i=0;i<4;i++){const a=i*Math.PI/4;const tip=[Math.cos(a)*r,Math.sin(a)*r];tube(g,name,m,[[x-tip[0],y-tip[1],z],[x+tip[0],y+tip[1],z]],.004);}
  }

  // Tailored torso and shawl: billowing sleeves, fitted Victorian burgundy
  // vest and raised embroidery. Cabinet hides the lower pedestal.
  loft(torso,"velvet-bodice",burgundy,[[1.25,.22,.17,0],[1.35,.325,.24,0],[1.63,.345,.245,.015],[1.88,.39,.255,.013],[2.05,.37,.225,.002],[2.17,.26,.17,0],[2.22,.13,.13,0]],24,36,
    (x,y,z,a)=>[x+.009*Math.cos(a*6)*gauss(x,y-1.6,.35,.23),y,z+.007*Math.cos(a*8)*gauss(x,y-1.55,.35,.26)],
    (p,u,v)=>{const n=1-.11*Math.cos(v*TAU)**8-.045*Math.sin(u*28+v*18)**2;return [n,n*.99,n];});
  loft(torso,"blouse",linen,[[1.90,.10,.245,.03],[2.04,.14,.219,.032],[2.16,.15,.15,.01],[2.22,.112,.12,0]],18,24);
  ell(torso,"neck",skin,0,2.225,.002,.20,.27,.19);
  // Draped shawl fabric close to the bodice; upper outline follows shoulders.
  for(const s of [-1,1]){
    ell(torso,"shoulder-puff",plum,s*.317,2.015,0,.37,.38,.37,0,s*.18);
    ell(torso,"sleeve",plum,s*.414,1.805,.075,.31,.42,.30,-.35,s*.12);
    ell(torso,"shawl-drape",plum,s*.235,1.986,.181,.32,.52,.18,0,-s*.38);
    curved(torso,"braided-shawl-edge",goldHi,[[s*.105,2.205,.121],[s*.185,2.12,.257],[s*.275,2.02,.287],[s*.315,1.82,.267],[s*.302,1.73,.245]],.012);
    curved(torso,"shawl-embroidered-accent",gold,[[s*.13,2.18,.16],[s*.215,2.08,.27],[s*.292,1.96,.288]],.007);
    // Art nouveau flower and curling leaf forms in antique thread.
    const cx=s*.21,cy=1.98,z=.287;
    for(let k=0;k<5;k++){const a=k*TAU/5;ell(torso,"petal",goldHi,cx+.033*Math.cos(a),cy+.033*Math.sin(a),z,.034,.016,.007,0,a,7);}
    ell(torso,"petal-center",gem,cx,cy,z+.008,.022,.022,.013,0,0,8);
    for(let j=0;j<3;j++){const yy=1.52+j*.105;ell(torso,"vest-braid",gold,s*.159,yy,.246,.074,.012,.012,0,s*.28,8);}
  }
  // Ivory ruffles, cameo, period brass clockwork medallion.
  for(let i=-3;i<=3;i++)ell(torso,"lace-petal",cream,i*.038,2.145-.010*Math.abs(i),.189+.006*(3-Math.abs(i)),.056,.095,.025,0,i*.17,8);
  ell(torso,"cameo",goldHi,0,2.085,.252,.108,.13,.033,0,0,12);
  ell(torso,"cameo-stone",gem,0,2.085,.273,.076,.093,.018,0,0,12);
  star(torso,"cameo-star",goldHi,0,2.085,.286,.024);
  for(let i=0;i<3;i++)ell(torso,"vest-button",goldHi,0,1.83-i*.15,.276,.038,.038,.019,0,0,8);
  curved(torso,"watch-chain",gold,[[.028,1.78,.274],[.09,1.66,.27],[.17,1.63,.26],[.23,1.71,.257]],.009);
  // Brass pivot rings at the sleeve seams hint at a mechanical figure.
  for(const s of [-1,1]){
    const seam=ring(torso,"sleeve-joint",gold,s*.429,1.68,.12,.105,.019,.25);seam.rotation.z=s*.14;
  }

  // Sculpt the painted automaton's head as a continuous surface. Nose,
  // cheekbones and brow are built into the shape rather than stuck-on balls.
  const skullProfile=[[-.34,.066,.072,.04],[-.305,.143,.127,.033],[-.225,.211,.178,.016],[-.13,.256,.212,.004],[-.035,.279,.229,-.003],
    [.065,.28,.232,-.01],[.16,.263,.221,-.024],[.25,.215,.194,-.032],[.318,.135,.12,-.036],[.347,.008,.012,-.038]];
  function depth(x,y){const [w,d,c]=sample(skullProfile,y),raw=c+d*Math.sqrt(Math.max(.003,1-(x/w)**2));return sculpt(x,y,raw);}
  function sculpt(x,y,z){
    const f=clamp((z+.03)/.20),u=Math.abs(x);
    return z+f*(.048*gauss(x,y-.013,.042,.104)+.053*gauss(x,y+.065,.055,.043)+.022*gauss(u-.048,y+.083,.028,.022)
      +.015*gauss(u-.163,y+.092,.073,.075)-.019*gauss(u-.116,y-.035,.061,.050)
      +.009*gauss(x,y+.214,.11,.070)-.007*gauss(u-.110,y+.17,.05,.038));
  }
  // Paint shallow, continuously tapered facial features onto the carved
  // surface, rather than raising the mouth or brows as thick tubes.
  function faceRibbon(name,mat,x0,x1,centre,width,offset=.003){
    const pos=[],idx=[],uv=[],norm=[];const n=28,m=4;
    for(let i=0;i<=n;i++){
      const t=i/n,x=mix(x0,x1,t),w=width(t),y=centre(t);
      for(let j=0;j<=m;j++){const v=j/m,yy=y+w*(v-.5);pos.push(x,yy,depth(x,yy)+offset+.0015*Math.sin(Math.PI*v));uv.push(t,v);}
    }
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+1,c=a+m+1,d=c+1;idx.push(a,c,b,b,c,d);}
    B.VertexData.ComputeNormals(pos,idx,norm);const vd=new B.VertexData();Object.assign(vd,{positions:pos,indices:idx,uvs:uv,normals:norm});const mesh=new B.Mesh("esmeralda-"+name,scene);vd.applyToMesh(mesh);mat.backFaceCulling=false;put(mesh,head,mat);return mesh;
  }
  loft(head,"sculpted-visage",skin,skullProfile,44,56,(x,y,z)=>[x,y,sculpt(x,y,z)],(p)=>{
    const [x,y,z]=p,u=Math.abs(x),front=clamp((z+.02)/.18),blush=gauss(u-.163,y+.094,.076,.068)*front,shadow=gauss(u-.13,y-.022,.068,.052)*front,
      age=gauss(u-.16,y+.18,.09,.04)*front;
    return [1-.027*shadow-.015*age,1-.11*blush-.064*shadow-.03*age,1-.10*blush-.056*shadow-.026*age];
  });
  for(const s of [-1,1]){
    ell(head,"ear",skin,s*.278,-.077,-.015,.086,.147,.065,0,-s*.08,10);
    ell(head,"ear-recess",cheek,s*.3,-.079,.012,.031,.074,.016,0,-s*.08,8);
    ell(head,"antique-stud",goldHi,s*.295,-.14,.018,.033,.035,.025,0,0,9);
    // Eye apertures seated against the cheek and brow; each upper lid is a
    // graceful thin painted line, not protruding cartoon eyes.
    const cx=s*.111,cy=.036,z=depth(cx,cy);
    ell(head,"eye",ivory,cx,cy,z-.004,.106,.055,.026,0,s*.095,12);
    ell(head,"iris",iris,cx,cy+.002,z+.010,.043,.048,.011,0,0,12);
    ell(head,"pupil",pupil,cx,cy+.002,z+.016,.022,.029,.008,0,0,10);
    ell(head,"catchlight",cream,cx-.007,cy+.013,z+.021,.009,.01,.005,0,0,6);
    curved(head,"lash",darkHair,[[cx-.052,cy,z],[cx-.029,cy+.024,z+.016],[cx+.009,cy+.027,z+.015],[cx+.049,cy+.006,z+.001]],.0054);
    curved(head,"lower-lid",cheek,[[cx-.047,cy-.001,z],[cx-.025,cy-.020,z+.009],[cx+.021,cy-.019,z+.008],[cx+.047,cy+.001,z]],.003);
    faceRibbon("brow",hair,s*.057,s*.185,t=>.103+.031*Math.sin(Math.PI*t)-.006*t,t=>.002+.015*Math.sin(Math.PI*t)**.65*(1-.48*t),.004);
    ell(head,"nostril",mouth,s*.034,-.094,depth(s*.034,-.094)+.0005,.013,.0045,.002,0,s*.19,6);
  }
  const smile=t=>-.182+.016*(2*t-1)**2;
  const taper=t=>Math.sin(Math.PI*t)**.7;
  faceRibbon("upper-lip",lip,-.076,.076,t=>smile(t)+.004+.006*taper(t),t=>.001+.013*taper(t),.003);
  faceRibbon("lower-lip",lip,-.074,.074,t=>smile(t)-.007*taper(t),t=>.001+.012*taper(t),.003);
  faceRibbon("smile",mouth,-.076,.076,smile,t=>.001+.003*taper(t),.004);
  // Pinned Victorian finger waves, coiled chignon and silver streaks.
  ell(head,"hair-back",hair,0,.106,-.11,.57,.52,.44,0,0,18);
  ell(head,"chignon",hair,0,-.015,-.275,.38,.34,.24,0,0,14);
  for(const s of [-1,1]){
    ell(head,"temple-curl",hair,s*.231,.132,-.023,.16,.31,.30,0,-s*.16,14);
    for(let i=0;i<5;i++){
      const t=i/4,points=[[s*(.02+t*.045),.317,-.02-t*.028],[s*(.10+t*.021),.279,.162-t*.026],[s*(.195+t*.01),.201,.165-t*.025],[s*.25,.055+t*.016,.055-t*.017],[s*.235,-.015,-.088-t*.017]];
      curved(head,"finger-wave",i===1?hairHi:hair,points,.026-i*.0018);
    }
    curved(head,"chignon-twist",hairHi,[[s*.14,.079,-.341],[s*.173,.015,-.375],[s*.11,-.080,-.374],[s*.025,-.125,-.344]],.013);
  }
  // Pearl-trimmed velvet coronet and a small filigree star, avoiding a
  // culturally coded fortune-teller costume. Reads as an antique automaton.
  const coronet=ell(head,"velvet-crown",plum,0,.286,-.027,.48,.11,.40,0,.08,14);
  curved(head,"crown-band",goldHi,[[-.21,.267,.075],[-.12,.302,.173],[0,.315,.185],[.12,.302,.173],[.21,.267,.075]],.013);
  for(let i=-2;i<=2;i++)ell(head,"crown-pearl",cream,i*.068,.326-.009*Math.abs(i),.177-.007*Math.abs(i),.024,.024,.024,0,0,8);
  ell(head,"center-ornament",gold,0,.333,.185,.075,.09,.022,0,0,10);
  star(head,"crown-star",goldHi,0,.337,.201,.024);

  // Open posed hands with individually softened carved fingers. Each group
  // pivots separately; sleeves stay fixed inside the cabinet.
  function hand(g,s){
    ell(g,"forearm",plum,0,-.01,.060,.205,.19,.38,-Math.PI/2,0,12);
    ell(g,"lace-cuff",cream,0,.035,.203,.216,.10,.13,0,0,10);
    for(let i=-1;i<=1;i++)ell(g,"cuff-scallop",linen,i*.055,.043,.255,.065,.061,.046,0,0,8);
    ell(g,"palm",skin,0,.035,.333,.157,.083,.19,0,s*.08,12);
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.036,len=[.12,.15,.148,.105][i];
      ell(g,"carved-finger",skin,x,.033-.003*i,.39+len/2,.035,.046,len,0,(i-1.5)*.07,9);
      ell(g,"carved-nail",cheek,x,.053-.003*i,.405+len,.022,.008,.028,0,0,7);
    }
    ell(g,"thumb",skin,-s*.083,.04,.33,.054,.054,.123,0,s*.36,9);
    const r=ring(g,"ring",goldHi,s*.019,.052,.445,.020,.009,Math.PI/2);
    ell(g,"ring-stone",gem,s*.019,.071,.445,.023,.012,.023,0,0,8);
  }
  hand(left,-1);hand(right,1);
  // Batch each group independently by material AND vertex format; vertices
  // retain their local coordinate systems for head / wrist pivots.
  for(const g of groups){
    const byMaterial=new Map();
    for(const m of g.getChildMeshes()){
      m.computeWorldMatrix(true);
      const key=m.material.uniqueId+":"+m.getVerticesDataKinds().sort().join(",");
      if(!byMaterial.has(key))byMaterial.set(key,[]);
      byMaterial.get(key).push(m);
    }
    for(const parts of byMaterial.values()){
      const mat=parts[0].material,batch=parts.length===1?parts[0]:B.Mesh.MergeMeshes(parts,true,true);
      if(!batch)throw Error("Esmeralda material batch failed");
      batch.name="esmeralda-batch-"+g.name+"-"+mat.name;batch.parent=g;batch.material=mat;batch.isPickable=true;meshes.push(batch);
    }
  }
  head.position.set(0,2.58,0);
  left.position.set(-.32,1.69,.14);left.rotation.y=-.20;
  right.position.set(.32,1.69,.14);right.rotation.y=.22;
  let age=0;
  function update(dt,toward=0,reduceMotion=false,talking=false){
    if(reduceMotion){head.rotation.set(0,0,0);left.rotation.set(0,-.20,0);right.rotation.set(0,.22,0);return;}
    age+=Math.min(.10,Math.max(0,dt||0));const sway=Math.sin(age*.66);
    // Small, slow, slightly clocklike gestures, limited within cabinet glass.
    const aim=talking?0:Math.max(-.18,Math.min(.18,toward*.4));
    head.rotation.y+=(aim+.035*sway-head.rotation.y)*Math.min(1,dt*2.2);
    head.rotation.x=.033*Math.sin(age*.83)+(talking?-.02:0);head.rotation.z=.018*Math.sin(age*.55);
    left.rotation.x=.045*Math.sin(age*1.1);right.rotation.x=.06*Math.sin(age*.75+.6);
    left.rotation.z=-.017*Math.sin(age*.66);right.rotation.z=.019*Math.sin(age*.66);
  }
  return {meshes,update,head,left,right};
}
