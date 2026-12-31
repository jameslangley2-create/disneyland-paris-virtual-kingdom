import {mountNightCastle,preloadNightCastle} from "./castle-night-loader.js?v=2";
import {mountNightCarousel,preloadNightCarousel} from "./night-carousel-loader.js?v=1";
import {createCastleCourtVista} from "./castle-court-v7.js?v=court2";
import {paintCloudVeil} from './scenery-painter-v4.js?v=vmk4art';
import {createV4LandScenery,LAND_SKIES,LAND_PALETTES} from "./land-scenery-v4.js?v=vistas0045";
export function preloadNightScenery(){return Promise.allSettled([preloadNightCastle(),preloadNightCarousel()]);}
export {preloadNightCastle};
// Original live night-park scenery for Castle Fireworks. No external models,
// photographs or music. Low-poly static meshes are batched by paint pigment;
// the particle input layer remains the original deterministic 2D game.
export const SHOW_VISTAS=Object.freeze([
 {name:'Fantasyland · Castle court',pos:[10,6.0,8],aim:[10,9.0,44]},
 {name:'Adventureland · Adventure Isle',pos:[0,5.3,-23],aim:[0,23,48]},
 {name:'Discoveryland · Space Mountain',pos:[5.3,5.0,-18],aim:[2.2,22,45]},
 {name:'Frontierland · Big Thunder Mountain',pos:[0,5.35,-25],aim:[0,25,49]},
 {name:'Grand finale · Castle balcony',pos:[0,9,-14],aim:[0,19,44]}
]);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function createFireworksShowScene(canvas,{B=globalThis.BABYLON,compact=false,reducedMotion=false,softwareHint=false,captureMode=false}={}){
 if(!B||!canvas)throw Error('Night scene requires Babylon');
 let recovered=false;try{recovered=globalThis.sessionStorage?.getItem("vk-webgl-recovered")==="1";}catch{}const ios=/iPhone|iPad|iPod/i.test(globalThis.navigator?.userAgent||"")||(globalThis.navigator?.platform==="MacIntel"&&globalThis.navigator?.maxTouchPoints>1),safeMobile=ios||recovered;
 const V=B.Vector3,Q=B.Quaternion,engine=new B.Engine(canvas,captureMode||!softwareHint&&!safeMobile,{preserveDrawingBuffer:!!captureMode,stencil:false,adaptToDeviceRatio:false,alpha:!!captureMode,disableWebGL2Support:false});
 const software=softwareHint||/swiftshader|llvmpipe|software/i.test(engine.getGlInfo?.().renderer||"");engine.setHardwareScalingLevel(captureMode?1:software?compact?1.55:1.35:safeMobile?1.45:compact?1.18:1.0);const scene=new B.Scene(engine);scene.clearColor=new B.Color4(.016,.028,.065,captureMode?0:1);scene.ambientColor=new B.Color3(.18,.20,.32);scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogDensity=.007;scene.fogColor=new B.Color3(.085,.09,.18);
 const cam=new B.FreeCamera('fireworks-night-camera',new V(...SHOW_VISTAS[0].pos),scene);cam.minZ=.08;cam.maxZ=240;cam.fov=.87;cam.setTarget(new V(...SHOW_VISTAS[0].aim));scene.activeCamera=cam;
 const colors={stone:'#8c8797',stoneDark:'#3d3b52',cream:'#dbb5a1',pink:'#c58a9d',pinkDark:'#8c557c',roofBlue:'#284c76',roofGold:'#9a7544',slate:'#29405e',gold:'#b69757',lightGold:'#f6da9b',glass:'#ffd7a4',glassBlue:'#b7cbf3',dark:'#182138',wall:'#5d4a61',brick:'#8d6674',olive:'#142a25',leaf:'#294639',leafLight:'#415b42',grass:'#142a2b',mount:'#52476c',mountLight:'#685981',mountDark:'#342d4b',wood:'#5d425a',carousel:'#b87685',carouselCream:'#c5afb2',metal:'#513f67',path:'#535164',plaster:'#a68d98',violet:'#6e558e',water:'#172c4a'};
 const materials={};for(const [k,hex] of Object.entries(colors)){const m=materials[k]=new B.StandardMaterial('fw-night-'+k,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(.055,.055,.075);m.specularPower=28;if(['glass','glassBlue','lightGold'].includes(k)){m.emissiveColor=m.diffuseColor.scale(k==='lightGold'?1.0:k==='glass'?.94:.8);m.disableLighting=true;}if(k==='gold'||k==='roofGold'){m.specularColor.set(.25,.22,.16);m.specularPower=36;}}
 // Low-memory stone finish, shared by all near balcony stone parts.
 const grain=new B.DynamicTexture('fw-original-stone-grain',{width:128,height:128},scene,false),g=grain.getContext();g.fillStyle='#a7a2b0';g.fillRect(0,0,128,128);let rs=58219;function rnd(){rs=Math.imul(1664525,rs)+1013904223>>>0;return rs/4294967296;}
 for(let i=0;i<2100;i++){let c=135+Math.floor(rnd()*76);g.fillStyle=`rgb(${c},${c-3},${c+4})`;g.globalAlpha=.22+rnd()*.15;g.fillRect(rnd()*128,rnd()*128,1+rnd()*2,1+rnd()*2);}g.globalAlpha=1;grain.update(false);materials.stone.diffuseTexture=grain;materials.stoneDark.diffuseTexture=grain;
 const brickTex=new B.DynamicTexture('fw-night-brick-grain',{width:128,height:128},scene,true),bc=brickTex.getContext();bc.fillStyle='#858095';bc.fillRect(0,0,128,128);for(let y=0;y<8;y++)for(let x=-1;x<5;x++){const px=x*32+(y%2?16:0),py=y*16,v=145+Math.floor(rnd()*46);bc.fillStyle='rgb('+v+','+(v-5)+','+(v+1)+')';bc.fillRect(px+1,py+1,30,14);bc.fillStyle='rgba(255,255,255,.09)';bc.fillRect(px+2,py+2,28,1);}brickTex.update(false);materials.brick.diffuseTexture=brickTex;
 const roofTex=new B.DynamicTexture('fw-night-slate-grain',{width:128,height:128},scene,true),rc=roofTex.getContext();rc.fillStyle='#747784';rc.fillRect(0,0,128,128);for(let y=0;y<8;y++)for(let x=-1;x<9;x++){const px=x*16+(y%2?8:0),py=y*16,v=140+Math.floor(rnd()*37);rc.fillStyle='rgb('+v+','+v+','+(v+8)+')';rc.fillRect(px+1,py+1,14,14);rc.fillStyle='rgba(20,24,38,.16)';rc.fillRect(px+2,py+13,13,2);}roofTex.update(false);materials.slate.diffuseTexture=roofTex;materials.roofBlue.diffuseTexture=roofTex;materials.plaster.diffuseTexture=grain;

 // Static primitive vertex-data batch, with exact rotated normals.
 const unitBox=B.VertexData.CreateBox({size:1}),unitSphere=B.VertexData.CreateSphere({diameter:1,segments:compact?4:7}),unitCanopy=B.VertexData.CreateIcoSphere({radius:.5,subdivisions:1,flat:false}),cylCache=new Map();const vv=new V(),nn=new V(),out=new V(),rot=new B.Matrix(),identity=Q.Identity();
 function unitCylinder(n,top){const key=n+':'+top;if(!cylCache.has(key))cylCache.set(key,B.VertexData.CreateCylinder({height:1,diameterBottom:1,diameterTop:top,tessellation:n}));return cylCache.get(key);}
 function group(root){const data=new Map();function append(k,src,x,y,z,sx,sy,sz,q=identity){if(!data.has(k))data.set(k,{p:[],n:[],u:[],i:[]});const b=data.get(k),base=b.p.length/3;B.Matrix.FromQuaternionToRef(q,rot);for(let i=0;i<src.positions.length;i+=3){vv.set(src.positions[i]*sx,src.positions[i+1]*sy,src.positions[i+2]*sz);V.TransformCoordinatesToRef(vv,rot,out);b.p.push(out.x+x,out.y+y,out.z+z);nn.set(src.normals[i]/sx,src.normals[i+1]/sy,src.normals[i+2]/sz);V.TransformNormalToRef(nn,rot,out);out.normalize();b.n.push(out.x,out.y,out.z);b.u.push(src.uvs?.[i/3*2]??0,src.uvs?.[i/3*2+1]??0);}for(const i of src.indices)b.i.push(base+i);}
 const box=(k,x,y,z,w,h,d,yaw=0)=>append(k,unitBox,x,y,z,w,h,d,yaw?Q.RotationAxis(B.Axis.Y,yaw):identity);
 const ell=(k,x,y,z,w,h,d)=>append(k,unitSphere,x,y,z,w,h,d);
 const canopy=(k,x,y,z,w,h,d)=>append(k,unitCanopy,x,y,z,w,h,d);
 const tube=(k,x,y,z,r,h,n=10,top=1)=>append(k,unitCylinder(n,top),x,y,z,2*r,h,2*r);
 function rod(k,a,b,r=.08,n=7){const p=new V(...a),q=new V(...b),d=q.subtract(p),len=d.length();if(len<.001)return;const mid=p.add(q).scale(.5),quat=Q.FromUnitVectorsToRef(B.Axis.Y,d.normalize(),new Q());append(k,unitCylinder(n,1),mid.x,mid.y,mid.z,r*2,len,r*2,quat);}
 function wedge(k,points,depth=.28,z=0){const p=[],ix=[],n=[],uv=[];for(const zz of [z-depth/2,z+depth/2])for(const [x,y] of points){p.push(x,y,zz);uv.push(x*.3,y*.3);}ix.push(0,2,1,0,3,2,4,5,6,4,6,7);for(let i=0;i<4;i++){const j=(i+1)%4;ix.push(i,j,j+4,i,j+4,i+4);}B.VertexData.ComputeNormals(p,ix,n);append(k,{positions:p,normals:n,uvs:uv,indices:ix},0,0,0,1,1,1);}
 function roof(k,x,y,z,w,h,d){const p=[x-w/2,y,z-d/2,x+w/2,y,z-d/2,x,y+h,z-d/2,x-w/2,y,z+d/2,x+w/2,y,z+d/2,x,y+h,z+d/2],ix=[0,1,2,3,5,4,0,2,5,0,5,3,1,4,5,1,5,2,0,3,4,0,4,1],n=[],uv=[0,0,1,0,.5,1,0,0,1,0,.5,1];B.VertexData.ComputeNormals(p,ix,n);append(k,{positions:p,normals:n,uvs:uv,indices:ix},0,0,0,1,1,1);}
 function finish(){let vertices=0,triangles=0;for(const [k,b] of data){const m=new B.Mesh('fw-night-'+root.name+'-'+k,scene),vd=new B.VertexData();vd.positions=b.p;vd.normals=b.n;vd.uvs=b.u;vd.indices=b.i;vd.applyToMesh(m);m.material=materials[k];m.parent=root;m.isPickable=false;m.freezeWorldMatrix();vertices+=m.getTotalVertices();triangles+=m.getTotalIndices()/3;}root.metadata={vertices,triangles,batches:data.size};return root.metadata;}
 return {box,ell,canopy,tube,rod,wedge,roof,finish};}
 const parkRoot=new B.TransformNode('park-panorama',scene),a=group(parkRoot),{box,ell,canopy,tube,rod,roof}=a;
 // Dark grassy panorama with illuminated pathways, ornamental roof forms,
 // actual horizontal depth, and a distinctly Paris-inspired skyline.
 box('grass',0,-.35,41,96,.55,117);box('path',10,.045,29,6.7,.07,28);box('path',-2,.020,19,42,.05,5);box('water',10,.018,36.1,16,.026,4.1);box('water',22,.025,37,9,.03,14);for(const x of [6.62,13.38]){box('stoneDark',x,.20,36.1,.23,.36,4.8);box('stone',x,.40,36.1,.33,.12,4.8);for(let j=0;j<3;j++)box('stone',x,.52,34.0+j*2.05,.33,.36,.30);}for(let j=0;j<7;j++)box('path',10,.05,21+j*1.7,7.25,.02,.05);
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
 const dx=-15,dz=32; tube('metal',dx,1.45,dz,5.1,2.9,compact?16:24);tube('roofGold',dx,2.86,dz,5.22,.15,24);const domeProfile=[[5.25,2.97],[5.14,3.64],[4.89,4.38],[4.45,5.09],[3.79,5.76],[2.79,6.35],[1.62,6.82],[1.05,7.00]];for(let i=0;i<domeProfile.length-1;i++){const [r,y]=domeProfile[i],[rr,yy]=domeProfile[i+1];tube('slate',dx,(y+yy)/2,dz,r,yy-y,compact?18:28,rr/r);}tube('roofGold',dx,7.1,dz,1.1,.4,12);tube('gold',dx,7.65,dz,.18,1.05,8);ell('lightGold',dx,8.17,dz,.22,.22,.22);
 for(let j=0;j<16;j++){const t=j*Math.PI/8,xx=Math.cos(t),zz=Math.sin(t);for(let k=0;k<domeProfile.length-1;k++){const [r,y]=domeProfile[k],[rr,yy]=domeProfile[k+1];rod('roofGold',[dx+xx*(r+.03),y,dz+zz*(r+.03)],[dx+xx*(rr+.03),yy,dz+zz*(rr+.03)],.045,compact?5:6);}const yaw=Math.PI/2-t;box('cream',dx+xx*5.103,1.75,dz+zz*5.103,.57,1.02,.12,yaw);box('glassBlue',dx+xx*5.17,1.8,dz+zz*5.17,.44,.84,.11,yaw);}
 // Carousel pavilion: warm lit rim, pink roof, patterned ribs and miniature ornate poles.
 const carouselRoot=new B.TransformNode('fireworks-carousel-crown',scene),cr=group(carouselRoot);carouselRoot.position.set(-7,.10,29);carouselRoot.scaling.setAll(1.34);
 cr.tube('stoneDark',0,.22,0,4.8,.44,18);cr.tube('carouselCream',0,.53,0,4.55,.20,18);cr.tube('carousel',0,4.2,0,4.7,2.45,18,.12);cr.tube('cream',0,3.02,0,4.68,.26,18);cr.tube('roofGold',0,3.16,0,4.73,.11,18);cr.tube('gold',0,5.60,0,.14,.40,8);cr.ell('lightGold',0,5.81,0,.18,.21,.18);
 for(let j=0;j<24;j++){const t=j*Math.PI/12,x=Math.cos(t),z=Math.sin(t);cr.ell('lightGold',x*4.6,3.16,z*4.6,.19,.19,.19);if(j%2===0){cr.rod('gold',[x*3.82,.6,z*3.82],[x*3.82,2.98,z*3.82],.095);cr.rod('carouselCream',[x*4.67,3.08,z*4.67],[0,5.38,0],.07);cr.ell('cream',x*2.9,1.32,z*2.9,.83,.65,.47);}}
 cr.finish();for(const m of carouselRoot.getChildMeshes())m.unfreezeWorldMatrix();
 // Main Street façades, warm glowing windows, chimneys and narrow roof ridges.
 const courtFrontages=new B.TransformNode('fw-night-court-frontages',scene),fa=group(courtFrontages),shopLamps=[];
 function shop(x,z,w,d,h,i,g=a){const {box,roof,rod,canopy}=g;const key=['brick','plaster','wall'][i%3];box(key,x,h*.5,z,w,h,d);box('cream',x,h-.18,z,w+.12,.23,d+.12);roof('slate',x,h,z,w+.2,1.15,d+.2);rod('roofGold',[x,h+1.15,z-d*.51],[x,h+1.15,z+d*.51],.025,5);box('stoneDark',x+w*.3,h+1.3,z,.39,.7,.47);
  for(const side of [-1,1])for(let r=1;r<h-.6;r+=1.35)for(let k=-w*.32;k<w*.4;k+=w*.31){box('cream',x+k,r,z+side*(d*.5+.026),.48,.7,.10);box('glass',x+k,r,z+side*(d*.5+.083),.32,.50,.05);box('wood',x+k,r,z+side*(d*.5+.123),.025,.50,.035);box('cream',x+k,r-.38,z+side*(d*.5+.09),.57,.095,.19);}
 for(const side of [-1,1]){box('cream',x-side*w*.44,h*.5,z+d*.505,.12,h,.14);box('cream',x-side*w*.44,h*.5,z-d*.505,.12,h,.14);const lx=x+side*w*.38,lz=z-d*.5-.12,ly=Math.min(1.85,h*.56);rod('roofGold',[lx,ly+.18,lz+.08],[lx,ly+.05,lz-.10],.025,5);canopy('lightGold',lx,ly,lz-.14,.15,.22,.15);const lamp=new V(lx,ly,lz-.14);if(g===fa)lamp.hiddenInCourt=true;shopLamps.push(lamp);}if(i%3===1){box('plaster',x,h+.48,z-.42,.58,.65,.65);roof('slate',x,h+.81,z-.42,.74,.35,.78);box('glass',x,h+.49,z-.79,.25,.35,.06);}}
 for(let i=0;i<11;i++){const x=1+i*2.55;if(x>7&&x<13.5)continue;shop(x,26+(i%3)*2.8,2.4,3.1,2.6+(i%4)*.77,i,x>3&&x<19?fa:a);}fa.finish();
 // Framed rocky purple peak and distant ridgelines.
 const courtMaskedMountains=[];
 function mountain(x,z,r,h,seed){let q=seed;const rand=()=>((q=Math.imul(q,1664525)+1013904223>>>0)/4294967296);const rings=6,n=compact?9:12,p=[],ix=[],uv=[],norm=[];for(let j=0;j<=rings;j++){let f=j/rings,rad=r*(1-f*.91);for(let k=0;k<n;k++){let t=k*Math.PI*2/n,rr=rad*(.80+.14*Math.sin(t*3+seed)+.20*rand());p.push(x+Math.cos(t)*rr+f*r*.24,j===0?-.1:h*f+(rand()-.5)*h*.12+.028*h*Math.sin(t*4+seed),z+Math.sin(t)*rr);uv.push(k/n,f);}}for(let j=0;j<rings;j++)for(let k=0;k<n;k++){const l=j*n+k,m=j*n+(k+1)%n;ix.push(l,m,l+n,m,m+n,l+n);}B.VertexData.ComputeNormals(p,ix,norm);const mesh=new B.Mesh('fw-night-purple-mountain',scene),vd=new B.VertexData();vd.positions=p;vd.indices=ix;vd.normals=norm;vd.uvs=uv;vd.applyToMesh(mesh);mesh.material=materials[seed%2?'mount':'mountLight'];mesh.parent=parkRoot;mesh.isPickable=false;mesh.freezeWorldMatrix();if(seed===64||seed===95)courtMaskedMountains.push(mesh);}
 mountain(27,43,7.6,12.8,64);mountain(23,46,6.3,7.9,95);for(let i=0;i<10;i++)mountain(-54+i*12.0,94+(i%3)*5,17,3.8+(i%4)*1.1,i+9);
 // Dark wooded silhouettes and lantern points. Tree tiers share static batches.
 const rng=()=>rnd();
 function broadTree(x,z,h,r,k=0){tube('wood',x,h*.24,z,.10,h*.49,6);canopy('olive',x,h*.68,z,r*2.14,h*.60,r*1.96);canopy('leaf',x-r*.46,h*.77,z+r*.18,r*1.49,h*.53,r*1.38);canopy(k%3===0?'leafLight':'leaf',x+r*.47,h*.76,z-r*.11,r*1.52,h*.47,r*1.38);canopy('leaf',x+r*.06,h*.90,z+r*.10,r*1.37,h*.36,r*1.22);}
 function conifer(x,z,h,r){tube('wood',x,h*.23,z,.10,h*.46,6);for(let j=0;j<3;j++)tube(j===1?'leaf':'olive',x,h*(.40+j*.185),z,r*(1-j*.22),h*.48,7,.035);}
 for(let i=0;i<(compact?54:100);i++){const x=-39+rng()*78,z=13+rng()*58;if(Math.abs(x-10)<6&&z>19&&z<37||Math.abs(x-10)<8&&Math.abs(z-44)<8||Math.abs(x+15)<6&&Math.abs(z-32)<6||Math.abs(x+5)<6&&Math.abs(z-20)<6||x>=0&&x<29&&z>20&&z<31)continue;const h=2.3+rng()*4.5,r=.36+rng()*.65;if(i%3===0)conifer(x,z,h,r);else broadTree(x,z,h*.89,r*1.45,i);}
 // Layered broadleaf horizon belts: rear foliage behind the landmarks and
 // middle-distance clusters soften the bare gaps without blocking the castle.
 const belts=[[-31,40,5.0,1.6],[-27,44,5.6,1.55],[-22,43,4.7,1.4],[-18,45,4.5,1.3],[-14,45,5.0,1.4],[-10,42,4.5,1.35],[-5,43,5.2,1.5],[-1,39,4.2,1.25],[1,49,5.7,1.55],[18,38,4.6,1.4],[21,41,4.9,1.45],[25,36,4.0,1.22],[28,37,4.5,1.4],[32,42,5.4,1.48],[35,49,5.5,1.65],[31,58,6.3,1.7]];
 for(let i=0;i<belts.length;i++){if(compact&&i%5===4)continue;broadTree(...belts[i],i);}
 for(const x of [5.4,14.6])for(const z of [22,27,31]){canopy('olive',x,.37,z,1.08,.70,1.0);canopy('leaf',x+.16,.54,z-.1,.75,.51,.81);}
 const lamps=[new V(10,6.35,41.43), new V(-15,7.8,32),new V(-7,5.8*1.34+.1,29),...shopLamps];for(const x of [6.25,13.75])for(const z of [23,29,34]){rod('metal',[x,0,z],[x,2.1,z],.07);ell('lightGold',x,2.2,z,.26,.33,.26);tube('gold',x,2.43,z,.18,.13,8,.22);lamps.push(new V(x,2.2,z));}for(let i=0;i<22;i++){const x=i<11?-9+(i%2)*18:-24+(i-11)*4.1,z=i<11?10+Math.floor(i/2)*5.5:31+(i%2)*3.0;rod('metal',[x,.0,z],[x,2.15,z],.075);tube('metal',x,.12,z,.19,.24,8);ell('lightGold',x,2.24,z,.29,.39,.29);tube('gold',x,2.48,z,.19,.16,8,.2);lamps.push(new V(x,2.24,z));}for(const [x,z] of [[-20,25],[-15,24],[-11,26],[-3,25],[1,32],[5,34],[17,29],[22,34],[26,36]]){rod('metal',[x,0,z],[x,2.05,z],.05,5);canopy('lightGold',x,2.15,z,.20,.29,.20);tube('roofGold',x,2.34,z,.115,.11,6,.25);lamps.push(new V(x,2.15,z));}
 const stats=a.finish();
 const castleCourt=createCastleCourtVista(B,scene,{compact,group,materials});
 // Independent Adventureland, Discoveryland and Frontierland stages. They
 // stay disabled while the restored Paris castle or balcony view is active.
 const lands=createV4LandScenery(B,scene,{compact,group,materials});
 // Carved foreground frame attached to the actual camera, rendered only in
 // the elevated finale. Its horizontal scaling follows the live viewport.
 const balcony=new B.TransformNode('fireworks-finale-balcony',scene);balcony.parent=cam;const f=group(balcony),fb=f.box,ft=f.tube,fr=f.rod,fe=f.ell;
 const z=6.05;
 for(const s of [-1,1]){const x=s*4.0;for(let j=0;j<7;j++){const y=-3.0+j*.69;ft('stone',x,y,z,.47,.65,compact?12:18);ft('stoneDark',x,y+.33,z,.49,.027,compact?12:18);}
  for(let k=0;k<3;k++)for(let j=0;j<22;j++){const a=j*Math.PI/10+k*Math.PI*2/3,b=(j+1)*Math.PI/10+k*Math.PI*2/3;const y=-2.9+j*.17;fr(j%5===4?'stoneDark':'stone',[x+.478*Math.cos(a),y,z+.478*Math.sin(a)],[x+.478*Math.cos(b),y+.17,z+.478*Math.sin(b)],.041,compact?5:7);}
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
 const defaultSky=['#02071c','#0d1943','#252a59','#483558','#63415b'],skyTextures={};
 function makeSky(name,palette,seed){
  const tx=new B.DynamicTexture('fw-v4-night-sky-'+name,{width:512,height:256},scene,false),c=tx.getContext(),g=c.createLinearGradient(0,0,0,256),stops=name==='default'?[0,.43,.64,.82,1]:[0,.33,.60,.82,1];
  for(let i=0;i<stops.length;i++)g.addColorStop(stops[i],palette[i]);c.fillStyle=g;c.fillRect(0,0,512,256);
  let q=seed;const random=()=>((q=Math.imul(q,1664525)+1013904223>>>0)/4294967296);
  const tint=name==='2'?'rgba(210,117,112,.08)':name==='1'?'rgba(88,154,169,.10)':'rgba(97,124,186,.105)';
  for(let i=0;i<19;i++){const x=random()*512,y=59+random()*95,rw=40+random()*85,haze=c.createRadialGradient(x,y,0,x,y,rw);haze.addColorStop(0,tint);haze.addColorStop(1,'rgba(38,59,123,0)');c.save();c.translate(x,y);c.scale(1,.14+random()*.11);c.translate(-x,-y);c.fillStyle=haze;c.fillRect(x-rw,y-rw,rw*2,rw*2);c.restore();}
  if(name!=='default'){const veil=document.createElement('canvas');veil.width=256;veil.height=128;paintCloudVeil(veil.getContext('2d'),256,128,Number(name));c.drawImage(veil,0,0,512,256);}
  tx.update(false);return tx;
 }
 skyTextures[0]=makeSky('default',defaultSky,81029);skyTextures[4]=skyTextures[0];for(const [index,palette] of Object.entries(LAND_SKIES)){const tx=makeSky(index,palette,81231+Number(index)*17);tx.vScale=-1;tx.vOffset=1;tx.wrapU=B.Texture.CLAMP_ADDRESSMODE;skyTextures[index]=tx;}
 const sky=B.MeshBuilder.CreateSphere('fw-night-sky-dome',{diameter:410,segments:12,sideOrientation:B.Mesh.BACKSIDE},scene);const skyMat=new B.StandardMaterial('fw-night-sky-mat',scene);skyMat.diffuseTexture=skyTextures[0];skyMat.emissiveColor.set(1,1,1);skyMat.disableLighting=true;skyMat.backFaceCulling=false;sky.material=skyMat;sky.infiniteDistance=true;sky.applyFog=false;sky.isPickable=false;
 // Distinct land sunsets sit on a camera-relative distant plane, behind all
 // world geometry. This keeps the warm horizon/gradient correctly framed
 // on portrait as well as widescreen without modifying the original dome
 // sky used for the castle and balcony. The texture is original procedural.
 const landSky=B.MeshBuilder.CreatePlane('fw-v4-land-sky',{size:1,sideOrientation:B.Mesh.DOUBLESIDE},scene);landSky.parent=cam;landSky.position.set(0,0,180);landSky.applyFog=false;landSky.isPickable=false;const landSkyMat=new B.StandardMaterial('fw-v4-land-sky-material',scene);landSkyMat.disableLighting=true;landSkyMat.backFaceCulling=false;landSkyMat.diffuseColor.set(1,1,1);landSkyMat.emissiveColor.set(1,1,1);landSky.material=landSkyMat;landSky.setEnabled(false);let skyVisible=true;
 function setSkyVisible(show){skyVisible=!!show;const middle=!!LAND_PALETTES[current];sky.setEnabled(show&&!middle);landSky.setEnabled(show&&middle);}
 const moon=new B.HemisphericLight('night-ambient',new V(-.2,1,-.4),scene);moon.diffuse.set(.54,.61,1);moon.groundColor.set(.25,.19,.37);moon.intensity=.82;
 const pink=new B.PointLight('castle-rose-uplight',new V(10,4,31),scene);pink.diffuse.set(1,.24,.51);pink.intensity=2.3;pink.range=35;
 const blue=new B.PointLight('castle-blue-uplight',new V(21,7,39),scene);blue.diffuse.set(.28,.42,1);blue.intensity=1.8;blue.range=35;pink.includedOnlyMeshes=fallbackCastleRoot.getChildMeshes();blue.includedOnlyMeshes=fallbackCastleRoot.getChildMeshes();const townLight=new B.PointLight('fw-warm-town-lanterns',new V(-7,5,27),scene);townLight.diffuse.set(.98,.66,.35);townLight.intensity=1.02;townLight.range=31;townLight.includedOnlyMeshes=[...parkRoot.getChildMeshes(),...courtFrontages.getChildMeshes(),...carouselRoot.getChildMeshes()];
 const balconyFill=new B.PointLight('balcony moonlight',new V(-2,1,2.4),scene);balconyFill.parent=cam;balconyFill.diffuse.set(.78,.70,1);balconyFill.intensity=.9;balconyFill.range=14;balconyFill.includedOnlyMeshes=balcony.getChildMeshes();
 const light=new B.PointLight('live-firework-reflection',new V(0,19,12),scene);light.diffuse.set(.4,.6,1);light.intensity=0;light.range=55;
 let current=-1,rendered=-Infinity,renderedAt=-Infinity,renderCost=0,slowFrames=0,qualityLevel=0,lastFlashKey=null,disposed=false,stageWidth=0,stageHeight=0,detailedCastle=null,authoredCarousel=null;
 const castleReady=mountNightCastle(scene,{B,parent:null,disposed:()=>disposed}).then(model=>{if(model&&!disposed){detailedCastle=model;model.setEnabled(current<0||current===0||current===4);pink.includedOnlyMeshes=model.getChildMeshes();blue.includedOnlyMeshes=model.getChildMeshes();fallbackCastleRoot.dispose(false,false);rendered=-Infinity;renderedAt=-Infinity;return true;}return false;}).catch(error=>{if(!disposed)console.warn("Original castle LOD unavailable; using compact 3D fallback",error);return false;});
 const carouselReady=mountNightCarousel(scene,{B,compact,disposed:()=>disposed}).then(model=>{if(model&&!disposed){authoredCarousel=model;model.root.setEnabled(current<0||current===0||current===4);townLight.includedOnlyMeshes=[...parkRoot.getChildMeshes(),...courtFrontages.getChildMeshes(),...model.root.getChildMeshes()];carouselRoot.dispose(false,false);rendered=-Infinity;renderedAt=-Infinity;return true;}return false;}).catch(error=>{if(!disposed)console.warn("Original carousel LOD unavailable; using compact 3D fallback",error);return false;});
 const ready=Promise.all([castleReady,carouselReady]);
 function frameView(index){const aspect=stageWidth&&stageHeight?stageWidth/stageHeight:1.45,v=SHOW_VISTAS[Math.max(0,index)]||SHOW_VISTAS[0],portrait=aspect<1.02;
  cam.position.set(...v.pos);const aim=[...v.aim];let vertical=.87;
  if(portrait){cam.fovMode=B.Camera.FOVMODE_HORIZONTAL_FIXED;cam.fov=index===4?.95:.88;vertical=2*Math.atan(Math.tan(cam.fov/2)/aspect);if(index===4)aim[1]=22.2;if(index===0){cam.position.set(10,5.8,14.5);aim[1]=8.8;}}
  else{cam.fovMode=B.Camera.FOVMODE_VERTICAL_FIXED;cam.fov=vertical;}
  cam.setTarget(new V(...aim));const skyH=2*180*Math.tan(vertical/2)*1.01;landSky.scaling.set(skyH*aspect,skyH,1);const t=Math.tan(vertical/2)/Math.tan(.87/2);balcony.scaling.x=clamp(aspect*t/1.45,.45,2.05);balcony.scaling.y=t;
 }
 function resize(w,h){if(disposed||w<1||h<1)return;if(w===stageWidth&&h===stageHeight)return;stageWidth=w;stageHeight=h;engine.resize();frameView(Math.max(0,current));renderedAt=-Infinity;}
 function selectStage(index){
  const panorama=index===0||index===4;
  parkRoot.setEnabled(panorama);castleCourt.setEnabled(index===0);for(const mountain of courtMaskedMountains)mountain.setEnabled(index!==0);courtFrontages.setEnabled(index===4);if(!fallbackCastleRoot.isDisposed())fallbackCastleRoot.setEnabled(panorama);if(detailedCastle&&!detailedCastle.isDisposed())detailedCastle.setEnabled(panorama);
  if(!carouselRoot.isDisposed())carouselRoot.setEnabled(panorama);if(authoredCarousel&&!authoredCarousel.root.isDisposed())authoredCarousel.root.setEnabled(panorama);
  pink.setEnabled(panorama);blue.setEnabled(panorama);townLight.setEnabled(panorama);balconyFill.setEnabled(index===4);balcony.setEnabled(index===4);
  lands.setStage(index);skyMat.diffuseTexture=skyTextures[index];landSkyMat.diffuseTexture=skyTextures[index];setSkyVisible(skyVisible);
  const pal=LAND_PALETTES[index];if(pal){moon.diffuse.set(...pal.moon);moon.groundColor.set(...pal.ground);scene.fogColor.set(...pal.fog);scene.fogDensity=.0045;scene.clearColor.set(...pal.fog,captureMode?0:1);scene.ambientColor.set(.21,.23,.28);}
  else{moon.diffuse.set(.54,.61,1);moon.groundColor.set(.25,.19,.37);scene.fogColor.set(.085,.09,.18);scene.fogDensity=.007;scene.clearColor.set(.016,.028,.065,captureMode?0:1);scene.ambientColor.set(.18,.20,.32);}
 }
 function render(index,time,flashes=[]){if(disposed)return false;index=clamp(index,0,4);const change=index!==current;if(change){current=index;frameView(index);selectStage(index);}
  const wall=globalThis.performance?.now?.()??time,targetFps=software?(qualityLevel?.45:.8):safeMobile?qualityLevel?7:11:qualityLevel?compact?9:14:compact?14:22;
  const burst=flashes.filter(b=>b.grade?.points>0&&time-b.now>=0&&time-b.now<1050).at(-1),flashKey=burst?.now??null,flashChanged=flashKey!==lastFlashKey;
  // Software rendering can block the event loop. Keep the real 3D view but
  // animate it less frequently; the independent input layer stays responsive.
  const flashFrame=software&&flashChanged&&wall-renderedAt>250;
  if(!change&&!flashFrame&&wall-renderedAt<1000/targetFps)return true;rendered=time;renderedAt=wall;lastFlashKey=flashKey;
  if(!reducedMotion){sky.rotation.y=time*.000005;if(LAND_PALETTES[index])skyTextures[index].uOffset=.008*Math.sin(time*.00007+index*.6);if(authoredCarousel)authoredCarousel.rotor.rotation.y=-time*.000065;else carouselRoot.rotation.y=time*.000065;moon.intensity=.78+.035*Math.sin(time*.0007);pink.intensity=2.2+.35*Math.sin(time*.0011);blue.intensity=1.8+.30*Math.cos(time*.0012);}
  lands.update(index,time,reducedMotion);if(index===0)castleCourt.update(time,reducedMotion);
  if(burst&&!reducedMotion){const age=(time-burst.now)/1050,c=B.Color3.FromHexString(burst.color||['#77c8ff','#ffd36d','#ef8fdb','#ff907f','#a5e4ac','#ffd9a0','#bfc9ff'][burst.type]||'#ffffff');light.diffuse.copyFrom(c);light.intensity=(LAND_PALETTES[index]?3.35:2.25)*Math.pow(1-age,1.6);const forward=cam.getDirection(B.Axis.Z),side=cam.getDirection(B.Axis.X),origin=cam.position.add(forward.scale(LAND_PALETTES[index]?48:22)).add(side.scale((burst.x/(stageWidth||1)-.5)*22));light.position.copyFrom(origin);light.position.y=LAND_PALETTES[index]?12.4:Math.max(15,light.position.y+7);}else light.intensity=0;
  scene.render();const after=globalThis.performance?.now?.()??wall;renderedAt=after;const cost=after-wall;renderCost=renderCost?renderCost*.88+cost*.12:cost;slowFrames=renderCost>28?slowFrames+1:Math.max(0,slowFrames-1);if(!captureMode&&!qualityLevel&&slowFrames>(software?4:12)){qualityLevel=1;engine.setHardwareScalingLevel(software?compact?1.9:1.65:safeMobile?1.75:compact?1.6:1.25);engine.resize();}return true;
 }
 function project(v,w,h){return V.Project(v,B.Matrix.Identity(),scene.getTransformMatrix(),new B.Viewport(0,0,w,h));}
 function glows(w,h){const list=current===0?[...lamps,...castleCourt.glows]:lands.lampPoints[current]||lamps;return list.filter(p=>current!==0||!p.hiddenInCourt).map(p=>project(p,w,h)).filter(p=>p.z>0&&p.z<1&&p.x>=0&&p.x<w&&p.y>=h*.48&&p.y<h&&(current!==4||(p.x>w*.085&&p.x<w*.915&&p.y<h*.88))).map((p,i)=>({x:p.x,y:p.y,r:i<3?6.5:3.8}));}
 function waterfallClips(w,h){return (lands.fallBounds[current]||[]).map(({a,b})=>[new V(a.x,b.y,b.z),new V(b.x,b.y,b.z),new V(b.x,a.y,a.z),new V(a.x,a.y,a.z)].map(p=>project(p,w,h)).map(p=>({x:clamp(p.x/w,0,1),y:clamp(p.y/h,0,1)})));}
 function riverClip(w,h){return (lands.riverBounds[current]||[]).map(p=>project(p,w,h)).map(p=>({x:clamp(p.x/w,0,1),y:clamp(p.y/h,0,1)}));}
 function discoveryMetadata(w,h){if(current!==2||!lands.discovery)return null;return lands.discovery.projectMetadata(v=>{const p=project(v,w,h);return{x:p.x/w,y:p.y/h};});}
 function setDiscoveryMotionVisible(on){lands.discovery?.cacheVisible(on);renderedAt=-Infinity;}
 // Project the exact closed scenic track for the static mobile terrain cache.
 // The moving train itself is omitted from transparent captures.
 function frontierTrainProjection(w,h){
  if(current!==3)return null;
  const route=lands.frontierTrainRoute();if(!route.length)return null;
  // Cache-only line of sight against the actual static 3D mountain and
  // foreground paddle steamer. A whole tiny car is suppressed near a
  // real occluder edge rather than drawn on top of its baked silhouette.
  // These rays run once while producing metadata, never during gameplay.
  const blockers=new Set((lands.roots[3]?.getChildMeshes()||[]).filter(m=>m.isEnabled()&&m.isVisible&&(!m.material||m.material.alpha>=.98)&&/riverboat|fBoat|sandstone-strata|island-ledge|mine-dark|mine-recess/i.test(m.name)));
  const clear=(p,i)=>{
   if(!blockers.size||!scene.pickWithRay)return true;
   const prev=route[Math.max(0,i-1)].p,next=route[Math.min(route.length-1,i+1)].p,dx=next[0]-prev[0],dz=next[2]-prev[2],l=Math.hypot(dx,dz)||1;
   for(const offset of [-.66,0,.66]){
    const target=new V(p[0]+dx/l*offset,p[1]+.88,p[2]+dz/l*offset),delta=target.subtract(cam.position),dist=delta.length();
    if(dist<1)continue;const ray=new B.Ray(cam.position.clone(),delta.scale(1/dist),dist-.38);
    if(scene.pickWithRay(ray,m=>blockers.has(m),true)?.hit)return false;
   }
   return true;
  };
  return {total:route.at(-1).d,route:route.map(({p,d,v},i)=>{
   const a=project(new V(...p),w,h),b=project(new V(p[0],p[1]+1.8,p[2]),w,h);
   const x=a.x/w,y=a.y/h,visible=v&&a.z>0&&a.z<1&&x>=0&&x<=1&&y>=.48&&y<=1&&clear(p,i);
   return {d,x:clamp(x,0,1),y:clamp(y,0,1),h:clamp(Math.abs(a.y-b.y)/h,.002,.12),v:visible};
  })};
 }
 function setFrontierTrainVisible(value){lands.setFrontierTrainVisible(value);renderedAt=-Infinity;}
 function frontierTrainState(){return lands.frontierTrainState();}
 return {scene,engine,cam,resize,render,glows,waterfallClips,riverClip,frontierTrainProjection,setFrontierTrainVisible,frontierTrainState,discoveryMetadata,setDiscoveryMotionVisible,setSkyVisible,ready,getStats(){return {software,qualityLevel,renderCostMs:Math.round(renderCost*10)/10,park:stats,castleCourt:castleCourt.stats,lands:lands.stats(),castle:detailedCastle?.metadata||fallbackCastleRoot.metadata,balcony:balcony.metadata,carousel:authoredCarousel?.root.metadata||carouselRoot.metadata};},dispose(){if(disposed)return;disposed=true;scene.dispose();engine.dispose();}};
}
