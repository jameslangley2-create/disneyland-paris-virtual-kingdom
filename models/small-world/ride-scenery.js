// Original low-draw-call geometric show sets for the Small World river.
const TAU=Math.PI*2,PI=Math.PI;
const colours={night:"#191732",navy:"#23375a",blue:"#4c9fc1",sky:"#a2dff0",aqua:"#65c5ce",sea:"#398b9f",teal:"#498c87",mint:"#b6dfc1",cream:"#fff0cf",ivory:"#fff7e6",gold:"#dfb35c",ochre:"#ae794b",yellow:"#f6cb65",coral:"#e27778",rose:"#e4a1b7",pink:"#f6b8c8",red:"#c75b67",lilac:"#bdacd9",purple:"#8b6eb3",forest:"#47785a",green:"#80b678",turquoise:"#53b8a7",wood:"#90684f",black:"#282635",silver:"#dce5eb"};
function pick(a,i){return a[((i%a.length)+a.length)%a.length];}
function seeded(seed){return()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}
function shade(hex,n){let h=colours[hex]||hex;const v=parseInt(h.slice(1),16),rgb=[v>>16&255,v>>8&255,v&255].map(x=>Math.min(255,Math.max(0,Math.round(x*n))).toString(16).padStart(2,"0"));return "#"+rgb.join("");}
export function createSmallWorldMaterials(B,scene){
 const make=(name,emissive,spec=.10)=>{const m=new B.StandardMaterial("small-world-ride-"+name,scene);m.diffuseColor.set(1,1,1);m.specularColor.set(spec,spec,spec);m.specularPower=48;m.emissiveColor.set(emissive,emissive,emissive);m.backFaceCulling=false;return m;};
 const painted=make("painted-wood",.025),pattern=make("painted-folk-pattern",.018,.10);
 // A hand-drawn decorative atlas shared by the whole ride. One small
 // 256-square local texture, no remote fetch. Its embroidery and scallops
 // tint naturally through vertex-coloured facades and stage bases.
 if(typeof document!=="undefined"){
  try{const tex=new B.DynamicTexture("sw-folk-ornament",{width:256,height:256},scene,true),c=tex.getContext();
   const back=c.createLinearGradient(0,0,256,256);back.addColorStop(0,"#fffce8");back.addColorStop(.5,"#f4e5c8");back.addColorStop(1,"#fff7db");c.fillStyle=back;c.fillRect(0,0,256,256);
   for(let j=-1;j<5;j++)for(let i=-1;i<5;i++){const X=i*64+(j%2)*32+32,Y=j*64+32;c.save();c.translate(X,Y);c.strokeStyle="#b88a58";c.lineWidth=1.65;
    c.beginPath();c.moveTo(0,-29);c.bezierCurveTo(18,-21,21,-13,29,0);c.bezierCurveTo(21,13,18,21,0,29);c.bezierCurveTo(-18,21,-21,13,-29,0);c.bezierCurveTo(-21,-13,-18,-21,0,-29);c.stroke();
    c.fillStyle="rgba(158,108,139,.17)";for(let k=0;k<6;k++){const a=k*TAU/6;c.beginPath();c.ellipse(12*Math.cos(a),12*Math.sin(a),11,6,a,0,TAU);c.fill();c.stroke();}
    c.fillStyle="#c19d65";c.beginPath();c.arc(0,0,3.6,0,TAU);c.fill();c.strokeStyle="#e2be84";c.lineWidth=1;
    for(const a of [0,PI/2,PI,3*PI/2]){c.beginPath();c.moveTo(15*Math.cos(a),15*Math.sin(a));c.quadraticCurveTo(23*Math.cos(a+.27),23*Math.sin(a+.27),27*Math.cos(a),27*Math.sin(a));c.stroke();}
    c.restore();
   }
   c.strokeStyle="#b58b57";c.lineWidth=2;for(const y of [5,251]){c.beginPath();c.moveTo(0,y);c.lineTo(256,y);c.stroke();}
   tex.update();tex.wrapU=tex.wrapV=B.Texture.WRAP_ADDRESSMODE;pattern.diffuseTexture=tex;pattern.specularColor.set(.08,.07,.06);
  }catch(error){console.warn("Small World decorative texture fallback",error);}
 }
 // Animated light reflected in a deep water channel, without a reflection
 // render target or an extra texture. The shader uses only position, painted
 // vertex colour, time and a per-chapter theatrical tint.
 let water;
 try{water=new B.ShaderMaterial("small-world-water-light",scene,{vertexSource:`
  precision highp float;
  attribute vec3 position; attribute vec4 color;
  uniform mat4 worldViewProjection; uniform mat4 world;
  varying vec3 vPos; varying vec4 vCol;
  void main(){vPos=(world*vec4(position,1.0)).xyz;vCol=color;gl_Position=worldViewProjection*vec4(position,1.0);}
 `,fragmentSource:`
  precision highp float; varying vec3 vPos; varying vec4 vCol;
  uniform float time; uniform vec3 wash;
  void main(){
   float z=vPos.z;float x=vPos.x;
   float wave=sin(17.0*z+1.75*sin(x*7.8+time*.72)+time*1.85);
   float wave2=sin(28.0*z-1.8*sin(x*11.2-time*.45)-time*1.2);
   float r=pow(clamp(.5+.30*wave+.20*wave2,0.,1.),7.);
   float band=.5+.5*sin(x*2.0+sin(z*.6)*.40);
   float edge=smoothstep(.7,2.9,abs(x));
   vec3 deep=mix(vec3(.035,.11,.18),vec3(.085,.24,.32),.45+.40*band);
   vec3 tint=wash*(.30+.23*band);
   vec3 lit=mix(deep, vCol.rgb*.72, .45);
   lit+=tint*edge*(.40+.35*band)+r*(vec3(.10,.22,.27)+tint)*(.36+.55*edge);
   gl_FragColor=vec4(clamp(lit,0.,1.),1.0);
  }
 `},{attributes:["position","color"],uniforms:["worldViewProjection","world","time","wash"]});water.backFaceCulling=false;water.setFloat("time",0);water.setColor3("wash",new B.Color3(.50,.65,1));}
 catch(error){water=make("water",.025,.50);}
 return {solid:painted,pattern,glow:make("illuminated-ornament",.12,.20),water,shell:make("theatre-shell",.043,.03)};
}
// One mesh per material group (and moving pivot), with real coloured 3D
// surfaces. Shared vertex data avoids creating separate Babylon objects for
// beads, flower petals, eyes and costume embroidery.
export function createBatchFactory(B,scene,materials,compact){
 const V=B.Vector3,Q=B.Quaternion,unit=B.VertexData.CreateBox({size:1}),sphere=B.VertexData.CreateSphere({diameter:1,segments:compact?5:8}),mediumSphere=B.VertexData.CreateSphere({diameter:1,segments:compact?3:5}),smallSphere=B.VertexData.CreateSphere({diameter:1,segments:compact?2:3}),heroSphere=B.VertexData.CreateSphere({diameter:1,segments:compact?8:12}),
 tinySphere={positions:[0,.5,0,.5,0,0,0,0,.5,-.5,0,0,0,0,-.5,0,-.5,0],normals:[0,1,0,1,0,0,0,0,1,-1,0,0,0,0,-1,0,-1,0],indices:[0,2,1,0,3,2,0,4,3,0,1,4,5,1,2,5,2,3,5,3,4,5,4,1]},caches=new Map(),rgb=new Map();
 const primitive=(kind,n=12,top=1)=>{const k=kind+":"+n+":"+top;if(!caches.has(k)){let src;
 if(kind==="cylinder")src=B.VertexData.CreateCylinder({height:1,diameterBottom:1,diameterTop:top,tessellation:Math.min(n,compact?14:28),cap:B.Mesh.CAP_ALL});
 else if(kind==="rod"){const positions=[],normals=[],indices=[],sides=compact?Math.min(6,n):Math.min(9,n);for(let j=0;j<sides;j++){const a=j*TAU/sides,x=Math.cos(a),z=Math.sin(a);for(const y of [-.5,.5]){positions.push(x*.5,y,z*.5);normals.push(x,0,z);}}for(let j=0;j<sides;j++){const a=j*2,b=(j+1)%sides*2;indices.push(a,b,a+1,b,b+1,a+1);}src={positions,normals,indices};}
 caches.set(k,src);}return caches.get(k);};
 const colour=k=>{const h=colours[k]||k;if(!rgb.has(h))rgb.set(h,B.Color3.FromHexString(h));return rgb.get(h);};
 const ident=Q.Identity(),v=new V(),w=new V(),normal=new V(),m=new B.Matrix();
 const yaw=a=>a?Q.RotationAxis(B.Axis.Y,a):ident;
 function batch(root,name="set"){
  const groups=new Map();
  function append(k,src,p,s,q=ident,mode="solid"){
   if(!src?.positions?.length||!src.indices?.length)return;
   let g=groups.get(mode);if(!g)groups.set(mode,g={positions:[],normals:[],colors:[],uvs:[],indices:[]});
   const h=colour(k),base=g.positions.length/3;B.Matrix.FromQuaternionToRef(q,m);
   for(let j=0;j<src.positions.length;j+=3){
    v.set(src.positions[j]*s[0],src.positions[j+1]*s[1],src.positions[j+2]*s[2]);V.TransformNormalToRef(v,m,w);
    g.positions.push(p[0]+w.x,p[1]+w.y,p[2]+w.z);
    v.set(src.normals[j]/s[0],src.normals[j+1]/s[1],src.normals[j+2]/s[2]);V.TransformNormalToRef(v,m,normal);normal.normalize();g.normals.push(normal.x,normal.y,normal.z);
    const tint=mode==='solid'?.96+.04*Math.max(0,normal.y):1;g.colors.push(h.r*tint,h.g*tint,h.b*tint,1);g.uvs.push(src.uvs?.[j/3*2]??.5+src.positions[j]*.2,src.uvs?.[j/3*2+1]??.5+src.positions[j+1]*.2);
   }for(const i of src.indices)g.indices.push(base+i);
  }
  const box=(k,x,y,z,wx,hy,dz,a=0,mode="solid")=>append(k,unit,[x,y,z],[wx,hy,dz],typeof a==="number"?yaw(a):a,mode);
  const ell=(k,x,y,z,rx,ry=rx,rz=rx,a=0,mode="solid")=>append(k,Math.max(rx,ry,rz)<(compact?.08:.045)?tinySphere:Math.max(rx,ry,rz)<.17?smallSphere:Math.max(rx,ry,rz)<.36?mediumSphere:sphere,[x,y,z],[rx*2,ry*2,rz*2],typeof a==="number"?yaw(a):a,mode);
  const ellSmooth=(k,x,y,z,rx,ry=rx,rz=rx,a=0,mode="solid")=>append(k,heroSphere,[x,y,z],[rx*2,ry*2,rz*2],typeof a==="number"?yaw(a):a,mode);
  const cyl=(k,x,y,z,r,h,top=1,n=16,a=0,stretchX=1,stretchZ=1,mode="solid")=>append(k,primitive("cylinder",n,top),[x,y,z],[2*r*stretchX,h,2*r*stretchZ],typeof a==="number"?yaw(a):a,mode);
  function rod(k,A,C,r=.05,n=9,mode="solid"){const a=V.FromArray(A),v=V.FromArray(C).subtract(a),len=v.length();if(len<.001)return;const q=Q.FromUnitVectorsToRef(V.Up(),v.normalize(),new Q()),p=a.add(V.FromArray(C)).scale(.5);append(k,primitive("rod",n,1),p.asArray(),[2*r,len,2*r],q,mode);}
  function tube(k,points,r=.035,n=7,mode="solid"){for(let i=1;i<points.length;i++)rod(k,points[i-1],points[i],r,n,mode);}
  function ring(k,x,y,z,r,h=r,th=.03,plane="xy",angle=0,span=TAU,count=compact?12:24,mode="solid"){
   if(compact)count=Math.max(6,Math.round(count*.78));
   const pt=t=>plane==="xz"?[x+r*Math.cos(t),y,z+h*Math.sin(t)]:plane==="yz"?[x,y+h*Math.sin(t),z+r*Math.cos(t)]:[x+r*Math.cos(t),y+h*Math.sin(t),z];
   for(let j=0;j<count;j++)rod(k,pt(angle+j*span/count),pt(angle+(j+1)*span/count),th,5,mode);
  }
  // Explicit extrusion of cut-paper show silhouettes (concave fan shapes
  // use a central point). Distinct bevels are authored as nested silhouettes.
  function relief(k,x,y,z,points,depth=.09,a=0,mode="solid"){
   const positions=[],indices=[],normals=[],center=points.reduce((s,p)=>[s[0]+p[0]/points.length,s[1]+p[1]/points.length],[0,0]);
   for(const side of [-1,1]){const off=positions.length/3;positions.push(center[0],center[1],side*depth/2);for(const p of points)positions.push(p[0],p[1],side*depth/2);for(let i=0;i<points.length;i++){const q=off+1+i,r=off+1+(i+1)%points.length;indices.push(off,side===1?r:q,side===1?q:r);}}
   for(let i=0;i<points.length;i++){const p=points[i],q=points[(i+1)%points.length],off=positions.length/3;positions.push(p[0],p[1],-depth/2,p[0],p[1],depth/2,q[0],q[1],depth/2,q[0],q[1],-depth/2);indices.push(off,off+1,off+2,off,off+2,off+3);}
   B.VertexData.ComputeNormals(positions,indices,normals);append(k,{positions,indices,normals},[x,y,z],[1,1,1],yaw(a),mode);
  }
  const star=(k,x,y,z,r,n=8,inner=.45,a=0,mode="solid")=>relief(k,x,y,z,Array.from({length:n*2},(_,i)=>{const t=PI/2+i*PI/n,d=i%2?r*inner:r;return [Math.cos(t)*d,Math.sin(t)*d];}),.09,a,mode);
  const diamond=(k,x,y,z,w,h,a=0,mode="solid")=>relief(k,x,y,z,[[0,h/2],[w/2,0],[0,-h/2],[-w/2,0]],.09,a,mode);
  // Pleats and panelled boat hulls are custom lathe meshes, not box bodies.
  function lathe(k,x,y,z,profile,aspectX=1,aspectZ=1,n=compact?14:24,pleat=0,mode="solid"){
   const positions=[],indices=[],normals=[],uvs=[];for(let j=0;j<profile.length;j++){const [r,Y]=profile[j];for(let i=0;i<n;i++){const t=i*TAU/n,v=r*(1+pleat*Math.cos(t*6));positions.push(v*Math.cos(t)*aspectX,Y,v*Math.sin(t)*aspectZ);uvs.push(i/n,j/(profile.length-1));}}
   for(let j=1;j<profile.length;j++)for(let i=0;i<n;i++){let a=(j-1)*n+i,c=(j-1)*n+(i+1)%n,b=a+n,d=c+n;indices.push(a,c,b,c,d,b);}
   B.VertexData.ComputeNormals(positions,indices,normals);append(k,{positions,indices,normals,uvs},[x,y,z],[1,1,1],ident,mode);
  }
  function finish(){const output=[];for(const [mode,g] of groups){if(!g.indices.length)continue;const mesh=new B.Mesh("small-world-"+name+"-"+mode,scene);const data=new B.VertexData();data.positions=new Float32Array(g.positions);data.normals=new Float32Array(g.normals);data.colors=new Float32Array(g.colors);data.uvs=new Float32Array(g.uvs);data.indices=(g.positions.length/3>65535?new Uint32Array(g.indices):new Uint16Array(g.indices));data.applyToMesh(mesh);mesh.parent=root;mesh.material=materials[mode];mesh.isPickable=false;mesh.useVertexColors=true;mesh.hasVertexAlpha=false;output.push(mesh);}groups.clear();return output;}
  return {box,ell,ellSmooth,cyl,rod,tube,ring,relief,star,diamond,lathe,finish};
 }
 return batch;
}
function node(B,scene,parent,name,x=0,y=0,z=0,yaw=0){const n=new B.TransformNode("sw-"+name,scene);n.parent=parent;n.position.set(x,y,z);n.rotation.y=yaw;return n;}
// A doll is a carved/storybook figure inspired by museum craft traditions:
// oversized sculpted cheeks and eyes, distinct hair shapes, geometric
// costume embroidery, spherical joint accents and expressive moving arms.
function makeDoll(B,scene,root,batch,x,z,base,scale,side,style,idx,compact){
 const r=node(B,scene,root,"doll-"+idx,x,base,z,side*PI/2);r.scaling.setAll(scale);
 const body=batch(r,"doll-body-"+idx),skin=style.skin,hair=style.hair,shirt=style.shirt,skirt=style.skirt,trim=style.trim;
 const {cyl,ell,box,lathe,diamond,star,rod}=body;
 // Lower body and rounded wooden toy shoes.
 for(const s of [-1,1]){ell("black",s*.17,.10,.13,.174,.10,.24);cyl(style.trousers||"cream",s*.17,.39,0,.114,.52,.92,10);ell("cream",s*.17,.20,.045,.12,.065,.14);}
 if(style.dress){
  lathe(skirt,0,.34,0,[[.43,0],[.53,.11],[.49,.36],[.33,.61],[.25,.72]],1,1,compact?16:24,.045,"pattern");
  lathe(trim,0,.33,0,[[.44,0],[.54,.095],[.52,.15]],1,1,compact?16:24,.045);
  lathe("cream",0,.50,0,[[.53,0],[.505,.075]],1,1,compact?12:20,.035);
  lathe(shirt,0,1.04,0,[[.25,0],[.285,.16],[.274,.40],[.19,.55]],1,.82,18);
  // Front apron + patterned trim, gently curved over fluted skirt.
  body.relief("cream",0,.68,.43,[[-.25,-.24],[.25,-.24],[.20,.23],[-.20,.23]],.08,0,"pattern");
  for(const sx of [-.15,0,.15])diamond(trim,sx,.70,.49,.095,.13);
  box(trim,0,1.05,.21,.52,.085,.09);
 }else{
  for(const s of [-1,1])cyl(skirt,s*.17,.56,0,.17,.60,.96,12);
  lathe(shirt,0,.87,0,[[.28,0],[.29,.14],[.30,.39],[.21,.69]],1,.80,18);
  box(trim,0,.94,.23,.56,.10,.11);
  for(let j=0;j<3;j++)ell(trim,0,1.10+j*.11,.263,.038,.04,.031);
 }
 // Ribbon round collar, embroidered brocade, contrasting throat.
 ell(skin,0,1.53,0,.16,.15,.15);
 for(const s of [-1,1]){body.relief(trim,s*.13,1.43,.225,[[0,-.12],[s*.14,.01],[s*.04,.13],[-s*.08,.07]],.045);}
 if(style.accessory==="scarf"){box(trim,0,1.35,.245,.13,.25,.045);ell(trim,0,1.50,.20,.18,.072,.10);}
 if(style.accessory==="obi"){box(trim,0,1.02,.245,.59,.18,.06);ell(trim,0,.98,-.22,.36,.18,.14);}
 if(style.accessory==="lei"){for(let j=0;j<5;j++){const a=j*PI/4;ell(j%2?"rose":"cream",.25*Math.cos(a),1.42-.25*Math.sin(a),.25,.075,.06,.044);}}
 if(style.accessory==="sash")rod(trim,[-.18,1.47,.24],[.16,.94,.24],.06,6);
 if(style.accessory==="pattern"){for(let a=0;a<6;a++){const t=a*TAU/6;diamond(trim,.29*Math.sin(t),1.23,.24*Math.cos(t),.10,.20,t);}}
 // Tiny tactile instruments give specific performers a purpose. The ride
 // remains silent; only the original modeled props and motion are present.
 if(style.instrument==="accordion"){
  box("wood",0,1.18,.38,.58,.35,.13);box("gold",-.25,1.18,.47,.13,.38,.10);box("gold",.25,1.18,.47,.13,.38,.10);
  for(let j=0;j<7;j++)box(j%2?"cream":"navy",-.19+j*.062,1.18,.48,.033,.33,.075);
  for(let j=0;j<4;j++)ell("black",-.252,1.06+j*.075,.53,.027,.027,.018);
 }else if(style.instrument==="guitar"){
  ell("ochre",-.12,1.09,.36,.21,.27,.075);ell("gold",-.04,1.25,.36,.16,.18,.065);
  ell("black",-.06,1.19,.43,.075,.075,.022);rod("wood",[.05,1.23,.36],[.35,1.62,.40],.062,8);
  box("ochre",.36,1.62,.40,.09,.10,.07,0);for(let j=0;j<4;j++)rod("cream",[-.06+j*.012,1.02,.433],[.35+j*.006,1.60,.47],.008,4);
 }else if(style.instrument==="drum"){
  cyl("coral",0,1.04,.47,.235,.28,1,14);cyl("cream",0,1.20,.47,.24,.045,1,15);
  for(let j=0;j<8;j++){const a=j*TAU/8;rod("gold",[.22*Math.cos(a),.90,.47+.22*Math.sin(a)],[.24*Math.cos(a+.2),1.18,.47+.24*Math.sin(a+.2)],.022,5);}
 }else if(style.instrument==="fan"){
  body.relief(trim,.18,1.34,.42,[[-.24,.02],[-.20,.22],[-.10,.31],[.05,.34],[.18,.29],[.26,.17],[.27,.02],[0,-.17]],.045);rod("wood",[.18,1.16,.45],[.18,1.00,.45],.025,6);for(let j=0;j<5;j++){const a=j*PI/4;rod(shirt,[.18,1.22,.46],[.18+.22*Math.cos(a),1.37+.19*Math.sin(a),.46],.013,4);}
 }
 body.finish();
 const head=node(B,scene,r,"head-"+idx,0,1.57,0),h=batch(head,"doll-head-"+idx);
 // Facial geometry is deliberately stylized and equally expressive for all
 // shades. Eyebrows, catches, cheeks and smile are separate hand-shaped details.
 h.ellSmooth(skin,0,.42,0,.405,.445,.34);
 h.ell(skin,-.380,.41,.01,.072,.102,.07);h.ell(skin,.380,.41,.01,.072,.102,.07);
 h.ell(shade(skin,1.01),0,.34,.307,.066,.055,.045);
 for(const s of [-1,1]){
  h.ell("#fbf0dd",s*.136,.479,.311,.092,.084,.027);
  h.ell(style.eye||"#3b2d28",s*.137,.477,.334,.048,.060,.017);
  h.ell("black",s*.138,.477,.346,.027,.039,.012);
  h.ell("ivory",s*.138-.016,.505,.357,.011,.015,.009);
  h.tube(hair,[[s*.216,.604,.285],[s*.134,.628,.321],[s*.061,.608,.302]],.014,5);
  const blush=style.blush||shade(skin,1.04);
  h.ell(blush,s*.245,.305,.308,.086,.041,.018);
 }
 h.tube("#6a3f3c",[[-.126,.235,.313],[-.086,.204,.338],[0,.194,.354],[.086,.205,.338],[.126,.235,.313]],.019,6);
 h.ell("#a76a64",0,.194,.35,.057,.018,.014);
 // Back hair cap stays behind facial features; sculpted separate locks.
 h.ellSmooth(hair,0,.61,-.084,.423,.298,.337);
 if(compact){h.ell(hair,-.19,.744,.025,.247,.173,.275);h.ell(hair,.145,.755,.025,.245,.155,.271);}else{h.ellSmooth(hair,-.19,.744,.025,.247,.173,.275);h.ellSmooth(hair,.145,.755,.025,.245,.155,.271);}
 h.ell(hair,-.332,.533,-.039,.115,.245,.23);
 h.ell(hair,.333,.533,-.039,.115,.245,.23);for(const q of [-1,1])h.ell(hair,q*.19,.86,-.125,.19,.08,.16);
 if(style.hairstyle==="braids"){for(const s of [-1,1]){for(let j=0;j<5;j++)h.ell(hair,s*(.36+.018*j),.37-j*.103,-.026,.10,.085,.096);h.ell(trim,s*.435,-.045,.002,.112,.055,.10);}}
 else if(style.hairstyle==="bun"){h.ell(hair,.03,.80,-.29,.265,.243,.258);h.ell(trim,.03,.78,-.42,.267,.057,.201);}
 else if(style.hairstyle==="curls"){for(let i=0;i<10;i++){const a=TAU*i/10;h.ell(hair,.32*Math.cos(a),.70+.10*Math.sin(a),-.03,.12,.12,.22);}}
 if(style.hat==="cap"){h.lathe(trim,0,.78,0,[[.36,0],[.43,.045],[.33,.145],[.23,.22]],1,1,20);h.ell(trim,0,1.01,0,.08,.07,.08);}
 if(style.hat==="flower"){h.ell(trim,-.34,.765,.044,.11,.11,.11);for(let j=0;j<5;j++){const q=j*TAU/5;h.ell("yellow",-.34+.10*Math.cos(q),.765+.10*Math.sin(q),.11,.075,.07,.035);}}
 if(style.hat==="straw"){h.cyl("ochre",0,.80,0,.54,.06,1,22);h.cyl("yellow",0,.92,0,.30,.24,.82,20);h.cyl(trim,0,.84,0,.307,.06,1,18);}
 if(style.hat==="bow"){h.ell(trim,0,.85,.056,.07,.06,.065);for(const s of [-1,1])h.ell(trim,s*.14,.855,.044,.15,.09,.065);}
 if(style.hat==="beret"){h.ell(trim,.04,.85,0,.43,.13,.36);h.ell(trim,.04,.97,0,.05,.07,.05);}
 if(style.hat==="headwrap"){h.lathe(trim,0,.77,0,[[.39,0],[.44,.09],[.37,.18],[.20,.23]],1,.94,compact?12:20,.04,"pattern");h.ell(skirt,-.28,.92,.03,.14,.09,.11);}
 if(style.hat==="conical"){h.cyl("ochre",0,.83,0,.51,.05,1,16);h.cyl("yellow",0,.95,0,.49,.22,.08,16);}
 if(style.hat==="bonnet"){h.ell("cream",0,.72,-.18,.46,.27,.26);h.ell(trim,-.32,.65,.035,.08,.14,.09);h.ell(trim,.32,.65,.035,.08,.14,.09);}
 if(style.hat==="wreath"){for(let j=0;j<5;j++){const a=(j-2)*.34;h.ell(j%2?"rose":"yellow",.39*Math.sin(a),.80+.07*Math.cos(a),.28*Math.cos(a),.09,.075,.06);}}
 h.finish();
 const arms=[];
 for(const s of [-1,1]){const arm=node(B,scene,r,"arm-"+idx+"-"+s,s*.295,1.40,0),a=batch(arm,"doll-arm-"+idx+"-"+s);a.ell(shirt,s*.08,-.08,0,.16,.19,.16);a.rod(shirt,[s*.09,-.10,0],[s*.22,-.30,.02],.112,9);a.ell(trim,s*.245,-.32,.02,.116,.07,.12);a.rod(skin,[s*.24,-.33,.02],[s*.30,-.48,.055],.087,9);a.ell(skin,s*.31,-.52,.08,.105,.122,.091);a.ell(skin,s*.22,-.52,.115,.046,.075,.04);a.finish();arms.push([s,arm]);}
 return {r,head,arms,phase:idx*.73+1,kind:style.instrument?"musician":style.dress?"dance":"wave",base,scale,yaw:side*PI/2};
}
const skins=["#a66f55","#e9b68e","#754c3a","#cd956d","#f3c7a6","#936142","#b98062"];
const hairs=["#332a28","#7b4e32","#211c25","#573c2f","#c08b45","#282331"];
function dollStyle(theme,i,dress){
 const sets={
 boarding:[["blue","mint","cream"],["rose","aqua","gold"],["teal","lilac","cream"]],
 europe:[["blue","red","cream"],["coral","navy","ivory"],["teal","rose","gold"],["purple","mint","cream"]],
 asia:[["red","pink","gold"],["teal","mint","yellow"],["lilac","purple","cream"],["rose","coral","gold"]],
 africa:[["yellow","teal","red"],["coral","gold","ivory"],["mint","navy","ochre"],["aqua","ochre","cream"]],
 "latin-america":[["coral","rose","mint"],["teal","red","yellow"],["purple","blue","pink"],["yellow","coral","cream"]],
 "north-america":[["blue","red","cream"],["mint","navy","rose"],["ochre","teal","yellow"],["red","blue","ivory"]],
 oceania:[["aqua","mint","gold"],["coral","yellow","cream"],["rose","teal","ivory"],["blue","lilac","pink"]],
 finale:[["ivory","cream","gold"],["cream","ivory","silver"],["ivory","pink","gold"],["cream","lilac","silver"]],
 unloading:[["aqua","cream","gold"],["pink","mint","cream"]]};
 const [shirt,skirt,trim]=pick(sets[theme],i),hair=pick(hairs,i+theme.length);
 const hats={europe:["bonnet","beret","cap","flower","straw",""],asia:["flower","conical","bow","cap","","flower"],africa:["headwrap","straw","cap","flower","headwrap",""],"latin-america":["straw","flower","bow","straw","","flower"],"north-america":["cap","beret","straw","flower","","bow"],oceania:["wreath","flower","bow","wreath","","flower"],finale:["bonnet","flower","bow","cap","wreath","beret"]};
 return {skin:pick(skins,i+theme.length),hair,shirt,skirt,trim,dress,hairstyle:pick(["braids","bun","short","curls","short","bun"],i),hat:pick(hats[theme]||["flower","cap","bow","straw","beret",""],i),accessory:theme==="asia"?"obi":theme==="africa"||theme==="latin-america"?"pattern":theme==="europe"?"scarf":theme==="oceania"?"lei":"sash",instrument:theme==="europe"&&i%4===0?"accordion":(theme==="latin-america"||theme==="oceania"||theme==="north-america")&&i%4===1?"guitar":theme==="africa"&&i%4===1?"drum":theme==="asia"&&i%4===2?"fan":null,blush:undefined,eye:i%5===0?"#5b7b77":i%4===0?"#6e5a43":"#3b2d28"};
}
function archPoints(w,h){const r=w/2,b=-h/2,s=h/2-w/2;return [[-r,b],[r,b],[r,s],...Array.from({length:13},(_,i)=>[r*Math.cos((i+1)*PI/13),s+r*Math.sin((i+1)*PI/13)]),[-r,b]];}
function petals(g,k,x,y,z,r,yaw=0){for(let j=0;j<6;j++){const a=j*TAU/6;g.ell(k,x+r*.48*Math.cos(a)*Math.cos(yaw),y+r*.48*Math.sin(a),z-r*.48*Math.cos(a)*Math.sin(yaw),r*.44,r*.44,r*.15,yaw);}g.ell("gold",x,y,z,r*.25,r*.25,r*.19,yaw);}
function createStage(B,scene,root,batch,side,distance,Z,name="stage"){
 const r=node(B,scene,root,name+"-"+Z+"-"+side,side*distance,0,Z,-side*PI/2),g=batch(r,name+"-"+side+"-"+Z);
 return {r,g,finish:()=>g.finish()};
}
function house(g,x,z,w,h,c,roof,facade="gable"){
 g.box("cream",x,.18,z,w+.26,.36,2.25);g.box(c,x,h/2+.24,z,w,h,1.95);g.box(shade(c,.96),x,h/2+.24,z+.99,w*.81,h*.85,.055,0,"pattern");g.box("cream",x,h+.24,z,w+.18,.15,2.1);
 if(facade==="gable"){g.relief(roof,x,h+.78,z+.03,[[-w*.58,-.5],[0,w*.43],[w*.58,-.5]],2.25);g.relief("cream",x,h+.70,z+1.17,[[-w*.42,-.38],[0,w*.32],[w*.42,-.38]],.12);}
 else if(facade==="stepped")for(let i=0;i<4;i++)g.box(i%2?c:roof,x,h+.46+i*.29,z,w*(1-i*.2),.31,1.98);
 else if(facade==="dome"){g.lathe(roof,x,h+.31,z,[[w*.5,0],[w*.49,.18],[w*.38,.56],[w*.24,.85],[.045,1.15]],1,.8,20);g.ell("gold",x,h+1.60,z,.12,.19,.12);}
 for(const sx of [-1,1]){g.box("cream",x+sx*(w*.46),h*.5+.23,z+1.005,.13,h,.15);for(let yy=.82;yy<h-.25;yy+=1.22){const xx=x+sx*w*.24;g.relief("cream",xx,yy,z+1.07,archPoints(.67,.93),.08);g.relief("navy",xx,yy,z+1.12,archPoints(.48,.75),.08);g.box("gold",xx,yy,z+1.18,.045,.68,.046);g.box("gold",xx,yy-.03,z+1.18,.45,.04,.045);g.box("rose",xx,yy-.50,z+1.14,.73,.19,.20);}}
 g.relief("cream",x,.83,z+1.10,archPoints(.85,1.25),.12);g.relief("teal",x,.82,z+1.18,archPoints(.65,1.07),.07);
}
function pillar(g,x,y,z,h,colour="cream",r=.24){g.cyl("gold",x,y+.10,z,r*1.4,.2,1,12);g.cyl(colour,x,y+h*.5,z,r,h,.9,14);g.cyl("gold",x,y+h-.08,z,r*1.35,.18,1,12);}
function lamp(g,x,y,z,r=.16,k="gold"){g.rod("gold",[x,y-.45,z],[x,y+.20,z],r*.12,7);g.ell(k,x,y,z,r,r*1.25,r,0,"glow");g.ell("cream",x,y+.18,z,r*.60,.05,r*.60);}
function tree(g,x,z,h,c="mint",kind="round"){
 g.cyl("wood",x,h*.30,z,.17,h*.60,.75,10);
 if(kind==="pine"){for(let i=0;i<4;i++)g.cyl(i%2?c:shade(c,.83),x,h*(.44+i*.13),z,h*(.26-i*.047),h*.32,0,18);}
 else if(kind==="palm"){for(let i=0;i<7;i++){const a=i*TAU/7;g.rod(c,[x,h,z],[x+Math.cos(a)*h*.48,h*.86,z+Math.sin(a)*h*.48],.075,8);g.ell(c,x+Math.cos(a)*h*.28,h*.94,z+Math.sin(a)*h*.28,h*.28,.10,h*.115,-a);}}
 else{g.ell(c,x,h*.74,z,h*.32,h*.33,h*.32);g.ell(shade(c,1.08),x-h*.19,h*.85,z+.10,h*.22,h*.22,h*.22);}
}
function flowerBed(g,x,z,w,depth=1){g.box("rose",x,.15,z,w,.30,depth);g.box("forest",x,.31,z,w-.14,.16,depth-.12);for(let i=0;i<Math.floor(w/.32);i++){const px=x-w/2+.2+i*.32,k=pick(["coral","yellow","ivory","pink"],i);g.rod("forest",[px,.39,z],[px,.66+(i%3)*.045,z],.024,5);g.ell(k,px,.72+(i%3)*.045,z,.13,.14,.13);g.ell("green",px-.09,.53,z,.10,.04,.045);}}
function lanternString(g,x1,y,z1,x2,z2,count=8){g.rod("gold",[x1,y,z1],[x2,y,z2],.024,6);for(let j=0;j<count;j++){const p=(j+.5)/count,x=x1+(x2-x1)*p,z=z1+(z2-z1)*p,Y=y-.25*Math.sin(p*PI);g.rod("gold",[x,y,z],[x,Y-.12,z],.018,5);g.ell(pick(["rose","yellow","aqua","lilac"],j),x,Y-.24,z,.18,.23,.18,0,"glow");g.cyl("gold",x,Y-.02,z,.095,.06,1,10);}}
function mountain(g,x,z,w,h,k){g.relief(k,x,h/2,z,[[-w/2,-h/2],[0,h/2],[w/2,-h/2]],.36);g.relief("ivory",x,h*.80,z+.2,[[-w*.13,-h*.10],[0,h*.20],[w*.14,-h*.1],[0,-h*.02]],.10);}
function pagoda(g,x,z,w,h,k){g.box(k,x,h*.43,z,w*.7,h*.86,1.45);for(let i=0;i<3;i++){let Y=h*.43+i*.76,W=w*(1-i*.21);g.relief("navy",x,Y,z,[[-W/2,-.10],[-W*.42,.16],[-W*.35,.28],[0,.55],[W*.35,.28],[W*.42,.16],[W/2,-.10]],2.10-i*.2);g.box("gold",x,Y-.09,z+1.03-i*.09,W,.065,.08);for(const s of [-1,1])g.ell("gold",x+s*W*.47,Y+.03,z+1.0-i*.09,.08);}
 g.rod("gold",[x,h*.43+1.75,z],[x,h*.43+2.38,z],.035,7);g.ell("yellow",x,h*.43+2.4,z,.10);}
function trellis(g,x,z,w,h,k){for(const s of [-1,1])pillar(g,x+s*w*.5,0,z,h,k,.17);g.ring("gold",x,h,z,w*.5,w*.36,.075,"xy",0,PI,18);g.ring(k,x,h,z,w*.44,w*.30,.065,"xy",0,PI,18);for(let i=0;i<7;i++){const a=i*PI/6;petals(g,"rose",x+w*.5*Math.cos(a),h+w*.36*Math.sin(a),z+.11,.16);}}
function giraffe(g,x,z,s,c="yellow"){
 for(const x2 of [-.28,.28])for(const z2 of [-.21,.21]){g.cyl("ochre",x+x2*s,.43*s,z+z2*s,.073*s,.86*s,.85,8);g.ell("black",x+x2*s,.08*s,z+z2*s,.10*s,.08*s,.13*s);}
 g.ell(c,x,1*s,z,.49*s,.32*s,.34*s);g.rod(c,[x+.34*s,1.1*s,z],[x+.58*s,2.17*s,z],.135*s,10);g.ell(c,x+.65*s,2.23*s,z,.24*s,.16*s,.145*s);
 for(const t of [-1,1]){g.ell("black",x+.77*s,2.25*s,z+t*.115*s,.035*s,.045*s,.024*s);g.rod("ochre",[x+.62*s,2.35*s,z+t*.075*s],[x+.62*s,2.51*s,z+t*.075*s],.032*s,6);g.ell("ochre",x+.54*s,2.31*s,z+t*.16*s,.08*s,.035*s,.09*s);}
 for(let i=0;i<9;i++){const a=i*TAU/9;g.ell("ochre",x+.34*s*Math.cos(a),1*s+.19*s*Math.sin(a),z+.30*s,.10*s,.065*s,.035*s);}
}
function elephant(g,x,z,s){
 for(const x2 of [-.34,.34])for(const z2 of [-.28,.28])g.cyl("blue",x+x2*s,.34*s,z+z2*s,.13*s,.67*s,.9,10);
 g.ell("blue",x,.82*s,z,.60*s,.43*s,.40*s);g.ell("blue",x+.52*s,.86*s,z,.38*s,.32*s,.31*s);
 for(const sgn of [-1,1]){g.ell("aqua",x+.34*s,.94*s,z+sgn*.31*s,.22*s,.30*s,.09*s);g.ell("black",x+.65*s,.97*s,z+sgn*.25*s,.04*s,.055*s,.035*s);}
 g.tube("blue",[[x+.77*s,.78*s,z],[x+.96*s,.53*s,z],[x+1.13*s,.52*s,z],[x+1.20*s,.69*s,z]],.105*s,9);g.box("coral",x,.99*s,z,.64*s,.10*s,.61*s);g.box("gold",x,1.06*s,z,.54*s,.07*s,.56*s);
}
function fish(g,x,y,z,s,k){g.ell(k,x,y,z,.29*s,.15*s,.11*s);g.relief("gold",x-.36*s,y,z,[[-.17*s,-.16*s],[.12*s,0],[-.17*s,.17*s]],.08);g.ell("black",x+.16*s,y+.03*s,z+.091*s,.025*s,.028*s,.025*s);g.ell("ivory",x+.15*s,y+.04*s,z+.112*s,.01*s,.012*s,.012*s);}
function sail(g,x,z,s,k){
 g.lathe("wood",x,.22,z,[[.50,0],[.84,.20],[.94,.36]],1.4,.46,16);
 g.rod("gold",[x,.6,z],[x,2.2*s,z],.045,6);g.relief(k,x+.36*s,1.44*s,z,[[ -.32*s,-.77*s],[-.32*s,.77*s],[.63*s,-.65*s]],.085);g.relief("cream",x-.29*s,1.47*s,z,[[.25*s,.67*s],[.25*s,-.63*s],[-.52*s,-.53*s]],.07);}
function deck(g,x,z,w,d,k="rose"){g.box("gold",x,.15,z,w+.13,.3,d+.13);g.box(k,x,.43,z,w,.38,d,0,"pattern");g.box("cream",x,.65,z,w+.06,.07,d+.06);for(let j=0;j<Math.ceil(w/.5);j++)g.diamond("gold",x-w/2+.22+j*.48,.40,z+d/2+.03,.19,.22);}
function skyline(g,x,z,w,h,k){g.box(k,x,h*.5,z,w,h,1.4);g.box("cream",x,h,z,w+.16,.12,1.55);for(let y=.55;y<h-.25;y+=.58)for(let i=0;i<3;i++)g.box(i%2?"yellow":"cream",x+(i-1)*w*.28,y,z+.72,w*.16,.28,.07,0,"glow");}
function wheel(B,scene,parent,batch,x,y,z,r,k="gold"){
 const pivot=node(B,scene,parent,"wheel",x,y,z),g=batch(pivot,"wheel");g.ring("gold",0,0,0,r,r,.055,"xy",0,TAU,26);
 for(let i=0;i<8;i++){const a=i*TAU/8;g.rod("cream",[0,0,0],[r*Math.cos(a),r*Math.sin(a),0],.045,6);g.ell(k,r*Math.cos(a),r*Math.sin(a),.035,.14,.14,.11);}
 g.ell(k,0,0,0,.22,.22,.12);g.finish();return pivot;
}

function drawTheatre(B,scene,root,batch,theme,compact){
 const g=batch(root,"theatre"),rand=seeded(214+theme.length*47);
 const palette={boarding:["teal","cream","lilac"],europe:["lilac","sky","rose"],asia:["navy","lilac","rose"],africa:["ochre","coral","teal"],"latin-america":["purple","coral","lilac"],"north-america":["blue","mint","navy"],oceania:["sea","aqua","blue"],finale:["lilac","pink","cream"],unloading:["teal","cream","lilac"]}[theme];
 // A true dark-ride theatre; no remote outdoor geometry visible behind sets.
 g.box("#25375b",0,8.3,0,29,.40,44,0,"shell");g.box("night",0,-.39,0,29,.30,44,0,"shell");
 // Paris' interior ceiling is illuminated, not a black void. Deep indigo
 // panels, overhead bronze lighting tracks and suspended pinprick fixtures
 // give the high theatre structure the soft-blue atmosphere of a real ride.
 for(let i=0;i<8;i++)for(let j=0;j<4;j++){
  const X=(j-1.5)*7.0,Z=-18.5+i*5.3,k=(i+j)%2?"#263e64":"#293957";
  g.box(k,X,8.055,Z,6.86,.08,5.20,0,"shell");
 }
 for(const x of [-8.4,-2.6,2.6,8.4]){
  g.box("#19233e",x,7.98,0,.19,.16,42,0,"shell");
  for(let z=-17.5;z<18;z+=3.8){g.box("#151e34",x,7.83,z,.27,.26,.54,0,"shell");g.ell(pick(["yellow","aqua","rose"],Math.floor(z+20)),x,7.67,z,.092,.07,.12,0,"glow");}
 }
 // Illusion of a finished theatre rather than an exposed featureless ceiling.
 // Delicate gilded trim and country-coloured inset light boxes repeat above
 // the scenery, with no extra point lights or independent materials.
 for(const side of [-1,1]){
  g.box("#766a67",side*5.74,7.8,0,.075,.085,41,0,"shell");
  g.box("#53556b",side*7.22,7.79,0,.075,.09,41,0,"shell");
  for(let j=0;j<7;j++){
   const Z=-16.5+j*5.5,X=side*6.70;
   g.box("#26354c",X,7.90,Z,1.12,.105,.82,0,"shell");
   g.box(shade(palette[j%3],.60),X,7.819,Z,.75,.035,.52,0,"shell");
   for(const d of [-1,1])g.box("#b8a477",X+d*.45,7.78,Z,.05,.045,.68,0,"shell");
   if(j%2===1){
    g.rod("#977c5a",[X,7.75,Z],[X,6.33,Z],.022,5);
    g.star(palette[(j+1)%3],X,6.24,Z,.39,8,.58,side*PI/2,"solid");
    g.star("gold",X+side*.04,6.24,Z,.225,8,.60,side*PI/2,"glow");
   }
  }
 }
 for(const side of [-1,1])g.box("night",side*14.2,4.15,0,.30,8.6,44,0,"shell");
 for(const z of [-21,21])g.box("night",0,4.0,z,29,8.8,.30,0,"shell");
 // Tall backdrop panels, soft pinprick stars, gold geometric trims.
 for(const side of [-1,1]){
  for(let i=0;i<5;i++){
   let Z=-16+i*8;g.box(shade(palette[0],.63),side*13.74,3.76,Z,.25,7.53,7.8);
   g.box(palette[1],side*13.5,.20,Z,.23,.40,7.6);
   for(let n=0;n<9;n++)g.ell(n%3===0?"yellow":"cream",side*13.53,3.6+rand()*3.6,Z-3.4+rand()*6.8,.037+rand()*.03,.04,.04,0,n%3?"solid":"glow");
   g.box("gold",side*13.48,7.40,Z,.08,.075,7.65);
   // Layered, hand-cut scenic hills/clouds rise behind the dimensional
   // foreground. They create a theatrical silhouette rather than a flat
   // repeated tile wall; their palette changes with each chapter.
   const yaw=-side*PI/2;
   for(let l=0;l<2;l++){
    const points=[[-3.98,-2.15],[-3.98,.50+l*.65],[-2.8,1.33+l*.52],[-1.72,1.47+l*.4],[-.48,.69+l*.43],[.63,1.85+l*.26],[1.72,2.10+l*.32],[2.88,1.22+l*.51],[3.98,1.62+l*.31],[3.98,-2.15]];
    g.relief(shade(palette[l?2:0],l?.69:.77),side*(13.32-l*.15),3.03+(l?.85:0),Z,points,.13,yaw);
   }
  }
 }
 // The bright gently moving channel stays wide enough for boat and camera.
 g.box("sea",0,-.10,0,6.2,.17,42,0,"water");
 for(let j=0;j<(compact?45:100);j++){const X=(rand()-.5)*5.75,Z=(rand()-.5)*41,w=.10+rand()*.54;g.box(j%3?"aqua":"blue",X,-.003,Z,w,.008,.027,rand()*.12-.06,"water");}
 // Reflected theatrical colours are deliberately baked as a soft pattern
 // of broken, fading streaks along the banks rather than a costly realtime
 // reflection texture. The middle channel remains deep teal.
 for(const s of [-1,1])for(let j=0;j<(compact?34:65);j++){const t=rand(),X=s*(2.85-t*.95),Z=(rand()-.5)*40;
  const col=shade(pick([palette[0],palette[1],palette[2],"gold"],j),.45+.19*(1-t));
  g.box(col,X,-.0015,Z,.15+rand()*.24*(1-t),.006,.018+rand()*.038,rand()*.20-.10,"water");
 }
 for(const side of [-1,1]){
  g.box(shade(palette[0],.68),side*8.63,.16,0,10.4,.42,42);
  g.box(shade(palette[0],.70),side*3.22,.31,0,.26,.61,42,0,"pattern");g.box("gold",side*3.04,.57,0,.09,.085,42);g.box(shade(palette[2],.58),side*3.27,.10,0,.10,.14,42);
  for(let j=0;j<28;j++){const Z=-20.2+j*1.48;g.ell("yellow",side*3.19,.55,Z,.052,.064,.064,0,"glow");g.diamond(palette[2],side*3.065,.29,Z,.32,.24,-side*PI/2);}
  // Sculpted low dais at every performance bay. Front row dolls are raised
  // into the passengers' sightline but safely behind the waterline.
  for(let j=0;j<3;j++){const Z=-10.3+j*10.3;g.cyl("gold",side*4.20,.43,Z,1,.17,1,compact?14:24,0,.93,2.97);g.cyl(palette[2],side*4.18,.53,Z,1,.16,1,compact?14:24,0,.89,2.92,"pattern");g.cyl("cream",side*4.18,.625,Z,1,.035,1,compact?14:24,0,.86,2.87);g.box(shade(palette[2],.86),side*5.47,.59,Z,1.05,.33,5.50,0,"pattern");}
 }
 // Entrance/exit cavern panels actually frame the water; no portal plane
 // is visible. A short dark curtain masks the chapter replacement.
 for(const z of [-18.5,18.5]){
  for(const s of [-1,1]){
   g.box(shade(palette[0],.64),s*8.8,3.65,z,10,7.4,.44,0,"shell");
   const X=s*8.3;g.relief(palette[0],X,2.5,z-.23,[[-4.6,-2.5],[-4.1,.7],[-2.8,1.5],[-1.7,1.1],[-.3,2.6],[1.4,1.42],[2.8,2.2],[4.5,1.6],[4.6,-2.5]],.12,PI);g.relief(shade(palette[1],.72),X+s*.5,4.7,z-.29,[[-2.5,-.24],[-2.2,.44],[-1.1,.66],[-.8,1.18],[.5,1.0],[1,.48],[2.1,.62],[2.5,-.14],[1.2,-.58],[-1.7,-.51]],.09,PI);for(const yy of [1.12,2.22,3.36])flowerSilhouette(g,X+s*.85*Math.sin(yy),yy,z-.37,.52+.15*(yy%1),palette[2]);
   g.box(palette[0],s*3.55,2.2,z,.75,4.4,.50);
   g.box("gold",s*3.18,2.1,z+.27,.10,4.18,.11);
   g.box("cream",s*3.75,4.13,z,.90,.25,.64);
  }
  g.ring("gold",0,4.08,z,3.39,2.17,.11,"xy",0,PI,compact?14:23);
  g.ring(palette[1],0,4.08,z,3.69,2.48,.22,"xy",0,PI,compact?14:23);
  for(let j=0;j<(compact?10:16);j++){const n=compact?9:15,a=j*PI/n;g.ell("yellow",3.69*Math.cos(a),4.08+2.48*Math.sin(a),z+.24,.065,.065,.06,0,"glow");}
  g.box(shade(palette[0],.85),0,7.5,z,7.3,1.1,.55,0,"pattern");
  for(const side of [-1,1]){g.box("gold",side*4.28,2.85,z-.27,.18,5.7,.15);g.relief(palette[2],side*5.22,4.55,z-.29,archPoints(1.12,2.05),.11,PI);g.star("gold",side*5.22,4.67,z-.38,.36,8,.58,PI,"glow");}
  g.relief("cream",0,6.88,z-.29,[[ -1.25,.04],[0,.36],[1.25,.04],[0,-.36]],.13,PI);g.star("gold",0,6.88,z-.40,.22,8,.52,PI,"glow");
 }
 // Another luminous opening and decorative silhouettes beyond the final
 // arch add depth; the transition feels like sailing into another chamber
 // rather than approaching a blank black rectangle.
 const endZ=20.62;
 g.relief(shade(palette[0],.43),0,3.0,endZ,archPoints(6.4,5.75),.12);
 g.ring(palette[1],0,3.74,endZ-.10,2.84,1.56,.10,"xy",0,PI,compact?14:24,"glow");
 for(const sign of [-1,1]){g.relief(shade(palette[1],.5),sign*2.37,1.62,endZ-.21,[[ -1,-1.6],[.48,-1.6],[.68,.88],[-.18,1.67],[-1,.58]],.14);g.star("gold",sign*1.92,3.1,endZ-.33,.22,7,.55,PI,"glow");}
 for(let j=0;j<7;j++){const x=(j-3)*.75,Y=4.85+.25*Math.cos(j*.9);g.ell("yellow",x,Y,endZ-.24,.054,.054,.04,0,"glow");}
 g.finish();
}
function stageScene(B,scene,root,batch,side,Z,theme,part,compact,motions){
 const {r,g,finish}=createStage(B,scene,root,batch,side,8.3,Z,theme+"-scenery");
 const base=theme==="finale"?"ivory":theme==="africa"?"ochre":theme==="oceania"?"sea":"rose";
 // Backdrops are broad theatrical layer profiles, not rows of cubes.
 deck(g,0,-.7,8.3,3,base);
 const aspect=side>0?part+1:part;
 if(theme==="boarding"||theme==="unloading"){
  for(const s of [-1,1]){pillar(g,s*2.8,0,.12,4.6,"cream",.23);g.box("teal",s*2.8,2.30,0,.24,3.9,.14);}
  trellis(g,0,-.12,4.95,3.50,"aqua");g.relief("rose",0,4.65,-.28,[[0,.78],[2.65,-.12],[0,-.55],[-2.65,-.12]],.19);
  g.ring("gold",0,3.60,.28,1.05,1.05,.09);g.ell("yellow",0,3.60,.29,.96,.96,.13);for(const t of [-1,1]){g.ell("navy",t*.31,3.65,.44,.095,.15,.035);g.ell("coral",t*.40,3.37,.42,.15,.07,.025);}g.tube("ochre",[[-.32,3.39,.46],[-.18,3.26,.48],[.18,3.26,.48],[.32,3.39,.46]],.043);
  for(let j=0;j<5;j++)petals(g,pick(["pink","yellow","aqua","ivory"],j),-2.40+j*1.20,1.07,1.2,.35);lanternString(g,-3.5,4.95,.72,3.5,.72,10);
 }else if(theme==="europe"){
  if(aspect%3===0){
   mountain(g,-2.9,-1.9,4.7,5.0,"blue");mountain(g,2.8,-1.9,4.9,5.9,"lilac");house(g,-2.2,-.5,2.6,2.7,"rose","navy","gable");house(g,.65,-.40,2.45,3.45,"aqua","rose","stepped");
   tree(g,3.45,.5,2.6,"mint","pine");flowerBed(g,-.2,1.22,4.5);
  }else if(aspect%3===1){
   house(g,-2.45,-.6,2.3,3.45,"lilac","navy","stepped");house(g,2.65,-.7,2.3,3.7,"teal","red","gable");
   g.cyl("cream",0,2.15,-.30,1.04,3.9,.60,16);g.cyl("red",0,4.50,-.30,.74,.90,0,14);g.box("blue",0,2.1,.62,.56,1.2,.12);
   const mill=node(B,scene,r,"windmill",0,3.45,.76),w=batch(mill,"windmill-blades");
   for(let j=0;j<4;j++){const a=j*PI/2+.34,s=Math.sin(a),c=Math.cos(a);w.rod("wood",[0,0,0],[1.74*c,1.74*s,0],.065,7);w.relief("cream",.95*c-.20*s,.95*s+.20*c,.025,[[-.36,-.78],[.36,-.78],[.36,.78],[-.36,.78]].map(([x,y])=>[x*Math.cos(a-PI/2)-y*Math.sin(a-PI/2),x*Math.sin(a-PI/2)+y*Math.cos(a-PI/2)]),.08);};w.ell("gold",0,0,.08,.21,.21,.12);w.finish();motions.push({node:mill,kind:"wheel",speed:.32});
   flowerBed(g,.10,1.25,6.5);
  }else{
   house(g,-2.5,-.4,2.5,3.0,"pink","blue","gable");house(g,2.5,-.6,2.5,3.0,"aqua","rose","stepped");
   const t=0;g.rod("gold",[t-1.25,0,.2],[t-.27,5.7,.2],.10,8);g.rod("gold",[t+1.25,0,.2],[t+.27,5.7,.2],.10,8);
   g.rod("gold",[t-.27,5.7,.2],[t,6.35,.2],.06);g.rod("gold",[t+.27,5.7,.2],[t,6.35,.2],.06);
   for(let j=0;j<8;j++){const y=j*.61+.55,w=1.25-y*.145;g.box("gold",t,y,.2,w*2,.10,.12);if(j<7){g.rod("gold",[t-w,y,.2],[t+w-.08,y+.55,.2],.035,6);g.rod("gold",[t+w,y,.2],[t-w+.08,y+.55,.2],.035,6);}}
   trellis(g,-.1,1.11,2.65,1.5,"cream");
  }
 }else if(theme==="asia"){
  if(aspect%3===0){pagoda(g,-1.2,-.7,3.3,4.5,"coral");pagoda(g,2.6,-1.1,2.6,3.75,"teal");tree(g,-3.25,.3,3.45,"pink");lanternString(g,-3.8,4.16,.8,3.8,.8,11);}
  else if(aspect%3===1){for(const s of [-1,1]){house(g,s*2.65,-.60,2.15,3.75,"lilac","gold","dome");pillar(g,s*1.75,0,.20,4.45,"cream",.20);}
   g.relief("cream",0,2.73,.15,archPoints(3.2,4.30),1.1);g.relief("teal",0,2.69,.76,archPoints(2.55,3.69),.15);g.lathe("rose",0,4.55,-.40,[[1.7,0],[1.6,.25],[1.28,.58],[.91,.92],[.33,1.20],[.05,1.48]],1,.6,24);g.ell("gold",0,6.22,-.40,.12,.19,.12);
   elephant(g,-2.75,1.04,.84);elephant(g,1.75,1.10,.78);
  }else{
   g.relief("lilac",0,3.05,-1.2,[[-4,-3.1],[0,3.35],[4,-3.1]],.28);g.relief("pink",0,4.58,-.96,[[-1.4,-.45],[0,1.73],[1.54,-.45]],.11);trellis(g,-1.75,.25,3.45,2.7,"coral");trellis(g,1.95,.10,3.18,2.9,"gold");
   tree(g,-3.4,.25,3.35,"green");tree(g,3.3,.5,2.8,"rose");for(let i=0;i<7;i++)petals(g,pick(["pink","ivory","rose"],i),-3+i,1.0,1.41,.33);
  }
 }else if(theme==="africa"){
  if(aspect%3===0){g.relief("gold",-2.0,2.08,-1.1,[[-2.3,-2.08],[0,2.55],[2.3,-2.08]],.75);g.relief("ochre",1.3,1.60,-1.0,[[-2.0,-1.7],[0,2.43],[2.0,-1.7]],.75);
   for(const s of [-1,1]){pillar(g,s*2.7,0,.55,3.1,"ochre",.31);pillar(g,s*.9,0,.55,3.1,"cream",.26);}
   g.box("gold",0,3.26,.5,6.7,.34,1.1);for(let j=0;j<12;j++)g.diamond("turquoise",-3.10+j*.55,3.25,1.10,.28,.32);g.star("yellow",0,4.04,.65,.62,12,.72,0,"glow");
  }else if(aspect%3===1){for(let j=0;j<3;j++){let X=(j-1)*2.5;g.cyl(pick(["ochre","coral","cream"],j),X,1.2,-1,.87,2.4,1,15);g.cyl("wood",X,2.90,-1,1.23,1.13,0,18);g.relief("navy",X,.88,-.12,archPoints(.6,1.25),.10);for(let n=0;n<4;n++)g.diamond("turquoise",X-.4+n*.26,2.08,-.12,.18,.26);}
   for(const s of [-1,1])tree(g,s*3.5,.65,3.7,"green");lanternString(g,-3.5,3.68,.85,3.5,.85,8);
  }else{g.ell("yellow",0,4.67,-.85,1.31,1.31,.10,0,"glow");for(const s of [-1,1]){g.cyl("wood",s*2.6,1.55,-.4,.18,3.1,.72,10);for(let j=0;j<4;j++)g.ell("forest",s*2.6+(j-1.5)*.44,3.19,-.3,.82,.28,.54);}
   giraffe(g,-1.8,.85,1.13);giraffe(g,1.25,.50,1.4);g.ell("ochre",.3,.55,1.1,.64,.35,.35);g.ell("gold",.8,.83,1.12,.24,.28,.25);g.ell("black",.96,.86,1.33,.04,.044,.035);
  }
 }else if(theme==="latin-america"){
  if(aspect%3===0){for(let j=0;j<3;j++)house(g,(j-1)*2.55,-.65,2.35,3.0+j%2*.65,pick(["coral","aqua","yellow"],j),pick(["navy","rose","teal"],j),"gable");
   for(let i=0;i<11;i++){const X=-3.5+i*.67;g.relief(pick(["pink","blue","mint","coral","gold"],i),X,4.45+.2*Math.cos(i*.7),.95,[[-.26,.24],[.26,.24],[.23,-.23],[0,-.34],[-.23,-.23]],.065);}g.rod("gold",[-3.85,4.75,.95],[3.85,4.75,.95],.032,6);
  }else if(aspect%3===1){for(let j=0;j<6;j++)g.box(j%2?"ochre":"gold",0,.43+j*.48,-.75,6.8-j*.90,.52,2.35-j*.18);
   g.box("cream",0,3.44,-.80,2.5,1.2,1.45);g.relief("navy",0,3.36,-.02,archPoints(.8,.90),.15);g.box("gold",0,4.10,-.7,2.9,.20,1.6);
   for(let i=0;i<7;i++)g.box("cream",0,.36+i*.49,.75-i*.12,1.10,.10,.42);
   for(const s of [-1,1]){tree(g,s*3.5,.55,3.26,"forest","palm");flowerBed(g,s*2.8,1.2,2.1);}
  }else{
   for(const s of [-1,1]){g.relief("lilac",s*2.3,2.30,-1.25,[[ -2.3,-2.3],[0,2.8],[2.3,-2.3]],.28);g.relief("cream",s*2.3,3.7,-1.02,[[-.72,-.38],[0,1.05],[.73,-.38]],.10);tree(g,s*3.1,.46,2.4,"mint");}
   for(let j=0;j<6;j++)petals(g,pick(["pink","coral","yellow","aqua"],j),-2.75+j*1.10,2.0+Math.sin(j*1.7)*.5,.20,.47);trellis(g,0,.22,3.25,3.23,"teal");
  }
 }else if(theme==="north-america"){
  if(aspect%3===0){for(let j=0;j<5;j++)skyline(g,-3.15+j*1.56,-.65,1.31,3.1+(j%3)*1.15,pick(["blue","lilac","teal","navy"],j));
   const tower=1.53;g.rod("gold",[tower,5.64,-.4],[tower,6.35,-.4],.045,7);g.ell("yellow",tower,6.38,-.4,.09,.10,.09,0,"glow");g.box("red",0,.85,1.1,7.7,.14,1.05);
   for(const s of [-1,1]){g.box("coral",s*2.5,2.02,.95,.28,2.5,.42);g.box("coral",s*2.5,3.27,.95,.67,.16,.46);}
   g.tube("cream",[[-2.5,3.26,.99],[-1.6,2.40,.99],[0,1.36,.99],[1.6,2.40,.99],[2.5,3.26,.99]],.048,7);for(let x=-2.30;x<2.4;x+=.42)g.rod("cream",[x,.96,.99],[x,1.36+2*Math.abs(x)/2.5,.99],.025,5);
  }else if(aspect%3===1){
   mountain(g,-2.5,-1.5,5.1,5.5,"blue");mountain(g,3.0,-1.9,4.7,6.3,"lilac");
   house(g,-1.2,-.25,3.1,2.80,"coral","cream","gable");for(const s of [-1,1])tree(g,s*3.15,.75,3.7,"forest","pine");flowerBed(g,0,1.38,3.5);
  }else{house(g,-2.6,-.7,2.2,3.30,"blue","navy","gable");house(g,.2,-.65,2.8,3.8,"rose","cream","stepped");house(g,2.82,-.72,2.15,2.75,"mint","teal","gable");for(let j=0;j<5;j++)g.star("gold",-2.8+j*1.4,2.1,1.21,.24,5,.4,0,"glow");lanternString(g,-3.6,4.7,.92,3.6,.92,9);}
 }else if(theme==="oceania"){
  for(const s of [-1,1]){tree(g,s*3.2,-.55,4.65,"mint","palm");g.relief("aqua",s*1.95,1.82,-.85,[[-1.95,-1.8],[0,2.5],[1.95,-1.8]],.36);}
  for(let j=0;j<5;j++){const X=(j-2)*1.5;g.relief(pick(["teal","blue","aqua"],j),X,.55,.15,[[-.86,-.35],[.86,-.35],[.50,.2],[.06,.42],[-.43,.33],[-.75,.05]],.13);fish(g,X,1.2+j%2*.8,.87,.65,pick(["coral","yellow","pink"],j));}
  if(aspect%2===0){sail(g,-1.45,.80,1.38,"cream");sail(g,1.25,.50,1.55,"rose");}
  else{g.ell("coral",0,.43,.7,.88,.32,.50);for(const s of [-1,1])for(let j=0;j<4;j++){const a=(j-1.5)*.33;g.rod("coral",[s*.38,.50,.68],[s*(.58+.27*j),1.24+Math.sin(j)*.35,.71],.093,7);}g.ell("yellow",0,4.7,-.65,1.23,1.23,.09,0,"glow");}
 }else if(theme==="finale"){
  // The all-white finale echoes the real attraction's celebration of unity.
  for(const s of [-1,1]){g.lathe("cream",s*2.6,0,-.35,[[1.0,0],[1.08,.18],[.90,.32],[.89,2.2],[1.13,2.36]],1,.8,20);g.lathe("ivory",s*2.6,2.23,-.38,[[1.12,0],[1.05,.16],[.82,.54],[.41,.92],[.06,1.28]],1,.82,22);g.ell("gold",s*2.6,3.62,-.35,.12,.24,.11);for(let j=0;j<5;j++)g.star("gold",s*2.6,1.0+j*.28,.54,.13,6,.47);}
  if(aspect%2===0){const globe=node(B,scene,r,"friendship-globe",0,3.22,.13),orb=batch(globe,"finale-earth");orb.ell("aqua",0,0,0,1.38,1.38,1.38);for(let j=0;j<7;j++){const a=j*TAU/7;orb.ell("mint",1.08*Math.cos(a),.36*Math.sin(j*1.8),1.09*Math.sin(a),.39,.55,.36,a);};orb.ring("gold",0,0,0,1.45,1.45,.047,"xz");orb.ring("gold",0,0,0,1.45,1.45,.047,"xy");orb.finish();motions.push({node:globe,kind:"globe",speed:.23});}
  else{for(let j=0;j<5;j++)g.ring(pick(["rose","gold","cream","lilac","aqua"],j),0,2.45,.25,2.24-j*.20,1.96-j*.16,.095,"xy",0,PI,22, j===2?"glow":"solid");}
  for(let j=0;j<9;j++){const X=(j-4)*.83;g.ell("ivory",X,.95,.95,.36,.12,.34);petals(g,j%3?"ivory":"gold",X,1.1,1.02,.22);}
  lanternString(g,-3.8,5.23,.52,3.8,.52,12);
 }
 finish();
}

function flowerSilhouette(g,x,y,z,r,colour){
 const outline=Array.from({length:30},(_,i)=>{const a=i*TAU/30,d=r*(.86+.14*Math.cos(a*5));return [Math.cos(a)*d,Math.sin(a)*d];});
 g.relief(shade(colour,.72),x,y,z,outline,.13);
 g.relief(colour,x,y,z+.075,outline.map(([X,Y])=>[X*.89,Y*.89]),.075);
 for(let j=0;j<5;j++){const a=j*TAU/5;g.rod("cream",[x+.14*r*Math.cos(a),y+.14*r*Math.sin(a),z+.13],[x+.65*r*Math.cos(a),y+.65*r*Math.sin(a),z+.13],.018*r+.009,5);}
 g.ell("gold",x,y,z+.16,r*.22,r*.22,.08);
}
function scenicFlowers(B,scene,root,batch,theme,compact){
 const picks=theme==="finale"?["ivory","cream","gold","rose"]:theme==="africa"?["yellow","coral","teal","gold"]:theme==="oceania"?["aqua","coral","pink","yellow"]:["pink","coral","lilac","yellow","aqua"];
 // The real attraction's oversized flowers are theatrical cutouts at the
 // waterline. Ours provide foreground parallax between every tableau.
 for(const side of [-1,1]){
  for(let i=0;i<(compact?3:4);i++){
   const Z=-14.45+i*9.6+(side>0?.8:0),{g,finish}=createStage(B,scene,root,batch,side,4.08,Z,"giant-flowers"),H=2.15+.52*((i+1)%3);
   for(const k of [-1,1]){
    const X=k*.45,Y=H+(k===1?.26:0),C=pick(picks,i+side+k+3);
    g.rod(theme==="finale"?"gold":"forest",[X*.5,.58,0],[X,Y-.18,0],.058,6);
    g.relief(theme==="finale"?"cream":"green",X*.62,.94,.02,[[0,-.13],[k*.55,.15],[k*.63,.58],[k*.16,.42]],.08);
    flowerSilhouette(g,X,Y,.06,k===1?.66:.57,C);
   }
   g.box("gold",0,.58,0,1.03,.09,.24);finish();
  }
 }
}
function focalPassage(B,scene,root,batch,theme,compact,motions){
 if(theme==="boarding"||theme==="unloading")return;
 const g=batch(root,"middle-passage"),Z=5.8;
 // Authentic scenic punctuation: a raised landmark spanning the canal in
 // Europe, and distinctive overhead show silhouettes in later countries.
 // All overhead surfaces leave at least 3.3m of channel headroom.
 if(theme==="europe"){
  for(const side of [-1,1]){
   const x=side*4.05;
   g.box("ochre",x,.52,Z,1.70,1.04,1.72,0,"pattern");g.box("red",x,2.73,Z,1.52,4.34,1.49);for(const q of [-1,1]){g.box("cream",x+q*.71,2.73,Z-.763,.10,4.28,.11);g.box("gold",x+q*.71,2.73,Z+.763,.065,4.28,.09);}
   for(let j=0;j<4;j++){const y=.98+j*1.06;g.box("gold",x,y,Z,1.60,.085,1.57);g.box("rose",x,y+.11,Z,1.56,.11,1.53,0,"pattern");for(const q of [-1,1]){const X=x+q*.35;g.relief("cream",X,y+.51,Z-.765,archPoints(.49,.72),.09,PI);g.relief("navy",X,y+.50,Z-.818,archPoints(.35,.55),.06,PI);g.box("gold",X,y+.46,Z-.862,.035,.44,.04);g.box("gold",X,y+.44,Z-.862,.32,.037,.04);g.box("cream",X,y+.13,Z-.875,.51,.075,.09);}}
   g.box("cream",x,4.91,Z,1.86,.23,1.84);g.box("gold",x,5.14,Z,1.73,.15,1.68);for(let j=0;j<4;j++){const X=x-.64+j*.43;g.box("cream",X,5.31,Z-.79,.22,.31,.21);g.box("red",X,5.47,Z-.79,.24,.06,.22);}g.cyl("red",x,5.83,Z,1.0,1.25,0,4,PI/4);
   g.cyl("gold",x,6.40,Z,.10,.26,1,8);g.ell("yellow",x,6.60,Z,.12,.15,.12,0,"glow");
  }
  g.box("navy",0,4.37,Z,7.8,.34,1.04);g.box("cream",0,4.58,Z-.51,7.8,.13,.13);
  g.ring("gold",0,3.30,Z-.46,3.15,1.02,.095,"xy",0,PI,20);g.ring("cream",0,3.27,Z-.48,2.98,.95,.055,"xy",0,PI,20);
  for(let j=0;j<12;j++){const x=-3.16+j*.56;g.rod("gold",[x,4.18,Z-.52],[x+.56,4.55,Z-.52],.028,5);g.rod("gold",[x+.56,4.18,Z-.52],[x,4.55,Z-.52],.028,5);}
  // A little painted double deck omnibus on the bridge, not a player blocker.
  const bus=node(B,scene,root,"red-omnibus",-1.25,4.78,Z-.10),b=batch(bus,"omnibus");
  b.box("red",0,.31,0,1.58,.61,.65);b.box("red",0,.92,0,1.5,.60,.65);b.box("cream",0,1.24,0,1.57,.10,.71);
  for(let j=0;j<4;j++)for(const y of [.35,.96])b.box("yellow",-.56+j*.37,y,-.34,.27,.28,.055,0,"glow");
  for(const x of [-.55,.55])for(const z of [-.36,.36])b.ell("black",x,.05,z,.17,.17,.065);
  b.finish();motions.push({node:bus,kind:"bus",speed:.35,origin:-1.25});
 }else if(theme==="asia"){
  for(const s of [-1,1])pillar(g,s*4.02,.48,Z,4.42,"red",.26);
  g.box("coral",0,5.01,Z,9.1,.29,.84);g.box("gold",0,5.32,Z,9.37,.16,1.13);
  g.relief("navy",0,5.59,Z,[[-4.98,.18],[-4.50,-.15],[-3.45,-.12],[-2.45,.34],[0,.70],[2.45,.34],[3.45,-.12],[4.50,-.15],[4.98,.18],[4.65,-.37],[-4.65,-.37]],1.25);g.box("gold",0,5.23,Z-.66,9.36,.075,.12);g.box("coral",0,5.10,Z-.60,8.85,.17,.08,0,"pattern");g.relief("teal",0,6.12,Z,[[-2.56,-.11],[-1.7,.11],[0,.65],[1.7,.11],[2.56,-.11],[2.23,-.29],[-2.23,-.29]],.97);g.box("gold",0,5.91,Z-.52,4.48,.07,.12);
  for(let j=0;j<9;j++){const x=-3.4+j*.85;g.rod("gold",[x,4.9,Z],[x,4.63,Z],.022,5);g.ell(j%3?"coral":"yellow",x,4.40,Z,.17,.26,.17,0,"glow");g.cyl("gold",x,4.13,Z,.095,.06,1,9);}
 }else if(theme==="africa"){
  for(const s of [-1,1]){
   g.rod("wood",[s*4.36,.55,Z],[s*4.2,5.45,Z],.22,8);
   for(let i=0;i<5;i++){
    const x=s*(4.40-i*.66),y=5.55+.34*Math.sin(i*.8),colour=pick(["forest","green","mint"],i);
    const pts=[[-s*.23,-.24],[s*.48,-.46],[s*.78,0],[s*.50,.48],[-s*.32,.44],[-s*.75,.07]];
    g.relief(colour,x,y,Z,pts,.16);g.rod("gold",[x-s*.56,y+.03,Z-.10],[x+s*.55,y-.02,Z-.10],.029,5);
   }
  }
  for(let i=0;i<7;i++){const x=-3.3+i*1.1;g.rod("forest",[x,5.8,Z],[x,5.1+(i%2)*.22,Z],.034,5);g.ell(i%2?"yellow":"coral",x,4.98+(i%2)*.22,Z,.13,.18,.10,0,"glow");}
 }else if(theme==="latin-america"){
  for(const s of [-1,1])pillar(g,s*4.10,.4,Z,5.02,"cream",.18);
  for(let line=0;line<2;line++){const z=Z+line*1.05,y=5.21+line*.21;
   const points=Array.from({length:13},(_,j)=>[-4.1+j*8.2/12,y-.40*Math.sin(j*PI/12),z]);g.tube("gold",points,.026,5);
   for(let j=0;j<11;j++){const x=-3.75+j*.75,Y=y-.40*Math.sin((j+.5)*PI/11);
    g.relief(pick(["pink","coral","yellow","aqua","lilac"],j),x,Y-.26,z,[[-.28,.23],[.28,.23],[.29,-.18],[.10,-.30],[0,-.22],[-.10,-.30],[-.29,-.18]],.045);
    g.diamond("cream",x,Y-.26,z-.031,.17,.14,PI);
   }
  }
 }else if(theme==="north-america"){
  for(const s of [-1,1]){const x=s*4.08;g.box("red",x,2.74,Z,.42,5.42,.66);g.box("red",x,5.49,Z,1.07,.25,.67);g.box("gold",x,5.63,Z,1.08,.10,.70);g.box("coral",x,3.72,Z,1.07,.17,.69);}
  g.box("coral",0,4.01,Z,8.15,.35,.93);g.box("gold",0,4.24,Z-.48,8.18,.06,.12);
  for(const sign of [-1,1]){const z=Z+sign*.43,pts=Array.from({length:15},(_,i)=>[-4.08+i*8.16/14,4.35+1.19*Math.pow(Math.abs((i-7)/7),1.6),z]);g.tube("gold",pts,.054,7);for(let i=1;i<14;i++)g.rod("cream",[pts[i][0],4.19,z],[pts[i][0],pts[i][1],z],.022,5);}
 }else if(theme==="oceania"){
  for(const s of [-1,1])for(let j=0;j<3;j++){
   const x=s*(4.53-j*.91),y=4.4+j*.53;g.relief(pick(["teal","blue","aqua"],j),x,y,Z,[[0,-1.15],[s*1.1,-.55],[s*.75,.43],[s*.21,.75],[-s*.69,.55],[-s*.66,-.45]],.18);
   g.relief("cream",x-s*.22,y+.41,Z-.12,[[-.37,-.10],[0,.23],[.37,.16],[.30,-.03]],.055,PI);
  }
  for(let i=0;i<5;i++)fish(g,-2+i,5.3+.18*Math.sin(i),Z-.16,.85,pick(["yellow","rose","aqua"],i));
 }else if(theme==="finale"){
  for(const s of [-1,1])pillar(g,s*4.02,0,Z,4.14,"ivory",.27);
  for(let j=0;j<4;j++)g.ring(pick(["gold","cream","lilac","rose"],j),0,3.65,Z,3.76-j*.16,1.84-j*.15,.10,"xy",0,PI,24,j===1?"glow":"solid");
  for(let i=0;i<15;i++){const a=i*PI/14;g.ell("yellow",3.70*Math.cos(a),3.65+1.80*Math.sin(a),Z-.19,.075,.075,.06,0,"glow");}
  g.star("gold",0,6.03,Z,.43,8,.55,0,"glow");
  // Suspended pastel hot-air balloons are gentle overhead motifs, hanging
  // clear of the channel and echoing the park's celebrating finale.
  for(const x of [-2.7,2.4]){const balloon=node(B,scene,root,"celebration-balloon",x,5.95,Z+3.4),p=batch(balloon,"balloon");
   p.ell("lilac",0,0,0,.56,.80,.56);p.ring("gold",0,.08,0,.56,.56,.032,"xz");p.ring("ivory",0,.08,0,.56,.78,.034,"xy");
   for(const s of [-1,1])for(const z of [-1,1])p.rod("gold",[s*.26,-.52,z*.26],[s*.17,-1.02,z*.17],.018,5);p.box("cream",0,-1.10,0,.39,.34,.38);p.ring("gold",0,-.95,0,.23,.23,.029,"xz");p.finish();
   motions.push({node:balloon,kind:"balloon",speed:.33,origin:5.95,phase:x});
  }
 }
 g.finish();
}

function overheadShow(B,scene,root,batch,theme,compact,motions){
 const g=batch(root,"hanging-scenery"),clouds=theme==="finale"?["ivory","lilac"]:theme==="asia"?["rose","cream"]:theme==="africa"?["mint","green"]:theme==="oceania"?["aqua","sky"]:["sky","lilac"];
 // Layered theatrical cloud shapes suspend from unobtrusive filaments,
 // completing the sky above the foreground performance stages.
 for(let i=0;i<4;i++){
  const z=-9+i*7.8,x=(i%2?-1:1)*(4.65+(i%3)*.30),Y=6.66+(i%2)*.37,k=pick(clouds,i);
  const pts=[[-1.65,-.30],[-1.95,.12],[-1.68,.52],[-1.18,.60],[-.96,.94],[-.42,.97],[-.14,.62],[.28,1.04],[.87,.94],[1.11,.52],[1.58,.53],[1.96,.14],[1.67,-.31]];
  g.rod("navy",[x-.68,Y+.55,z],[x-.68,8.05,z],.015,5);
  g.rod("navy",[x+.68,Y+.55,z],[x+.68,8.05,z],.015,5);
  g.relief(shade(k,.73),x,Y,z,pts,.17,PI);
  g.relief(shade(k,.78),x,Y+.045,z-.11,pts.map(([X,H])=>[X*.88,H*.79]),.11,PI);
  const inner=pick(["ivory","gold","rose"],i);
  for(let j=0;j<3;j++){g.star(inner,x+(j-1)*.81,Y+.02,z-.18,.16,6,.58,PI,"glow");}
 }
 // Themed hanging ornaments occupy the high skyline while remaining
 // above the passage and away from every ride-camera/boat path.
 for(let i=0;i<(compact?7:10);i++){
  const z=-12+i*(24/(compact?6:9)),x=(i%2?1:-1)*(4.3+(i%3)*.65),Y=5.68+(i%3)*.40;
  g.rod("gold",[x,8.06,z],[x,Y+.4,z],.017,5);
  if(theme==="asia"){g.ell(pick(["red","rose","yellow"],i),x,Y,z,.29,.42,.28,0,"glow");g.cyl("gold",x,Y+.43,z,.14,.075,1,10);g.cyl("gold",x,Y-.39,z,.14,.075,1,10);}
  else if(theme==="africa"||theme==="oceania"){for(let j=0;j<3;j++){const a=j*TAU/3;g.relief(pick(["mint","green","aqua"],j),x+.25*Math.cos(a),Y+.20*Math.sin(a),z,[[-.20,-.31],[0,-.47],[.34,0],[.10,.42],[-.28,.17]],.085,PI);}}
  else {g.star(pick(["gold","rose","ivory","lilac"],i),x,Y,z,.38,8,.55,PI,"glow");g.ell("yellow",x,Y-.43,z,.07,.11,.07,0,"glow");}
 }
 g.finish();
}
function distantChorus(B,scene,root,batch,theme,compact,motions){let total=0;
 // Elevated back-row performers turn the 12 fully articulated foreground
 // dolls into an immersive chorus. These smaller, hand-carved silhouettes
 // share one mesh per material on each gently animated, tiered stage.
 for(const side of [-1,1])for(let j=0;j<3;j++){
  const z=-10.3+j*10.3+(side>0?.64:-.45),r=node(B,scene,root,"chorus-"+side+"-"+j,side*5.87,1.48,z,-side*PI/2);
  const g=batch(r,"chorus");g.box(shade(theme==="finale"?"cream":"lilac",.85),0,-.63,0,2.62,1.0,.97);g.box("gold",0,-.10,0,2.71,.22,1.12);g.box(theme==="finale"?"ivory":"lilac",0,.035,0,2.62,.12,1.07);for(const X of [-.98,0,.98]){g.box("cream",X,-.64,.49,.12,.91,.09);g.star("gold",X,-.47,.55,.16,6,.52);}
  const count=compact?2:3;total+=count;
  for(let i=0;i<count;i++){
   const X=(i-(count-1)/2)*(compact?.99:.76),style=dollStyle(theme,3+j*3+i+(side>0?9:0),i%2===0),s=.75,skin=style.skin,hair=style.hair,shirt=style.shirt,skirt=style.skirt,trim=style.trim;
   // Shoes, pleated apparel, tiny sleeves and painted faces, all rendered
   // dimensional from the channel. Primary dolls have detailed joint rigs.
   for(const q of [-1,1])g.ell("black",X+q*.13,.16,.10,.13,.065,.17);
   if(style.dress){g.lathe(skirt,X,.19,0,[[.26,0],[.33,.08],[.26,.35],[.16,.53]],1,.85,compact?10:16,.045);g.lathe(shirt,X,.70,0,[[.16,0],[.20,.15],[.13,.34]],1,.83,12);}
   else {for(const q of [-1,1])g.cyl(skirt,X+q*.105,.40,0,.10,.52,.85,8);g.lathe(shirt,X,.64,0,[[.19,0],[.21,.18],[.13,.40]],1,.82,12);}
   g.ell(skin,X,1.10,0,.09,.12,.09);
   g.ell(skin,X,1.35,0,.285,.302,.234);g.ell(hair,X,1.49,-.059,.30,.18,.25);
   for(const q of [-1,1]){g.ell(hair,X+q*.24,1.38,-.035,.075,.20,.14);g.ell("cream",X+q*.092,1.38,.210,.061,.055,.023);g.ell("black",X+q*.092,1.38,.233,.031,.038,.012);g.ell(skin,X+q*.306,.85,.057,.071,.082,.063);
    g.rod(shirt,[X+q*.15,1.04,0],[X+q*.277,.89,.04],.080,7);}
   g.ell(skin,X,1.28,.215,.046,.037,.033);g.tube("#764743",[[X-.071,1.23,.219],[X,1.21,.235],[X+.071,1.23,.219]],.011,5);
   if(style.hat==="straw"){g.cyl("ochre",X,1.57,0,.36,.045,1,14);g.cyl("yellow",X,1.65,0,.21,.15,.8,12);}else g.ell(trim,X+.12,1.56,.06,.16,.08,.09);
   g.diamond(trim,X, .88,.19,.14,.22);g.box("gold",X,.70,.18,.36,.06,.06);
  }
  g.finish();motions.push({node:r,kind:"chorus",speed:1.5,phase:j*1.25+side});
 }
 return total;
}

function finaleCarousel(B,scene,root,batch,side,compact,motions){
 const s=node(B,scene,root,"white-carousel-"+side,side*8.65,.5,1.5,-side*PI/2),g=batch(s,"carousel-canopy");
 g.lathe("ivory",0,0,0,[[2.12,0],[2.2,.20],[2.0,.36],[2.05,.43]],1,1,24);
 g.lathe("cream",0,3.2,0,[[2.05,0],[2.15,.12],[1.8,.37],[1.15,.71],[.4,1.10],[.04,1.31]],1,1,24);
 g.ring("gold",0,3.29,0,2.12,2.12,.075,"xz",0,TAU,24);
 g.ell("gold",0,4.61,0,.15,.23,.15,0,"glow");
 for(let j=0;j<8;j++){const a=j*TAU/8,x=1.72*Math.cos(a),z=1.72*Math.sin(a);
  g.rod("gold",[x,.42,z],[x,3.29,z],.046,7);g.ell("yellow",2.04*Math.cos(a),3.17,2.04*Math.sin(a),.075,.075,.075,0,"glow");
  if(j%2===0){g.ring("gold",0,2.98,0,2.03,2.03,.029,"xz",a,PI/2,6);}
 }
 g.finish();const moving=node(B,scene,s,"rotating-platform",0,.48,0),p=batch(moving,"carousel-moving");
 p.lathe("ivory",0,0,0,[[1.86,0],[1.94,.075],[1.90,.15]],1,1,24);
 // Tiny distant figures form the revolving chorus behind the detailed
 // foreground dolls. Their silhouettes and carved clothing stay readable.
 for(let j=0;j<(compact?4:6);j++){const a=j*TAU/(compact?4:6),x=1.18*Math.cos(a),z=1.18*Math.sin(a),skin=pick(skins,j+2),hair=pick(hairs,j+1);
  if(j%2){p.cyl("cream",x,.56,z,.19,.76,.51,12);}else{p.lathe("ivory",x,.16,z,[[.28,0],[.37,.12],[.24,.48],[.15,.62]],1,1,14,.04);}
  p.ell("ivory",x,.93,z,.21,.26,.16);p.ell(skin,x,1.33,z,.28,.29,.25);p.ell(hair,x,1.48,z-.05,.29,.16,.25);p.ell("gold",x,1.61,z-.04,.12,.06,.11);
  p.rod("cream",[x-.12,.93,z],[x-.37,1.10,z],.078,8);p.rod("cream",[x+.12,.93,z],[x+.37,1.10,z],.078,8);
  p.ell(skin,x-.39,1.10,z,.073,.09,.07);p.ell(skin,x+.39,1.10,z,.073,.09,.07);
  p.ell("black",x-.10,1.37,z+.21,.034,.047,.021);p.ell("black",x+.10,1.37,z+.21,.034,.047,.021);
 }
 p.finish();motions.push({node:moving,kind:"globe",speed:.12*side});
}


export function smallWorldMuralURL(chapter){
 const key=chapter==="boarding"||chapter==="unloading"?"welcome":chapter;
 return new URL("./art/"+key+"-mural.webp?v=scenic1",import.meta.url).href;
}
function mountTheatreMural(B,scene,root,chapter){
 // Original illustrated stage-wall artwork, not a pre-rendered screenshot.
 // Its two flat panels sit well BEHIND the real three-dimensional models,
 // scenery and animated foreground. Only this room's 1024×256 texture lives
 // in GPU memory. The existing local geometry is a complete offline fallback.
 if(typeof document==="undefined")return {ready:Promise.resolve(false),dispose(){}};
 let dead=false,settled=false,resolveReady,tex=null,material=null;const meshes=[];
 const ready=new Promise(r=>resolveReady=r);
 function done(ok){if(settled)return;settled=true;if(ok&&!dead)for(const m of meshes)m.setEnabled(true);resolveReady(ok&&!dead);}
 try{
  material=new B.StandardMaterial("small-world-original-mural-"+chapter,scene);
  material.diffuseColor.set(0,0,0);material.specularColor.set(0,0,0);material.emissiveColor.set(0,0,0);material.disableLighting=true;material.backFaceCulling=false;
  tex=new B.Texture(smallWorldMuralURL(chapter),scene,false,true,B.Texture.TRILINEAR_SAMPLINGMODE,()=>done(true),()=>done(false));
  tex.wrapU=tex.wrapV=B.Texture.CLAMP_ADDRESSMODE;tex.anisotropicFilteringLevel=2;material.emissiveTexture=tex;
  for(const side of [-1,1]){
   const mesh=B.MeshBuilder.CreatePlane("small-world-mural-wall-"+side,{width:41.8,height:7.82},scene);mesh.parent=root;mesh.position.set(side*11.22,4.02,0);mesh.rotation.y=-side*PI/2;mesh.material=material;mesh.isPickable=false;mesh.setEnabled(settled&&tex.isReady());meshes.push(mesh);
  }
  for(const side of [-1,1]){
   const mesh=B.MeshBuilder.CreatePlane("small-world-mural-end-"+side,{width:7.04,height:7.82},scene);mesh.parent=root;mesh.position.set(side*7.78,4.02,18.05);mesh.rotation.y=0;mesh.material=material;mesh.isPickable=false;
   const uv=mesh.getVerticesData(B.VertexBuffer.UVKind);for(let i=0;i<uv.length;i+=2)uv[i]=side<0?uv[i]*.25:.75+uv[i]*.25;mesh.setVerticesData(B.VertexBuffer.UVKind,uv,true);mesh.setEnabled(settled&&tex.isReady());meshes.push(mesh);
  }
 }catch(error){console.warn("Small World mural fallback",error);done(false);}
 return {ready,dispose(){if(dead)return;dead=true;done(false);try{material?.dispose(false,false);}catch{}try{tex?.dispose();}catch{}}};
}

export function buildSmallWorldChapter(B,scene,batch,chapter,compact){
 const root=node(B,scene,null,"chapter-"+chapter.id),motions=[],dolls=[];let mural,chorusCount=0;
 try{
  mural=mountTheatreMural(B,scene,root,chapter.id);
  drawTheatre(B,scene,root,batch,chapter.id,compact);
  scenicFlowers(B,scene,root,batch,chapter.id,compact);
  overheadShow(B,scene,root,batch,chapter.id,compact,motions);
  focalPassage(B,scene,root,batch,chapter.id,compact,motions);
  for(const side of [-1,1])for(let j=0;j<3;j++)stageScene(B,scene,root,batch,side,-10.4+j*10.4,chapter.id,j,compact,motions);
  chorusCount=distantChorus(B,scene,root,batch,chapter.id,compact,motions);
  if(chapter.id==="finale")finaleCarousel(B,scene,root,batch,1,compact,motions);
  let idx=0;for(const side of [-1,1]){
   for(let j=0;j<3;j++){
    const z=-10.3+j*10.3;
    // Articulated dolls close to the channel plus a second elevated row.
    const count=compact?2:3;
    for(let k=0;k<count;k++){
     const offset=(k-(count-1)/2)*(count===2?1.42:1.22),dress=(k+j+idx)%2===0;
     const d=makeDoll(B,scene,root,batch,side*(k%2===1?4.46:4.08),z+offset,k%2===1?.73:.68,chapter.id==="finale"?1.06:1.00,-side,dollStyle(chapter.id,idx,dress),idx,compact);dolls.push(d);idx++;
    }
    if(!compact&&chapter.id==="finale"&&j===1){const d=makeDoll(B,scene,root,batch,side*5.7,z-1.1,1.06,1.14,-side,dollStyle(chapter.id,idx,true),idx,compact);dolls.push(d);idx++;}
   }
  }
 }catch(error){mural?.dispose();root.dispose(false,false);throw error;}
 const meshes=root.getChildMeshes(),waterMesh=meshes.find(m=>m.name==='small-world-theatre-water'),metrics={meshCount:meshes.length,vertices:meshes.reduce((n,m)=>n+(m.getTotalVertices?.()||0),0),dolls:dolls.length,chorus:chorusCount,totalFigures:dolls.length+chorusCount+(chapter.id==="finale"?(compact?4:6):0),kinetic:motions.length};
 function update(time,reduced=false){
  if(waterMesh)waterMesh.position.z=reduced?0:.065*Math.sin(time*.82);
  for(const d of dolls){const swing=reduced?0:Math.sin(time*1.65+d.phase);d.r.rotation.z=(d.kind==="dance"?.055:.027)*swing;d.r.rotation.y=d.yaw+(reduced?0:.10*Math.sin(time*.89+d.phase));d.r.position.y=d.base+(reduced?0:.025*(1+Math.cos(time*2+d.phase)));d.head.rotation.y=reduced?0:.125*Math.sin(time*1.09+d.phase);d.head.rotation.z=reduced?0:.038*swing;for(const [s,a] of d.arms){a.rotation.z=s*(d.kind==="musician"?-.19:.12)+(reduced?0:s*(d.kind==="musician"?.10:.32)*Math.sin(time*1.7+d.phase+s*.7));a.rotation.x=reduced?0:(d.kind==="musician"?.18:.26)*Math.sin(time*1.4+d.phase+s*.3);}}
  for(const m of motions){if(m.kind==="wheel")m.node.rotation.z=reduced?0:time*m.speed;else if(m.kind==="bus")m.node.position.x=m.origin+(reduced?0:Math.sin(time*m.speed)*.92);else if(m.kind==="balloon"){m.node.position.y=m.origin+(reduced?0:.055*Math.sin(time*m.speed+m.phase));m.node.rotation.z=reduced?0:.04*Math.sin(time*m.speed+m.phase);}else if(m.kind==="chorus"){m.node.rotation.z=reduced?0:.024*Math.sin(time*m.speed+m.phase);}else m.node.rotation.y=reduced?0:time*m.speed;}
 }
 return {root,update,metrics,ready:mural.ready,dispose(){root.dispose(false,false);mural.dispose();}};
}
export function buildSmallWorldBoat(B,scene,batch){
 const r=node(B,scene,null,"guest-boat"),g=batch(r,"passenger-boat");r.scaling.set(.88,.80,.88);
 // Open lofted hull: wider at the gunwale, thinner at the waterline, a
 // tapered lower keel. Actual seating, brass piped edges and decorative bow.
 g.lathe("teal",0,-.16,0,[[.50,0],[.94,.16],[1.10,.38],[1.13,.62]],1,2.45,24);
 g.lathe("rose",0,.23,0,[[1.10,0],[1.12,.16],[1.10,.24]],1,2.45,24);
 g.ring("gold",0,.48,0,1.11,2.70,.055,"xz",0,TAU,34);
 g.ring("cream",0,.45,0,1.02,2.45,.038,"xz",0,TAU,34);
 g.box("wood",0,.17,0,1.76,.10,4.18);
 for(const z of [-1.45,-.3,.86,1.63]){
  const w=z>1?.97:1.78;g.box("cream",0,.38,z,w,.22,.54);g.box("aqua",0,.48,z,w*.92,.11,.46);
  if(z<1.3){g.box("cream",0,.61,z-.31,w,.36,.11);g.box("pink",0,.65,z-.25,w*.92,.26,.07);}
 }
 for(const s of [-1,1]){
  for(let j=0;j<6;j++){const Z=-1.96+j*.65,X=s*(1.05-Math.abs(Z)*.10);g.ell("gold",X,.40,Z,.044,.048,.055);}
  g.tube("gold",[[s*.64,.48,-2.04],[s*1.0,.54,-1.2],[s*1.10,.55,0],[s*1.0,.54,1.20],[s*.63,.48,2.11]],.037,8);
 }
 g.box("cream",0,.35,1.95,.54,.075,.34);g.ell("gold",0,.40,2.24,.15,.08,.073);g.star("yellow",0,.42,2.30,.10,7,.48,0,"glow");
 // A restrained V of ripples, parented to the moving hull.
 for(const s of [-1,1]){for(let j=0;j<6;j++){const Z=-2.2-j*.39,X=s*(.85+j*.13);g.rod("aqua",[X,.018,Z],[X+s*.36,.018,Z-.21],.025,5,"water");}}
 g.finish();return r;
}
