// Original, compact 3D arrival coach and one-shot park entry scene. No remote
// art/audio, no account writes; the real equipped player rig is directed.
// Rear-right coach approach, opposite Guest Services. The coach faces the
// park (-Z); the right-hand passenger door faces the peripheral shelter.
export const shuttlePlacement=Object.freeze({x:26.75,z:128.5,halfW:7.70,halfD:1.88,startZ:146.7,yaw:Math.PI/2});
export const shuttleArch=Object.freeze({x:27.0,z:136.7,halfW:3.28,depth:7.5,openingHalfW:2.48,openingSpring:3.60,openingRise:1.87});
export const shuttleStop=Object.freeze({x:30.10,z:130.15,halfW:2.32,halfD:1.05,poleX:30.50,poleZ:124.75,yaw:Math.PI/2});
export const shuttleDoor=Object.freeze({x:5.92,z:1.68,left:5.02,right:6.82});
export const shuttleArrivalDuration=11.35;
export const shuttleFallback=Object.freeze({x:0,z:123,yaw:Math.PI});
export const shuttlePath=Object.freeze([
 {t:0,x:27.85,y:.98,z:122.58,yaw:Math.PI/2},{t:4.18,x:27.85,y:.98,z:122.58,yaw:Math.PI/2},
 {t:4.54,x:28.16,y:.815,z:122.58,yaw:Math.PI/2},{t:4.91,x:28.52,y:.545,z:122.48,yaw:Math.PI/2+.10},{t:5.24,x:28.89,y:.285,z:122.28,yaw:Math.PI/2+.32},{t:5.55,x:29.45,y:0,z:122.08,yaw:2.3},
 {t:6.23,x:29.49,y:0,z:119.79,yaw:Math.PI},{t:8.42,x:22.0,y:0,z:119.79,yaw:Math.PI*1.5},{t:8.77,x:21.16,y:0,z:119.79,yaw:1.03},
 {t:9.88,x:21.16,y:0,z:119.79,yaw:1.03},{t:10.95,x:16.75,y:0,z:118.90,yaw:-1.98},{t:11.35,x:15.40,y:0,z:118.70,yaw:-1.98}
]);
export const shuttleLanding=shuttlePath[shuttlePath.length-1];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v)},lerp=(a,b,t)=>a+(b-a)*t;
const rectBlocks=(x,z,cx,cz,w,d,pad)=>Math.hypot(Math.max(Math.abs(x-cx)-w,0),Math.max(Math.abs(z-cz)-d,0))<pad;
export function shuttleStopBlocks(x,z,pad=.34){const s=shuttleStop;return rectBlocks(x,z,s.x,s.z,s.halfD,s.halfW,pad)||Math.hypot(x-s.poleX,z-s.poleZ)<.19+pad;}
export function shuttleArchBlocks(x,z,pad=.34){const a=shuttleArch;return rectBlocks(x,z,a.x,a.z+a.depth/2,a.halfW,a.depth/2,pad);}
export function shuttleStationBlocks(x,z,pad=.34){return shuttleStopBlocks(x,z,pad)||shuttleArchBlocks(x,z,pad);}
export function shuttleBlocks(x,z,pad=.34){const p=shuttlePlacement;return rectBlocks(x,z,p.x,p.z,p.halfD,p.halfW,pad)||shuttleStationBlocks(x,z,pad);}
export function shuttleCameraRadius(x,z,alpha,beta,desired,{coach=true,station=true,targetY=1.5}={}){const p=shuttlePlacement,s=shuttleStop,a=shuttleArch;for(let r=.8;r<=desired;r+=.19){const wx=x+r*Math.cos(alpha)*Math.sin(beta),wz=z+r*Math.sin(alpha)*Math.sin(beta),wy=targetY+r*Math.cos(beta);if(coach&&wy<4.70&&rectBlocks(wx,wz,p.x,p.z,p.halfD,p.halfW,.28)||station&&(wy<3.45&&shuttleStopBlocks(wx,wz,.26)||wy<6.95&&shuttleArchBlocks(wx,wz,.26)))return Math.max(.8,r-.46);}return desired;}
export function shuttleFrame(t){
 t=clamp(t,0,shuttleArrivalDuration);const n=shuttlePath.findIndex(p=>p.t>=t),a=shuttlePath[Math.max(0,n-1)],b=shuttlePath[Math.max(0,n)];const f=a===b?0:clamp((t-a.t)/(b.t-a.t));
 const moving=b.t>a.t&&Math.hypot(b.x-a.x,b.z-a.z)>.01;const speed=moving?Math.hypot(b.x-a.x,b.z-a.z)/(b.t-a.t):0;
 const arrival=smooth(t/3.48),busZ=lerp(shuttlePlacement.startZ,shuttlePlacement.z,arrival),busDistance=shuttlePlacement.startZ-busZ;
 const leap=t>=8.90&&t<=9.70?Math.sin(Math.PI*clamp((t-8.90)/.80))*.86:0;
 const cheer=smooth((t-8.66)/.30)*(1-smooth((t-9.58)/.29)),door=smooth((t-3.57)/.58)*(1-smooth((t-8.30)/.80));
 // The yaw interpolation uses the shortest rotation, avoiding a 360-degree
 // spin when turning from the carriage into the main courtyard.
 const yawDelta=Math.atan2(Math.sin(b.yaw-a.yaw),Math.cos(b.yaw-a.yaw));
 return {t,x:lerp(a.x,b.x,f),z:lerp(a.z,b.z,f)+busZ-shuttlePlacement.z,y:lerp(a.y,b.y,smooth(f))+leap,yaw:a.yaw+yawDelta*smooth(f),speed,cheer,leap,door,busX:shuttlePlacement.x,busZ,busDistance,phase:t<4.18?'arrive':t<8.77?'step-off':t<9.88?'cheer':'handoff'};
}
export function shuttleRouteClear(blocks){
 // The passage behind its arch mouth is a sealed service tunnel, not a
 // player-accessible lane. Its exact width/headroom is modeled separately;
 // every visible public-plaza part of the swept coach is collision tested.
 if(typeof blocks!=='function')return false;
 for(let t=5.55;t<=shuttleArrivalDuration+.001;t+=.065){const p=shuttleFrame(t);if(blocks(p.x,p.z)||shuttleStationBlocks(p.x,p.z))return false;}
 const p=shuttlePlacement;
 // A straight, axis-aligned translation sweeps one continuous rectangle.
 // Sample that public rectangle once (including its boundaries), rather
 // than revisiting the same world points for every intermediate coach pose.
 // .18m spacing is smaller than the existing .34m player collision margin.
 const loX=p.x-p.halfD,hiX=p.x+p.halfD,loZ=p.z-p.halfW,hiZ=Math.min(p.startZ+p.halfW,shuttleArch.z-.60)-.001;
 const nx=Math.ceil((hiX-loX)/.18),nz=Math.ceil((hiZ-loZ)/.18);
 for(let ix=0;ix<=nx;ix++)for(let iz=0;iz<=nz;iz++){
  const wx=lerp(loX,hiX,ix/nx),wz=lerp(loZ,hiZ,iz/nz);
  if(blocks(wx,wz)||shuttleStopBlocks(wx,wz))return false;
 }
 return !blocks(shuttleFallback.x,shuttleFallback.z)&&!blocks(shuttleLanding.x,shuttleLanding.z)&&!shuttleBlocks(shuttleLanding.x,shuttleLanding.z);
}
function liveryCanvas(ctx,w,h,reverse){
 const canvas=ctx.canvas;ctx.save();ctx.scale(w/2048,h/512);const W=2048,H=512;
 const body=ctx.createLinearGradient(0,0,0,H);body.addColorStop(0,'#ff603e');body.addColorStop(.5,'#ed3b26');body.addColorStop(1,'#ba2d23');ctx.fillStyle=body;ctx.fillRect(0,0,W,H);
 ctx.save();if(reverse){ctx.translate(W,0);ctx.scale(-1,1);}const gold=ctx.createLinearGradient(0,0,900,0);gold.addColorStop(0,'#f5bc08');gold.addColorStop(.65,'#ffca19');gold.addColorStop(1,'#f4a707');ctx.fillStyle=gold;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(655,0);ctx.lineTo(990,80);ctx.lineTo(700,125);ctx.lineTo(850,215);ctx.lineTo(450,168);ctx.lineTo(680,315);ctx.lineTo(385,250);ctx.lineTo(214,512);ctx.lineTo(0,512);ctx.closePath();ctx.fill();
 function star(x,y,r,rotation=0){ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+Math.PI*i/5,rr=i%2?r*.39:r;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}ctx.closePath();ctx.fill();ctx.restore();}
 ctx.fillStyle='#ffd82c';star(753,156,194,-.27);star(534,327,153,.22);star(917,63,95,.31);star(367,46,70);star(1060,190,44);star(280,350,32);star(128,158,38);star(1040,358,27,.16);star(645,423,35);star(605,44,28,.2);
 // Small red castle silhouette in the yellow rear-quarter panel.
 ctx.fillStyle='#b82525';ctx.fillRect(74,346,127,130);for(const [x,y,ww,hh] of [[64,324,31,150],[117,267,36,206],[173,341,28,133]]){ctx.fillRect(x,y,ww,hh);ctx.beginPath();ctx.moveTo(x-5,y);ctx.lineTo(x+ww/2,y-36);ctx.lineTo(x+ww+5,y);ctx.fill();}ctx.fillRect(123,245,6,31);ctx.beginPath();ctx.moveTo(127,245);ctx.lineTo(152,253);ctx.lineTo(127,261);ctx.fill();ctx.restore();
 const pos=reverse?W-1318:1318;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fffdf5';ctx.shadowColor='#7b1613';ctx.shadowBlur=2;ctx.font='italic bold 170px Georgia,serif';ctx.fillText('Magical',pos,159);ctx.font='bold 66px Arial,sans-serif';ctx.fillText('S H U T T L E',pos,254);ctx.lineWidth=5;ctx.strokeStyle='#fff6e8';ctx.beginPath();ctx.moveTo(pos-195,290);ctx.quadraticCurveTo(pos,269,pos+190,287);ctx.stroke();ctx.shadowBlur=0;
 const dl=reverse?W-1690:1690;ctx.font='bold 32px Georgia,serif';ctx.fillText('Disneyland',dl,100);ctx.font='bold 20px Arial,sans-serif';ctx.fillText('P A R I S',dl,134);
 // Luggage locker outlines and small flush handles, deliberately low contrast.
 ctx.strokeStyle='rgba(102,17,21,.4)';ctx.lineWidth=3;for(let i=0;i<7;i++){const x=135+i*253;ctx.strokeRect(x,319,226,149);ctx.fillStyle='#802523';ctx.fillRect(x+188,332,23,9);ctx.fillStyle='#f2a465';ctx.fillRect(x+189,332,19,2);}
 ctx.strokeStyle='rgba(255,194,114,.50)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,13);ctx.lineTo(W,13);ctx.stroke();ctx.restore();
}
/** A compact Paris-themed arrival-only stop, grounded independently from coach. */
export function buildShuttleStop(B,scene,{compact=false}={}){
 const root=new B.TransformNode('magical-shuttle-stop',scene);root.position.set(shuttleStop.x,0,shuttleStop.z);root.rotation.y=shuttleStop.yaw;root.metadata={vkArrivalStop:true};const batches=new Map(),materials=[],textures=[];
 const mat=(n,hex,shine=.1,alpha=1)=>{const m=new B.StandardMaterial('shuttle-stop-'+n,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor=new B.Color3(shine,shine,shine);m.specularPower=64;m.alpha=alpha;materials.push(m);return m};
 const stone=mat('paving','#a9b1ad'),curb=mat('limestone-curb','#dfcba6'),iron=mat('deep-jade-iron','#214d4c',.32),brass=mat('brass-collar','#bd9b5a',.44),roof=mat('green-roof','#25534f',.35),wood=mat('warm-seat-wood','#9c613c',.22),glass=mat('tinted-shelter-glass','#89b0b5',.66,.24),sign=mat('arrival-sign','#ffffff',.28), cream=mat('cream-panel','#e8d8b7');
 iron.emissiveColor=B.Color3.FromHexString('#102725').scale(.25);roof.emissiveColor=B.Color3.FromHexString('#12352b').scale(.22);glass.backFaceCulling=false;
 function add(q,m,x=0,y=0,z=0){q.position.set(x,y,z);q.material=m;q.isPickable=false;if(!batches.has(m))batches.set(m,[]);batches.get(m).push(q);return q;}
 function box(n,w,h,d,x,y,z,m,rx=0){const q=add(B.MeshBuilder.CreateBox('shuttle-stop-'+n,{width:w,height:h,depth:d},scene),m,x,y,z);q.rotation.x=rx;return q;}
 function cyl(n,d,h,x,y,z,m){return add(B.MeshBuilder.CreateCylinder('shuttle-stop-'+n,{diameter:d,height:h,tessellation:compact?10:14},scene),m,x,y,z);}
 try{
 box('raised-platform',4.60,.15,2.07,0,.075,0,stone);for(const z of [-.99,.99])box('curb-edge',4.65,.2,.10,0,.10,z,curb);for(const x of [-2.28,2.28])box('curb-end',.09,.2,1.96,x,.10,0,curb);
 for(let i=-2;i<=2;i++)box('platform-joint',.022,.008,1.88,i*.88,.155,0,curb);
 for(const x of [-2.06,2.06])for(const z of [-.86,.86]){box('foundation',.26,.12,.26,x,.23,z,stone);cyl('cast-iron-column',.115,2.37,x,1.46,z,iron);for(const y of [.34,2.50])cyl('brass-column-collar',.18,.12,x,y,z,brass);}
 for(const z of [-.86,.86]){box('upper-header',4.42,.14,.15,0,2.65,z,iron);box('gold-fascia-line',4.43,.027,.16,0,2.72,z,brass);}
 for(const x of [-2.06,2.06]){box('side-header',.14,.14,1.84,x,2.65,0,iron);box('side-glass-lower-rail',.12,.12,1.62,x,.76,0,iron);box('side-glass',.019,1.80,1.60,x,1.69,0,glass);}
 // Open boarding side toward coach; two lighter glass panes on the back.
 for(const x of [-1.04,1.04]){box('back-glazing',1.94,1.82,.025,x,1.66,.84,glass);box('back-lower-trim',1.98,.08,.09,x,.76,.84,iron);}
 box('back-centre-post',.075,1.92,.1,0,1.68,.84,iron);box('back-window-midrail',4.05,.058,.09,0,1.66,.84,iron);
 // Green pitched Parisian shelter canopy, raised ridge and scalloped edges.
 for(const z of [-.51,.51]){box('roof-metal-pitched',4.80,.13,1.16,0,2.96,z,roof,z<0?-.27:.27);box('roof-gilt-eaves',4.83,.041,.1,0,2.81,z*2.06,brass);}
 box('roof-ridge',4.86,.115,.16,0,3.14,0,iron);for(const x of [-2.30,2.30]){box('gable-end-cap',.08,.14,2.05,x,2.78,0,iron);cyl('roof-fleur-finial',.13,.21,x,3.25,0,brass);}
 // A welcoming three-slat seat and a narrow cream route display.
 for(const x of [-1.27,1.27]){box('bench-iron-leg',.105,.58,.46,x,.41,.44,iron);box('bench-arm-rest',.11,.20,.55,x,.78,.45,iron);}
 for(const z of [.17,.32,.47,.62])box('bench-seat-slat',2.63,.065,.12,0,.65,z,wood);
 for(const y of [.86,1.02])box('bench-back-slat',2.63,.13,.05,0,y,.74,wood);
 box('route-timetable',.55,.80,.065,1.65,1.68,.78,cream);for(let i=0;i<6;i++)box('schedule-rule',.41,.018,.069,1.65,1.93-i*.085,.817,iron);
 const t=new B.DynamicTexture('shuttle-stop-lettering',{width:compact?512:1024,height:128},scene,false),c=t.getContext(),w=t.getSize().width;c.fillStyle='#f8e6b9';c.fillRect(0,0,w,128);c.strokeStyle='#a63128';c.lineWidth=8;c.strokeRect(7,7,w-14,114);c.fillStyle='#9d2b24';c.textAlign='center';c.textBaseline='middle';c.font='bold '+Math.round(w*.063)+'px Georgia,serif';c.fillText('MAGICAL SHUTTLE',w/2,51);c.font='bold '+Math.round(w*.035)+'px Arial,sans-serif';c.fillText('DISNEYLAND PARIS  ·  ARRIVALS',w/2,88);for(const x of [w*.055,w*.945]){c.fillStyle='#a63128';c.beginPath();c.moveTo(x,36);c.lineTo(x+9,60);c.lineTo(x,84);c.lineTo(x-9,60);c.closePath();c.fill();}t.update(true);sign.diffuseTexture=t;sign.emissiveColor=B.Color3.FromHexString('#243223');textures.push(t);
 for(const z of [-1.04,1.04]){box('sign-brass-frame',3.95,.54,.08,0,2.80,z,brass);const p=add(B.MeshBuilder.CreatePlane('shuttle-stop-name',{width:3.81,height:.47},scene),sign,0,2.80,z+(z>0?.048:-.048));p.rotation.y=z>0?Math.PI:0;}
 const poleX=-(shuttleStop.poleZ-shuttleStop.z),poleZ=shuttleStop.poleX-shuttleStop.x;cyl('stop-sign-base',.38,.20,poleX,.1,poleZ,stone);cyl('stop-sign-pole',.115,2.70,poleX,1.40,poleZ,iron);cyl('stop-sign-finial',.21,.24,poleX,2.88,poleZ,brass);box('pole-sign-frame',1.30,.57,.095,poleX,2.67,poleZ,brass);for(const z of [-.055,.055]){const p=add(B.MeshBuilder.CreatePlane('shuttle-bus-stop-pole',{width:1.19,height:.48},scene),sign,poleX,2.67,poleZ+z);p.rotation.y=z>0?Math.PI:0;}
 for(const [m,arr] of batches){const q=arr.length===1?arr[0]:B.Mesh.MergeMeshes(arr,true,true);if(!q)throw Error('Stop material merge failed');q.parent=root;q.isPickable=false;q.name='shuttle-stop-batch-'+m.name;}
 let disposed=false;const meshes=root.getChildMeshes(false);return {root,stats:{meshes:meshes.length,triangles:meshes.reduce((acc,m)=>acc+m.getTotalIndices()/3,0),textures:textures.length},dispose(){if(disposed)return;disposed=true;root.dispose(false,false);for(const m of materials)m.dispose(false,false);for(const t of textures)t.dispose();}};
 }catch(error){root.dispose(false,false);for(const arr of batches.values())for(const q of arr)if(!q.isDisposed())q.dispose(false,false);for(const m of materials)m.dispose(false,false);for(const t of textures)t.dispose();throw error;}
}
/** Bespoke Victorian carriage arch, with a real clear portal and covered
 * service passage, not a flat gate or pretend teleporter. The rear is sealed
 * from guests, keeping the existing perimeter and welcoming plaza channeled. */
export function buildShuttleArch(B,scene,{compact=false}={}){
 const a=shuttleArch,root=new B.TransformNode('magical-shuttle-carriage-arch',scene);root.position.set(a.x,0,a.z);root.metadata={vkArrivalArch:true};const batches=new Map(),materials=[],textures=[];
 const mat=(n,hex,spec=.12)=>{const m=new B.StandardMaterial('shuttle-arch-'+n,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor=new B.Color3(spec,spec,spec);m.specularPower=48;materials.push(m);return m};
 const brick=mat('rose-brick','#b16c5b'),brickDark=mat('mortar-shadow','#814d43'),cream=mat('buff-limestone','#ead1ad',.16),carve=mat('cream-edge','#f4e1c4',.23),iron=mat('jade-iron','#254d49',.34),gold=mat('brass','#c59a54',.42),slate=mat('slate-roof','#485c69',.16),dark=mat('passage-interior','#182329',.06),road=mat('cobbled-coach-lane','#8a8980',.1),light=mat('lantern-glass','#f9d18b',.14),sign=mat('coach-arrival-sign','#ffffff',.18);
 light.emissiveColor=B.Color3.FromHexString('#ffd292').scale(.68);dark.emissiveColor=B.Color3.FromHexString('#11191c').scale(.15);
 function add(q,m,x=0,y=0,z=0){q.position.set(x,y,z);q.material=m;q.isPickable=false;if(!batches.has(m))batches.set(m,[]);batches.get(m).push(q);return q;}
 function box(n,w,h,d,x,y,z,m,rx=0,rz=0){const q=add(B.MeshBuilder.CreateBox('shuttle-arch-'+n,{width:w,height:h,depth:d},scene),m,x,y,z);q.rotation.x=rx;q.rotation.z=rz;return q;}
 function cyl(n,d,h,x,y,z,m){return add(B.MeshBuilder.CreateCylinder('shuttle-arch-'+n,{diameter:d,height:h,tessellation:compact?10:14},scene),m,x,y,z);}
 function poly(n,vertices,indices,m){const q=new B.Mesh('shuttle-arch-'+n,scene),v=new B.VertexData();v.positions=vertices.flat();v.indices=indices.flat();v.normals=[];B.VertexData.ComputeNormals(v.positions,v.indices,v.normals);v.uvs=vertices.flatMap(p=>[(p[0]+3.4)/6.8,p[1]/7]);v.applyToMesh(q);m.backFaceCulling=false;return add(q,m);}
 function radial(angle,rise=0,width=0){return [(a.openingHalfW+width)*Math.cos(angle),a.openingSpring+(a.openingRise+rise)*Math.sin(angle)];}
 try{
 // A narrow covered carriageway extends to the opaque rear. Existing
 // landscaping/fence beyond this enclosure is not visible from the plaza.
 const dw=5.18,deep=a.depth;
 box('covered-lane-floor',dw,.065,deep+.40,0,.048,deep/2-.10,road);
 for(const x of [-2.57,2.57])box('lane-gilt-kerb',.10,.10,deep+.35,x,.085,deep/2-.15,cream);
 for(const x of [-2.97,2.97]){box('side-rose-masonry',.60,5.90,deep,x,2.95,deep/2,brick);box('inner-dark-passage-wall',.065,4.98,deep-.14,x>0?2.63:-2.63,2.52,deep/2,dark);box('outer-base-course',.74,.33,deep+.1,x,.17,deep/2,cream);box('outer-top-course',.75,.22,deep+.1,x,5.76,deep/2,cream);}
 box('opaque-passage-back',5.45,5.60,.26,0,2.80,deep+.03,dark);box('shadow-beyond-ceiling',5.38,.21,deep,0,5.50,deep/2,dark);
 // A real stone arch spring line and individually tapered voussoirs.
 const N=compact?17:23,inner=a.openingHalfW,outer=inner+.47,rise=a.openingRise,orise=rise+.45,front=-.14,back=.62;
 for(let j=0;j<N;j++){const t0=j*Math.PI/N+.008,t1=(j+1)*Math.PI/N-.008;const p0=radial(t0),p1=radial(t1),q0=radial(t0,.45,.47),q1=radial(t1,.45,.47);const v=[[...p0,front],[...p1,front],[...q1,front],[...q0,front],[...p0,back],[...p1,back],[...q1,back],[...q0,back]].map(p=>[p[0],p[1],p[2]]);poly('limestone-voussoir-'+j,v,[[0,1,2],[0,2,3],[4,6,5],[4,7,6],[0,4,5],[0,5,1],[1,5,6],[1,6,2],[2,6,7],[2,7,3],[3,7,4],[3,4,0]],j%4===0?carve:cream);
  // Fill spandrel above the OUTER arch; opening remains physically empty.
  const fill=[[q0[0],q0[1],-.06],[q1[0],q1[1],-.06],[q1[0],6.04,-.06],[q0[0],6.04,-.06],[q0[0],q0[1],.52],[q1[0],q1[1],.52],[q1[0],6.04,.52],[q0[0],6.04,.52]];poly('brick-spandrel-'+j,fill,[[0,1,2],[0,2,3],[4,6,5],[4,7,6],[0,4,5],[0,5,1],[1,5,6],[1,6,2],[2,6,7],[2,7,3],[3,7,4],[3,4,0]],brick);}
 for(const side of [-1,1]){const x=side*2.91;box('front-brick-pier',.72,6.04,.73,x,3.02,.20,brick);box('inner-jamb',.19,3.55,.82,side*2.57,1.78,.10,cream);box('carved-outer-pilaster',.43,5.55,.26,side*3.08,3.0,-.23,cream);box('limestone-plinth',.89,.38,1.05,x,.19,.12,carve);for(const y of [.52,1.02,2.05,3.10,3.63,4.73,5.58])box('pilaster-course',.55,.092,.32,side*3.08,y,-.25,carve);box('pilaster-capital',.77,.31,.44,side*3.08,5.82,-.24,carve);
  // Small period lanterns flank the arch, never over the coach opening.
  box('sconce-arm',.23,.082,.37,side*3.15,4.22,-.53,iron);box('sconce-portrait-glass',.22,.47,.21,side*3.15,3.95,-.72,light);for(const xx of [-.115,.115])box('sconce-iron-upright',.028,.51,.025,side*3.15+xx,3.95,-.83,iron);box('sconce-cap',.33,.085,.31,side*3.15,4.22,-.72,iron);box('sconce-base',.33,.075,.31,side*3.15,3.68,-.72,iron);
  for(let j=0;j<9;j++)box('brick-face-joints',.70,.018,.014,x,.7+j*.57,-.17,brickDark);
 }
 box('central-key-stone',.42,.43,.30,0,5.62,-.24,carve);
 box('cream-cornice',6.75,.23,.96,0,6.08,.18,cream);box('gold-cornice-line',6.78,.055,1.00,0,6.23,.18,gold);
 for(const x of [-1.65,1.65]){const q=box('pitched-slate-roof',3.57,.18,deep+.65,x,6.43,deep/2,slate,0,x<0?.17:-.17);q.rotation.z=x<0?.17:-.17;}
 box('roof-ridge',.16,.17,deep+.75,0,6.75,deep/2,iron);box('front-roof-trim',6.73,.19,.13,0,6.38,-.37,iron);
 // A front-facing coach service sign, rendered from original vector/text.
 const t=new B.DynamicTexture('shuttle-carriage-arch-sign',{width:compact?640:1024,height:144},scene,false),c=t.getContext(),w=t.getSize().width;c.fillStyle='#234f49';c.fillRect(0,0,w,144);c.lineWidth=7;c.strokeStyle='#dfb86d';c.strokeRect(7,7,w-14,130);c.fillStyle='#fff1d2';c.textAlign='center';c.textBaseline='middle';c.font='bold '+Math.round(w*.064)+'px Georgia,serif';c.fillText('MAGICAL SHUTTLE',w/2,61);c.font='bold '+Math.round(w*.030)+'px Arial,sans-serif';c.fillText('COACH ARRIVALS',w/2,111);t.update(true);sign.diffuseTexture=t;sign.emissiveColor=B.Color3.FromHexString('#253b35');textures.push(t);
 box('coach-sign-frame',4.18,.53,.16,0,6.05,-.44,gold);add(B.MeshBuilder.CreatePlane('shuttle-coach-arch-name',{width:4.02,height:.43},scene),sign,0,6.05,-.535);
 // The coach lane finishes in unobtrusive stone curbs at the north-facing
 // portal. The closed service enclosure is not a playable expansion.
 for(const x of [-2.65,2.65])box('portal-threshold-curb',.12,.11,1.15,x,.085,-.46,cream);
 for(const [m,arr] of batches){const q=arr.length===1?arr[0]:B.Mesh.MergeMeshes(arr,true,true);if(!q)throw Error('Arch material merge failed');q.parent=root;q.isPickable=false;q.name='shuttle-arch-batch-'+m.name;}
 let disposed=false;const meshes=root.getChildMeshes(false);return {root,stats:{meshes:meshes.length,triangles:meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0),textures:textures.length},dispose(){if(disposed)return;disposed=true;root.dispose(false,false);for(const m of materials)m.dispose(false,false);for(const t of textures)t.dispose();}};
 }catch(error){root.dispose(false,false);for(const arr of batches.values())for(const q of arr)if(!q.isDisposed())q.dispose(false,false);for(const m of materials)m.dispose(false,false);for(const t of textures)t.dispose();throw error;}
}
export function buildShuttleArrivalStation(B,scene,{compact=false}={}){
 const root=new B.TransformNode('magical-shuttle-arrival-station',scene);let stop,arch;try{arch=buildShuttleArch(B,scene,{compact});stop=buildShuttleStop(B,scene,{compact});arch.root.parent=root;stop.root.parent=root;const stats={meshes:arch.stats.meshes+stop.stats.meshes,triangles:arch.stats.triangles+stop.stats.triangles,textures:arch.stats.textures+stop.stats.textures,arch:arch.stats,stop:stop.stats};root.metadata={vkArrivalStation:true,stats};let disposed=false;return {root,stats,arch,stop,dispose(){if(disposed)return;disposed=true;arch.dispose();stop.dispose();root.dispose(false,false);}};}catch(error){arch?.dispose();stop?.dispose();root.dispose(false,false);throw error;}
}
export function buildMagicalShuttle(B,scene,{compact=false,station=null}={}){
 const root=new B.TransformNode('magical-shuttle-coach',scene);root.position.set(shuttlePlacement.x,0,shuttlePlacement.z);root.rotation.y=shuttlePlacement.yaw;root.metadata={vkArrivalCoach:true};
 const mats=[],textures=[],batches=new Map(),owned=[],wheels=[],wheelMultiMaterials=[];let ownedStation=null;try{const C=(h)=>B.Color3.FromHexString(h);
 const material=(name,color,shine=.12,power=48)=>{const m=new B.StandardMaterial('shuttle-'+name,scene);m.diffuseColor=C(color);m.specularColor=new B.Color3(shine,shine,shine);m.specularPower=power;mats.push(m);return m;};
 const red=material('coach-lacquer','#de3226',.34,83),redLow=material('bumper-red','#ba2625',.2),roof=material('roof-red','#ee4a37',.32,90),yellow=material('rear-yellow','#f8c826',.2),black=material('rubber-trim','#20262a',.09),tyre=material('tyre','#17191b',.055,18),rim=material('red-wheel-rim','#c43b2d',.52,96),chrome=material('metal-silver','#a9b7bb',.45,100),glass=material('panoramic-window','#142a37',.78,120),glassLight=material('windscreen-sheen','#354e60',.66,96),panel=material('cabin-dark','#292b31',.12),stepmat=material('step-metal','#66696d',.1),warm=material('step-light','#ffcf6e',.08),head=material('headlamp','#f0f2de',.42),amber=material('indicator','#ffc13a',.20),tail=material('rear-lamp','#e84036',.21),seat=material('coach-seat','#273b50',.08),cream=material('plate','#fff4e5',.08);warm.emissiveColor=C('#edb94b').scale(.55);head.emissiveColor=C('#a5af9d').scale(.20);amber.emissiveColor=C('#d07c17').scale(.20);red.emissiveColor=C('#741a10').scale(.22);roof.emissiveColor=C('#8b2518').scale(.18);yellow.emissiveColor=C('#a5811a').scale(.15);
 const livery=[];for(const reverse of [false,true]){const m=material('star-trail-'+(reverse?'far':'near'),'#ffffff',.27,78);const size={width:compact?1024:2048,height:compact?256:512};const tex=new B.DynamicTexture('shuttle-livery-'+(reverse?'far':'near'),size,scene,!compact);liveryCanvas(tex.getContext(),size.width,size.height,reverse);tex.update(true);tex.wrapU=tex.wrapV=B.Texture.CLAMP_ADDRESSMODE;tex.anisotropicFilteringLevel=compact?1:4;m.diffuseTexture=tex;m.emissiveColor=C('#2b211b');textures.push(tex);livery.push(m);}
 const glassTex=new B.DynamicTexture('shuttle-glass-reflection',{width:compact?256:512,height:128},scene,false);{const c=glassTex.getContext(),w=glassTex.getSize().width,g=c.createLinearGradient(0,0,0,128);g.addColorStop(0,'#829fae');g.addColorStop(.20,'#526d7e');g.addColorStop(.53,'#273e4d');g.addColorStop(.76,'#192d38');g.addColorStop(1,'#0e1b25');c.fillStyle=g;c.fillRect(0,0,w,128);c.fillStyle='rgba(211,226,222,.16)';c.beginPath();c.moveTo(w*.08,0);c.lineTo(w*.28,0);c.lineTo(w*.75,128);c.lineTo(w*.57,128);c.closePath();c.fill();c.fillStyle='rgba(7,15,24,.42)';for(const sx of [.22,.66]){c.beginPath();if(c.roundRect)c.roundRect(w*sx,75,w*.22,60,[9,9,0,0]);else c.rect(w*sx,75,w*.22,60);c.fill();}c.fillStyle='rgba(203,230,239,.13)';c.fillRect(0,6,w,3);glassTex.update(true);glassTex.wrapU=glassTex.wrapV=B.Texture.CLAMP_ADDRESSMODE;glass.diffuseTexture=glassTex;glass.diffuseColor=B.Color3.White();textures.push(glassTex);}
 function add(m,mat,x=0,y=0,z=0,parent=null){m.position.set(x,y,z);m.material=mat;m.isPickable=false;if(parent){m.parent=parent;owned.push(m);}else{if(!batches.has(mat))batches.set(mat,[]);batches.get(mat).push(m);}return m;}
 function box(n,w,h,d,x,y,z,m,parent=null,rz=0,ry=0){const q=add(B.MeshBuilder.CreateBox('shuttle-'+n,{width:w,height:h,depth:d},scene),m,x,y,z,parent);q.rotation.z=rz;q.rotation.y=ry;return q;}
 function cyl(n,d,h,x,y,z,m,parent=null,t=compact?16:26,rotX=0,rotZ=0){const q=add(B.MeshBuilder.CreateCylinder('shuttle-'+n,{diameter:d,height:h,tessellation:t},scene),m,x,y,z,parent);q.rotation.x=rotX;q.rotation.z=rotZ;return q;}
 function mesh(n,verts,faces,uv,m,parent=null){const q=new B.Mesh('shuttle-'+n,scene),vd=new B.VertexData();vd.positions=verts.flat();vd.indices=faces.flat();vd.normals=[];B.VertexData.ComputeNormals(vd.positions,vd.indices,vd.normals);if(n==='rounded-roof-skin'){const i=4*3;if(vd.normals[i+1]<0){for(let j=0;j<vd.indices.length;j+=3)[vd.indices[j+1],vd.indices[j+2]]=[vd.indices[j+2],vd.indices[j+1]];B.VertexData.ComputeNormals(vd.positions,vd.indices,vd.normals);}}vd.uvs=uv?.flat()||verts.flatMap(()=>[0,0]);vd.applyToMesh(q);m.backFaceCulling=false;return add(q,m,0,0,0,parent);}
 const axles=[-5.45,-3.88,3.99],radius=.77;const widthAt=x=>1.58-.26*Math.pow(Math.max(0,(Math.abs(x)-6.65)/1.03),1.25);const archAt=x=>Math.max(.40,...axles.map(a=>Math.abs(x-a)<.87?.72+Math.sqrt(.87*.87-(x-a)**2):.40));
 // Lower chassis and sculpted shell. Actual wheel-arch geometry is cut into
 // the side skins; it isn't a red box covering six black circles.
 box('underframe',14.71,.31,2.79,0,.42,0,black);box('underfloor',14.35,.23,2.90,0,.77,0,panel);
 const xs=[-7.55,-7.3,-7.0,-6.6,-6.35,-6.32,-6.15,-5.95,-5.7,-5.45,-5.2,-4.95,-4.72,-4.58,-4.55,-4.32,-4.10,-3.88,-3.65,-3.42,-3.1,-3.0,-2.8,-1.6,0,1.6,2.9,3.10,3.12,3.37,3.65,3.99,4.28,4.55,4.82,4.86,5.02,6.82,7.05,7.30,7.55];
 for(const side of [1,-1]){const m=livery[side===1?1:0],verts=[],uvs=[],f=[];for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1];if(side===1&&a>=shuttleDoor.left-.001&&b<=shuttleDoor.right+.001)continue;const k=verts.length;for(const [x,y] of [[a,archAt(a)],[b,archAt(b)],[b,2.58],[a,2.58]]){verts.push([x,y,side*widthAt(x)]);uvs.push([side===1?1-(x+7.55)/15.1:(x+7.55)/15.1,(y-.40)/2.18]);}f.push([k,k+1,k+2],[k,k+2,k+3]);}mesh('sculpted-livery-side-'+side,verts,f,uvs,m);
 // Smooth continuous dark window ribbon with fine separate mullions and trim.
 const ws=[-7.35,-6.7,-5.02,-3.25,-1.45,.35,2.15,3.92,5.02,6.82,7.25];for(let i=0;i<ws.length-1;i++){const a=ws[i],b=ws[i+1];if(side===1&&a>=5.01&&b<=6.83)continue;const lo=2.61,hi=4.05;mesh('panoramic-window-'+side+'-'+i,[[a+.045,lo,side*(widthAt(a)-.015)],[b-.045,lo,side*(widthAt(b)-.015)],[b-.045,hi,side*(widthAt(b)-.095)],[a+.045,hi,side*(widthAt(a)-.095)]],[[0,1,2],[0,2,3]],[[0,0],[1,0],[1,1],[0,1]],glass);}
 for(const x of ws){if(side===1&&x>5.03&&x<6.81)continue;box('black-window-pillar',.09,1.51,.075,x,3.32,side*(widthAt(x)-.025),black);}
 for(const [x,len] of side===1?[[-1.22,12.36],[7.12,.49]]:[[0,14.95]]){box('window-bottom-belt',len,.11,.10,x,2.59,side*1.55,black);box('roof-edge',len,.13,.105,x,4.13,side*1.49,roof);box('thin-chrome-belt',len,.028,.018,x,2.49,side*1.593,chrome);box('upper-dark-weatherseal',len,.045,.045,x,4.047,side*1.49,black);}
 for(const x of axles){const local=new B.TransformNode('shuttle-wheel-build',scene);cyl('tyre',radius*2,.45,0,0,0,tyre,local,compact?20:30,Math.PI/2);cyl('wheel-sidewall-ring',1.14,.055,0,0,side*.235,black,local,compact?16:24,Math.PI/2);cyl('wheel-polished-lip',1.04,.076,0,0,side*.246,chrome,local,compact?20:30,Math.PI/2);cyl('wheel-rim',.94,.085,0,0,side*.273,rim,local,compact?20:30,Math.PI/2);cyl('wheel-inner-dish',.64,.048,0,0,side*.31,redLow,local,16,Math.PI/2);cyl('wheel-hub',.44,.087,0,0,side*.335,rim,local,16,Math.PI/2);cyl('wheel-centre-cap',.17,.055,0,0,side*.38,chrome,local,12,Math.PI/2);for(let j=0;j<8;j++){const a=j*Math.PI/4;cyl('wheel-bolt',.069,.049,.32*Math.cos(a),.32*Math.sin(a),side*.35,chrome,local,8,Math.PI/2);}const groups=new Map();for(const part of local.getChildMeshes(false)){if(!groups.has(part.material))groups.set(part.material,[]);groups.get(part.material).push(part);}const packed=[];for(const group of groups.values()){const q=group.length===1?group[0]:B.Mesh.MergeMeshes(group,true,true);if(!q)throw Error('Shuttle wheel material grouping failed');packed.push(q);}const wm=B.Mesh.MergeMeshes(packed,true,true,undefined,false,true);if(!wm)throw Error('Shuttle wheel mesh merge failed');local.dispose();wm.name='shuttle-wheel-articulated';if(wm.material instanceof B.MultiMaterial)wheelMultiMaterials.push(wm.material);const pivot=new B.TransformNode('shuttle-wheel-pivot',scene);pivot.position.set(x,.755,side*1.49);pivot.parent=root;wm.parent=pivot;wm.isPickable=false;wheels.push(pivot);}
 for(const x of [-6.95,-2.4,1.1,6.15])box('amber-side-marker',.15,.085,.045,x,.64,side*(widthAt(x)+.025),amber);
 }
 // Rounded roof built from a handful of longitudinal-section strips.
 const rv=[],ru=[],rf=[],sections=[-7.55,-7.1,-6.7,0,6.3,6.75,6.95];for(let i=0;i<sections.length;i++){const x=sections[i];for(let j=0;j<=8;j++){const a=Math.PI*j/8;rv.push([i===sections.length-1?x+.10*(1-Math.abs(Math.cos(a)))-.12*Math.sin(a):x,4.04+.42*Math.sin(a),Math.cos(a)*(widthAt(x)-.09)]);ru.push([i/(sections.length-1),j/8]);}}
 for(let i=0;i<sections.length-1;i++)for(let j=0;j<8;j++){const a=i*9+j,b=a+9;rf.push([a,b,b+1],[a,b+1,a+1]);}mesh('rounded-roof-skin',rv,rf,ru,roof);for(const x of [-2.25,1.55]){box('roof-climate-housing',1.5,.17,1.40,x,4.45,0,redLow);for(let i=0;i<6;i++)box('roof-climate-vent',.075,.035,1.02,x-.46+i*.18,4.55,0,black);}
 // Shaped front mask, panoramic windshield and flush front lighting.
 function nose(name,y0,y1,x0,x1,mat){const vv=[],uu=[],ff=[];for(let k=0;k<=10;k++){const z=-1.42+2.84*k/10;const curve=.20*(1-(z/1.42)**2);vv.push([x0+curve,y0,z],[x1+curve,y1,z]);uu.push([k/10,0],[k/10,1]);if(k){const a=(k-1)*2,b=k*2;ff.push([a,b,b+1],[a,b+1,a+1]);}}mesh(name,vv,ff,uu,mat);}
 nose('sculpted-red-front',.40,2.22,7.35,7.36,red);nose('curved-black-windscreen',2.28,4.12,7.36,6.95,glass);{const vv=[],uu=[],ff=[];for(let j=0;j<=8;j++){const top=rv[(sections.length-1)*9+j],z=top[2],curve=.20*(1-(z/1.42)**2);vv.push([6.95+curve,4.05,z],[top[0]+.015,Math.max(4.10,top[1]),z]);uu.push([j/8,0],[j/8,1]);if(j){const a=(j-1)*2,b=j*2;ff.push([a,b,b+1],[a,b+1,a+1]);}}mesh('curved-front-roof-fascia',vv,ff,uu,roof);}nose('front-bumper',.28,.56,7.44,7.42,redLow);nose('front-black-lower-strip',.59,.72,7.45,7.45,black);nose('front-silver-waist',2.13,2.31,7.42,7.35,chrome);
 box('windshield-centre-frame',.10,1.78,.055,7.29,3.17,0,black,null,.24);for(const s of [-1,1]){box('headlamp-housing',.10,.55,.83,7.51,1.00,s*.92,black);box('headlamp-metal-bezel',.12,.44,.76,7.57,1.04,s*.94,chrome);box('headlamp-glass',.135,.33,.65,7.61,1.04,s*.94,head);for(const dz of [-.15,.15])box('headlamp-projector',.14,.245,.14,7.63,1.04,s*.94+dz,cream);box('outer-indicator',.115,.13,.55,7.58,1.32,s*.93,amber);box('lower-fog-lamp',.11,.15,.31,7.58,.56,s*.98,head);box('mirror-arm',.58,.10,.13,6.93,3.85,s*1.73,black);box('mirror-housing',.34,.64,.30,7.17,3.60,s*1.86,red);box('mirror-glass',.06,.50,.23,7.36,3.60,s*1.86,chrome);box('wiper',.075,.76,.055,7.47,2.65,s*.52,black,null,.0,s*.42);}
 box('front-license-plate',.06,.22,.71,7.60,.45,0,cream);box('front-grille',.07,.21,.85,7.60,1.62,0,black);for(let j=0;j<3;j++)box('front-chrome-grille-slat',.08,.023,.75,7.65,1.545+j*.075,0,chrome);
 const badgeTex=new B.DynamicTexture('shuttle-front-setra',{width:256,height:64},scene,false);{const c=badgeTex.getContext();c.fillStyle='#d6d6d2';c.fillRect(0,0,256,64);c.fillStyle='#293238';c.font='bold 35px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('S E T R A',128,34);badgeTex.update(true);textures.push(badgeTex);}const badgeMat=material('front-coach-lettering','#ffffff',.15);badgeMat.diffuseTexture=badgeTex;const badge=add(B.MeshBuilder.CreatePlane('shuttle-front-coach-lettering',{width:.98,height:.245},scene),badgeMat,7.64,1.82,0);badge.rotation.y=-Math.PI/2;
 // Yellow rear end, cooling grilles and stacked rear lights.
 box('rear-main-panel',.19,3.63,2.74,-7.49,2.22,0,yellow);box('rear-window',.22,1.39,2.51,-7.59,3.30,0,glass);box('rear-bumper',.26,.32,2.89,-7.59,.43,0,black);box('rear-engine-grille',.11,.77,1.76,-7.62,1.42,0,black);for(let i=0;i<6;i++)box('rear-grille-bars',.11,.045,1.65,-7.69,1.15+i*.10,0,chrome);for(const s of [-1,1]){box('rear-light-stack',.15,.51,.24,-7.64,1.13,s*1.20,tail);box('rear-indicator',.17,.16,.24,-7.68,1.49,s*1.20,amber);box('rear-light-white',.17,.11,.24,-7.68,.75,s*1.20,head);}
 // Real door aperture with a dark cabin, aisle and three individually lit steps.
 box('door-cabin-back',1.82,3.48,.12,5.92,2.25,.09,panel);box('door-cabin-floor',1.78,.12,1.65,5.92,.92,.65,stepmat);box('door-roof-lintel',1.90,.18,.22,5.92,4.11,1.51,black);box('inner-ceiling-light',1.34,.06,.18,5.92,3.84,1.14,warm);for(const x of [4.99,6.86])box('door-jamb',.13,3.65,.20,x,2.26,1.57,black);
 for(const [j,y,z,d] of [[0,.22,1.76,.48],[1,.48,1.40,.50],[2,.75,1.03,.50]]){box('door-step-'+j,1.65,.13,d,5.92,y,z,stepmat);box('step-light-'+j,1.47,.027,.038,5.92,y+.078,z+d/2-.02,warm);for(let r=0;r<3;r++)box('step-nonslip-ridge',1.52,.011,.035,5.92,y+.073,z-.13+r*.12,black);}
 for(const x of [5.17,6.70]){cyl('entry-brass-rail',.055,1.98,x,2.04,1.46,chrome,null,8);box('rail-handle',.07,.08,.42,x,2.51,1.27,chrome);cyl('entry-rail-base',.15,.07,x,1.08,1.46,chrome,null,10);}
 box('driver-seat-base',.75,.43,.73,6.95,1.26,-.83,seat);box('driver-seat-back',.16,1.10,.72,6.65,1.92,-.83,seat);box('dashboard',.42,.54,1.65,7.1,1.80,-.37,panel);
 const doorPivot=new B.TransformNode('shuttle-passenger-door-hinge',scene);doorPivot.parent=root;doorPivot.position.set(6.80,.38,1.65);
 box('door-frame',1.79,3.60,.095,-.89,1.82,0,black,doorPivot);box('door-window',1.53,2.26,.112,-.89,2.28,.01,glass,doorPivot);box('door-lower-red-panel',1.53,.88,.115,-.89,.62,.025,red,doorPivot);box('door-center-trim',1.58,.09,.12,-.89,1.13,.03,black,doorPivot);box('door-handle',.055,.33,.045,-1.57,1.37,.09,chrome,doorPivot);
 const shadowmat=material('contact-shadow','#151b23',0,2);shadowmat.alpha=.19;shadowmat.disableLighting=true;const shadow=add(B.MeshBuilder.CreateGround('shuttle-contact',{width:15.6,height:3.43},scene),shadowmat,0,.066,0,root);shadow.isPickable=false;
 for(const [m,arr] of batches){if(!arr.length)continue;let q=arr.length===1?arr[0]:B.Mesh.MergeMeshes(arr,true,true);if(!q)throw Error('Shuttle material batching failed');q.name='shuttle-batch-'+m.name;q.parent=root;q.isPickable=false;q.receiveShadows=true;owned.push(q);}
 const all=root.getChildMeshes(false);for(const mesh of all)mesh.isPickable=false;
 if(!station){ownedStation=buildShuttleArrivalStation(B,scene,{compact});station=ownedStation.root;}const stationStats=station.metadata?.stats;if(!stationStats)throw Error('Coach arrival station unavailable');let disposed=false;const coachStats={meshes:all.length,subMeshes:all.reduce((a,m)=>a+(m.subMeshes?.length||1),0),triangles:all.reduce((a,m)=>a+m.getTotalIndices()/3,0),textures:textures.length};return {root,doorPivot,wheels,station,meshes:all,materials:mats,textures,stats:{meshes:coachStats.meshes+stationStats.meshes,triangles:coachStats.triangles+stationStats.triangles,textures:coachStats.textures+stationStats.textures,coach:coachStats,stop:stationStats.stop,arch:stationStats.arch},setMotion(z,distance){if(disposed)return;root.position.z=z;for(const wheel of wheels)wheel.rotation.z=-distance/.77;},setDoor(v){if(!disposed)doorPivot.rotation.y=clamp(v)*1.62;},dispose(){if(disposed)return;disposed=true;root.dispose(false,false);ownedStation?.dispose();for(const m of wheelMultiMaterials)m.dispose(false,false,false);for(const m of mats)m.dispose(false,false);for(const t of textures)t.dispose();}};
 }catch(error){ownedStation?.dispose();root.dispose(false,false);for(const mm of wheelMultiMaterials)mm.dispose(false,false,false);for(const list of batches.values())for(const mesh of list)if(!mesh.isDisposed())mesh.dispose(false,false);for(const m of mats)m.dispose(false,false);for(const t of textures)t.dispose();throw error;}
}

/** Scene-owned cinematic controller. The player is the real equipped rig; the
 * normal camera is never repurposed or left attached to cinematic controls. */
export function createShuttleArrival(B,world,coach,{canvas,shell,onFinish,compact=false}={}){
 const {scene,player,avatarParts:parts,camera:normal}=world,old={alpha:normal.alpha,beta:normal.beta,radius:normal.radius,lower:normal.lowerRadiusLimit,upper:normal.upperRadiusLimit,lowerBeta:normal.lowerBetaLimit,upperBeta:normal.upperBetaLimit};
 const cinema=new B.FreeCamera('shuttle-arrival-cinematic-camera',new B.Vector3(17.05,4.7,118.4),scene);cinema.minZ=.09;cinema.maxZ=normal.maxZ;cinema.fovMode=B.Camera.FOVMODE_HORIZONTAL_FIXED;cinema.fov=compact?1.04:.90;normal.detachControl(canvas);scene.activeCamera=cinema;
 const overlay=document.createElement('div');overlay.className='shuttle-arrival-overlay';overlay.setAttribute('aria-label','Magical Shuttle arrival');overlay.innerHTML='<div class="shuttle-arrival-caption"><small>MAGICAL SHUTTLE</small><strong>Welcome to Virtual Kingdom</strong></div><button type="button" class="shuttle-arrival-skip">Skip intro <span aria-hidden="true">›</span></button>';shell.append(overlay);
 const frozen=[...shell.children].filter(n=>n!==overlay&&n!==canvas&&n.id!=='loading'&&n.id!=='splash-screen').map(node=>({node,was:node.inert}));for(const {node} of frozen)node.inert=true;shell.classList.add('shuttle-arriving');
 let elapsed=0,active=true,finished=false,phase='arrive';const vec=(x,y,z)=>new B.Vector3(x,y,z),blend=(a,b,f)=>B.Vector3.Lerp(a,b,smooth(f));
 const normalPosition=(p)=>{const target=vec(p.x,1.5,p.z);return target.add(vec(old.radius*Math.cos(old.alpha)*Math.sin(old.beta),old.radius*Math.cos(old.beta),old.radius*Math.sin(old.alpha)*Math.sin(old.beta)));};
 const landingTarget=vec(shuttleLanding.x,1.5,shuttleLanding.z),landingAlpha=-Math.PI/2-shuttleLanding.yaw,landingRadius=shuttleCameraRadius(shuttleLanding.x,shuttleLanding.z,landingAlpha,old.beta,old.radius),finalCamera=landingTarget.add(vec(landingRadius*Math.cos(landingAlpha)*Math.sin(old.beta),landingRadius*Math.cos(old.beta),landingRadius*Math.sin(landingAlpha)*Math.sin(old.beta)));
 const fallbackTarget=vec(shuttleFallback.x,1.5,shuttleFallback.z);
 function shot(p){const t=p.t;let position,target,fov=compact?1.04:.90;
  // Establish the park-facing carriage arch, then watch a genuine 18.2m
  // approach. The bus emerges continuously from the dark covered opening.
  if(t<3.57){const f=t/3.57;position=blend(vec(17.05,4.7,118.4),vec(14.85,4.75,116.90),f);target=blend(vec(27.0,3.05,136.50),vec(26.75,2.35,128.95),f);fov=compact?lerp(1.06,1.10,smooth(f)):.90;}
  // A clean match cut at the stationary coach reveals the passenger door
  // from the correct outer-side pavement, rather than a fast camera whip.
  else if(t<5.55){const f=(t-3.57)/1.98;position=blend(vec(33.35,3.32,125.15),vec(33.0,3.12,124.70),f);target=blend(vec(28.13,1.75,122.58),vec(29.13,1.42,122.22),f);fov=compact?.96:.82;}
  else if(t<6.23){const f=(t-5.55)/.68;position=blend(vec(33.0,3.12,124.70),vec(25.60,3.30,118.95),f);target=blend(vec(29.13,1.42,122.22),vec(29.49,1.60,119.79),f);fov=compact?.98:.85;}
  else if(t<8.77){const f=smooth((t-6.23)/.42),spread=smooth((t-7.55)/1.22),follow=vec(p.x-lerp(3.90,4.60,spread),3.30,p.z+lerp(-.84,2.20,spread));position=blend(vec(25.60,3.30,118.95),follow,f);target=blend(vec(29.49,1.60,119.79),vec(p.x,1.63,p.z),f);fov=compact?.94:.83;}
  else if(t<9.88){position=vec(24.0,3.14,121.50);target=vec(21.16,1.63+p.leap*.44,119.79);fov=compact?.94:.83;}
  else{const f=smooth((t-9.88)/(shuttleArrivalDuration-9.88)),angle=lerp(Math.atan2(1.71,2.84),landingAlpha,f),radius=lerp(Math.hypot(2.84,1.71),landingRadius*Math.sin(old.beta),f);position=vec(p.x+radius*Math.cos(angle),lerp(3.14,finalCamera.y,f),p.z+radius*Math.sin(angle));target=vec(p.x,lerp(1.63,1.5,f),p.z);const normalH=normal.fovMode===B.Camera.FOVMODE_HORIZONTAL_FIXED?normal.fov:2*Math.atan(Math.tan(normal.fov/2)*scene.getEngine().getRenderWidth()/Math.max(1,scene.getEngine().getRenderHeight()));fov=lerp(compact?.94:.83,normalH,f);}
  cinema.position.copyFrom(position);cinema.setTarget(target);cinema.fov=fov;
 }
 function apply(p,dt){player.position.set(p.x,p.y,p.z);player.rotation.y=p.yaw;coach.setMotion?.(p.busZ,p.busDistance);coach.setDoor(p.door);
  // Advance the equipped rig by the same elapsed interval as the player,
  // subdividing large software-render frames instead of showing a glide.
  const slices=Math.max(1,Math.ceil(dt/.06));for(let i=0;i<slices;i++)parts.updatePose?.(dt/slices,Math.min(4.7,p.speed),false,p.leap>.045,0,p.t<3.48?.62:null);
  // Soft reach for the actual doorway rail, body-weight transfer on the
  // stepped descent, then the existing ground-contact walk cycle.
  const reach=smooth((p.t-4.05)/.30)*(1-smooth((p.t-5.10)/.48));
  if(reach>.001&&parts.armPivots?.[1]){const a=parts.armPivots[1];a.rotation.x=lerp(a.rotation.x,-1.02,reach);a.rotation.y=lerp(a.rotation.y,-.14,reach);a.rotation.z=lerp(a.rotation.z,.40,reach);if(parts.elbowPivots?.[1])parts.elbowPivots[1].rotation.x=lerp(parts.elbowPivots[1].rotation.x,-.92,reach);}
  const gather=smooth((p.t-8.72)/.17)*(1-smooth((p.t-8.90)/.12));
  if(gather>.001&&parts.legPivots?.length===2){for(let i=0;i<2;i++){const l=parts.legPivots[i],k=parts.kneePivots?.[i];l.rotation.x=lerp(l.rotation.x,-.24,gather);if(k)k.rotation.x=lerp(k.rotation.x,.48,gather);if(parts.ankles?.[i])parts.ankles[i].rotation.x=lerp(parts.ankles[i].rotation.x,-.23,gather);}if(parts.root)parts.root.position.y-=.10*gather;}
  if(p.cheer>.001&&parts.armPivots?.length===2){for(let i=0;i<2;i++){const sign=i?1:-1,a=parts.armPivots[i];const flourish=Math.sin((p.t-8.85)*Math.PI*2.4)*p.cheer;a.rotation.x=lerp(a.rotation.x,-.31+sign*.07*flourish,p.cheer);a.rotation.y=lerp(a.rotation.y,sign*.08,p.cheer);a.rotation.z=lerp(a.rotation.z,sign*(2.60+.12*flourish),p.cheer);if(parts.elbowPivots?.[i])parts.elbowPivots[i].rotation.x=lerp(parts.elbowPivots[i].rotation.x,-.49-sign*.10*flourish,p.cheer);if(parts.wrists?.[i])parts.wrists[i].rotation.z=sign*.14*p.cheer;}if(parts.head)parts.head.rotation.x-=.045*p.cheer;}
  parts.syncPoseJoints?.();shot(p);phase=p.phase;overlay.dataset.phase=phase;overlay.style.setProperty('--shuttle-caption',String(1-smooth((p.t-2.90)/.65)));
 }
 function finish(reason='complete'){if(finished)return;finished=true;active=false;const complete=reason==='complete',p=complete?shuttleLanding:shuttleFallback,target=complete?landingTarget:fallbackTarget;try{player.position.set(p.x,0,p.z);player.rotation.y=p.yaw;coach.setMotion?.(shuttlePlacement.z,shuttlePlacement.startZ-shuttlePlacement.z);coach.setDoor(0);parts.updatePose?.(.05,0,false,false,0,null);parts.syncPoseJoints?.();}finally{normal.setTarget(target);normal.alpha=complete?landingAlpha:old.alpha;normal.beta=old.beta;normal.radius=complete?landingRadius:old.radius;normal.lowerRadiusLimit=complete?Math.min(old.lower,landingRadius):old.lower;normal.upperRadiusLimit=old.upper;normal.lowerBetaLimit=old.lowerBeta;normal.upperBetaLimit=old.upperBeta;normal.inertialAlphaOffset=normal.inertialBetaOffset=normal.inertialRadiusOffset=0;scene.activeCamera=normal;cinema.dispose();normal.attachControl(canvas,true);for(const {node,was} of frozen)node.inert=was;overlay.remove();shell.classList.remove('shuttle-arriving');window.removeEventListener('keydown',key,true);onFinish?.(reason,{desired:old.radius,radius:complete?landingRadius:old.radius,lower:old.lower,upper:old.upper});}}
 function key(e){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();finish('skip');}}
 overlay.querySelector('button').addEventListener('click',()=>finish('skip'));window.addEventListener('keydown',key,true);
 try{apply(shuttleFrame(0),0);}catch(error){finish("fallback");throw error;}return {get active(){return active},get elapsed(){return elapsed},get phase(){return phase},camera:cinema,coach,tick(dt){if(!active)return false;elapsed=Math.min(shuttleArrivalDuration,elapsed+Math.max(0,Math.min(.25,dt)));try{apply(shuttleFrame(elapsed),dt);if(elapsed>=shuttleArrivalDuration)finish();}catch(error){try{finish('fallback')}catch{}console.warn('Magical Shuttle motion recovered',error);}return active;},finish};
}
