// Fantasyland phase II: quiet, original ornamental scenery. Designed at the
// existing blueprint scale rather than enlarging or enclosing the walkways.
// All vertical ornaments fit the already blocked garden/retaining wall
// footprints; paver courses, petal falloff and warm contact pools are flat
// non-interactive ground mesh, never markers or collision objects.
import {virtualTexture,uploadTypedGeometry} from './render-profile.js?v=vmkland2';
const TAU=Math.PI*2;
const TILES=Object.freeze({warm:[0,0],shadow:[1,0],stone:[0,1],petals:[1,1]});
const seeded=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

export function courtyardFinishPlan({bounds,beds,gardenBeds,fixtures,carousel,connection,formalGardens=false}){
 const lamps=[];
 for(const b of beds.slice(0,2)){const j=b.r-.33;lamps.push({x:b.x,z:b.z+j,bed:b,kind:'crown'});}
 // These lanterns sit at the short ends of existing flower islands beside
 // a tree/hedge, not in the open walking and Snow White queue lanes.
 for(const [id,sx,sz] of [['court-cherry-west',1,1],['court-cherry-west-end',1,1],['white-approach-south',1,1],['court-cherry-east',-1,1]]){
  const b=gardenBeds.find(q=>q.id===id);if(b)lamps.push({x:b.x+sx*(b.halfW-.62),z:b.z+sz*(b.halfD-.54),bed:b,kind:'crown'});
 }
 // Low stone pilasters rise from existing curtain walls, especially the
 // forest backdrop. The Small World opening retains its full width.
 const posts=[],B=bounds;
 for(let x=B.minX+3.4;x<B.maxX-2.4;x+=8.8)posts.push({x,z:B.minZ-.10,side:'rear'});
 for(let z=B.minZ+3.8;z<B.maxZ-2.7;z+=10.0){
  posts.push({x:B.maxX+.10,z,side:'east'});
  if(z<connection.minZ-1.6||z>connection.maxZ+1.6)posts.push({x:B.minX-.10,z,side:'west'});
 }
 // Four rose-garden lanterns, within each planted island; high enough to
 // light pathways but do not create extra collision or obscure signs.
 const formalLamps=(formalGardens?gardenBeds.filter(b=>b.design==='rose'):[]).map(b=>({x:b.x+(b.halfW>b.halfD?b.halfW-.42:0),z:b.z+(b.halfD>b.halfW?b.halfD-.42:0),bed:b,kind:'formal'}));
 const shadow=[...beds.filter(b=>b.id!=='sword').map(b=>({x:b.x,z:b.z,w:b.r*2+.40,d:b.r*2+.42})),...gardenBeds.map(b=>({x:b.x,z:b.z,w:b.halfW*2+.36,d:b.halfD*2+.40}))];
 const warm=[
  ...fixtures.filter(f=>!f.id).map(f=>({x:f.x,z:f.z,w:4.2,d:4.2})),
  ...lamps.map(f=>({x:f.x,z:f.z,w:2.65,d:2.65})),
  ...formalLamps.map(f=>({x:f.x,z:f.z,w:4.6,d:4.6})),
  ...Array.from({length:4},(_,i)=>{const a=TAU*i/4+Math.PI/4,r=carousel.r+.32;return {x:carousel.x+r*Math.cos(a),z:carousel.z+r*Math.sin(a),w:4.50,d:3.80,yaw:a+Math.PI/2,carousel:true};})
 ];
 const scatter=[];
 for(const b of gardenBeds.filter(q=>q.design==='blossom')){
  for(const side of [-1,1])scatter.push({x:b.x+b.halfW*.35*side,z:b.z+(b.halfD+.28)*(side<0?-1:1),w:1.7,d:.65,yaw:side*.15});
 }
 // Pale soldier courses laid flush with the adjacent irregular stone setts.
 // Only short approach bands and the existing carousel loop: no new roads,
 // collision, routes, signs or thematic intrusions.
 const strips=[];
 for(const side of [-1,1]){
  strips.push({a:[side*2.25,-91.42],b:[side*2.63,-96.75],width:.34});
  // Existing open portion of the central court between mosaic and carousel.
  strips.push({a:[side*2.82,-104.64],b:[side*3.09,-107.18],width:.32});
 }
 // Mark the scenic carousel's gentle radial outer edge like its Paris
 // paver courtyard. Four gaps align with the principal pedestrian axes.
 const ringR=carousel.r+3.85;
 for(let i=0;i<4;i++){const from=i*Math.PI/2+.14,to=(i+1)*Math.PI/2-.14;const N=Math.ceil((to-from)*ringR/.92);
  for(let j=0;j<N;j++){const p=a=>[carousel.x+ringR*Math.cos(a),carousel.z+ringR*Math.sin(a)];strips.push({a:p(from+(to-from)*j/N),b:p(from+(to-from)*(j+1)/N),width:.31});}
 }
 return {lamps,formalLamps,posts,shadow,warm,scatter,strips};
}

// Four tiny original texture cells. A compact build's single 224x224
// alpha atlas replaces per-lamp transparent planes and real point lights.
// 4px gutters guard against mip/linear sampling bleed on every tile.
export function drawCourtyardFinishAtlas(c,w,h){
 const S=Math.min(w,h)/2;
 const tile=(name,render)=>{const [x,y]=TILES[name];c.save();c.translate(x*S,y*S);c.beginPath();c.rect(4,4,S-8,S-8);c.clip();render(S,S);c.restore();};
 c.clearRect(0,0,w,h);
 tile('warm',(W,H)=>{const g=c.createRadialGradient(W*.5,H*.5,1,W*.5,H*.5,W*.5-5);
  for(const [v,k] of [[0,'rgba(255,227,168,.49)'],[.20,'rgba(255,210,136,.40)'],[.50,'rgba(255,182,112,.22)'],[.78,'rgba(255,154,88,.07)'],[1,'rgba(255,149,77,0)']])g.addColorStop(v,k);
  c.fillStyle=g;c.fillRect(4,4,W-8,H-8);
 });
 tile('shadow',(W,H)=>{const g=c.createRadialGradient(W*.5,H*.5,W*.24,W*.5,H*.5,W*.5-5);
  g.addColorStop(0,'rgba(42,29,46,.36)');g.addColorStop(.58,'rgba(42,29,46,.28)');g.addColorStop(1,'rgba(42,29,46,0)');c.fillStyle=g;c.fillRect(4,4,W-8,H-8);
 });
 tile('stone',(W,H)=>{const R=seeded(41689),top=H*.21,bottom=H*.79;
  c.fillStyle='rgba(108,88,86,.48)';c.fillRect(4,top-2,W-8,bottom-top+4);
  const K=['#b6a08c','#bca894','#c8b09a','#b49b86','#c0aa95'];
  for(let j=-1;j<=5;j++){const x=4+j*(W-8)/5+1,l=(W-8)/5-2,dy=R()*2.5;const g=c.createLinearGradient(x,top,x,bottom);g.addColorStop(0,'#d5c5ad');g.addColorStop(.13,K[(j+5)%K.length]);g.addColorStop(.85,K[(j+5)%K.length]);g.addColorStop(1,'#927f73');
   c.globalAlpha=.88;c.fillStyle=g;c.beginPath();c.moveTo(x+3,top+dy);c.lineTo(x+l-3,top+1);c.quadraticCurveTo(x+l,top+1,x+l,bottom-3);c.lineTo(x+l-3,bottom-1);c.lineTo(x+2,bottom);c.quadraticCurveTo(x,bottom-3,x,top+3);c.closePath();c.fill();
   c.strokeStyle='rgba(94,73,73,.32)';c.lineWidth=1;c.stroke();c.save();c.clip();
   for(let i=0;i<17;i++){c.fillStyle=i%3?'rgba(80,59,65,.11)':'rgba(255,245,213,.28)';c.fillRect(x+R()*l,top+R()*(bottom-top),.8+R()*2.0,.6+R()*1.9);}
   c.restore();c.globalAlpha=1;
  }
 });
 tile('petals',(W,H)=>{const R=seeded(79214),pal=['#d697b2','#c67fab','#e7b0c5','#f0d0d7','#c995a7','#f3d6cc'];
  for(let j=0;j<29;j++){const X=W*(.11+.78*R()),Y=H*(.13+.74*R()),r=W*(.013+R()*.019);c.save();c.translate(X,Y);c.rotate(TAU*R());c.globalAlpha=.33+.34*R();c.beginPath();c.moveTo(-r,0);c.bezierCurveTo(-r*.6,-r,r*.55,-r*.65,r,.05);c.bezierCurveTo(r*.5,.83*r,-.5*r,r*.9,-r,0);c.fillStyle=pal[j%pal.length];c.fill();c.strokeStyle='rgba(128,77,94,.25)';c.lineWidth=.65;c.stroke();c.restore();}
 });
}

function gardenLantern(d,p,compact){
 // Low cast-iron garden lantern with faceted honey-glass body, a cast
 // crown, tiny gilt finial and mullions. All dimensions lie within 0.14m
 // of the existing bed position, well inside its collision footprint.
 const {x,z}=p,{cylinder,box,rod}=d,N=compact?6:8;
 cylinder('stone',x,.47,z,.128,.17,N);cylinder('iron',x,.60,z,.058,.20,N,.70);
 cylinder('iron',x,.78,z,.039,.28,N);cylinder('gold',x,.91,z,.050,.035,N);
 cylinder('iron',x,.965,z,.116,.065,N,.80);
 cylinder('glow',x,1.086,z,.096,.17,N,1.15);
 for(let i=0;i<(compact?4:6);i++){const a=TAU*i/(compact?4:6);rod('iron',[x+.095*Math.cos(a),1.00,z+.095*Math.sin(a)],[x+.108*Math.cos(a),1.17,z+.108*Math.sin(a)],.0125,5);}
 cylinder('iron',x,1.185,z,.132,.055,N);cylinder('iron',x,1.245,z,.122,.11,N,.25);cylinder('gold',x,1.322,z,.032,.062,N,.42);
}
function formalLantern(d,q,compact){
 const {x,z}=q,{cylinder,rod,box}=d,N=compact?6:10;
 cylinder('castleAshlar',x,.47,z,.23,.23,N,.86);cylinder('castleCoping',x,.60,z,.22,.07,N);
 cylinder('iron',x,.78,z,.106,.33,N,.62);cylinder('iron',x,1.62,z,.058,1.56,N,.78);
 for(const y of [1.08,2.30])cylinder('gold',x,y,z,.08,.035,N);cylinder('iron',x,2.42,z,.14,.16,N,1.4);
 // Tapered hexagonal amber glass, decorative dark frame and crown.
 cylinder('glow',x,2.68,z,.131,.35,N,1.26);cylinder('iron',x,2.50,z,.19,.075,N,.82);cylinder('iron',x,2.89,z,.22,.085,N);cylinder('iron',x,2.99,z,.18,.19,N,.18);cylinder('gold',x,3.12,z,.057,.076,N,.2);
 for(let i=0;i<N;i++){const a=i*TAU/N;rod('iron',[x+.135*Math.cos(a),2.52,z+.135*Math.sin(a)],[x+.166*Math.cos(a),2.85,z+.166*Math.sin(a)],.013,5);}
 for(const side of [-1,1]){const pts=[[x,2.36,z],[x+side*.13,2.33,z],[x+side*.19,2.40,z],[x+side*.16,2.47,z],[x+side*.10,2.46,z]];for(let j=0;j<pts.length-1;j++)rod('gold',pts[j],pts[j+1],.011,5);}
}
function curtainPilaster(d,p){
 // Polished stone supports on the existing wall line. This is deliberately
 // restrained masonry, not a new row of buildings or a gate obstacle.
 const {x,z}=p,Y=p.side==='rear'?1.14:.88,{box,cylinder}=d;
 box('castleAshlar',x,.52,z,.46,1.02,.46);box('castleCoping',x,Y+.075,z,.52,.15,.52);
 box('castleAshlar',x,Y+.275,z,.39,.30,.39);box('castleCoping',x,Y+.445,z,.55,.12,.55);
 // Low moulded stone pinnacle. Single cylinder profiles make the skyline
 // recognisable from the arrival camera even when hedge silhouettes overlap.
 cylinder('castleAshlar',x,Y+.555,z,.145,.17,8,.79);
 cylinder('gold',x,Y+.67,z,.073,.11,8,.40);
}

// Emit exactly one additional blended decal mesh, no animations,
// shadow casters, particle systems or per-frame scripts. Existing compact
// material groups absorb all small vertical ornaments in the same batches.
export function installCourtyardFinish(scene,root,d,profile,data){
 const B=BABYLON,cart=courtyardFinishPlan(data),compact=profile.compact;
 d.materials.glow.diffuseColor.set(.98,.72,.35);d.materials.glow.emissiveColor.set(.88,.53,.20);
 for(const l of cart.lamps)gardenLantern(d,l,compact);
 for(const l of cart.formalLamps)formalLantern(d,l,compact);
 for(const p of cart.posts)curtainPilaster(d,p);
 const atlas=virtualTexture(scene,'court-phase2-decal-atlas',compact?448:512,compact?448:512,drawCourtyardFinishAtlas,profile);
 atlas.hasAlpha=true;atlas.wrapU=atlas.wrapV=B.Texture.CLAMP_ADDRESSMODE;
 const mat=new B.StandardMaterial('court-phase2-ground-art',scene);mat.diffuseColor.set(0,0,0);mat.emissiveColor.set(0,0,0);
 mat.diffuseTexture=atlas;mat.emissiveTexture=atlas;mat.useAlphaFromDiffuseTexture=true;mat.disableLighting=true;
 mat.disableDepthWrite=true;mat.backFaceCulling=false;mat.specularColor.setAll(0);
 const p=[],n=[],u=[],i=[];
 // UVs inset from the clipped atlas tile, to avoid adjacent tile bleed.
 const uv=(name,s,t)=>{const [x,y]=TILES[name];return [(x+.025+s*.95)*.5,1-(y+.025+t*.95)*.5];};
 function quad(name,x,z,w,h,y,yaw=0){
  const base=p.length/3,C=Math.cos(yaw),S=Math.sin(yaw);
  for(const [s,t] of [[0,0],[0,1],[1,0],[1,1]]){const A=(s-.5)*w,J=(t-.5)*h;p.push(x+A*C-J*S,y,z+A*S+J*C);n.push(0,1,0);u.push(...uv(name,s,t));}
  i.push(base,base+1,base+2,base+2,base+1,base+3);
 }
 // Paint compact contact shadows first. Full-detail gardens already
 // provide their own; no duplicate dark overlays on desktop.
 if(compact)for(const a of cart.shadow)quad('shadow',a.x,a.z,a.w,a.d,.150);
 // The royal promenade mesh already includes its own real soldier courses.
 // Avoid stacked duplicate borders when the new path art is installed.
 for(const s of (data.formalGardens?[]:cart.strips)){
  const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],L=Math.hypot(dx,dz),yaw=Math.atan2(dz,dx),N=Math.max(1,Math.ceil(L/1.05));
  for(let j=0;j<N;j++){const t=(j+.5)/N;quad('stone',s.a[0]+dx*t,s.a[1]+dz*t,L/N+.012,s.width,.140,yaw);}
 }
 for(const a of cart.scatter)quad('petals',a.x,a.z,a.w,a.d,.153,a.yaw);
 for(const a of cart.warm){
  // Full-detail existing park lamp lights/pools already work. Only new
  // garden mini-lamps and carousel exterior pools need extra illumination.
  if(!compact&&!a.carousel&&a.w===4.2)continue;
  quad('warm',a.x,a.z,a.w,a.d,.159,a.yaw??0);
 }
 const mesh=new B.Mesh('court-phase2-batched-decal',scene);uploadTypedGeometry(B,mesh,p,n,u,i);
 mesh.material=mat;mesh.parent=root;mesh.isPickable=false;mesh.checkCollisions=false;mesh.receiveShadows=false;
 const metadata={authored:true,lamps:cart.lamps.length,formalLamps:cart.formalLamps.length,wallPilasters:cart.posts.length,quads:p.length/12,atlasPixels:atlas.getSize().width*atlas.getSize().height,compact,addedLights:0};
 mesh.metadata=metadata;
 root.onDisposeObservable.addOnce(()=>{mat.dispose(false,false);atlas.dispose();});
 return metadata;
}
