import {mountNightCastle,preloadNightCastle} from "./castle-night-loader.js?v=1";
export {preloadNightCastle};
// Original live night-park scenery for Castle Fireworks. No external models,
// photographs or music. Low-poly static meshes are batched by paint pigment;
// the particle input layer remains the original deterministic 2D game.
export const SHOW_VISTAS=Object.freeze([
 {name:'Fantasyland · Castle court',pos:[10,6,25],aim:[10,12,44]},
 {name:'Adventureland · Western terrace',pos:[-27,10,8],aim:[9,16,40]},
 {name:'Discoveryland · Observatory',pos:[-20,10,22],aim:[16,16,49]},
 {name:'Frontierland · Mountain overlook',pos:[34,12,14],aim:[7,17,40]},
 {name:'Grand finale · Castle balcony',pos:[0,9,-14],aim:[0,19,44]}
]);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function createFireworksShowScene(canvas,{B=globalThis.BABYLON,compact=false,reducedMotion=false}={}){
 if(!B||!canvas)throw Error('Night scene requires Babylon');
 const V=B.Vector3,Q=B.Quaternion,engine=new B.Engine(canvas,false,{preserveDrawingBuffer:false,stencil:false,adaptToDeviceRatio:false,alpha:false,disableWebGL2Support:false});
 engine.setHardwareScalingLevel(compact?1.55:1.15);const scene=new B.Scene(engine);scene.clearColor=new B.Color4(.016,.028,.065,1);scene.ambientColor=new B.Color3(.18,.20,.32);scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogDensity=.007;scene.fogColor=new B.Color3(.085,.09,.18);
 const cam=new B.FreeCamera('fireworks-night-camera',new V(...SHOW_VISTAS[0].pos),scene);cam.minZ=.08;cam.maxZ=240;cam.fov=.87;cam.setTarget(new V(...SHOW_VISTAS[0].aim));scene.activeCamera=cam;
 const colors={stone:'#8c8797',stoneDark:'#3d3b52',cream:'#dbb5a1',pink:'#c58a9d',pinkDark:'#8c557c',roofBlue:'#284c76',roofGold:'#9a7544',slate:'#29405e',gold:'#b69757',lightGold:'#f6da9b',glass:'#ffd7a4',glassBlue:'#b7cbf3',dark:'#182138',wall:'#5d4a61',brick:'#8d6674',olive:'#162f23',leaf:'#25452b',leafLight:'#365535',grass:'#142a2b',mount:'#4b375f',mountLight:'#765083',mountDark:'#342d4b',wood:'#5d425a',carousel:'#b87685',carouselCream:'#c5afb2',metal:'#513f67',path:'#535164',plaster:'#a68d98',violet:'#6e558e',water:'#172c4a'};
 const materials={};for(const [k,hex] of Object.entries(colors)){const m=materials[k]=new B.StandardMaterial('fw-night-'+k,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(.055,.055,.075);m.specularPower=28;if(['glass','glassBlue','lightGold'].includes(k)){m.emissiveColor=m.diffuseColor.scale(k==='lightGold'?1.0:.8);m.disableLighting=true;}if(k==='gold'||k==='roofGold'){m.specularColor.set(.25,.22,.16);m.specularPower=36;}}
 // Low-memory stone finish, shared by all near balcony stone parts.
 const grain=new B.DynamicTexture('fw-original-stone-grain',{width:128,height:128},scene,false),g=grain.getContext();g.fillStyle='#a7a2b0';g.fillRect(0,0,128,128);let rs=58219;function rnd(){rs=Math.imul(1664525,rs)+1013904223>>>0;return rs/4294967296;}
 for(let i=0;i<2100;i++){let c=135+Math.floor(rnd()*76);g.fillStyle=`rgb(${c},${c-3},${c+4})`;g.globalAlpha=.22+rnd()*.15;g.fillRect(rnd()*128,rnd()*128,1+rnd()*2,1+rnd()*2);}g.globalAlpha=1;grain.update(false);materials.stone.diffuseTexture=grain;materials.stoneDark.diffuseTexture=grain;
 // Static primitive vertex-data batch, with exact rotated normals.
 const unitBox=B.VertexData.CreateBox({size:1}),unitSphere=B.VertexData.CreateSphere({diameter:1,segments:compact?4:7}),cylCache=new Map();const vv=new V(),nn=new V(),out=new V(),rot=new B.Matrix(),identity=Q.Identity();
 function unitCylinder(n,top){const key=n+':'+top;if(!cylCache.has(key))cylCache.set(key,B.VertexData.CreateCylinder({height:1,diameterBottom:1,diameterTop:top,tessellation:n}));return cylCache.get(key);}
 function group(root){const data=new Map();function append(k,src,x,y,z,sx,sy,sz,q=identity){if(!data.has(k))data.set(k,{p:[],n:[],u:[],i:[]});const b=data.get(k),base=b.p.length/3;B.Matrix.FromQuaternionToRef(q,rot);for(let i=0;i<src.positions.length;i+=3){vv.set(src.positions[i]*sx,src.positions[i+1]*sy,src.positions[i+2]*sz);V.TransformCoordinatesToRef(vv,rot,out);b.p.push(out.x+x,out.y+y,out.z+z);nn.set(src.normals[i]/sx,src.normals[i+1]/sy,src.normals[i+2]/sz);V.TransformNormalToRef(nn,rot,out);out.normalize();b.n.push(out.x,out.y,out.z);b.u.push(src.uvs?.[i/3*2]??0,src.uvs?.[i/3*2+1]??0);}for(const i of src.indices)b.i.push(base+i);}
 const box=(k,x,y,z,w,h,d,yaw=0)=>append(k,unitBox,x,y,z,w,h,d,yaw?Q.RotationAxis(B.Axis.Y,yaw):identity);
 const ell=(k,x,y,z,w,h,d)=>append(k,unitSphere,x,y,z,w,h,d);
 const tube=(k,x,y,z,r,h,n=10,top=1)=>append(k,unitCylinder(n,top),x,y,z,2*r,h,2*r);
 function rod(k,a,b,r=.08,n=7){const p=new V(...a),q=new V(...b),d=q.subtract(p),len=d.length();if(len<.001)return;const mid=p.add(q).scale(.5),quat=Q.FromUnitVectorsToRef(B.Axis.Y,d.normalize(),new Q());append(k,unitCylinder(n,1),mid.x,mid.y,mid.z,r*2,len,r*2,quat);}
 function wedge(k,points,depth=.28,z=0){const p=[],ix=[],n=[],uv=[];for(const zz of [z-depth/2,z+depth/2])for(const [x,y] of points){p.push(x,y,zz);uv.push(x*.3,y*.3);}ix.push(0,2,1,0,3,2,4,5,6,4,6,7);for(let i=0;i<4;i++){const j=(i+1)%4;ix.push(i,j,j+4,i,j+4,i+4);}B.VertexData.ComputeNormals(p,ix,n);append(k,{positions:p,normals:n,uvs:uv,indices:ix},0,0,0,1,1,1);}
 function roof(k,x,y,z,w,h,d){const p=[x-w/2,y,z-d/2,x+w/2,y,z-d/2,x,y+h,z-d/2,x-w/2,y,z+d/2,x+w/2,y,z+d/2,x,y+h,z+d/2],ix=[0,1,2,3,5,4,0,2,5,0,5,3,1,4,5,1,5,2,0,3,4,0,4,1],n=[],uv=[0,0,1,0,.5,1,0,0,1,0,.5,1];B.VertexData.ComputeNormals(p,ix,n);append(k,{positions:p,normals:n,uvs:uv,indices:ix},0,0,0,1,1,1);}
 function finish(){let vertices=0,triangles=0;for(const [k,b] of data){const m=new B.Mesh('fw-night-'+root.name+'-'+k,scene),vd=new B.VertexData();vd.positions=b.p;vd.normals=b.n;vd.uvs=b.u;vd.indices=b.i;vd.applyToMesh(m);m.material=materials[k];m.parent=root;m.isPickable=false;m.freezeWorldMatrix();vertices+=m.getTotalVertices();triangles+=m.getTotalIndices()/3;}root.metadata={vertices,triangles,batches:data.size};return root.metadata;}
 return {box,ell,tube,rod,wedge,roof,finish};}
 const parkRoot=new B.TransformNode('park-panorama',scene),a=group(parkRoot),{box,ell,tube,rod,roof}=a;
 // Dark grassy panorama with illuminated pathways, ornamental roof forms,
 // actual horizontal depth, and a distinctly Paris-inspired skyline.
 box('grass',0,-.35,41,96,.55,117);box('path',3,.015,30,7,.05,51);box('path',-2,.045,19,42,.05,5);box('water',22,.025,37,9,.03,14);
 // Compact fallback château only while the original 3D distance LOD loads.
 const fallbackCastleRoot=new B.TransformNode("fw-night-fallback-castle",scene),castleBatch=group(fallbackCastleRoot);
 {const {box,ell,tube,rod,roof}=castleBatch;
 function turret(x,z,r,h,roofH,base=0,body='pink',roof='roofBlue'){
   tube('stoneDark',x,base+.29,z,r*1.12,.58,12);tube(body,x,base+h*.5,z,r,h,12);tube('cream',x,base+h-.22,z,r*1.055,.36,12);tube('gold',x,base+h+.07,z,r*1.11,.14,12);tube(roof,x,base+h+roofH*.5,z,r*1.16,roofH,14,.025);tube('gold',x,base+h+roofH+.22,z,r*.11,.44,8,.10);ell('lightGold',x,base+h+roofH+.43,z,.13,.14,.13);
   // Roof rib stripes and hand-set windows, not billboard cutouts.
   for(let j=0;j<(compact?6:10);j++){const t=j*Math.PI*2/(compact?6:10);rod('roofGold',[x+Math.cos(t)*r*1.15,base+h+.13,z+Math.sin(t)*r*1.15],[x+Math.cos(t)*r*.07,base+h+roofH-.15,z+Math.sin(t)*r*.07],.035,5);}
   for(let y=base+1.2;y<base+h-.75;y+=2.15){for(let j=0;j<4;j++){const t=j*Math.PI/2,xw=x+Math.cos(t)*(r+.027),zw=z+Math.sin(t)*(r+.027),yaw=Math.PI/2-t;box('cream',xw,y,zw,.43,.85,.09,yaw);box('glass',xw+Math.cos(t)*.052,y+.015,zw+Math.sin(t)*.052,.28,.61,.075,yaw);}}
 }
 function gable(x,z,w,h,d){box('pink',x,h/2,z,w,h,d);box('cream',x,h-.24,z,w+.15,.3,d+.15);const rr=w*.5,top=h+2.0;roof('roofBlue',x,h,z,w+.2,2.0,d+.2);for(const s of [-1,1]){rod('gold',[x+s*rr,h,z-d/2-.1],[x,top,z-d/2-.1],.06);rod('roofGold',[x+s*rr,h,z+d/2+.1],[x,top,z+d/2+.1],.055);for(let j=0;j<5;j++){const f=(j+.3)/5;rod('slate',[x+s*rr*(1-f),h+2*f,z-d/2],[x+s*rr*(1-f),h+2*f,z+d/2],.027);}}rod('gold',[x,top,z-d/2-.1],[x,top,z+d/2+.1],.06);}
 const cx=10,cz=44;box('stoneDark',cx,.45,cz,13,.90,8.3);box('pinkDark',cx,2.65,cz,10.8,4.7,7.2);box('cream',cx,4.8,cz,11.1,.35,7.45);box('dark',cx,1.7,cz-3.66,2.3,3.4,.09);for(let x=-4.5;x<5;x+=1.5){box('cream',cx+x,5.16,cz-3.7,.76,.58,.36);box('glass',cx+x,3.95,cz-3.66,.36,1.0,.09);}
 gable(cx,cz,5.8,8.1,4.7);turret(cx-.4,cz+1.2,1.13,6.4,4.4,4.7);turret(cx-4.5,cz+1.1,1.28,8.1,4.2);turret(cx+3.9,cz+1.75,1.18,9.3,4.9);turret(cx-6.05,cz-1.6,1.20,5.6,3.4);turret(cx+5.7,cz-1.25,1.20,6.35,3.7);turret(cx+1.8,cz-1.8,.86,6.75,3.9,3.0);
 // Central rose window and illuminated Gothic entrance.
 ell('gold',cx,6.35,cz-2.43,1.25,1.25,.11);ell('glassBlue',cx,6.35,cz-2.51,.91,.91,.10);for(let j=0;j<8;j++){const t=j*Math.PI/4;rod('gold',[cx,6.35,cz-2.57],[cx+Math.cos(t)*.43,6.35+Math.sin(t)*.43,cz-2.57],.026);}
 for(let j=0;j<8;j++){const t=Math.PI*j/7;rod('cream',[cx+Math.cos(t)*1.16,2.16+Math.sin(t)*1.22,cz-3.78],[cx+Math.cos(t+Math.PI/7)*1.16,2.16+Math.sin(t+Math.PI/7)*1.22,cz-3.78],.14);}
 castleBatch.finish();}
 // Discoveryland's dark copper observatory and radial ribs.
 const dx=-15,dz=32; tube('metal',dx,1.45,dz,5.1,2.9,16);tube('slate',dx,4.8,dz,5.3,4.4,18,.22);tube('roofGold',dx,7.1,dz,1.1,.4,12);tube('gold',dx,7.65,dz,.18,1.05,8);ell('lightGold',dx,8.17,dz,.22,.22,.22);
 for(let j=0;j<16;j++){const t=j*Math.PI/8;rod('roofGold',[dx+Math.cos(t)*5.25,2.65,dz+Math.sin(t)*5.25],[dx+Math.cos(t)*1.1,6.9,dz+Math.sin(t)*1.1],.075);const yaw=Math.PI/2-t;box('glassBlue',dx+Math.cos(t)*5.12,1.8,dz+Math.sin(t)*5.12,.44,.84,.11,yaw);}
 // Carousel pavilion: warm lit rim, pink roof, patterned ribs and miniature ornate poles.
 const carouselRoot=new B.TransformNode('fireworks-carousel-crown',scene),cr=group(carouselRoot);carouselRoot.position.set(-7,.10,29);carouselRoot.scaling.setAll(1.34);
 cr.tube('stoneDark',0,.22,0,4.8,.44,18);cr.tube('carouselCream',0,.53,0,4.55,.20,18);cr.tube('carousel',0,4.2,0,4.7,2.45,18,.12);cr.tube('cream',0,3.02,0,4.68,.26,18);cr.tube('roofGold',0,3.16,0,4.73,.11,18);cr.tube('gold',0,5.60,0,.14,.40,8);cr.ell('lightGold',0,5.81,0,.18,.21,.18);
 for(let j=0;j<24;j++){const t=j*Math.PI/12,x=Math.cos(t),z=Math.sin(t);cr.ell('lightGold',x*4.6,3.16,z*4.6,.19,.19,.19);if(j%2===0){cr.rod('gold',[x*3.82,.6,z*3.82],[x*3.82,2.98,z*3.82],.095);cr.rod('carouselCream',[x*4.67,3.08,z*4.67],[0,5.38,0],.07);cr.ell('cream',x*2.9,1.32,z*2.9,.83,.65,.47);}}
 cr.finish();for(const m of carouselRoot.getChildMeshes())m.unfreezeWorldMatrix();
 // Main Street façades, warm glowing windows, chimneys and narrow roof ridges.
 function shop(x,z,w,d,h,i){const key=['brick','plaster','wall'][i%3];box(key,x,h*.5,z,w,h,d);box('cream',x,h-.18,z,w+.12,.23,d+.12);roof('slate',x,h,z,w+.2,1.15,d+.2);rod('roofGold',[x,h+1.15,z-d*.51],[x,h+1.15,z+d*.51],.025,5);box('stoneDark',x+w*.3,h+1.3,z,.39,.7,.47);
  for(const side of [-1,1])for(let r=1;r<h-.6;r+=1.35)for(let k=-w*.32;k<w*.4;k+=w*.31){box('cream',x+k,r,z+side*(d*.5+.026),.48,.7,.10);box('glass',x+k,r,z+side*(d*.5+.083),.32,.50,.05);}}
 for(let i=0;i<11;i++){const x=1+i*2.55;if(x>7&&x<13.5)continue;shop(x,26+(i%3)*2.8,2.4,3.1,2.6+(i%4)*.77,i);}
 // Framed rocky purple peak and distant ridgelines.
 function mountain(x,z,r,h,seed){let q=seed;const rand=()=>((q=Math.imul(q,1664525)+1013904223>>>0)/4294967296);const rings=4,n=compact?7:9,p=[],ix=[],uv=[],norm=[];for(let j=0;j<=rings;j++){let f=j/rings,rad=r*(1-f*.91);for(let k=0;k<n;k++){let t=k*Math.PI*2/n,rr=rad*(.75+rand()*.38);p.push(x+Math.cos(t)*rr+f*r*.22,j===0?-.1:h*f+(rand()-.5)*h*.12,z+Math.sin(t)*rr);uv.push(k/n,f);}}for(let j=0;j<rings;j++)for(let k=0;k<n;k++){const l=j*n+k,m=j*n+(k+1)%n;ix.push(l,m,l+n,m,m+n,l+n);}B.VertexData.ComputeNormals(p,ix,norm);const mesh=new B.Mesh('fw-night-purple-mountain',scene),vd=new B.VertexData();vd.positions=p;vd.indices=ix;vd.normals=norm;vd.uvs=uv;vd.applyToMesh(mesh);mesh.material=materials[seed%2?'mount':'mountLight'];mesh.parent=parkRoot;mesh.isPickable=false;mesh.freezeWorldMatrix();}
 mountain(27,43,7.6,12.8,64);mountain(23,46,6.3,7.9,95);for(let i=0;i<10;i++)mountain(-54+i*12.0,94+(i%3)*5,17,3.8+(i%4)*1.1,i+9);
 // Dark wooded silhouettes and lantern points. Tree tiers share static batches.
 const rng=()=>rnd();for(let i=0;i<(compact?54:100);i++){const x=-39+rng()*78,z=13+rng()*58;if(Math.abs(x-10)<6&&z>19&&z<37||Math.abs(x-10)<8&&Math.abs(z-44)<8||Math.abs(x+15)<6&&Math.abs(z-32)<6||Math.abs(x+5)<6&&Math.abs(z-20)<6||x>=0&&x<29&&z>20&&z<31)continue;const h=2.3+rng()*4.5,r=.36+rng()*.65;tube('wood',x,h*.23,z,.10,h*.46,6);for(let j=0;j<3;j++)tube(j===1?'leaf':'olive',x,h*(.40+j*.185),z,r*(1-j*.22),h*.48,7,.035);}
 const lamps=[new V(10,6.35,41.43), new V(-15,7.8,32),new V(-7,5.8*1.34+.1,29)];for(let i=0;i<22;i++){const x=i<11?-9+(i%2)*18:-24+(i-11)*4.1,z=i<11?10+Math.floor(i/2)*5.5:31+(i%2)*3.0;rod('metal',[x,.0,z],[x,2.15,z],.075);tube('metal',x,.12,z,.19,.24,8);ell('lightGold',x,2.24,z,.29,.39,.29);tube('gold',x,2.48,z,.19,.16,8,.2);lamps.push(new V(x,2.24,z));}
 const stats=a.finish();
 // Carved foreground frame attached to the actual camera, rendered only in
 // the elevated finale. Its horizontal scaling follows the live viewport.
 const balcony=new B.TransformNode('fireworks-finale-balcony',scene);balcony.parent=cam;const f=group(balcony),fb=f.box,ft=f.tube,fr=f.rod,fe=f.ell;
 const z=6.05;
 for(const s of [-1,1]){const x=s*4.0;for(let j=0;j<7;j++){const y=-3.0+j*.69;ft(j%2?'stone':'stoneDark',x,y,z,.47,.65,12);ft('stoneDark',x,y+.33,z,.49,.055,12);}
  for(let j=0;j<20;j++){const a=j*Math.PI/10,b=(j+1)*Math.PI/10;const y=-2.9+j*.17;fr('stone',[x+.493*Math.cos(a),y,z+.493*Math.sin(a)],[x+.493*Math.cos(b),y+.17,z+.493*Math.sin(b)],.035,6);}
  fb('stone',x,1.09,z,1.2,.28,.80);fb('stoneDark',x,.91,z,1.27,.16,.86);ft('stone',x,.66,z,.61,.18,12);ft('stoneDark',x,.48,z,.49,.18,12);
  // Column-mounted curled reliefs, layered carved medallion.
  fe('stone',x-s*.18,-.37,z-.35,.40,.48,.18);fe('stoneDark',x-s*.18,-.37,z-.45,.25,.31,.12);for(let j=0;j<10;j++){const t=j*Math.PI/5,rr=.10+.006*j;fr('stone',[x-s*.18+Math.cos(t)*rr,-.37+Math.sin(t)*rr,z-.49],[x-s*.18+Math.cos(t+Math.PI/5)*(rr+.006),-.37+Math.sin(t+Math.PI/5)*(rr+.006),z-.49],.027,6);}}
 const rx=3.89,ry=2.22,cy=1.07;for(let j=0;j<15;j++){const v=j*Math.PI/15,t=(j+1)*Math.PI/15;const points=[[rx*Math.cos(v),cy+ry*Math.sin(v)],[(rx+.48)*Math.cos(v),cy+(ry+.48)*Math.sin(v)],[(rx+.48)*Math.cos(t),cy+(ry+.48)*Math.sin(t)],[rx*Math.cos(t),cy+ry*Math.sin(t)]];f.wedge(j%2?'stoneDark':'stone',points,.54,z);fr('stone',[rx*Math.cos(v),cy+ry*Math.sin(v),z-.31],[rx*Math.cos(t),cy+ry*Math.sin(t),z-.31],.031,6);}
 // Curved stone balustrade, gold-capped rim, spindle pillars and darker bed.
 const railPoint=u=>[u*4.12,-2.72+.38*(1-u*u),6.16+.42*(1-u*u)];
 for(let i=0;i<24;i++){const p=railPoint(-1+i/12),q=railPoint(-1+(i+1)/12);fr('stoneDark',p,q,.146,8);fr('stone',[p[0],p[1]+.055,p[2]],[q[0],q[1]+.055,q[2]],.117,8);fr('gold',[p[0],p[1]+.167,p[2]],[q[0],q[1]+.167,q[2]],.052,8);}
 for(let i=0;i<13;i++){const p=railPoint(-.94+i*.1567);ft('stone',p[0],p[1]-.36,p[2],.095,.62,9);fe('stone',p[0],p[1]-.36,p[2],.27,.40,.25);ft('stoneDark',p[0],p[1]-.67,p[2],.19,.12,9);}
 f.finish();balcony.setEnabled(false); // unfreeze only camera-parented foreground matrices
 for(const m of balcony.getChildMeshes())m.unfreezeWorldMatrix();
 // Original low-resolution animated atmosphere: procedural night sphere with
 // stars and broad drifting clouds. No per-frame texture upload.
 const skyTex=new B.DynamicTexture('fw-night-sky',{width:512,height:256},scene,false),c=skyTex.getContext(),grad=c.createLinearGradient(0,0,0,256);grad.addColorStop(0,'#02051a');grad.addColorStop(.45,'#080f30');grad.addColorStop(.62,'#171d45');grad.addColorStop(1,'#31284e');c.fillStyle=grad;c.fillRect(0,0,512,256);
 // Sharp fine stars are drawn in the separate screen-space atmosphere layer; the sphere carries only the night gradient and wisps.
 for(let i=0;i<20;i++){const x=rng()*512,y=59+rng()*95,rw=40+rng()*85;const haze=c.createRadialGradient(x,y,0,x,y,rw);haze.addColorStop(0,'rgba(77,107,172,.065)');haze.addColorStop(1,'rgba(38,59,123,0)');c.save();c.translate(x,y);c.scale(1,.14+rng()*.11);c.translate(-x,-y);c.fillStyle=haze;c.fillRect(x-rw,y-rw,rw*2,rw*2);c.restore();}skyTex.update(false);
 const sky=B.MeshBuilder.CreateSphere('fw-night-sky-dome',{diameter:410,segments:12,sideOrientation:B.Mesh.BACKSIDE},scene);const skyMat=new B.StandardMaterial('fw-night-sky-mat',scene);skyMat.diffuseTexture=skyTex;skyMat.emissiveColor.set(1,1,1);skyMat.disableLighting=true;skyMat.backFaceCulling=false;sky.material=skyMat;sky.infiniteDistance=true;sky.applyFog=false;sky.isPickable=false;
 const moon=new B.HemisphericLight('night-ambient',new V(-.2,1,-.4),scene);moon.diffuse.set(.54,.61,1);moon.groundColor.set(.25,.19,.37);moon.intensity=.82;
 const pink=new B.PointLight('castle-rose-uplight',new V(10,4,31),scene);pink.diffuse.set(1,.24,.51);pink.intensity=2.3;pink.range=35;
 const blue=new B.PointLight('castle-blue-uplight',new V(21,7,39),scene);blue.diffuse.set(.28,.42,1);blue.intensity=1.8;blue.range=35;
 const balconyFill=new B.PointLight('balcony moonlight',new V(-2,1,2.4),scene);balconyFill.parent=cam;balconyFill.diffuse.set(.78,.70,1);balconyFill.intensity=.9;balconyFill.range=14;balconyFill.includedOnlyMeshes=balcony.getChildMeshes();
 const light=new B.PointLight('live-firework-reflection',new V(0,19,12),scene);light.diffuse.set(.4,.6,1);light.intensity=0;light.range=55;
 let current=-1,rendered=-Infinity,disposed=false,stageWidth=0,stageHeight=0,detailedCastle=null;
 const ready=mountNightCastle(scene,{B,parent:null,disposed:()=>disposed}).then(model=>{if(model&&!disposed){detailedCastle=model;fallbackCastleRoot.dispose(false,false);rendered=-Infinity;return true;}return false;}).catch(error=>{if(!disposed)console.warn("Original castle LOD unavailable; using compact 3D fallback",error);return false;});
 function resize(w,h){if(disposed||w<1||h<1)return;if(w===stageWidth&&h===stageHeight)return;stageWidth=w;stageHeight=h;engine.resize();balcony.scaling.x=clamp(w/h/1.45,.45,1.85);}
 function render(index,time,flashes=[]){if(disposed)return false;index=clamp(index,0,4);const change=index!==current;if(change){current=index;const v=SHOW_VISTAS[index];cam.position.set(...v.pos);cam.setTarget(new V(...v.aim));balcony.setEnabled(index===4);}
  if(!change&&time-rendered<1000/(compact?20:30))return true;rendered=time;
  if(!reducedMotion){sky.rotation.y=time*.000005;carouselRoot.rotation.y=time*.000065;moon.intensity=.78+.035*Math.sin(time*.0007);pink.intensity=2.2+.35*Math.sin(time*.0011);blue.intensity=1.8+.30*Math.cos(time*.0012);}
  const burst=flashes.filter(b=>b.grade?.points>0&&time-b.now>=0&&time-b.now<700).at(-1);
  if(burst&&!reducedMotion){const age=(time-burst.now)/700,c=B.Color3.FromHexString(['#77c8ff','#ffd36d','#ef8fdb','#ff907f','#a5e4ac'][burst.type]||'#ffffff');light.diffuse.copyFrom(c);light.intensity=2.4*Math.pow(1-age,2);light.position.set(cam.position.x+(burst.x/(stageWidth||1)-.5)*24,18,25);}else light.intensity=0;
  scene.render();return true;
 }
 function glows(w,h){const vp=new B.Viewport(0,0,w,h);return lamps.map(p=>V.Project(p,B.Matrix.Identity(),scene.getTransformMatrix(),vp)).filter(p=>p.z>0&&p.z<1&&p.x>=0&&p.x<w&&p.y>=h*.48&&p.y<h).map((p,i)=>({x:p.x,y:p.y,r:i<3?6:3.2}));}
 return {scene,engine,cam,resize,render,glows,ready,getStats(){return {park:stats,castle:detailedCastle?.metadata||fallbackCastleRoot.metadata,balcony:balcony.metadata,carousel:carouselRoot.metadata};},dispose(){if(disposed)return;disposed=true;scene.dispose();engine.dispose();}};
}
