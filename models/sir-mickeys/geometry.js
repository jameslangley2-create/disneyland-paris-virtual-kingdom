import {weldUnusedUvs} from '../fantasyland/compact-primitive.js?v=1';
import {compactRod} from '../fantasyland/carousel-mesh.js?v=royal-gardens-final';
// Material-batched medieval storefront and retail dressing; all geometry authored locally.
export function boutiqueBuilder(scene,root,prefix,options={}){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,compact=!!options.lowMemory||(options.compact??!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches),lowMemory=!!options.lowMemory,textureCap=lowMemory?256:compact?384:Infinity;
 const groups=new Map(),materials=new Map(),cache=new Map(),uvbox=B.VertexData.CreateBox({size:1}),ballUnit=B.VertexData.CreateSphere({diameter:1,segments:compact?5:6}),smallBall=B.VertexData.CreateSphere({diameter:1,segments:3}),mediumBall=B.VertexData.CreateSphere({diameter:1,segments:4});
 const exteriorLOD=compact&&prefix.startsWith('sir-mickeys-ext-'),weldedBalls=new Map();if(exteriorLOD)for(const a of [smallBall,mediumBall,ballUnit])weldedBalls.set(a,weldUnusedUvs(a));
 const zero=Q.Identity(),v=new V(),n=new V(),o=new V();let localRotation=null;
 function withYaw(x,z,angle,fn){const prior=localRotation;localRotation={x,z,c:Math.cos(angle),s:Math.sin(angle)};try{return fn();}finally{localRotation=prior;}}
 function mat(k,h,gloss=.12,em=.02){if(materials.has(k))return materials.get(k);const m=new B.StandardMaterial(prefix+k,scene);m.diffuseColor=B.Color3.FromHexString(h);m.specularColor.set(gloss,gloss,gloss);m.specularPower=42;m.backFaceCulling=false;m.twoSidedLighting=true;m.emissiveColor=m.diffuseColor.scale(em);materials.set(k,m);return m;}
 const palette={tentOrange:['#d98a41',.08,.15],tentCream:['#f7d8a0',.06,.12],tentPurple:['#7864a2',.12,.11],tentDark:['#36305e',.12,.08],plasterCream:['#eee1bd',.07,.08],archStone:['#c49475',.09,.06],stonePale:['#d6c5a0',.08,.07],beanBright:['#6f9c50',.14],beanMid:['#438047',.13],beanDark:['#2a583a',.10],horseCream:['#e5c79a',.14,.10],horseMane:['#9a6743',.1],horseBlue:['#265ab8',.2,.10],horseRed:['#b94236',.15,.09],knightSilver:['#a5afb6',.35,.08],knightShade:['#64727e',.25],goofySkin:['#df986a',.12,.08],goofyDark:['#2d2929',.09],goofyNose:['#1b1b24',.24],mouth:['#6f2728',.12],teeth:['#fff2d1',.12,.12],cream:['#e6d5b3',.05],oak:['#77503a',.16],oakDark:['#4b3023',.15],iron:['#37403e',.22],brass:['#bc9450',.48],black:['#292929',.12],leather:['#733d2e',.18],red:['#934138',.15],sage:['#40574a',.35],ivory:['#f2e6c9',.13],navy:['#3b556e',.04],plum:['#805260',.04],forest:['#64866d',.04],gold:['#d6b36c',.35],rose:['#dba2a3',.04],blue:['#92b7be',.04],white:['#e8e5d8',.04],glass:['#a2c8cf',.45],lamp:['#ffe9ba',.12,.55],steel:['#9b9b91',.34],stone:['#b7a28c',.07],sand:['#bfa988',.08],mortar:['#b09e85',.05],plaster:['#bba48a',.05],roof:['#983f4b',.08],roofDark:['#72323b',.10],roofLight:['#c47173',.09],teal:['#326f75',.11],tealDark:['#25565a',.09],vine:['#426854',.06],vineDark:['#345a40',.05],leaf:['#608352',.06],leafLight:['#82a967',.06],leafDark:['#426d45',.06],earth:['#725336',.04],violet:['#48375f',.05],lavender:['#b49ac5',.06],ruby:['#8e293e',.11],ivoryRoyal:['#e8dbc0',.08],royal:['#294d72',.09],indigo:['#303b68',.08],forestDark:['#426747',.06],charcoal:['#454551',.08],russet:['#885945',.08],roseBrocade:['#b48ba9',.07],wizard:['#33315f',.06],mosaic:['#967257',.05],greenGlass:['#559686',.09,.08],amberGlass:['#e2b876',.09,.12],violetGlass:['#8774ac',.09,.09]};
 for(const [k,[h,g,e]] of Object.entries(palette))mat(k,h,g,e);
 // Subtle generated grain/cloth texture, reused across material colors.
 // One tiny RGBA texture per surface family, not one texture per mesh.
 function grain(kind){
  const N=lowMemory?64:compact?96:128,p=new Uint8Array(N*N*4);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const u=x/N,v=y/N,n=(Math.sin(x*12.9898+y*78.233)*43758.5453)%1,rand=n-Math.floor(n);
   let f=.94+rand*.046;
   if(kind==='oak'){const grain=Math.sin(2*Math.PI*(19*u+.22*Math.sin(2*Math.PI*v)+.10*Math.sin(9*v)));f=.88+.070*grain+.040*rand-.065*Math.max(0,Math.cos(2*Math.PI*(7*u+.14*Math.sin(9*v)))-.73);}
   else if(kind==='cloth'){f=.91+.038*Math.sin(x*2.17)*Math.cos(y*2.17)+.04*rand;const thread=Math.max(0,Math.cos(2*Math.PI*(4*u+4*v))-.93)+Math.max(0,Math.cos(2*Math.PI*(4*u-4*v))-.93);f-=thread*.28;}
   else if(kind==='stone'){f=.87+.085*rand+.035*Math.sin(x*.37)*Math.cos(y*.44);if(rand<.07)f-=.09;}
   else if(kind==='roof'){
    const row=Math.floor(v*17),vv=v*17-row,col=(u*9+(row%2)*.50),tile=Math.floor(col),uu=col-tile;
    const tileNoise=Math.sin(row*37.21+tile*17.34)*.5+.5;
    f=.74+.15*tileNoise+.038*rand+.035*Math.sin(x*.5)*Math.cos(y*.4);
    // Fine shingle overlap and staggered joints, not a flat photo plane.
    if(vv<.07)f-=.14;if(vv>.90)f+=.09;if(uu<.035||uu>.965)f-=.10;
   }
   const q=Math.round(Math.max(.68,Math.min(1,f))*255);p.set([q,q,q,255],(y*N+x)*4);
  }
  const t=B.RawTexture.CreateRGBATexture(p,N,N,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);t.name=prefix+kind+'-grain';t.anisotropicFilteringLevel=compact?2:4;t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;return t;
 }
 for(const [kind,keys] of [['oak',['oak','oakDark','leather']],['stone',['sand','plaster','stone','mortar','plasterCream','archStone','stonePale']],['cloth',['tentOrange','tentCream','horseBlue','horseRed','royal','wizard','indigo','ruby','lavender','roseBrocade','ivory','ivoryRoyal','charcoal','russet','forestDark','violet','rose']],['roof',['roof','roofDark','roofLight','tealDark']]]){
  const t=grain(kind);for(const k of keys)materials.get(k).diffuseTexture=t;
 }
 materials.get('glass').alpha=.18;materials.get('glass').disableDepthWrite=true;
 function append(k,src,at,scale,q=zero){
  if(!groups.has(k))groups.set(k,{p:[],n:[],u:[],i:[]});const b=groups.get(k),base=b.p.length/3,R=B.Matrix.FromQuaternionToRef(q,new B.Matrix());
  for(let j=0;j<src.positions.length;j+=3){
   v.set(src.positions[j]*scale[0],src.positions[j+1]*scale[1],src.positions[j+2]*scale[2]);V.TransformCoordinatesToRef(v,R,o);let px=o.x+at[0],pz=o.z+at[2];if(localRotation){const {x,z,c,s}=localRotation,dx=px-x,dz=pz-z;px=x+dx*c+dz*s;pz=z-dx*s+dz*c;}b.p.push(px,o.y+at[1],pz);
   n.set(src.normals[j]/scale[0],src.normals[j+1]/scale[1],src.normals[j+2]/scale[2]);V.TransformNormalToRef(n,R,o);o.normalize();if(localRotation){const {c,s}=localRotation,nx=o.x,nz=o.z;o.x=nx*c+nz*s;o.z=-nx*s+nz*c;}b.n.push(o.x,o.y,o.z);b.u.push(src.uvs?.[j/3*2]??0,src.uvs?.[j/3*2+1]??0);
  }for(const i of src.indices)b.i.push(base+i);
 }
 function cylinder(k,at,r,height,axis='y',top=1,seg=compact?10:16){
  seg=Math.min(seg,r>1.0&&height>1.0?(compact?24:36):(compact?10:16));const id=seg+'/'+top;if(!cache.has(id))cache.set(id,B.VertexData.CreateCylinder({height:1,diameterTop:top,diameterBottom:1,tessellation:seg}));
  const q=axis==='x'?Q.RotationAxis(B.Axis.Z,Math.PI/2):axis==='z'?Q.RotationAxis(B.Axis.X,Math.PI/2):zero;append(k,cache.get(id),at,[r*2,height,r*2],q);
 }
 const box=(k,x,y,z,w,h,d,yaw=0)=>append(k,uvbox,[x,y,z],[w,h,d],yaw?Q.RotationAxis(B.Axis.Y,yaw):zero);
 const ball=(k,x,y,z,rx,ry=rx,rz=rx)=>{const src=Math.max(rx,ry,rz)<=.105?smallBall:Math.max(rx,ry,rz)<=.32?mediumBall:ballUnit;append(k,exteriorLOD&&!materials.get(k).diffuseTexture?weldedBalls.get(src):src,[x,y,z],[2*rx,2*ry,2*rz]);};
 function rod(k,a,b,r=.035,seg=6){seg=Math.min(seg,6);const A=V.FromArray(a),D=V.FromArray(b).subtract(A),l=D.length();if(l<1e-6)return;const weld=exteriorLOD&&r<=.085&&!materials.get(k).diffuseTexture,id=(weld?'rod/':'')+seg+'/1';if(!cache.has(id))cache.set(id,weld?compactRod(seg):B.VertexData.CreateCylinder({height:1,diameter:1,tessellation:seg}));append(k,cache.get(id),A.add(D.scale(.5)).asArray(),[r*2,l,r*2],Q.FromUnitVectorsToRef(V.Up(),D.normalize(),new Q()));}
 function ring(k,centre,r,thick,axis='z',count=compact?16:24,span=Math.PI*2,start=0){
  count=Math.min(count,compact?12:14);const p=t=>axis==='x'?[centre[0],centre[1]+r*Math.cos(t),centre[2]+r*Math.sin(t)]:axis==='y'?[centre[0]+r*Math.cos(t),centre[1],centre[2]+r*Math.sin(t)]:[centre[0]+r*Math.cos(t),centre[1]+r*Math.sin(t),centre[2]];
  for(let j=0;j<count;j++)rod(k,p(start+j*span/count),p(start+(j+1)*span/count),thick);
 }
 // Surface helper: directly authored quads, fan triangles, and curved cloth.
 function poly(k,pts,tris){const normals=[],flat=pts.flat(),seen=new Set(),idx=[];for(let i=0;i<tris.length;i+=3){const t=tris.slice(i,i+3),key=t.slice().sort((a,b)=>a-b).join(",");if(!seen.has(key)){seen.add(key);idx.push(...t);}}B.VertexData.ComputeNormals(flat,idx,normals);append(k,{positions:flat,indices:idx,normals,uvs:pts.flatMap(([x,y,z])=>[x*.3+z*.3,y*.3])},[0,0,0],[1,1,1]);}
 function surface(k,uSteps,vSteps,fn,double=false){if(compact){uSteps=Math.min(uSteps,18);vSteps=Math.min(vSteps,20);}const pts=[],idx=[];for(let i=0;i<=uSteps;i++)for(let j=0;j<=vSteps;j++)pts.push(fn(i/uSteps,j/vSteps));for(let i=0;i<uSteps;i++)for(let j=0;j<vSteps;j++){const a=i*(vSteps+1)+j,b=a+1,c=a+vSteps+1,d=c+1;idx.push(a,c,b,b,c,d);}poly(k,pts,idx);}
 function tapered(k,rows,seg=compact?12:20){surface(k,rows.length-1,seg,(u,v)=>{const ix=Math.min(rows.length-2,Math.floor(u*(rows.length-1))),t=u*(rows.length-1)-ix;const a=rows[ix],b=rows[ix+1],r=a.map((q,i)=>q+(b[i]-q)*t),ang=v*Math.PI*2;return [r[0]+r[3]*Math.sin(ang),r[1],r[2]+r[4]*Math.cos(ang)];});}
 function arch(k,x,y,z,rise,wide,thick=.17,depth=.22,seg=compact?12:22){const ring=(i,out,front)=>{const a=Math.PI*i/seg;return[x+(wide+out*thick)*Math.cos(a),y+(rise+out*thick)*Math.sin(a),z+front*depth/2];};for(let i=0;i<seg;i++){const p=[ring(i,0,1),ring(i+1,0,1),ring(i+1,1,1),ring(i,1,1),ring(i,0,-1),ring(i+1,0,-1),ring(i+1,1,-1),ring(i,1,-1)];poly(k,p,[0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,2,6,7,2,7,3]);}}
 function paint(name,w,h,draw){const scale=Math.min(1,textureCap/Math.max(w,h)),W=Math.max(64,Math.round(w*scale)),H=Math.max(64,Math.round(h*scale));const t=new B.DynamicTexture(prefix+name,{width:W,height:H},scene,true),c=t.getContext();c.scale(W/w,H/h);draw(c,w,h);t.update();t.anisotropicFilteringLevel=compact?2:4;const m=new B.StandardMaterial(prefix+name+'-material',scene);m.diffuseTexture=t;m.specularColor.set(.05,.05,.05);m.emissiveColor.set(.15,.12,.09);m.backFaceCulling=false;return m;}
 function plane(name,x,y,z,w,h,yaw,m){const p=B.MeshBuilder.CreatePlane(prefix+name,{width:w,height:h},scene);p.position.set(x,y,z);p.rotation.y=yaw;p.material=m;p.parent=root;p.isPickable=false;return p}
 function ground(name,x,z,w,d,m,y=.03){const p=B.MeshBuilder.CreateGround(prefix+name,{width:w,height:d},scene);p.position.set(x,y,z);p.material=m;p.parent=root;p.isPickable=false;return p;}
 function finish(){let vertices=0,triangles=0,batches=0;for(const [k,b] of groups){if(!b.i.length)continue;const mesh=new B.Mesh(prefix+k+'-batch',scene),vd=new B.VertexData();vd.positions=Float32Array.from(b.p);b.p.length=0;vd.normals=Float32Array.from(b.n);b.n.length=0;vd.uvs=Float32Array.from(b.u);b.u.length=0;const I=vd.positions.length/3<=65535?Uint16Array:Uint32Array;vd.indices=I.from(b.i);b.i.length=0;vd.applyToMesh(mesh);mesh.material=materials.get(k);mesh.parent=root;mesh.isPickable=false;mesh.receiveShadows=!compact&&!lowMemory;vertices+=vd.positions.length/3;triangles+=vd.indices.length/3;batches++;}groups.clear();cache.clear();materials.clear();return {batches,vertices,triangles};}
 return {box,ball,cylinder,rod,ring,poly,surface,tapered,arch,paint,plane,ground,finish,compact,withYaw};
}
