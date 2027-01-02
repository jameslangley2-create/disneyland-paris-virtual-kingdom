// Castle Fireworks: original, bespoke Babylon rooftop room. Every tower,
// stair, tile, portal, rail and balcony is authored here as actual 3D geometry.
// The fixed camera follows the classic isometric game-room staging; it is
// deliberately independent of the park engine and of the fireworks rules.
export function createFireworksLobbyScene(canvas){
 const B=globalThis.BABYLON;
 if(!B||!canvas||!B.Engine.isSupported())return null;
 let engine,scene,disposed=false,readyResolve;
 const ready=new Promise(r=>readyResolve=r);
 try{
  engine=new B.Engine(canvas,true,{preserveDrawingBuffer:true,stencil:false,antialias:true,adaptToDeviceRatio:false,premultipliedAlpha:false});
  const compact=globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches;
  // Render in physical pixels up to a conservative lobby-specific fill budget.
  // The old coarse-pointer 1.28 scale rendered at only 78% of CSS pixels,
  // then the phone enlarged that low-resolution buffer by up to 3×.
  const pixelBudget=compact?1100000:2300000; let resolutionDensity=0;
  function resizeResolution(){
   const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
   const ratio=Math.max(1,globalThis.devicePixelRatio||1);
   const density=Math.min(ratio,compact?1.75:1.8,Math.sqrt(pixelBudget/(w*h)));
   if(Math.abs(density-resolutionDensity)>.015){resolutionDensity=density;engine.setHardwareScalingLevel(1/density);}
  }
  resizeResolution();
  scene=new B.Scene(engine);scene.clearColor=new B.Color4(.026,.020,.104,1);
  scene.ambientColor=new B.Color3(.075,.065,.13);
  const V=B.Vector3,M=B.MeshBuilder,Q=B.Quaternion,root=new B.TransformNode('fireworks-rooftop-original-model',scene);
  const paint=new Map(),parts=new Map();
  const rand=(()=>{let k=763398;return()=>{k=Math.imul(k,1664525)+1013904223|0;return(k>>>0)/4294967296;};})();
  function texture(name,size,draw){const t=new B.DynamicTexture('fw-lobby-'+name,{width:size,height:size},scene,true),c=t.getContext();draw(c,size);t.update();return t;}
  function material(k,col,{spec=.10,em=0,texture:tex}={}){const m=new B.StandardMaterial('fw-lobby-'+k,scene);m.diffuseColor=B.Color3.FromHexString(col);m.specularColor.set(spec,spec*.94,spec*.83);m.specularPower=42;if(tex)m.diffuseTexture=tex;if(em)m.emissiveColor=m.diffuseColor.scale(em);paint.set(k,m);return m;}
  const stoneTexture=texture('limestone',512,(c,n)=>{c.fillStyle='#777681';c.fillRect(0,0,n,n);for(let j=0;j<8;j++)for(let i=-1;i<7;i++){const x=i*96+j%2*48,y=j*64;const g=c.createLinearGradient(x,y,x+80,y+64);g.addColorStop(0,'#ece4d4');g.addColorStop(.28,'#ccc7bf');g.addColorStop(1,'#9c9baa');c.fillStyle=g;c.fillRect(x+2,y+2,92,60);c.fillStyle='#e6e1d2';c.fillRect(x+3,y+3,89,2);c.fillStyle='#666879';c.fillRect(x+4,y+60,88,2);}for(let i=0;i<4400;i++){const a=.03+rand()*.11;c.fillStyle=i%2?'rgba(62,54,76,'+a+')':'rgba(255,248,231,'+a+')';c.fillRect(rand()*n,rand()*n,1+rand()*3,1+rand()*3);}});
  const stucco=texture('pink-stucco',512,(c,n)=>{
    const g=c.createLinearGradient(0,0,n,0);
    [[0,'#777eac'],[.18,'#aa88ad'],[.39,'#a38caf'],[.53,'#6d719f'],[.64,'#ae88a8'],[.73,'#f1bbb9'],[.82,'#e5a8b6'],[.92,'#9b83ae'],[1,'#777eac']].forEach(([t,col])=>g.addColorStop(t,col));c.fillStyle=g;c.fillRect(0,0,n,n);
    const v=c.createLinearGradient(0,0,0,n);v.addColorStop(0,'rgba(243,201,197,.12)');v.addColorStop(.18,'rgba(255,221,192,.06)');v.addColorStop(.56,'rgba(31,38,90,.03)');v.addColorStop(1,'rgba(21,27,67,.38)');c.fillStyle=v;c.fillRect(0,0,n,n);
    for(let i=0;i<7000;i++){const a=.02+rand()*.10;c.fillStyle=i%2?'rgba(62,44,83,'+a+')':'rgba(255,242,215,'+a+')';c.fillRect(rand()*n,rand()*n,.4+rand()*1.8,.5+rand()*4);}
    for(let i=0;i<180;i++){const x=rand()*n,y=rand()*n,l=6+rand()*35;const drip=c.createLinearGradient(x,y,x,y+l);drip.addColorStop(0,'rgba(48,35,67,.075)');drip.addColorStop(1,'rgba(48,35,67,0)');c.strokeStyle=drip;c.lineWidth=.8;c.beginPath();c.moveTo(x,y);c.lineTo(x+(rand()-.5)*5,y+l);c.stroke();}
  });
  stucco.wrapU=B.Texture.WRAP_ADDRESSMODE;stucco.wrapV=B.Texture.CLAMP_ADDRESSMODE;
  const slate=texture('teal-slate',512,(c,n)=>{c.fillStyle='#354e65';c.fillRect(0,0,n,n);for(let j=0;j<16;j++)for(let i=-1;i<14;i++){const w=45,h=32,x=i*w+j%2*w/2,y=j*h;const g=c.createLinearGradient(x,y,x+5,y+h);g.addColorStop(0,'#7096a7');g.addColorStop(.25,['#9abbc6','#7faebd','#90b5c2','#a4bdc6'][(i+j*7+56)%4]);g.addColorStop(.81,'#7299ac');g.addColorStop(1,'#476d80');c.beginPath();c.moveTo(x+1,y+1);c.lineTo(x+w-1,y+1);c.lineTo(x+w-1,y+h-5);c.quadraticCurveTo(x+w/2,y+h+4,x+1,y+h-5);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle='#294555';c.lineWidth=1.5;c.stroke();c.fillStyle='#b2cddd';c.fillRect(x+3,y+2,w-6,1.5);}});
  const goldSlate=texture('golden-spire-shingles',256,(c,n)=>{c.fillStyle='#765629';c.fillRect(0,0,n,n);for(let j=0;j<12;j++)for(let i=-1;i<12;i++){const w=25,h=22,x=i*w+j%2*w/2,y=j*h,g=c.createLinearGradient(x,y,x+5,y+h);g.addColorStop(0,'#ffd776');g.addColorStop(.30,'#e6b24f');g.addColorStop(.72,'#bd8c32');g.addColorStop(1,'#89612d');c.fillStyle=g;c.beginPath();c.moveTo(x+1,y+1);c.lineTo(x+w-1,y+1);c.lineTo(x+w-1,y+h-4);c.quadraticCurveTo(x+w/2,y+h+3,x+1,y+h-4);c.closePath();c.fill();c.strokeStyle='#9a692c';c.lineWidth=.8;c.stroke();}});
  const pavement=texture('terrace-paving',1024,(c,n)=>{
    c.fillStyle='#72778c';c.fillRect(0,0,n,n);c.save();c.translate(n/2,n/2);c.scale(n/19,n/13.16);c.rotate(Math.PI/4);
    const h=.52,colors=['#c5c7b5','#d4d1b6','#b9c1b9','#d0c9b7','#abb3b0','#c9c5be','#b9bbb2'];
    for(let y=-15;y<15;y+=h)for(let x=-15;x<15;x+=h){const k=Math.floor(rand()*colors.length),tint=colors[k];const g=c.createLinearGradient(x,y,x+h,y+h);g.addColorStop(0,'#e2d9bf');g.addColorStop(.22,tint);g.addColorStop(1,'#969daa');c.fillStyle=g;c.fillRect(x+.010,y+.010,h-.020,h-.020);c.fillStyle='#e2dfd2';c.fillRect(x+.018,y+.018,h-.036,.012);c.fillStyle='#848a95';c.fillRect(x+.020,y+h-.030,h-.040,.012);c.fillStyle='rgba(64,67,91,.14)';c.fillRect(x+h-.027,y+.027,.011,h-.054);}
    c.restore();
    for(let i=0;i<13500;i++){const x=rand()*n,y=rand()*n;c.fillStyle=i%2?'rgba(42,46,76,.075)':'rgba(255,244,213,.14)';c.fillRect(x,y,.45+rand()*2.4,.4+rand()*1.7);}
    const film=c.createLinearGradient(0,0,0,n);film.addColorStop(0,'#858abb');film.addColorStop(.25,'#8b91ba');film.addColorStop(.58,'#d5d4b1');film.addColorStop(1,'#b4c5bc');c.globalCompositeOperation='multiply';c.fillStyle=film;c.fillRect(0,0,n,n);
    for(const [X,Y,R,C] of [[.11,.38,.27,'rgba(61,59,117,.44)'],[.90,.35,.25,'rgba(42,43,97,.45)'],[.5,.02,.30,'rgba(65,57,120,.24)'],[.04,.87,.21,'rgba(54,61,89,.29)'],[.95,.87,.21,'rgba(54,61,89,.29)']]){const g=c.createRadialGradient(n*X,n*Y,1,n*X,n*Y,n*R);g.addColorStop(0,C);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,n,n);}
    c.globalCompositeOperation='screen';for(const [X,Y,R] of [[.18,.55,.23],[.82,.55,.22],[.31,.89,.18],[.69,.89,.18],[.54,.34,.14]]){const g=c.createRadialGradient(n*X,n*Y,1,n*X,n*Y,n*R);g.addColorStop(0,'rgba(253,221,131,.45)');g.addColorStop(.42,'rgba(227,209,130,.15)');g.addColorStop(1,'rgba(255,217,137,0)');c.fillStyle=g;c.fillRect(0,0,n,n);}c.globalCompositeOperation='source-over';
  });
  // The medallion is still physical radial stone; a coherent world UV
  // maps the same softly painted moon/brass light across every segment.
  const mosaicTex=texture('mosaic-marble',512,(c,n)=>{
    const base=c.createRadialGradient(n*.38,n*.70,4,n*.38,n*.70,n*.90);
    [[0,'#fbefcf'],[.22,'#eae1d2'],[.53,'#ccd5dc'],[.77,'#a3b5d3'],[1,'#91a3c9']].forEach(([t,k])=>base.addColorStop(t,k));c.fillStyle=base;c.fillRect(0,0,n,n);
    for(let i=0;i<4200;i++){const x=rand()*n,y=rand()*n;c.fillStyle=i%2?'rgba(62,65,103,.065)':'rgba(255,255,244,.15)';c.fillRect(x,y,.6+rand()*2.1,.5+rand()*2);}
    for(let j=0;j<42;j++){c.beginPath();const x=rand()*n,y=rand()*n;c.moveTo(x,y);c.bezierCurveTo(x+29,y+6,x+50,y-24,x+105,y+9);c.strokeStyle='rgba(102,117,147,.08)';c.lineWidth=.5+rand()*1.5;c.stroke();}
  });
  const portalTex=texture('portal-glass',512,(c,n)=>{c.fillStyle='#18112e';c.fillRect(0,0,n,n);const g=c.createRadialGradient(n*.5,n*.20,n*.03,n*.5,n*.20,n*.69);g.addColorStop(0,'#d5b6ff');g.addColorStop(.22,'#905cff');g.addColorStop(.48,'#5331a1');g.addColorStop(.78,'#271747');g.addColorStop(1,'#171328');c.fillStyle=g;c.fillRect(0,0,n,n);for(let j=0;j<6;j++)for(let i=0;i<6;i++){c.strokeStyle='rgba(19,9,53,.27)';c.lineWidth=2;c.strokeRect(i*n/6,j*n/6,n/6,n/6);}for(let i=0;i<28;i++){const x=rand()*n,y=n*(.40+rand()*.57),r=1+rand()*2.6;c.fillStyle='rgba(235,196,255,.26)';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}});
  material('pink','#efadbb',{texture:stucco});material('pinkLight','#f0bcc5',{texture:stucco});
  material('towerBase','#8f8ca2',{texture:stoneTexture});material('stone','#b8b8c8',{texture:stoneTexture});
  material('cream','#e0d7bc',{texture:stoneTexture});material('limestone','#b1a9bb',{texture:stoneTexture});
  material('mortar','#706a90');material('teal','#3a91af',{texture:slate,spec:.29});material('tealDark','#326f88',{texture:slate,spec:.18});
  material('goldRoof','#fff1b3',{texture:goldSlate,spec:.8});material('goldRoofDark','#cfa44c',{texture:goldSlate,spec:.38});material('coolStone','#7b8eb1',{texture:stoneTexture,spec:.16});material('coolTrim','#a3b8ce',{spec:.20});material('stairStone','#536b93',{texture:stoneTexture,spec:.14});material('stairTrim','#6d89b3',{spec:.14});material('roofEdge','#4798a3',{spec:.30});material('gold','#e2b64c',{spec:1.0});material('goldLight','#f9d867',{spec:.8,em:.05});
  material('goldDark','#957038',{spec:.53});material('iron','#383653');material('shadow','#1c2248');material('doorDark','#1d2347');
  const portal=material('violet','#7771bb',{em:.22,spec:.2,texture:portalTex});portal.emissiveTexture=portalTex;portal.emissiveColor=new B.Color3(.30,.22,.48);material('lavender','#9a87e1',{em:.24});material('violetLight','#d7baff',{em:.56});
  material('ivoryTile','#fff0cf',{spec:.20,em:.10,texture:mosaicTex});material('lilacTile','#abb6df',{spec:.18,em:.065,texture:mosaicTex});material('periwinkleTile','#7e8fc8',{spec:.16,em:.065,texture:mosaicTex});
  material('paleTile','#c6d1df',{spec:.16,em:.065,texture:mosaicTex});material('blueTile','#5c75b5',{spec:.16,em:.065,texture:mosaicTex});material('grout','#777a96');material('step','#536589',{spec:.07});material('stepTread','#859dc1',{spec:.12});material('stepNose','#a6b7cf',{spec:.18});
  material('deck','#d4dbe0',{texture:pavement,spec:.12,em:.045});material('wood','#71533f',{spec:.12});material('barrelHoop','#554450',{spec:.22});
  material('roseDark','#9c5779');material('crystal','#eccaff',{spec:.64,em:.54});
  function add(o,k,x=0,y=0,z=0){o.parent=root;o.position.set(x,y,z);o.material=paint.get(k);o.isPickable=false;o.receiveShadows=true;if(!parts.has(k))parts.set(k,[]);parts.get(k).push(o);return o;}
  function box(k,x,y,z,w,h,d,rot=0){const m=add(M.CreateBox(k,{width:w,height:h,depth:d},scene),k,x,y,z);m.rotation.y=rot;return m;}
  function cyl(k,x,y,z,r,h,top=r,n=24){return add(M.CreateCylinder(k,{diameterBottom:2*r,diameterTop:2*top,height:h,tessellation:n},scene),k,x,y,z);}
  function sphere(k,x,y,z,r,ry=r){const m=add(M.CreateSphere(k,{diameter:2*r,segments:compact?5:8},scene),k,x,y,z);m.scaling.y=ry/r;return m;}
  function line(k,a,b,r,n=8){const P=V.FromArray(a),D=V.FromArray(b).subtract(P),L=D.length();if(L<.00001)return;const m=cyl(k,...P.add(D.scale(.5)).asArray(),r,L,r,n);m.rotationQuaternion=Q.FromUnitVectorsToRef(V.Up(),D.normalize(),new Q());return m;}
  function mesh(k,positions,indices,uvs){const vd=new B.VertexData();vd.positions=positions;vd.indices=indices;vd.uvs=uvs;vd.normals=[];B.VertexData.ComputeNormals(positions,indices,vd.normals);const m=new B.Mesh(k,scene);vd.applyToMesh(m);return add(m,k);}
  // Original turned profiles, used for curved turrets, finials and balusters.
  function profile(k,x,z,rows,n=compact?24:36,uRep=4,vRep=3){const p=[],ix=[],uv=[];for(let j=0;j<rows.length;j++){const [y,r]=rows[j];for(let i=0;i<=n;i++){const a=2*Math.PI*i/n;p.push(x+r*Math.cos(a),y,z+r*Math.sin(a));uv.push(i/n*uRep,(y-rows[0][0])/(rows[rows.length-1][0]-rows[0][0]||1)*vRep);}}for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;ix.push(a,a+1,b,b,a+1,b+1);}return mesh(k,p,ix,uv);}
  function openTowerProfile(k,x,z,rows,entry,n=compact?32:44){
    const y0=entry.y,y1=entry.y+entry.h,sy=y0+entry.h*.55,spr=entry.h*.45;
    const levels=[...rows.map(q=>q[0]),y0-.014,y0,y1,y1+.014,sy];
    for(let q=1;q<22;q++)levels.push(y0+entry.h*q/22);
    const ys=[...new Set(levels)].filter(v=>v>=rows[0][0]&&v<=rows.at(-1)[0]).sort((a,b)=>a-b);
    const radiusAt=y=>{for(let i=1;i<rows.length;i++){const [Y,R]=rows[i],[a,r]=rows[i-1];if(y<=Y)return r+(R-r)*(y-a)/(Y-a||1);}return rows.at(-1)[1];};
    const P=[],I=[],UV=[],N=[],front=Math.PI*1.5,minY=ys[0],spanY=ys.at(-1)-minY;
    for(let j=0;j<ys.length;j++){
      const Y=ys[j],R=radiusAt(Y),aY=ys[Math.max(0,j-1)],bY=ys[Math.min(ys.length-1,j+1)],slope=(radiusAt(bY)-radiusAt(aY))/(bY-aY||1),len=Math.hypot(1,slope);
      let half=0;
      if(Y>=y0&&Y<y1){const u=Y<=sy?1:1-Math.pow((Y-sy)/spr,1/.67);half=Math.asin(Math.min(.9,(entry.w*.5+.022)*Math.max(0,u)/R));}
      for(let i=0;i<=n;i++){const a=front+half+(Math.PI*2-2*half)*i/n;P.push(x+R*Math.cos(a),Y,z+R*Math.sin(a));UV.push(a/(Math.PI*2),(Y-minY)/spanY);N.push(Math.cos(a)/len,-slope/len,Math.sin(a)/len);}
    }
    for(let j=0;j<ys.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;I.push(a,a+1,b,b,a+1,b+1);}
    const m=mesh(k,P,I,UV);m.setVerticesData(B.VertexBuffer.NormalKind,N);return m;
  }
  function ring(k,x,y,z,r,h=.12){return cyl(k,x,y,z,r,h,r,compact?24:36);}
  function arc(k,x,z,y0,r,from=0,to=Math.PI*2,width=.06,n=32){for(let i=0;i<n;i++){const a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n;line(k,[x+r*Math.cos(a),y0,z+r*Math.sin(a)],[x+r*Math.cos(b),y0,z+r*Math.sin(b)],width,6);}}
  function wedge(k,x,y,z,r0,r1,a0,a1){const p=[],uv=[],ix=[],n=Math.max(3,Math.ceil(Math.abs(a1-a0)*15));for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;for(const r of [r0,r1]){p.push(x+r*Math.cos(a),y,z+r*Math.sin(a));uv.push((r*Math.cos(a)/4.53+1)/2,(r*Math.sin(a)/4.53+1)/2);}}for(let i=0;i<n;i++){const j=i*2;ix.push(j,j+1,j+2,j+1,j+3,j+2);}return mesh(k,p,ix,uv);}
  // The terrace stands above Fantasyland, much like the old rooftop room:
  // an open elevated stone bridge with a generous circular mosaic landing.
  box('towerBase',0,-.15,-1.75,19.1,.95,13.3);
  box('cream',0,.32,-1.75,19.20,.18,13.35);
  const ground=M.CreateGround('fw-original-diagonal-tile-terrace',{width:19,height:13.16},scene);ground.parent=root;ground.position.set(0,.428,-1.75);ground.material=paint.get('deck');ground.isPickable=false;ground.receiveShadows=true;const deckTex=paint.get('deck').diffuseTexture;deckTex.uScale=1;deckTex.vScale=1;
  // Crowned raised circular terrace. Radial masonry is genuinely modeled
  // using separate wedge tessellation, an original flower compass design.
  const mx=.15,mz=.45,mr=4.53;
  profile('coolStone',mx,mz,[[.245,mr+.12],[.305,mr+.17],[.355,mr+.17],[.415,mr+.12],[.475,mr+.13],[.545,mr+.08],[.605,mr+.045]],64,3,1);ring('coolTrim',mx,.58,mz,mr+.075,.058);ring('goldDark',mx,.50,mz,mr+.13,.031);
  cyl('grout',mx,.624,mz,mr,.06,mr,64);
  for(let i=0;i<44;i++){const a=i*Math.PI*2/44,b=(i+1)*Math.PI*2/44;wedge(i%2?'paleTile':'lilacTile',mx,.660,mz,4.00,4.38,a+.009,b-.009);wedge('coolTrim',mx,.667,mz,4.37,4.435,a+.014,b-.014);}
  for(let i=0;i<16;i++){const a=i*Math.PI/8,b=(i+1)*Math.PI/8;wedge(i%2?'lilacTile':'periwinkleTile',mx,.660,mz,1.05,4.00,a+.005,b-.005);}
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4+.04;
   // A pointed, stretched petal with angled shoulders and a narrow root.
   const shape=[[2.45,0],[.91,0],[1.63,-.42],[2.49,-.68],[3.37,-.42],[3.96,0],[3.37,.42],[2.49,.68],[1.63,.42]];
   const positions=[],uv=[],ix=[];for(let q=1;q<shape.length;q++)ix.push(0,q,q===shape.length-1?1:q+1);
   for(const [R,T] of shape){const xx=mx+Math.cos(a)*R-Math.sin(a)*T,zz=mz+Math.sin(a)*R+Math.cos(a)*T;positions.push(xx,.672,zz);uv.push((xx-mx)/9.06+.5,(zz-mz)/9.06+.5);}
   mesh('ivoryTile',positions,ix,uv);
   const inner=[[.92,0],[1.78,-.17],[2.38,0],[1.78,.17]],P=[],U=[];for(const [R,T] of inner){P.push(mx+Math.cos(a+.3927)*R-Math.sin(a+.3927)*T,.676,mz+Math.sin(a+.3927)*R+Math.cos(a+.3927)*T);U.push((Math.cos(a+.3927)*R-Math.sin(a+.3927)*T)/9.06+.5,(Math.sin(a+.3927)*R+Math.cos(a+.3927)*T)/9.06+.5);}mesh('paleTile',P,[0,1,2,0,2,3],U);
  }
  for(let i=0;i<12;i++)wedge(i%2?'blueTile':'periwinkleTile',mx,.674,mz,.50,1.07,i*Math.PI/6+.008,(i+1)*Math.PI/6-.008);
  cyl('blueTile',mx,.680,mz,.46,.024,.46,40);for(let i=0;i<12;i++)wedge(i%2?'periwinkleTile':'blueTile',mx,.696,mz,.06,.425,i*Math.PI/6+.016,(i+1)*Math.PI/6-.016);
  arc('grout',mx,mz,.698,.49,0,Math.PI*2,.014,40);
  arc('grout',mx,mz,.686,2.25,0,Math.PI*2,.013,50);
  arc('grout',mx,mz,.685,3.98,0,Math.PI*2,.018,64);
  arc('goldDark',mx,mz,.663,4.46,0,Math.PI*2,.035,64);
  arc('grout',mx,mz,.682,1.08,0,Math.PI*2,.025,32);
  // The layered coping and alternating radial stones read clearly from the
  // fixed upward framing; gold caps accent the original Victorian rail.
  function post(x,z,y=.6,large=false){const r=large?.22:.15;box('goldDark',x,y+.055,z,r*2.9,.11,r*2.9);box('gold',x,y+.155,z,r*2.5,.09,r*2.5);profile('gold',x,z,[[y+.20,r*1.12],[y+.29,r*1.05],[y+.36,r*.70],[y+.83,r*.68],[y+.91,r*.88],[y+.99,r*1.24],[y+1.07,r*1.22]],12);box('goldDark',x,y+.91,z,r*2.25,.065,r*2.25);ring('goldLight',x,y+1.055,z,r*1.27,.065);sphere('goldLight',x,y+1.21,z,r*1.08);ring('goldDark',x,y+.32,z,r*.84,.05);}
  function rail(coords,y=.6){for(let i=0;i<coords.length-1;i++){const [x,z]=coords[i],[X,Z]=coords[i+1],D=Math.hypot(X-x,Z-z);line('goldDark',[x,y+.16,z],[X,y+.16,Z],.06);line('goldLight',[x,y+1.00,z],[X,y+1.00,Z],.085);line('gold',[x,y+.88,z],[X,y+.88,Z],.043);for(let j=1;j<Math.ceil(D/.45);j++){const a=j/Math.ceil(D/.45),px=x+(X-x)*a,pz=z+(Z-z)*a;profile('gold',px,pz,[[y+.17,.042],[y+.29,.08],[y+.48,.056],[y+.58,.073],[y+.66,.04],[y+.87,.055]],8);}}for(const [x,z] of coords)post(x,z,y,true);}
  // Gold railing behind the mosaic, with a scenic central vista onto sky.
  const back=[];for(let j=0;j<=9;j++){const a=.10+j*(1.83-.10)/9;back.push([mx+4.62*Math.cos(a),mz+4.62*Math.sin(a)]);}rail(back,.63);
  // A real entrance-wide gap into stair 1, rather than a railing
  // cutting across its lower landing. The shortened mosaic rail also
  // leaves the upper-right stair route open.
  rail([[-9.26,-2.1],[-8.75,-2.1]],.45);
  rail([[-5.80,-2.1],[-5.70,-2.75]],.45);
  rail([[5.65,-1.8],[7.55,-1.8],[9.3,-1.8]],.45);
  rail([[-9.27,-7.92],[-6.5,-7.92],[-3.20,-7.92]],.45);rail([[3.18,-7.92],[6.5,-7.92],[9.28,-7.92]],.45);
  post(-5.80,-1.82,.45,true);post(5.2,-1.40,.45,true);
  // Three Gothic castle tower stairs and portals on the left. The cylindrical
  // tower faces are sculpted and capped with separately layered slate tiles.
  function roof(x,z,y,r,h,accent=false){
   const golden=accent==='gold',bell=accent==='bell',dark=accent===true;
   const roofMat=golden?'goldRoof':dark?'tealDark':'teal',courseMat=golden?'goldRoofDark':'roofEdge';
   const rad=t=>r*(bell?Math.pow(1-t,.47):(.15*(1-t)+.83*Math.pow(1-t,.73)))+.048;
   const rows=[[y-.17,r*1.13],[y-.03,r*1.20],[y+.10,r*1.19],[y+.22,r*1.075],[y+.34,rad(0)]];
   // Sculpted banked shingle courses rather than loose wire rings.
   const courses=bell?8:(compact?15:19);
   for(let j=1;j<=courses;j++){const t=j/courses,prev=(j-.23)/courses,Y=y+.34+t*h;
     rows.push([y+.34+prev*h,rad(prev)+.032*Math.sin(Math.PI*prev)],[Y,rad(t)+.028*(1-t)]);
   }
   profile(roofMat,x,z,rows,compact?40:52,1.9,1.45);
   // Each scallop is a tiny part of one grouped, real 3D shingle skin.
   // The alternating tips follow the cone radius and cast their own relief;
   // far fewer vertices than the original per-course cylinder-wire arcs.
   const tileGroups=new Map();
   for(let j=0;j<courses-2;j++){
     const t0=j/courses,t1=(j+1)/courses,n=Math.max(8,Math.round((compact?18:24)*(1-t0*.60)));
     for(let i=0;i<n;i++){
       const key=golden?((i+j)%4===0?'goldRoofDark':'goldRoof'):((i+j)%4===0?'tealDark':roofMat);
       let group=tileGroups.get(key);if(!group){group={P:[],UV:[],IX:[]};tileGroups.set(key,group);}
       const a0=(i+(j%2)*.5)*Math.PI*2/n,delta=Math.PI*2/n,base=group.P.length/3;
       for(const [u,v] of [[.025,0],[.50,-.025],[.975,0],[.025,1],[.50,1],[.975,1]]){
         const a=a0+delta*u,t=Math.max(0,t0+(t1-t0)*v),R=rad(t)+.037+(v<=0?.028:0);
         group.P.push(x+R*Math.cos(a),y+.34+t*h,z+R*Math.sin(a));group.UV.push(u,Math.min(1,Math.max(0,v)));
       }
       group.IX.push(base,base+1,base+3,base+1,base+4,base+3,base+1,base+2,base+4,base+2,base+5,base+4);
     }
   }
   for(const [k,d] of tileGroups)mesh(k,d.P,d.IX,d.UV);

   ring(courseMat,x,y+.055,z,r*1.19,.105);ring('gold',x,y+.175,z,r*1.105,.095);
   ring(golden?'goldDark':'tealDark',x,y-.105,z,r*1.16,.10);ring('goldDark',x,y-.19,z,r*1.095,.075);
   for(let j=0;j<(golden?8:6);j++){const a=j*Math.PI*2/(golden?8:6);for(let i=0;i<8;i++){const t=i/8,u=(i+1)/8,A=rad(t)+.081,C=rad(u)+.081;line(golden?'goldLight':(j===0||j===4)?'gold':'roofEdge',[x+Math.cos(a)*A,y+.345+t*h,z+Math.sin(a)*A],[x+Math.cos(a)*C,y+.345+u*h,z+Math.sin(a)*C],golden?.020:.025,5);}}
   const fin=y+.35+h,scale=bell?.62:golden?.85:1;
   profile('gold',x,z,[[fin-.05,.15*scale],[fin+.08,.16*scale],[fin+.16,.095*scale],[fin+.27,.08*scale],[fin+.32,.19*scale],[fin+.48,.13*scale],[fin+.69,.019*scale]],16);sphere('goldLight',x,fin+.345,z,.115*scale,.145*scale);
   for(let j=0;j<12;j++){const a=j*Math.PI/6,X=x+r*1.14*Math.cos(a),Z=z+r*1.14*Math.sin(a);box(j%3?'tealDark':'gold',X,y-.06,Z,.115,.135,.075,a+Math.PI/2);}
  }
  function windowArch(x,z,y,w,h,face='violet',depth=0){
   // The polygon plane faces the viewing camera, with real carved border
   // voussoirs and stained-glass treatment recessed between stone mullions.
   const left=x-w/2,right=x+w/2,sy=y+h*.55,spr=h*.45,arch=a=>Math.pow(1-Math.abs(Math.cos(a)),.67);
   const outline=[[left,y],[right,y],[right,sy]];
   for(let i=1;i<=18;i++){const a=i*Math.PI/18;outline.push([x+w/2*Math.cos(a),sy+spr*arch(a)]);}
   outline.push([left,y]);
   const P=[],UV=[],IX=[];for(const [X,Y] of outline){P.push(X,Y,z+depth);UV.push((X-left)/w,1-(Y-y)/h);}for(let j=1;j<outline.length-1;j++)IX.push(0,j,j+1);
   const m=mesh(face,P,IX,UV);m.material.backFaceCulling=false;
   if(depth>0){
     const Q=[],QI=[],QU=[];
     for(let i=0;i<outline.length-1;i++){const [a,b]=outline[i],[A,BY]=outline[i+1],q=Q.length/3;
       Q.push(a,b,z-.015,A,BY,z-.015,a,b,z+depth,A,BY,z+depth);QU.push(0,0,1,0,0,1,1,1);QI.push(q,q+1,q+2,q+2,q+1,q+3);}
     const cavity=mesh('shadow',Q,QI,QU);cavity.material.backFaceCulling=false;
   }
   box('shadow',x,y-.055,z+.016,w+.13,.11,.14);
   for(const s of [-1,1]){box('shadow',x+s*w*.53,y+(sy-y)/2,z-.015,.24,sy-y,.20);box('coolStone',x+s*w*.54,y+(sy-y)/2,z-.08,.16,sy-y,.18);box('cream',x+s*w*.54,y+.12,z-.08,.26,.22,.24);box('cream',x+s*w*.53,sy,z-.08,.22,.15,.22);}
   let prev=[x+w*.53,sy,z-.035];for(let i=1;i<=20;i++){const a=i*Math.PI/20,next=[x+w*.53*Math.cos(a),sy+(spr+.07)*arch(a),z-.035];line('shadow',prev,next,.137,8);line(i%3?'coolStone':'coolTrim',prev.map((v,k)=>k===2?v-.06:v),next.map((v,k)=>k===2?v-.06:v),.082,8);prev=next;}
   if(face!=='violet')line('doorDark',[x,y+.06,z-.028],[x,y+h-.10,z-.028],.033);
   for(let j=0;j<(face==='violet'?0:4);j++){const Y=y+.28+j*h*.18;if(Y>=sy)continue;line('doorDark',[left+.08,Y,z-.025],[right-.08,Y,z-.025],.023);for(let i=0;i<2;i++){const X=x+(i-.5)*w*.44;line('lavender',[X-.12,Y,z-.041],[X,Y+.10,z-.041],.034);line('lavender',[X,Y+.10,z-.041],[X+.12,Y,z-.041],.034);}}
   // A tiny luminous rose and diamond tracery within the recessed door.
   if(face==='violet'){
    const Y=sy+spr*.34,R=w*.12;
    for(let j=0;j<16;j++){const a=j*Math.PI/8,b=(j+1)*Math.PI/8;line('violetLight',[x+R*Math.cos(a),Y+R*Math.sin(a),z+depth-.042],[x+R*Math.cos(b),Y+R*Math.sin(b),z+depth-.042],.017,6);}
    line('lavender',[x-R,Y,z+depth-.05],[x,Y+R,z+depth-.05],.015,6);line('lavender',[x,Y+R,z+depth-.05],[x+R,Y,z+depth-.05],.015,6);
    line('lavender',[x+R,Y,z+depth-.05],[x,Y-R,z+depth-.05],.015,6);line('lavender',[x,Y-R,z+depth-.05],[x-R,Y,z+depth-.05],.015,6);
   }
   return m;
  }
  function tower(x,z,r,height,roofHeight,baseY=0,entry=null,tone='pink',cap=false,taper=.93){
   const shoulder=baseY+height-1.17,neck=baseY+height-.60,upperR=r*taper;
   const bodyRows=[[baseY,r*1.08],[baseY+.30,r*1.10],[baseY+.47,r],[Math.max(baseY+.53,shoulder-.22),r],[shoulder,upperR],[neck,upperR*1.04],[baseY+height-.18,upperR*1.10],[baseY+height,upperR*1.04]];if(entry)openTowerProfile(tone,x,z,bodyRows,entry);else profile(tone,x,z,bodyRows,compact?32:44,1,1);
   profile('coolStone',x,z,[[baseY+.03,r*1.105],[baseY+.22,r*1.13],[baseY+.36,r*1.055],[baseY+.53,r*1.015]],compact?24:32);
   ring('coolTrim',x,shoulder,z,upperR*1.047,.12);ring('goldDark',x,neck+.04,z,upperR*1.11,.06);
   for(const [Y,R,H,k] of [[baseY+.25,r*1.12,.20,'towerBase'],[baseY+.53,r*1.03,.10,'cream'],[baseY+height-.78,upperR*1.10,.17,'coolStone'],[baseY+height-.22,upperR*1.15,.20,'coolTrim']])ring(k,x,Y,z,R,H);
   for(let j=0;j<12;j++){const a=2*Math.PI*j/12;const R=upperR*1.10,X=x+R*Math.cos(a),Z=z+R*Math.sin(a);const o=box(j%3?'coolStone':'goldDark',X,baseY+height-.47,Z,.15,.36,r*.19,a+Math.PI/2);o.rotation.y=a+Math.PI/2;}
   // Narrow gold belt and cream collar sit on the sculpted shafts, not
   // as floating flat embellishments.
   ring('goldDark',x,baseY+height-.93,z,upperR*1.055,.043);
   ring('coolTrim',x,baseY+height-1.03,z,upperR*1.04,.07);
   // Shallow vertical flutes and gilded collar ornament, with tiny Gothic
   // blind niches above the largest entry's door.
   for(let j=0;j<16;j++){const a=j*Math.PI/8,R=upperR*1.075,X=x+Math.cos(a)*R,Z=z+Math.sin(a)*R;box(j%4===0?'goldDark':'shadow',X,neck-.13,Z,.105,.42,.055,a+Math.PI/2);}
   ring('gold',x,baseY+height-.18,z,upperR*1.14,.045);
   // Narrow Gothic clerestory windows facing forward.
   if(!entry){windowArch(x,z-r-.018,baseY+height*.37,r*.57,1.42,'doorDark');}
   else windowArch(x,z-r-.025,entry.y,entry.w,entry.h,'violet',.30);
   roof(x,z,baseY+height,upperR,roofHeight,cap||tone==='pinkLight');
  }
  // Left-side architectural rhythm: large cropped turret, then two smaller
  // towers. Stairs fan forward onto the terrace, all treads are sculpted.
  const stairDoors=[
   {x:-7.32,z:3.95,r:1.93,h:8.6,roof:4.6,landing:2.51,w:1.43},
   {x:-4.43,z:5.10,r:1.46,h:6.65,roof:5.8,landing:2.73,w:1.16},
   {x:-2.18,z:5.88,r:1.08,h:5.8,roof:1.05,landing:2.92,w:.95}
  ];
  const portalFloorTex=texture('purple-checker-landing',128,(c,n)=>{c.fillRect(0,0,n,n);for(let j=0;j<6;j++)for(let i=0;i<6;i++){c.fillStyle=(i+j)%2?'#694bc0':'#a17de0';c.fillRect(i*n/6,j*n/6,n/6,n/6);}const g=c.createRadialGradient(n*.5,n*.5,1,n*.5,n*.5,n*.62);g.addColorStop(0,'rgba(232,193,255,.57)');g.addColorStop(1,'rgba(111,68,197,0)');c.fillStyle=g;c.fillRect(0,0,n,n);});
  const portalFloor=material('portalFloor','#b291f5',{em:.26,spec:.15,texture:portalFloorTex});portalFloor.emissiveTexture=portalFloorTex;portalFloor.emissiveColor=new B.Color3(.15,.11,.31);
  for(let index=0;index<stairDoors.length;index++){
   const t=stairDoors[index],doorZ=t.z-t.r-.035,landing=t.landing;
   // Individual numbered entry pennants, echoing the reference room's
   // visible three door cues; the actual menu controls gameplay.
   const pennant=texture('entry-pennant-'+(index+1),128,(c,n)=>{
    c.clearRect(0,0,n,n);c.beginPath();c.moveTo(15,7);c.lineTo(113,7);c.lineTo(113,105);c.lineTo(64,122);c.lineTo(15,105);c.closePath();c.fillStyle='#442767';c.fill();c.strokeStyle='#b68ddd';c.lineWidth=5;c.stroke();c.fillStyle='#ecd7ff';c.textAlign='center';c.textBaseline='middle';c.font='italic bold 73px Georgia';c.fillText(String(index+1),64,58);
   });pennant.hasAlpha=true;const pm=new B.StandardMaterial('fw-lobby-entry-pennant-'+index,scene);pm.diffuseTexture=pennant;pm.opacityTexture=pennant;pm.useAlphaFromDiffuseTexture=true;pm.emissiveColor=new B.Color3(.19,.10,.37);pm.backFaceCulling=false;
   const flag=M.CreatePlane('fw-lobby-entry-number-'+index,{width:.63,height:.70},scene);
   flag.parent=root;flag.position.set(t.x,landing+2.56-index*.20,doorZ-.14);flag.material=pm;flag.isPickable=false;
   line('goldDark',[t.x-.28,landing+2.96-index*.20,doorZ-.15],[t.x+.28,landing+2.96-index*.20,doorZ-.15],.023,6);
   tower(t.x,t.z,t.r,t.h,t.roof,0,{y:landing+.12,w:t.w,h:2.20-index*.20},index===1?'pinkLight':'pink',index===1?'gold':index===2?'bell':false,index===1?.79:index===2?.89:.96);
   box('limestone',t.x,landing-.20,doorZ-.26,t.w+1.07,.48,.72);box('coolStone',t.x,landing+.05,doorZ-.27,t.w+1.16,.14,.81);const ins=M.CreateGround('fw-lobby-purple-checkered-portal-landing',{width:t.w*.96,height:.50},scene);add(ins,'portalFloor',t.x,landing+.122,doorZ-.30);const innerLanding=M.CreateGround('fw-lobby-recess-lit-floor',{width:t.w*.97,height:.35},scene);add(innerLanding,'portalFloor',t.x,landing+.123,doorZ+.105);
   const steps=7,run=.38,frontZ=doorZ-.64-run*steps,base=.58;
   for(let i=0;i<steps;i++){const h=base+(landing-base)*(i+1)/steps,z=frontZ+(i+.5)*run;box('step',t.x,h/2,z,t.w+.80,h,run+.025);box('stepTread',t.x,h+.025,z-run*.13,t.w+.85,.095,run*.84);box('stepNose',t.x,h+.045,z-run*.50,t.w+.86,.065,.052);}
   for(const s of [-1,1]){
    const x=t.x+s*(t.w/2+.46);const z0=frontZ-.05,z1=doorZ-.54,y0=.74,y1=landing+.43,L=Math.hypot(y1-y0,z1-z0),A=-Math.atan2(y1-y0,z1-z0);const parapet=box('stairStone',x,(y0+y1)/2,(z0+z1)/2,.25,.30,L);parapet.rotation.x=A;const bevel=box('stairTrim',x,(y0+y1)/2+.15,(z0+z1)/2,.29,.075,L+.03);bevel.rotation.x=A;box('stairStone',x,.45,frontZ-.02,.33,.87,.35);sphere('goldLight',x,.94,frontZ-.02,.12);box('gold',x,landing+.21,doorZ-.44,.14,.41,.15);
   }
   for(const s of [-1,1]){const x=t.x+s*(t.w*.58+.16),z=frontZ-.16;box('goldDark',x,.76,z,.25,.38,.25);sphere('goldLight',x,1.05,z,.14);}
  }
  // Cropped outer tower in the left foreground, with small dark-rose window.
  tower(-10.25,1.8,1.88,5.8,3.75,-.35,null,'pinkLight');
  tower(-11.25,6.22,1.30,9.8,4.2,0,null,'pink');
  // Right-side rose turret and an ornate open castellated lookout. The
  // lower balcony frames the room while preserving the open central sky.
  tower(7.08,5.05,1.70,7.15,5.2,-.22,null,'pinkLight',true,.76);
  tower(9.10,6.42,1.08,7.95,4.7,0,null,'pink',false,.77);
  const bx=8.12,bz=1.17,br=1.67;
  profile('towerBase',bx,bz,[[-.5,br*.86],[.22,br*1.02],[.48,br],[2.12,br*.86],[2.40,br],[2.55,br*1.12],[2.77,br*1.12]],36);
  ring('cream',bx,.30,bz,br*1.06,.20);ring('cream',bx,2.57,bz,br*1.14,.25);
  cyl('deck',bx,2.80,bz,br*1.04,.22);
  const crenel=(mat,angle,y0,y1,r0,r1,half)=>{
    const P=[],I=[],U=[],point=(r,Y,a)=>[bx+r*Math.cos(a),Y,bz+r*Math.sin(a)];
    const quad=(v0,v1,v2,v3)=>{const b=P.length/3;P.push(...v0,...v1,...v2,...v3);U.push(0,0,1,0,0,1,1,1);I.push(b,b+1,b+2,b+2,b+1,b+3);};
    for(let i=0;i<4;i++){const a=angle-half+2*half*i/4,b=angle-half+2*half*(i+1)/4;
      // Same outward orientation as the existing stepped roof profile;
      // the flat top is wound like the compass wedge.
      quad(point(r1,y0,a),point(r1,y0,b),point(r1,y1,a),point(r1,y1,b));
      quad(point(r0,y0,b),point(r0,y0,a),point(r0,y1,b),point(r0,y1,a));
      quad(point(r0,y1,a),point(r1,y1,a),point(r0,y1,b),point(r1,y1,b));
      quad(point(r1,y0,a),point(r0,y0,a),point(r1,y0,b),point(r0,y0,b));
    }
    const a=angle-half,b=angle+half;
    quad(point(r0,y0,a),point(r1,y0,a),point(r0,y1,a),point(r1,y1,a));
    quad(point(r1,y0,b),point(r0,y0,b),point(r1,y1,b),point(r0,y1,b));
    mesh(mat,P,I,U);
  };
  for(let j=0;j<11;j++){const a=j*Math.PI*2/11;crenel('coolStone',a,2.82,3.36,br*.83,br*1.12,.17);crenel('coolTrim',a,3.36,3.53,br*.81,br*1.14,.186);}
  profile('coolStone',bx,bz,[[.50,br],[.61,br*.93],[.89,br*.89],[2.12,br*.86],[2.40,br],[2.55,br*1.12]],36,2,1);
  ring('goldDark',bx,2.55,bz,br*1.142,.044);
  windowArch(bx,bz-br-.01,1.03,.64,1.01,'doorDark');
  // Curving suspended side bridge and crenellations against the night sky.
  for(const [x,z] of [[5.77,3.93],[4.88,4.64],[4.04,4.83]]){
   box('stone',x,1.38,z,1.32,.65,.43);box('cream',x,1.78,z,1.39,.14,.49);post(x,z,1.75,false);
  }
  line('goldDark',[4.04,1.99,4.83],[5.77,1.99,3.93],.065);line('goldLight',[4.04,2.65,4.83],[5.77,2.65,3.93],.067);
  // Original little props: barrels, iron lantern casings, and gold lamps.
  function barrel(x,z,r=.25){profile('wood',x,z,[[.50,r*.84],[.62,r*.99],[.87,r*1.06],[1.06,r*.96],[1.12,r*.84]],16);for(const y of [.63,.97])ring('barrelHoop',x,y,z,r*1.02,.075);ring('wood',x,1.12,z,r*.83,.05);for(let j=0;j<10;j++){const a=j*Math.PI*2/10;line('goldDark',[x+r*.90*Math.cos(a),.57,z+r*.90*Math.sin(a)],[x+r*.90*Math.cos(a),1.09,z+r*.90*Math.sin(a)],.012,5);}}
  barrel(-8.80,-3.10);barrel(-8.30,-3.10,.23);barrel(2.88,4.22,.24);barrel(3.28,4.29,.24);
  for(let i=0;i<5;i++){const X=2.88+(i%2)*.40,Z=4.22+(i%3)*.07;line(i%2?'gold':'wood',[X,1.02,Z],[X+.09,1.79+(i%3)*.1,Z+.02],.033,6);sphere('crystal',X+.09,1.84+(i%3)*.1,Z+.02,.048,.075);}
  function lantern(x,z,y){box('goldDark',x,y+.07,z,.27,.14,.27);box('goldLight',x,y+.24,z,.16,.25,.16);for(const X of [-.105,.105])for(const Z of [-.105,.105])line('goldDark',[x+X,y+.13,z+Z],[x+X,y+.40,z+Z],.023,6);cyl('gold',x,y+.45,z,.22,.16,0,4);sphere('goldLight',x,y+.55,z,.052);}
  for(const [x,z,y] of [[-5.80,-1.82,1.57],[5.1,-1.48,.65],[-8.75,-2.10,1.57],[8.5,-2.0,.65]])lantern(x,z,y);

  // A few suspended masonry shoulders and ornate window mullions on far
  // sides complete the silhouette rather than exposing rigid plane edges.
  const geometry={vertices:0,triangles:0,batches:0};
  for(const [k,items] of parts){
   const m=B.Mesh.MergeMeshes(items,true,true,undefined,false,true);
   if(!m)continue;m.name='fw-lobby-authored-'+k;m.parent=root;m.material=paint.get(k);m.isPickable=false;m.receiveShadows=true;geometry.vertices+=m.getTotalVertices();geometry.triangles+=m.getTotalIndices()/3;geometry.batches++;
  }
  // Warm pools from the gold terrace lamps, painted as original radial
  // gradients on horizontal non-pickable geometry. These give the walking
  // surface distinct amber pools without another dynamic light per prop.
  const glowTex=new B.DynamicTexture('fw-lobby-pool-of-lamplight',{width:128,height:128},scene,false),gc=glowTex.getContext();
  gc.clearRect(0,0,128,128);const G=gc.createRadialGradient(64,64,0,64,64,64);
  G.addColorStop(0,'rgba(255,211,120,.29)');G.addColorStop(.40,'rgba(242,188,92,.13)');G.addColorStop(1,'rgba(242,188,92,0)');
  gc.fillStyle=G;gc.fillRect(0,0,128,128);glowTex.hasAlpha=true;glowTex.update();
  const glowMat=new B.StandardMaterial('fw-lobby-warm-floor-light',scene);glowMat.emissiveTexture=glowTex;glowMat.opacityTexture=glowTex;glowMat.disableLighting=true;glowMat.alpha=.78;glowMat.backFaceCulling=false;glowMat.disableDepthWrite=true;
  for(const [X,Z,S,Y] of [[-7.1,-2.5,4.5,.435],[6.3,-1.7,4.2,.435],[-5.3,-5.2,4.0,.435],[5.3,-5.0,4.0,.435],[2.6,2.0,3.5,.698]]){
   const m=M.CreateGround('fw-lobby-gold-light-pool',{width:S,height:S},scene);m.parent=root;m.position.set(X,Y,Z);m.material=glowMat;m.isPickable=false;
  }
  // Soft static ambient-occlusion at the base of the masonry and behind the
  // lanterns. This small floor texture restores depth on compact devices
  // without enabling dynamic shadow maps or modifying walkable collision.
  const aoTex=new B.DynamicTexture('fw-lobby-contact-occlusion',{width:128,height:128},scene,false),ac=aoTex.getContext();
  const ao=ac.createRadialGradient(64,64,1,64,64,64);ao.addColorStop(0,'rgba(12,10,31,.77)');ao.addColorStop(.40,'rgba(18,11,38,.48)');ao.addColorStop(1,'rgba(18,11,38,0)');ac.fillStyle=ao;ac.fillRect(0,0,128,128);aoTex.hasAlpha=true;aoTex.update();
  const aoMat=new B.StandardMaterial('fw-lobby-contact-occlusion',scene);aoMat.diffuseTexture=aoTex;aoMat.opacityTexture=aoTex;aoMat.disableLighting=true;aoMat.alpha=.66;aoMat.backFaceCulling=false;aoMat.disableDepthWrite=true;
  for(const [X,Z,SX,SZ] of [[-7.4,.15,5,3.5],[-4.5,2.2,3.8,3.1],[-2.3,3.1,3.1,2.0],[7.0,-.45,4.1,4.0],[-8.3,-3.1,1.7,1.2],[6.7,-7.9,3.8,1.0],[-6.6,-7.9,3.8,1.0]]){const m=M.CreateGround('fw-lobby-contact-occlusion',{width:SX,height:SZ},scene);m.parent=root;m.position.set(X,.439,Z);m.material=aoMat;m.isPickable=false;}
  root.metadata={bespoke:true,roofTurrets:7,staircases:3,compassMosaic:true,real3D:true,...geometry};
  // Original sky texture on a background layer, with softly illuminated
  // violet clouds and small procedural stars. All architecture remains 3D.
  const sky=new B.DynamicTexture('fw-lobby-original-night-sky',{width:1024,height:768},scene,false),ctx=sky.getContext(),W=1024,H=768;
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#030818');g.addColorStop(.27,'#10113d');g.addColorStop(.43,'#53237e');g.addColorStop(.57,'#8a317c');g.addColorStop(.81,'#713b82');g.addColorStop(1,'#302d5f');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  for(let i=0;i<570;i++){const x=rand()*W,y=rand()*H*.62,r=.2+rand()*.82;ctx.fillStyle='rgba(210,212,255,'+(.20+rand()*.68)+')';ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();}
  for(let i=0;i<21;i++){const x=rand()*W,y=rand()*H*.49,r=1.3+rand()*1.15;ctx.strokeStyle='rgba(224,218,255,.65)';ctx.lineWidth=.85;ctx.beginPath();ctx.moveTo(x-r*2,y);ctx.lineTo(x+r*2,y);ctx.moveTo(x,y-r*2);ctx.lineTo(x,y+r*2);ctx.stroke();}
  for(let i=0;i<64;i++){const x=rand()*W,y=H*(.39+rand()*.31),rx=62+rand()*162,ry=7+rand()*24;ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);const c=ctx.createRadialGradient(0,0,.06,0,0,1);c.addColorStop(0,i%3===0?'rgba(232,112,189,.45)':'rgba(137,56,216,.32)');c.addColorStop(.6,'rgba(171,84,202,.15)');c.addColorStop(1,'rgba(94,39,135,0)');ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fill();ctx.restore();}
  for(let cluster=0;cluster<11;cluster++){
   const cx=(cluster+.4)*W/11+(rand()-.5)*66,cy=H*(.31+rand()*.21);
   const puffCount=6+Math.floor(rand()*5);
   for(let i=0;i<puffCount;i++){const x=cx+(i-(puffCount-1)/2)*(21+rand()*6),y=cy+(rand()-.5)*20,rx=25+rand()*46,ry=10+rand()*22;
     ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);const p=ctx.createRadialGradient(0,-.19,.02,0,0,1);
     p.addColorStop(0,(i+cluster)%3===0?'rgba(237,122,191,.56)':'rgba(167,84,208,.42)');p.addColorStop(.56,'rgba(156,57,193,.15)');p.addColorStop(1,'rgba(116,44,158,0)');
     ctx.fillStyle=p;ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fill();ctx.restore();
   }
  }
  sky.update();const backdrop=new B.Layer('fw-lobby-twilight-background',null,scene,true);backdrop.texture=sky;
  const hemi=new B.HemisphericLight('rooftop-moonlight',new V(.25,1,-.48),scene);hemi.diffuse=new B.Color3(.75,.79,1);hemi.groundColor=new B.Color3(.31,.28,.53);hemi.intensity=.37;
  const key=new B.DirectionalLight('rooftop-warm-key',new V(.32,-.71,.54),scene);key.diffuse=new B.Color3(1,.82,.70);key.intensity=.77;
  const fill=new B.DirectionalLight('rooftop-blue-rim',new V(-.5,-.22,-.65),scene);fill.diffuse=new B.Color3(.37,.67,1);fill.intensity=.57;
  for(const [x,z] of [[-6.1,1.7],[6.09,-1.25],[0,-3.7]]){const l=new B.PointLight('rooftop-lantern-glow',new V(x,2.15,z),scene);l.diffuse=new B.Color3(1,.70,.27);l.range=5.5;l.intensity=1.65;l.specular.set(.05,.035,.02);}
  const camera=new B.FreeCamera('fw-lobby-fixed-camera',new V(.55,20.0,-26),scene);camera.setTarget(new V(.10,4.35,3.1));camera.mode=B.Camera.ORTHOGRAPHIC_CAMERA;camera.minZ=.1;camera.maxZ=120;scene.activeCamera=camera;
  // Soft contact shadows of the props and tower geometry on the terrace
  // help the room read as sculpted 3D, even in the fixed VMK-style camera.
  // A modest map is sufficient because the room redraws only on resize.
  if(!compact&&engine.getCaps().maxTextureSize>=2048){
   key.position=new V(-12,24,-20);key.shadowMinZ=1;key.shadowMaxZ=62;key.autoCalcShadowZBounds=true;const shadows=new B.ShadowGenerator(1024,key);shadows.usePercentageCloserFiltering=true;shadows.filteringQuality=B.ShadowGenerator.QUALITY_MEDIUM;shadows.bias=.0015;shadows.normalBias=.025;shadows.getShadowMap().refreshRate=B.RenderTargetTexture.REFRESHRATE_RENDER_ONCE;for(const m of root.getChildMeshes())if(!/deck|tile|grout/.test(m.name))shadows.addShadowCaster(m);
  }
  let framed=false;
  function frame(){if(disposed)return;resizeResolution();engine.resize();const w=Math.max(1,engine.getRenderWidth()),h=Math.max(1,engine.getRenderHeight()),aspect=w/h;
   const portrait=aspect<.85;
   // Reference framing: crop outer towers, let the foreground railing run
   // offscreen, and face the rooftop directly, with an elevated view of the compass rose.
   // Keep camera orientation and projection constant during walking; portrait
   // extends vertically and crops scenic edges, not the numbered entrances.
   const viewWidth=portrait?17.1:Math.max(18.6,12.8*aspect),viewHeight=viewWidth/aspect;
   const target=new V(.15,portrait?Math.min(7.3,viewHeight*.20+1.1):3.0,1.25);
   camera.position.set(target.x,target.y+17.7,target.z-26.8);camera.setTarget(target);
   camera.orthoLeft=-viewWidth/2;camera.orthoRight=viewWidth/2;camera.orthoBottom=-viewHeight/2;camera.orthoTop=viewHeight/2;
   framed=true;scene.render();
  }
  // Walker animation redraws this already-framed scene without forcing a
  // hardware resize/reprojection every frame.
  function render(){if(!disposed){if(framed)scene.render();else frame();}}
  let timer=0;
  function resize(){if(disposed)return;clearTimeout(timer);timer=setTimeout(()=>{if(disposed)return;try{frame();}catch(e){console.warn('Castle Fireworks lobby resize',e);}},40);}
  scene.executeWhenReady(()=>{if(disposed)return;try{frame();requestAnimationFrame(()=>{if(disposed)return;frame();readyResolve(true);});}catch(e){readyResolve(false);console.warn('Castle Fireworks lobby unavailable',e);}});
  globalThis.window?.addEventListener('resize',resize,{passive:true});
  return {engine,scene,root,camera,ready,resize,render,dispose(){if(disposed)return;disposed=true;readyResolve(false);clearTimeout(timer);globalThis.window?.removeEventListener('resize',resize);scene.dispose();engine.dispose();}};
 }catch(e){console.warn('Castle Fireworks rooftop unavailable',e);disposed=true;readyResolve(false);scene?.dispose();engine?.dispose();return null;}
}
