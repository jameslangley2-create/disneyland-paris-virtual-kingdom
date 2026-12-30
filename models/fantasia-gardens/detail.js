// Original, material-batched Victorian garden fittings and foaming fountains.
// Direct vertex-buffer assembly avoids hundreds of temporary Mesh objects.
import {pond,floral,entryBeds,streamGardens,viewGazebos} from './layout.js?v=garden7';
export function buildGardenDetails(scene,root,shadows,compact,reducedMotion=()=>false){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,M=B.MeshBuilder;
 const palette={iron:'#244c42',ironDark:'#193a34',gold:'#b49a62',cream:'#f6e6ca',stone:'#d6c3a5',sand:'#bca78a',moss:'#66824e',rock:'#8f9584',rockLight:'#b0ae95',green:'#356644',lightLeaf:'#789952',pink:'#cc718c',yellow:'#debf63',white:'#f0e1c3',globe:'#f5dfb2',roof:'#a85966',roofDark:'#754754',water:'#589ca0',foam:'#d3f3e9',jet:'#a9e5e7'};
 const mats={},groups=new Map(),zero=Q.Identity();for(const [k,col] of Object.entries(palette)){const m=mats[k]=new B.StandardMaterial('fantasia-detail-'+k,scene);m.diffuseColor=B.Color3.FromHexString(col);m.specularColor.set(.075,.075,.075);if(['iron','gold','ironDark','water','jet','foam'].includes(k)){m.specularColor.set(.28,.31,.31);m.specularPower=70;}if(k==='globe')m.emissiveColor.set(.40,.26,.12);if(k==='water')m.emissiveColor.set(.04,.11,.12);if(k==='foam'){m.emissiveColor.set(.19,.28,.26);m.alpha=.75;}if(k==='jet'){m.emissiveColor.set(.15,.26,.26);m.alpha=.77;}}
 let seed=381;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const boxUnit=B.VertexData.CreateBox({size:1}),sphereUnit=B.VertexData.CreateSphere({diameter:1,segments:compact?4:6}),tinyUnit=B.VertexData.CreatePolyhedron({type:1,size:.50}),rockUnit=B.VertexData.CreatePolyhedron({type:2,size:1}),cylinders=new Map();
 const vv=new V(),nn=new V(),out=new V(),rodUnits=new Map();
 function append(key,src,x,y,z,sx=1,sy=1,sz=1,q=zero,shade=1,section=key){
  if(!groups.has(section))groups.set(section,{key,p:[],n:[],uv:[],c:[],i:[]});const b=groups.get(section),start=b.p.length/3,mat=B.Matrix.FromQuaternionToRef(q,new B.Matrix());
  for(let k=0;k<src.positions.length;k+=3){vv.set(src.positions[k]*sx,src.positions[k+1]*sy,src.positions[k+2]*sz);V.TransformCoordinatesToRef(vv,mat,out);b.p.push(out.x+x,out.y+y,out.z+z);nn.set(src.normals[k]/sx,src.normals[k+1]/sy,src.normals[k+2]/sz);V.TransformNormalToRef(nn,mat,out);out.normalize();b.n.push(out.x,out.y,out.z);b.uv.push(src.uvs?.[k/3*2]??0,src.uvs?.[k/3*2+1]??0);b.c.push(shade,shade,shade,1);}
  for(const i of src.indices)b.i.push(start+i);
 }
 function cyl(k,x,y,z,r,h,n=12,top=1,yaw=0,sx=1,sz=1){const a=n+'/'+top;if(!cylinders.has(a))cylinders.set(a,B.VertexData.CreateCylinder({height:1,diameterBottom:1,diameterTop:top,tessellation:n}));append(k,cylinders.get(a),x,y,z,2*r*sx,h,2*r*sz,Q.RotationAxis(B.Axis.Y,yaw));}
 function ball(k,x,y,z,rx,ry=rx,rz=rx,shade=1){append(k,Math.max(rx,ry,rz)<.14?tinyUnit:sphereUnit,x,y,z,rx*2,ry*2,rz*2,zero,shade);}
 function box(k,x,y,z,w,h,d,yaw=0){append(k,boxUnit,x,y,z,w,h,d,yaw?Q.RotationAxis(B.Axis.Y,yaw):zero);}
 function rod(k,a,b,r,n=6,section=k){
  const A=V.FromArray(a),D=V.FromArray(b).subtract(A),len=D.length();if(len<.00001)return;const m=A.add(D.scale(.5)),q=Q.FromUnitVectorsToRef(V.Up(),D.normalizeToNew(),new Q());
  // Open-sided rods are visually joined to their neighbours, so endcaps
  // and duplicated normals from the general cylinder primitive are wasted.
  if(!rodUnits.has(n)){const p=[],i=[],normals=[],uvs=[];for(let j=0;j<n;j++){const t=j*Math.PI*2/n,xx=Math.cos(t),zz=Math.sin(t);for(const y of [-.5,.5]){p.push(xx*.5,y,zz*.5);normals.push(xx,0,zz);uvs.push(j/n,y+.5);}}for(let j=0;j<n;j++){const a=j*2,b=((j+1)%n)*2;i.push(a,b,a+1,b,b+1,a+1);}rodUnits.set(n,{positions:p,indices:i,normals,uvs});}
  append(k,rodUnits.get(n),m.x,m.y,m.z,2*r,len,2*r,q,1,section);
 }
 function verticalLoop(k,a,b,y,rh,rv,th=.015){const n=compact?6:8;for(let j=0;j<n;j++){const t=j*Math.PI*2/n,u=t+Math.PI*2/n,point=p=>[a[0]+b[0]*rh*Math.cos(p),y+rv*Math.sin(p),a[2]+b[2]*rh*Math.cos(p)];rod(k,point(t),point(u),th,4);}}
 function stoneCourses(b,rmargin,y,segments){
  for(let j=0;j<segments;j++){const a=j*Math.PI*2/segments+.006,x=b.x+(b.rx+rmargin)*Math.cos(a),z=b.z+(b.rz+rmargin)*Math.sin(a);rod('sand',[x,.14,z],[x,y,z],.014,4);}
 }
 // Authentic low, narrow iron rail topped by a row of small circular tracery.
 function wroughtFence(b,base,upper,count){
  const point=(a,y)=>[b.x+(b.rx-.045)*Math.cos(a),y,b.z+(b.rz-.045)*Math.sin(a)];
  for(let j=0;j<count;j++){const a=j*Math.PI*2/count,d=(j+1)*Math.PI*2/count,p=point(a,upper),q=point(d,upper);rod('iron',p,q,.025);rod('ironDark',point(a,base+.10),point(d,base+.10),.017);rod('iron',point(a,base),p,j%5===0?.035:.015);
   const m=(a+d)/2,mid=point(m,upper-.16),dir=new V(-b.rx*Math.sin(m),0,b.rz*Math.cos(m)).normalize();if(j%2===0)verticalLoop('iron',mid,dir.asArray(),upper-.15,.100,.098,.011);if(j%5===0)ball('iron',p[0],p[1]+.036,p[2],.045,.064,.045);}
 }
 wroughtFence(pond,.40,1.10,compact?76:96);stoneCourses(pond,.004,.30,64);
 wroughtFence(floral,.65,1.16,compact?62:80);stoneCourses(floral,.004,.52,48);
 // Hotel-front planters provide a strong seasonal flower band either side
 // of the entrance, preserving the broad split circulation routes.
 for(const b of entryBeds){
  stoneCourses(b,.004,.52,30);
  for(const sign of [-1,1]){const x=b.x+sign*(b.rx-.6),z=b.z;
   cyl('cream',x,.84,z,.22,.39,12,.80);cyl('gold',x,1.05,z,.28,.085,12,1);
   cyl('cream',x,1.20,z,.32,.23,12,.64);
   for(let j=0;j<18;j++){const a=j*2.39996,r=.27*Math.sqrt((j+.5)/18);ball(j%3?'green':'lightLeaf',x+r*Math.cos(a),1.31+.12*rand(),z+r*Math.sin(a),.08,.10,.084);ball(j%2?'pink':'yellow',x+r*Math.cos(a),1.43+.07*rand(),z+r*Math.sin(a),.07,.065,.07);}
  }
 }
 // Four triple opal-globe lamps within the established flower/pond footprint,
 // not external path obstacles. Hanging floral baskets on curving brackets.
 const lanterns=[-1,1].flatMap(s=>[{x:s*(pond.rx-.24),z:pond.z-.05,y:.39},{x:s*(floral.rx-.25),z:floral.z,y:.63}]);
 for(const p of lanterns){const x=p.x,z=p.z,y=p.y;
  cyl('stone',x,y+.14,z,.23,.28,12);cyl('ironDark',x,y+.57,z,.13,.68,12,.65);cyl('iron',x,y+1.67,z,.063,1.98,12,.72);cyl('gold',x,y+2.56,z,.115,.10,8);ball('globe',x,y+2.89,z,.18,.225,.18);
  for(const d of [-1,1]){const s=Math.sign(x),dx=d*.31;
   rod('iron',[x,y+2.46,z],[x+dx,y+2.36,z],.026);rod('iron',[x+dx,y+2.36,z],[x+dx,y+2.54,z],.025);ball('globe',x+dx,y+2.69,z,.145,.174,.145);cyl('iron',x+dx,y+2.52,z,.08,.10,8);
   rod('iron',[x,y+1.95,z],[x+dx,y+1.93,z],.023);rod('iron',[x+dx,y+1.93,z],[x+dx,y+1.66,z],.015);cyl('gold',x+dx,y+1.60,z,.13,.12,10,.65);
   for(let j=0;j<11;j++){const a=j*2.4;ball('green',x+dx+.12*Math.cos(a),y+1.65-.06*rand(),z+.12*Math.sin(a),.07,.11,.065);ball(j%2?'pink':'white',x+dx+.13*Math.cos(a),y+1.77-.09*rand(),z+.13*Math.sin(a),.048,.040,.048);}
  }
 }
 // Central pool foaming jets: low vertical rise on the entry-side semicircle,
 // matched smaller arcs at each flank, leaving the floral portrait visible.
 function ring(x,y,z,r){for(let j=0;j<20;j++){const a=j*Math.PI/10,b=a+Math.PI/10;rod('foam',[x+r*Math.cos(a),y,z+r*Math.sin(a)],[x+r*Math.cos(b),y,z+r*Math.sin(b)],.009,4,'pool-foam');}}
 function waterLine(a,b,h,r,label='pool-jet'){
  let last=a;const n=label==='pool-jet-fall'?6:compact?8:10;for(let j=1;j<=n;j++){const t=j/n,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+4*h*t*(1-t),a[2]+(b[2]-a[2])*t];rod('jet',last,p,r*(1-.40*t),5,label);last=p;}
 }
 for(let j=0;j<15;j++){
  const x=(j-7)*.72,z=pond.z+pond.rz*.48+pond.rz*.12*Math.cos((j-7)*.22),h=.70+.58*Math.cos((j-7)*.21);
  cyl('gold',x,.37,z,.043,.075,8);rod('jet',[x,.39,z],[x,.38+h,z],.026,6,'pool-jet-vertical');
  for(let k=0;k<3;k++){const a=k*Math.PI*2/3+j*.8;waterLine([x,.39+h*.82,z],[x+.24*Math.cos(a),.38,z+.24*Math.sin(a)],.075,.010,'pool-jet-fall');}
  ring(x,.395,z,.18+.06*rand());ring(x,.397,z,.34);
 }
 for(const s of [-1,1]){
   const x=s*pond.rx*.72,z=pond.z-.57;cyl('gold',x,.37,z,.065,.085,10);for(let j=0;j<3;j++)waterLine([x,.40,z+j*.13],[x-s*(1.15+j*.12),.39,z+.48+j*.09],.85-j*.14,.026);
   ring(x-s*1.27,.397,z+.63,.30);ring(x-s*1.27,.398,z+.63,.54);
   // Planting pockets on the low banks: water-loving iris/grass and pale
   // stones break up the otherwise completely bare geometric pool.
   for(let j=0;j<11;j++){const a=(s===1?0:Math.PI)+(j-5)*.095,xx=pond.x+(pond.rx-.53)*Math.cos(a),zz=pond.z+(pond.rz-.42)*Math.sin(a);
    append('rock',rockUnit,xx,.38,zz,.30+.08*rand(),.17,.26,Q.RotationAxis(B.Axis.Y,rand()*6.28),.88+.15*rand());
    for(let k=0;k<5;k++){const t=k*2.4;rod('green',[xx,.40,zz],[xx+.14*Math.cos(t),.70+.22*rand(),zz+.14*Math.sin(t)],.018,4);if(k%3===0)ball('yellow',xx+.14*Math.cos(t),.88,zz+.14*Math.sin(t),.065,.08,.063);}
   }
 }
 // Compact natural stone cascades, fed by rock shelves and softened with
 // flowering shrubs. The outer low wall matches the shared elliptical plan.
 for(const b of streamGardens){
  const {x,z,rx,rz}=b;
  cyl('stone',x,.13,z,1,.22,40,1,0,rx,rz);cyl('moss',x,.26,z,1,.07,40,1,0,rx-.10,rz-.10);
  cyl('water',x,.31,z,1,.045,32,1,0,rx*.72,rz*.74);
  for(let j=0;j<22;j++){const a=j*Math.PI*2/22,xx=x+rx*.76*Math.cos(a),zz=z+rz*.72*Math.sin(a),h=.23+.10*rand()+.21*Math.max(0,Math.sin(a));
   append(j%3===0?'rockLight':'rock',rockUnit,xx,.28+h*.36,zz,.36+.30*rand(),h,.32+.25*rand(),Q.RotationYawPitchRoll(rand()*6.28,.1*rand(),.14*rand()),.82+.26*rand());
   if(j%2===0)for(let k=0;k<6;k++){const t=k*2.4,px=xx+.10*Math.cos(t),pz=zz+.10*Math.sin(t);ball(k%3?'green':'lightLeaf',px,.35+h*.40,pz,.08,.115,.08);if(k%3===0)ball(k%2?'pink':'yellow',px,.56+h*.32,pz,.06,.055,.056);}
  }
  // Raised spring on the outer end, spilling to a broad lower turquoise pool.
  for(let j=0;j<7;j++){const xx=x+(j%3-1)*.33,zz=z+1.01+.16*(j%2);append(j%2?'rockLight':'rock',rockUnit,xx,.61+.08*(j%3),zz,.48,.57,.39,Q.RotationYawPitchRoll(.22*j,0,.09*j),.9+.12*rand());}
  box('water',x,.92,z+.92,.70,.045,.41);
  for(let i=0;i<9;i++){const xx=x+(i-4)*.060;waterLine([xx,.93,z+.78],[xx+.03*Math.sin(i),.34,z+.02],.065,.035,'stream-fall');}
  ring(x,.345,z+.02,.33);ring(x,.346,z+.02,.58);
 }
 // Two smaller outlook pavilions, raised bases and Victorian latticework.
 for(const b of viewGazebos){const x=b.x,z=b.z,n=8,r=b.rx,angles=j=>Math.PI/8+j*Math.PI/4;
  cyl('stone',x,.18,z,r,.33,n,1,Math.PI/8);cyl('cream',x,.37,z,r-.07,.12,n,1,Math.PI/8);
  for(let j=0;j<n;j++){const a=angles(j),d=angles(j+1),u=x+(r-.24)*Math.cos(a),v=z+(r-.24)*Math.sin(a),U=x+(r-.24)*Math.cos(d),W=z+(r-.24)*Math.sin(d);
   cyl('cream',u,.58,v,.17,.23,8);cyl('roof',u,1.72,v,.083,2.17,10,.82);cyl('gold',u,2.78,v,.124,.14,8);rod('cream',[u,2.90,v],[U,2.90,W],.075);
   const mid=[(u+U)/2,2.60,(v+W)/2];for(let k=1;k<=5;k++){const t=k/6;rod('cream',mid,[u+(U-u)*t,2.86,v+(W-v)*t],.022,4);}
   if(Math.abs(mid[0]-x)>.42){rod('iron',[u,1.05,v],[U,1.05,W],.035);for(let k=1;k<6;k++){const t=k/6;rod('iron',[u+(U-u)*t,.43,v+(W-v)*t],[u+(U-u)*t,1.05,v+(W-v)*t],.022,4);}}
  }
  cyl('cream',x,2.99,z,r+.05,.16,8,1,Math.PI/8);cyl('roof',x,3.45,z,r+.08,.79,8,.47,Math.PI/8);cyl('roofDark',x,3.99,z,(r+.08)*.47,.31,8,.13,Math.PI/8);cyl('gold',x,4.24,z,.038,.25,8);ball('gold',x,4.37,z,.09);
  for(let j=0;j<n;j++){const a=angles(j);rod('gold',[x+(r+.08)*Math.cos(a),3.06,z+(r+.08)*Math.sin(a)],[x+(r+.08)*.47*Math.cos(a),3.86,z+(r+.08)*.47*Math.sin(a)],.025,4);}
 }
 let vertical=null,fall=null,flow=null,foam=null,vertices=0,triangles=0;
 for(const [section,b] of groups){const v=new B.VertexData();v.positions=b.p;v.normals=b.n;v.colors=b.c;v.uvs=b.uv;v.indices=b.i;const mesh=new B.Mesh('fantasia-detail-'+section+'-batch',scene);v.applyToMesh(mesh);mesh.material=mats[b.key];mesh.parent=root;mesh.isPickable=false;mesh.receiveShadows=true;vertices+=b.p.length/3;triangles+=b.i.length/3;
  if(section==='pool-jet-vertical')vertical=mesh;if(section==='pool-jet-fall')fall=mesh;if(section==='stream-fall')flow=mesh;if(section==='pool-foam')foam=mesh;if(shadows&&['roof','rock','cream'].includes(section))shadows.addShadowCaster(mesh);
 }
 // Subtle ambient shimmer without rebuilding geometry or collision.
 if(vertical||flow||foam)scene.onBeforeRenderObservable.add(()=>{
  const reduce=reducedMotion()||globalThis.window?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches,t=performance.now()*.0015;
  // A millimetre-scale change at each stream's surface, not a distracting bounce.
  const dy=reduce?0:.016*Math.sin(t);if(vertical)vertical.position.y=dy;if(fall)fall.position.y=dy*.7;if(flow)flow.position.y=dy*.25;
  if(foam)foam.visibility=reduce?1:.88+.10*Math.sin(t*1.3);
 });
 return {streamGardens:streamGardens.length,viewGazebos:viewGazebos.length,detailBatches:groups.size,detailVertices:vertices,detailTriangles:triangles};
}
