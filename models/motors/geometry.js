// Material-batched original low-poly geometry. Shared car model serves both the
// window diorama and full showroom, with a deliberately limited mobile LOD.
export function motorsBuilder(scene,root,prefix){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,compact=!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches;
 const groups=new Map(),materials=new Map(),cache=new Map(),uvbox=B.VertexData.CreateBox({size:1}),ballUnit=B.VertexData.CreateSphere({diameter:1,segments:compact?5:8});
 const zero=Q.Identity(),v=new V(),n=new V(),o=new V();
 function mat(k,h,gloss=.12,em=.02){if(materials.has(k))return materials.get(k);const m=new B.StandardMaterial(prefix+k,scene);m.diffuseColor=B.Color3.FromHexString(h);m.specularColor.set(gloss,gloss,gloss);m.specularPower=42;m.emissiveColor=m.diffuseColor.scale(em);materials.set(k,m);return m;}
 const palette={cream:['#e6d5b3',.05],oak:['#77503a',.16],oakDark:['#4b3023',.15],iron:['#37403e',.22],brass:['#bc9450',.48],black:['#292929',.12],leather:['#733d2e',.18],red:['#934138',.15],sage:['#40574a',.35],ivory:['#f2e6c9',.13],navy:['#3b556e',.04],plum:['#805260',.04],forest:['#64866d',.04],gold:['#d6b36c',.35],rose:['#dba2a3',.04],blue:['#92b7be',.04],white:['#e8e5d8',.04],glass:['#a2c8cf',.45],lamp:['#ffe9ba',.12,.55],steel:['#9b9b91',.34],stone:['#b7a28c',.07]};
 for(const [k,[h,g,e]] of Object.entries(palette))mat(k,h,g,e);
 materials.get('glass').alpha=.18;materials.get('glass').disableDepthWrite=true;
 function append(k,src,at,scale,q=zero){
  if(!groups.has(k))groups.set(k,{p:[],n:[],u:[],i:[]});const b=groups.get(k),base=b.p.length/3,R=B.Matrix.FromQuaternionToRef(q,new B.Matrix());
  for(let j=0;j<src.positions.length;j+=3){
   v.set(src.positions[j]*scale[0],src.positions[j+1]*scale[1],src.positions[j+2]*scale[2]);V.TransformCoordinatesToRef(v,R,o);b.p.push(o.x+at[0],o.y+at[1],o.z+at[2]);
   n.set(src.normals[j]/scale[0],src.normals[j+1]/scale[1],src.normals[j+2]/scale[2]);V.TransformNormalToRef(n,R,o);o.normalize();b.n.push(o.x,o.y,o.z);b.u.push(src.uvs?.[j/3*2]??0,src.uvs?.[j/3*2+1]??0);
  }for(const i of src.indices)b.i.push(base+i);
 }
 function cylinder(k,at,r,height,axis='y',top=1,seg=compact?10:16){
  const id=seg+'/'+top;if(!cache.has(id))cache.set(id,B.VertexData.CreateCylinder({height:1,diameterTop:top,diameterBottom:1,tessellation:seg}));
  const q=axis==='x'?Q.RotationAxis(B.Axis.Z,Math.PI/2):axis==='z'?Q.RotationAxis(B.Axis.X,Math.PI/2):zero;append(k,cache.get(id),at,[r*2,height,r*2],q);
 }
 const box=(k,x,y,z,w,h,d,yaw=0)=>append(k,uvbox,[x,y,z],[w,h,d],yaw?Q.RotationAxis(B.Axis.Y,yaw):zero);
 const ball=(k,x,y,z,rx,ry=rx,rz=rx)=>append(k,ballUnit,[x,y,z],[2*rx,2*ry,2*rz]);
 function rod(k,a,b,r=.035,seg=6){const A=V.FromArray(a),D=V.FromArray(b).subtract(A),l=D.length();if(l<1e-6)return;const id=seg+'/1';if(!cache.has(id))cache.set(id,B.VertexData.CreateCylinder({height:1,diameter:1,tessellation:seg}));append(k,cache.get(id),A.add(D.scale(.5)).asArray(),[r*2,l,r*2],Q.FromUnitVectorsToRef(V.Up(),D.normalize(),new Q()));}
 function ring(k,centre,r,thick,axis='z',count=compact?16:24,span=Math.PI*2,start=0){
  const p=t=>axis==='x'?[centre[0],centre[1]+r*Math.cos(t),centre[2]+r*Math.sin(t)]:axis==='y'?[centre[0]+r*Math.cos(t),centre[1],centre[2]+r*Math.sin(t)]:[centre[0]+r*Math.cos(t),centre[1]+r*Math.sin(t),centre[2]];
  for(let j=0;j<count;j++)rod(k,p(start+j*span/count),p(start+(j+1)*span/count),thick);
 }
 function paint(name,w,h,draw){const t=new B.DynamicTexture(prefix+name,{width:w,height:h},scene,true),c=t.getContext();draw(c,w,h);t.update();t.anisotropicFilteringLevel=compact?2:4;const m=new B.StandardMaterial(prefix+name+'-material',scene);m.diffuseTexture=t;m.specularColor.set(.05,.05,.05);m.emissiveColor.set(.15,.12,.09);m.backFaceCulling=false;return m;}
 function plane(name,x,y,z,w,h,yaw,m){const p=B.MeshBuilder.CreatePlane(prefix+name,{width:w,height:h},scene);p.position.set(x,y,z);p.rotation.y=yaw;p.material=m;p.parent=root;p.isPickable=false;return p}
 function ground(name,x,z,w,d,m,y=.03){const p=B.MeshBuilder.CreateGround(prefix+name,{width:w,height:d},scene);p.position.set(x,y,z);p.material=m;p.parent=root;p.isPickable=false;return p;}
 function finish(){let vertices=0,triangles=0;for(const [k,b] of groups){if(!b.i.length)continue;const mesh=new B.Mesh(prefix+k+'-batch',scene),vd=new B.VertexData();vd.positions=b.p;vd.normals=b.n;vd.uvs=b.u;vd.indices=b.i;vd.applyToMesh(mesh);mesh.material=materials.get(k);mesh.parent=root;mesh.isPickable=false;mesh.receiveShadows=true;vertices+=b.p.length/3;triangles+=b.i.length/3;}return {batches:groups.size,vertices,triangles};}
 return {box,ball,cylinder,rod,ring,paint,plane,ground,finish};
}
// 1911-era touring-car homage: handmade chassis, narrow hood & brass radiator,
// open four-passenger seats, folded canopy, wood-spoked wheels and curved fenders.
export function touringCar(g,x,y,z,scale=1){
 const s=scale,p=(a,b,c)=>[x+a*s,y+b*s,z+c*s],box=(k,a,b,c,w,h,d)=>g.box(k,...p(a,b,c),w*s,h*s,d*s),ball=(k,a,b,c,r,ry=r,rz=r)=>g.ball(k,...p(a,b,c),r*s,ry*s,rz*s),rod=(k,a,b,r)=>g.rod(k,p(...a),p(...b),r*s),cyl=(k,a,b,c,r,h,axis='y')=>g.cylinder(k,p(a,b,c),r*s,h*s,axis),ring=(k,a,b,c,r,t,axis='x',n=24,span=Math.PI*2,start=0)=>g.ring(k,p(a,b,c),r*s,t*s,axis,n,span,start);
 box('iron',0,.65,0,1.72,.20,3.9);
 for(const a of [-1,1]){
  for(const c of [-1.38,1.38]){
   ring('black',a*.93,.57,c,.46,.085,'x');ring('oak',a*.93,.57,c,.366,.032,'x');cyl('brass',a*.94,.57,c,.084,.17,'x');
   for(let j=0;j<12;j++){let t=j*Math.PI/6;rod('oak',[a*.93,.57,c],[a*.93,.57+.34*Math.cos(t),c+.34*Math.sin(t)],.023);}
   // Curved silhouette of the metal mudguards, with visible body color.
   ring('sage',a*.93,.57,c,.60,.075,'x',12,Math.PI,0);
  }
  box('oakDark',a*1.02,.61,0,.31,.13,1.85);box('gold',a*1.02,.69,0,.27,.028,1.67);
  rod('brass',[a*.64,1.22,.25],[a*.64,2.14,.25],.032);
 }
 box('sage',0,.98,.25,1.62,.58,1.66);box('sage',0,.92,1.10,1.28,.48,1.18);
 box('brass',0,1.0,1.70,1.15,.94,.13);box('black',0,1.0,1.774,.94,.76,.024);
 for(let a=-.4;a<.45;a+=.095)box('brass',a,1.0,1.79,.022,.72,.024);
 box('sage',0,1.55,1.14,1.22,.12,1.09);
 for(const a of [-.78,.78]){cyl('brass',a,1.25,1.59,.215,.19,'z');cyl('ivory',a,1.25,1.70,.164,.048,'z');rod('brass',[a,1.05,1.57],[a,1.25,1.57],.043);}
 for(const c of [.27,-.91]){box('leather',0,1.28,c,1.42,.23,.67);box('leather',0,1.59,c-.30,1.40,.48,.16);for(const a of [-.52,-.26,0,.26,.52])box('oak',a,1.6,c-.214,.021,.37,.025);}
 box('sage',0,.97,-1.17,1.70,.63,1.42);box('leather',0,1.34,-.88,1.31,.20,.69);box('leather',0,1.69,-1.25,1.38,.51,.19);
 box('oakDark',0,1.85,-1.82,1.5,.25,.34);
 for(const a of [-.62,.62]){rod('steel',[a,1.38,-1.64],[a,1.94,-1.69],.045);rod('steel',[a,1.94,-1.69],[a,2.10,-1.15],.039);}
 box('glass',0,1.91,.24,1.2,.53,.035);for(const Y of [1.64,2.19])rod('brass',[-.64,Y,.24],[.64,Y,.24],.03);
 rod('brass',[-.37,1.34,.5],[-.37,1.84,.35],.028);ring('oakDark',-.37,1.85,.34,.23,.035,'y',16);
 box('gold',0,.75,1.98,1.48,.10,.12);box('oakDark',0,.89,-1.93,.53,.27,.17);
 for(const a of [-.66,.66])ball('red',a,1.0,-1.94,.065);
}
export function framedText(c,w,h,main,sub,bg='#27463d',fg='#f3dfae'){
 c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle='#bb9252';c.lineWidth=Math.max(3,h*.05);c.strokeRect(h*.05,h*.05,w-h*.1,h*.1);c.strokeStyle=fg;c.lineWidth=Math.max(1,h*.009);c.strokeRect(h*.105,h*.105,w-h*.21,h*.21);
 c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font='bold '+Math.round(h*(sub?.36:.48))+'px Georgia';c.fillText(main,w/2,h*(sub?.40:.5),w-h*.18);
 if(sub){c.font='italic '+Math.round(h*.18)+'px Georgia';c.fillText(sub,w/2,h*.75,w-h*.18);}
}
