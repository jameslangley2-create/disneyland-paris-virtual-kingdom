// Original static painted Casey ballplayer sculpture, reference-led from the
// vintage pinstriped statue at the Paris restaurant. All surfaces are authored
// geometry; no photo, character skin, or external model is projected onto it.
export function buildCaseysStatue(scene,placement,shadows=null,parent=null){
 const B=globalThis.BABYLON,V=B.Vector3,root=new B.TransformNode('caseys-ballplayer-statue',scene);
 root.position.set(placement.x,placement.y??.215,placement.z);root.rotation.y=placement.yaw||0;if(parent)root.parent=parent;
 const colours={plinth:'#242423',edge:'#3e3934',uniform:'#a7a5a1',stripe:'#343c47',navy:'#183e68',red:'#a63939',black:'#2e3033',leather:'#473528',glove:'#513c2c',gloveLight:'#78553c',laces:'#b19572',skin:'#cb9376',shadow:'#ad6b54',mouth:'#7a5145',moustache:'#352b29',eye:'#e1d8c9',iris:'#62513e',pupil:'#292626',cap:'#a9a8a2',button:'#d7d2c6',buckle:'#8b8070',ball:'#dbb18e'};
 const mats={},groups=new Map();for(const [key,value] of Object.entries(colours)){const m=mats[key]=new B.StandardMaterial('casey-statue-'+key,scene);m.diffuseColor=B.Color3.FromHexString(value);m.specularColor=new B.Color3(.15,.14,.13);m.specularPower=36;}
 function take(mesh,key){mesh.parent=root;mesh.material=mats[key];mesh.isPickable=false;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(mesh);return mesh;}
 function ell(name,key,x,y,z,sx,sy,sz,rot=0){const m=take(B.MeshBuilder.CreateSphere('casey-statue-'+name,{diameter:1,segments:Math.max(sx,sy,sz)<.145?4:7},scene),key);m.position.set(x,y,z);m.scaling.set(sx,sy,sz);m.rotation.z=rot;return m;}
 function box(name,key,x,y,z,w,h,d){const m=take(B.MeshBuilder.CreateBox('casey-statue-'+name,{width:w,height:h,depth:d},scene),key);m.position.set(x,y,z);return m;}
 function pipe(name,key,points,r=.018){return take(B.MeshBuilder.CreateTube('casey-statue-'+name,{path:points.map(p=>new V(...p)),radius:r,tessellation:5,cap:B.Mesh.CAP_ALL},scene),key);}
 function cyl(name,key,a,b,r1,r2=r1,n=10){const p=new V(...a),q=new V(...b),d=q.subtract(p),m=take(B.MeshBuilder.CreateCylinder('casey-statue-'+name,{height:d.length(),diameterBottom:r1*2,diameterTop:r2*2,tessellation:n},scene),key);m.position.copyFrom(p.add(q).scale(.5));m.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(B.Axis.Y,d.normalize(),new B.Quaternion());return m;}
 // Smooth closed ring loft. Each ring gives y, half-width, depth, x/z shift.
 function loft(name,key,rings,n=28,stripes=0){
  n=Math.min(n,name==='head'?32:24);
  const p=[],ix=[],norm=[],uv=[];
  for(let j=0;j<rings.length;j++){const [y,rx,rz,cx=0,cz=0]=rings[j];for(let k=0;k<=n;k++){const a=k/n*2*Math.PI;p.push(cx+Math.cos(a)*rx,y,cz+Math.sin(a)*rz);uv.push(k/n,j/(rings.length-1));}}
  for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){const a=j*(n+1)+k,b=a+n+1;ix.push(a,a+1,b,a+1,b+1,b);}
  B.VertexData.ComputeNormals(p,ix,norm);const m=new B.Mesh('casey-statue-'+name,scene),data=new B.VertexData();data.positions=p;data.indices=ix;data.normals=norm;data.uvs=uv;data.applyToMesh(m);take(m,key);
  // Thin slightly raised ribbon strips instead of dozens of tube meshes.
  // Each garment stripe follows actual ring geometry: no heavy cylinders.
  if(stripes){const pp=[],ii=[],nn=[],uu=[];for(let k=0;k<stripes;k++){
   const a=(k+.22)*2*Math.PI/stripes;const rr=rings.filter(r=>r[1]>.045&&r[2]>.045),base=pp.length/3;
   for(let j=0;j<rr.length;j++){const [y,rx,rz,cx=0,cz=0]=rr[j],da=.0045/Math.max(.05,Math.min(rx,rz));for(const sign of [-1,1]){const t=a+sign*da;pp.push(cx+Math.cos(t)*(rx+.009),y,cz+Math.sin(t)*(rz+.009));uu.push(sign===-1?0:1,j/Math.max(1,rr.length-1));}if(j+1<rr.length){const q=base+j*2;ii.push(q,q+1,q+2,q+1,q+3,q+2);}}
  }B.VertexData.ComputeNormals(pp,ii,nn);const sm=new B.Mesh('casey-statue-'+name+'-pinstripes',scene),sd=new B.VertexData();sd.positions=pp;sd.indices=ii;sd.normals=nn;sd.uvs=uu;sd.applyToMesh(sm);take(sm,'stripe');}
  return m;
 }
 // Low dark polygonal, beveled plinth. Actual footprint is supplied by layout.
 const w=placement.halfW*2,d=placement.halfD*2;
 const base=take(B.MeshBuilder.CreateCylinder('casey-statue-plinth-base',{diameterBottom:1,diameterTop:1,height:.16,tessellation:8},scene),'plinth');base.position.y=.08;base.scaling.set(w,1,d);base.rotation.y=Math.PI/8;
 const bevel=take(B.MeshBuilder.CreateCylinder('casey-statue-plinth-bevel',{diameterBottom:1,diameterTop:.9,height:.08,tessellation:8},scene),'edge');bevel.position.y=.2;bevel.scaling.set(w,1,d);bevel.rotation.y=Math.PI/8;
 // Shoes and navy/red stockings, a relaxed forward foot and a planted back foot.
 for(const s of [-1,1]){const x=s*.185,z=s===1?.08:-.075;
  ell('shoe-'+s,'black',x,.36,z+.09,.33,.19,.49,-s*.035);ell('shoe-toe-'+s,'black',x,.365,z+.23,.31,.15,.27);
  ell('shoe-sole-'+s,'edge',x,.279,z+.10,.34,.07,.50);for(let k=0;k<3;k++)pipe('shoe-straps-'+s+'-'+k,'edge',[[x-.08,.416,z+.02+k*.045],[x,.433,z+.033+k*.045],[x+.07,.417,z+.04+k*.045]],.012);
  loft('stocking-'+s,'navy',[[.39,.105,.12,x,z],[.43,.127,.12,x,z],[.62,.119,.12,x,z],[.84,.13,.126,x,z],[.91,.12,.12,x,z]],28);
  loft('red-sock-band-'+s,'red',[[.61,.132,.132,x,z],[.66,.134,.134,x,z],[.705,.132,.132,x,z]],28);
  loft('trouser-'+s,'uniform',[[.84,.12,.115,x,z],[.91,.145,.137,x,z],[1.02,.162,.155,x,z],[1.21,.175,.167,x,z-.018],[1.43,.175,.165,s*.17,z-.03],[1.62,.17,.18,s*.16,-.015],[1.73,.172,.18,s*.16,0]],38,12);
 }
 loft('trousers-waist','uniform',[[1.59,.326,.206,0,-.01],[1.68,.338,.211],[1.79,.328,.202]],40,24);
 loft('belt','leather',[[1.755,.333,.208],[1.77,.342,.214],[1.84,.341,.213],[1.858,.333,.207]],40);
 box('belt-buckle','buckle',0,1.805,.222,.106,.078,.035);box('belt-buckle-center','leather',0,1.805,.242,.061,.04,.013);
 // Button-front baseball jersey, tailored shoulders, moving contours and
 // all-over narrow navy pinstripes rather than flat printed rectangles.
 loft('jersey','uniform',[[1.84,.328,.21],[1.89,.336,.22],[2.00,.351,.243],[2.16,.373,.255],[2.30,.406,.246],[2.42,.414,.219],[2.50,.377,.186],[2.57,.298,.155],[2.62,.163,.137],[2.64,.114,.115]],48,30);
 pipe('jersey-placket','stripe',[[0,1.89,.224],[0,2.0,.25],[0,2.16,.26],[0,2.3,.253],[0,2.46,.21],[0,2.58,.161]],.013);
 for(let i=0;i<5;i++){const y=1.96+i*.12,zz=y<2.35?.262:.222;ell('jersey-button-'+i,'button',.018,y,zz,.032,.03,.014);}
 pipe('neckline-left','stripe',[[-.14,2.62,.12],[-.10,2.55,.15],[0,2.46,.223]],.018);pipe('neckline-right','stripe',[[.14,2.62,.12],[.10,2.55,.15],[0,2.46,.223]],.018);
 // Short striped shoulder caps, navy long undershirt, arms bent inward
 // holding a sculpted padded leather glove and ball just below the chest.
 for(const s of [-1,1]){
  ell('shoulder-sleeve-'+s,'uniform',s*.405,2.365,.015,.34,.36,.37,s*-.18);
  for(let k=0;k<4;k++){const x=s*(.30+k*.053);pipe('sleeve-seam-'+s+'-'+k,'stripe',[[x,2.505,.14],[x,2.405,.195],[x+s*.025,2.285,.155]],.0058);}
  const elbow=[s*.54,2.10,.19],wrist=[s*.205,2.34,.435];
  cyl('upper-navy-arm-'+s,'navy',[s*.47,2.35,.025],elbow,.13,.12);ell('elbow-'+s,'navy',...elbow,.245,.25,.245);
  cyl('forearm-'+s,'navy',elbow,wrist,.123,.097);ell('cuff-'+s,'navy',...wrist,.195,.188,.186);
  // Painted seam highlights give the solid sculpture a fabric fold.
  pipe('navy-arm-seam-'+s,'stripe',[[s*.51,2.26,.10],[s*.55,2.105,.24],[s*.40,2.22,.37],[s*.225,2.35,.49]],.012);
  ell('hand-'+s,'skin',s*.16,2.36,.47,.17,.18,.16,s*.18);
 }
 // Small embroidered capital on sleeve, hand-shaped leather finger segments.
 pipe('red-sleeve-letter-left','red',[[.54,2.40,.145],[.54,2.31,.17],[.49,2.365,.18],[.45,2.31,.18],[.45,2.40,.17]],.015);
 ell('glove-palm','glove',-.095,2.37,.49,.43,.40,.24,-.25);
 for(let i=0;i<4;i++){const angle=(-1.04+i*.45);const x=-.095+Math.sin(angle)*.16,y=2.39+Math.cos(angle)*.17;ell('glove-finger-'+i,'gloveLight',x,y,.56,.115,.18,.12,-angle);}
 ell('glove-thumb','gloveLight',-.28,2.29,.55,.17,.23,.15,-.35);ell('glove-pocket','leather',-.08,2.43,.605,.27,.235,.08,-.18);
 ell('baseball','ball',-.075,2.43,.642,.17,.17,.16);pipe('baseball-seam','mouth',[[-.13,2.375,.69],[-.075,2.40,.723],[-.06,2.448,.722],[-.10,2.487,.69]],.008);
 for(let i=0;i<5;i++){const a=-1+i*.47;pipe('glove-lace-'+i,'laces',[[-.095+Math.sin(a)*.19,2.39+Math.cos(a)*.19,.601],[-.095+Math.sin(a+.16)*.18,2.39+Math.cos(a+.16)*.18,.617]],.01);}
 // Tapered face, sculpted nose and moustache with subdued painted eyes.
 loft('neck','skin',[[2.56,.114,.108],[2.65,.12,.12],[2.725,.13,.12]],30);
 loft('head','skin',[[2.67,.06,.072,0,.025],[2.70,.12,.13,0,.026],[2.76,.175,.155],[2.83,.211,.172],[2.94,.22,.181],[3.04,.216,.178],[3.13,.207,.164],[3.20,.175,.147],[3.24,.09,.09],[3.255,.009,.01]],48);
 for(const s of [-1,1]){ell('ear-'+s,'skin',s*.216,2.93,.005,.085,.131,.079,s*.08);ell('ear-inner-'+s,'shadow',s*.242,2.93,.031,.031,.064,.026);
  ell('eye-socket-'+s,'shadow',s*.086,3.00,.157,.124,.068,.034);
  ell('eye-'+s,'eye',s*.088,3.003,.177,.090,.036,.016);ell('iris-'+s,'iris',s*.084,3.002,.187,.033,.035,.014);ell('pupil-'+s,'pupil',s*.084,3.002,.195,.014,.019,.008);
  pipe('upper-eyelid-'+s,'shadow',[[s*.035,3.007,.18],[s*.087,3.027,.19],[s*.13,3.007,.16]],.011);
  pipe('brow-'+s,'moustache',[[s*.034,3.052,.177],[s*.085,3.069,.175],[s*.139,3.053,.154]],.018);
  ell('temple-hair-'+s,'moustache',s*.188,3.08,-.015,.07,.16,.12,s*.10);
 }
 ell('nose-bridge','skin',0,2.97,.179,.075,.135,.105);ell('nose-tip','skin',0,2.934,.223,.083,.06,.071);ell('nose-wing-L','skin',-.033,2.923,.205,.044,.036,.045);ell('nose-wing-R','skin',.033,2.923,.205,.044,.036,.045);
 pipe('mouth-line','mouth',[[-.070,2.845,.175],[0,2.839,.196],[.075,2.845,.175]],.012);ell('lower-lip','shadow',0,2.825,.182,.095,.028,.018);
 for(const s of [-1,1]){ell('moustache-main-'+s,'moustache',s*.054,2.883,.201,.121,.058,.055,-s*.35);pipe('moustache-tip-'+s,'moustache',[[s*.016,2.887,.223],[s*.071,2.882,.211],[s*.126,2.858,.176]],.016);}
 // Classic vintage pillbox baseball cap with narrow stripes and a red emblem.
 loft('cap-crown','cap',[[3.11,.217,.182],[3.125,.228,.192],[3.20,.227,.192],[3.245,.213,.18],[3.265,.15,.14],[3.272,.008,.012]],48,20);
 loft('cap-band','stripe',[[3.105,.222,.187],[3.118,.225,.189],[3.129,.222,.188]],38);
 // Sculpted cap brim, gently arched forward and thin edge.
 const brimP=[],brimI=[];for(let i=0;i<=24;i++){const a=-Math.PI/2+i*Math.PI/24,x=Math.sin(a)*.224,zb=Math.cos(a),y=3.118-.022*Math.abs(Math.sin(a));brimP.push(x,y,.106+zb*.065,x*1.02,y-.023,.116+zb*.225);if(i<24){const k=i*2;brimI.push(k,k+2,k+1,k+1,k+2,k+3);}}const brimN=[];B.VertexData.ComputeNormals(brimP,brimI,brimN);const brim=new B.Mesh('casey-statue-cap-brim',scene),bdata=new B.VertexData();bdata.positions=brimP;bdata.indices=brimI;bdata.normals=brimN;bdata.uvs=Array(brimP.length/3*2).fill(0);bdata.applyToMesh(brim);take(brim,'cap');mats.cap.backFaceCulling=false;mats.stripe.backFaceCulling=false;
 const brimEdge=[];for(let i=0;i<=16;i++){const a=-Math.PI/2+i*Math.PI/16;brimEdge.push([Math.sin(a)*.228,3.095-.022*Math.abs(Math.sin(a)),.116+Math.cos(a)*.225]);}pipe('cap-brim-edge','stripe',brimEdge,.011);
 pipe('cap-red-letter','red',[[-.045,3.237,.171],[-.045,3.159,.195],[0,3.213,.195],[.045,3.159,.195],[.045,3.237,.171]],.011);
 // Collapse static painted pieces into one mesh per pigment. Original mesh
 // transforms are baked under an unrotated local root, then restored.
 const position=root.position.clone(),yaw=root.rotation.y;root.position.set(0,0,0);root.rotation.y=0;root.computeWorldMatrix(true);
 const batches=[];for(const [key,list] of groups){for(const m of list)m.computeWorldMatrix(true);const merged=B.Mesh.MergeMeshes(list,true,true,undefined,false,false);if(!merged)continue;merged.name='casey-statue-'+key+'-batch';merged.parent=root;merged.material=mats[key];merged.isPickable=false;merged.receiveShadows=true;shadows?.addShadowCaster?.(merged);batches.push(merged);}
 root.position.copyFrom(position);root.rotation.y=yaw;root.computeWorldMatrix(true);root.metadata={caseysStatue:true,authored:true,batchCount:batches.length,height:3.272,placement:{...placement}};return root;
}
