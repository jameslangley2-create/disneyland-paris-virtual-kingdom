import {isLowMemoryScene,virtualPaint} from "../graphics/low-memory-textures.js?v=1";
// Reference-led original formal gardens, paved forecourt and decorative
// moat/bridge. All raised fixtures use the same layout as collision.
import {installBespokeAsset} from '../bespoke/assets.js?v=station3';
import {buildFrontierlandTeaser} from '../bespoke/frontierland/hoarding.js?v=castle-north1';
import {castleFutureApproaches,castleFutureApproachRailLines,futureApproachMouth} from './future-approaches.js?v=castle-north1';
import {dragonWestPath} from './ground-layout.js?v=hall1';
import {castleBridge,castlePlazaBeds,castlePlazaBenches,castlePlazaLamps} from './plaza-layout.js?v=castle-garden-rail-0055';
export function buildCastlePlaza(scene,shadows){
 const B=BABYLON,M=B.MeshBuilder,V=B.Vector3,Q=B.Quaternion,root=new B.TransformNode('paris-central-plaza',scene),materials={},mainGroups=new Map(),compact=!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches;
 let groups=mainGroups;
 const colors={limestone:'#d6ba9e',cream:'#ebd6b5',roseStone:'#c89585',stoneShadow:'#a8947d',iron:'#355b50',gold:'#bc9a57',oak:'#826141',earth:'#5d4b38',grass:'#679059',foliage:'#447447',folLight:'#759b55',branchHedge:'#486b43',branchHedgeLight:'#64854b',branchHedgeShadow:'#3a5236',pink:'#d47a99',red:'#b85562',yellow:'#edb758',ivory:'#f7dfb6',violet:'#9974a8',globe:'#ffe8b2',water:'#6097a5',waterDepth:'#44808e',rock:'#897f70',blue:'#6e90ad'};
 for(const [k,hex] of Object.entries(colors)){const m=materials[k]=new B.StandardMaterial('castle-plaza-'+k,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(k==='gold'?.30:.065,k==='gold'?.28:.065,k==='gold'?.20:.065);if(k==='globe')m.emissiveColor.set(.45,.32,.15);}
 function put(o,k,x,y,z){o.parent=root;o.position.set(x,y,z);o.material=materials[k];o.isPickable=false;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(o);return o;}
 function box(k,x,y,z,w,h,d,yaw=0){const o=put(M.CreateBox('plaza-box',{width:w,height:h,depth:d},scene),k,x,y,z);o.rotation.y=yaw;return o;}
 function cyl(k,x,y,z,r,h,top=1,n=12){return put(M.CreateCylinder('plaza-column',{diameterBottom:r*2,diameterTop:r*2*top,height:h,tessellation:n},scene),k,x,y,z);}
 function ell(k,x,y,z,rx,ry,rz,n=6){const o=put(M.CreateSphere('plaza-orb',{diameter:1,segments:Math.max(rx,ry,rz)<.19?(compact?3:4):(compact?Math.max(4,n-2):Math.max(5,n-1))},scene),k,x,y,z);o.scaling.set(rx*2,ry*2,rz*2);return o;}
 function rod(k,a,b,r){const A=new V(...a),D=new V(...b).subtract(A),c=A.add(D.scale(.5)),o=put(M.CreateCylinder('plaza-rod',{diameter:r*2,height:D.length(),tessellation:6},scene),k,c.x,c.y,c.z);o.rotationQuaternion=Q.FromUnitVectorsToRef(V.Up(),D.normalize(),new Q());}
 function pattern(name,w,h,draw,emissive=0){let t;if(isLowMemoryScene(scene)&&name==='castle-plaza-compass')t=virtualPaint(scene,name,w,h,draw,512);else{t=new B.DynamicTexture(name,{width:w,height:h},scene,true);draw(t.getContext(),w,h);t.update();}t.wrapU=B.Texture.WRAP_ADDRESSMODE;t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=isLowMemoryScene(scene)?1:compact?2:4;const m=new B.StandardMaterial(name+'-material',scene);m.diffuseTexture=t;m.specularColor.set(.05,.05,.05);if(emissive){m.emissiveTexture=t;m.emissiveColor.set(emissive,emissive,emissive);}return m;}
 const paving=pattern('central-plaza-paving-v2',512,512,(c,w,h)=>{c.fillStyle='#aa9c87';c.fillRect(0,0,w,h);for(let j=0;j<12;j++)for(let i=-1;i<8;i++){const x=i*64+(j%2)*32,y=j*h/12,dy=h/12;const colors=['#c8b7a1','#c9b9a7','#bfb1a0','#c2af98','#d1beaa'],base=colors[((j*5+i+15)%5+5)%5];c.fillStyle=base;c.fillRect(x+1.2,y+1.2,61.6,dy-2.4);c.fillStyle='rgba(248,232,203,.22)';c.fillRect(x+2,y+2,60,1);c.fillStyle='rgba(80,66,49,.12)';c.fillRect(x+1,y+dy-2.5,61,1);
 for(let q=0;q<64;q++){const X=x+3+((j*31+i*41+q*23+900)%57),Y=y+3+((i*17+j*11+q*13+900)%Math.floor(dy-6));c.fillStyle=q%3?'rgba(80,70,60,.055)':'rgba(247,232,205,.13)';c.fillRect(X,Y,q%4===0?2:1,1);}if((i+j)%5===0){c.strokeStyle='rgba(90,79,67,.08)';c.lineWidth=.7;c.beginPath();c.moveTo(x+5,y+dy*.28);c.quadraticCurveTo(x+31,y+dy*.48,x+58,y+dy*.41);c.stroke();}}});
 // Fine textured limestone on bridge coping and parapet highlights.
 const masonry=pattern('castle-bridge-limestone-v2',256,256,(c,w,h)=>{c.fillStyle='#e5d7c3';c.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=-1;i<5;i++){let x=i*51.2+(j%2)*25.6,y=j*32;c.fillStyle=['#e4d7c3','#d7c9b5','#e8dbca','#dcd0bb'][(i+j+20)%4];c.fillRect(x+1,y+1,49.2,30);}for(let j=0;j<1200;j++){c.fillStyle='rgba(106,93,78,.065)';c.fillRect((j*41)%w,(j*67)%h,1,1);}});
 materials.limestone.diffuseTexture=masonry.diffuseTexture;materials.roseStone.diffuseTexture=masonry.diffuseTexture;
 // A tiny shared, original leaf-grain texture for the two new closed
 // landscaped screens. The existing formal parterre materials are untouched.
 const hedgeLeaf=pattern('future-approach-hedge-leaf',128,128,(c,w,h)=>{
  c.fillStyle='#c4cbb4';c.fillRect(0,0,w,h);
  for(let i=0;i<240;i++){const x=(i*47+11)%w,y=(i*29+7)%h,l=2.5+(i%4)*.85;
   c.fillStyle=['#a1b19a','#c9d0bc','#d9ddc9','#8d9f86'][(i*7)%4];c.beginPath();c.ellipse(x,y,l,1.25+(i%3)*.28,(i%11)*.27,0,Math.PI*2);c.fill();
   c.strokeStyle='rgba(245,244,222,.20)';c.lineWidth=.45;c.beginPath();c.moveTo(x-l*.6,y);c.lineTo(x+l*.6,y);c.stroke();
  }
 });
 for(const k of ['branchHedge','branchHedgeLight','branchHedgeShadow'])materials[k].diffuseTexture=hedgeLeaf.diffuseTexture;

  function ground(n,x,z,w,d,mat,y=.115,tiling=1){const o=M.CreateGround(n,{width:w,height:d},scene);o.material=mat;o.parent=root;o.position.set(x,y,z);o.receiveShadows=true;o.isPickable=false;if(tiling!==1){const uv=o.getVerticesData(B.VertexBuffer.UVKind);for(let i=0;i<uv.length;i+=2){uv[i]*=w/tiling;uv[i+1]*=d/tiling;}o.setVerticesData(B.VertexBuffer.UVKind,uv);}return o;}
 ground('castle-plaza-pavers',0,-57.95,64,16.15,paving,.117,5.5);
 // Two discrete diagonal, closed-end approaches from the north landing.
 // Authored strip follows exactly the shared collision envelope and uses
 // the existing plaza stone pavers, not generic grass or a new game zone.
 for(const branch of castleFutureApproaches){
  const positions=[],uvs=[],indices=[],rows=branch.rows;
  for(let i=0;i<rows.length;i++){
   const r=rows[i],a=branch.side*r.inner,b=branch.side*r.outer;
   // Keep mesh winding upward regardless of handed visitor convention.
   for(const x of [Math.min(a,b),Math.max(a,b)]){positions.push(x,.128,r.z);uvs.push(x/5.5,r.z/5.5);}
   if(i>0){const n=i*2;indices.push(n-2,n,n-1,n-1,n,n+1);}
  }
  const mesh=new B.Mesh(branch.id+'-paving',scene),vd=new B.VertexData();vd.positions=positions;vd.indices=indices;vd.uvs=uvs;vd.normals=[];B.VertexData.ComputeNormals(positions,indices,vd.normals);
  if(vd.normals[1]<0){for(let i=0;i<indices.length;i+=3)[indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];B.VertexData.ComputeNormals(positions,indices,vd.normals);}
  vd.applyToMesh(mesh);mesh.parent=root;mesh.material=paving;mesh.isPickable=false;mesh.receiveShadows=true;
 }

 // Flush central radial medallion, with an original compass rose echoing the
 // real castle's French decorative stonework. It never impedes movement.
 const mosaic=pattern('castle-plaza-compass',1024,1024,(c,w,h)=>{
  c.fillStyle='#c4b49d';c.fillRect(0,0,w,h);c.translate(w/2,h/2);
  for(const [r,col,width] of [[490,'#a99882',14],[469,'#ede0c5',12],[442,'#b38f78',18],[387,'#a99882',5],[364,'#e6d3b5',3]]){c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();}
  for(let i=0;i<16;i++){const a=i*Math.PI/8;c.save();c.rotate(a);c.fillStyle=i%2?'#b39a87':'#d2b093';c.beginPath();c.moveTo(0,-345);c.lineTo(38,-105);c.lineTo(0,-132);c.lineTo(-38,-105);c.closePath();c.fill();c.restore();}
  for(let i=0;i<8;i++){const a=i*Math.PI/4;c.save();c.rotate(a);c.fillStyle=i%2?'#d0a09a':'#879cac';c.beginPath();c.moveTo(0,-258);c.lineTo(49,-70);c.lineTo(0,0);c.lineTo(-49,-70);c.closePath();c.fill();c.strokeStyle='#b7905d';c.lineWidth=3;c.stroke();c.restore();}
  c.fillStyle='#cfb275';c.beginPath();c.arc(0,0,58,0,Math.PI*2);c.fill();c.strokeStyle='#97784a';c.lineWidth=6;c.stroke();c.fillStyle='#f7e4ba';c.font='bold 49px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText('✦',0,0);
 });
 const disk=M.CreateDisc('paris-plaza-medallion',{radius:5.1,tessellation:72},scene);disk.rotation.x=Math.PI/2;disk.position.set(0,.129,-57.2);disk.material=mosaic;disk.parent=root;disk.receiveShadows=true;disk.isPickable=false;
 // Four formal planted garden islands (spring colours, low clipped borders).
 const unit=B.VertexData.CreateCylinder({height:1,diameter:1,tessellation:36});
 for(const [j,b] of castlePlazaBeds.entries()){
  function ellipse(k,rx,rz,y,h){const m=new B.Mesh('plaza-parterre',scene);unit.applyToMesh(m);put(m,k,b.x,y,b.z);m.scaling.set(2*rx,h,2*rz);return m;}
  ellipse('stoneShadow',b.rx,b.rz,.15,.26);ellipse('limestone',b.rx+.025,b.rz+.025,.29,.12);ellipse('earth',b.rx-.14,b.rz-.13,.35,.08);
  const count=compact?26:34;
  for(let i=0;i<count;i++){
   const a=i*2*Math.PI/count,x=b.x+Math.cos(a)*(b.rx-.29),z=b.z+Math.sin(a)*(b.rz-.25);
   ell(i%3?'foliage':'folLight',x,.51,z,.24,.23,.22);
   const ix=b.x+Math.cos(a)*(b.rx-.69),iz=b.z+Math.sin(a)*(b.rz-.54);
   ell('folLight',ix,.51,iz,.17,.14,.17);
   ell(['pink','ivory','violet','yellow','red'][(i+j)%5],ix,.69,iz,.105,.075,.105,6);
   const r=.07+(i%3)*.009;ell(['pink','ivory','violet','yellow','red'][(i+j)%5],ix+.082*Math.cos(a),.72,iz+.082*Math.sin(a),r,.047,r,5);
   ell('foliage',ix-.10*Math.sin(a),.55,iz+.10*Math.cos(a),.11,.14,.09,5);

  }
  // A low sculpted central shrub and seasonal clusters maintain castle views.
  for(const side of [-1,0,1])ell('grass',b.x+side*.82,.58,b.z,.58,.36,.48,8);
  for(let i=0;i<(compact?11:15);i++){const a=i*2*Math.PI/(compact?11:15),x=b.x+Math.cos(a)*1.02,z=b.z+Math.sin(a)*.66;ell(['red','pink','ivory'][(i+j)%3],x,.77,z,.13,.11,.13);}
 }
 // Real-scale benches and period lanterns.
 const benchGroups=new Map(),lampGroups=new Map();groups=benchGroups;
 for(const b of castlePlazaBenches){const c=Math.cos(b.yaw),s=Math.sin(b.yaw),pos=(u,v)=>[b.x+c*u+s*v,b.z-s*u+c*v];
  for(const u of [-1.34,1.34])for(const v of [-.35,.36]){const [x,z]=pos(u,v);box('iron',x,.39,z,.15,.72,.15,b.yaw);}
  for(let j=0;j<5;j++){const [x,z]=pos(0,(j-2)*.205);box('oak',x,b.height-.06,z,3.6,.12,.17,b.yaw);}
  for(let j=0;j<4;j++){const [x,z]=pos(0,-.46);box('oak',x,.99+j*.14,z,3.6,.11,.10,b.yaw);}
 }
 groups=lampGroups;
 for(const l of castlePlazaLamps){
  cyl('stoneShadow',l.x,.14,l.z,.25,.28,1,10);cyl('iron',l.x,.43,l.z,.13,.46,.73,10);cyl('iron',l.x,1.85,l.z,.058,2.55,.78,10);
  cyl('gold',l.x,3.17,l.z,.14,.19,1,8);ell('globe',l.x,3.43,l.z,.185,.26,.185,8);cyl('iron',l.x,3.73,l.z,.14,.16,.25,8);ell('gold',l.x,3.86,l.z,.06,.075,.06,7);
 }
 groups=mainGroups;
 // Castle bridge and blue moat. The grass plane is flat in this game, so
 // visible water is a slightly raised original ripple texture; the route
 // directly above it is stone rather than an invisible collision wall.
 const water=pattern('castle-moat-water',512,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#3b7987');g.addColorStop(.48,'#76a7ad');g.addColorStop(1,'#4a8b98');c.fillStyle=g;c.fillRect(0,0,w,h);for(let k=0;k<6;k++){const x=(k*109+50)%512,y=(k*137+70)%512,r=85+(k%3)*25,G=c.createRadialGradient(x,y,1,x,y,r);G.addColorStop(0,'rgba(211,226,193,.28)');G.addColorStop(1,'rgba(116,170,174,0)');c.fillStyle=G;c.fillRect(x-r,y-r,r*2,r*2);}for(let i=0;i<120;i++){const x=(i*91+43)%512,y=(i*53+11)%512;c.strokeStyle=i%3?'rgba(222,239,224,.19)':'rgba(30,81,99,.22)';c.lineWidth=1+(i%3)*.6;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+18,y+4,x+38+(i%5)*12,y-2);c.stroke();}});
 for(const side of [-1,1]){
  ground('castle-moat-'+side,side*10.50,-68.75,11.6,5.25,water,.132,5.5);
  if(side<0)box('rock',side*16.45,.32,-69.0,.9,.52,5.5); // west outer bank uses the bespoke stratified grotto edge
  for(let i=0;i<8;i++){const x=side*(6.5+i*1.3);
   // Existing shore rocks must not fill the Dragon's Lair cave mouth. The
   // new rough rock jambs provide the same waterline at the western path.
   if(side===1&&Math.abs(x-dragonWestPath.x)<2.1)continue;
   ell('rock',x,.09,-71.1,.74,.38,.68,6);
  }
 }
 const bridgeZ=(castleBridge.z0+castleBridge.z1)/2,bridgeD=castleBridge.z0-castleBridge.z1;
 ground('castle-bridge-paving',0,bridgeZ,9.20,bridgeD+.36,paving,.151,4.8);
 for(const side of [-1,1]){
  const x=side*4.65;box('roseStone',x,.42,bridgeZ,.48,.68,bridgeD+.32);box('cream',x,.79,bridgeZ,.61,.16,bridgeD+.43);
  for(const z of [castleBridge.z0+.1,castleBridge.z1-.1]){box('limestone',x,.57,z,.83,.97,.83);box('cream',x,1.10,z,.96,.13,.96);ell('gold',x,1.23,z,.12,.16,.12);}
  // Original French Gothic scroll-relief on the bridge's inner parapet
  // face, evoking the carved stone tracery without changing the collider.
  const inner=side*4.395,span=bridgeD-.75,bays=Math.floor(span/1.05),step=span/bays;
  for(let j=0;j<bays;j++){const z=bridgeZ-span/2+step*(j+.5);box('stoneShadow',inner,.45,z,.035,.42,step-.12);
   box('cream',inner-side*.022,.23,z,.043,.055,step-.10);box('cream',inner-side*.022,.66,z,.043,.055,step-.10);
   for(const S of [-1,1]){const t=z+S*.15;for(let i=0;i<8;i++){const a=i*Math.PI/4,b=(i+1)*Math.PI/4;rod('cream',[inner-side*.039,.445+.132*Math.sin(a),t+.14*Math.cos(a)],[inner-side*.039,.445+.132*Math.sin(b),t+.14*Math.cos(b)],.026);}}
   for(const S of [-1,1])rod('cream',[inner-side*.038,.28,z],[inner-side*.038,.60,z+S*.37],.021);
  }

  // Stone rail at moat's lip makes the closed side boundary visible.
  const railSegments=side===1?[[5.32,dragonWestPath.x-dragonWestPath.halfW],[dragonWestPath.x+dragonWestPath.halfW,futureApproachMouth.inner]]:[[side*5.32,side*futureApproachMouth.inner]];
  for(const [a,b] of railSegments){const z=-66.17,len=Math.abs(b-a);
  box('stoneShadow',(a+b)/2,.10,z,len,.20,.32);
  box('iron',(a+b)/2,.92,z,len,.065,.07);
  for(let i=0;i<=Math.ceil(len/.57);i++){const x=a+(b-a)*i/Math.ceil(len/.57);cyl('iron',x,.55,z,.023,.77,1,6);if(i%5===0){cyl('iron',x,.62,z,.065,1.11,1,8);ell('gold',x,1.24,z,.09,.12,.09,6);}}
  }
 }
 // Continue the same authentic low stone and green iron edge around the
 // new two branch corridors. Ends align with the existing outer plaza rail.
 for(const branch of castleFutureApproaches){
  for(const [a,b] of castleFutureApproachRailLines(branch)){
   const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
   box('stoneShadow',mx,.13,mz,.29,.22,len,yaw);
   box('iron',mx,.95,mz,.065,.075,len,yaw);
   const n=Math.ceil(len/.50);for(let i=0;i<=n;i++){const t=i/n,x=a[0]+dx*t,z=a[1]+dz*t;
    cyl('iron',x,.57,z,.023,.77,1,6);
    if(i===0||i===n||i%5===0){cyl('iron',x,.61,z,.061,1.11,1,8);ell('gold',x,1.23,z,.09,.12,.09,6);}
   }
  }
 }
 // Right-hand approach is reserved, not a new attraction. A planted
 // closed rear edge gives it a deliberate garden ending instead of skybox.
 const end=castleFutureApproaches[1].rows.at(-1),left=-end.outer,right=-end.inner,mid=(left+right)/2;
 box('earth',mid,.18,end.z-1.30,right-left+.36,.32,2.15);
 box('branchHedgeShadow',mid,1.22,end.z-1.48,right-left+.12,2.24,1.68);
 // Tall, overlapping clipped shrubs give the reserved route a leafy closed
 // backdrop, hiding the grey service terrain visible behind the first mock.
 // All geometry begins behind the terminal rail's collision plane.
 const crowns=Math.ceil((right-left)/1.15),step=(right-left)/crowns;
 for(let i=0;i<crowns;i++){const x=left+(i+.5)*step,y=1.86+.10*Math.sin(i*2.4);
  ell(i%3?'branchHedge':'branchHedgeLight',x,y,end.z-1.45,step*.69,1.43+.13*Math.sin(i*1.9),.87,6);
  ell(i%3===0?'branchHedgeLight':'branchHedge',x+.12*Math.sin(i*1.7),3.18+.26*Math.sin(i*.9),end.z-2.30,step*.78,.89+.15*Math.cos(i*2),1.02,5);
 }
 // Moving the former gate exposes the grass strip behind Casey's terrace.
 // Continue a compact formal hedge OUTSIDE its original railing, ending
 // before the new northwest branch mouth. Seats and path stay clear.
 const cZ=-57.85,cD=12.7,cX=32.96;
 box('branchHedgeShadow',cX,.77,cZ,1.22,1.51,cD);
 const terraceCrowns=11;
 for(let i=0;i<terraceCrowns;i++){const z=cZ+(i-(terraceCrowns-1)/2)*cD/terraceCrowns;
  ell(i%3?'branchHedge':'branchHedgeLight',cX,1.28+.08*Math.sin(i*2.1),z,.73,.73+.13*Math.cos(i*1.4),.72,5);
  if(i%3===1)ell('branchHedge',cX+.48,1.91,z,.67,.75,.83,5);
 }
  // Small gold-framed engraved wayfinding plate, not a building.
 const plaque=pattern('discoveryland-reserved-plaque',384,128,(c,w,h)=>{c.fillStyle='#37554d';c.fillRect(0,0,w,h);c.strokeStyle='#e2c17b';c.lineWidth=5;c.strokeRect(5,5,w-10,h-10);c.fillStyle='#fff1c8';c.textAlign='center';c.font='bold 32px Georgia';c.fillText('DISCOVERYLAND',w/2,52);c.font='22px Georgia';c.fillText('Future entrance · Closed',w/2,88);});
 const sign=M.CreatePlane('discoveryland-reserved-plaque',{width:3.25,height:1.08},scene);sign.parent=root;sign.position.set((left+right)/2,1.24,end.z+.075);sign.rotation.y=Math.PI;plaque.backFaceCulling=false;sign.material=plaque;sign.isPickable=false;
 // Brackets stand behind the sign on the existing boundary rail.
 for(const x of [(left+right)/2-1.40,(left+right)/2+1.40])rod('iron',[x,.45,end.z],[x,1.77,end.z],.044);
  const DP=dragonWestPath;
 // Continue the same stone paving physically from the plaza to the cave.
 // A slim dressed foundation and alternating capstones mask the plane/water
 // seam; no extra width is added to the playable/collision corridor.
 box('stoneShadow',DP.x,.095,(DP.z0+DP.z1)/2,DP.halfW*2-.025,.13,DP.z0-DP.z1+.15);
 ground('dragon-west-paved-walk',DP.x,(DP.z0+DP.z1)/2,DP.halfW*2,DP.z0-DP.z1+.12,paving,.165,3);
 for(const side of [-1,1]){
  const x=DP.x+side*DP.halfW;
  // Lower weathered parapet with individual capstones; ornamented posts
  // terminate before the grotto rather than intersecting it.
  box('stoneShadow',x,.31,-68.08,.31,.36,4.12);
  for(let i=0;i<8;i++){const z=-66.27-i*.52;box('limestone',x,.53,z,.35,.12,.50);}
  for(const z of [-66.32,-67.75,-69.1]){box('limestone',x,.55,z,.39,.76,.39);box('cream',x,.96,z,.45,.12,.45);ell('gold',x,1.07,z,.073,.09,.073);}
  // The two ends transition into the existing moat rail and cliff. A narrow
  // dark waterline below each wall ensures no bright grass gap.
  box('rock',x+side*.15,.10,-68.12,.16,.12,4.02);
 }
 const brass=pattern('castle-bridge-compass',512,512,(c,w,h)=>{c.fillStyle='#dac7a5';c.fillRect(0,0,w,h);c.translate(256,256);for(const [r,col,th] of [[238,'#a88754',9],[224,'#eee1bb',5],[201,'#a88754',3]]){c.strokeStyle=col;c.lineWidth=th;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();}for(let i=0;i<8;i++){c.save();c.rotate(i*Math.PI/4);c.fillStyle=['#bb8295','#8caa86','#678ca7','#d1a96c'][i%4];c.beginPath();c.moveTo(0,-178);c.lineTo(27,-36);c.lineTo(0,0);c.lineTo(-27,-36);c.closePath();c.fill();c.restore();}c.fillStyle='#b78e4d';c.beginPath();c.arc(0,0,40,0,Math.PI*2);c.fill();c.fillStyle='#fff0c5';c.textAlign='center';c.textBaseline='middle';c.font='bold 33px Georgia';c.fillText('✧',0,0);});
 const bd=M.CreateDisc('castle-bridge-medallion',{radius:1.72,tessellation:48},scene);bd.material=brass;bd.rotation.x=Math.PI/2;bd.position.set(0,.161,-65.1);bd.parent=root;bd.receiveShadows=true;bd.isPickable=false;
 function mergeGroups(batchMap,prefix){const result=[];for(const [k,meshes] of batchMap){const m=B.Mesh.MergeMeshes(meshes,true,true);if(!m)continue;m.name=prefix+k+'-batch';m.parent=root;m.isPickable=false;m.receiveShadows=true;if(shadows&&['limestone','roseStone','iron','foliage','oak'].includes(k))shadows.addShadowCaster(m);result.push(m);}return result;}
 mergeGroups(mainGroups,'castle-plaza-');
 const oldBenches=mergeGroups(benchGroups,'castle-bench-fallback-'),oldLamps=mergeGroups(lampGroups,'castle-lamp-fallback-');
 installBespokeAsset(scene,root,'bench',castlePlazaBenches,oldBenches,shadows);
 installBespokeAsset(scene,root,'lantern',castlePlazaLamps.map(l=>({...l,scale:[.84,.98,.84]})),oldLamps,shadows);
 // A closed construction teaser, not a playable park expansion.
 try{const frontier=buildFrontierlandTeaser(scene,shadows,{compact:compact||isLowMemoryScene(scene)});frontier.parent=root;}catch(error){console.warn('Frontierland closed construction teaser unavailable',error);}
 root.metadata={authored:true,detailPass:3,paradeRoute:true,bridge:true,moat:true,seasonalBeds:castlePlazaBeds.length,gateClosed:true,closedFutureApproaches:castleFutureApproaches.map(b=>b.id)};return root;
}
