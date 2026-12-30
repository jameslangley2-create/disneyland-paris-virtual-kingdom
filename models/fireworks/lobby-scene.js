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
  engine.setHardwareScalingLevel(compact?1.28:1);
  scene=new B.Scene(engine);scene.clearColor=new B.Color4(.026,.020,.104,1);
  scene.ambientColor=new B.Color3(.15,.13,.29);
  const V=B.Vector3,M=B.MeshBuilder,Q=B.Quaternion,root=new B.TransformNode('fireworks-rooftop-original-model',scene);
  const paint=new Map(),parts=new Map();
  const rand=(()=>{let k=763398;return()=>{k=Math.imul(k,1664525)+1013904223|0;return(k>>>0)/4294967296;};})();
  function texture(name,size,draw){const t=new B.DynamicTexture('fw-lobby-'+name,{width:size,height:size},scene,true),c=t.getContext();draw(c,size);t.update();return t;}
  function material(k,col,{spec=.10,em=0,texture:tex}={}){const m=new B.StandardMaterial('fw-lobby-'+k,scene);m.diffuseColor=B.Color3.FromHexString(col);m.specularColor.set(spec,spec*.94,spec*.83);m.specularPower=42;if(tex)m.diffuseTexture=tex;if(em)m.emissiveColor=m.diffuseColor.scale(em);paint.set(k,m);return m;}
  const stoneTexture=texture('limestone',256,(c,n)=>{c.fillStyle='#d9d5d0';c.fillRect(0,0,n,n);for(let j=0;j<6;j++)for(let i=-1;i<5;i++){const x=i*64+j%2*32,y=j*43;const g=c.createLinearGradient(0,y,0,y+43);g.addColorStop(0,'#f7f4eb');g.addColorStop(1,'#c5c2c0');c.fillStyle=g;c.fillRect(x+1,y+1,62,41);c.fillStyle='#eae6df';c.fillRect(x+2,y+2,60,1);}for(let i=0;i<1100;i++){const v=rand(),a=.02+rand()*.06;c.fillStyle=v>.5?'rgba(65,52,76,'+a+')':'rgba(255,248,231,'+a+')';c.fillRect(rand()*n,rand()*n,1+rand()*2,1+rand()*2);}});
  const stucco=texture('pink-stucco',256,(c,n)=>{c.fillStyle='#e8d9d8';c.fillRect(0,0,n,n);for(let i=0;i<1400;i++){const a=.014+rand()*.07;c.fillStyle=i%2?'rgba(92,63,99,'+a+')':'rgba(255,248,223,'+a+')';c.fillRect(rand()*n,rand()*n,1+rand()*2,1+rand()*5);}for(let i=0;i<75;i++){c.strokeStyle='rgba(110,72,94,.06)';c.beginPath();const x=rand()*n,y=rand()*n;c.moveTo(x,y);c.lineTo(x+rand()*18,y+rand()*5);c.stroke();}});
  const slate=texture('teal-slate',256,(c,n)=>{c.fillStyle='#a8cfd9';c.fillRect(0,0,n,n);for(let j=0;j<12;j++)for(let i=-1;i<8;i++){const w=40,h=22,x=i*w+j%2*w/2,y=j*h;c.fillStyle=['#80b9cc','#a2cbcf','#9ec0d0','#8ab7c7'][(i+j*7+24)%4];c.fillRect(x+1,y+1,w-2,h-2);c.strokeStyle='#4a7891';c.lineWidth=1;c.beginPath();c.moveTo(x+1,y+h-3);c.quadraticCurveTo(x+w/2,y+h+1,x+w-1,y+h-3);c.stroke();c.fillStyle='#c1dbdf';c.fillRect(x+2,y+2,w-4,1);}});
  const pavement=texture('terrace-paving',512,(c,n)=>{c.fillStyle='#aeb3be';c.fillRect(0,0,n,n);c.save();c.translate(n/2,n/2);c.rotate(Math.PI/4);const h=32;for(let y=-n;y<n;y+=h)for(let x=-n;x<n;x+=h){const tint=['#c8c9c0','#d6d4c9','#bfc5c8','#dddbd0','#bbc0c4'][Math.floor(rand()*5)];c.fillStyle=tint;c.fillRect(x+1,y+1,h-2,h-2);c.fillStyle='#e9e9da';c.fillRect(x+2,y+2,h-5,1);c.fillStyle='#8e98a8';c.fillRect(x+2,y+h-3,h-5,1);}c.restore();});
  material('pink','#bf839b',{texture:stucco});material('pinkLight','#d29bae',{texture:stucco});
  material('towerBase','#8f8ca2',{texture:stoneTexture});material('stone','#b8b8c8',{texture:stoneTexture});
  material('cream','#e0d7bc',{texture:stoneTexture});material('limestone','#b1a9bb',{texture:stoneTexture});
  material('mortar','#706a90');material('teal','#2d7795',{texture:slate,spec:.29});material('tealDark','#225575',{texture:slate,spec:.18});
  material('roofEdge','#3d91a5',{spec:.30});material('gold','#dfa845',{spec:.75});material('goldLight','#f3c960',{spec:.52,em:.04});
  material('goldDark','#957038',{spec:.53});material('iron','#383653');material('shadow','#272244');material('doorDark','#473961');
  material('violet','#6348c0',{em:.53,spec:.26});material('lavender','#9a87e1',{em:.24});material('violetLight','#d7baff',{em:.56});
  material('ivoryTile','#f0e9c7',{spec:.33});material('lilacTile','#9b9cd4',{spec:.25});material('periwinkleTile','#6a72b7',{spec:.24});
  material('paleTile','#bdc5df',{spec:.24});material('blueTile','#596abe',{spec:.24});material('grout','#777a96');material('step','#898ba8',{spec:.06});material('stepTread','#b9b6c4',{spec:.10});
  material('deck','#b4b9c5',{texture:pavement,spec:.18});material('wood','#71533f',{spec:.12});material('barrelHoop','#554450',{spec:.22});
  material('roseDark','#9c5779');material('crystal','#eccaff',{spec:.64,em:.54});
  function add(o,k,x=0,y=0,z=0){o.parent=root;o.position.set(x,y,z);o.material=paint.get(k);o.isPickable=false;o.receiveShadows=true;if(!parts.has(k))parts.set(k,[]);parts.get(k).push(o);return o;}
  function box(k,x,y,z,w,h,d,rot=0){const m=add(M.CreateBox(k,{width:w,height:h,depth:d},scene),k,x,y,z);m.rotation.y=rot;return m;}
  function cyl(k,x,y,z,r,h,top=r,n=24){return add(M.CreateCylinder(k,{diameterBottom:2*r,diameterTop:2*top,height:h,tessellation:n},scene),k,x,y,z);}
  function sphere(k,x,y,z,r,ry=r){const m=add(M.CreateSphere(k,{diameter:2*r,segments:compact?5:8},scene),k,x,y,z);m.scaling.y=ry/r;return m;}
  function line(k,a,b,r,n=8){const P=V.FromArray(a),D=V.FromArray(b).subtract(P),L=D.length();if(L<.00001)return;const m=cyl(k,...P.add(D.scale(.5)).asArray(),r,L,r,n);m.rotationQuaternion=Q.FromUnitVectorsToRef(V.Up(),D.normalize(),new Q());return m;}
  function mesh(k,positions,indices,uvs){const vd=new B.VertexData();vd.positions=positions;vd.indices=indices;vd.uvs=uvs;vd.normals=[];B.VertexData.ComputeNormals(positions,indices,vd.normals);const m=new B.Mesh(k,scene);vd.applyToMesh(m);return add(m,k);}
  // Original turned profiles, used for curved turrets, finials and balusters.
  function profile(k,x,z,rows,n=compact?24:36){const p=[],ix=[],uv=[];for(let j=0;j<rows.length;j++){const [y,r]=rows[j];for(let i=0;i<=n;i++){const a=2*Math.PI*i/n;p.push(x+r*Math.cos(a),y,z+r*Math.sin(a));uv.push(i/n*4,j/(rows.length-1)*3);}}for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;ix.push(a,a+1,b,b,a+1,b+1);}return mesh(k,p,ix,uv);}
  function ring(k,x,y,z,r,h=.12){return cyl(k,x,y,z,r,h,r,compact?24:36);}
  function arc(k,x,z,y0,r,from=0,to=Math.PI*2,width=.06,n=32){for(let i=0;i<n;i++){const a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n;line(k,[x+r*Math.cos(a),y0,z+r*Math.sin(a)],[x+r*Math.cos(b),y0,z+r*Math.sin(b)],width,6);}}
  function wedge(k,x,y,z,r0,r1,a0,a1){const p=[],uv=[],ix=[],n=Math.max(3,Math.ceil(Math.abs(a1-a0)*15));for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;for(const r of [r0,r1]){p.push(x+r*Math.cos(a),y,z+r*Math.sin(a));uv.push((r*Math.cos(a)/r1+1)/2,(r*Math.sin(a)/r1+1)/2);}}for(let i=0;i<n;i++){const j=i*2;ix.push(j,j+1,j+2,j+1,j+3,j+2);}return mesh(k,p,ix,uv);}
  // The terrace stands above Fantasyland, much like the old rooftop room:
  // an open elevated stone bridge with a generous circular mosaic landing.
  box('towerBase',0,-.15,-1.75,19.1,.95,13.3);
  box('cream',0,.32,-1.75,19.20,.18,13.35);
  const ground=M.CreateGround('fw-original-diagonal-tile-terrace',{width:19,height:13.16},scene);add(ground,'deck',0,.425,-1.75);const deckTex=paint.get('deck').diffuseTexture;deckTex.uScale=3.5;deckTex.vScale=2.5;
  // Crowned raised circular terrace. Radial masonry is genuinely modeled
  // using separate wedge tessellation, an original flower compass design.
  const mx=.15,mz=.45,mr=4.53;
  cyl('towerBase',mx,.39,mz,mr+.17,.31,mr+.17,64);cyl('cream',mx,.52,mz,mr+.09,.18,mr+.09,64);
  cyl('grout',mx,.624,mz,mr,.06,mr,64);
  for(let i=0;i<44;i++){const a=i*Math.PI*2/44,b=(i+1)*Math.PI*2/44;wedge(i%2?'paleTile':'lilacTile',mx,.660,mz,4.00,4.38,a+.009,b-.009);}
  for(let i=0;i<16;i++){const a=i*Math.PI/8,b=(i+1)*Math.PI/8;wedge(i%2?'lilacTile':'periwinkleTile',mx,.660,mz,1.05,4.00,a+.005,b-.005);}
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4+.04;
   // A pointed, stretched petal with angled shoulders and a narrow root.
   const shape=[[.88,0],[2.50,-.69],[3.95,0],[2.50,.69]];
   const positions=[],uv=[],ix=[0,1,2,0,2,3];
   for(const [R,T] of shape){const xx=mx+Math.cos(a)*R-Math.sin(a)*T,zz=mz+Math.sin(a)*R+Math.cos(a)*T;positions.push(xx,.672,zz);uv.push(R/4,(T+.3)/.6);}
   mesh('ivoryTile',positions,ix,uv);
   const inner=[[.92,0],[1.78,-.17],[2.38,0],[1.78,.17]],P=[],U=[];for(const [R,T] of inner){P.push(mx+Math.cos(a+.3927)*R-Math.sin(a+.3927)*T,.676,mz+Math.sin(a+.3927)*R+Math.cos(a+.3927)*T);U.push(R/3,(T+.2)/.4);}mesh('paleTile',P,ix,U);
  }
  for(let i=0;i<12;i++)wedge(i%2?'blueTile':'periwinkleTile',mx,.674,mz,.50,1.07,i*Math.PI/6+.008,(i+1)*Math.PI/6-.008);
  cyl('ivoryTile',mx,.680,mz,.46,.024,.46,32);
  arc('goldDark',mx,.663,mz,4.46,0,Math.PI*2,.035,64);
  arc('grout',mx,.682,mz,1.08,0,Math.PI*2,.025,32);
  // The layered coping and alternating radial stones read clearly from the
  // fixed upward framing; gold caps accent the original Victorian rail.
  function post(x,z,y=.6,large=false){const r=large?.22:.15;box('goldDark',x,y+.07,z,r*2.6,.14,r*2.6);profile('gold',x,z,[[y+.12,r*1.1],[y+.24,r],[y+.32,r*.75],[y+.88,r*.80],[y+.97,r*1.13],[y+1.09,r*1.22]],12);sphere('goldLight',x,y+1.21,z,r*1.08);}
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
   const rows=[[y-.10,r*1.11],[y+.08,r*1.15],[y+.22,r*1.075],[y+.41,r*.98]];
   for(let j=1;j<=12;j++){const t=j/12,rr=r*.98*Math.pow(1-t,.74)+.065;rows.push([y+.41+t*h,rr]);}profile(accent?'tealDark':'teal',x,z,rows,compact?28:40);
   ring('roofEdge',x,y+.07,z,r*1.15,.105);
   // Coarse roof shingle courses follow the taper, individual eaves at
   // every row rather than a smooth token cone.
   for(let j=1;j<=10;j++){const t=j/11,Y=y+.40+t*h,R=r*.98*Math.pow(1-t,.74)+.065;arc(j%2?'tealDark':'roofEdge',x,Y,z,R+.015,0,Math.PI*2,.025,compact?22:32);}
   for(let j=0;j<6;j++){const a=j*Math.PI/3;for(let i=0;i<8;i++){const t=i/8,u=(i+1)/8;const A=r*.98*Math.pow(1-t,.74)+.065,C=r*.98*Math.pow(1-u,.74)+.065;line((j===0||j===4||(accent&&j===5))?'gold':'roofEdge',[x+Math.cos(a)*A,y+.41+t*h,z+Math.sin(a)*A],[x+Math.cos(a)*C,y+.41+u*h,z+Math.sin(a)*C],.027,5);}}
   const fin=y+.41+h;profile('gold',x,z,[[fin-.06,.16],[fin+.10,.16],[fin+.16,.11],[fin+.27,.10],[fin+.32,.20],[fin+.51,.16],[fin+.71,.025],[fin+.86,.012]],16);sphere('goldLight',x,fin+.34,z,.125,.15);
   ring('gold',x,y+.20,z,r*1.08,.12);
   // Slim raised copper/fluted eave band and darker alternating slate
   // courses give the tower a little sculpted relief without heavy meshes.
   ring('tealDark',x,y+.30,z,r*1.035,.085);
   for(let j=0;j<12;j++){const a=j*Math.PI/6;const X=x+(r*1.065)*Math.cos(a),Z=z+(r*1.065)*Math.sin(a);const o=box(j%3?'roofEdge':'gold',X,y+.125,Z,.095,.093,.055,a+Math.PI/2);o.rotation.y=a+Math.PI/2;}

  }
  function windowArch(x,z,y,w,h,face='violet'){
   // The polygon plane faces the viewing camera, with real carved border
   // voussoirs and stained-glass treatment recessed between stone mullions.
   const left=x-w/2,right=x+w/2,sy=y+h*.58,spr=h*.42;
   const outline=[[left,y],[right,y],[right,sy]];
   for(let i=1;i<=18;i++){const a=i*Math.PI/18;outline.push([x+w/2*Math.cos(a),sy+spr*Math.sin(a)]);}
   outline.push([left,y]);
   const P=[],UV=[],IX=[];for(const [X,Y] of outline){P.push(X,Y,z);UV.push((X-left)/w,(Y-y)/h);}for(let j=1;j<outline.length-1;j++)IX.push(0,j,j+1);
   const m=mesh(face,P,IX,UV);m.material.backFaceCulling=false;
   box('shadow',x,y-.055,z+.016,w+.13,.11,.14);
   for(const s of [-1,1]){box('stone',x+s*w*.53,y+(sy-y)/2,z-.04,.16,sy-y,.18);box('cream',x+s*w*.54,y+.12,z-.08,.26,.22,.24);box('cream',x+s*w*.53,sy,z-.08,.22,.15,.22);}
   let prev=[x+w*.53,sy,z-.035];for(let i=1;i<=20;i++){const a=i*Math.PI/20,next=[x+w*.53*Math.cos(a),sy+(spr+.07)*Math.sin(a),z-.035];line(i%3?'stone':'cream',prev,next,.095,8);prev=next;}
   line('doorDark',[x,y+.06,z-.028],[x,y+h-.10,z-.028],.033);
   for(let j=0;j<4;j++){const Y=y+.28+j*h*.18;if(Y>=sy)continue;line('doorDark',[left+.08,Y,z-.025],[right-.08,Y,z-.025],.023);for(let i=0;i<2;i++){const X=x+(i-.5)*w*.44;line('lavender',[X-.12,Y,z-.041],[X,Y+.10,z-.041],.034);line('lavender',[X,Y+.10,z-.041],[X+.12,Y,z-.041],.034);}}
   // A tiny luminous rose and diamond tracery within the recessed door.
   if(face==='violet'){
    const Y=sy+spr*.34,R=w*.135;
    for(let j=0;j<16;j++){const a=j*Math.PI/8,b=(j+1)*Math.PI/8;line('violetLight',[x+R*Math.cos(a),Y+R*Math.sin(a),z-.042],[x+R*Math.cos(b),Y+R*Math.sin(b),z-.042],.017,6);}
    line('lavender',[x-R,Y,z-.05],[x,Y+R,z-.05],.015,6);line('lavender',[x,Y+R,z-.05],[x+R,Y,z-.05],.015,6);
    line('lavender',[x+R,Y,z-.05],[x,Y-R,z-.05],.015,6);line('lavender',[x,Y-R,z-.05],[x-R,Y,z-.05],.015,6);
   }
   return m;
  }
  function tower(x,z,r,height,roofHeight,baseY=0,entry=null,tone='pink'){
   profile(tone,x,z,[[baseY,r*1.08],[baseY+.30,r*1.10],[baseY+.47,r],[baseY+height-1.12,r],[baseY+height-.80,r*1.03],[baseY+height-.43,r*1.08],[baseY+height,r*1.04]],compact?28:40);
   for(const [Y,R,H,k] of [[baseY+.25,r*1.12,.20,'towerBase'],[baseY+.53,r*1.03,.10,'cream'],[baseY+height-.78,r*1.10,.17,'stone'],[baseY+height-.22,r*1.15,.20,'cream']])ring(k,x,Y,z,R,H);
   for(let j=0;j<12;j++){const a=2*Math.PI*j/12;const R=r*1.06,X=x+R*Math.cos(a),Z=z+R*Math.sin(a);const o=box('stone',X,baseY+height-.47,Z,.17,.37,r*.19,a+Math.PI/2);o.rotation.y=a+Math.PI/2;}
   // Narrow gold belt and cream collar sit on the sculpted shafts, not
   // as floating flat embellishments.
   ring('goldDark',x,baseY+height-.93,z,r*1.028,.043);
   ring('cream',x,baseY+height-1.03,z,r*1.022,.07);
   // Narrow Gothic clerestory windows facing forward.
   if(!entry){windowArch(x,z-r-.018,baseY+height*.37,r*.57,1.42,'doorDark');}
   else windowArch(x,z-r-.025,entry.y,entry.w,entry.h,'violet');
   roof(x,z,baseY+height,r,roofHeight,tone==='pinkLight');
  }
  // Left-side architectural rhythm: large cropped turret, then two smaller
  // towers. Stairs fan forward onto the terrace, all treads are sculpted.
  const stairDoors=[
   {x:-7.32,z:3.95,r:1.93,h:8.6,roof:4.6,landing:2.51,w:1.43},
   {x:-4.43,z:5.10,r:1.46,h:7.7,roof:4.7,landing:2.73,w:1.16},
   {x:-2.18,z:5.88,r:1.08,h:5.45,roof:2.65,landing:2.92,w:.95}
  ];
  for(let index=0;index<stairDoors.length;index++){
   const t=stairDoors[index],doorZ=t.z-t.r-.035,landing=t.landing;
   // Individual numbered entry pennants, echoing the reference room's
   // visible three door cues; the actual menu controls gameplay.
   const pennant=texture('entry-pennant-'+(index+1),128,(c,n)=>{
    c.clearRect(0,0,n,n);c.beginPath();c.moveTo(15,7);c.lineTo(113,7);c.lineTo(113,105);c.lineTo(64,122);c.lineTo(15,105);c.closePath();c.fillStyle='#442767';c.fill();c.strokeStyle='#b68ddd';c.lineWidth=5;c.stroke();c.fillStyle='#ecd7ff';c.textAlign='center';c.textBaseline='middle';c.font='italic bold 73px Georgia';c.fillText(String(index+1),64,58);
   });pennant.hasAlpha=true;const pm=new B.StandardMaterial('fw-lobby-entry-pennant-'+index,scene);pm.diffuseTexture=pennant;pm.opacityTexture=pennant;pm.useAlphaFromDiffuseTexture=true;pm.emissiveColor=new B.Color3(.19,.10,.37);pm.backFaceCulling=false;
   const flag=M.CreatePlane('fw-lobby-entry-number-'+index,{width:.49,height:.49},scene);
   flag.parent=root;flag.position.set(t.x,landing+2.64-index*.20,doorZ-.14);flag.material=pm;flag.isPickable=false;
   line('goldDark',[t.x-.28,landing+2.96-index*.20,doorZ-.15],[t.x+.28,landing+2.96-index*.20,doorZ-.15],.023,6);
   tower(t.x,t.z,t.r,t.h,t.roof,0,{y:landing+.12,w:t.w,h:2.20-index*.20},index===1?'pinkLight':'pink');
   box('limestone',t.x,landing-.20,doorZ-.26,t.w+1.07,.48,.72);box('stone',t.x,landing+.05,doorZ-.27,t.w+1.16,.14,.81);
   const steps=7,run=.38,frontZ=doorZ-.64-run*steps,base=.58;
   for(let i=0;i<steps;i++){const h=base+(landing-base)*(i+1)/steps,z=frontZ+(i+.5)*run;box('step',t.x,h/2,z,t.w+.80,h,run+.025);box('stepTread',t.x,h+.025,z-run*.13,t.w+.85,.095,run*.84);}
   for(const s of [-1,1]){
    const x=t.x+s*(t.w/2+.46);line('stone',[x,.81,frontZ-.05],[x,landing+.48,doorZ-.54],.155,8);line('cream',[x,.97,frontZ-.05],[x,landing+.64,doorZ-.54],.075,8);box('stone',x,.45,frontZ-.02,.31,.87,.34);sphere('goldLight',x,.94,frontZ-.02,.12);box('gold',x,landing+.21,doorZ-.44,.14,.41,.15);
   }
   for(const s of [-1,1]){const x=t.x+s*(t.w*.58+.16),z=frontZ-.16;box('goldDark',x,.76,z,.25,.38,.25);sphere('goldLight',x,1.05,z,.14);}
  }
  // Cropped outer tower in the left foreground, with small dark-rose window.
  tower(-10.25,1.8,1.88,5.8,3.75,-.35,null,'pinkLight');
  tower(-11.25,6.22,1.30,9.8,4.2,0,null,'pink');
  // Right-side rose turret and an ornate open castellated lookout. The
  // lower balcony frames the room while preserving the open central sky.
  tower(7.08,5.05,1.70,6.78,4.35,-.22,null,'pinkLight');
  tower(9.10,6.42,1.08,7.70,3.70,0,null,'pink');
  const bx=8.12,bz=1.17,br=1.67;
  profile('towerBase',bx,bz,[[-.5,br*.86],[.22,br*1.02],[.48,br],[2.12,br*.86],[2.40,br],[2.55,br*1.12],[2.77,br*1.12]],36);
  ring('cream',bx,.30,bz,br*1.06,.20);ring('cream',bx,2.57,bz,br*1.14,.25);
  cyl('deck',bx,2.80,bz,br*1.04,.22);
  for(let j=0;j<11;j++){const a=j*Math.PI*2/11,X=bx+br*.98*Math.cos(a),Z=bz+br*.98*Math.sin(a);const o=box('stone',X,3.15,Z,.65,.75,.54,a+Math.PI/2);box('cream',X,3.57,Z,.72,.14,.60,a+Math.PI/2);o.rotation.y=a+Math.PI/2;}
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
  root.metadata={bespoke:true,roofTurrets:7,staircases:3,compassMosaic:true,real3D:true,...geometry};
  // Original sky texture on a background layer, with softly illuminated
  // violet clouds and small procedural stars. All architecture remains 3D.
  const sky=new B.DynamicTexture('fw-lobby-original-night-sky',{width:1024,height:768},scene,false),ctx=sky.getContext(),W=1024,H=768;
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#060923');g.addColorStop(.32,'#12153d');g.addColorStop(.59,'#35215f');g.addColorStop(.82,'#673981');g.addColorStop(1,'#382449');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  for(let i=0;i<270;i++){const x=rand()*W,y=rand()*H*.62,r=.35+rand()*1.18;ctx.fillStyle='rgba(210,212,255,'+(.20+rand()*.68)+')';ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();}
  for(let i=0;i<21;i++){const x=rand()*W,y=rand()*H*.49,r=1.3+rand()*1.15;ctx.strokeStyle='rgba(224,218,255,.65)';ctx.lineWidth=.85;ctx.beginPath();ctx.moveTo(x-r*2,y);ctx.lineTo(x+r*2,y);ctx.moveTo(x,y-r*2);ctx.lineTo(x,y+r*2);ctx.stroke();}
  for(let i=0;i<64;i++){const x=rand()*W,y=H*(.58+rand()*.35),rx=70+rand()*144,ry=14+rand()*43;ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);const c=ctx.createRadialGradient(0,0,.06,0,0,1);c.addColorStop(0,i%3===0?'rgba(186,94,180,.22)':'rgba(119,53,171,.25)');c.addColorStop(.6,'rgba(116,59,164,.10)');c.addColorStop(1,'rgba(94,39,135,0)');ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fill();ctx.restore();}
  sky.update();const backdrop=new B.Layer('fw-lobby-twilight-background',null,scene,true);backdrop.texture=sky;
  const hemi=new B.HemisphericLight('rooftop-moonlight',new V(.25,1,-.48),scene);hemi.diffuse=new B.Color3(.75,.79,1);hemi.groundColor=new B.Color3(.31,.28,.53);hemi.intensity=.64;
  const key=new B.DirectionalLight('rooftop-warm-key',new V(.32,-.71,.54),scene);key.diffuse=new B.Color3(1,.79,.66);key.intensity=.74;
  const fill=new B.DirectionalLight('rooftop-blue-rim',new V(-.5,-.22,-.65),scene);fill.diffuse=new B.Color3(.44,.68,1);fill.intensity=.37;
  for(const [x,z] of [[-6.1,1.7],[6.09,-1.25],[0,-3.7]]){const l=new B.PointLight('rooftop-lantern-glow',new V(x,2.15,z),scene);l.diffuse=new B.Color3(1,.70,.27);l.range=5.5;l.intensity=1.22;l.specular.set(.05,.035,.02);}
  const camera=new B.FreeCamera('fw-lobby-fixed-camera',new V(.55,20.0,-26),scene);camera.setTarget(new V(.10,4.35,3.1));camera.mode=B.Camera.ORTHOGRAPHIC_CAMERA;camera.minZ=.1;camera.maxZ=120;scene.activeCamera=camera;
  // Soft contact shadows of the props and tower geometry on the terrace
  // help the room read as sculpted 3D, even in the fixed VMK-style camera.
  // A modest map is sufficient because the room redraws only on resize.
  if(!compact&&engine.getCaps().maxTextureSize>=2048){
   key.position=new V(-12,24,-20);key.shadowMinZ=1;key.shadowMaxZ=62;key.autoCalcShadowZBounds=true;const shadows=new B.ShadowGenerator(1024,key);shadows.usePercentageCloserFiltering=true;shadows.filteringQuality=B.ShadowGenerator.QUALITY_MEDIUM;shadows.bias=.0015;shadows.normalBias=.025;shadows.getShadowMap().refreshRate=B.RenderTargetTexture.REFRESHRATE_RENDER_ONCE;for(const m of root.getChildMeshes())if(!/deck|tile|grout/.test(m.name))shadows.addShadowCaster(m);
  }
  let framed=false;
  function frame(){if(disposed)return;engine.resize();const w=Math.max(1,engine.getRenderWidth()),h=Math.max(1,engine.getRenderHeight()),aspect=w/h;
   const portrait=aspect<.85;
   // Mobile uses a slightly higher isometric angle and a centered room;
   // unlike the previous composition the terrace is not pushed to the
   // bottom under half a screen of empty sky. Fit the entire deck width,
   // not just the center of the mosaic, for tap-to-walk precision.
   camera.position.set(.30,portrait?35.75:19.0,-26);camera.setTarget(new V(.10,portrait?9.15:2.95,3.1));
   const viewWidth=Math.max(portrait?19.7:20.5,16.5*aspect),viewHeight=viewWidth/aspect;camera.orthoLeft=-viewWidth/2;camera.orthoRight=viewWidth/2;camera.orthoBottom=-viewHeight/2;camera.orthoTop=viewHeight/2;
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
