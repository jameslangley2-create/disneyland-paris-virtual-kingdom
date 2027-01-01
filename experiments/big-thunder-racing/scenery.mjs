// Original procedural 3D scenery. Geometry is batched by material; no
// imported attraction photos or commercial model. metres, Babylon LH axes.
import {trackAt,TRACK_LENGTH,HALF_WIDTH,BOOSTS,signedTrackDelta} from './track.mjs';
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const noise=(x,z)=>Math.sin(x*.137+z*.121)*.5+Math.sin(x*.061-z*.193)*.32+Math.cos(x*.279+z*.081)*.18;
const interp=(a,b,t)=>a+(b-a)*t;
const paint={
 sand:'#d59a62',gravel:'#97613c',rail:'#55483c',iron:'#343b3b',wood:'#684330',woodlight:'#a67b49',wooddark:'#493322',
 cream:'#e9d0a0',ochre:'#a46a38',gold:'#c4a45d',teal:'#42675b',red:'#8f463a',roof:'#55413a',black:'#2f2925',window:'#273b3c',
 lamp:'#ffe0a1',leaf:'#697447',pine:'#436049',sage:'#829365',cactus:'#628a62',water:'#416f73',rock:'#bf6333',tunnel:'#4e3024',quartz:'#a38abb',quartzlight:'#d7b9ed'
};
export const pathProbes=Array.from({length:Math.ceil(TRACK_LENGTH/3)},(_,i)=>trackAt(i*TRACK_LENGTH/Math.ceil(TRACK_LENGTH/3)));
function separation(x,z,skipS=null){
 let min=1e9;for(const p of pathProbes){if(skipS!==null&&Math.abs(p.s-skipS)<16)continue;min=Math.min(min,Math.hypot(p.x-x,p.z-z));}return min;
}
function braceClear(a,b,s){
 const dx=b[0]-a[0],dz=b[2]-a[2],den=dx*dx+dz*dz;
 for(const p of pathProbes){if(Math.abs(signedTrackDelta(p.s,s))<13)continue;const t=den>.001?clamp(((p.x-a[0])*dx+(p.z-a[2])*dz)/den,0,1):0,xx=a[0]+dx*t,zz=a[2]+dz*t,yy=a[1]+(b[1]-a[1])*t;
  if(Math.hypot(p.x-xx,p.z-zz)<HALF_WIDTH+1.16&&yy>p.y-.3&&yy<p.y+6.2)return false;
 }return true;
}
function tunnelAt(s){const f=s/TRACK_LENGTH;return f>.318&&f<.358||f>.419&&f<.451;}
function bridgeAt(s){const f=s/TRACK_LENGTH;return f>.645&&f<.725||f>.864&&f<.898;}
export function islandY(x,z){
 // A lake surrounds the red-rock island. Inlets cut through the southern
 // shore, and a lower saddle remains beneath the high mine route.
 const radial=Math.sqrt((x/83)**2+((z+20)/124)**2),ridge=Math.max(0,1-radial);
 let y=-2.7+Math.max(0,1-radial)*10+noise(x,z)*2.1;
 y+=16*Math.exp(-((x-16)**2/1700+(z-24)**2/3300));
 y+=11*Math.exp(-((x+31)**2/1300+(z-13)**2/2900));
 // The low mining-town benches are graded and terraced for the porch fronts.
 const town=Math.exp(-((Math.max(0,Math.abs(x)-18)/13)**2+(Math.max(0,Math.abs(z+51)-29)/19)**2));
 y=interp(y,1.18+noise(x,z)*.17,town*.95);
 if(radial>1.04)y=-2.75;
 // Flatten shore/channel under both timber bridges, leaving plinths.
 for(const p of pathProbes){
  const d=Math.hypot(x-p.x,z-p.z);
  if(d>19)continue;
  if(bridgeAt(p.s)&&d<8)y=Math.min(y,-2.55+(d/8)**3*3.0);
  else y=Math.min(y,p.y-1.05+Math.max(0,d-HALF_WIDTH-1)*.67);
 }
 return Math.max(-2.8,y);
}
function makeMat(B,scene,name,hex,shine=.08,emission=0){
 const m=new B.StandardMaterial('thunder-'+name,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(shine,shine,shine);m.specularPower=44;if(emission)m.emissiveColor=m.diffuseColor.scale(emission);return m;
}
function texture(B,scene,name,w,h,draw){
 try{const t=new B.DynamicTexture('thunder-'+name,{width:w,height:h},scene,true),ctx=t.getContext();draw(ctx,w,h);t.update();t.anisotropicFilteringLevel=4;return t;}catch{return null;}
}
function rng(seed=134){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);}
function geometry(B,scene,mat,parent,name,p,i,u=null,col=null){
 const n=[];B.VertexData.ComputeNormals(p,i,n);const vd=new B.VertexData();Object.assign(vd,{positions:p,indices:i,normals:n});if(u)vd.uvs=u;if(col)vd.colors=col;
 const m=new B.Mesh(name,scene);vd.applyToMesh(m);m.material=mat;m.parent=parent;m.isPickable=false;return m;
}
function batcher(B,scene,root,materials,compact){
 const batches=new Map(),boxSrc=B.VertexData.CreateBox({size:1}),sphereSrc=B.VertexData.CreateSphere({diameter:1,segments:5}),foliageSrc=B.VertexData.CreateIcoSphere({radius:.5,subdivisions:1,flat:true}),cache=new Map(),V=B.Vector3,Q=B.Quaternion;
 function cyl(n,top=1){const key=n+'/'+top;if(!cache.has(key))cache.set(key,B.VertexData.CreateCylinder({diameterTop:top,diameterBottom:1,height:1,tessellation:n}));return cache.get(key);}
 function add(key,src,x,y,z,sx,sy,sz,q=Q.Identity()){
  const b=batches.get(key)??{p:[],n:[],u:[],i:[]};batches.set(key,b);const base=b.p.length/3,mat=B.Matrix.FromQuaternionToRef(q,new B.Matrix()),v=new V(),n=new V(),tmp=new V();
  for(let j=0;j<src.positions.length;j+=3){v.set(src.positions[j]*sx,src.positions[j+1]*sy,src.positions[j+2]*sz);V.TransformCoordinatesToRef(v,mat,tmp);b.p.push(tmp.x+x,tmp.y+y,tmp.z+z);n.set(src.normals[j]/sx,src.normals[j+1]/sy,src.normals[j+2]/sz);V.TransformNormalToRef(n,mat,tmp);tmp.normalize();b.n.push(tmp.x,tmp.y,tmp.z);b.u.push(src.uvs?.[j/3*2]??0,src.uvs?.[j/3*2+1]??0);}
  for(const j of src.indices)b.i.push(base+j);
 }
 const rot=(x=0,y=0,z=0)=>Q.RotationYawPitchRoll(y,x,z);
 const box=(key,x,y,z,w,h,d,yaw=0,pitch=0,roll=0)=>add(key,boxSrc,x,y,z,w,h,d,rot(pitch,yaw,roll));
 const sphere=(key,x,y,z,w,h,d)=>add(key,['leaf','pine','sage','cactus'].includes(key)?foliageSrc:sphereSrc,x,y,z,w,h,d);
 const pole=(key,x,y,z,r,h,n=9,top=1)=>add(key,cyl(n,top),x,y,z,2*r,h,2*r);
 function rod(key,a,b,r,n=6){
  const p=V.FromArray(a),q=V.FromArray(b),v=q.subtract(p),mid=p.add(v.scale(.5));if(v.length()<.005)return;
  add(key,cyl(n,1),mid.x,mid.y,mid.z,2*r,v.length(),2*r,Q.FromUnitVectorsToRef(V.Up(),v.normalizeToNew(),new Q()));
 }
 function finish(){let tris=0;for(const [k,b] of batches){const m=new B.Mesh('thunder-batch-'+k,scene),v=new B.VertexData();Object.assign(v,{positions:b.p,normals:b.n,uvs:b.u,indices:b.i});v.applyToMesh(m);m.parent=root;m.material=materials[k];m.isPickable=false;tris+=b.i.length/3;}return {batches:batches.size,tris};}
 return {box,sphere,pole,rod,finish};
}
function trackRibbon(B,scene,root,mat,name,lo,hi,raise=0,step=2.2,start=0,end=TRACK_LENGTH){
 const p=[],i=[],u=[],n=Math.ceil((end-start)/step);
 for(let j=0;j<=n;j++){const s=start+(end-start)*j/n;for(const off of [lo,hi]){const t=trackAt(s,off);p.push(t.x,t.y+raise,t.z);u.push(off===lo?0:1,s/6);}
 if(j){let a=(j-1)*2;i.push(a,a+1,a+2,a+1,a+3,a+2);}}
 return geometry(B,scene,mat,root,name,p,i,u);
}
function makeTerrain(B,scene,root,mat,compact){
 const p=[],i=[],colors=[],uv=[],step=compact?4:3,nx=Math.ceil(184/step),nz=Math.ceil(264/step);
 for(let z=0;z<=nz;z++)for(let x=0;x<=nx;x++){let a=-92+x*step,b=-153+z*step,y=islandY(a,b);p.push(a,y,b);uv.push(a/13,b/13);
  const s=noise(a,b),h=Math.sin(y*.92),sand=B.Color3.FromHexString(y>9?'#b75f35':y>3?'#ce884b':'#bc9a60');const f=.92+.13*s+.07*h;colors.push(sand.r*f,sand.g*f,sand.b*f,1);
  if(x&&z){let j=z*(nx+1)+x;i.push(j-nx-2,j-nx-1,j-1,j-1,j-nx-1,j);}
 }
 return geometry(B,scene,mat,root,'Thunder island continuous terrain',p,i,uv,colors);
}
function rockStack(B,scene,root,mat,specs,compact){
 const p=[],i=[],col=[],uv=[],rand=rng(9137),n=compact?8:11;
 const shades=['#ad5936','#c77241','#d08a55','#b8673e','#ce8955','#ba6a40','#ca7846','#a65334'];
 for(const [x,z,y,rawRx,rawRz,height,seed] of specs){
  // Keep the new faceted geometry out of all driving lanes even at
  // its most eccentric ring and lateral summit drift.
  const clear=separation(x,z)-HALF_WIDTH-.80,sc=Math.max(.06,Math.min(1,clear/(Math.max(rawRx,rawRz)*1.58))),rx=rawRx*sc,rz=rawRz*sc;
  const rings=compact?8:9,phase=seed*.78,rows=[];
  const distort=Array.from({length:n},()=>.83+rand()*.30),driftX=Math.sin(seed*1.23)*rx*.20,driftZ=Math.cos(seed*.82)*rz*.17;
  for(let k=0;k<=rings;k++){
   const t=k/rings,shape=(1-(.34+.15*Math.sin(seed*.73)**2)*t-(.12+.22*Math.sin(seed*1.07)**2)*t**5)*(1+.095*Math.sin(k*2.7+seed)+.045*Math.cos(k*.91)),yy=y+t*height,row=[];
   for(let j=0;j<n;j++){const a=TAU*j/n+phase,w=distort[j]*shape*(.94+.11*Math.sin(k*1.7+j*2.3));row.push([x+Math.cos(a)*rx*w+driftX*t,yy+Math.sin(a*3+k*1.7)*.34+Math.sin(a*5+seed)*.22*t,z+Math.sin(a)*rz*w+driftZ*t]);}rows.push(row);
  }
  const face=(points,shade,f)=>{const base=p.length/3,c=B.Color3.FromHexString(shades[shade%shades.length]);for(let j=0;j<points.length;j++){const a=points[j];p.push(...a);col.push(c.r*f,c.g*f,c.b*f,1);uv.push((a[0]+a[2])*.18,a[1]/3.4);}if(points.length===4)i.push(base,base+1,base+2,base+1,base+3,base+2);else i.push(base,base+1,base+2);};
  for(let k=0;k<rings;k++)for(let j=0;j<n;j++){const f=.94+.075*Math.sin(j*1.27+seed)+.035*rand();face([rows[k][j],rows[k][(j+1)%n],rows[k+1][j],rows[k+1][(j+1)%n]],k+seed,f);}
  const top=rows[rings];for(let j=1;j<n-1;j++)face([top[0],top[j],top[j+1]],rings+seed,.99);
 }
 return geometry(B,scene,mat,root,'Bespoke stratified red sandstone mesas and spires',p,i,uv,col);
}
function tunnelGeometry(B,scene,root,mat,b,start,end,compact){
 const p=[],i=[],col=[],uv=[],r=compact?12:18,n=Math.ceil((end-start)/1.6),shades=['#77503b','#634332','#8b5d42','#573a2c'];
 // Arched interior cross-section with open entrances and full cart/camera
 // clearance. Outer rings are visibly thick stone and timber rib supports.
 const cross=[];cross.push([-5.35,-.28],[-5.35,2.9]);for(let j=0;j<=r;j++){const a=Math.PI-j*Math.PI/r;cross.push([5.35*Math.cos(a),2.9+4.9*Math.sin(a)]);}cross.push([5.35,-.28]);
 for(let k=0;k<=n;k++){const s=start+(end-start)*k/n;for(let j=0;j<cross.length;j++){const [off,h]=cross[j],t=trackAt(s,off);p.push(t.x+Math.cos(t.yaw)*Math.sign(off)*.065*Math.sin(j*1.3+k*.94),t.y+h+.15*Math.sin(j*.81+k*.7),t.z-Math.sin(t.yaw)*Math.sign(off)*.065*Math.sin(j*1.3+k*.94));uv.push(s/4.1,(j/cross.length)*4.2);const c=B.Color3.FromHexString(shades[(j+Math.floor(k/4))%shades.length]);col.push(c.r,c.g,c.b,1);if(k&&j){let a=(k-1)*cross.length+j-1;i.push(a,a+1,a+cross.length,a+1,a+cross.length+1,a+cross.length);}}}
 const m=geometry(B,scene,mat,root,'Excavated curved mine interior',p,i,uv,col);m.material.backFaceCulling=false;
 for(let s=start;s<=end+.01;s+=5.5){
  const t=trackAt(Math.min(s,end)),left=trackAt(Math.min(s,end),-4.97),right=trackAt(Math.min(s,end),4.97);
  for(const a of [left,right]){b.box('wooddark',a.x,a.y+2.25,a.z,.38,4.5,.42,t.yaw);b.box('gold',a.x,a.y+3.9,a.z,.49,.16,.46,t.yaw);}
  let prev=null;for(let j=0;j<=12;j++){const a=Math.PI-j*Math.PI/12,v=trackAt(Math.min(s,end),4.97*Math.cos(a)),q=[v.x,v.y+3+4.4*Math.sin(a),v.z];if(prev)b.rod('wooddark',prev,q,.21,6);prev=q;}
  const l=trackAt(Math.min(s,end),-3.95);if(Math.round(s)%3!==0){for(const side of [-1,1]){const q=trackAt(Math.min(s,end),side*5.20);for(let j=0;j<4;j++){const a=side*(.17+j*.06),h=.48+j*.16;b.rod(j%2?'quartz':'quartzlight',[q.x,q.y+.35+j*.13,q.z-.38+j*.25],[q.x+Math.cos(q.yaw)*a,q.y+.35+j*.13+h,q.z-.38+j*.25+.12],.09+j*.021,5);}}}b.pole('iron',l.x,l.y+3.42,l.z,.20,.14,6);b.sphere('lamp',l.x,l.y+3.15,l.z,.33,.48,.33);
  const rr=trackAt(Math.min(s,end),3.95);b.pole('iron',rr.x,rr.y+3.42,rr.z,.20,.14,6);b.sphere('lamp',rr.x,rr.y+3.15,rr.z,.28,.42,.28);
  for(const side of [-1,1]){const q=trackAt(Math.min(s,end),side*5.22);b.box('wooddark',q.x,q.y+.32,q.z,.36,.61,.85,t.yaw);b.box('woodlight',q.x,q.y+.66,q.z,.44,.07,.93,t.yaw);}
 }
 return m;
}
function house(b,x,z,y,w,d,h,yaw,body,signIndex,signs){
 const c=Math.cos(yaw),s=Math.sin(yaw),p=(a,b,z0)=>[x+a*c+z0*s,y+b,z-a*s+z0*c];
 const box=(k,a,h0,z0,w0,h1,d0)=>b.box(k,...p(a,h0,z0),w0,h1,d0,yaw);
 box('stone',0,.2,0,w+.5,.4,d+.5); // reconciled with rock material
 box(body,0,h/2,0,w,h,d);
 const front=d/2+.07,back=-d/2-.04;
 for(let yy=.56;yy<h-.10;yy+=.34){box('wooddark',0,yy,front,w,.035,.05);box('woodlight',0,yy+.07,back,w,.023,.025);}
 for(const side of [-1,1]){
  box('wooddark',side*(w/2-.10),h/2,front,.22,h,.23);
  box('wooddark',side*(w/2-.10),h/2,back,.22,h,.23);
  const xx=side*w*.27;
  box('cream',xx,1.65,front+.06,1.13,1.23,.09);box('window',xx,1.65,front+.12,.93,1.03,.08);
  box('wooddark',xx,1.65,front+.17,.065,1.04,.055);box('wooddark',xx,1.65,front+.17,.94,.06,.055);
  box('woodlight',xx,1.05,front+.16,1.21,.11,.28);
 }
 box('wooddark',0,1.25,front,.98,2.5,.17);box('woodlight',0,1.22,front+.12,.76,2.27,.07);box('iron',.27,1.17,front+.18,.09,.09,.08);
 box('roof',0,h+.15,0,w+.56,.28,d+.58);box('wooddark',0,h+.55,front,w+.23,.88,.26);box('cream',0,h+.94,front,w+.36,.15,.35);
 for(let xx=-w/2;xx<w/2;xx+=.42)box('woodlight',xx,h+.55,front+.15,.15,.42,.07);
 signs.push({x:p(0,h+.55,front+.185),yaw,w:w*.81,idx:signIndex});
 // Porch, shed roof, thin columns, weathered water barrels.
 box('wooddark',0,.18,front+1.06,w+.25,.16,2.05);
 box('roof',0,2.98,front+.97,w+.3,.13,2.05);
 for(const side of [-1,1]){box('wooddark',side*(w*.44),1.55,front+1.82,.16,2.75,.16);box('woodlight',side*(w*.44),2.85,front+1.82,.28,.19,.28);}
 const t=p(w*.58,.42,front+.65);b.pole('woodlight',t[0],t[1],t[2],.34,.84,10,.96);for(const h of [-.27,.27])b.pole('iron',t[0],t[1]+h,t[2],.349,.085,10);
}
function signAtlas(B,scene,root,signs,compact){
 const names=['THUNDER MESA','MINING SUPPLY','ASSAY OFFICE','THE GOLDEN NUGGET','BIG THUNDER MOUNTAIN','LOST MINE','LIGHTNING RIDGE','PROSPECTOR’S RUN'];
 const m=makeMat(B,scene,'town signs','#f6dba4',.02,.15),tex=texture(B,scene,'town-lettering',compact?512:1024,compact?256:512,(c,w,h)=>{
  const tw=w/2,th=h/4;
  names.forEach((name,k)=>{let x=(k%2)*tw,y=(k>>1)*th;c.fillStyle='#573a28';c.fillRect(x,y,tw,th);c.strokeStyle='#c59d62';c.lineWidth=th*.055;c.strokeRect(x+th*.08,y+th*.08,tw-th*.16,th*.84);c.fillStyle='#ffe2a8';c.font='bold '+Math.floor(th*.28)+'px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText(name,x+tw/2,y+th/2,tw-th*.22);});
 });if(tex)m.diffuseTexture=tex;m.backFaceCulling=false;
 const p=[],i=[],u=[];for(const s of signs){const [x,y,z]=s.x,c=-Math.cos(s.yaw),sin=-Math.sin(s.yaw),a=p.length/3;for(const [xx,yy] of [[-s.w/2,-.28],[s.w/2,-.28],[s.w/2,.28],[-s.w/2,.28]])p.push(x+xx*c,y+yy,z-xx*sin);i.push(a,a+1,a+2,a,a+2,a+3);const col=s.idx%2,row=s.idx>>1,du=.003,dv=.003;u.push(col*.5+du,1-(row+1)*.25+dv,(col+1)*.5-du,1-(row+1)*.25+dv,(col+1)*.5-du,1-row*.25-dv,col*.5+du,1-row*.25-dv);}
 geometry(B,scene,m,root,'Original painted mining town signs',p,i,u);
}
export function buildThunderScenery(scene,{compact=false}={}){
 const B=globalThis.BABYLON,root=new B.TransformNode('big-thunder-private-scenic-world',scene),materials={};
 for(const [k,v] of Object.entries({...paint,stone:'#9c7256'}))materials[k]=makeMat(B,scene,k,v,k==='rail'||k==='gold'?.24:.065,k==='lamp'?.85:k==='quartzlight'?.30:k==='quartz'?.12:0);
 const terrainMat=makeMat(B,scene,'terrain','#ffffff',.02),rockMat=makeMat(B,scene,'sandstone','#ffffff',.025),tunnelMat=makeMat(B,scene,'mineshaft','#ffffff',.03,.11);
 // Authored micro-detail maps rather than featureless coloured surfaces.
 const dirt=texture(B,scene,'island-gravel-strata',compact?256:512,compact?256:512,(c,w,h)=>{const r=rng(945);c.fillStyle='#ddd2bd';c.fillRect(0,0,w,h);for(let j=0;j<w*h/7;j++){let x=r()*w,y=r()*h,k=.4+r()*3.6;c.fillStyle=r()<.46?'rgba(87,68,41,.20)':'rgba(255,244,214,.25)';c.fillRect(x,y,k,k*.64);}for(let j=0;j<35;j++){let x=r()*w,y=r()*h;c.fillStyle='rgba(120,91,61,.10)';c.beginPath();c.ellipse(x,y,10+r()*22,3+r()*8,r()*TAU,0,TAU);c.fill();}});if(dirt)terrainMat.diffuseTexture=dirt;
 const sandstone=texture(B,scene,'sandstone-sediment-grain',compact?256:512,compact?256:512,(c,w,h)=>{const r=rng(917);c.fillStyle='#e7c4a1';c.fillRect(0,0,w,h);
 for(let j=0;j<w*h/10;j++){c.fillStyle=r()<.5?'rgba(111,48,22,.27)':'rgba(255,226,181,.26)';c.fillRect(r()*w,r()*h,1+r()*3,1+r()*1.5);}
 for(let j=0;j<h;j+=8+r()*18){c.beginPath();c.moveTo(0,j);for(let x=0;x<=w;x+=8)c.lineTo(x,j+Math.sin(x*.09+j)*3+Math.sin(x*.025+j)*3);c.strokeStyle='rgba(107,43,24,.38)';c.lineWidth=.9+r()*2.5;c.stroke();c.translate(0,2);c.strokeStyle='rgba(255,227,177,.34)';c.lineWidth=.7;c.stroke();c.translate(0,-2);}
 for(let k=0;k<45;k++){const x=r()*w,y=r()*h,h1=14+r()*h*.34;c.beginPath();c.moveTo(x,y);c.lineTo(x+8*(r()-.5),y+h1*.3);c.lineTo(x+9*(r()-.5),y+h1*.7);c.lineTo(x+14*(r()-.5),y+h1);c.strokeStyle='rgba(83,30,16,.33)';c.lineWidth=1+r()*2;c.stroke();}
 });if(sandstone){rockMat.diffuseTexture=sandstone;tunnelMat.diffuseTexture=sandstone;}
 for(const key of ['wood','woodlight','wooddark','roof','ochre','teal','red']){const tex=texture(B,scene,key+'-wood-grain',128,128,(c,w,h)=>{const r=rng(62);c.fillStyle='#e0d5bd';c.fillRect(0,0,w,h);for(let j=0;j<85;j++){c.strokeStyle=r()<.5?'rgba(77,48,35,.17)':'rgba(253,235,194,.19)';c.lineWidth=.35+r()*1.1;const y=r()*h;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.3,y+(r()-.5)*7,w*.7,y+(r()-.5)*7,w,y);c.stroke();}});if(tex)materials[key].diffuseTexture=tex;}
 makeTerrain(B,scene,root,terrainMat,compact);
 const water=B.MeshBuilder.CreateGround('Rivers of the Far West lake',{width:295,height:345,subdivisions:1},scene);water.position.set(0,-2.10,-15);water.material=materials.water;water.parent=root;water.isPickable=false;
 const waterTex=texture(B,scene,'lake-reflection',compact?128:256,compact?128:256,(c,w,h)=>{const r=rng(133);c.fillStyle='#91b0a8';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=3){c.fillStyle='rgba(208,226,213,'+(.04+r()*.10)+')';c.fillRect(r()*w,y,w*(.12+r()*.5),1+r()*1.7);}});if(waterTex){waterTex.uScale=12;waterTex.vScale=16;materials.water.diffuseTexture=waterTex;}materials.water.specularColor.set(.27,.34,.36);
 const roadMat=makeMat(B,scene,'mine-course','#e8c29a',.035),roadTex=texture(B,scene,'dust-gravel',compact?256:512,compact?256:512,(c,w,h)=>{const r=rng(812);c.fillStyle='#bc8958';c.fillRect(0,0,w,h);for(let j=0;j<w*h/15;j++){let x=r()*w,y=r()*h,k=1+r()*2;c.fillStyle=r()<.5?'rgba(87,47,22,.34)':'rgba(250,215,157,.32)';c.fillRect(x,y,k,k*.65);}for(const x of [w*.24,w*.76]){let g=c.createLinearGradient(x-w*.08,0,x+w*.08,0);g.addColorStop(0,'#a27a5b00');g.addColorStop(.5,'#87624840');g.addColorStop(1,'#a27a5b00');c.fillStyle=g;c.fillRect(x-w*.08,0,w*.16,h);}});
 if(roadTex)roadMat.diffuseTexture=roadTex;
 trackRibbon(B,scene,root,materials.gravel,'Sculpted track shoulder',-5.10,5.10,-.065,compact?3:2);
 trackRibbon(B,scene,root,roadMat,'Winding 710 metre racing surface',-HALF_WIDTH,HALF_WIDTH,.035,compact?2.65:1.75);
 // Sloped embankment joins the edge shoulder to the excavated island; the
 // bridge/elevated crossovers retain only a short deck side, not a solid wall.
 for(const side of [-1,1]){const p=[],i=[],uv=[],n=Math.ceil(TRACK_LENGTH/(compact?3:2));for(let k=0;k<=n;k++){const s=TRACK_LENGTH*k/n,t=trackAt(s,side*5.08),g=islandY(t.x,t.z),bottom=Math.max(g-.16,t.y-(bridgeAt(s)||t.y-g>2.6?.46:1.48));p.push(t.x,t.y-.04,t.z,t.x+Math.cos(t.yaw)*side*.19,bottom,t.z-Math.sin(t.yaw)*side*.19);uv.push(s/5,1,s/5,0);if(k){const a=(k-1)*2;side>0?i.push(a,a+1,a+2,a+1,a+3,a+2):i.push(a,a+2,a+1,a+1,a+2,a+3);}}geometry(B,scene,materials.gravel,root,'Track embankment '+side,p,i,uv);}

 const b=batcher(B,scene,root,materials,compact),signs=[],rand=rng(6723);
 for(const [lo,hi] of [[.645,.725],[.864,.898]])trackRibbon(B,scene,root,materials.wood,'Timber bridge deck '+lo,-HALF_WIDTH,HALF_WIDTH,.064,compact?2.65:1.75,lo*TRACK_LENGTH,hi*TRACK_LENGTH);
 // Steel rails and sleepers are physical scenery, with unobstructed lanes.
 const rails=[];for(const off of [-3.98,3.98])rails.push(trackRibbon(B,scene,root,materials.rail,'Continuous shoulder rail '+off,off-.045,off+.045,.095,compact?3:1.9));
 // Sections of real mining rail bed, not sleepers covering the whole rally.
 for(const [a,z] of [[0,.12],[.18,.46],[.645,.725],[.81,.898]])for(const off of [-.62,.62])rails.push(trackRibbon(B,scene,root,materials.rail,'Exposed mine rail '+a+' '+off,off-.091,off+.091,.188,compact?3:1.9,a*TRACK_LENGTH,z*TRACK_LENGTH));
 const mineRails=B.Mesh.MergeMeshes(rails,true,true);mineRails.name='Batched exposed mine and shoulder rails';mineRails.material=materials.rail;mineRails.parent=root;mineRails.isPickable=false;
 for(let s=0;s<TRACK_LENGTH;s+=compact?2.65:2.0){const t=trackAt(s);
  const f=s/TRACK_LENGTH;if(bridgeAt(s)||f<.12||f>.18&&f<.46||f>.81&&f<.898)b.box(bridgeAt(s)?'wooddark':'wood',t.x,t.y+.089,t.z,bridgeAt(s)?8.75:2.8,.095,.26,t.yaw,t.pitch,t.bank);
  if(bridgeAt(s)||t.y-islandY(t.x,t.z)>4.0){
   // Heavy wooden deck beneath the entire lane. Supports hug the sides and
   // are suppressed where another elevation of the track passes below.
   b.box('wooddark',t.x,t.y-.19,t.z,10,.36,compact?3.0:2.35,t.yaw,t.pitch,t.bank);
   for(const side of [-1,1]){const a=trackAt(s,side*4.69);b.box('wood',a.x,a.y+.42,a.z,.18,.74,.23,t.yaw);if(Math.floor(s/(compact?2.65:2))%3===0){
     const ground=islandY(a.x,a.z),height=a.y-ground;
     let clear=true;for(const p of pathProbes)if(Math.abs(p.s-s)>14&&Math.hypot(a.x-p.x,a.z-p.z)<5.6&&p.y<a.y-.5&&p.y>ground-1){clear=false;break;}
     if(clear&&height>.7){b.box('stone',a.x,ground+.27,a.z,.84,.55,.84,t.yaw);b.box('wooddark',a.x,ground+height/2,a.z,.49,height,.48,t.yaw);const next=trackAt(s+5.5,side*4.69);const from=[a.x,ground+.30,a.z],to=[next.x,next.y-.55,next.z];if(braceClear(from,to,s))b.rod('woodlight',from,to,.17,5);if(height>3){const ng=islandY(next.x,next.z),from=[a.x,a.y-.55,a.z],to=[next.x,ng+.4,next.z];if(braceClear(from,to,s))b.rod('wooddark',from,to,.14,5);b.box('woodlight',a.x,a.y-1.0,a.z,.68,.20,.68,t.yaw);}}
    }}
  }
  // Short outer barriers, only above the shoulder (clear driving width).
  if(Math.floor(s/23)%3!==1){for(const side of [-1,1]){const a=trackAt(s,side*4.86),q=trackAt(s+(compact?2.65:2),side*4.86);b.rod('wood',[a.x,a.y+.70,a.z],[q.x,q.y+.70,q.z],.095,5);if(Math.round(s*10)%2===0)b.box('wooddark',a.x,a.y+.43,a.z,.15,.84,.16,t.yaw);}}
 }
 // Western painted warning chevrons before particularly tight turns.
 let lastCurve=-100;for(let s=20;s<TRACK_LENGTH-8;s+=4){const a=trackAt(s+5);if(Math.abs(a.curvature)<.067||s-lastCurve<27)continue;lastCurve=s;const side=a.curvature>0?-1:1,t=trackAt(s,side*5.25);b.box('wooddark',t.x,t.y+.65,t.z,.16,1.3,.17,t.yaw);b.box('black',t.x,t.y+1.42,t.z,.98,.62,.12,t.yaw);const c=Math.cos(t.yaw),v=Math.sin(t.yaw),pt=(x,y)=>[t.x+x*c-v*.076,t.y+y,t.z-x*v-Math.cos(t.yaw)*.076];const d=a.curvature>0?1:-1;b.rod('cream',pt(-d*.23,1.64),pt(d*.25,1.42),.052,5);b.rod('cream',pt(d*.25,1.42),pt(-d*.23,1.20),.052,5);}
 // Warm gold and copper strip markers, each indicates a server-validated
 // optional boost lane. The actual physics is independent of render state.
 for(const {s,lane} of BOOSTS){for(let j=-2;j<=2;j++){const t=trackAt(s+j*.55,lane);b.box('gold',t.x,t.y+.135,t.z,2.4,.075,.36,t.yaw,t.pitch,t.bank);b.box('lamp',t.x,t.y+.184,t.z,1.7,.025,.11,t.yaw,t.pitch,t.bank);}}
 // Sculpted rock cliffs / hoodoos with strata, clear of the whole road.
 const specs=[];
 for(let z=-121;z<103;z+=12)for(let x=-78;x<79;x+=12){const xx=x+(rand()-.5)*6,zz=z+(rand()-.5)*6,rr=2.3+rand()*5.4,ground=islandY(xx,zz);
  if(ground<-1.5||separation(xx,zz)<rr+6.5||rand()<.22)continue;
  const h=4.5+rand()*11+(ground>12?5:0);specs.push([xx,zz,ground-.6,rr,rr*(.65+rand()*.55),h,Math.floor(rand()*100)]);
 }
 // The tall silhouette on the north/east ridge is made from overlapping
 // tapered rock spires. Placement keeps each racing lane and sightline open.
 for(const [x,z,r,h] of [[70,73,7,26],[73,20,7,30],[-41,57,7,28],[-42,18,6.5,25],[4,43,6.5,23],[9,20,6.8,24],[-5,-29,5,19],[-71,-56,7,19],[63,-81,6,18]])if(separation(x,z)>r+6)specs.push([x,z,islandY(x,z)-1,r,r*.75,h,Math.floor(rand()*100)]);
 // A single dominant, clustered mountain silhouette is characteristic of
 // the Paris island. Original massif layout, not a traced attraction model.
 for(const [x,z,rx,rz,h,seed] of [[17,43,16,14,13,12],[16,44,7.2,7.5,32,5],[10,40,6.1,6.3,26,9],[22,47,6.9,5.8,24,7],[25,39,8.2,6.7,17,2],[11,51,6.6,7.2,19,4],[19,35,5.7,5.8,21,8]])if(separation(x,z)>Math.max(rx,rz)+6)specs.push([x,z,islandY(x,z)-1,rx,rz,h,seed]);
 // Distant sandstone ridges beyond the river prevent empty horizon on
 // the high mountain course. They are scenery only, not playable paths.
 for(const [x,z,rx,rz,h,seed] of [[-108,-30,17,25,22,3],[-119,35,19,25,24,9],[-90,101,22,17,26,13],[-28,128,23,18,27,11],[37,126,24,20,23,4],[105,82,25,20,26,7],[120,12,23,25,20,8],[108,-56,23,25,21,6],[89,-121,24,16,18,10],[-94,-128,22,18,15,5]])specs.push([x,z,-2.6,rx,rz,h,seed]);
 // Small layered side boulders and larger both-sided canyon walls.
 for(let s=65;s<TRACK_LENGTH*.635;s+=compact?14:10){for(const side of [-1,1]){const a=trackAt(s,side*(8.5+rand()*3)),r=1.8+rand()*2.4;if(separation(a.x,a.z)<r+5.0||tunnelAt(s))continue;const ground=islandY(a.x,a.z);specs.push([a.x,a.z,ground-.5,r,r*(.75+rand()*.3),Math.max(4.3,Math.min(21,a.y-ground+2+rand()*6)),Math.floor(rand()*100)]);}}
 // Immersive near sandstone walls with a continuous bluff rhythm on
 // Copper Canyon and the mine approaches. A smaller radius check against
 // the entire track excludes overpasses and neighbouring race segments.
 for(const [start,end,sg] of [[.085,.17,1],[.13,.24,-1],[.23,.31,1],[.355,.417,1],[.45,.52,-1],[.52,.60,1],[.79,.85,-1]]){
  for(let s=start*TRACK_LENGTH;s<end*TRACK_LENGTH;s+=compact?9.5:8.9){
   const t=trackAt(s,sg*(8.1+rand()*2.4)),r=2.4+rand()*1.8,r2=r*(.80+rand()*.24),g=islandY(t.x,t.z);
   if(separation(t.x,t.z)<Math.max(r,r2)*1.16+HALF_WIDTH+.75)continue;
   const base=Math.min(g,t.y-.45),height=Math.max(8,t.y-base+6.5+rand()*9);
   specs.push([t.x,t.z,base-.5,r,r2,height,Math.floor(rand()*130)]);
   const q=trackAt(s,sg*(10.4+rand()*2));const r3=3.2+rand()*2.3;
   if(separation(q.x,q.z)>r3*1.16+HALF_WIDTH+.75)specs.push([q.x,q.z,Math.min(g,q.y-1),r3,r3*.85,height+4.5+rand()*5,Math.floor(rand()*110)]);
  }
 }
 // Recognisable boulder and angular shale ledges just outside each bend;
 // lower foreground objects create actual motion parallax at racing speed.
 for(let s=12;s<TRACK_LENGTH;s+=compact?6.5:5.3){if(tunnelAt(s)||bridgeAt(s))continue;const sg=rand()<.5?-1:1,t=trackAt(s,sg*(6.6+rand()*1.1)),r=.65+rand()*.95;
  if(separation(t.x,t.z)>r*1.3+HALF_WIDTH+.65){const y=Math.min(islandY(t.x,t.z),t.y-.2);specs.push([t.x,t.z,y-.18,r,r*.66,.75+rand()*2.6,Math.floor(rand()*110)]);}
 }
 rockStack(B,scene,root,rockMat,specs,compact);
 for(const [start,end] of [[.318,.358],[.419,.451]])tunnelGeometry(B,scene,root,tunnelMat,b,start*TRACK_LENGTH,end*TRACK_LENGTH,compact);
 // Flora: desert sage, prickly pear and twisted pines around the mountain,
 // not a perfectly repeated forest. No foliage on the driving path.
 for(let j=0;j<(compact?155:290);j++){let x=(rand()-.5)*164,z=(rand()-.5)*240-18,y=islandY(x,z);if(y<-.5||separation(x,z)<6.3)continue;
  if(rand()<.32){const h=2.2+rand()*3.5;b.pole('wooddark',x,y+h*.39,z,.15,h*.78,6,.72);for(let k=0;k<3;k++)b.pole(k%2?'leaf':'pine',x,y+h*.46+k*h*.19,z,(h*.25)*(1-k*.21),h*.45,7,.05);}
  else if(rand()<.35){const h=.9+rand()*1.3;b.pole('cactus',x,y+h/2,z,.19,h,7,.77);for(const sg of [-1,1]){b.rod('cactus',[x,y+h*.56,z],[x+sg*.34,y+h*.61,z],.11,7);b.pole('cactus',x+sg*.34,y+h*.77,z,.11,h*.35,7,.67);}}
  else for(let k=0;k<3;k++)b.sphere(k%2?'sage':'leaf',x+(rand()-.5)*.9,y+.18+rand()*.18,z+(rand()-.5)*.75,.5+rand()*.5,.38+rand()*.48,.5+rand()*.5);
 }
 // Lush tree groves near the lake shore balance red sandstone and mining
 // timbers, as on the real Paris island, without a desktop shadow-map cost.
 for(let j=0;j<(compact?64:122);j++){const a=rand()*TAU,rad=.80+rand()*.23,x=Math.cos(a)*82*rad,z=-20+Math.sin(a)*123*rad,y=islandY(x,z);if(y<-.1||separation(x,z)<6.4)continue;
  const h=2.5+rand()*4,r=.85+rand()*.85;b.pole('wooddark',x,y+h*.37,z,.15,h*.74,7,.69);
  for(let k=0;k<5;k++){const th=TAU*k/5;let xx=x+Math.cos(th)*r*.53,zz=z+Math.sin(th)*r*.53;b.rod('woodlight',[x,y+h*.53,z],[xx,y+h*.74,zz],.075,5);b.sphere(k%2?'pine':'leaf',xx,y+h*.77+rand()*.5,zz,r*1.47,r*1.4,r*1.6);}
  b.sphere('sage',x,y+h*.96,z,r*1.3,r*1.35,r*1.3);
  for(let k=0;k<3;k++)b.sphere(k%2?'sage':'leaf',x+(rand()-.5)*2.7,y+.26,z+(rand()-.5)*2.7,.8+rand()*.5,.52+rand()*.45,.8+rand()*.5);
 }
 // Weathered ore-processing mill perched against the dominant massif:
 // pitched roof, timber braces, loading chute and ladder details.
 const millX=30,millZ=39,millY=islandY(millX,millZ);
 if(separation(millX,millZ)>13){for(const a of [-1,1])for(const c of [-1,1]){const x=millX+a*3.2,z=millZ+c*2.8;b.box('wooddark',x,millY+3.7,z,.42,7.4,.42);b.rod('woodlight',[x,millY+.35,z],[millX-a*3.2,millY+6.6,z],.16,6);}
  b.box('wooddark',millX,millY+6.8,millZ,7.1,3.1,6.4);b.box('woodlight',millX,millY+5.1,millZ,7.55,.30,6.75);
  for(const side of [-1,1]){b.box('red',millX+side*1.83,millY+8.9,millZ,4.2,.21,7.1,0,0,side*-.44);for(let z=millZ-3.3;z<millZ+3.3;z+=.46)b.box('roof',millX+side*1.83,millY+9.03,z,4.12,.065,.045,0,0,side*-.44);b.box('cream',millX+side*2.05,millY+6.9,millZ-3.23,1.15,1.24,.12);b.box('window',millX+side*2.05,millY+6.9,millZ-3.31,.95,1.04,.08);}
  b.box('woodlight',millX,millY+6.1,millZ-3.43,2.05,.14,.28);b.rod('wooddark',[millX+2.4,millY+5.1,millZ+3],[millX+5.9,millY+1.3,millZ+7.2],.19,6);b.rod('wooddark',[millX+3.2,millY+5.1,millZ+3],[millX+6.7,millY+1.3,millZ+7.2],.19,6);
  for(let k=0;k<10;k++){const q=k/10;b.rod('woodlight',[millX+2.4+q*3.5,millY+5.1-q*3.8,millZ+3+q*4.2],[millX+3.2+q*3.5,millY+5.1-q*3.8,millZ+3+q*4.2],.085,5);}
 }
 // Mining settlement frontages arranged around the town approach.
 const houses=[[-12,-64,6.8,5.7,4.1,Math.PI/2,'ochre',0],[13,-59,7.4,5.8,4.3,-Math.PI/2,'teal',1],[-14,-43,7.8,6,4.0,Math.PI/2,'red',2],[15,-37,8.6,6.8,4.5,-Math.PI/2,'woodlight',3],[-15,-20,6.4,5.5,3.8,Math.PI/2,'ochre',4]];
 for(const [x,z,w,d,h,yaw,body,idx] of houses)if(separation(x,z)>d*.5+6.2)house(b,x,z,Math.max(.1,islandY(x,z)),w,d,h,yaw,body,idx,signs);
 // Staged roadside props make the mine settlement feel inhabited.
 for(const [x,z] of [[-8,-65],[9,-50],[-8,-38],[10,-27],[-9,-18],[18,-48],[-18,-58]]){
  if(separation(x,z)<6.0)continue;const y=islandY(x,z);
  for(let j=0;j<3;j++){const a=x+j*.62;b.box('woodlight',a,y+.36,z,.62,.70,.62);for(const sg of [-1,1])b.box('wooddark',a+sg*.23,y+.36,z+.325,.08,.70,.06);b.box('wooddark',a,y+.36,z+.335,.65,.07,.055);}
  b.pole('woodlight',x-.7,y+.38,z+.65,.32,.76,10);for(const h of [.14,.62])b.pole('iron',x-.7,y+h,z+.65,.335,.065,10);
  b.pole('wooddark',x-1.3,y+1.5,z-.5,.10,3,8);b.box('iron',x-1.3,y+2.94,z-.5,.30,.16,.30);b.sphere('lamp',x-1.3,y+2.69,z-.5,.26,.35,.26);
 }
 // Iconic mining water tower and ore derrick, safely outside the track.
 for(const [x,z] of [[-19,-82],[21,-29]])if(separation(x,z)>7){const y=islandY(x,z);for(const a of [-1,1])for(const c of [-1,1]){const xx=x+a*1.6,zz=z+c*1.6;b.box('wooddark',xx,y+3.1,zz,.31,6.2,.31);b.rod('woodlight',[xx,y+.3,zz],[x-a*1.6,y+5.8,zz],.12,5);}b.box('wooddark',x,y+6.1,z,3.8,.38,3.8);b.pole('woodlight',x,y+7.55,z,1.78,2.6,16);for(const h of [6.42,7.52,8.68])b.pole('iron',x,y+h,z,1.82,.11,16);b.pole('roof',x,y+9.05,z,2.0,.59,16,.12);}
 // Ore chute at the first mine mouth, with carved sandstone portal frame.
 for(const f of [.318,.419]){const s=f*TRACK_LENGTH;for(const side of [-1,1]){const t=trackAt(s,side*5.75);b.box('wooddark',t.x,t.y+2.1,t.z,.52,4.2,.55,t.yaw);b.box('woodlight',t.x,t.y+4.2,t.z,.70,.21,.70,t.yaw);}const t=trackAt(s);b.box('wooddark',t.x,t.y+7.13,t.z,10.9,.45,.48,t.yaw);}
 // Old mine equipment and ore skips give each straight a distinct
 // moving foreground silhouette while staying outside the driving width.
 for(const [f,side] of [[.11,-1],[.20,1],[.29,-1],[.37,1],[.48,1],[.58,-1],[.74,1],[.84,-1],[.94,1]]){
  const s=f*TRACK_LENGTH,t=trackAt(s,side*6.3);if(separation(t.x,t.z)<5.7||bridgeAt(s)||tunnelAt(s))continue;
  const y=Math.min(t.y,islandY(t.x,t.z)),yaw=t.yaw;
  b.box('wooddark',t.x,y+.37,t.z,1.3,.68,1.15,yaw);b.box('woodlight',t.x,y+.73,t.z,1.42,.09,1.25,yaw);
  for(const sg of [-1,1]){b.box('iron',t.x+Math.cos(yaw)*sg*.47,y+.43,t.z-Math.sin(yaw)*sg*.47,.12,.66,1.21,yaw);}
  b.pole('wooddark',t.x+Math.cos(yaw)*side*1.25,y+1.75,t.z-Math.sin(yaw)*side*1.25,.13,3.5,7);
  b.sphere('lamp',t.x+Math.cos(yaw)*side*1.25,y+3.37,t.z-Math.sin(yaw)*side*1.25,.38,.46,.38);
 }
 // Lake landmark: original nineteenth-century river excursion boat,
 // distant white saloon, sidewheel and smokestacks. Readable at speed
 // without copying any attraction asset or entering the playable route.
 const bx=-23,bz=-146,by=-2.08;
 b.box('wooddark',bx,by+.22,bz,13.6,.65,4.1);b.box('cream',bx,by+.65,bz,13.3,.20,4.25);
 b.box('cream',bx,by+1.65,bz,10.1,1.75,3.25);
 for(let x=bx-4.25;x<=bx+4.25;x+=1.2)for(const side of [-1,1]){b.box('window',x,by+1.70,bz+side*1.67,.65,.79,.09);b.box('wooddark',x-.39,by+1.1,bz+side*1.71,.08,1.35,.11);}
 b.box('red',bx,by+2.60,bz,11.2,.17,3.82);b.box('cream',bx,by+3.04,bz,7.8,.72,2.75);
 b.box('wooddark',bx,by+3.43,bz,8.6,.16,3.2);
 for(const x of [bx-2.3,bx+2.3]){b.pole('iron',x,by+4.38,bz,.23,1.8,8);b.pole('woodlight',x,by+5.32,bz,.29,.14,8);}
 for(const side of [-1,1]){const z=bz+side*2.07;b.rod('red',[bx-.85,by+1.40,z-.17],[bx-.85,by+1.40,z+.17],1.1,12);for(let j=0;j<8;j++){const a=j*TAU/8;b.rod('woodlight',[bx-.85,by+1.40,z+side*.2],[bx-.85+Math.cos(a)*.95,by+1.40+Math.sin(a)*.95,z+side*.2],.043,5);}}
 for(let x=bx-6;x<bx+6;x+=.7)for(const side of [-1,1]){const z=bz+side*2.10;b.box('cream',x,by+1.01,z,.063,.56,.062);b.rod('cream',[x,by+1.27,z],[x+.7,by+1.27,z],.035,5);}
 // Pine fringe on the south shore at the far edge of the island.
 for(const [x,z,h] of [[-62,-132,7],[-54,-134,6],[-66,-126,8],[-76,-119,6.2],[7,-136,5.1],[17,-137,6],[-8,-139,6.5],[-46,-137,7.2]]){
  if(separation(x,z)<8)continue;const y=Math.max(-1.9,islandY(x,z));
  b.sphere('stone',x,y+.12,z,4.4,.8,3.4);b.pole('wooddark',x,y+h*.36,z,.20,h*.72,7,.76);
  for(let k=0;k<3;k++)b.pole(k%2?'leaf':'pine',x,y+h*(.39+k*.19),z,h*(.26-k*.048),h*.47,8,.08);
 }
 // Start/finish gate, pennants, station board, mine-company lamps.
 const gate=trackAt(0);for(const side of [-1,1]){const t=trackAt(0,side*5.2);b.box('wooddark',t.x,t.y+3.0,t.z,.54,6,.52,gate.yaw);b.box('woodlight',t.x,t.y+5.72,t.z,.69,.18,.69,gate.yaw);b.sphere('lamp',t.x,t.y+4.8,t.z,.41,.54,.42);}
 b.box('wooddark',gate.x,gate.y+5.9,gate.z,11.3,.72,.58,gate.yaw);b.box('gold',gate.x,gate.y+6.32,gate.z,11.65,.13,.65,gate.yaw);
 signs.push({x:[gate.x-Math.sin(gate.yaw)*.32,gate.y+5.9,gate.z-Math.cos(gate.yaw)*.32],yaw:gate.yaw+Math.PI,w:8.4,idx:4});
 for(let row=0;row<2;row++)for(let k=0;k<10;k++){const t=trackAt(row*.55-.28,-3.96+k*.88);b.box((k+row)%2?'cream':'black',t.x,t.y+.184,t.z,.88,.052,.55,t.yaw,t.pitch,t.bank);}
 // Mine entry name signs and rugged cliff-side details on both approaches.
 for(const [f,idx] of [[.318,5],[.419,6],[.864,7]]){const t=trackAt(f*TRACK_LENGTH,-5.25);b.box('wooddark',t.x,t.y+1.02,t.z,.18,2.04,.18,t.yaw);const a=trackAt(f*TRACK_LENGTH,-5.25);signs.push({x:[a.x,a.y+2.1,a.z],yaw:a.yaw+Math.PI,w:2.9,idx});}
 signAtlas(B,scene,root,signs,compact);
 const stats=b.finish(),counts={parts:root.getChildMeshes().length,vertices:root.getChildMeshes().reduce((n,m)=>n+m.getTotalVertices(),0),triangles:root.getChildMeshes().reduce((n,m)=>n+m.getTotalIndices()/3,0),rockStacks:specs.length,signs:signs.length,tunnels:2,...stats};
 root.metadata={original:true,courseMetres:TRACK_LENGTH,compact,...counts};return {root,materials,counts,water,update(dt){if(waterTex)waterTex.uOffset=(waterTex.uOffset+dt*.012)%1;}};
}
