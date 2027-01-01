// Original, procedural Victorian architecture. Static pieces are assembled
// directly into material-specific vertex buffers, avoiding a mesh per detail.
import {installBespokeAsset} from '../bespoke/assets.js?v=station3';
import {townSquare,bandstand,bandstandSteps,flagGarden,cityHall,hallPorch,hallApproach,townLamps} from './layout.js?v=station-immersion2';
export function buildTownSquare(scene,shadows){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,root=new B.TransformNode('paris-town-square',scene);
 const colors={ivory:'#f5e5cc',cream:'#dfc8a0',gold:'#c0a05d',stone:'#bcad96',stoneDark:'#8e7e6c',brick:'#ad6056',brickDark:'#82473e',green:'#285f52',roof:'#386e60',roofDark:'#274633',slate:'#3b5266',ink:'#283e3d',window:'#527488',dark:'#3b3733',earth:'#64513c',leaf:'#447448',leafLight:'#71934b',red:'#ae3f4b',rose:'#d86d91',yellow:'#efc767',flowerWhite:'#f8e7c3',paveA:'#bc9076',paveB:'#c3a082',paveC:'#ccaa8b',paveD:'#b0846e',paveJoint:'#8e7564'};
 const mats={},townBatches=new Map();let batches=townBatches;
 for(const [k,col] of Object.entries(colors)){const m=mats[k]=new B.StandardMaterial('town-'+k,scene);m.diffuseColor=B.Color3.FromHexString(col);m.specularColor=new B.Color3(.07,.07,.07);if(['gold','green','window'].includes(k)){m.specularColor.set(.26,.26,.26);m.specularPower=50;}if(k==='flowerWhite')m.emissiveColor.set(.16,.13,.07);}
 const unit=B.VertexData.CreateBox({size:1}),cylinders=new Map(),ball=B.VertexData.CreateSphere({diameter:1,segments:5});
 const vv=new V(),nn=new V(),out=new V(),zero=Q.Identity();
 function append(key,src,x,y,z,sx=1,sy=1,sz=1,q=zero){
   if(!batches.has(key))batches.set(key,{p:[],n:[],u:[],i:[]});const b=batches.get(key),start=b.p.length/3;
   const matrix=B.Matrix.FromQuaternionToRef(q,new B.Matrix());
   for(let k=0;k<src.positions.length;k+=3){vv.set(src.positions[k]*sx,src.positions[k+1]*sy,src.positions[k+2]*sz);V.TransformCoordinatesToRef(vv,matrix,out);b.p.push(out.x+x,out.y+y,out.z+z);
    nn.set(src.normals[k]/sx,src.normals[k+1]/sy,src.normals[k+2]/sz);V.TransformNormalToRef(nn,matrix,out);out.normalize();b.n.push(out.x,out.y,out.z);
    b.u.push(src.uvs?.[k/3*2]??0,src.uvs?.[k/3*2+1]??0);
   }for(const i of src.indices)b.i.push(start+i);
 }
 function cylinder(key,x,y,z,r,h,n=12,top=1,yaw=0){
   const ck=n+'/'+top;if(!cylinders.has(ck))cylinders.set(ck,B.VertexData.CreateCylinder({diameterTop:top,diameterBottom:1,height:1,tessellation:n}));
   append(key,cylinders.get(ck),x,y,z,2*r,h,2*r,Q.RotationAxis(B.Axis.Y,yaw));
 }
 const box=(k,x,y,z,w,h,d,yaw=0)=>append(k,unit,x,y,z,w,h,d,yaw?Q.RotationAxis(B.Axis.Y,yaw):zero);
 const sphere=(k,x,y,z,r,ys=1)=>append(k,ball,x,y,z,2*r,2*r*ys,2*r);
 function rod(k,a,b,r,n=6){
   const A=V.FromArray(a),D=V.FromArray(b).subtract(A),m=A.add(D.scale(.5)),q=Q.FromUnitVectorsToRef(V.Up(),D.normalizeToNew(),new Q());
   const ck=n+'/1';if(!cylinders.has(ck))cylinders.set(ck,B.VertexData.CreateCylinder({height:1,diameter:1,tessellation:n}));
   append(k,cylinders.get(ck),m.x,m.y,m.z,2*r,D.length(),2*r,q);
 }
 function ringRoof(k,x,z,levels,n=8,rot=Math.PI/8){
   // Surface ring stack with hard corners, separate faces for the light-catching shingles.
   const p=[],i=[],uv=[];for(let l=0;l<levels.length-1;l++){const [r0,y0]=levels[l],[r1,y1]=levels[l+1];for(let j=0;j<n;j++){const a=rot+j*Math.PI*2/n,b=a+Math.PI*2/n,s=p.length/3;p.push(r0*Math.cos(a),y0,r0*Math.sin(a),r0*Math.cos(b),y0,r0*Math.sin(b),r1*Math.cos(b),y1,r1*Math.sin(b),r1*Math.cos(a),y1,r1*Math.sin(a));i.push(s,s+1,s+2,s,s+2,s+3);uv.push(0,0,1,0,1,1,0,1);}}
   const normals=[];B.VertexData.ComputeNormals(p,i,normals);append(k,{positions:p,normals,indices:i,uvs:uv},x,0,z);
 }
 function ringTrim(k,x,z,r,y,n=8,rot=Math.PI/8,radius=.035){for(let j=0;j<n;j++){const a=rot+j*2*Math.PI/n,b=a+2*Math.PI/n;rod(k,[x+r*Math.cos(a),y,z+r*Math.sin(a)],[x+r*Math.cos(b),y,z+r*Math.sin(b)],radius);}}
 // Brick street pavers with real varied tones, no new image/font downloads.
 const brickTex=new B.DynamicTexture('town-brick-paving',512,scene,true),cx=brickTex.getContext();
 cx.fillStyle='#bb9580';cx.fillRect(0,0,512,512);for(let j=0;j<32;j++)for(let i=-1;i<16;i++){const hash=Math.abs(Math.sin((j+1)*173.29+(i+2)*53.98));cx.fillStyle=['#ac7d64','#b88a70','#c3947b','#b1836c','#c19a81'][Math.floor(hash*5)];cx.fillRect(i*32+(j%2)*16+1,j*16+1,30,14);cx.fillStyle='rgba(255,236,211,.17)';cx.fillRect(i*32+(j%2)*16+2,j*16+2,28,1);}
 brickTex.update();const pavers=new B.StandardMaterial('town-pavers',scene);pavers.diffuseTexture=brickTex;brickTex.uScale=3;brickTex.vScale=2;pavers.specularColor.set(.04,.04,.04);
 function ground(n,x,z,w,d,material,y=.091){const m=B.MeshBuilder.CreateGround(n,{width:w,height:d},scene);m.parent=root;m.position.set(x,y,z);m.material=material;m.isPickable=false;m.receiveShadows=true;return m;}
 ground('town-square-brick-forecourt',0,townSquare.z,townSquare.halfW*2,townSquare.halfD*2,mats.paveJoint,.115);
 // Continuous staggered brick quads, batched by four subtle tones. Using
 // actual flush planar bricks avoids texture stretching on the wider square
 // and permits a coherent uninterrupted plaza on lower-end mobile builds.
 const brickQuad=B.VertexData.CreateGround({width:1,height:1,subdivisions:1}),W=townSquare.halfW*2,D=townSquare.halfD*2,rows=Math.ceil(D/.43),cols=Math.ceil(W/.86),dz=D/rows,dx=W/cols;
 for(let j=0;j<rows;j++)for(let i=-1;i<=cols;i++){
   const left=-townSquare.halfW+i*dx+(j%2)*dx*.5,right=left+dx,lo=Math.max(left,-townSquare.halfW),hi=Math.min(right,townSquare.halfW);
   if(hi-lo<.04)continue;const z=townSquare.z-townSquare.halfD+(j+.5)*dz,key=['paveA','paveB','paveC','paveD'][Math.abs((i*11+j*17)%4)];
   append(key,brickQuad,(lo+hi)/2,.124,z,hi-lo-.019,1,dz-.019);
 }
 ground('city-hall-side-approach',hallApproach.x,hallApproach.z,hallApproach.halfW*2,hallApproach.halfD*2,pavers,.095);
 ground('city-hall-forecourt',25.2,cityHall.z,4.6,13.15,pavers,.094);
 // Decorative, flush tramway lines curve around the bandstand and flag island.
 for(const s of [-1,1])for(const rail of [-.47,.47]){
   const ps=[[s*(5.9+rail),32.2],[s*(6.2+rail),28],[s*(6.6+rail),bandstand.z],[s*(6.15+rail),bandstand.z-3.75],[s*(5.0+rail),flagGarden.z],[s*(3.6+rail),10.5],[s*(2.9+rail),7]];
   for(let j=0;j<ps.length-1;j++){const a=ps[j],b=ps[j+1],dx=b[0]-a[0],dz=b[1]-a[1];box('stoneDark',(a[0]+b[0])/2,.127,(a[1]+b[1])/2,.048,.026,Math.hypot(dx,dz)+.03,Math.atan2(dx,dz));}
 }
 // Bandstand: octagonal stone plinth, turned spindle columns, decorative
 // fan/scroll spandrels and a two-tier green shake roof under little cupola.
 const gazeboBatches=new Map();batches=gazeboBatches;
 const bz=bandstand.z,rot=Math.PI/8,theta=j=>rot+j*Math.PI/4;
 cylinder('stone',0,.18,bz,bandstand.r,.35,8,1,rot);
 cylinder('cream',0,.39,bz,2.74,.14,8,1,rot);
 cylinder('ivory',0,.50,bz,2.63,.10,8,1,rot);
 for(const step of bandstandSteps)for(let j=0;j<3;j++){
   const side=Math.sign(step.z-bz),z=bz+side*(3.36-j*.30);
   box(j===2?'ivory':'stone',0,.09*(j+1),z,step.halfW*2,.18*(j+1),.44);
 }
 for(let j=0;j<8;j++){
   const a=theta(j),x=2.26*Math.cos(a),z=bz+2.26*Math.sin(a);
   cylinder('cream',x,.63,z,.22,.22,8);cylinder('ivory',x,.86,z,.17,.25,12,.75);
   cylinder('ivory',x,2.29,z,.108,2.68,12,.91);cylinder('cream',x,3.68,z,.17,.19,8);
   cylinder('ivory',x,3.84,z,.25,.17,8);sphere('gold',x,3.69,z,.10);
   const b=theta(j+1),X=2.26*Math.cos(b),Z=bz+2.26*Math.sin(b);
   const dz=Z-z,dx=X-x,cx=(x+X)/2,cz=(z+Z)/2,len=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz);
   box('ivory',cx,3.95,cz,.20,.22,len+.09,yaw);
   // Open filigree sunburst between beam and arch rather than opaque wall.
   for(let k=0;k<7;k++){const t=(k+1)/8,xx=x+dx*t,zz=z+dz*t;rod('ivory',[cx,3.48,cz],[xx,3.86,zz],.031);sphere('cream',xx,3.79,zz,.045);}
   const openings=Math.abs(cx)<.25; // north/south stairs
   if(!openings){
    box('ivory',cx,1.33,cz,.12,.12,len,yaw);box('cream',cx,.64,cz,.11,.12,len,yaw);
    for(let k=1;k<9;k++){const t=k/9,xx=x+dx*t,zz=z+dz*t;cylinder('ivory',xx,.96,zz,.053,.60,8,.74);cylinder('cream',xx,.93,zz,.078,.13,8,.7);}
   }
 }
 ringRoof('roof',0,bz,[[2.86,4.08],[2.74,4.31],[1.56,5.16],[1.04,5.38]],8,rot);
 ringTrim('ivory',0,bz,2.87,4.06,8,rot,.081);ringTrim('cream',0,bz,2.74,4.21,8,rot,.055);
 // Raised roof seam lines and horizontal shingle courses.
 for(let j=0;j<8;j++){const a=theta(j);rod('roofDark',[2.74*Math.cos(a),4.32,bz+2.74*Math.sin(a)],[1.04*Math.cos(a),5.39,bz+1.04*Math.sin(a)],.044);}
 for(let j=1;j<8;j++){const t=j/8;ringTrim('roofDark',0,bz,2.74-1.69*t,4.32+1.04*t,8,rot,.025);}
 cylinder('ivory',0,5.55,bz,1.02,.40,8,1,rot);for(let j=0;j<8;j++){const a=theta(j),x=.89*Math.cos(a),z=bz+.89*Math.sin(a);sphere('window',x,5.57,z,.135,.85);cylinder('cream',x,5.57,z,.045,.35,8);}
 ringRoof('roof',0,bz,[[1.14,5.80],[.94,5.97],[.39,6.55],[.12,6.69]],8,rot);ringTrim('ivory',0,bz,1.14,5.79,8,rot,.06);
 cylinder('gold',0,6.78,bz,.045,.29,8);sphere('gold',0,6.96,bz,.111);
 batches=townBatches;
 // Small dedication garden: elliptic railing and a striped flower border.
 const {x:gx,z:gz,rx,rz}=flagGarden;
 const e=(a,y,r=1)=>[gx+rx*r*Math.cos(a),y,gz+rz*r*Math.sin(a)];
 const dirt=B.VertexData.CreateCylinder({height:1,diameter:1,tessellation:32});append('stone',dirt,gx,.155,gz,rx*2,.16,rz*2);append('earth',dirt,gx,.26,gz,rx*1.87,.08,rz*1.87);
 for(let j=0;j<40;j++){const a=j*Math.PI/20,b=a+Math.PI/20;rod('green',e(a,.92),e(b,.92),.032);rod('green',e(a,.35),e(b,.35),.022);rod('green',e(a,.30),e(a,.924),.020);const q=e(a,.50,.78);sphere(j%3?'leaf':'leafLight',q[0],q[1],q[2],.24,.76);sphere(['red','rose','yellow','flowerWhite'][j%4],q[0],.68,q[2],.103,.65);}
 cylinder('ivory',gx,.47,gz,.40,.34,12);cylinder('gold',gx,.72,gz,.17,.22,12);rod('ivory',[gx,.80,gz],[gx,5.15,gz],.038,10);sphere('gold',gx,5.19,gz,.088);
 box('stoneDark',gx,.70,gz+.58,1.16,.25,.56);box('gold',gx,.846,gz+.58,1.12,.035,.53);
 // City Hall's landmark silhouette: red-brick walls, pale quoins and
 // colonnaded portico, mansard wings and Western Union-inspired clock spire.
 const hx=cityHall.x,hz=cityHall.z,front=hx-cityHall.halfW;
 const hall=(k,u,y,d,w,h,depth)=>box(k,hx-d,y,hz+u,depth,h,w); // local u facade horizontal, positive d faces square
 const facade=(k,u,y,w,h,depth=.12,offset=0)=>hall(k,u,y,cityHall.halfW+offset,w,h,depth);
 hall('stone',0,.17,0,12.2,.32,8.5);hall('ivory',0,1.89,0,12.1,3.52,8.44);
 hall('brick',0,5.22,0,12.02,3.15,8.38);
 hall('cream',0,3.60,0,12.26,.24,8.58);hall('cream',0,6.81,0,12.37,.32,8.68);
 hall('ivory',0,7.03,0,12.51,.18,8.8);
 // Masonry bands and pale quoin strips on front and rear.
 for(const s of [-1,1])for(const u of [-5.68,5.68])for(let j=0;j<9;j++)hall('cream',u,3.83+j*.33,s*(cityHall.halfW-.025),.37,j%2?.23:.30,.14);
 for(const u of [-4.55,-2.30,0,2.30,4.55]){facade('dark',u,1.72,1.30,2.24,.075,.046);facade('stone',u,2.87,1.42,.18,.16,.091);facade('cream',u-.73,1.73,.15,2.22,.21,.11);facade('cream',u+.73,1.73,.15,2.22,.21,.11);}
 const archWindow=(u,y)=>{
   facade('cream',u,y,1.37,1.93,.18,.08);facade('window',u,y,1.04,1.58,.075,.192);
   facade('dark',u,y,.060,1.58,.075,.239);facade('dark',u,y+.14,1.04,.058,.075,.239);
   const r=.65;for(let k=0;k<12;k++){const a=k*Math.PI/12,b=(k+1)*Math.PI/12;rod('ivory',[front-.22,y+.84+r*Math.sin(a),hz+u+r*Math.cos(a)],[front-.22,y+.84+r*Math.sin(b),hz+u+r*Math.cos(b)],.057);}
   facade('cream',u,y-.96,1.55,.18,.29,.15);
 };
 for(const u of [-4.5,-2.42,0,2.42,4.5])archWindow(u,5.23);
 // Portico projects only into its matching raised collision footprint.
 hall('stone',0,.18,cityHall.halfW+.51,hallPorch.halfD*2,.32,1.20);
 hall('ivory',0,3.12,cityHall.halfW+.54,6.20,.26,1.12);
 hall('cream',0,3.32,cityHall.halfW+.56,6.28,.16,1.13);
 for(const u of [-2.7,-.92,.92,2.7]){
   const x=front-.85;box('stone',x,.38,hz+u,.48,.35,.47);
   cylinder('ivory',x,1.72,hz+u,.16,2.39,12,.94);cylinder('cream',x,2.91,hz+u,.24,.23,8);
 }
 // Triangular pediment and Classical upper pilasters.
 for(const u of [-1.57,1.57]){facade('ivory',u,5.50,.27,2.48,.31,.12);facade('gold',u,6.71,.42,.16,.34,.12);}
 const tri=(k,x,a,b,c,d=.12)=>{const p=[x,a[0],hz+a[1],x,b[0],hz+b[1],x,c[0],hz+c[1],x+d,a[0],hz+a[1],x+d,b[0],hz+b[1],x+d,c[0],hz+c[1]],i=[0,1,2,5,4,3,0,3,4,0,4,1,1,4,5,1,5,2,2,5,3,2,3,0],n=[];B.VertexData.ComputeNormals(p,i,n);append(k,{positions:p,normals:n,indices:i},0,0,0);};
 tri('ivory',front-.24,[6.92,-2.37],[8.06,0],[6.92,2.37],.29);
 rod('gold',[front-.30,6.94,hz-2.37],[front-.30,8.08,hz],.057);rod('gold',[front-.30,8.08,hz],[front-.30,6.94,hz+2.37],.057);
 // Rectangular hipped roof rings, mansard slope and upper ridge.
 function hipRoof(key,cx,cz,w,d,bot,mid,top){
   const levels=[[w/2,d/2,bot],[w*.42,d*.42,mid],[w*.29,d*.29,top]],p=[],ix=[];
   for(let l=0;l<2;l++){const [a,b,y]=levels[l],[c,e,Y]=levels[l+1];const lower=[[-a,-b],[a,-b],[a,b],[-a,b]],upper=[[-c,-e],[c,-e],[c,e],[-c,e]];for(let j=0;j<4;j++){const k=(j+1)%4,s=p.length/3;p.push(cx+lower[j][0],y,cz+lower[j][1],cx+lower[k][0],y,cz+lower[k][1],cx+upper[k][0],Y,cz+upper[k][1],cx+upper[j][0],Y,cz+upper[j][1]);ix.push(s,s+1,s+2,s,s+2,s+3);}}
   const n=[];B.VertexData.ComputeNormals(p,ix,n);append(key,{positions:p,normals:n,indices:ix},0,0,0);
   box('slate',cx,top,cz,w*.58,.12,d*.58);
 }
 hipRoof('slate',hx,hz,8.76,12.50,7.11,8.50,8.85);
 for(const u of [-4.4,4.4]){hall('cream',u,7.36,2.70,2.20,.25,2.15);hipRoof('slate',hx-2.70,hz+u,2.2,2.3,7.49,8.72,8.89);facade('ivory',u,8.07,.69,1.07,.29,-.87);facade('window',u,8.05,.46,.73,.07,-.68);sphere('gold',hx-2.70,9.03,hz+u,.10);}
 // Layered ornate centre clock tower plus steep slate spire and finial.
 const tx=hx-.70;
 for(const [Y,W,H,D,k] of [[8.62,2.66,.43,2.55,'cream'],[9.10,2.27,.64,2.27,'ivory'],[9.49,2.65,.17,2.65,'gold'],[10.33,2.36,1.49,2.36,'ivory'],[11.14,2.68,.17,2.68,'cream'],[11.31,2.50,.17,2.50,'gold']])box(k,tx,Y,hz,W,H,D);
 for(const s of [-1,1])for(const e of [-1,1])box('cream',tx+s*1.08,10.33,hz+e*1.08,.26,1.55,.26);
 ringRoof('slate',tx,hz,[[1.62,11.42],[1.25,11.81],[.33,14.10],[.18,14.34]],4,Math.PI/4);
 ringTrim('gold',tx,hz,1.64,11.43,4,Math.PI/4,.048);rod('gold',[tx,14.25,hz],[tx,14.82,hz],.034);sphere('gold',tx,14.81,hz,.105);
 // Sign and analogue clock faces painted from scratch on two tiny canvases.
 function canvasMaterial(name,w,h,draw){const t=new B.DynamicTexture(name,{width:w,height:h},scene,true),c=t.getContext();draw(c,w,h);t.update();const m=new B.StandardMaterial(name+'-mat',scene);m.diffuseTexture=t;m.specularColor.set(.06,.06,.06);m.backFaceCulling=false;return m;}
 function plane(n,x,y,z,w,h,yaw,m){const p=B.MeshBuilder.CreatePlane(n,{width:w,height:h},scene);p.position.set(x,y,z);p.rotation.y=yaw;p.material=m;p.parent=root;p.isPickable=false;}
 const sign=canvasMaterial('city-hall-name',512,144,(c,w,h)=>{c.fillStyle='#7d3435';c.fillRect(0,0,w,h);c.strokeStyle='#e2bf72';c.lineWidth=6;c.strokeRect(6,6,w-12,h-12);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff0ce';c.font='bold 29px Georgia';c.fillText('DISNEYLAND',w/2,37);c.font='bold 57px Georgia';c.fillText('CITY HALL',w/2,92);});
 plane('city-hall-portal-sign',front-1.12,3.29,hz,3.9,.94,Math.PI/2,sign);
 const clock=canvasMaterial('city-hall-timepiece',256,256,(c,w,h)=>{c.fillStyle='#e8d8ae';c.fillRect(0,0,w,h);c.strokeStyle='#9e7b41';c.lineWidth=8;c.beginPath();c.arc(128,128,117,0,Math.PI*2);c.stroke();c.fillStyle='#3b3932';c.textAlign='center';c.textBaseline='middle';c.font='bold 26px Georgia';for(let i=0;i<12;i++){const a=i*Math.PI/6-Math.PI/2;c.fillText(String(i||12),128+89*Math.cos(a),128+89*Math.sin(a));}c.lineWidth=7;c.strokeStyle='#3b3932';c.beginPath();c.moveTo(128,128);c.lineTo(128,64);c.moveTo(128,128);c.lineTo(170,148);c.stroke();});
 plane('city-hall-clock-front',tx-1.193,10.35,hz,1.24,1.24,Math.PI/2,clock);plane('city-hall-clock-station-side',tx,10.35,hz+1.193,1.24,1.24,Math.PI,clock);
 // Victorian public street lights kept outside the walking route.
 const lampBatches=new Map();batches=lampBatches;
 for(const l of townLamps){cylinder('stone',l.x,.17,l.z,.24,.30,12);cylinder('green',l.x,.57,l.z,.115,.74,10,.74);cylinder('green',l.x,1.98,l.z,.057,2.22,10);cylinder('gold',l.x,3.14,l.z,.12,.12,8);sphere('flowerWhite',l.x,3.40,l.z,.22,1.10);cylinder('green',l.x,3.66,l.z,.105,.16,8,.15);}
 // Assign one render mesh per shared material; collision layout retained by
 // the world update and independent of decorative roof/shadow triangles.
 function mergeBatches(batchMap,prefix){const result=[];for(const [k,b] of batchMap){const v=new B.VertexData();v.positions=b.p;v.normals=b.n;v.uvs=b.u;v.indices=b.i;const mesh=new B.Mesh(prefix+k+'-batch',scene);v.applyToMesh(mesh);mesh.material=mats[k];mesh.parent=root;mesh.isPickable=false;mesh.receiveShadows=true;if(shadows&&['ivory','cream','slate','roof','brick','green','stone'].includes(k))shadows.addShadowCaster(mesh);result.push(mesh);}return result;}
 mergeBatches(townBatches,'town-');
 const oldGazebo=mergeBatches(gazeboBatches,'town-bandstand-fallback-'),oldLamps=mergeBatches(lampBatches,'town-lamp-fallback-');
 installBespokeAsset(scene,root,'bandstand',[{x:bandstand.x,z:bandstand.z}],oldGazebo,shadows);
 installBespokeAsset(scene,root,'lantern',townLamps.map(l=>({...l,scale:[.84,.96,.84]})),oldLamps,shadows);
 root.metadata={authored:true,bandstand:true,cityHall:true,walkableSquare:true,staticBatches:townBatches.size+gazeboBatches.size+lampBatches.size};
 return root;
}
