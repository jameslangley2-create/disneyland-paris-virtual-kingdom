// Original dark-ride stage detail. Themed painted backgrounds, volumetric
// set pieces and deliberately spotlit surfaces; no imported images/audio.
import {createHeroScenicSurfaces,applyHeroSurface} from './hero-surfaces.js?v=4';
import {createShowArchitecture} from './show-architecture.js?v=overnight4';
const TAU=2*Math.PI,PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
export function createSnowWhiteDetails(scene,api){
 const B=BABYLON,V=B.Vector3,C=B.Color3,{mat,M,mesh,box,ell,cylinder,poly,tube,beam,node,rock,rand,pick,textures,effects,lantern,shadowMat}=api,compact=!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches,nseg=n=>compact?Math.max(6,Math.round(n*.65)):n;
 const woodDark=mat('carved-timber','#513a2d',.16,.069),woodLight=mat('carved-oak','#a27750',.20,.10),woodEdge=mat('carved-highlight','#c79c69',.18,.11),copper=mat('copper','#b2754f',.19,.30),pottery=mat('pottery-cream','#dbc6a4',.23,.17),bluePot=mat('pottery-blue','#7399b1',.24,.22),clay=mat('pottery-clay','#ac6050',.23,.12),pewter=mat('pewter','#b8b9b3',.20,.28),cloth=mat('woven-red','#a1535a',.24,.08),clothGold=mat('woven-ochre','#d3ab72',.25,.08),clothBlue=mat('woven-violet','#807db3',.23,.08),
 stoneA=mat('carved-gray','#9a978e',.17,.065),stoneB=mat('carved-moss','#837f74',.15,.058),stoneC=mat('carved-violet','#727581',.17,.061),moss=mat('moss','#567851',.25,.07),vine=mat('vine','#52763d',.22,.07),leafD=mat('leaf-shadow','#275044',.31,.06),leafA=mat('leaf-turquoise','#3b826f',.31,.06),leafB=mat('leaf-green','#77a25a',.29,.07),leafC=mat('leaf-indigo','#435f90',.30,.07),
 bark=mat('gnarl-bark','#665166',.23,.09),barkHi=mat('gnarl-ridges','#997885',.21,.10),barkLo=mat('gnarl-furrows','#3b314a',.21,.07),barkTeeth=mat('gnarl-teeth','#b08b79',.24,.09),voidM=mat('scenic-void','#0b1020',.09,.01),flame=mat('fire-core','#ffdf91',.85,.13),amber=mat('ambient-fire','#f0b454',.81,.16);
 for(const m of [leafA,leafB,leafC,leafD,barkTeeth,voidM,amber]){m.backFaceCulling=false;m.twoSidedLighting=true;}
 const ore=['#353465','#234f73','#54446e','#235f54'].map((c,i)=>mat('mineral-host-'+i,c,.22,.045)),gemM=['#ffac38','#23d3f2','#f24985','#f4e75c','#986aff','#38f6a0'].map((c,i)=>mat('crystal-'+i,c,.63,.52));
 // Authored pigment and selective relief maps stay scene-owned. This is
 // material detail, not extra decoration: wood, stone and bark have their
 // own physical character and only two small mineral/stone maps use normals on phones.
 const heroSurfaces=createHeroScenicSurfaces(scene,{compact,textures});
 for(const m of [woodDark,woodLight,woodEdge])applyHeroSurface(m,heroSurfaces.oak,{specular:.045,power:35});
 for(const m of [stoneA,stoneB,stoneC,moss])applyHeroSurface(m,heroSurfaces.ashlar,{specular:.034,power:24});
 for(const m of [bark,barkHi,barkLo])applyHeroSurface(m,heroSurfaces.bark,{specular:.028,power:23});
 for(const m of ore)applyHeroSurface(m,heroSurfaces.mineral,{specular:.065,power:28});
 for(const m of [cloth,clothGold,clothBlue])applyHeroSurface(m,heroSurfaces.linen,{specular:.018,power:21});
 applyHeroSurface(bluePot,heroSurfaces.folkCeramic,{specular:.24,power:49});
 bluePot.diffuseColor.set(.95,.94,.92);bluePot.emissiveColor.set(.045,.055,.067);
 const heroRockWall=mat('mine-fractured-rock-face','#7a788a',.105,.046),heroRockRoof=mat('mine-fractured-roof','#484a65',.13,.035);
 for(const m of [heroRockWall,heroRockRoof]){applyHeroSurface(m,heroSurfaces.mineral,{specular:.049,power:28});m.backFaceCulling=false;m.twoSidedLighting=true;}
 function scenicShadow(g,x,y,z,w,h,yaw=0){if(!shadowMat)return;const o=mesh(g,shadowMat,x,y,z,B.MeshBuilder.CreateGround('snow-prop-contact-shadow',{width:w,height:h},scene));o.rotation.y=yaw;}
 function raw(g,m,positions,indices,uvs,col){const d=new B.VertexData(),normal=[];B.VertexData.ComputeNormals(positions,indices,normal);d.positions=positions;d.indices=indices;d.normals=normal;d.uvs=uvs||Array.from({length:positions.length/3},(_,i)=>[positions[i*3]*.4,positions[i*3+1]*.4]).flat();if(col)d.colors=col;const o=new B.Mesh('snow-art-'+m.name,scene);d.applyToMesh(o,false);o.parent=g;o.material=m;o.isPickable=false;return o;}
 function taper(g,m,pts,radii,sides=12,fold=.10){
  const path=B.Curve3.CreateCatmullRomSpline(pts.map(p=>new V(...p)),4,false).getPoints(),N=nseg(sides),P=[],I=[],U=[],co=[];let norm=new V(0,0,1);
  for(let j=0;j<path.length;j++){const t=j/(path.length-1),k=t*(radii.length-1),r=mix(radii[Math.floor(k)],radii[Math.min(radii.length-1,Math.floor(k)+1)],k%1),dir=path[Math.min(path.length-1,j+1)].subtract(path[Math.max(0,j-1)]).normalize();if(Math.abs(V.Dot(norm,dir))>.96)norm=new V(1,0,0);const lat=V.Cross(dir,norm).normalize();norm=V.Cross(lat,dir).normalize();
   for(let i=0;i<N;i++){let a=i*TAU/N,f=1+fold*Math.sin(a*4+t*3.7)+fold*.6*Math.sin(a*7-t*4),p=path[j].add(norm.scale(r*f*Math.cos(a))).add(lat.scale(r*f*Math.sin(a)));P.push(p.x,p.y,p.z);U.push(i/N,t*2);let c=.91+.10*Math.sin(a*4+t*3.7);co.push(c,c,c,1);if(j){const a=(j-1)*N+i,b=(j-1)*N+(i+1)%N;I.push(a,a+N,b,b,a+N,b+N);}}
  }return raw(g,m,P,I,U,co);
 }
 function rockShape(g,m,x,y,z,w,h,d,angle=0){
  const P=[],I=[],UV=[],co=[],isOre=ore.includes(m),N=isOre?(compact?10:15):nseg(14),R=isOre?(compact?8:12):nseg(11),seed=rand()*15;
  for(let j=0;j<=R;j++){
   const t=j/R,phi=t*PI,sin=Math.max(.015,Math.sin(phi)),r=isOre?Math.pow(sin,.63):sin,yy=Math.cos(phi);
   for(let i=0;i<N;i++){
    const a=i*TAU/N;
    // Mine sets are not polished boulders: taller, off-centre broken
    // ledges, sharply contrasting strata, and flattened facets mimic
    // the sculpted blacklight-painted mineral walls in Paris.
    const f=isOre?1+.19*Math.sin(a*3+phi*2.7+seed)+.14*Math.cos(a*5-phi*5.8+seed)+.065*Math.sin(phi*13+a*7):1+.14*Math.sin(a*5+phi*2+seed)+.09*Math.sin(a*9-phi*7+seed)+.04*Math.cos(phi*12+a*3);
    const lean=isOre?.095*w*Math.sin(seed+phi*1.6):0,yyShape=isOre?Math.sign(yy)*Math.pow(Math.abs(yy),.89):yy;
    P.push(Math.cos(a)*r*f*w*.5+lean,yyShape*h*.5*(.90+.08*Math.sin(a*3+phi*4)),Math.sin(a)*r*f*d*.5);
    UV.push(i/N,t*1.3);
    const v=isOre?clamp(.79+.14*Math.sin(phi*11+a*3+seed)+.115*Math.cos(a*7+seed),.48,1):.83+.12*Math.sin(phi*11+a*3)+.06*Math.cos(a*7+seed);
    co.push(v,v,v,1);if(j){const A=(j-1)*N+i,B=(j-1)*N+(i+1)%N;I.push(A,A+N,B,B,A+N,B+N);}
   }
  }
  const o=raw(g,m,P,I,UV,co);o.position.set(x,y,z);o.rotation.set((rand()-.5)*.15,angle,(rand()-.5)*.14);if(isOre&&(!compact||Math.max(w,h,d)>.48)){
   const originalN=o.getVerticesData(B.VertexBuffer.NormalKind),originalP=o.getVerticesData(B.VertexBuffer.PositionKind),smoothN=new Map();for(let i=0;i<originalP.length;i+=3)smoothN.set([originalP[i],originalP[i+1],originalP[i+2]].map(v=>v.toFixed(5)).join(','),[originalN[i],originalN[i+1],originalN[i+2]]);
   o.convertToFlatShadedMesh();const p=o.getVerticesData(B.VertexBuffer.PositionKind),normal=o.getVerticesData(B.VertexBuffer.NormalKind);for(let i=0;i<p.length;i+=3){const q=smoothN.get([p[i],p[i+1],p[i+2]].map(v=>v.toFixed(5)).join(','));if(q){const a=.36*q[0]+.64*normal[i],b=.36*q[1]+.64*normal[i+1],c=.36*q[2]+.64*normal[i+2],l=Math.hypot(a,b,c)||1;normal[i]=a/l;normal[i+1]=b/l;normal[i+2]=c/l;}}
   o.setVerticesData(B.VertexBuffer.NormalKind,normal);
  }return o;
 }
 function gem(g,x,y,z,r,h,c,rx=0,rz=0,yaw=null){const P=[],I=[],U=[],co=[],rings=[[-.50,.30],[-.34,1],[.17,1],[.50,.03]],N=6;
  for(let j=0;j<3;j++)for(let i=0;i<N;i++){let a=i*TAU/N,b=(i+1)*TAU/N,A=rings[j],D=rings[j+1],offset=P.length/3,t=.71+(i%3)*.13+(j===2?.09:0);const v=[[Math.cos(a)*A[1],A[0],Math.sin(a)*A[1]],[Math.cos(b)*A[1],A[0],Math.sin(b)*A[1]],[Math.cos(a)*D[1],D[0],Math.sin(a)*D[1]],[Math.cos(b)*D[1],D[0],Math.sin(b)*D[1]]];for(let [xx,yy,zz] of v){P.push(xx*r,yy*h,zz*r);U.push(xx,yy);co.push(t,t,t,1);}I.push(offset,offset+1,offset+2,offset+1,offset+3,offset+2);}
  const o=raw(g,gemM[c%gemM.length],P,I,U,co);o.position.set(x,y,z);o.rotation.set(rx,yaw===null?rand()*TAU:yaw,rz);return o;
 }
 function leaf(g,m,p,d,w=.12,l=.35,roll=0){const A=new V(...p),dir=new V(...d).normalize(),ref=Math.abs(dir.y)>.9?new V(1,0,0):V.Up(),side=V.Cross(dir,ref).normalize(),up=V.Cross(side,dir).normalize(),P=[],I=[],U=[];
  for(let j=0;j<=6;j++){const t=j/6,ctr=A.add(dir.scale(t*l)).add(up.scale(Math.sin(PI*t)*l*.14)),ww=Math.sin(PI*t)**.65*w;for(let i=0;i<3;i++){let k=i-1,p=ctr.add(side.scale(ww*k)).add(up.scale((i===1?1:0)*w*.15*Math.sin(PI*t)+k*roll));P.push(p.x,p.y,p.z);U.push(i/2,t);}if(j)for(let i=0;i<2;i++){let a=(j-1)*3+i;I.push(a,a+1,a+3,a+3,a+1,a+4);}}
  return raw(g,m,P,I,U);
 }
 function shrub(g,x,y,z,s=.8,palette=[leafA,leafB,leafD]){ell(g,leafD,x,y+.13*s,z,1.44*s,.42*s,1.2*s,0,8);for(let i=0;i<(compact?7:10);i++){let a=i*2.399,r=(i%3+1)/3*s*.56;leaf(g,pick(palette),[x+Math.cos(a)*r,y+.12*s+rand()*.22*s,z+Math.sin(a)*r],[Math.cos(a),.6+rand(),Math.sin(a)],.16*s,.70*s,.028);}}
 function reed(g,x,y,z,s=.8,c=leafA){for(let i=0;i<(compact?4:5);i++){let a=i*TAU/(compact?4:5)+rand()*.5;leaf(g,c,[x,y,z],[Math.cos(a)*.46,.85+rand()*.27,Math.sin(a)*.46],.075*s,.90*s,.014);}}
 function fern(g,x,y,z,s=.70,palette=[leafA,leafB,leafD]){
  const n=node('woodland-fern',g,x,y,z),count=compact?4:6;
  for(let j=0;j<count;j++){
   const a=j*TAU/count+rand()*.16,l=s*(.52+.25*rand()),h=s*(.35+.28*rand()),cx=Math.cos(a),cz=Math.sin(a),pts=[];
   for(let k=0;k<7;k++){const t=k/6,r=l*t;pts.push([cx*r,h*Math.sin(t*PI*.87),cz*r]);}
   tube(n,vine,pts,.009*s,5);
   for(let k=1;k<6;k++){let t=k/6,p=pts[k],w=.085*s*Math.sin(t*PI)**.5,len=.19*s*Math.sin(t*PI)**.52;for(let q of [-1,1])leaf(n,pick(palette),p,[cx*.40+q*-cz, .21,cz*.40+q*cx],w,len,.012);}
  }
  return n;
 }
 function flower(g,x,y,z,r=.10,m=M.roseGlow){
  tube(g,vine,[[x,y-r,z],[x+.04,y+r*.3,z],[x,y+1.55*r,z]],.012,5);
  leaf(g,leafA,[x,y,z],[1,.35,0],.44*r,1.25*r);
  // Real curved petal cups and a scalloped silhouette, not six flattened
  // full spheres per flower. The front/back petal shell is cheap enough to
  // keep flowers dense even beside the ride car on a phone.
  const P=[],I=[],U=[],co=[],cy=y+r*1.6;
  function petal(a){
   const ca=Math.cos(a),sa=Math.sin(a),point=(q,w,d)=>[x+(ca*q-sa*w)*r,cy+(sa*q+ca*w)*r,z+d*r];
   const ring=[[.10,0,.04],[.38,-.33,.02],[.77,-.44,.16],[1.02,-.26,.31],[1.10,0,.35],[1.02,.26,.31],[.77,.44,.16],[.38,.33,.02]];
   for(const front of [true,false]){
    const o=P.length/3,center=point(.65,0,front?.30:-.09);P.push(...center);U.push(.5,.5);co.push(.97,.95,.94,1);
    for(const [q,w,d] of ring){P.push(...point(q,w,front?d:d-.15));U.push(.5+w,.18+q*.73);const tone=clamp(.77+.22*q+.07*d,.70,1);co.push(tone,tone,tone,1);}
    for(let i=0;i<ring.length;i++){const a=o+i+1,b=o+(i+1)%ring.length+1;I.push(...(front?[o,a,b]:[o,b,a]));}
   }
  }
  for(let j=0;j<5;j++)petal(j*TAU/5+.12);
  raw(g,m,P,I,U,co);
  const q=[],ix=[],uv=[],N=8;for(let j=0;j<2;j++)for(let i=0;i<N;i++){const a=TAU*i/N,rr=r*(j?.31:.37);q.push(x+rr*Math.cos(a),cy+rr*Math.sin(a),z+r*(j?.47:.28));uv.push(.5+.5*Math.cos(a),.5+.5*Math.sin(a));}
  q.push(x,cy,z+r*.53);uv.push(.5,.5);for(let i=0;i<N;i++){const j=(i+1)%N;ix.push(i,j,i+N,j,j+N,i+N,N+i,N+j,2*N);}raw(g,M.yellow,q,ix,uv);
 }
 const artTextures=new Map();
 // The painted sets already contain richly authored artwork. Use full
 // resolution on desktop, but keep compact decoded GPU storage beneath
 // a 768px long edge. A painted canvas is usable immediately during
 // asynchronous preparation; no staging frame is blank or white.
 const scenicDimensions={window:[700,700],finale:[1440,960],mirror:[680,1020],peaceful:[1500,750],'finale-edge':[420,960],forest:[1200,800],foliage:[900,600]};
 function scenicTexture(file,fallback){
  if(artTextures.has(file))return artTextures.get(file);
  const url=new URL('./art/'+file+'.webp?v=snowvisual2',import.meta.url).href,alpha=file==='mirror'||file==='foliage',src= scenicDimensions[file];
  let tx;
  if(compact&&typeof Image==='function'&&src){
   const scale=Math.min(1,768/Math.max(...src)),width=Math.round(src[0]*scale),height=Math.round(src[1]*scale);
   tx=new B.DynamicTexture('snow-compact-scenic-'+file,{width,height},scene,true,B.Texture.TRILINEAR_SAMPLINGMODE);
   const ctx=tx.getContext(),actual=tx.getSize(),W=actual.width,H=actual.height;
   tx.hasAlpha=alpha;tx.metadata={snowScenic:true,file,compact:true,width:W,height:H,assetReady:false,sourceWidth:src[0],sourceHeight:src[1]};
   fallback(ctx,W,H);tx.update(true);
   let image=new Image(),disposed=false;
   const release=()=>{if(image){image.onload=null;image.onerror=null;image.removeAttribute?.('src');image=null;}};
   tx.onDisposeObservable?.addOnce(()=>{disposed=true;release();});
   image.onload=()=>{
    if(disposed||scene.isDisposed||!scene.textures.includes(tx)){release();return;}
    try{ctx.clearRect(0,0,W,H);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,W,H);tx.update(true);tx.metadata.assetReady=true;}
    catch{fallback(ctx,W,H);tx.update(true);tx.metadata.assetUnavailable=true;}
    finally{release();}
   };
   image.onerror=()=>{if(!disposed&&scene.textures.includes(tx))tx.metadata.assetUnavailable=true;release();};
   image.src=url;
  }else{
   tx=new B.Texture(url,scene,false,true,B.Texture.TRILINEAR_SAMPLINGMODE);tx.hasAlpha=alpha;
   tx.metadata={snowScenic:true,file,compact:false,sourceWidth:src?.[0],sourceHeight:src?.[1]};
  }
  tx.name='snow-original-'+file;tx.wrapU=tx.wrapV=B.Texture.CLAMP_ADDRESSMODE;artTextures.set(file,tx);textures.push(tx);return tx;
 }
 function painting(g,name,x,y,z,w,h,yaw,fn,base='#263c64'){
  const m=mat('painted-'+name,base,.34,.02);m.backFaceCulling=false;
  if(typeof document!=='undefined'&&!m.diffuseTexture){
   const nightCeiling=name==='forest-ceiling-painted'||name.startsWith('upper-night-canopy-');
   let file=name==='finale-canopy-painted'||nightCeiling?null:name==='mirror-spirit'?'mirror':name==='blue-woodland-window'?'window':name==='finale-left-painted-palace'?'finale':name.startsWith('finale-wing')?'finale-edge':name.startsWith('finale-')?'peaceful':name.includes('forest')||name.includes('vultures')?'forest':null;
   let tx;
   if(nightCeiling){
    const key='night-overhead-shared';tx=artTextures.get(key);
    if(!tx){const W=compact?512:1024,H=compact?320:640;tx=new B.DynamicTexture('snow-night-overhead-shared',{width:W,height:H},scene,true);forestCeilingPaint(tx.getContext(),W,H);tx.update(true);artTextures.set(key,tx);textures.push(tx);}
   }else if(file){tx=scenicTexture(file,fn);if(file==='mirror'){tx.hasAlpha=true;m.useAlphaFromDiffuseTexture=true;m.transparencyMode=B.Material.MATERIAL_ALPHABLEND;}}
   else{const W=compact?512:1024,H=compact?320:640;tx=new B.DynamicTexture('scenic-paint-'+name,{width:W,height:H},scene,true);fn(tx.getContext(),W,H);tx.update(true);textures.push(tx);}
   tx.wrapU=tx.wrapV=B.Texture.CLAMP_ADDRESSMODE;m.diffuseTexture=tx;m.emissiveTexture=tx;m.diffuseColor=C.Black();m.emissiveColor=C.Black();m.specularColor=C.Black();m.disableLighting=true;
  }
  const o=mesh(g,m,x,y,z,B.MeshBuilder.CreatePlane('painted-scenic-flat',{width:w,height:h,sideOrientation:B.Mesh.DOUBLESIDE},scene));o.rotation.y=yaw;return o;
 }
 let foliageMat=null;
 function woodlandFlat(g,x,y,z,w,h,yaw=0,flip=false){
  if(typeof document==='undefined')return;
  if(!foliageMat){
   const t=scenicTexture('foliage',(ctx,W,H)=>{
    // Original procedural fallback alpha foliage, painted from the lower
    // layer up. It stays visible if the local decorative artwork fails.
    ctx.clearRect(0,0,W,H);
    const colours=['#23443c','#35665a','#478474','#547e51'];
    for(let j=0;j<4;j++)for(let i=0;i<17;i++){
      const x=(i+.42*Math.sin(i*8+j))*W/16,y=H*(1-.10*j),len=H*(.18+.08*j+.05*Math.sin(i*2.4)),wid=W*.034;
      const a=Math.sin(i*2.7+j)*.65,dx=Math.sin(a)*len,dy=-Math.cos(a)*len;
      ctx.fillStyle=colours[j];ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+dx*.45-wid,y+dy*.48,x+dx,y+dy);ctx.quadraticCurveTo(x+dx*.55+wid,y+dy*.55,x,y);ctx.fill();
    }
   });t.name='snow-woodland-foreground';
   foliageMat=mat('woodland-cutout','#ffffff',.25,.02);foliageMat.diffuseTexture=t;foliageMat.opacityTexture=t;foliageMat.useAlphaFromDiffuseTexture=true;foliageMat.emissiveTexture=t;foliageMat.emissiveColor.set(.06,.07,.09);foliageMat.alphaCutOff=.36;foliageMat.transparencyMode=B.Material.MATERIAL_ALPHATEST;foliageMat.backFaceCulling=false;foliageMat.twoSidedLighting=true;
  }
  const o=mesh(g,foliageMat,x,y+h*.5,z,B.MeshBuilder.CreatePlane('scenic-woodland-cutout',{width:w,height:h,sideOrientation:B.Mesh.DOUBLESIDE},scene));o.rotation.y=yaw;if(flip){const uv=o.getVerticesData(B.VertexBuffer.UVKind);for(let i=0;i<uv.length;i+=2)uv[i]=1-uv[i];o.setVerticesData(B.VertexBuffer.UVKind,uv);}return o;
 }
 // Ground texture designs distinguish the old cottage's floorboards,
 // stone castle paving and mossy woodland dirt. The tiny tile repeats
 // with world-proportional UVs instead of stretching over the whole room.
 const groundM=new Map();
 function groundSet(g,L,id){
  const kind=['boarding','unload','cottage'].includes(id)?'wood':['mirror','dungeon','cauldron','queen-window','vultures'].includes(id)?'stone':id==='finale'?'meadow':id==='mine'?'ore':'forest';
  if(!groundM.has(kind)){
   const colors={wood:'#865e42',stone:'#77756f',meadow:'#385d4d',ore:'#4e5368',forest:'#4c493b'},m=mat('ride-ground-'+kind,colors[kind],kind==='meadow'?.21:.15,.055);
   const N=compact?192:256,pixels=new Uint8Array(N*N*4),hash=(x,y)=>{const a=Math.sin(x*127.1+y*311.7+23.7)*43758.5453;return a-Math.floor(a);},noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,s=u*u*(3-2*u),t=v*v*(3-2*v);return mix(mix(hash(i,j),hash(i+1,j),s),mix(hash(i,j+1),hash(i+1,j+1),s),t);};
   const fract=x=>x-Math.floor(x);
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const u=x/N,v=y/N,weather=noise(u*7,v*8),fine=noise(u*29,v*31),micro=hash(x,y);
    let value=.83+.14*(weather-.5)+.10*(fine-.5)+.045*(micro-.5),r=1,gc=1,bc=1;
    if(kind==='wood'){
      const row=Math.floor(u*9),a=fract(u*9),tile=fract(v*3+row*.381),j=Math.floor(v*3+row*.381),
       seam=Math.min(a,1-a,tile*2.4,(1-tile)*2.4),
       flow=u*91+noise(u*8,v*5)*2.2+.24*Math.sin(v*TAU*2),
       grain=Math.pow(.5+.5*Math.sin(TAU*flow),10),ridge=Math.pow(.5+.5*Math.cos(TAU*(flow+.18)),13),
       tone=.83+.17*hash(row,j)-.18*grain+.08*ridge+.07*(weather-.5)+.04*(micro-.5);
      value=seam<.016?.38:seam<.041?tone*.82:tone;r=1.05;gc=.98;bc=.92+.05*weather;
    }else if(kind==='stone'){
      // Staggered, naturally variegated flagstones with feathered damp
      // grout and chiseled wear. Narrow seams, not a painted black grid.
      const rows=6,cols=6,j=Math.floor(v*rows),vv=fract(v*rows),uu=fract(u*cols+(j%2)*.5),i=Math.floor(u*cols+(j%2)*.5);
      const wobble=.014*Math.sin(TAU*(uu*2+vv*4+i)),dist=Math.min(uu,1-uu,vv,1-vv)+wobble;
      const tone=.79+.16*hash(i,j)+.12*(weather-.5)+.08*(fine-.5)+.045*(micro-.5);
      value=dist<.017?.43:dist<.055?tone*.86:tone;r=1.03;gc=.99+.035*weather;bc=.98;
    }else if(kind==='ore'){
      const lines=Math.abs(Math.sin(TAU*(u*6+v*3+.72*weather))),cleft=Math.max(0,1-lines/.13);
      value=.82+.14*(weather-.5)+.11*(fine-.5)-.16*cleft;
    }else{
      // Leaf litter and soft patches of accumulated earth. True plants
      // remain 3-D or scenic flats; the floor adds scale without more meshes.
      const tu=u*22,tv=v*20,i=Math.floor(tu),j=Math.floor(tv),du=fract(tu)-.5,dv=fract(tv)-.5,
       angle=hash(i,j)*TAU,a=du*Math.cos(angle)+dv*Math.sin(angle),b=-du*Math.sin(angle)+dv*Math.cos(angle),
       leaf=Math.max(0,1-Math.hypot(a/.32,b/.14))*Math.max(0,(hash(i+1,j+2)-.33)*1.4);
      value=.76+.18*weather+.08*(fine-.5)+.12*leaf+.055*(micro-.5);
      r=1+.12*leaf;gc=1.02+.04*weather;bc=.96-.09*leaf;
    }
    const k=4*(y*N+x);pixels.set([r,gc,bc].map(ch=>clamp(Math.round(value*ch*255),0,255)).concat(255),k);
   }
   const t=B.RawTexture.CreateRGBATexture(pixels,N,N,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);t.name='snow-floor-'+kind;t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;m.diffuseTexture=t;textures.push(t);groundM.set(kind,m);
  }
  const o=mesh(g,groundM.get(kind),0,.004,0,B.MeshBuilder.CreateGround('snow-floor-finished',{width:12.1,height:L-.14,subdivisions:1},scene)),uv=o.getVerticesData(B.VertexBuffer.UVKind);for(let i=0;i<uv.length;i+=2){uv[i]*=kind==='wood'?3:4;uv[i+1]*=L/(kind==='wood'?3:2.8);}o.setVerticesData(B.VertexBuffer.UVKind,uv);
  if(['mine','forest','cliff','finale','boat','apple'].includes(id))for(let s of [-1,1])for(let z=-L/2+.72;z<L/2;z+=(compact?1.15:.9)){
   const x=s*(2.45+rand()*.80);rockShape(g,pick(id==='mine'?ore:[stoneC,moss,barkLo]),x,.050,z,.23+rand()*.28,.11+rand()*.10,.28+rand()*.34,rand()*TAU);
   if(id!=='mine')reed(g,s*(2.36+rand()*.23),.017,z+.16,.32+rand()*.28,pick([leafD,leafA,leafC]));
  }
 }
 // Rounded/beveled stones have their own normal vectors; joints are not
 // a flat repeating box seam pattern. Compact mode avoids excessive mesh detail.
 function ashlar(g,m,x,y,z,w,h,d,r=.042,ry=0){
  return bridgeAshlar(g,m,x,y,z,w,h,d,r,ry);
 }
 function forestPaint(ctx,W,H,mode='night'){
  const grad=ctx.createLinearGradient(0,0,0,H),t=mode==='finale'?['#153a83','#366ca8','#427772']:mode==='cottage'?['#374a7a','#6595bd','#315c55']:['#151f48','#283e77','#1a2d49'];grad.addColorStop(0,t[0]);grad.addColorStop(.62,t[1]);grad.addColorStop(1,t[2]);ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
  const rng=i=>{let x=Math.sin(i*298.11+31.1)*47223.38;return x-Math.floor(x);};
  for(let k=0;k<4;k++){ctx.fillStyle=(mode==='finale'?['#658fb3','#386d83','#2b6266','#244f57']:mode==='cottage'?['#658cac','#48738f','#38696e','#2d595f']:['#303e73','#263e65','#213656','#182b49'])[k];
   for(let i=-1;i<17;i++){const x=(i+.6*rng(i+k*9))*W/13,y=H*(.65+.075*k),h=H*(.32+.12*k+.12*rng(i+k*31)),w=W*(.036+.010*k);ctx.beginPath();ctx.moveTo(x-w*.23,y);ctx.quadraticCurveTo(x-w*.12,y-h*.40,x-w*.42,y-h*.72);ctx.quadraticCurveTo(x-w*.92,y-h*.83,x-w*.75,y-h);ctx.quadraticCurveTo(x-w*.23,y-h*.86,x,y-h*.67);ctx.quadraticCurveTo(x+w*.26,y-h*.93,x+w*.8,y-h);ctx.quadraticCurveTo(x+w*.53,y-h*.67,x+w*.24,y-h*.49);ctx.quadraticCurveTo(x+w*.06,y-h*.26,x+w*.30,y);ctx.fill();if(mode!=='night'||k<2){ctx.beginPath();ctx.ellipse(x,y-h*.90,w*1.70,h*.20,0,0,TAU);ctx.fill();ctx.beginPath();ctx.ellipse(x+w*.68,y-h*.63,w*1.3,h*.17,-.42,0,TAU);ctx.fill();}}
   ctx.beginPath();ctx.moveTo(0,H);for(let i=0;i<=13;i++)ctx.lineTo(i*W/13,H*(.70+.051*k)+Math.sin(i*2+k)*H*.037);ctx.lineTo(W,H);ctx.fill();
  }
 }
 const paintedWall=(g,name,s,L,mode)=>painting(g,name,s*5.88,2.68,0,L-.27,5.20,s>0?PI/2:-PI/2,(ctx,W,H)=>forestPaint(ctx,W,H,mode),mode==='finale'?'#315e8e':'#213650');
 function crock(g,x,y,z,r=.15,h=.30,m=pottery,lid=false){
  const n=node('turned-pottery',g,x,y,z),P=[],I=[],U=[],N=nseg(21),rings=[[0,.54],[.08,.79],[.20,1],[.54,1.035],[.78,.75],[.94,.53],[1,.59],[1,.44],[.84,.41]];
  for(let j=0;j<rings.length;j++){const [yy,rr]=rings[j];for(let i=0;i<N;i++){const a=i*TAU/N;P.push(Math.sin(a)*rr*r,yy*h,Math.cos(a)*rr*r);U.push(i/N,yy);if(j){const a=(j-1)*N+i,b=(j-1)*N+(i+1)%N;I.push(a,a+N,b,b,a+N,b+N);}}}
  raw(n,m,P,I,U);cylinder(n,woodDark,0,.89*h,0,.42*r,.42*r,.012,0,0,N);
  if(lid){ell(n,m,0,1.0*h,0,r*1.18,h*.20,r*1.18,0,12);ell(n,m,0,1.10*h,0,r*.29,r*.29,r*.29,0,10);}else if(h>.26)tube(n,m,[[r*.64,h*.78,0],[r*1.17,h*.76,0],[r*1.31,h*.53,0],[r*1.08,h*.29,0],[r*.83,h*.27,0]],r*.12,8);
  return n;
 }
 function dish(g,x,y,z,r=.18,m=pottery,tilt=0){
  const n=node('turned-dish',g,x,y,z);n.rotation.x=tilt;
  // Closed hand-thrown porcelain profile with a visible concave bowl,
  // rolled lip and tiny foot. Much cheaper than a dense torus per plate.
  const N=compact?12:20,rings=[[.02,.006],[.48,.006],[.56,.016],[.73,.024],[.94,.048],[.94,.060],[.86,.063],[.71,.045],[.47,.027],[.02,.026]],P=[],I=[],U=[],co=[];
  for(let j=0;j<rings.length;j++){const [rr,yy]=rings[j];for(let k=0;k<N;k++){const a=k*TAU/N;P.push(rr*r*Math.cos(a),yy*(.80+r/.65),rr*r*Math.sin(a));U.push(k/N,j/(rings.length-1));const tone=j<2?.76:j<4?.89:j===5?1.0:.96;co.push(tone,tone,tone,1);if(j){const A=(j-1)*N+k,B=(j-1)*N+(k+1)%N;I.push(A,A+N,B,B,A+N,B+N);}}}
  raw(n,m,P,I,U,co);return n;
 }
 function furniture(g,x,y,z,w,d,h=.83){const n=node('carved-furniture',g,x,y,z);box(n,woodLight,0,h,0,w,.14,d);box(n,woodDark,0,h-.081,0,w+.045,.036,d+.045);for(let s of [-1,1])for(let t of [-1,1]){const x=s*(w*.5-.12),z=t*(d*.5-.12);taper(n,woodDark,[[x,.045,z],[x+s*.02,.24,z],[x,h-.19,z],[x,h-.07,z]],[.084,.052,.062,.092],10,.025);}for(let s of [-1,1]){box(n,woodDark,0,.32,s*(d/2-.12),w-.17,.10,.08);box(n,woodDark,s*(w/2-.12),.32,0,.10,.10,d-.15);}return n;}
 function scallops(g,x,y,z,w){const N=Math.ceil(w/.30),dx=w/N;box(g,woodDark,x,y+.10,z,w,.20,.11);for(let i=0;i<N;i++){const xx=x-w/2+(i+.5)*dx;ell(g,woodLight,xx,y,z+.025,dx*.97,.24,.15,0,10);ell(g,woodDark,xx,y-.012,z+.103,.051,.051,.022,0,6);}}
 function ring(g,m,x,y,z,rx,ry,r=.028){return tube(g,m,Array.from({length:37},(_,i)=>[x+rx*Math.cos(i*TAU/36),y+ry*Math.sin(i*TAU/36),z]),r,8);}

 const haloMaterials=new Map();
 function softGlow(g,x,y,z,size,col,yaw=0,opacity=.18){
  if(!haloMaterials.has(col)){
   const N=64,P=new Uint8Array(N*N*4),color=C.FromHexString(col);for(let yy=0;yy<N;yy++)for(let xx=0;xx<N;xx++){const r=Math.hypot((xx+.5-N/2)/(N/2),(yy+.5-N/2)/(N/2)),f=Math.max(0,1-r)**2.8;P.set([Math.round(color.r*255),Math.round(color.g*255),Math.round(color.b*255),Math.round(255*f)],(yy*N+xx)*4);}
   const t=B.RawTexture.CreateRGBATexture(P,N,N,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);t.hasAlpha=true;t.wrapU=t.wrapV=B.Texture.CLAMP_ADDRESSMODE;textures.push(t);
   const m=mat('glow-halo-'+col.slice(1),col,.7,.01);m.diffuseTexture=t;m.opacityTexture=t;m.useAlphaFromDiffuseTexture=true;m.emissiveTexture=t;m.disableLighting=true;m.backFaceCulling=false;m.transparencyMode=B.Material.MATERIAL_ALPHABLEND;m.alpha=.23;m.disableDepthWrite=true;haloMaterials.set(col,m);
  }
  const o=mesh(g,haloMaterials.get(col),x,y,z,B.MeshBuilder.CreatePlane('subtle-local-light-halo',{width:size,height:size,sideOrientation:B.Mesh.DOUBLESIDE},scene));o.rotation.y=yaw;o.visibility=opacity/.23;return o;
 }
 function cottageSet(g,L,figure){
  const wall=node('cottage-timber-wall',g,-5.63,.36,0);wall.rotation.y=PI/2;const plaster=mat('cottage-aged-plaster','#c7af90',.11,.035);applyHeroSurface(plaster,heroSurfaces.stucco,{specular:.025,power:22});
  for(let z=-L/2+.42;z<L/2;z+=.43){box(g,woodLight,-4.34,.353,z,3.08,.045,.41);box(g,woodDark,4.34,.352,z,3.08,.044,.41);}
  box(wall,woodDark,0,2.17,-.08,L-.24,4.36,.16);
  for(let x=-L/2+.8;x<L/2-.28;x+=2.25){box(wall,plaster,x,2.17,.006,2.055,4.31,.14);box(wall,woodDark,x-.98,2.2,.17,.18,4.4,.21);box(wall,woodLight,x,1.07,.14,2.1,.15,.13);beam(wall,woodDark,[x-.94,3.3,.16],[x+.89,4.29,.16],.15,.12);for(let a of [-1,1])ell(wall,woodEdge,x-.98,2.2+a*.90,.28,.055,.055,.025,0,7);}
  // Paris-inspired carved running scroll band, built in relief from
  // front/ridge/beveled strips. Existing oak material and no new textures.
  box(wall,woodDark,0,4.02,.26,L-.50,.40,.25);
  for(const y of [3.83,4.21])box(wall,woodEdge,0,y,.405,L-.47,.045,.047);
  const trimCount=Math.floor((L-.9)/.88),trimW=(L-.90)/trimCount;
  function reliefSpiral(cx,cy,side){
   const P=[],I=[],U=[],N=compact?10:16;
   for(let j=0;j<=N;j++){
    const t=j/N,a=side*(t*PI*1.74+.15),r=.156*(1-.68*t),width=.024*(1-.45*t),x=cx+r*Math.cos(a),y=cy+r*Math.sin(a);
    for(let k=0;k<3;k++){
     const q=k-1;P.push(x+q*width*Math.cos(a),y+q*width*Math.sin(a),.404+(k===1?.035:.004));U.push(k/2,t);
    }
    if(j)for(let k=0;k<2;k++){const q=(j-1)*3+k;I.push(q,q+3,q+1,q+1,q+3,q+4);}
   }
   raw(wall,woodLight,P,I,U);
  }
  for(let i=0;i<trimCount;i++){const x=-L/2+.45+(i+.5)*trimW;reliefSpiral(x-.18,4.02,1);reliefSpiral(x+.18,4.02,-1);}
  function windowPanel(X){
   const w=node('woodland-window',wall,X,2.65,.22);box(w,woodDark,0,0,0,1.90,1.81,.17);box(w,woodLight,0,0,.090,1.75,1.65,.09);
   painting(w,'blue-woodland-window',0,0,.15,1.56,1.44,PI,(ctx,W,H)=>{forestPaint(ctx,W,H,'cottage');const gl=ctx.createRadialGradient(W*.43,H*.31,0,W*.43,H*.31,H*.57);gl.addColorStop(0,'rgba(171,248,255,.38)');gl.addColorStop(1,'rgba(31,75,126,.03)');ctx.fillStyle=gl;ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#18304f';ctx.beginPath();ctx.moveTo(0,H*.91);ctx.quadraticCurveTo(W*.23,H*.70,W*.39,H*.80);ctx.quadraticCurveTo(W*.55,H*.95,W,H*.76);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
    for(let x of [W*.14,W*.77]){let y=H*.82;ctx.fillStyle='#b7ced9';ctx.beginPath();ctx.ellipse(x,y,W*.045,H*.085,0,0,TAU);ctx.fill();ctx.beginPath();ctx.ellipse(x+W*.028,y-H*.093,W*.028,H*.05,0,0,TAU);ctx.fill();for(let s of [-1,1]){ctx.beginPath();ctx.ellipse(x+W*(.028+s*.021),y-H*.156,W*.012,H*.048,s*.24,0,TAU);ctx.fill();}}},'#659bc8');
   for(let s of [-1,1]){box(w,woodLight,s*.783,0,.19,.10,1.49,.10);box(w,woodLight,0,s*.73,.19,1.57,.092,.10);const sh=node('shutter',w,s*.99,0,.12);sh.rotation.y=s*-.18;box(sh,woodDark,0,0,0,.43,1.55,.10);for(let j=0;j<6;j++)for(let i=0;i<2;i++){
     const x=-.095+i*.19,y=-.60+j*.23,r=.087,k=(i+j*3)%4,material=[woodEdge,bluePot,pottery,clay][k];
     const P=[x,y,.066],I=[],U=[.5,.5];for(let n=0;n<7;n++){const a=n*TAU/7;P.push(x+r*Math.cos(a),y+r*Math.sin(a),.057);U.push(.5+.5*Math.cos(a),.5+.5*Math.sin(a));I.push(0,1+(n+1)%7,1+n);}raw(sh,material,P,I,U);
    }for(const yy of [-.69,.69])box(sh,woodEdge,0,yy,.08,.39,.045,.05);}
   box(w,woodDark,0,0,.21,.065,1.46,.09);box(w,woodDark,0,0,.21,1.54,.065,.09);box(w,woodLight,0,-.83,.22,2.10,.18,.27);scallops(w,0,.89,.22,2.02);
  }
  [-4.2,1.4,5.7].forEach(windowPanel);
  // The refurbished cottage has woodland animals peeking through the blue
  // window. Retain the painted woodland depth, but give the foreground real
  // faces and cast shadows by locating small sculpted animals on the sill.
  const sill=node('window-animals',wall,-4.20,1.86,.31);sill.scaling.setAll(.65);
  deer(sill,-.59,0,-.10,.24);rabbit(sill,.13,.015,.04,-.24);rabbit(sill,.63,.015,-.06,.29);
  sculptBird(wall,-.05,4.27,.34,false,0).scaling.setAll(.33);
  for(let x of [-1.25,3.71]){box(wall,woodDark,x,3.63,.28,.62,.77,.10);box(wall,woodLight,x,3.63,.34,.54,.68,.05);for(let j=0;j<3;j++){dish(wall,x,3.39+j*.23,.39,.23,bluePot,PI/2);ring(wall,woodEdge,x,3.39+j*.23,.43,.17,.17,.019);}}for(let x of [-5.9,-.7,4.1]){box(wall,woodLight,x,.73,.17,1.03,.71,.12);for(let j=0;j<4;j++)box(wall,woodDark,x-.39+j*.26,.73,.235,.045,.68,.035);scallops(wall,x,1.12,.25,1.05);}
  // A small handcarved oval clock, placed above the laundry line
  // beside the running timber relief, without moving any performers.
  const clock=node('carved-cottage-clock',wall,-.05,3.47,.30);
  box(clock,woodDark,0,-.12,0,.61,.92,.12);
  ell(clock,woodLight,0,.16,.067,.77,.77,.21,0,12);
  ell(clock,woodEdge,0,.16,.181,.60,.60,.038,0,12);
  ell(clock,pottery,0,.16,.204,.50,.50,.025,0,12);
  for(let j=0;j<12;j++){const a=TAU*j/12;box(clock,woodDark,.206*Math.sin(a),.16+.206*Math.cos(a),.224,.023,.048,.016,0,-a);}
  beam(clock,woodDark,[0,.16,.237],[-.070,.290,.237],.025,.018);beam(clock,woodDark,[0,.16,.238],[.139,.10,.238],.020,.015);
  box(clock,woodLight,0,-.28,.07,.45,.27,.08);
  // Timber boarding closes the stage void with a continuous warm ceiling.
  // Fine alternating boards and shallow oak ribs read softly under the set lights.
  const roof=[mat('cottage-ceiling-aged-oak','#705645',.32,.025),mat('cottage-ceiling-honey-oak','#80604a',.30,.025),mat('cottage-ceiling-umber','#68503f',.30,.02)];
  for(const m of roof)applyHeroSurface(m,heroSurfaces.oak,{specular:.026,power:24});
  const roofCount=28,step=11.90/roofCount;
  for(let i=0;i<roofCount;i++)box(g,roof[(i*7)%3],-5.95+(i+.5)*step,5.145,0,step-.009,.075,L-.07);
  for(let z=-L/2+1;z<L/2;z+=3.5){box(g,woodDark,0,4.985,z,11.8,.17,.21);box(g,woodLight,0,4.88,z,11.76,.045,.13);for(let s of [-1,1]){beam(g,woodDark,[s*5.56,4.88,z],[s*1.69,4.47,z],.15,.17);beam(g,woodLight,[s*5.56,4.62,z],[s*4.5,3.57,z],.12,.13);}}
  const wash=node('wash-basin',g,-4.38,.38,-4.35);wash.rotation.y=PI/2;furniture(wash,0,0,0,1.66,.72,.79);ell(wash,bluePot,0,.916,.125,1.12,.21,.54,0,14);ell(wash,M.water,0,1.001,.125,.93,.023,.43,0,12);
  for(let i=0;i<4;i++){const dishN=dish(wash,-.46+Math.sin(i*.9)*.037,.91+i*.060,.14,.19+.026*(4-i),i%2?bluePot:pottery,-.12+.05*i);dishN.rotation.z=(i-2)*.045;}crock(wash,.64,.87,-.17,.16,.42,pottery,true);
  const board=node('washboard',wash,.15,1.08,-.22);board.rotation.x=-.32;box(board,woodLight,0,0,0,.51,.70,.069);box(board,pewter,0,0,.043,.40,.50,.022);for(let i=0;i<11;i++)box(board,woodEdge,0,-.23+i*.046,.063,.40,.019,.018);for(let s of [-1,1])box(board,woodDark,s*.244,-.11,.011,.074,.93,.097);
  crock(wash,-.51,.01,.02,.232,.43,woodLight);for(let j=0;j<3;j++)dish(wash,.44,.19+j*.055,.13,.19,bluePot);
  // Distinct stacks of freshly washed dishes and little pots catch the
  // turquoise window light; small props are batched with the existing set.
  for(let i=0;i<5;i++)dish(wash,.30+.028*Math.sin(i),.92+i*.036,.23,.17+(4-i)*.014,i%3===0?bluePot:pottery,-.04);
  for(let i=0;i<3;i++){const cup=crock(wash,-.13+i*.14,.91,-.13,.073,.11,i%2?clay:pottery);cup.rotation.z=(i-1)*.25;}
  const bucket=crock(wash,-.74,.025,.25,.19,.27,woodLight);tube(bucket,M.iron,Array.from({length:25},(_,i)=>[.19*Math.cos(i*TAU/24),.18,.19*Math.sin(i*TAU/24)]),.012,6);
  softGlow(wall,-4.20,2.26,.37,1.2,'#4cdefa',0,.08);
  for(let x of [-2.65,3.55]){box(wall,woodDark,x,1.51,.27,1.52,.13,.35);scallops(wall,x,1.42,.43,1.52);box(wall,woodDark,x,2.20,.24,1.52,.10,.26);for(let j=0;j<4;j++){crock(wall,x-.60+j*.37,1.57,.31,.11+.02*(j%2),.26+.08*(j%2),[pottery,bluePot,clay][j%3],!!(j%2));dish(wall,x-.60+j*.37,2.27,.29,.13,pottery,-.23);}}
  const line=node('washing-line',wall,0,1.98,.43);tube(line,woodEdge,[[-2.40,.55,0],[-.75,.24,.10],[.75,.24,.10],[2.4,.55,0]],.013,5);
  for(let i=0;i<5;i++){const t=node('laundry',line,-1.85+i*.82,.52-.23*Math.sin(i*PI/4),.10);t.rotation.z=(rand()-.5)*.18;if(i===1||i===3){box(t,cloth,0,-.16,0,.18,.32,.04);ell(t,cloth,.076,-.31,.01,.28,.14,.06,0,9);box(t,clothGold,0,-.03,.025,.20,.065,.02);}else{box(t,i%2?clothBlue:clothGold,0,-.19,0,.33,.39,.035);for(let k=0;k<3;k++)box(t,woodLight,0,-.28+k*.035,.025,.31,.016,.010);}box(t,woodLight,-.10,.02,.01,.035,.09,.04);}
  // Stair joinery is fully dimensional: two sloped carved stringers
  // support rounded tread nosings, turned spindles and the existing railing.
  function turnedPost(x,y,z,scale=1){
   const rings=[[0,.082],[.065,.087],[.10,.058],[.17,.042],[.25,.060],[.34,.071],[.44,.043],[.54,.055],[.60,.086],[.65,.078],[.72,.052],[.77,.025]],N=compact?8:12,P=[],I=[],U=[],co=[];
   for(let j=0;j<rings.length;j++){const [h,r]=rings[j];for(let i=0;i<N;i++){const a=i*TAU/N;P.push(x+r*scale*Math.cos(a),y+h*scale,z+r*scale*Math.sin(a));U.push(i/N,h*1.8);const t=.86+.12*Math.cos(a-.6);co.push(t,t,t,1);if(j){const A=(j-1)*N+i,B=(j-1)*N+(i+1)%N;I.push(A,A+N,B,B,A+N,B+N);}}}raw(g,woodLight,P,I,U,co);
  }
  for(const s of [-1,1]){
   beam(g,woodDark,[-3.90+s*.73,.32,-7.31],[-3.90+s*.73,1.94,-2.45],.17,.24);
   beam(g,woodLight,[-3.90+s*.79,.44,-7.29],[-3.90+s*.79,2.04,-2.43],.064,.085);
  }
  for(let i=0;i<8;i++){let z=-7+i*.57,y=.38+i*.215;
   box(g,woodDark,-3.90,y,z,1.48,.22,.57);box(g,woodLight,-3.90,y+.11,z,1.56,.067,.60);
   tube(g,woodEdge,[[-4.65,y+.131,z-.292],[-3.15,y+.131,z-.292]],.034,compact?5:7);
   for(let q of [-1,1]){turnedPost(-3.90+q*.69,y+.13,z);if(i===0||i===7)box(g,woodDark,-3.90+q*.69,y+.20,z,.13,.21,.13);}
  }
  for(let s of [-1,1])tube(g,woodLight,[[-3.90+s*.69,1.25,-7.18],[-3.90+s*.69,2.05,-5.0],[-3.90+s*.69,2.82,-2.84]],.065,7);
  box(g,woodLight,-3.90,2.00,-2.17,1.56,.14,1.36);figure(g,'snow',-4.0,2.075,-2.45,.79,2.10);
  // Seven individually posed performers around their tiny hand-carved table.
  box(g,cloth,-3.81,.395,3.03,3.45,.032,5.05);box(g,clothGold,-3.81,.417,3.03,3.27,.016,4.87);box(g,cloth,-3.81,.429,3.03,3.05,.012,4.64);
  for(let i=0;i<9;i++)for(let s of [-1,1])box(g,clothGold,-3.81+s*1.40,.439,1.04+i*.48,.14,.012,.14,PI/4);
  const table=furniture(g,-4.25,.38,3.64,1.33,2.40,.83);for(let j=0;j<4;j++){crock(table,-.37+.24*(j%2),.92,-.66+j*.43,.10,.22,[clay,pottery,bluePot][j%3],j%2===0);dish(table,.36,.93,-.66+j*.44,.15,bluePot);}
  [[-2.65,1.54,2.04],[-2.69,2.83,1.95],[-2.91,4.08,2.08],[-4.21,.76,2.15],[-4.69,2.02,2.06],[-4.71,4.84,1.93],[-3.09,5.38,2.15]].forEach(([x,z,a],i)=>figure(g,'dwarf'+i,x,.44,z,.84,a));
  const hearth=node('carved-oven',g,4.73,.37,2.63);hearth.rotation.y=-PI/2;box(hearth,woodDark,0,1.48,-.13,2.22,3.1,.35);
  for(let i=0;i<11;i++)for(let s of [-1,1])rockShape(hearth,pick([stoneA,stoneB,stoneC]),s*(i<4?.83:.78),.20+i*.255,.12,.56,.30,.49,rand()*.3);
  for(let i=0;i<=10;i++){let a=i*PI/10;rockShape(hearth,pick([stoneA,stoneB,stoneC]),.64*Math.cos(a),1.10+.64*Math.sin(a),.15,.37,.33,.52,a);}
  box(hearth,voidM,0,.57,.13,1.23,1.07,.11);ell(hearth,voidM,0,1.06,.13,1.27,1.10,.11,0,16);box(hearth,stoneA,0,.06,.28,1.67,.18,.82);box(hearth,woodLight,0,1.87,.27,2.28,.17,.65);scallops(hearth,0,1.73,.54,2.14);
  for(let j=0;j<5;j++)taper(hearth,j%2?M.fire:flame,[[(j-2)*.19,.12,.30],[(j-2)*.19-.052,.29,.33],[(j-2)*.19+.034,.49,.35],[(j-2)*.19+.02,.62,.30]],[.11,.14,.045,.002],10,.18);
  for(let j=0;j<4;j++)crock(hearth,-.83+j*.56,1.98,.24,.15,.29,[bluePot,pottery,clay][j%3],j!==2);
  box(hearth,woodLight,0,2.73,.31,1.42,.10,.12);for(let j=0;j<5;j++){let x=-.54+j*.27;tube(hearth,copper,[[x,2.62,.39],[x,2.29,.39]],.025,6);ell(hearth,j%2?copper:pewter,x,2.25,.40,.21,.19,.067,0,11);}
  for(let z of [-3.5,-1.5,5.5]){const chair=furniture(g,4.2,.38,z,.76,.68,.58);box(chair,woodDark,0,.83,-.29,.70,.51,.10);scallops(chair,0,1.11,-.24,.73);dish(chair,0,.655,0,.18,pottery);}
  const shelf=furniture(g,4.05,.38,-5.85,1.12,1.30,.83);crock(shelf,-.24,.90,-.22,.18,.36,copper,true);crock(shelf,.25,.90,.16,.15,.33,bluePot,false);
  // Carved cupboard panels and pegs beneath the shelves, with softly
  // shaded floor contact where actual furnishings meet the board stage.
  for(const X of [-5.9,-.7,4.1]){
   for(const q of [-1,1]){
    const x=X+q*.245;box(wall,woodDark,x,.71,.263,.41,.60,.045);
    box(wall,woodLight,x,.71,.290,.32,.50,.035);box(wall,woodDark,x,.71,.314,.23,.40,.020);
    box(wall,woodEdge,x,.71,.331,.18,.32,.018);
    ell(wall,copper,x-q*.145,.76,.345,.043,.048,.036,0,8);
   }
  }
  // Small turned hanging lamp and decorative brackets catch the warm
  // ceiling light and add depth to the cottage without adding GPU lights.
  for(const z of [-4.6,4.9]){
   const q=node('cottage-brass-lantern',g,-4.85,3.82,z);tube(q,woodDark,[[0,.78,0],[0,.49,0],[0,.26,0]],.019,6);
   ell(q,M.warm,0,.07,0,.18,.26,.18,0,12);cylinder(q,copper,0,.26,0,.10,.14,.09,0,0,12);cylinder(q,copper,0,-.09,0,.14,.08,.08,0,0,12);
   for(const a of [0,PI/2,PI,PI*1.5])tube(q,copper,[[Math.cos(a)*.092,.22,Math.sin(a)*.092],[Math.cos(a)*.12,.065,Math.sin(a)*.12],[Math.cos(a)*.086,-.065,Math.sin(a)*.086]],.012,5);
  }
  scenicShadow(g,-4.25,.445,3.64,2.25,2.85);scenicShadow(g,-4.38,.387,-4.35,2.1,1.40,PI/2);
  scenicShadow(g,4.73,.387,2.63,2.85,1.5,PI/2);scenicShadow(g,-3.87,.381,-5.25,1.82,5.0);
 }
 // Scenographic mine chamber: actual fractured strata and a continuous
 // overhanging rock ceiling. Every cell shares boundary positions but has
 // its own sculpted face normal, so real set-light catches the uneven rock.
 function mineWallX(side,y,z){
  const phase=side*.84,fracture=Math.tanh(3.0*Math.sin(z*1.61+y*.62+phase)),ledge=Math.sin(y*3.26+z*.82+Math.sin(z*.81+phase)*1.6);
  const swell=.36*Math.sin(z*.89+y*.71+phase)+.23*Math.sin(z*2.84-y*.92+phase)+.115*Math.sin(z*4.73+y*3.44);
  const lower=.23*Math.exp(-Math.pow((y-.83)/1.13,2)),upper=.12*Math.sin(y*.88);
  return clamp(4.35-lower+upper+swell+.20*fracture+.20*ledge,3.38,5.47);
 }
 function mineChamber(g,L){
  function faceGrid(m,rows,cols,point,uv,pigment,reverse=false){
   const P=[],I=[],U=[],co=[],grid=[];
   for(let j=0;j<=rows;j++){const row=[];for(let i=0;i<=cols;i++)row.push(point(j/rows,i/cols,j,i));grid.push(row);}
   const push=(p,rgb)=>{P.push(...p);U.push(...uv(p));co.push(...rgb,1);};
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const corners=[grid[j][i],grid[j][i+1],grid[j+1][i+1],grid[j+1][i]],c=[0,0,0];for(const p of corners)for(let k=0;k<3;k++)c[k]+=p[k]*.25;
    const bump=.047*Math.sin(j*2.79+i*4.31);if(reverse)c[1]+=bump;else c[0]+=Math.sign(c[0])*bump;
    const a=P.length/3,shade=pigment(j,i);
    for(const p of corners)push(p,shade);push(c,shade.map(ch=>clamp(ch*(.95+.08*Math.sin(i*1.9+j)),.55,1.09)));
    for(let k=0;k<4;k++){let v=(k+1)%4;I.push(...(reverse?[a+4,a+v,a+k]:[a+4,a+k,a+v]));}
   }
   const o=raw(g,m,P,I,U,co);o.name='snow-hero-fractured-'+(reverse?'roof':'wall');o.metadata={snowHeroRock:true,rows,cols,ceiling:reverse};return o;
  }
  const cols=Math.ceil((L-.20)/(compact?.49:.34)),rows=compact?13:19;
  for(const side of [-1,1]){
   faceGrid(heroRockWall,rows,cols,(v,u,j,i)=>{
    const y=.10+5.08*v+(j>0&&j<rows?.105*Math.sin(i*2.47+j*1.71):0),z=-L*.5+.10+(L-.20)*u+(i>0&&i<cols?.10*Math.sin(j*2.02+i*1.09):0),x=side*mineWallX(side,y,z);return[x,y,z];
   },p=>[p[2]*.48,p[1]*.72],(j,i)=>{
    const tone=.79+.15*Math.sin(i*1.31+j*.68+side)+.07*Math.sin(j*2.30-i*.91);return[clamp(tone*.94,.55,1),clamp(tone*(.94+.06*Math.sin(i+j)),.56,1),clamp(tone*1.08,.60,1.08)];
   });
  }
  const roofRows=compact?17:25;
  faceGrid(heroRockRoof,roofRows,cols,(v,u,j,i)=>{
   const x=-5.68+11.36*v,z=-L*.5+.10+(L-.20)*u+(i>0&&i<cols?.095*Math.sin(j*1.24+i*1.8):0);
   const y=4.62+.49*Math.cos(Math.PI*(v-.5))+.16*Math.sin(x*1.51+z*.83)+.089*Math.cos(z*2.93-x*1.76);
   return[x,y,z];
  },p=>[p[0]*.62,p[2]*.47],(j,i)=>{const t=.72+.16*Math.sin(i*.92+j*2.26);return[t*.89,t*.95,t*1.08];},true);
  // Bright embedded seams are irregular slivers projected against the
  // sculpted strata. A handful of large gem clusters provide composed
  // focal points next to the miners, not a random shower of loose crystals.
  const seamM=['#4d5775','#355d60','#60507a'].map((c,i)=>mat('embedded-quartz-vein-'+i,c,.32,.20));
  for(const m of seamM){m.backFaceCulling=false;m.twoSidedLighting=true;applyHeroSurface(m,heroSurfaces.mineral,{specular:.14,power:39});}
  for(const side of [-1,1])for(let k=0;k<Math.ceil(L/3.4);k++){
   const z0=-L*.5+1.48+k*3.15;if(z0>L*.5-.45)continue;
   const P=[],I=[],U=[],co=[],N=compact?7:11;
   for(let j=0;j<=N;j++){const t=j/N,y=.92+t*2.68,z=z0+.52*Math.sin(t*5.6+k*.9),w=.033+.114*Math.sin(PI*t)*(.60+.40*Math.sin(t*10.1+k)**2);
    for(const q of [-1,1]){const zz=z+q*w,x=side*(mineWallX(side,y,zz)-.065);P.push(x,y,zz);U.push((q+1)*.5,t*2.0);const b=.78+.15*Math.sin(t*16+k);co.push(b,b,b,1);}if(j){const a=(j-1)*2,b=j*2;I.push(a,a+1,b,b,a+1,b+1);}
   }
   raw(g,seamM[(k+(side>0?1:0))%3],P,I,U,co);
  }
  for(const side of [-1,1]){
   const z0=side<0?1.74:2.80;
   for(let j=0;j<(compact?8:12);j++){
    const a=j*2.399,y=1.77+.83*Math.sin(a)*(.45+.055*j),z=z0+.49*Math.cos(a)*(.50+.045*j),x=side*(mineWallX(side,y,z)-.17-.06*Math.sin(a*1.7));
    gem(g,x,y,z,.11+.025*(j%4),.30+.065*(j%5),[1,5,2,3,4,0][j%6],.20*Math.sin(a),-side*.41+.15*Math.cos(a),a);
   }
  }
 }
 function mineSet(g,L,figure){
  // A real continuous, faceted rock chamber instead of the old disconnected
  // rounded boulders. Original foreground formations, mine cart/workers and
  // timber supports remain. Consume the old random calls without building
  // the retired wall/roof pieces so every later tableau stays identical.
  mineChamber(g,L);const skipRock=()=>{rand();rand();rand();};
  for(let s of [-1,1]){
   // Deep lithic backdrop is now the contiguous authored wall.
   for(let z=-L/2+.4;z<L/2;z+=1.08){
    const safeZ=clamp(z,-L/2+.92,L/2-.92);
    const y=.56+rand()*.25;skipRock(g,pick(ore),s*(3.68+rand()*.52),y,z,1.95+rand()*.47,1.25+rand()*.62,1.75+rand()*.42,rand()*TAU);
    skipRock(g,pick(ore),s*(4.72+rand()*.35),1.63+rand()*.5,z+.31,1.85,2.40+rand()*1.15,1.55,rand()*TAU);
    skipRock(g,pick(ore),s*(4.68+rand()*.25),3.49+rand()*.42,z-.16,2.02,2.17,1.98,rand()*TAU);
    rockShape(g,pick(ore),s*(2.8+rand()*.35),.16,clamp(z+.42,-L/2+.67,L/2-.67),.65,.41,.78,rand()*TAU);
    const count=compact?5:9,figureGap=(s===-1&&Math.abs(z-1.48)<1.20)||(s===1&&Math.abs(z-2.35)<1.05);
    if(!figureGap){
     const baseY=.42+rand()*.16;
     rockShape(g,pick(ore),s*2.94,baseY,safeZ,.88,.83,1.01,rand()*TAU);
     for(let j=0;j<count;j++){const a=j*2.399,zz=safeZ+Math.sin(a)*(.12+rand()*.25),yy=baseY+.13+Math.cos(a)*.30,x=s*(2.51+rand()*.16),sz=.061+rand()*.083;gem(g,x,yy,zz,sz,.19+rand()*.38,Math.floor(rand()*6),(rand()-.5)*.66,s*(rand()-.55)*.92);}
    }
    if(Math.round(z*2)%2===0)for(let j=0;j<5;j++){
     let yy=1.02+j*.42+rand()*.16,zz=clamp(z+(j-2)*.21+(rand()-.5)*.28,-L/2+.62,L/2-.62);const legacy=rand();
     gem(g,s*(mineWallX(s,yy,zz)-.13-legacy*.12),yy,zz,.085+rand()*.096,.28+rand()*.55,[0,3,5,1,2][(j+Math.round(z+L/2))%5],(rand()-.5)*.8,-s*.42);
    }
    if(!figureGap&&Math.floor(z+L/2)%4===0){const xx=s*2.88;rockShape(g,pick(ore),xx,.29,safeZ,.80,.53,.90,rand()*TAU);softGlow(g,s*2.80,.76,safeZ,.88,s===-1?'#76dafa':'#f9bd72',-s*PI/2,.17);for(let j=0;j<6;j++){const a=j*2.399,rr=.13+rand()*.28;gem(g,xx+Math.cos(a)*rr,.41+rand()*.46,safeZ+Math.sin(a)*rr,.075+rand()*.060,.38+rand()*.42,[0,1,4,5][Math.floor(rand()*4)],.17*Math.sin(a),.27*Math.cos(a));}}
   }
  }
  for(let z=-L/2+.88;z<L/2;z+=3.0){
   for(let s of [-1,1]){box(g,woodDark,s*2.40,1.65,z,.30,3.3,.33);box(g,woodLight,s*2.37,1.64,z+.18,.16,3.20,.028);beam(g,woodDark,[s*2.40,2.51,z],[s*1.66,3.37,z],.21,.23);for(let y of [.22,2.93])box(g,M.iron,s*2.40,y,z,.35,.15,.36);lantern(g,s*2.42,2.70,z+.22,s===-1?M.blueGlow:M.warm);}
   box(g,woodDark,0,3.43,z,5.19,.36,.34);box(g,woodLight,0,3.40,z+.19,5.02,.11,.038);
   const roofN=compact?3:4;for(let j=0;j<roofN;j++)skipRock(g,pick(ore),(j-(roofN-1)/2)*(compact?1.95:1.55),4.82,z+.45,compact?2.13:1.88,1.12,1.45,rand()*TAU);
   // Mortise straps and bolt heads on the working braces, with genuine
   // dimensional lantern cages and glowing antique glass under each beam.
   for(const s of [-1,1]){
    for(const y of [.28,2.93])for(const zz of [-.09,.09])cylinder(g,copper,s*2.225,y,z+zz,.032,.032,.038,0,PI/2,8);
    const l=node('mine-iron-lantern-cage',g,s*2.42,2.70,z+.22);
    for(let j=0;j<4;j++){const a=PI/4+j*PI/2;const x=.15*Math.cos(a),zz=.15*Math.sin(a);tube(l,M.iron,[[x,-.21,zz],[x*1.17,0,zz*1.17],[x,.21,zz]],.015,5);}
   }
  }
  rockShape(g,ore[0],-2.64,.245,1.48,.88,.23,.94,.27);rockShape(g,ore[1],2.69,.245,2.35,.88,.23,.94,-.12);figure(g,'dwarf-doc',-2.64,.365,1.48,.91,2.00);figure(g,'dwarf-dopey',2.69,.365,2.35,.90,-2.01);
  const cart=node('gem-cart',g,-3.32,.15,4.25);box(cart,woodDark,0,.37,0,1,.65,.98);for(let s of [-1,1]){box(cart,M.iron,s*.52,.38,0,.09,.65,1.03);for(let z of [-.32,.32]){cylinder(cart,M.iron,s*.57,.13,z,.195,.195,.13,0,PI/2,12);cylinder(cart,woodEdge,s*.65,.13,z,.082,.082,.035,0,PI/2,10);}for(let j=0;j<6;j++)box(cart,woodLight,s*.53,.16+j*.10,0,.034,.047,.92);}
  for(let j=0;j<24;j++){let x=(rand()-.5)*.83,z=(rand()-.5)*.81;gem(cart,x,.73+rand()*.16,z,.073+rand()*.10,.26+rand()*.29,j%6,(rand()-.5)*.7,(rand()-.5)*.7);}
  effects.push({node:cart,run(t,reduce){cart.position.x=reduce?-3.32:-3.32+.30*(1+Math.sin(t*.70));}});
  // Working details: a short siding beneath the ore cart, sleepers,
  // weathered tools and a small hand-hewn supply chest. Outside the car.
  for(const z of [-.19,.19]){box(g,M.iron,-3.44,.086,4.25+z,1.55,.044,.045);}
  for(let j=0;j<5;j++)box(g,woodDark,-4.06+j*.29,.064,4.25,.12,.047,.61);
  const crates=node('miners-tool-chest',g,-4.43,.18,3.45);box(crates,woodDark,0,.27,0,.76,.48,.54);for(let i=0;i<4;i++)box(crates,woodLight,0,.11+i*.105,.279,.70,.085,.030);
  box(crates,woodEdge,0,.53,0,.81,.09,.59);for(const q of [-1,1]){box(crates,M.iron,q*.26,.34,.292,.065,.47,.045);box(crates,M.iron,q*.26,.583,0,.063,.036,.57);}
  box(crates,copper,0,.41,.314,.12,.12,.035);ell(crates,M.iron,0,.405,.336,.037,.047,.021,0,8);
  for(const s of [-1,1]){
   const n=node('miners-working-tool',g,s*3.90,.21,s>0?3.25:.05);n.rotation.z=s*.22;
   tube(n,woodLight,[[0,.04,0],[0,.56,.01],[0,1.10,.03]],.038,7);tube(n,M.iron,[[-.31,1.11,.025],[-.12,1.18,.03],[.12,1.18,.03],[.26,1.05,.04]],.042,7);
  }
  scenicShadow(g,-3.25,.023,4.25,1.72,1.55);scenicShadow(g,-2.64,.365,1.48,.93,.82);scenicShadow(g,2.69,.365,2.35,.93,.82);
 }

 function hauntedTree(g,x,z,h=4.1,yaw=0,seed=0){
  const n=node('sculpted-haunted-tree',g,x,.04,z);n.rotation.y=yaw+(rand()-.5)*.23;n.scaling.x=.88+rand()*.20;
  const trunkPts=[[.03,.05,0],[.12,h*.21,0],[-.12,h*.42,.08],[.07,h*.63,.0],[-.14,h*.81,-.09],[.18,h*1.02,-.04]];
  taper(n,bark,trunkPts,[.57,.52,.53,.42,.32,.11],21,.18);
  for(let i=0;i<5;i++){
   const a=i*TAU/5+seed,s=Math.sin(a),c=Math.cos(a);taper(n,i%2?barkHi:barkLo,[[s*.45,.17,c*.45],[s*.91,.07,c*.89],[s*1.24,.04,c*1.12]],[.24,.13,.018],11,.20);
  }
  for(let j=0;j<9;j++){
   const a=j*TAU/9,xx=Math.sin(a),zz=Math.cos(a),phase=j*1.4;
   taper(n,j%3?barkHi:barkLo,[[xx*.53,.10,zz*.54],[.09+xx*.49,h*.24,zz*.49],[-.095+xx*.49,h*.43,.06+zz*.51],[.06+xx*.39,h*.63,zz*.42],[-.12+xx*.29,h*.80,-.07+zz*.30]],[.092,.081,.073,.061,.018],11,.10);
  }
  for(let s of [-1,1]){
   taper(n,bark,[[-.03,h*.55,0],[s*.43,h*.66,.07],[s*.88,h*.79,.13],[s*1.15,h*.91,-.03],[s*1.29,h*.99,.18]],[.31,.235,.17,.11,.017],18,.14);
   taper(n,barkHi,[[s*.50,h*.69,.18],[s*.80,h*.81,.24],[s*.94,h*.94,.24],[s*.80,h*1.06,.22]],[.18,.135,.08,.008],13,.14);
   taper(n,barkLo,[[s*.91,h*.82,.09],[s*1.27,h*.84,.25],[s*1.48,h*.91,.30]],[.11,.063,.004],10,.15);
  }
  // Face carved into the actual tree. Angular silhouette, eye sockets,
  // bulging brow roots and asymmetrical knot teeth are near-sculpt volumes.
  const centerY=h*(.45+.04*Math.sin(seed*3)),faceTilt=.045*Math.sin(seed*4.3),gape=.09*Math.sin(seed*2.1);
  function polygon(m,pts,depth=.615){
   const P=[],I=[],U=[];const ctr=pts.reduce((a,p)=>[a[0]+p[0]/pts.length,a[1]+p[1]/pts.length],[0,0]);P.push(ctr[0],ctr[1],depth+.013);U.push(.5,.5);for(let [x,y] of pts){P.push(x,y,depth+.025*Math.cos(x*4));U.push(.5+x,.5+(y-centerY));}for(let j=0;j<pts.length;j++){let a=1+j,b=1+(j+1)%pts.length;I.push(0,a,b);}return raw(n,m,P,I,U);
  }
  const y=centerY;
  for(let s of [-1,1]){
   const ey=y+.25+s*(.05+faceTilt),xx=s*(.235+.02*Math.sin(seed));
   polygon(voidM,[[xx-s*.16,ey+.06],[xx-s*.07,ey+.15],[xx+s*.15,ey+.11],[xx+s*.19,ey+.015],[xx+s*.07,ey-.075],[xx-s*.12,ey-.056]],.610);
   polygon(amber,[[xx-s*.085,ey+.026],[xx+s*.087,ey+.064],[xx+s*.109,ey+.006],[xx+s*.040,ey-.037],[xx-s*.067,ey-.017]],.641);
   polygon(voidM,[[xx-.025,ey+.051],[xx+.018,ey+.047],[xx+.01,ey-.044],[xx-.021,ey-.027]],.661);
   taper(n,barkHi,[[xx-s*.18,ey+.07,.615],[xx-s*.08,ey+.17,.647],[xx+s*.11,ey+.18,.62],[xx+s*.23,ey+.07,.52]],[.105,.135,.112,.022],12,.14);
   taper(n,barkLo,[[xx-s*.15,ey-.063,.61],[xx+s*.057,ey-.12,.64],[xx+s*.20,ey-.03,.56]],[.06,.08,.025],11,.12);
  }
  taper(n,barkHi,[[0,y+.29,.54],[-.095,y+.16,.66],[.045,y+.05,.68],[.135,y-.10,.58]],[.11,.13,.11,.025],13,.12);
  polygon(voidM,[[-.38,y-.14],[-.21,y-.06],[-.05,y-.12],[.10,y-.08],[.28,y-.15],[.37,y-.24],[.19,y-.39-gape],[-.02,y-.43-gape],[-.25,y-.36-gape*.7]],.614);
  taper(n,barkLo,[[-.39,y-.14,.60],[-.21,y-.06,.65],[-.02,y-.10,.67],[.13,y-.067,.65],[.30,y-.16,.63],[.39,y-.24,.53]],[.082,.087,.08,.08,.07,.018],12,.12);
  taper(n,barkHi,[[-.39,y-.15,.58],[-.29,y-.33,.622],[-.07,y-.43,.66],[.14,y-.42,.654],[.36,y-.25,.59]],[.078,.10,.11,.083,.027],12,.12);
  for(let j=0;j<5;j++){const x=-.24+j*.12,y1=y-.095-(j%2)*.045;polygon(barkTeeth,[[x-.035,y1],[x+.040,y1-.014],[x+.017,y1-.110-(j%2)*.017]],.652);}
  for(let j=0;j<3;j++){const x=-.12+j*.12,y1=y-.345+(j%2)*.012;polygon(barkTeeth,[[x-.035,y1],[x+.044,y1+.01],[x+.012,y1+.085]],.651);}
  // Individual patch of blue moss and clusters of reeds at its roots.
  for(let i=0;i<3;i++){const a=i*2.4+seed;shrub(n,Math.cos(a)*.55,0,Math.sin(a)*.55,.51,[leafC,leafD,leafA]);}
  // Shelf fungi, forked close roots and shallow knotted hollows anchor
  // each carved tree in the set. The existing characterful eye/face geometry
  // is untouched: only organic bark and low woodland furniture are added.
  for(let j=0;j<3;j++){
   const a=j*2.399+seed,px=.42*Math.cos(a),pz=.42*Math.sin(a),bx=.94*Math.cos(a+.18),bz=.94*Math.sin(a+.18);
   taper(n,barkLo,[[px,.17,pz],[bx*.78,.13,bz*.78],[bx,.05,bz],[bx*1.11,.035,bz*1.13]],[.095,.079,.043,.008],9,.17);
   const cap=node('forest-bracket-fungus',n,px,.14+.09*j,pz);cap.rotation.y=-a+PI/2;
   const P=[[0,0,0]],I=[],U=[.5,.1],N=compact?7:11;
   for(let k=0;k<=N;k++){const t=k/N,theta=PI*t;P.push(.18*Math.cos(theta),.035*Math.sin(theta),.12*Math.sin(theta));U.push(.5+.5*Math.cos(theta),Math.sin(theta));if(k)I.push(0,k,k+1);}
   raw(cap,barkTeeth,P.flat(),I,U);
  }
  scenicShadow(g,x,.014,z,1.68,1.57);
  return n;
 }
 // Night woodland canopy is a small local scenic painting, not an
 // open sky or black void. Tight layered silhouettes preserve the spooky
 // mood and the track's upper sightline, with muted blue-violet rim light.
 function overheadWoodlandPaint(ctx,W,H,cheerful=false){
  // A real painted theatrical overhead: asymmetric boughs swept above
  // guests, three distinct foliage depths and moonlit negative space.
  // Larger silhouettes and cool reflected edge pigments avoid the old
  // almost-empty black/blue center.
  const sky=ctx.createRadialGradient(W*.48,H*.48,0,W*.48,H*.48,W*.70);
  const stops=cheerful?['#769bbb','#527caa','#2b537c','#172e53']:['#536c96','#344d78','#253956','#121d32'];
  for(let i=0;i<4;i++)sky.addColorStop([0,.32,.70,1][i],stops[i]);ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  const hash=i=>{const a=Math.sin(i*141.79+4.39)*82193.12;return a-Math.floor(a);};
  // Atmospheric brush washes in the moonlight openings, restrained and
  // textured rather than flat gradients or speckled starry sky.
  for(let k=0;k<42;k++){const x=hash(k*4+100)*W,y=hash(k*7+12)*H,r=W*(.027+.075*hash(k+90)),glow=ctx.createRadialGradient(x,y,0,x,y,r);
   glow.addColorStop(0,cheerful?'rgba(168,201,212,.10)':'rgba(133,157,194,.07)');glow.addColorStop(1,'rgba(100,150,180,0)');ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,2*r,2*r);}
  const palettes=cheerful?[['#4a7181','#5b8590','#416778'],['#2c596e','#3c6e80','#36667b'],['#20445e','#2d5368','#294d66'],['#17374e','#26475e','#305363']]:[['#354e70','#405779','#2d4867'],['#263e5f','#314864','#233957'],['#1c2d4b','#293e58','#23334f'],['#111e38','#1d3049','#23334b']];
  for(let layer=0;layer<4;layer++){
   for(const side of [-1,1])for(let j=0;j<11;j++){
    const n=layer*341+j*37+side*809,sg=-side,x0=side<0?0:W,y0=H*(j/10+.041*(hash(n)-.5)),
      len=W*(.24+.18*hash(n+2)+layer*.024),ex=x0+sg*len,ey=y0+H*(hash(n+1)-.5)*.26,
      bend=y0+.45*(ey-y0)+H*(hash(n+3)-.5)*.11;
    ctx.lineCap='round';ctx.strokeStyle=palettes[layer][2];ctx.lineWidth=(.004+.0035*hash(n+4)+layer*.0018)*W;
    ctx.beginPath();ctx.moveTo(x0,y0);ctx.bezierCurveTo(x0+sg*len*.28,bend,x0+sg*len*.72,bend,ex,ey);ctx.stroke();
    // Thin lit edge of a crooked limb, visible from beneath.
    ctx.strokeStyle=palettes[layer][1];ctx.lineWidth=Math.max(.4,ctx.lineWidth*.18);ctx.beginPath();ctx.moveTo(x0,y0-.003*H);ctx.bezierCurveTo(x0+sg*len*.28,bend-.006*H,x0+sg*len*.72,bend-.005*H,ex,ey-.004*H);ctx.stroke();
    for(let k=0;k<8;k++){
      const f=.16+k*.108,bx=x0+sg*len*f,by=y0+(ey-y0)*f+Math.sin(f*PI)*(bend-y0)*.47,dx=sg*W*(.021+.038*hash(n+k*11)),dy=H*(hash(n+k*11+2)-.5)*.10;
      ctx.lineWidth=Math.max(.45,W*.0014);ctx.strokeStyle=palettes[layer][2];ctx.beginPath();ctx.moveTo(bx,by);ctx.quadraticCurveTo(bx+.38*dx,by+.6*dy,bx+dx,by+dy);ctx.stroke();
      for(let i=0;i<8;i++){
       const seed=n+k*89+i*13,a=hash(seed),t=i/7,cx=bx+dx*t+(hash(seed+1)-.5)*W*.045,cy=by+dy*t+(hash(seed+2)-.5)*H*.063;
       const l=W*(.009+.015*a+.003*layer),w=l*(.25+.14*hash(seed+3)),turn=(side>0?PI:0)+(hash(seed+4)-.5)*2.9;
       ctx.save();ctx.translate(cx,cy);ctx.rotate(turn);ctx.fillStyle=palettes[layer][i%3];
       ctx.beginPath();ctx.moveTo(-l*.62,0);ctx.bezierCurveTo(-l*.18,-w,l*.27,-w*.90,l*.58,0);ctx.bezierCurveTo(l*.15,w,-l*.18,w*.86,-l*.62,0);ctx.fill();
       if(layer<2&&i%3===0){ctx.strokeStyle=palettes[layer][1];ctx.lineWidth=Math.max(.35,W*.0006);ctx.beginPath();ctx.moveTo(-l*.44,0);ctx.lineTo(l*.37,0);ctx.stroke();}
       ctx.restore();
      }
    }
   }
  }
 }
 function forestCeilingPaint(ctx,W,H){overheadWoodlandPaint(ctx,W,H,false);}
 function nightCanopy(g,L,id){
  const o=painting(g,'upper-night-canopy-'+id,0,5.18,0,11.83,L-.12,0,forestCeilingPaint,'#314b73');
  o.rotation.x=PI/2;o.metadata={snowSharedNightCanopy:true,clearance:5.18};
 }
 function forestSet(g,L){
  const ceiling=painting(g,'forest-ceiling-painted',0,5.175,0,11.82,L-.18,0,forestCeilingPaint,'#202a40');ceiling.rotation.x=PI/2;ceiling.name='snow-hero-forest-canopy';ceiling.metadata={snowHeroCanopy:true,clearance:5.175};
  for(let s of [-1,1]){
   paintedWall(g,'horror-forest-'+s,s,L,'night');
   for(let z=-L/2+.85;z<L/2;z+=2.55){
    const x=s*(3.30+rand()*.42),h=3.64+rand()*.64;woodlandFlat(g,s*4.63,.17,z-.30,2.24,1.40,-s*PI/2,(Math.floor(z)%2===0));hauntedTree(g,x,z,h,s>0?-PI*.66:PI*.66,rand()*TAU);
    fern(g,s*2.78,.10,z+.34,.75,[leafA,leafD,leafC]);
    for(let i=0;i<5;i++){let xx=s*(2.25+rand()*1.1),zz=z+(rand()-.5)*1.9;reed(g,xx,.05,zz,.58+rand()*.57,pick([leafC,leafA,leafD]));if(i%2===0)rockShape(g,pick([stoneC,barkLo,moss]),s*(2.9+rand()*.85),.18,zz,.58+.4*rand(),.43,.79,rand()*TAU);}
    taper(g,barkLo,[[s*4.88,4.34,z-.35],[s*2.88,4.00,z+.05],[s*1.36,3.73,z+.35],[s*.44,3.88,z+.43]],[.19,.13,.078,.013],10,.20);
    // Restrained branch silhouettes and smaller hanging leaves at the
    // wings (entirely above/outside the car's swept path).
    taper(g,bark,[[s*5.2,4.81,z-.42],[s*4.14,4.62,z+.15],[s*3.02,4.42,z+.48],[s*2.37,4.54,z+.64]],[.13,.093,.051,.009],9,.14);
    for(let j=0;j<(compact?5:8);j++){const a=j*2.399,x=s*(3.05+j*.244),zz=z+.45+Math.sin(a)*.24;leaf(g,j%2?leafD:leafC,[x,4.43+.043*j,zz],[s*.19,-.32,Math.sin(a)*.42],.085,.27,.015);}
   }
  }
  for(let s of [-1,1]){
   const log=node('crocodile-log',g,s*2.56,.20,s*3.15);log.rotation.y=s*.40;taper(log,bark,[[0,.08,-.80],[.03,.12,-.35],[0,.10,.24],[0,.14,.68]],[.21,.24,.21,.11],14,.17);
   taper(log,barkHi,[[0,.18,.20],[0,.31,.47],[0,.25,.83]],[.16,.22,.045],12,.11);
   for(let q of [-1,1]){ell(log,amber,q*.13,.30,.51,.074,.067,.061,0,8);ell(log,voidM,q*.13,.30,.548,.025,.049,.013,0,7);}
   effects.push({node:log,run(t,reduce){log.rotation.y=s*.40+(reduce?0:.18*Math.sin(t*1.25+s));}});
  }
  // Crooked silhouettes high in the rafters keep the ride corridor clear.
  for(let i=0;i<9;i++){const x=(rand()-.5)*4,z=-L/2+rand()*L,y=3.95+rand()*.48;ell(g,voidM,x,y,z,.14,.17,.14,0,8);for(let s of [-1,1])poly(g,voidM,x+s*.18,y,z,.31,.13,.25);}
 }
 function spellBook(g,x,y,z,yaw=0){
  const p=node('witch-spellbook',g,x,y,z);p.rotation.y=yaw;
  const lectern=node('lectern',p,0,0,0);box(lectern,woodDark,0,.18,0,.60,.12,.47);taper(lectern,woodDark,[[0,.20,0],[0,.45,0],[0,.70,0],[0,.91,0]],[.13,.096,.126,.15],14,.045);box(lectern,woodEdge,0,.90,0,.87,.08,.58);
  const b=node('open-book',p,0,1.02,0);b.rotation.x=.28;
  for(let s of [-1,1]){const pg=node('book-half',b,s*.215,0,0);pg.rotation.z=s*.14;box(pg,woodDark,0,-.021,0,.46,.067,.54);for(let j=0;j<5;j++)box(pg,pottery,0,.022+j*.009,0,.423,.010,.51);for(let j=0;j<7;j++)box(pg,woodLight,-.02,.070,-.18+j*.052,.28-.025*(j%3),.005,.012);for(let j=0;j<2;j++)box(pg,cloth,0,.074,.19-j*.38,.30,.006,.016);}
  tube(b,woodEdge,[[0,.070,-.26],[0,.090,0],[0,.070,.26]],.016,7);return p;
 }
 function web(g,x,y,z,s=.7,angle=0){
  const n=node('spider-web',g,x,y,z);n.rotation.y=angle;const N=7;
  for(let i=0;i<N;i++){let a=i*PI/(N-1);tube(n,M.chalk,[[0,0,0],[s*Math.cos(a),-s*Math.sin(a),.02]],.006,5);}
  for(let j=1;j<5;j++){let r=j*s/5,points=[];for(let i=0;i<N;i++){let a=i*PI/(N-1);points.push([r*Math.cos(a),-r*Math.sin(a),.018]);}tube(n,M.chalk,points,.005,5);}
 }
 function stoneSide(g,L,s,mats=[stoneA,stoneB,stoneC],offset=5.67){
  for(let row=0;row<10;row++){
   let z=-L/2+.12-(row%2)*.28,j=0;
   while(z<L/2-.12){
    const w=.66+.37*(.5+.5*Math.sin(row*2.31+j*4.4+s)),len=Math.min(w,L/2-.12-z);
    if(len>.085)bridgeAshlar(g,mats[(row*11+j*7+Math.floor((Math.sin(j*4+row)+1)*3))%mats.length],s*offset,.25+row*.50,z+len*.5,len-.018,.475,.28,.021,-s*PI/2,compact);
    z+=w;j++;
   }
  }
  for(let z=-L/2+.65;z<L/2;z+=3.35){
   for(let row=0;row<8;row++)ashlar(g,row%3?stoneC:stoneA,s*(offset-.20),.28+row*.56,z,.56,.54,.43,.035,-s*PI/2);
   box(g,stoneA,s*(offset-.24),.26,z,.65,.30,.80);box(g,stoneB,s*(offset-.22),4.64,z,.67,.19,.80);
  }
 }
 function mirrorSet(g,L,figure){
  for(let s of [-1,1])stoneSide(g,L,s,[stoneC,stoneA,stoneC]);
  atelier.barrel(g,L,"mirror");for(const end of [-1,1])atelier.vaultPortal(g,end*(L/2-.29));
  const n=node('ornate-mirror',g,-4.03,.27,1.12);n.rotation.y=PI/2;
  // Dark violet oval glass inside carved frame; subtle painted spirit.
  ell(n,woodDark,0,2.12,-.11,2.62,3.47,.23,0,24);
  ring(n,M.gold,0,2.12,.07,1.30,1.68,.112);ring(n,woodEdge,0,2.12,.09,1.16,1.53,.04);ring(n,M.brass,0,2.12,.14,1.21,1.59,.033);
  painting(n,'mirror-spirit',0,2.12,.115,2.30,3.00,PI,(ctx,W,H)=>{ctx.clearRect(0,0,W,H);ctx.fillStyle='#231d46';ctx.beginPath();ctx.ellipse(W/2,H/2,W*.495,H*.493,0,0,TAU);ctx.fill();const fog=ctx.createRadialGradient(W*.50,H*.48,0,W*.50,H*.48,H*.60);fog.addColorStop(0,'#a88bce');fog.addColorStop(.24,'#66509f');fog.addColorStop(.65,'#33285b');fog.addColorStop(1,'#231d46');ctx.fillStyle=fog;ctx.beginPath();ctx.ellipse(W/2,H/2,W*.487,H*.489,0,0,TAU);ctx.fill();
   ctx.fillStyle='#7775ae';ctx.beginPath();ctx.moveTo(W*.28,H*.39);ctx.bezierCurveTo(W*.35,H*.18,W*.65,H*.18,W*.72,H*.39);ctx.bezierCurveTo(W*.72,H*.66,W*.58,H*.78,W*.50,H*.80);ctx.bezierCurveTo(W*.38,H*.73,W*.28,H*.62,W*.28,H*.39);ctx.fill();
   for(let s of [-1,1]){let x=W*(.50+s*.12);ctx.fillStyle='#27254e';ctx.beginPath();ctx.moveTo(x-W*.075,H*.43);ctx.quadraticCurveTo(x,H*.38,x+W*.075,H*.43);ctx.quadraticCurveTo(x,H*.48,x-W*.075,H*.43);ctx.fill();ctx.fillStyle='#d4c9ef';ctx.beginPath();ctx.ellipse(x,H*.43,W*.028,H*.013,0,0,TAU);ctx.fill();}
   ctx.strokeStyle='#4e477e';ctx.lineWidth=W*.016;ctx.beginPath();ctx.moveTo(W*.50,H*.42);ctx.lineTo(W*.475,H*.58);ctx.lineTo(W*.528,H*.58);ctx.stroke();ctx.strokeStyle='#d0bee4';ctx.beginPath();ctx.moveTo(W*.438,H*.65);ctx.quadraticCurveTo(W*.50,H*.675,W*.56,H*.65);ctx.stroke();
  },'#575082');
  softGlow(n,0,2.08,.16,1.80,'#a78be9',0,.13);const shape=n.getChildMeshes().find(m=>m.material?.name?.includes('painted-mirror-spirit'));if(shape?.material?.diffuseTexture){shape.material.diffuseTexture.hasAlpha=true;shape.material.useAlphaFromDiffuseTexture=true;shape.material.transparencyMode=B.Material.MATERIAL_ALPHABLEND;}
  for(let j=0;j<20;j++){let a=j*TAU/20,x=1.30*Math.cos(a),y=2.12+1.68*Math.sin(a);ell(n,M.gold,x,y,.15,.13,.19,.09,a-PI/2,10);ell(n,M.brass,x,y,.205,.037,.046,.030,0,8);}
  for(let s of [-1,1]){taper(n,M.gold,[[s*.27,3.74,.13],[s*.47,3.92,.12],[s*.69,3.77,.10],[s*.66,3.60,.13]],[.065,.09,.065,.018],12,.08);}
  poly(n,M.gold,0,3.91,.12,.25,.37,.13);
  // Drapery and carved side pillars behind figure, with violet glow.
  for(let s of [-1,1]){
   for(let j=0;j<9;j++){let z=1.1+s*(1.72+j*.14);ell(g,M.purple,-4.92,2.74,z,.50,4.43,.26,0,12);}
   lantern(g,-4.05,3.0,1.1+s*1.90,M.violetGlow);box(g,stoneB,-4.91,.22,1.1+s*2.17,.76,.32,.62);
  }
  const queen=figure(g,'queen',-3.05,.37,1.13,1.03,2.07),hag=figure(g,'hag',-3.05,.37,1.13,1.03,2.07);hag.setEnabled(false);effects.push({node:queen,run(t,reduce,local){const a=local>.355;queen.setEnabled(!a);hag.setEnabled(a);}});
  spellBook(g,3.64,.36,2.12,-PI/2);lantern(g,4.00,3.20,-3.1,M.violetGlow);web(g,4.80,4.50,3.4,1.05,PI/2);
 }

 function cauldronSet(g,L,figure,bird){
  for(let s of [-1,1])stoneSide(g,L,s,[stoneB,stoneC,stoneA]);
  atelier.barrel(g,L,"cauldron");for(const end of [-1,1])atelier.vaultPortal(g,end*(L/2-.29));
  for(let z=-L/2+1;z<L/2;z+=3){
   for(let yy of [1.65,2.68]){
    box(g,woodDark,-5.12,yy,z,.48,.16,2.72);for(let i=0;i<4;i++){let zz=z-.88+i*.57,r=.11+rand()*.035,h=.33+rand()*.13;const v=crock(g,-4.98,yy+.10,zz,r,h,[bluePot,clay,pottery,M.greenGlow,M.violetGlow][Math.floor(rand()*5)],i%3!==1);box(v,woodEdge,.10,.13,.075,.038,.09,.085);}
    for(let s of [-1,1])box(g,woodLight,-5.03,yy-.15,z+s*1.1,.33,.24,.14);
   }
  }
  const p=node('wicked-cauldron',g,-3.35,.12,2.25);const pot=mat('old-pot','#252937',.17,.31),hot=mat('poison-white-green','#d8ffbb',.80,.21),potion=mat('poison-green','#87df72',.67,.26);
  const P=[],I=[],U=[],N=nseg(30),rings=[[0,.25],[.10,.48],[.22,.68],[.45,.84],[.69,.86],[.91,.75],[1.065,.71],[1.115,.75],[1.13,.67],[1.05,.62]];
  for(let j=0;j<rings.length;j++)for(let i=0;i<N;i++){const [y,r]=rings[j],a=TAU*i/N;P.push(r*Math.sin(a),y,r*Math.cos(a));U.push(i/N,y);if(j){let a=(j-1)*N+i,b=(j-1)*N+(i+1)%N;I.push(a,a+N,b,b,a+N,b+N);}}
  raw(p,pot,P,I,U);mesh(p,pot,0,1.12,0,B.MeshBuilder.CreateTorus('rolled-cauldron-lip',{diameter:1.49,thickness:.12,tessellation:nseg(38)},scene));
  for(let s of [-1,1]){ring(p,pot,s*.82,.87,0,.14,.14,.041);ring(p,M.iron,s*.82,.84,.025,.11,.11,.026);}
  for(let j=0;j<3;j++){const a=j*TAU/3;let x=Math.cos(a),z=Math.sin(a);taper(p,pot,[[x*.44,.33,z*.44],[x*.64,.22,z*.64],[x*.61,.075,z*.61],[x*.80,.031,z*.80]],[.14,.13,.115,.065],12,.08);}
  cylinder(p,potion,0,1.092,0,.648,.648,.034,0,0,nseg(34));ell(p,hot,0,1.115,0,1.18,.036,1.19,0,21);softGlow(p,.02,1.18,.01,1.38,'#aeed91',PI/2,.15);
  for(let j=0;j<6;j++){let a=j*TAU/6;const l=node('fire-log',p,Math.cos(a)*.19,.056,Math.sin(a)*.19);box(l,woodDark,0,0,0,1.10,.16,.18,a);for(let k=0;k<3;k++)ell(l,M.fire,(k-1)*.16,.09,0,.15,.10,.16,0,8);}
  for(let i=0;i<12;i++){let a=i*2.399,r=.41+.09*(i%3),x=Math.cos(a)*r,z=Math.sin(a)*r;const n=node('fire-tongue',p,x,.075,z);taper(n,i%3?M.fire:flame,[[0,0,0],[-.04,.145,.01],[.03,.30,-.01],[.08,.44,0]],[.11,.12,.056,.003],11,.14);const phase=i*.62;effects.push({node:n,run(t,reduced){n.scaling.y=reduced?1:.84+.19*Math.sin(t*4+phase);}});}
  for(let i=0;i<8;i++){const a=i*2.399,r=.40*(i%3+1)/3,n=node('floating-potion-bubble',p,Math.cos(a)*r,1.18,Math.sin(a)*r);ell(n,i%2?hot:potion,0,0,0,.117,.111,.116,0,9);const phase=i*.31;effects.push({node:n,run(t,reduce){const f=reduce?.35:(t*.55+phase)%1;n.position.y=1.16+f*.67;n.scaling.setAll(1-f*.47);}});}
  // Soft translucent steam ribbons above the pot; no full-screen effects.
  const vapor=mat('potion-mist','#b7efac',.51,.04);vapor.alpha=.12;vapor.depthWrite=false;vapor.backFaceCulling=false;
  for(let j=0;j<4;j++){const n=node('potion-vapor',p,(j-1.5)*.20,1.17,.05);taper(n,vapor,[[0,0,0],[-.12,.30,.03],[.14,.65,.06],[-.04,1.04,.12]],[.05,.11,.075,.003],9,.07);effects.push({node:n,run(t,reduce){n.rotation.y=reduce?0:.17*Math.sin(t*.75+j);n.scaling.y=reduce?1:.95+.08*Math.sin(t*.66+j);}});}
  figure(g,'hag',-4.15,.36,3.48,1.04,2.05);
  spellBook(g,-4.68,.36,-.32,PI/2);bird(g,4.27,1.61,2.35,true);
  for(let z of [-3.0,3.05]){web(g,-4.58,4.78,z,.96,-PI/2);web(g,4.58,4.78,z,.97,PI/2);}
  lantern(g,-4.90,3.26,2.82,M.greenGlow);
 }
 function dungeonSet(g,L,arch){
  for(let s of [-1,1])stoneSide(g,L,s,[stoneC,stoneA,stoneB]);
  atelier.dungeon(g,L);
  for(let z=-L/2+1.25;z<L/2-.8;z+=2.38)for(const side of [-1,1])lantern(g,side*4.46,2.94,z,M.violetGlow);
  const bone=mat('aged-bone','#c6bba0',.25,.09),boneShadow=mat('old-bone-shadow','#8f887d',.20,.08);
  for(let s of [-1,1])for(let z of [-2.6,2.3]){
   const n=node('dungeon-skeleton',g,s*(z>0?3.10:4.38),.37,z>0?2.89:z);n.rotation.y=-s*PI/2;
   const head=node('skull',n,0,1.42,.13);ell(head,bone,0,.08,0,.34,.43,.32,0,13);ell(head,bone,0,-.10,.035,.28,.22,.24,0,12);
   for(let s of [-1,1]){ell(head,voidM,s*.079,.073,.142,.11,.13,.034,0,9);ell(head,boneShadow,s*.079,.134,.155,.117,.038,.035,0,8);}
   poly(head,voidM,0,-.028,.157,.077,.084,.032);box(head,voidM,0,-.12,.150,.17,.067,.022);for(let i=0;i<5;i++)box(head,bone,(i-2)*.033,-.12,.17,.024,.053,.025);
   taper(n,boneShadow,[[0,1.27,.035],[0,1.03,-.04],[0,.78,-.025]],[.043,.055,.047],10,.05);
   for(let j=0;j<6;j++){let y=1.21-j*.077,r=.20-j*.011;for(let s of [-1,1])tube(n,bone,[[0,y,-.022],[s*r*.91,y-.018,.008],[s*r,y-.045,.105],[s*r*.44,y-.04,.19],[0,y-.03,.192]],.026,6);}
   ell(n,bone,0,.70,.035,.33,.18,.20,0,10);for(let s of [-1,1]){taper(n,bone,[[s*.16,1.18,.02],[s*.35,.90,.06],[s*.43,1.15,.10]],[.035,.032,.027],8,.05);ell(n,bone,s*.35,.90,.06,.09,.09,.085,0,8);taper(n,bone,[[s*.08,.65,.03],[s*.14,.35,.07],[s*.16,.10,.12]],[.047,.039,.031],8,.05);}
   for(let j=0;j<6;j++)ring(n,M.iron,.43,1.24+j*.10,.02,.04,.07,.013);
  }
  for(let z of [-3,2.8]){web(g,4.77,4.32,z,.95,PI/2);web(g,-4.77,4.42,z,1.03,-PI/2);}
 }
 // Sculpted animal figures framing the joyful finale, softly lit and
 // modeled as separate shapes rather than generic spheres.
 function rabbit(g,x,y,z,a=0){const n=node('woodland-rabbit',g,x,y,z);n.rotation.y=a;n.scaling.setAll(.80);const b=mat('rabbit-fur','#c0aea0',.25,.10);
  ell(n,b,0,.18,0,.28,.37,.37,0,12);ell(n,b,0,.40,.12,.26,.30,.24,0,12);ell(n,ivoryFallback(),0,.32,.22,.16,.14,.14,0,10);ell(n,b,0,.13,-.21,.16,.15,.14,0,9);
  for(let s of [-1,1]){taper(n,b,[[s*.068,.50,.10],[s*.077,.68,.102],[s*.097,.83,.09]],[.044,.049,.012],11,.02);taper(n,clay,[[s*.069,.52,.131],[s*.078,.68,.138],[s*.094,.79,.111]],[.023,.022,.004],8,.02);ell(n,M.eye,s*.067,.432,.218,.023,.032,.016,0,8);ell(n,b,s*.083,.07,.17,.125,.14,.21,0,10);}
  ell(n,clay,0,.384,.255,.041,.030,.025,0,8);return n;
 }
 function ivoryFallback(){return pottery;}
 function deer(g,x,y,z,yaw=0){const n=node('woodland-fawn',g,x,y,z);n.rotation.y=yaw;n.scaling.setAll(.74);const b=mat('fawn-fur','#a77a50',.24,.12),p=mat('fawn-cream','#e7cc9f',.25,.09);
  ell(n,b,0,.59,0,.42,.46,.86,0,14);ell(n,p,0,.48,.06,.32,.27,.72,0,12);taper(n,b,[[0,.59,.27],[0,.85,.33],[0,1.00,.41]],[.14,.12,.095],12,.04);ell(n,b,0,1.04,.43,.27,.30,.34,0,13);ell(n,p,0,.995,.57,.19,.15,.18,0,10);ell(n,M.eye,0,1.014,.65,.052,.04,.038,0,8);
  for(let s of [-1,1]){ell(n,M.eye,s*.10,1.08,.535,.036,.05,.027,0,9);taper(n,b,[[s*.08,1.13,.40],[s*.19,1.24,.38],[s*.25,1.31,.36]],[.05,.067,.008],12,.05);for(let z of [-.24,.26]){taper(n,b,[[s*.13,.49,z],[s*.14,.25,z+.03],[s*.145,.07,z+.025]],[.056,.038,.031],9,.025);ell(n,M.darkWood,s*.145,.046,z+.035,.087,.085,.124,0,8);}}
  for(let j=0;j<6;j++)for(let s of [-1,1])ell(n,p,s*(.147+(j%2)*.027),.679+((j+1)%2)*.05,-.27+j*.095,.046,.04,.036,0,7);ell(n,p,0,.70,-.45,.13,.13,.13,0,9);return n;
 }
 function paintedCastle(ctx,W,H){
  forestPaint(ctx,W,H,'finale');const cx=W*.28,by=H*.62,s=H*.38;ctx.fillStyle='#527994';ctx.beginPath();ctx.moveTo(cx-s*.88,by);ctx.lineTo(cx-s*.64,by-s*.22);ctx.lineTo(cx+s*.58,by-s*.28);ctx.lineTo(cx+s*.88,by);ctx.fill();
  const tower=(x,y,w,h)=>{ctx.fillStyle='#efad91';ctx.fillRect(x-w/2,y-h,w,h);ctx.fillStyle='#f7c9a1';ctx.fillRect(x-w/2,y-h,w*.39,h);ctx.fillStyle='#43679f';ctx.beginPath();ctx.moveTo(x-w*.69,y-h);ctx.lineTo(x,y-h-w*1.35);ctx.lineTo(x+w*.69,y-h);ctx.fill();ctx.strokeStyle='#d8b779';ctx.lineWidth=Math.max(2,W*.002);ctx.beginPath();ctx.moveTo(x,y-h-w*1.35);ctx.lineTo(x,y-h-w*1.52);ctx.stroke();ctx.fillStyle='#665b86';ctx.fillRect(x-w*.085,y-h*.73,w*.17,h*.28);};
  ctx.fillStyle='#e6ab8b';ctx.fillRect(cx-s*.45,by-s*.40,s*.88,s*.40);tower(cx-s*.43,by,s*.17,s*.52);tower(cx+s*.42,by,s*.17,s*.47);tower(cx-s*.18,by,s*.21,s*.72);tower(cx+s*.15,by,s*.19,s*.65);tower(cx,by,s*.23,s*.92);
  ctx.fillStyle='#779587';ctx.beginPath();ctx.moveTo(cx-s*.95,by+s*.12);ctx.quadraticCurveTo(cx-s*.32,by-s*.07,cx+s*.89,by+s*.14);ctx.lineTo(W,H*.72);ctx.lineTo(0,H*.72);ctx.fill();
  // Authored scenic silhouettes of the prince leading his white horse.
  const x=W*.63,y=H*.72,r=H*.16;ctx.fillStyle='#cddbe2';ctx.beginPath();ctx.ellipse(x+r*.22,y-r*.35,r*.53,r*.29,-.06,0,TAU);ctx.fill();ctx.beginPath();ctx.moveTo(x+r*.56,y-r*.36);ctx.lineTo(x+r*.63,y-r*.87);ctx.lineTo(x+r*.76,y-r*.95);ctx.lineTo(x+r*.93,y-r*.67);ctx.lineTo(x+r*.73,y-r*.49);ctx.closePath();ctx.fill();ctx.strokeStyle='#cbdbe2';ctx.lineWidth=r*.11;for(let j=0;j<4;j++){ctx.beginPath();ctx.moveTo(x-r*.12+j*r*.21,y-r*.29);ctx.lineTo(x-r*.17+j*r*.23,y-r*.04);ctx.stroke();}
  ctx.strokeStyle='#e4e4d4';ctx.lineWidth=r*.09;ctx.beginPath();ctx.moveTo(x-r*.25,y-r*.31);ctx.quadraticCurveTo(x-r*.49,y-r*.07,x-r*.40,y+r*.05);ctx.stroke();
  ctx.fillStyle='#b15c58';ctx.beginPath();ctx.moveTo(x-r*.43,y-r*.97);ctx.quadraticCurveTo(x-r*.75,y-r*.64,x-r*.66,y-r*.22);ctx.lineTo(x-r*.32,y-r*.25);ctx.closePath();ctx.fill();ctx.fillStyle='#3e679d';ctx.fillRect(x-r*.50,y-r*.90,r*.22,r*.59);ctx.fillStyle='#cfa78d';ctx.beginPath();ctx.ellipse(x-r*.38,y-r*1.03,r*.095,r*.12,0,0,TAU);ctx.fill();ctx.fillStyle='#563a46';ctx.beginPath();ctx.ellipse(x-r*.39,y-r*1.11,r*.11,r*.06,-.12,0,TAU);ctx.fill();ctx.strokeStyle='#dfc190';ctx.lineWidth=r*.028;ctx.beginPath();ctx.moveTo(x-r*.29,y-r*.72);ctx.quadraticCurveTo(x+r*.23,y-r*.52,x+r*.79,y-r*.66);ctx.stroke();
 }
 // A hand-painted dark woodland ceiling is different from a generic sky
 // sphere. Blue reflected moonlight lies behind the leaves; deep navy
 // branch silhouettes frame the deck, reproducing the Paris theatre's
 // upper scenic layers without a new heavy image or global lighting.
 function canopyPaint(ctx,W,H){overheadWoodlandPaint(ctx,W,H,true);}
 // Near-camera bridge stone profiles have chamfered edges, chipped
 // corner outlines and subtle per-block pigments. The same affordable
 // profile is used at both LODs (old desktop ashlar was much heavier).
 function bridgeAshlar(g,m,x,y,z,w,h,d,r=.025,ry=0,simple=false){
  const W=w*.5,H=h*.5,D=d*.5,b=Math.min(r,W*.20,H*.20,D*.67),P=[],I=[],U=[],co=[];
  const outline=[[W-b,H],[W,H-b],[W,-H+b],[W-b,-H],[-W+b,-H],[-W,-H+b],[-W,H-b],[-W+b,H]],rings=[];
  const jitter=i=>.021*Math.sin(x*7.73+y*13.15+z*2.95+i*4.07);
  // Separate the genuinely flat dressed faces from beveled side normals.
  // Side winding is outward in Babylon's left-handed mesh convention:
  // cap-to-wall smoothing must never turn the stone into a hollow pillow.
  function vert(p,t){P.push(...p);U.push(.5+p[0]/(w*1.02),.5+p[1]/(h*1.02));co.push(t,t,t,1);}
  const levels=simple?[-D,D]:[-D,-D+b,D-b,D];
  for(let j=0;j<levels.length;j++){
   const outer=simple||j===1||j===2,Z=levels[j],f=simple?1:outer?1:.97-(b/Math.max(W,H))*.35,ring=[];
   for(let i=0;i<8;i++){const [u,v]=outline[i],q=1+jitter(i),p=[u*f*q,v*f*q,Z];ring.push(p);const t=clamp((outer?.86:.94)+.020*Math.sin(i*2.7+x*2.1+y),.82,.99);vert(p,t);if(j){const A=(j-1)*8+i,B=(j-1)*8+(i+1)%8;I.push(A,B,A+8,B,B+8,A+8);}}
   rings.push(ring);
  }
  for(const j of [0,levels.length-1]){
   const a=P.length/3,shade=.96+.02*Math.sin(x*4.2+y*6.1);
   vert([0,0,j===0?-D:D],shade);
   for(let i=0;i<8;i++)vert(rings[j][i],shade+.012*Math.sin(i*1.9+x*2.2));
   for(let i=0;i<8;i++){const c=a+1+i,e=a+1+(i+1)%8;I.push(...(j===0?[a,e,c]:[a,c,e]));}
  }
  const o=raw(g,m,P,I,U,co);o.name='snow-hero-chamfered-ashlar';o.metadata={snowHeroAshlar:true,flatDressedFaces:true};o.position.set(x,y,z);o.rotation.y=ry;o.rotation.z=(rand()-.5)*.016;return o;
 }
 function finaleSet(g,L,figure,arch){
  // Arrival to joyful 2026-style painted blue forest, romantic distant
  // castle/horse scenic flat, carved arched foreground bridge and animals.
  paintedWall(g,'finale-right',1,L,'finale');
  paintedWall(g,'finale-left-background',-1,L,'finale');painting(g,'finale-left-painted-palace',-5.78,2.68,1.90,10.20,5.20,-PI/2,paintedCastle,'#315b8d');
  // In the actual Paris tableau the heroine stands against a blue
  // woodland-painted backdrop, not black backstage void. These upper
  // scenic flats are entirely above the car's route and bridge opening.
  for(const x of [-4.3,0,4.3])painting(g,'finale-over-bridge',x,4.25,5.0,4.35,2.14,PI,(ctx,W,H)=>forestPaint(ctx,W,H,'finale'),'#2c508c');
  const canopy=painting(g,'finale-canopy-painted',0,5.225,-.4,11.78,16.0,0,canopyPaint,'#203a75');
  canopy.rotation.x=PI/2;canopy.name='snow-finale-upper-woodland-scenery';canopy.metadata={snowScenicCanopy:true,clearance:5.225};
  for(let s of [-1,1])for(let z=-L/2+.65;z<L/2;z+=2.0){
   woodlandFlat(g,s*4.89,.25,z,2.58,1.62,-s*PI/2,Math.floor(z)%2===0);woodlandFlat(g,s*3.39,.11,z+.2,1.92,.87,-s*PI/2+.22,Math.floor(z)%2!==0);fern(g,s*(2.95+rand()*.35),.24,z+.15,.80,[leafA,leafB,leafD]);for(let j=0;j<4;j++){let x=s*(2.5+rand()*1.25),zz=z+(rand()-.5)*1.52;reed(g,x,.12,zz,.32+rand()*.24,pick([leafA,leafB,leafD]));flower(g,x,.36+rand()*.1,zz,.10+rand()*.055,[M.pink,M.yellow,clothBlue,clothGold][j%4]);}
  }
  // Paris's finale actually takes the car beneath a stone storybook bridge.
  // The central span remains open 3.76m wide with a 2.97m apex. Its deck
  // supports the new heroine tableau, exactly where the spotlight is aimed.
  // No geometry enters the tested swept car footprint below y=1.7.
  const b=node('ride-through-floral-bridge',g,0,0,3.20);
  const half=5.23,depth=1.45,opening=1.88,spring=2.02,rise=.95;
  const deck=x=>3.23-.037*x*x;
  const inner=x=>spring+rise*Math.sqrt(Math.max(0,1-(x/opening)**2));
  const span=mat('finale-bridge-stone','#7b8490',.17,.105),rim=mat('finale-bridge-coping','#a1a8b4',.18,.12),shadow=mat('finale-bridge-arch-shadow','#4b536d',.12,.07);
  for(const m of [span,rim,shadow])applyHeroSurface(m,heroSurfaces.ashlar,{specular:.034,power:25});
  for(const m of [span,rim,shadow]){m.backFaceCulling=false;m.twoSidedLighting=true;}
  // Sculpt a continuous shell with an open underside (front/rear profiles
  // and curved arch soffit), using 28 sections rather than hundreds of boxes.
  const P=[],I=[],U=[];
  function quad(a,c,d,e){const j=P.length/3,p=[a,c,d,e],face=p.every(v=>Math.abs(v[2]-a[2])<.001);for(const v of p){P.push(...v);U.push(v[0]*.67,(face?v[1]:v[2])*.70);}I.push(j,j+1,j+2,j,j+2,j+3);}
  for(let i=0;i<28;i++){
    const x=-opening+2*opening*i/28,n=-opening+2*opening*(i+1)/28;
    const bot=inner(x),bn=inner(n),top=deck(x),tn=deck(n);
    for(const z of [-depth/2,depth/2])quad([x,bot,z],[n,bn,z],[n,tn,z],[x,top,z]);
    quad([x,top,-depth/2],[n,tn,-depth/2],[n,tn,depth/2],[x,top,depth/2]);
    quad([x,bot,-depth/2],[x,bot,depth/2],[n,bn,depth/2],[n,bn,-depth/2]);
  }
  const shellStone=mat('finale-bridge-opening-shell','#7b8490',.17,.105);applyHeroSurface(shellStone,heroSurfaces.ashlar,{specular:.035,power:26});shellStone.backFaceCulling=false;shellStone.twoSidedLighting=true;
  const bridgeShell=raw(b,shellStone,P,I,U);bridgeShell.name='snow-finale-open-arch';bridgeShell.metadata={snowBridge:true,opening:opening*2,apex:spring+rise,deck:deck(0),depth};
  for(let side of [-1,1]){
    const w=(half-opening)/12;
    for(let i=0;i<12;i++){
      const x=side*(opening+(i+.5)*w),y=deck(x);
      box(b,pick([stoneB,stoneC,span]),x,y/2,0,w+.018,y,depth);
      for(let row=0;row<Math.floor((y-.12)/.31);row++)for(let z of [-depth/2-.018,depth/2+.018]){
        const mm=pick([stoneA,stoneB,span]);bridgeAshlar(b,mm,x,.175+row*.31,z,w-.017,.294,.048,.015);
      }
    }
  }
  // Hand-carved rounded stone voussoirs and dark jambs emphasize the depth
  // of the arch in the dark ride. The lowest ornament is still outside x ±1.78.
  for(const z of [-depth/2-.052,depth/2+.052]){
    for(let j=0;j<22;j++){const a=PI*(j+.5)/22,x=(opening+.105)*Math.cos(a),y=spring+(rise+.08)*Math.sin(a);
      const q=bridgeAshlar(b,pick([stoneA,stoneB,rim]),x,y,z,.30,.17,.13,.022);
      q.rotation.z=Math.atan2((rise+.08)*Math.cos(a),-(opening+.105)*Math.sin(a));
    }
    for(const side of [-1,1])for(let j=0;j<7;j++)bridgeAshlar(b,shadow,side*(opening+.08),.17+j*.265,z,.21,.25,.13,.018);
    tube(b,rim,Array.from({length:29},(_,i)=>{const x=-half+2*half*i/28;return[x,deck(x)+.052,z];}),.083,10);
    tube(b,shadow,Array.from({length:29},(_,i)=>{const x=-half+2*half*i/28;return[x,deck(x)-.124,z-(z<0?.022:-.022)];}),.048,8);
    // A small repeating carved vine and leaf relief, visible on the face
    // of each spandrel rather than a flat painted stripe.
    for(const side of [-1,1])for(let j=0;j<7;j++){
      const x=side*(2.18+j*.40),y=deck(x)-.32,zz=z+(z<0?-.063:.063);
      tube(b,rim,[[x-.16,y-.055,zz],[x,y+.07,zz],[x+.16,y-.055,zz]],.023,6);
      ell(b,rim,x,y-.01,zz,.105,.18,.041,side*.48,8);
      ell(b,rim,x,y-.01,zz,.105,.18,.041,-side*.48,8);
    }
  }
  // The heroine and little woodland companions occupy the illuminated deck.
  // Orient all of them toward the approaching car (local forward +Z).
  figure(b,'snow',-.40,deck(-.40)+.10,-.13,.81,PI+.16);
  figure(b,'dwarf-bashful',-3.72,deck(-3.72)+.06,-.06,.72,PI+.18);
  figure(b,'dwarf-dopey',3.65,deck(3.65)+.06,-.10,.75,PI-.16);
  rabbit(b,-1.80,deck(-1.80)+.05,-.31,PI+.24);rabbit(b,1.45,deck(1.45)+.03,-.33,PI-.22);
  deer(b,-2.76,deck(-2.76)+.035,-.09,PI+.38);
  for(const side of [-1,1])for(let j=0;j<5;j++){
    const x=side*(2.13+j*.63),y=deck(x)+.06,z=.39+.11*(j%2);
    shrub(b,x,y,z,.49,[leafA,leafB,leafD]);flower(b,x,y+.05,z-.21,.10,[M.pink,M.yellow,clothBlue][j%3]);
  }
  // Ivy follows the bridge's ancient stone shoulders, never projects into
  // the open arch, and frames the small woodland tableau instead of masking it.
  for(const side of [-1,1])for(let j=0;j<2;j++){
   const x0=side*(3.36+j*.78),z=-depth/2-.095,pts=[];
   for(let k=0;k<9;k++){const t=k/8,x=x0+side*.16*Math.sin(t*8+j),y=.36+t*(deck(x0)-.53);pts.push([x,y,z-.025*Math.sin(t*PI)]);}
   tube(b,vine,pts,.018,5);
   for(let k=1;k<pts.length;k++){const p=pts[k],a=k*2.399+j;leaf(b,k%3?leafD:leafB,p,[side*Math.sin(a)*.67,.22+.22*Math.cos(a),-.46],.064+.01*(k%2),.18+.035*(k%3),.021);}
  }
  // Reflective little woodland brook and sculpted stone bank. These
  // scenic ribbons run behind the foreground vegetation, not over the rails.
  const brook=mat('finale-brook-water','#326174',.22,.18);brook.diffuseTexture=M.water.diffuseTexture;brook.specularPower=55;brook.backFaceCulling=false;
  for(const side of [-1,1]){
   const P=[],I=[],U=[],N=30;
   for(let j=0;j<=N;j++){const t=j/N,z=-L*.5+.25+t*(L-.5),cx=side*(4.64+.24*Math.sin(t*TAU*1.6)),w=.65+.17*Math.sin(t*TAU*2.1);P.push(cx-side*w,.024,z,cx+side*w,.026,z);U.push(0,t*4,1,t*4);if(j){const A=(j-1)*2,B=j*2;I.push(A,A+1,B,B,A+1,B+1);}}
   raw(g,brook,P,I,U);
  }
  // Short curved painted rail alongside the valley, not the central opening.
  for(const side of [-1,1])for(let j=0;j<6;j++){
    const z=-5.9+j*.65,x=side*(3.62+Math.abs(z+1)*.12);ashlar(g,stoneB,x,.55,z,.38,.39,.61,.028);
  }
  // Volumetric woodland crown disguises the scenic-plane seam
  // behind the bridge, keeping a clear space around the heroine.
  for(const side of [-1,1]){
   const crownY=4.92,zz=4.94;
   taper(g,bark,[[side*5.58,4.28,zz],[side*4.30,4.72,zz-.08],[side*2.80,crownY,zz-.05],[side*1.24,5.05,zz+.06]],[.18,.13,.075,.012],14,.13);
   for(let j=0;j<(compact?14:23);j++){
    const f=j/(compact?13:22),x=side*(1.42+4.06*f),y=4.67+.26*Math.sin(f*PI)+.10*Math.sin(j*2.39),z=zz-.09+.23*Math.sin(j*2.4);
    leaf(g,j%5===0?clothGold:j%3?leafD:leafB,[x,y,z],[side*.22+.20*Math.sin(j),.12,-.55],.13+(j%3)*.021,.39+(j%4)*.07,.022);
   }
  }
  // Low-cost dark canopy silhouettes, branching from the wing rather than
  // dangling into the car or obscuring the heroine.
  const canopyDark=mat('upper-woodland-dark-leaf','#25435e',.25,.025),canopyEdge=mat('upper-woodland-blue-leaf','#3c6285',.26,.035);
  for(const m of [canopyDark,canopyEdge]){m.backFaceCulling=false;m.twoSidedLighting=true;}
  for(const side of [-1,1])for(const z0 of [-3.8,-.8]){
    taper(g,barkLo,[[side*5.32,4.03,z0],[side*4.48,4.69,z0+.13],[side*3.60,5.18,z0+.25]],[.115,.071,.015],10,.11);
    for(let j=0;j<(compact?14:20);j++){
      const a=j*2.399,x=side*(3.53+(j%7)*.22),z=z0+.24+Math.sin(a)*.39;
      leaf(g,j%4===0?canopyEdge:canopyDark,[x,5.04-.020*(j%8),z],[side*.18,-.24,Math.sin(a)*.5],.10+(j%3)*.018,.29,.018);
    }
  }
  for(let i=0;i<4;i++)rabbit(g,3.05+(i%2)*.72,.37,-3.2+i*2.10,-1.37);deer(g,4.00,.37,3.25,-1.40);
  for(let z of [-6.4,9.0])for(let s of [-1,1]){
    const t=node('storybook-edge-trunk',g,s*5.32,.27,z);
    taper(t,woodLight,[[0,0,0],[.15,1.17,.1],[-.10,2.44,0],[.17,3.82,.14]],[.34,.27,.21,.08],15,.10);
    for(let j=0;j<3;j++){let a=j*2.399;taper(t,woodDark,[[0,2.44,0],[Math.cos(a)*.43,2.95,Math.sin(a)*.43],[Math.cos(a)*.95,3.52,Math.sin(a)*.95]],[.13,.09,.015],10,.08);for(let k=0;k<8;k++){const q=a+k*.66,r=.55+.15*(k%3),y=3.22+.20*(k%3);leaf(t,[leafC,leafA,leafD][k%3],[Math.cos(q)*r,y,Math.sin(q)*r],[Math.cos(q),.22,Math.sin(q)],.125,.47,.022);}}
  }
  arch(g,0,L/2-.60,3.6,4.15,M.warmStone);
 }

 // Secondary scenic tableaux retain their original sequence but receive the
 // same authored set techniques as the principal scenes.
 function cottageExterior(g,x,z,yaw,figure,doorHag=true){
  const n=node('storybook-cottage-exterior',g,x,0,z);n.rotation.y=yaw;
  const plaster=mat('exterior-stucco','#baa88a',.17,.07),thatch=mat('aged-thatched-roof','#705347',.19,.07),thatchHi=mat('aged-roof-ridge','#a2825b',.18,.08),door=mat('aged-door-oak','#896243',.17,.1);for(let m of [thatch,thatchHi])applyHeroSurface(m,heroSurfaces.thatch,{specular:.027,power:22});applyHeroSurface(door,heroSurfaces.oak,{specular:.05,power:32});applyHeroSurface(plaster,heroSurfaces.stucco,{specular:.022,power:20});plaster.backFaceCulling=false;plaster.twoSidedLighting=true;
  // A thick, gently crooked timber-and-plaster cottage facade.
  box(n,plaster,0,1.45,-.08,4.12,2.90,3.12);box(n,woodDark,0,.13,1.52,4.24,.27,.18);
  for(let s of [-1,1])for(let j=0;j<5;j++)ashlar(n,pick([stoneA,stoneB,stoneC]),s*(.58+j*.31),.26,1.58,.30,.30,.30,.035);
  for(let s of [-1,1]){
   beam(n,woodDark,[s*1.98,.34,1.55],[s*1.90,2.82,1.55],.19,.20);beam(n,woodDark,[s*.77,.24,1.55],[s*.89,2.82,1.55],.17,.17);
   beam(n,woodDark,[s*.98,1.32,1.56],[s*1.92,2.62,1.56],.14,.15);
   for(let y of [1.33,2.79])box(n,woodDark,s*1.38,y,1.59,1.25,.14,.16);
  }
  box(n,woodDark,0,2.80,1.57,4.18,.19,.19);
  // Shaped gable (front and rear) beneath hundreds of short layered
  // wooden/thatch strips, ridge capping and irregular chimney stones.
  for(let s of [-1,1]){
   const verts=[-2.08,2.80,s*1.55,2.08,2.80,s*1.55,-.12,4.02,s*1.55];raw(n,plaster,verts,s===1?[0,2,1]:[0,1,2],[0,0,1,0,.48,1]);
   for(let a of [-1,1])beam(n,woodDark,[a*2.11,2.82,s*1.59],[-.12,4.05,s*1.59],.18,.19);
   beam(n,woodDark,[-.12,2.85,s*1.60],[-.12,3.97,s*1.60],.14,.16);
  }
  for(let side of [-1,1]){
   const nu=compact?13:22,nz=compact?24:37,P=[],I=[],U=[],C=[];
   const at=(u,v)=>{const z=-1.85+3.67*v,curve=.06*Math.sin(v*TAU*1.4)+.035*Math.sin(v*TAU*3.1),
    x=-.08+side*(2.29*u+.045*Math.sin(v*TAU*2)*(u*u)),
    y=4.105-1.245*u-.075*u*u+curve*(.35+.65*u)+.025*Math.sin(u*TAU*5+v*TAU*6)*u;return[x,y,z];};
   for(let j=0;j<=nz;j++)for(let i=0;i<=nu;i++){
    const u=i/nu,v=j/nz;P.push(...at(u,v));U.push(v*3.2,u*2.3);
    const tone=.72+.21*(.5+.5*Math.sin(v*TAU*4+u*.44))+.085*Math.sin(u*TAU*6+v*TAU*3);C.push(tone,tone,tone,1);
    if(j&&i){const k=(j-1)*(nu+1)+i-1;I.push(...(side>0?[k,k+1,k+nu+1,k+1,k+nu+2,k+nu+1]:[k,k+nu+1,k+1,k+1,k+nu+1,k+nu+2]));}
   }
   thatch.backFaceCulling=false;thatch.twoSidedLighting=true;raw(n,thatch,P,I,U,C);
   tube(n,thatchHi,Array.from({length:19},(_,j)=>at(1,j/18)),.095,compact?7:10);
   for(let j=0;j<(compact?15:23);j++){
    const v=(j+.5)/(compact?15:23),p=at(.985,v);
    taper(n,thatchHi,[[p[0],p[1]+.06,p[2]],[p[0]+side*.085,p[1]-.03,p[2]+.012],[p[0]+side*.070,p[1]-.15,p[2]+.028]],[.09,.07,.012],7,.12);
   }
  }
  tube(n,thatchHi,[[-.06,4.08,-1.89],[-.13,4.12,-.50],[-.07,4.07,.65],[-.10,4.03,1.83]],.12,12);
  for(let y=3;y<4.63;y+=.23)for(let s of [-1,1])for(let t of [-1,1])ashlar(n,pick([stoneA,stoneB,stoneC]),1.24+s*.15,y,-.43+t*.15,.32,.242,.32,.033);
  ashlar(n,stoneA,1.24,4.67,-.43,.76,.15,.75,.040);box(n,voidM,1.24,4.76,-.43,.45,.03,.42);
  // Actual arched opening and a deeply recessed door.
  const doorN=node('arched-door',n,0,.15,1.57);
  box(doorN,voidM,0,.82,0,1.16,1.59,.16);ell(doorN,voidM,0,1.56,.01,1.16,1.10,.16,0,18);
  for(let s of [-1,1])for(let j=0;j<4;j++)ashlar(doorN,woodDark,s*.64,.18+j*.35,.15,.17,.37,.21,.026);
  for(let j=0;j<12;j++){let a=j*PI/11;const o=ashlar(doorN,woodDark,.63*Math.cos(a),1.58+.58*Math.sin(a),.16,.17,.19,.21,.024);o.rotation.z=a-PI/2;}
  if(!doorHag){for(let j=0;j<6;j++){const x=-.48+j*.192;box(doorN,door,x,.88,.125,.185,1.64,.064);const y=1.57+.46*Math.sqrt(Math.max(0,1-(x/.57)**2));box(doorN,door,x,(1.68+y)/2,.125,.185,y-1.68+.04,.064);}for(let y of [.48,1.28])box(doorN,woodDark,0,y,.17,1.01,.11,.055);ring(doorN,M.brass,.30,.96,.215,.085,.085,.021);}
  else{figure(doorN,'hag',0,.02,.31,.88,.55);const open=node('partially-open-door',doorN,-.54,0,.20);open.rotation.y=-.94;box(open,door,-.40,.95,0,.80,1.90,.10);for(let i=0;i<4;i++)box(open,woodDark,-.70+i*.18,.95,.059,.031,1.72,.017);}
  ashlar(n,stoneA,0,.13,1.87,1.49,.23,.68,.045);ashlar(n,stoneB,0,.05,2.11,1.70,.10,.80,.037);
  // Lit windows with little shutters, leadwork and painted flower boxes.
  for(let s of [-1,1]){
   const xx=s*1.40,w=node('cottage-front-window',n,xx,1.76,1.66);box(w,woodDark,0,0,0,.89,1.02,.13);ell(w,woodDark,0,.46,.009,.89,.58,.13,0,12);const pane=mat('warm-cottage-window','#e5b875',.54,.13),P=[0,0,.085,-.345,-.415,.085,.345,-.415,.085,.345,.20,.085],I=[],uv=[.5,.4,0,0,1,0,1,.6];for(let j=1;j<=16;j++){const a=j*PI/16;P.push(.345*Math.cos(a),.20+.345*Math.sin(a),.085);uv.push(.5+.5*Math.cos(a),.6+.4*Math.sin(a));}for(let j=1;j<P.length/3;j++)I.push(0,j,j===P.length/3-1?1:j+1);pane.backFaceCulling=false;raw(w,pane,P,I,uv);
   box(w,woodLight,0,0,.115,.062,.91,.055);box(w,woodLight,0,.12,.117,.73,.052,.054);box(w,woodLight,0,-.46,.15,.96,.11,.20);
   for(let q of [-1,1]){box(w,woodDark,q*.61,0,.04,.32,.86,.084);for(let j=0;j<5;j++)box(w,woodLight,q*.61,-.33+j*.166,.091,.28,.041,.030);}
   box(w,woodDark,0,-.64,.14,1.01,.22,.28);for(let j=0;j<4;j++)flower(w,-.38+j*.25,-.54,.27,.071,[M.pink,clothGold,clothBlue][j%3]);lantern(n,s*.76,2.34,1.84,M.warm);
  }
  return n;
 }
 function queenWindowSet(g,L,figure,arch){
  nightCanopy(g,L,'queen-window');
  paintedWall(g,'queen-window-forest',-1,L,'night');paintedWall(g,'queen-window-far-forest',1,L,'night');
  const n=node('queen-gothic-window',g,4.42,.02,1.28);n.rotation.y=-PI/2;
  // Castle facade has a tall pointed portal, purple curtains, carved tracery
  // and a raised Queen silhouette rather than generic house geometry.
  box(n,M.mortar,0,2.63,-.15,4.42,5.14,.39);
  for(let j=0;j<11;j++)for(let k=0;k<6;k++){let x=-1.89+k*.75+(j%2)*.06,y=.22+j*.46;if(Math.abs(x)<.95&&y>1.10&&y<4.25)continue;ashlar(n,pick([stoneA,stoneB,stoneC]),x,y,.09,.72,.44,.29,.045);}
  const win=node('pointed-balcony',n,0,0,.21);box(win,voidM,0,2.52,0,1.83,2.72,.14);
  // Rounded gothic arch segments and pointed upper peak.
  for(let s of [-1,1]){
   for(let j=0;j<6;j++)ashlar(win,stoneA,s*1.02,1.12+j*.36,.18,.26,.35,.37,.036);
   for(let j=0;j<7;j++){const t=j/6,x=s*1.02*(1-t),y=3.15+.99*t+.22*Math.sin(t*PI);const o=ashlar(win,stoneB,x,y,.18,.30,.30,.34,.035);o.rotation.z=s*.56*(1-t);}
   for(let i=0;i<7;i++){const x=s*(.87-i*.064),y=2.58;ell(win,M.purple,x,y,.095,.22,2.73,.20,0,12);}
   taper(win,woodEdge,[[s*.84,3.55,.20],[s*.74,2.55,.19],[s*.78,1.28,.21]],[.043,.043,.039],8,.03);
  }
  ashlar(win,stoneA,0,4.14,.18,.29,.32,.38,.032);
  box(win,stoneB,0,1.04,.29,2.37,.16,.90);for(let s of [-1,1])for(let i=0;i<4;i++)taper(win,stoneA,[[s*(.24+i*.22),1.13,.73],[s*(.24+i*.22),1.32,.73],[s*(.24+i*.22),1.58,.73]],[.047,.035,.054],9,.03);
  box(win,stoneA,0,1.65,.73,2.19,.10,.13);
  figure(win,'queen',0,1.13,.345,.80,-.15);
  for(let s of [-1,1]){const column=node('gothic-side-pier',n,s*2.10,0,.18);for(let j=0;j<10;j++)ashlar(column,stoneC,0,.25+j*.47,0,.51,.45,.47,.037);ashlar(column,stoneA,0,4.90,0,.77,.19,.65,.04);lantern(column,-s*.23,2.92,.36,M.violetGlow);}
  for(let z=-L/2+.9;z<L/2;z+=2.2){shrub(g,-4.65,.27,z,.75,[leafC,leafA,leafD]);detailRock(g,-4.1,.22,z);woodlandFlat(g,-4.75,.18,z,2.2,1.45,PI/2);}
  arch(g,0,L/2-.58,3.40,4.05,M.stone2);atelier.fortress(g,L,"queen-window");
 }
 function detailRock(g,x,y,z){rockShape(g,pick([stoneA,stoneC,moss]),x,y,z,.75,.54,.78,rand()*TAU);}
 function sculptBird(g,x,y,z,vulture=true,yaw=0){
  const n=node(vulture?'sculpted-vulture':'sculpted-bird',g,x,y,z);n.rotation.y=yaw;
  const feather=mat(vulture?'vulture-black-feather':'cottage-songbird-feather',vulture?'#292638':'#dfaa4a',.17,vulture?.055:.12),fHi=mat(vulture?'vulture-feather-rim':'cottage-songbird-wing',vulture?'#4b435e':'#f3cc70',.20,.10),bare=mat(vulture?'vulture-bare-skin':'cottage-songbird-head',vulture?'#aa887e':'#f5c45e',.23,.10),beak=mat(vulture?'vulture-horn-beak':'cottage-songbird-beak',vulture?'#c9a16f':'#b87742',.24,.13),white=M.chalk;
  ell(n,feather,0,.19,0,.42,.54,.51,0,16);ell(n,fHi,0,.34,.025,.44,.22,.44,0,13);
  if(vulture)for(let row=0;row<3;row++)for(let i=0;i<5;i++){
   const x=(i-2)*.053,y=.32-row*.092,z=.250-.014*Math.abs(i-2)-.010*row,w=.039,h=.115;
   const p=[x,y+.03,z,x+w,y-.015,z,x,y-h,z-.015,x-w,y-.015,z,x,y-.026,z+.018];
   raw(n,(i+row)%3===0?fHi:feather,p,[0,1,4,1,2,4,2,3,4,3,0,4],[.5,1,1,.5,.5,0,0,.5,.5,.5]);
  }

  taper(n,bare,[[0,.32,.06],[0,.45,.12],[0,.56,.12]],[.068,.060,.087],13,.02);ell(n,bare,0,.60,.14,.185,.235,.20,0,14);ell(n,beak,0,.568,.248,.142,.108,.168,0,12);taper(n,beak,[[0,.57,.260],[0,.535,.328],[0,.478,.322]],[.075,.044,.006],10,.02);
  for(let s of [-1,1]){
   ell(n,white,s*.066,.643,.216,.062,.073,.036,0,10);ell(n,M.eye,s*.068,.641,.239,.032,.043,.012,0,8);ell(n,feather,s*.063,.687,.213,.092,.027,.052,s*.25,10);
   for(let j=0;j<6;j++){const yy=.35-j*.035,zz=-.035-j*.028;taper(n,j%2?fHi:feather,[[s*.11,yy,zz],[s*.205,yy-.12,zz-.03],[s*.15,yy-.29,zz-.16]],[.076,.066,.006],11,.018);}
   for(let q of [-1,0,1])taper(n,beak,[[s*.08,.04,q*.046],[s*.10,.014,.06+q*.065],[s*.12,-.014,.09+q*.054]],[.020,.017,.004],7,.02);
  }
  for(let j=0;j<5;j++)taper(n,feather,[[(j-2)*.055,.15,-.20],[(j-2)*.06,.08,-.33],[(j-2)*.064,.06,-.46]],[.042,.049,.007],9,.02);
  return n;
 }
 function vulturesSet(g,L,arch){
  nightCanopy(g,L,'vultures');
  for(let s of [-1,1]){paintedWall(g,'vultures-'+s,s,L,'night');hauntedTree(g,s*4.33,-2.9,4.15,-s*PI/2,rand()*TAU);
   // The old random elevation left certain scenic boulders visibly
   // floating. Sink varied stones into their real scenic floor and keep
   // their volume entirely inside this tableau.
   for(let j=0;j<6;j++){const z=clamp(-L/2+.5+rand()*L,-L/2+.98,L/2-.98);rockShape(g,pick([stoneC,barkLo,stoneA]),s*(3.50+rand()*1.34),.42+rand()*.055,z,1.35,1.24,1.39,rand()*TAU);woodlandFlat(g,s*4.80,.12,z,1.28,.88,-s*PI/2,j%2===0);}}
  taper(g,bark,[[-4.85,3.26,.18],[-2.15,3.16,.67],[.8,3.20,1.00],[4.55,3.38,1.37]],[.29,.23,.18,.11],18,.17);
  sculptBird(g,.42,3.22,.99,true,PI+.13);sculptBird(g,1.35,3.24,1.05,true,PI+.27);for(let s of [-1,1])taper(g,barkHi,[[s*3.9,s>0?3.35:3.23,s>0?1.28:.35],[s*2.85,3.92,s>0?1.39:.63],[s*1.87,4.19,s>0?1.46:.89]],[.15,.078,.008],12,.10);
  box(g,woodDark,0,.015,2.50,3.36,.093,4.0);for(let z=.62;z<4.60;z+=.26)box(g,woodLight,0,.060,z,3.34,.018,.038);
  for(let s of [-1,1]){for(let j=0;j<5;j++)ashlar(g,stoneC,s*2.1,.18+j*.64,4.0,.34,.52,.45,.035);tube(g,M.iron,[[s*1.62,.18,.95],[s*1.86,1.4,2.70],[s*2.1,2.8,4.31]],.043,8);}
  arch(g,0,L/2-.65,3.4,4.35,M.stone2);atelier.fortress(g,L,"vultures");
 }
 function boatSet(g,L,figure,arch){
  atelier.grotto(g,L,"boat");
  // Luminous underground water with narrow layered ripples; true hull
  // loft curved along the bow/stern and a visible carved gunwale.
  const water=mat('boat-cavern-water','#81a7ad',.14,.21),waterTex=heroSurfaces.water.albedo;
  water.diffuseTexture=waterTex;water.emissiveTexture=waterTex;water.specularPower=72;water.backFaceCulling=false;water.twoSidedLighting=true;
  const W=[],WI=[],WU=[],NC=compact?21:34;
  for(let j=0;j<=NC;j++){
   const t=j/NC,z=-L/2+.17+(L-.34)*t,cx=4.18+.12*Math.sin(t*TAU*1.4),w=1.43+.12*Math.sin(t*TAU*2.1);
   W.push(cx-w,.078,z,cx+w,.078,z);WU.push(0,t*3.5,1,t*3.5);
   if(j){const A=(j-1)*2,B=A+2;WI.push(A,B,A+1,A+1,B,B+1);}
  }
  const stream=raw(g,water,W,WI,WU);
  effects.push({node:stream,run(t,reduce){waterTex.vOffset=reduce?0:(t*.022)%1;waterTex.uOffset=reduce?0:.016*Math.sin(t*.42);}});
  const glint=mat('boat-silver-water-ribbon','#6f9fac',.32,.16);glint.alpha=.36;glint.backFaceCulling=false;glint.disableDepthWrite=true;
  for(let j=0;j<17;j++){
   const p=[],idx=[],uv=[],cx=3.13+rand()*2.10,z=-L/2+.38+rand()*(L-.76),l=.23+rand()*.62;
   for(let k=0;k<7;k++){let t=k/6,x=cx+(t-.5)*l,zz=z+.035*Math.sin(t*TAU+j),w=.015*Math.sin(t*PI)+.005;p.push(x,.084,zz-w,x,.084,zz+w);uv.push(t,0,t,1);if(k){let A=(k-1)*2;idx.push(A,A+2,A+1,A+1,A+2,A+3);}}
   raw(g,glint,p,idx,uv);
  }
  for(let z=-L/2+.48;z<L/2;z+=.68){
   const pX=2.75+.09*Math.sin(z*1.6);rockShape(g,pick([stoneA,stoneB,moss]),pX,.08,z,.36,.16,.60,.20*Math.sin(z));
  }
  const boat=node('carved-witch-boat',g,3.74,.20,.60),P=[],I=[],U=[],N=nseg(21),R=8;
  function section(t,r){const z=mix(-1.25,1.25,t),w=Math.max(.026,.57*Math.sin(t*PI)**.62),a=r*PI;return[w*Math.cos(a),.15-.28*Math.sin(a)+.10*Math.abs(t-.5)*2,z];}
  for(let j=0;j<=N;j++)for(let i=0;i<=R;i++){P.push(...section(j/N,i/R));U.push(i/R,j/N);if(j&&i){const A=(j-1)*(R+1)+i-1,b=A+1,c=A+R+1,d=c+1;I.push(A,b,c,b,d,c);}}
  raw(boat,woodDark,P,I,U);for(let s of [-1,1]){const pts=Array.from({length:25},(_,j)=>section(j/24,s===1?0:1));tube(boat,woodEdge,pts,.065,10);for(let k=0;k<4;k++)tube(boat,woodLight,Array.from({length:24},(_,j)=>section(j/23,s===1?(k+1)*.083:1-(k+1)*.083)),.026,7);}
  for(let z of [-.58,.29])box(boat,woodLight,0,.18,z,.82,.088,.31);box(boat,woodDark,0,.04,.01,.67,.078,1.72);
  figure(boat,'hag',0,.24,.10,.87,-2.03);const oar=node('wooden-oar',boat,-.47,.31,.18);oar.rotation.z=-.48;lineHook(oar,woodDark,0,0,0);
  taper(oar,woodLight,[[0,0,0],[-.60,.04,0],[-1.0,.08,0]],[.040,.036,.032],9,.03);ell(oar,woodLight,-1.13,.10,0,.37,.12,.066,0,12);
  effects.push({node:boat,run(t,reduce){boat.position.z=.60+(reduce?0:Math.sin(t*.6)*.55);boat.rotation.y=reduce?0:.08*Math.sin(t*.6);boat.rotation.z=reduce?0:.025*Math.sin(t*.7);}});
  for(let z=-L/2+.82;z<L/2;z+=1.65){reed(g,5.26,.20,z,.74,leafC);if(Math.floor(z)%2===0)lantern(g,4.80,2.80,z,M.blueGlow);}
  arch(g,0,L/2-.45,3.4,3.9);
 }
 function lineHook(p,m,x,y,z){tube(p,m,[[x,y,z],[x+.07,y+.03,z],[x+.11,y,z]],.02,6);}
 function appleSet(g,L,figure){
  nightCanopy(g,L,'apple');
  paintedWall(g,'apple-dark-forest-1',1,L,'night');paintedWall(g,'apple-dark-forest-2',-1,L,'night');cottageExterior(g,-4.23,1.67,PI/2,figure,true);
  for(let i=0;i<5;i++){let z=-5.4+i*2.41;hauntedTree(g,4.16,z,3.74,-PI/2,rand()*TAU);detailRock(g,3.35,.25,z);woodlandFlat(g,4.78,.14,z-.24,2.2,1.39,-PI/2,i%2===0);}
  for(let z of [-3.50,-1.65,4.10,5.40]){woodlandFlat(g,-4.44,.12,z,2.00,1.27,PI/2,z<0);for(let j=0;j<4;j++)reed(g,-2.92-j*.14,.055,z+rand()*.6,.36+rand()*.45,leafA);}
  lantern(g,-2.66,2.76,-.58,M.warm);
 }
 function cliffSet(g,L,figure,arch){
  nightCanopy(g,L,'cliff');
  paintedWall(g,'cliff-forest-far',-1,L,'night');paintedWall(g,'cliff-forest-near',1,L,'night');
  atelier.grotto(g,L,"cliff");
  // Seven ledges and the witch atop the precipice, preserves existing
  // boulder choreography and fixed ride route. Crag layers hide blank wall.
  for(let i=0;i<7;i++){const z=-3.52+i*1.05,y=.35+i*.26;rockShape(g,pick([stoneA,stoneC,ore[0]]),3.83,y,z,2.10,.66,1.45,rand()*TAU);ashlar(g,stoneC,3.28,y+.31,z,.88,.10,.94,.032);figure(g,'dwarf'+i,3.21,y+.365,z,.53,-2.03);}
  rockShape(g,stoneC,3.92,2.87,3.29,1.49,.66,1.40,0);figure(g,'hag',3.91,3.10,3.17,.74,-2.08);
  const boulder=node('witch-boulder',g,3.0,3.28,3.18);rockShape(boulder,stoneA,0,0,0,1.48,1.43,1.21,.42);effects.push({node:boulder,run(t,reduce,local){boulder.rotation.z=reduce?0:.20*Math.sin(t*1.5);boulder.position.y=local>.75?3.28-(local-.75)*.45:3.28;}});
  for(let s of [-1,1]){for(let j=0;j<4;j++)reed(g,s*4.63,.10,-3.6+j*2.1,.57,leafC);web(g,s*4.90,4.62,3.40,.90,-s*PI/2);}
  arch(g,0,L/2-.55,3.4,3.95,M.stone3);atelier.fortress(g,L,"cliff");
 }
 const atelier=createShowArchitecture(scene,{mat,M,mesh,box,ell,cylinder,tube,beam,node,raw,taper,ashlar,rockShape,ring,scenicShadow,compact,woodDark,woodLight,woodEdge,stoneA,stoneB,stoneC,ore,heroSurfaces,voidM,bark,barkLo,leafA,leafB,leafC,leafD,pottery,shadowMat});
 function stationMural(g,L){
  const n=node('storybook-station-panel',g,-5.42,1.88,.4);n.rotation.y=PI/2;
  box(n,woodDark,0,0,0,5.92,2.68,.21);box(n,woodEdge,0,0,.13,5.76,2.50,.07);
  painting(n,'finale-station-woodland',0,0,.18,5.52,2.29,PI,(ctx,W,H)=>forestPaint(ctx,W,H,'finale'),'#38597d');
  for(let s of [-1,1])for(let j=0;j<9;j++)ell(n,M.brass,-2.70+j*.675,s*1.25,.21,.11,.105,.055,0,8);
  for(let s of [-1,1]){box(n,woodDark,s*3.0,0,.17,.16,2.72,.20);scallops(n,0,s*1.33,.185,5.95);}
  for(let z=-L/2+.95;z<L/2;z+=3.4){lantern(g,-5.30,2.84,z);lantern(g,5.30,2.84,z);}
 }
 function transition(g,L,id){
  for(const end of [-1,1]){
   const z=end*(L/2-.30);
   if(['forest','apple','vultures'].includes(id)){
    for(let s of [-1,1]){
     const trunk=node('transition-gnarled-root',g,s*3.55,.04,z);taper(trunk,barkLo,[[0,0,0],[s*.14,1.15,.10],[-s*.30,2.36,.0],[-s*.32,3.18,.03],[-s*1.18,4.40,.10]],[.56,.48,.43,.32,.10],16,.18);for(let i=0;i<4;i++)reed(g,s*(3.0+i*.41),.08,z-end*.30,.57+.13*i,pick([leafC,leafA,leafD]));
    }
    taper(g,barkLo,[[-3.5,3.56,z],[-1.76,3.80,z],[0,4.22,z],[1.70,3.98,z],[3.5,3.57,z]],[.28,.21,.17,.23,.32],16,.15);
   }else if(['mine','boat','cliff','dungeon','mirror','cauldron','queen-window'].includes(id)){
    const ms=id==='mine'?ore:[stoneA,stoneB,stoneC];
    if(['mirror','dungeon','cauldron','queen-window'].includes(id)){
     for(const side of [-1,1])for(let row=0;row<10;row++){
      let x=2.20,k=0;while(x<5.91){const w=.67+.34*(.5+.5*Math.sin(row*2.87+k*4.4+side)),span=Math.min(w,5.91-x);
        if(span>.07)bridgeAshlar(g,ms[(row*3+k*7)%ms.length],side*(x+span*.5),.25+row*.49,z,span-.014,.471,.41,.025,0,compact);
        x+=w;k++;
      }
     }continue;
    }
    for(let s of [-1,1]){
     box(g,pick(ms),s*4.16,2.48,z+end*.12,3.47,4.95,.29);
     // Decorative rocks are deep, rotated 3-D meshes. Keep them entirely
     // inside their own tableau: the old mine entrance rocks extended
     // 1.08m across the Queen wall and showed up as black silhouettes.
     // The fixed narrow stage wing/portal and track clearance do not move.
     const rockZ=z-end*1.45;
     for(let j=0;j<5;j++)rockShape(g,pick(ms),s*(3.62+rand()*.34),.47+j*.83,rockZ,1.95+rand()*.32,1.14+rand()*.28,1.12+rand()*.32,rand()*TAU);
     for(let j=0;j<3;j++)rockShape(g,pick(ms),s*(1.85+j*.72),4.45+rand()*.12,rockZ,.91,.75,.84,rand()*TAU);
    }
   }else if(id==='cottage'||id==='boarding'||id==='unload'){
    for(let s of [-1,1]){box(g,woodDark,s*2.53,2.51,z,.33,4.88,.34);box(g,woodLight,s*2.53,2.01,z-end*.19,.17,3.83,.044);for(let j=0;j<5;j++)box(g,woodDark,s*4.28,.62+j*.90,z-end*.06,3.10,.13,.12);}
    box(g,woodDark,0,4.73,z,5.3,.25,.28);
   }else if(id==='finale'){
    for(let s of [-1,1]){
     painting(g,'finale-wing-'+s+'-'+end,s*4.02,2.45,z-end*.16,4.47,4.78,end>0?0:PI,(ctx,W,H)=>forestPaint(ctx,W,H,'finale'),'#315e8e');
     for(let i=0;i<5;i++)shrub(g,s*(2.68+i*.45),.22,z-end*.55,.50+rand()*.35,[leafA,leafB,leafD]);
    }
   }
  }
 }
 return {vehicleSurface:heroSurfaces,portalArch:atelier.portalArch,stationArchitecture:atelier.station,stationMural,queenWindowSet,vulturesSet,boatSet,appleSet,cliffSet,sculptBird,groundSet,transition,cottageSet,mineSet,hauntedTree,forestSet,mirrorSet,cauldronSet,dungeonSet,finaleSet,paintedWall,rockShape,reed,shrub,flower,web,stoneSide,spellBook};
}
