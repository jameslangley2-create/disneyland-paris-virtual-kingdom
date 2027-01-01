// Original geometry inspired by the real Castle Courtyard and Black Forest ride façade.
// References: https://www.disneylandparis.com/en-gb/attractions/disneyland-park/blanche-neige-et-les-sept-nains
// https://www.dlpguide.com/guidebook/disneyland-park/fantasyland/blanche-neige-et-les-sept-nains/
// https://www.designingdisney.com/parks/disneyland-paris/disneyland-park/fantasyland/designing-fantasyland-seven-dwarfs-cottage-shop/
// No reference photographs, illustrations or music are included.
import {fantasylandBounds,fantasylandCarousel,fantasylandBuildings,fantasylandBeds,fantasylandGardenBeds,fantasylandFixtures,fantasylandBenches,snowWhiteBuilding,snowWhiteQueueRails} from './layout.js?v=garden-rail-combined1';
import {smallWorldConnection} from '../small-world/layout.js?v=station-immersion1';
import {compactRod} from './carousel-mesh.js?v=royal-gardens-final';
import {buildFantasylandCarousel} from './carrousel.js?v=royal-gardens-final';
import {createStorybookPaving,drawHoneyGlass} from './art-surfaces.js?v=vmkland1';
import {createStorybookGardens} from './garden-art.js?v=royal-gardens-final';
import {buildSnowWhiteExterior} from '../snow-white/exterior.js?v=royal-gardens-final';
import {fantasylandRenderProfile,virtualTexture,uploadTypedGeometry} from './render-profile.js?v=vmkland2';
import {buildSevenDwarfsCottage} from './cottage-exterior.js?v=vmkland1';
import {buildExcalibur,buildStorybookWell,buildCourtBench,installCourtPracticalLights} from './court-landmarks.js?v=vmkland1';
import {installCourtPromenades} from './court-promenades.js?v=royal-gardens-final';
import {installCourtyardFinish} from './court-polish.js?v=royal-gardens-final';
function builder(scene,root,prefix,colors,profile){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,materials={},batches=new Map(),cache=new Map();
 const make=(key,value)=>{const [hex,gloss=.10,emissive=0]=Array.isArray(value)?value:[value],m=new B.StandardMaterial(prefix+key,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(gloss,gloss,gloss);m.specularPower=42;if(emissive)m.emissiveColor=m.diffuseColor.scale(emissive);return m;};
 for(const [key,value] of Object.entries(colors)){if(profile.compact){let material;Object.defineProperty(materials,key,{enumerable:true,configurable:true,get:()=>material||(material=make(key,value))});}else materials[key]=make(key,value);}
 const boxUnit=B.VertexData.CreateBox({size:1}),sphereUnit=B.VertexData.CreateSphere({diameter:1,segments:profile.compact?2:5});
 const vv=new V(),nn=new V(),out=new V(),zero=Q.Identity();
 function append(key,src,x,y,z,sx=1,sy=1,sz=1,q=zero){
  if(!batches.has(key))batches.set(key,{p:[],n:[],u:[],i:[]});
  const b=batches.get(key),base=b.p.length/3,m=B.Matrix.FromQuaternionToRef(q,new B.Matrix());
  for(let k=0;k<src.positions.length;k+=3){
   vv.set(src.positions[k]*sx,src.positions[k+1]*sy,src.positions[k+2]*sz);V.TransformCoordinatesToRef(vv,m,out);b.p.push(out.x+x,out.y+y,out.z+z);
   nn.set(src.normals[k]/sx,src.normals[k+1]/sy,src.normals[k+2]/sz);V.TransformNormalToRef(nn,m,out);out.normalize();b.n.push(out.x,out.y,out.z);
   if(key==='stone'||key==='darkstone'||key==='castleAshlar'){const X=b.p[b.p.length-3],Y=b.p[b.p.length-2],Z=b.p[b.p.length-1],u=key==='castleAshlar'?2.3:3.4,v=key==='castleAshlar'?2.1:2.8;b.u.push((Math.abs(out.x)>.6?Z:X)/u,(Math.abs(out.y)>.6?Z:Y)/v);}else b.u.push(src.uvs?.[k/3*2]??0,src.uvs?.[k/3*2+1]??0);
  }for(const i of src.indices)b.i.push(base+i);
 }
 function cylinderSrc(n,top){if(profile.compact)n=Math.max(5,Math.min(n,12));const k=n+'/'+top;if(!cache.has(k))cache.set(k,B.VertexData.CreateCylinder({diameterTop:top,diameterBottom:1,height:1,tessellation:n}));return cache.get(k);}
 function box(key,x,y,z,w,h,d,yaw=0){append(key,boxUnit,x,y,z,w,h,d,yaw?Q.RotationAxis(B.Axis.Y,yaw):zero);}
 function cylinder(key,x,y,z,r,h,n=14,top=1){append(key,cylinderSrc(n,top),x,y,z,2*r,h,2*r);}
 function sphere(key,x,y,z,r,sy=1){append(key,sphereUnit,x,y,z,2*r,2*r*sy,2*r);}
 function rod(key,a,b,r,n=6){const A=V.FromArray(a),D=V.FromArray(b).subtract(A),mid=A.add(D.scale(.5));const k='rod/'+n;if(profile.compact&&!cache.has(k))cache.set(k,compactRod(Math.min(n,6)));append(key,profile.compact?cache.get(k):cylinderSrc(n,1),mid.x,mid.y,mid.z,2*r,D.length(),2*r,Q.FromUnitVectorsToRef(V.Up(),D.normalizeToNew(),new Q()));}
 function arch(key,x,y,z,w,h,r=.07,yaw=0,n=24){if(profile.compact)n=Math.min(n,12);
  // Rectangular lower legs plus a softly arched crown; y = shoulder/spring.
  const p=t=>[x+Math.cos(yaw)*w*Math.cos(t),y+h*Math.sin(t),z-Math.sin(yaw)*w*Math.cos(t)];
  for(let i=0;i<n;i++)rod(key,p(i*Math.PI/n),p((i+1)*Math.PI/n),r,7);
 }
 function ring(key,x,y,z,r,width=.055,n=32){if(profile.compact)n=Math.min(n,18);for(let i=0;i<n;i++){const p=t=>[x+r*Math.cos(t),y,z+r*Math.sin(t)];rod(key,p(i*2*Math.PI/n),p((i+1)*2*Math.PI/n),width,6);}}
 function paint(name,w,h,draw,compactCap=null){
  const artProfile=compactCap&&profile.compact?{...profile,textureCap:compactCap}:profile;
  const tex=virtualTexture(scene,prefix+name,w,h,draw,artProfile,{sign:/sign|marquee|direction|arrival|inscription|fresco/i.test(name)});
  const m=new B.StandardMaterial(prefix+name+'-mat',scene);m.diffuseTexture=tex;m.specularColor.set(.05,.05,.05);m.backFaceCulling=false;return m;
 }
 function plane(name,x,y,z,w,h,yaw,m){const p=B.MeshBuilder.CreatePlane(prefix+name,{width:w,height:h},scene);p.position.set(x,y,z);p.rotation.y=yaw;p.material=m;p.parent=root;p.isPickable=false;return p;}
 function floor(name,x,z,w,d,m,y=.02){const p=B.MeshBuilder.CreateGround(prefix+name,{width:w,height:d},scene);p.position.set(x,y,z);p.material=m;p.parent=root;p.isPickable=false;return p;}
 function finish(){
  for(const [key,b] of batches){const mesh=new B.Mesh(prefix+key+'-batch',scene);uploadTypedGeometry(B,mesh,b.p,b.n,b.u,b.i);
   mesh.material=materials[key];mesh.parent=root;mesh.isPickable=false;mesh.receiveShadows=!profile.compact;
  }
  const size=batches.size;batches.clear();cache.clear();return size;
 }
 function surface(key,nu,nv,point){if(profile.compact){nu=Math.max(2,Math.ceil(nu*.65));nv=Math.max(2,Math.ceil(nv*.65));}
  const p=[],n=[],u=[],i=[];for(let j=0;j<=nv;j++)for(let k=0;k<=nu;k++){p.push(...point(k/nu,j/nv));u.push(k/nu,j/nv);}
  for(let j=0;j<nv;j++)for(let k=0;k<nu;k++){let a=j*(nu+1)+k,b=a+nu+1;i.push(a,b,a+1,a+1,b,b+1);}
  B.VertexData.ComputeNormals(p,i,n);append(key,{positions:p,normals:n,uvs:u,indices:i},0,0,0);
 }
 return {materials,box,cylinder,sphere,rod,arch,ring,paint,plane,floor,surface,finish};
}
export function buildFantasylandForecourt(scene,shadows,reduced=()=>false,options={}){
 const B=BABYLON,root=new B.TransformNode('paris-fantasyland-forecourt',scene),profile=fantasylandRenderProfile(scene,options),compact=profile.compact;if(compact)shadows=null;
 const d=builder(scene,root,'fantasyland-',{stone:'#ad9e91',darkstone:'#79746b',castleAshlar:'#b5b3a7',castleCoping:'#d7c9b2',cream:'#e5d4ae',plaster:'#ebd3ad',gold:['#cbb06b',.30],iron:'#414b46',wood:'#63452e',walnut:'#3c2b25',lightwood:'#8f6c48',roof:'#3a625c',roof2:'#516e68',roof3:'#735341',redroof:'#814855',deepblue:'#365a72',dark:'#252e34',window:['#b89567',.18,.32],glow:['#e5b76a',.15,.33],leaf:'#467149',leaf2:'#648554',grass:'#6d9055',soil:'#725843',pink:'#ca9295',rose:'#b34b56',yellow:'#e2bb5f',ivory:'#fff1c8',purple:'#81708a'},profile);
 const {box,cylinder,sphere,rod,arch,ring,paint,plane,floor,surface}=d,PI=Math.PI;
 const garden=createStorybookGardens(scene,root,shadows,{compact,prefix:'court-storybook-gardens',compactCrowns:true,formalCourt:true});
 let seed=419;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 // Keep the high-resolution paving/rose atlas; compact small timber-grain
 // and distant ceramic textures can use a smaller 192px physical canvas.
 const tex=(name,draw)=>paint(name,512,512,draw,compact&&['timber-grain','glazed-tiles'].includes(name)?192:null).diffuseTexture;
 const stone=tex('limestone', (c,w,h)=>{c.fillStyle='#777c77';c.fillRect(0,0,w,h);for(let j=0;j<10;j++)for(let i=-1;i<6;i++){const x=i*85+(j%2)*42,y=j*51,l=Math.floor(177+rnd()*45);c.fillStyle='rgb('+l+','+(l-1)+','+(l-5)+')';c.fillRect(x+2,y+2,81,47);c.fillStyle='#f3e7d122';c.fillRect(x+3,y+3,79,2);c.fillStyle='#544f4329';c.fillRect(x+3,y+46,79,2);for(let k=0;k<10;k++){c.fillStyle='#716e5c15';c.fillRect(x+4+rnd()*76,y+5+rnd()*41,2+rnd()*3,1+rnd()*2);}}});
 stone.wrapU=stone.wrapV=B.Texture.WRAP_ADDRESSMODE;
 for(const k of ['stone','darkstone']){d.materials[k].diffuseTexture=stone;d.materials[k].emissiveColor=B.Color3.FromHexString('#242723');}
 // Tiled at the same physical 2.3m × 2.1m course scale as the castle
 // builder. Independent seeded pattern preserves existing scenery.
 const wallStone=tex('castle-curtain-ashlar',(c,w,h)=>{let wallSeed=424097;const R=()=>((wallSeed=Math.imul(wallSeed,1664525)+1013904223)>>>0)/4294967296;
  c.fillStyle='#b8b5aa';c.fillRect(0,0,w,h);const dy=h/12,dx=w/7;
  for(let j=0;j<12;j++)for(let i=-1;i<7;i++){const x=i*dx+(j%2)*dx*.5,y=j*dy,l=Math.floor(198+R()*49);c.fillStyle='rgb('+l+','+(l-1)+','+(l-4)+')';c.fillRect(x+1,y+1,dx-2,dy-2);c.fillStyle='rgba(255,254,244,.28)';c.fillRect(x+2,y+2,dx-4,1.1);c.fillStyle='rgba(80,75,70,.17)';c.fillRect(x+2,y+dy-3,dx-4,1.2);for(let q=0;q<3;q++){c.fillStyle='rgba(93,88,81,.09)';c.fillRect(x+2+R()*(dx-4),y+2+R()*(dy-4),1+R()*3,1+R());}}
 });wallStone.wrapU=wallStone.wrapV=B.Texture.WRAP_ADDRESSMODE;d.materials.castleAshlar.diffuseTexture=wallStone;

 const roof=tex('glazed-tiles',(c,w,h)=>{c.fillStyle='#667c76';c.fillRect(0,0,w,h);for(let j=0;j<15;j++)for(let i=-1;i<10;i++){const x=i*51+(j%2)*25,y=j*34,col=['#b6bfb7','#a8b8b0','#90afa0','#c6c2aa'][(i+j*5+100)%4];c.fillStyle=col;c.beginPath();c.moveTo(x+1,y+1);c.lineTo(x+50,y+1);c.lineTo(x+50,y+23);c.quadraticCurveTo(x+25,y+35,x+1,y+23);c.closePath();c.fill();c.strokeStyle='#3d55565e';c.stroke();}});
 for(const k of ['roof','roof2','roof3','redroof','deepblue'])d.materials[k].diffuseTexture=roof;
 const leaded=tex('honey-leaded-glass',(c,w,h)=>drawHoneyGlass(c,w,h));
 d.materials.window.diffuseTexture=leaded;d.materials.window.diffuseColor.set(.99,.93,.77);d.materials.window.emissiveColor.set(.38,.20,.07);d.materials.window.specularColor.set(.12,.10,.08);
 const timber=tex('timber-grain',(c,w,h)=>{c.fillStyle='#c9b292';c.fillRect(0,0,w,h);for(let i=0;i<120;i++){c.strokeStyle=i%2?'#66483233':'#ede0bd44';const y=(i*49)%h;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.35,y+4,w*.7,y-7,w,y+3);c.stroke();}});
 for(const k of ['wood','walnut','lightwood'])d.materials[k].diffuseTexture=timber;
 const F=fantasylandBounds,fw=F.maxX-F.minX,fd=F.maxZ-F.minZ;
 // Irregular 0.37–0.45 m hand-laid stone setts with mauve-grey mortar.
 // Same physical stone scale throughout the entire navigable court.
 const pavers=createStorybookPaving(scene,'court',compact,{warmth:.38,repeatU:fw/5.2,repeatV:fd/5.6});
 const paving=floor('fantasyland-court',(F.minX+F.maxX)/2,(F.minZ+F.maxZ)/2,fw+.4,fd+.18,pavers,.126);paving.receiveShadows=!compact;
 root.onDisposeObservable.addOnce(()=>pavers.dispose(false,true));
 const mosaic=paint('castle-courtyard-floral',768,768,(c,w,h)=>{c.clearRect(0,0,w,h);c.translate(w/2,h/2);// The authentic castle court uses slate fields and rose-sandstone geometric
 // bands. An original walkable octagonal heraldic inset recalls that shape
 // without adding the real attraction's steps or changing player collision.
 const octagon=r=>{c.beginPath();for(let i=0;i<8;i++){const a=i*PI/4+PI/8,x=r*Math.cos(a),y=r*Math.sin(a);if(i===0)c.moveTo(x,y);else c.lineTo(x,y);}c.closePath();};
 for(const [r,fill] of [[378,'#82736e'],[364,'#d2ab92'],[348,'#b7afa6'],[331,'#707c88'],[294,'#bfa397'],[281,'#919aa0']]){c.fillStyle=fill;octagon(r);c.fill();}
  for(let i=0;i<12;i++){c.save();c.rotate(i*PI/6);c.fillStyle=i%2?'#ae8377':'#697b86';c.beginPath();c.moveTo(0,-267);c.quadraticCurveTo(43,-173,0,-65);c.quadraticCurveTo(-43,-173,0,-267);c.fill();c.fillStyle='#cbb092';c.beginPath();c.arc(0,-267,9,0,PI*2);c.fill();c.restore();}
  c.fillStyle='#af8b4f';c.beginPath();c.arc(0,0,48,0,PI*2);c.fill();c.fillStyle='#f0e0bd';c.beginPath();for(let i=0;i<12;i++){const a=i*PI/6,r=i%2?17:40;c.lineTo(Math.cos(a)*r,Math.sin(a)*r);}c.fill();
  // Worn little tesserae sit over the original floral motif. The compass
  // remains the same welcome landmark, but the surface is now actual stone.
  c.save();octagon(376);c.clip();let S=5346;const R=()=>((S=Math.imul(S,1664525)+1013904223)>>>0)/4294967296;
  for(let j=-48;j<48;j++)for(let i=-48;i<48;i++){const x=i*8+(j%2)*4,y=j*8;if(x*x+y*y>378*378)continue;c.fillStyle=R()<.46?'rgba(255,241,211,.075)':'rgba(92,65,66,.065)';c.fillRect(x+.5,y+.5,7,7);if(R()>.55){c.fillStyle='rgba(69,52,61,.11)';c.fillRect(x,y,7,.65);c.fillRect(x,y,.65,7);}}c.restore();
 });mosaic.diffuseTexture.hasAlpha=true;mosaic.useAlphaFromDiffuseTexture=true;floor('court-original-mosaic',0,-100.5,8.0,8.0,mosaic,.145);
 const promenade=installCourtPromenades(scene,root,profile);
 // Bespoke Paris-faithful Snow White façade. Its timed Queen cameo uses
 // the real upper leaded window. Existing queue and ride positions stay fixed.
 buildSnowWhiteExterior(scene,root,shadows,{reduced,compact,lowMemory:compact});
 // Short medieval iron queue sides, not a gameplay queue requirement.
 // Both lane ends are open; body collision matches the actual rails.
 for(const q of snowWhiteQueueRails){
  for(const y of [.36,.79])rod('iron',[q.x-q.halfW,y,q.z],[q.x+q.halfW,y,q.z],.040,6);
  for(let x=q.x-q.halfW;x<=q.x+q.halfW+.01;x+=q.halfW){
   cylinder('cream',x,.085,q.z,.10,.17,8);cylinder('iron',x,.49,q.z,.047,.89,8);sphere('gold',x,.97,q.z,.069);
  }
 }
 // Authentic adjacent Paris clock-tower shop. The distinctive tiled roof,
 // blue merchandise bay and warm windows replace the generic cottage.
 const cottage=fantasylandBuildings.find(q=>q.id==='seven-dwarfs-cottage');if(cottage)buildSevenDwarfsCottage(scene,root,d,cottage,{compact});
 // Stone-framed flowering islands, sculpted trees and scale-accurate lamps.
 // The botanical kit replaces the old simple cones and coloured spheres.
 for(const q of fantasylandBeds){
  const kind=q.id==='sword'||q===fantasylandBeds[3]?null:q.z<-115?'topiary':'pink';
  if(q.id!=="sword")garden.ovalBed(q,{treeKind:kind});
  else buildExcalibur(d,q,compact);
 }
 for(const q of fantasylandGardenBeds)garden.islandBed(q);
 // The new formal rose plots culminate in carved limestone flower urns.
 // Shape follows a genuine urn profile (foot, ogee bowl, flutes, rolled
 // rim); rose bouquets use the same botanical atlas and existing materials.
 // Existing conservative garden collision encloses every centimetre.
 function royalUrn(q){const along=q.halfW>=q.halfD,x=q.x-(along?q.halfW-.58:0),z=q.z-(along?0:q.halfD-.58);
  box('stone',x,.44,z,.75,.20,.75);box('cream',x,.56,z,.68,.09,.68);cylinder('darkstone',x,.669,z,.235,.147,12,.80);cylinder('cream',x,.745,z,.223,.072,12,1.10);
  const rings=[[.19,.78],[.22,.84],[.31,.91],[.40,1.015],[.49,1.15],[.48,1.22],[.49,1.25]],N=compact?12:24;
  surface('stone',rings.length-1,N,(u,v)=>{const k=Math.min(rings.length-2,Math.floor(u*(rings.length-1))),t=u*(rings.length-1)-k,a=v*PI*2;const A=rings[k],C=rings[k+1],r=(A[0]+(C[0]-A[0])*t)*(1+.045*Math.sin(a*12)*Math.sin(u*PI)),y=A[1]+(C[1]-A[1])*t;return [x+r*Math.cos(a),y,z+r*Math.sin(a)];});
  cylinder('cream',x,1.27,z,.50,.09,N,.98);cylinder('darkstone',x,1.32,z,.436,.035,N);sphere('leaf',x,1.38,z,.39,.30);garden.urnFlowers(x,z,1.46,.43);
 }
 for(const q of fantasylandGardenBeds.filter(b=>b.design==='rose'))royalUrn(q);

 for(const q of fantasylandFixtures.filter(q=>q.r<.5&&!q.id))garden.lamp(q.x,q.z);
 // Perimeter follows the expanded courtyard. Both walls and the Small
 // World district rails use the *same* opening coordinates.
 for(const side of [-1,1]){
  const x=side<0?F.minX-.10:F.maxX+.10;
  const walls=side<0?[[F.minZ,smallWorldConnection.minZ],[smallWorldConnection.maxZ,F.maxZ]]:[[F.minZ,F.maxZ]];
  for(const [a,b] of walls){const z=(a+b)/2,l=b-a;box('stone',x,.45,z,.55,.88,l);box('cream',x,.93,z,.70,.12,l);garden.boundaryHedge(x,z,.37,l/2,.96);for(let q=a+1.6;q<b-1.2;q+=compact?10.0:4.7)garden.tree(x,q,.13,4.6+rnd()*1.5,{pink:false,width:1.45,boundary:true});}
 }
 // Retain the existing courtyard playable envelope, but close the exposed
 // backstage view across its castle-facing edge. Stonework is entirely
 // beyond zMax=-91, joining the castle's rear shoulders, not across the
 // central portal or any of the return positions.
 const retainingZ=F.maxZ+.34;
 for(const side of [-1,1]){
  const end=side<0?-F.minX:F.maxX;
  const spans=[[13.55,17.6,3.15],[17.6,22.0,2.7],[22.0,end,2.35]];
  for(const [ua,ub,h] of spans){
   const x=side*(ua+ub)/2,w=ub-ua;
   box('castleAshlar',x,h*.5,retainingZ,w+.02,h,.58);
   box('castleAshlar',x,.21,retainingZ,w+.08,.40,.62);
   box('castleCoping',x,h-.11,retainingZ,w+.06,.20,.66);
   box('castleCoping',x,h-.62,retainingZ,w+.04,.11,.62);
   for(let u=ua+.34;u<ub-.28;u+=.87){
    const X=side*u;
    box('castleCoping',X,h-.41,retainingZ-.20,.24,.34,.19);
    box('castleAshlar',X,h+.21,retainingZ,.48,.43,.54);
    box('castleCoping',X,h+.45,retainingZ,.57,.12,.65);
   }
   // Stone piers stay behind the invisible edge; no player obstruction.
   const X=side*(ub-.14);
   box('castleAshlar',X,h*.5,retainingZ+.045,.49,h,.67);
   box('castleCoping',X,h-.05,retainingZ+.05,.65,.18,.72);
  }
 }
 // Twenty-metre opening; the flat connecting paving physically traverses
 // the seam without a lip, rail or post in the walking strip.
 const seamPaving=createStorybookPaving(scene,'court-joined-seam',compact,{warmth:.38,repeatU:1.4/5.2,repeatV:(smallWorldConnection.maxZ-smallWorldConnection.minZ)/5.6});floor('east-promenade-join',smallWorldConnection.x-.05,smallWorldConnection.z,1.4,smallWorldConnection.maxZ-smallWorldConnection.minZ,seamPaving,.126);root.onDisposeObservable.addOnce(()=>seamPaving.dispose(false,true));
 // The future blueprint plots remain open, not filled by generic houses.
 // A low planted edge provides a finished backdrop until the real venues
 // are built. Landscaping is kept outside the player envelope.
 box('stone',(F.minX+F.maxX)/2,.58,F.minZ-.10,fw,1.14,.60);
 garden.boundaryHedge((F.minX+F.maxX)/2,F.minZ-.15,fw/2,.49,1.05);
 for(let x=F.minX+2.0;x<F.maxX-1.4;x+=compact?10.0:4.8)garden.tree(x,F.minZ-.16,.13,4.75+rnd()*1.35,{pink:false,width:1.50,boundary:true});
 const closedLink=paint('future-fantasyland-link',768,216,(c,w,h)=>{c.fillStyle='#40594e';c.fillRect(0,0,w,h);c.strokeStyle='#dec185';c.lineWidth=9;c.strokeRect(10,10,w-20,h-20);c.textAlign='center';c.fillStyle='#fce8bd';c.font='bold 51px Georgia';c.fillText('FANTASYLAND',w/2,92);c.font='26px Georgia';c.fillText('More adventures to come',w/2,159);});
 box('wood',0,2.40,F.minZ+.12,3.8,1.03,.13);plane('future-fantasyland-link',0,2.40,F.minZ+.205,3.67,1.02,PI,closedLink);

 // Visible, readable directional sign on an existing courtyard fixture.
 // Facing +Z from the castle, arrow points to guests' right (world -X).
 function wayfinderMaterial(name,arrow){return paint(name,1024,304,(c,w,h)=>{
  c.fillStyle='#365b60';c.fillRect(0,0,w,h);c.strokeStyle='#e9cb85';c.lineWidth=14;c.strokeRect(11,11,w-22,h-22);c.lineWidth=3;c.strokeRect(30,30,w-60,h-60);
  c.fillStyle='#f9edc9';c.textAlign='center';c.font='bold 79px Georgia';c.fillText("it’s a small world",w*.49,130,w*.76);
  c.font='bold 37px Georgia';c.fillText('ATTRACTION · IMPORTS',w*.49,205,w*.76);
  if(arrow){const x=w*.91,y=h*.5;c.strokeStyle='#f6d68b';c.lineWidth=11;c.beginPath();c.moveTo(x-58,y);c.lineTo(x+20,y);c.lineTo(x-6,y-27);c.moveTo(x+20,y);c.lineTo(x-6,y+27);c.stroke();}
 });}
 const wayfinder=wayfinderMaterial('small-world-direction',true),seamSign=wayfinderMaterial('small-world-arrival',false);
 for(const [id,yaw,mat] of [['small-world-wayfinder',PI,wayfinder],['small-world-seam-sign',-PI/2,seamSign]]){
  const f=fantasylandFixtures.find(q=>q.id===id);if(!f)continue;
  const x=f.x,z=f.z,nx=-Math.sin(yaw),nz=-Math.cos(yaw);
  cylinder('cream',x,.16,z,.32,.29,14);cylinder('iron',x,1.48,z,.106,2.64,12,.81);sphere('gold',x,3.32,z,.15,1.15);
  box('wood',x,2.70,z,3.55,1.07,.16,yaw);for(const y of [2.19,3.21])box('gold',x,y,z,3.62,.08,.19,yaw);
  plane(id,x+nx*.094,2.70,z+nz*.094,3.48,1.00,yaw,mat);
 }
 // Existing seats and wishing well retain their exact usable positions.
 for(const q of fantasylandBenches)buildCourtBench(d,q);
 buildStorybookWell(scene,root,d,fantasylandBeds[3],compact);
 const carousel=buildFantasylandCarousel(scene,root,reduced,{compact,lowMemory:compact});
 // A few hanging planter boxes and carved timber signs within building footprints.
 // A layered forest behind the perimeter hides the undeveloped land and
 // matches VMK's lush enclosed atmosphere. All silhouettes are beyond the
 // playable boundary and keep the genuine castle/Small World seam clear.
 for(let z=F.minZ-4.4;z<F.maxZ+1;z+=compact?10.8:4.8){const i=Math.round((z-F.minZ)/4.8);garden.woodland(F.maxX+4.6+(rnd()-.5)*1.7,z,6.5+rnd()*2.5,1.9+rnd()*.63,i%4===0?'conifer':'broadleaf');}
 for(let x=F.minX-1.2;x<F.maxX+6.0;x+=compact?10.0:4.2){const i=Math.round((x-F.minX)/4.2);garden.woodland(x,F.minZ-5.8+(rnd()-.5)*1.8,7.0+rnd()*2.7,2.1+rnd()*.70,i%4===1?'conifer':'broadleaf');}
 // A sparser second layer with uneven height gives the skyline clear depth.
 for(let x=F.minX+1.7;!compact&&x<F.maxX+5;x+=8.2)garden.woodland(x,F.minZ-9.2+rnd()*1.5,8.0+rnd()*3.2,2.35+rnd()*.80,rnd()>.52?'conifer':'broadleaf');
 const phase2Finish=installCourtyardFinish(scene,root,d,profile,{bounds:F,beds:fantasylandBeds,gardenBeds:fantasylandGardenBeds,fixtures:fantasylandFixtures,carousel:fantasylandCarousel,connection:smallWorldConnection,formalGardens:true});
 const flora=garden.finish();
 const batches=d.finish();
 const practicalLights=compact?0:installCourtPracticalLights(scene,root,carousel,paving,compact);
 for(const m of root.getChildMeshes()){if(/-(stone|castleAshlar|roof|roof2|wood|plaster|redroof|roof3|cottageRoof|towerRoof|stucco|towerWall|excaliburRock)-batch$/.test(m.name))shadows?.addShadowCaster(m);}
 root.metadata={authored:true,castleRearCurtain:true,expandedCourt:fantasylandBounds,smallWorldOpening:smallWorldConnection,parisInspired:true,snowWhiteFacade:true,walkThroughCourtyard:true,lancelotScenery:true,courtyardBenches:2,storybookGarden:flora.metadata,phase2Finish,promenade:promenade.metadata,practicalLights,realParisCottage:true,compact,lowMemory:profile.lowMemory,staticBatches:batches};return root;
}
