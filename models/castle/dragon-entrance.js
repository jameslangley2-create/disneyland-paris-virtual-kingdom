// Original Disneyland Paris-inspired grotto threshold. Not a room or a new
// land: the playable approach still terminates at the existing transfer.
import {dragonWestPath as path} from './ground-layout.js?v=hall1';
export function buildDragonWestEntrance(scene,parent,{compact=false}={}){
 const B=BABYLON,V=B.Vector3,M=B.MeshBuilder,root=new B.TransformNode('dragon-west-carved-grotto',scene);root.parent=parent;
 const wx=path.x,front=path.z1-.18,groups=new Map(),mat={};
 let seed=170837;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const color=h=>B.Color3.FromHexString(h);
 function material(k,c,tex=null,em=null){const m=mat[k]=new B.StandardMaterial('dragon-grotto-'+k,scene);m.diffuseColor=color(c);m.specularColor.set(.075,.075,.065);if(tex)m.diffuseTexture=tex;if(em)m.emissiveColor=color(em);return m;}
 // One repeatable original hand-painted rock atlas. Mineral streaks cross
 // irregular layers and small warm/cool inclusions, not a square brick grid.
 const size=compact?256:512,tex=new B.DynamicTexture('dragon-grotto-strata',size,scene,true),c=tex.getContext(),g=c.createLinearGradient(0,0,size*.3,size);
 for(const [p,h] of [[0,'#999c8c'],[.31,'#a8a79b'],[.66,'#858e83'],[1,'#a6a397']])g.addColorStop(p,h);c.fillStyle=g;c.fillRect(0,0,size,size);
 for(let j=0;j<24;j++){const y=j*size/24,dy=size/24,tone=j%5===0?'rgba(68,75,65,.23)':j%3===0?'rgba(222,212,181,.17)':'rgba(146,145,122,.14)';c.beginPath();c.moveTo(0,y);
  for(let i=0;i<=12;i++)c.lineTo(i*size/12,y+dy*.23*Math.sin(i*.84+j*.72)+dy*.08*Math.sin(i*2.4+j));
  for(let i=12;i>=0;i--)c.lineTo(i*size/12,y+dy*.55+dy*.19*Math.sin(i*.77+j*.72));c.closePath();c.fillStyle=tone;c.fill();
  c.beginPath();c.moveTo(0,y+dy*.7);for(let i=0;i<=12;i++)c.lineTo(i*size/12,y+dy*.7+dy*.16*Math.sin(i*.88+j));c.strokeStyle=j%4===0?'rgba(44,52,46,.35)':'rgba(52,61,49,.17)';c.lineWidth=j%4===0?size/220:size/430;c.stroke();}
 for(let j=0;j<(compact?850:2200);j++){const x=rnd()*size,y=rnd()*size;let a=.025+rnd()*.13;c.fillStyle=j%3?'rgba(53,59,48,'+a+')':'rgba(227,216,187,'+a+')';c.fillRect(x,y,1+rnd()*size/110,1+rnd()*size/190);}
 for(let j=0;j<15;j++){const x=rnd()*size,y=rnd()*size;const sh=c.createRadialGradient(x,y,0,x,y,size*.13);sh.addColorStop(0,j%3?'rgba(56,78,54,.15)':'rgba(190,154,103,.14)');sh.addColorStop(1,'rgba(90,100,70,0)');c.fillStyle=sh;c.fillRect(x-size*.13,y-size*.13,size*.26,size*.26);}
 tex.update();tex.wrapU=B.Texture.WRAP_ADDRESSMODE;tex.wrapV=B.Texture.WRAP_ADDRESSMODE;tex.anisotropicFilteringLevel=compact?2:4;
 material('stone','#e0dfd3',tex);material('deep','#555e54',tex,'#131810');
 const fs=compact?128:256,ft=new B.DynamicTexture('dragon-grotto-worn-threshold',fs,scene,true),fc=ft.getContext();
 fc.fillStyle='#b2a898';fc.fillRect(0,0,fs,fs);
 for(let j=0;j<5;j++)for(let i=-1;i<5;i++){const x=(i+(j%2)*.48)*fs/4,y=j*fs/5,w=fs/4,h=fs/5;fc.fillStyle=['#a99e8f','#b9ae9a','#aaa491','#b4aa98'][(i+j+12)%4];fc.fillRect(x+1,y+1,w-2,h-2);fc.fillStyle='rgba(75,65,52,.18)';fc.fillRect(x+1,y+h-3,w-2,1);}
 for(let j=0;j<400;j++){fc.fillStyle=j%2?'rgba(80,69,54,.08)':'rgba(245,231,204,.14)';fc.fillRect((j*67)%fs,(j*39)%fs,1+j%3,1);}
 ft.update();ft.wrapU=B.Texture.WRAP_ADDRESSMODE;ft.wrapV=B.Texture.WRAP_ADDRESSMODE;material('floor','#b3b09f',ft);material('foliage','#617f49').backFaceCulling=false;material('moss','#597449').backFaceCulling=false;material('canopy','#547447');material('canopyDark','#405f3c');material('deadleaf','#998b59');material('wood','#635944');material('iron','#3e453d');material('brass','#ba9b5f');material('amber','#e7bc75',null,'#a8793d');
 const buckets=new Map();function bucket(k){if(!buckets.has(k))buckets.set(k,{p:[],i:[],uv:[],n:[],co:[]});return buckets.get(k);}
 // Flat planar facets with coherent projection per connected face. Every
 // triangle uses its own normal; no crushed interpolation on rock seams.
 function tri(k,pts,shade=1,proj='xy'){const b=bucket(k),n=b.p.length/3;let normal=V.Cross(V.FromArray(pts[2]).subtract(V.FromArray(pts[0])),V.FromArray(pts[1]).subtract(V.FromArray(pts[0]))).normalize();
  for(const [x,y,z] of pts){b.p.push(x,y,z);b.n.push(...normal.asArray());b.uv.push(proj==='zy'?z/2.8:x/2.8,proj==='xz'?z/2.25:y/2.25);b.co.push(shade,shade*.995,shade*.965,1);}b.i.push(n,n+1,n+2);}
 function quad(k,a,b,c,d,s=1,proj='xy'){tri(k,[a,b,c],s,proj);tri(k,[a,c,d],s*.98,proj);}
 // The natural mouth is a vertically extended, asymmetrical jagged arch.
 // Its edge is a continuous shared outline, with a second dark recessed
 // ring and physically visible side walls and floor, never a black slab.
 const mouth=[
 [-1.52,.16,.02],[-1.56,.92,-.06],[-1.47,1.66,.00],[-1.26,2.39,-.09],[-1.04,2.91,.03],[-.52,3.28,-.04],[-.10,3.50,.01],[.43,3.36,-.11],[.94,3.06,.04],[1.28,2.51,-.06],[1.46,1.82,.02],[1.48,.91,-.08],[1.52,.16,.01]];
 const outer=[
 [-3.75,.12,-1.65],[-3.75,1.62,-1.34],[-3.52,3.44,-1.43],[-3.46,5.01,-1.91],[-2.86,6.25,-2.30],[-2.09,7.21,-2.46],[-1.24,7.30,-2.85],[.33,6.81,-2.54],[1.82,6.10,-2.58],[2.65,5.32,-2.12],[3.26,4.00,-1.98],[3.47,2.20,-1.70],[3.55,.12,-1.69]];
 const world=p=>[wx+p[0],p[1],front+p[2]];
 const layer=[0,.22,.43,.67,1].map((t,j)=>mouth.map((a,i)=>{const b=outer[i],v=a.map((n,k)=>n+(b[k]-n)*t);if(j>0&&j<4){v[0]+=(rnd()-.5)*.28;v[1]+=(i===0||i===12?0:(rnd()-.5)*.34);v[2]+=(j%2===0?-.17:.15)+(rnd()-.5)*.25;}return world(v);}));
 for(let j=0;j<layer.length-1;j++)for(let i=0;i<mouth.length-1;i++){const a=layer[j][i],b=layer[j][i+1],d=layer[j+1][i],e=layer[j+1][i+1];quad('stone',a,d,e,b,.77+rnd()*.23);}
 // Rear of the sculpted cliff integrates with the existing castle crags:
 // a closed wedge, joining them at z <= -75 without extending playable land.
 const far=outer.map((p,i)=>world([p[0]*.95,p[1]*(i===0||i===12?1:.87),-5.25]));
 for(let i=0;i<outer.length-1;i++)quad('stone',layer[4][i],far[i],far[i+1],layer[4][i+1],.73+rnd()*.20);
 const farCenter=world([-.25,2.5,-5.30]);for(let i=0;i<outer.length-1;i++)tri('stone',[far[i+1],far[i],farCenter],.74+rnd()*.15);tri('stone',[far[0],far.at(-1),farCenter],.80);
 const Inner=mouth.map(p=>world([p[0]*.88,p[1]*.91,-2.22]));
 const Middle=mouth.map((p,i)=>world([p[0]*(i%2?.91:1.02),p[1]*(i%3?.95:1.03),-.95-(i%3)*.12]));
 for(let i=0;i<mouth.length-1;i++){quad('deep',layer[0][i],layer[0][i+1],Middle[i+1],Middle[i],.88+rnd()*.1,'zy');quad('deep',Middle[i],Middle[i+1],Inner[i+1],Inner[i],.65+rnd()*.15,'zy');}
 // Curving end wall admits no sightline into unloaded rear scenery. It is
 // dark mossy stone textured in depth, rather than a front-facing void.
 const center=world([0,1.60,-2.91]);for(let i=0;i<Inner.length-1;i++)tri('deep',[Inner[i],Inner[i+1],center],.48+rnd()*.12);
 tri('deep',[Inner.at(-1),Inner[0],center],.55);
 const bottomRings=[layer[0],Middle,Inner];
 for(let j=0;j<bottomRings.length-1;j++){const a=bottomRings[j],b=bottomRings[j+1];quad('floor',[a[0][0]-.025,.165,a[0][2]],[b[0][0]-.025,.165,b[0][2]],[b.at(-1)[0]+.025,.165,b.at(-1)[2]],[a.at(-1)[0]+.025,.165,a.at(-1)[2]],.85-j*.14,'xz');}
 // Rear wall is curved around the floor; close the tiny triangular base
 // with the same worn limestone so no grass or water can show through.
 quad('floor',[Inner[0][0]-.025,.165,Inner[0][2]],[Inner[0][0]-.025,.165,center[2]],[Inner.at(-1)[0]+.025,.165,center[2]],[Inner.at(-1)[0]+.025,.165,Inner.at(-1)[2]],.56,'xz');
 // A thin flush limestone sill bridges the final 12cm from the existing
 // paving to the cave reveal. It remains beyond the movement boundary.
 quad('floor',[wx-1.51,.166,path.z1+.056],layer[0][0],layer[0].at(-1),[wx+1.51,.166,path.z1+.056],.95,'xz');
 // Closed angular rocks used for bedding, contour steps and weathered
 // outcrops. Project the visible facets coherently; no sphere "boulders".
 function rock(x,y,z,w,h,d,shade=.9){const rings=[[.92,0],[1,.18],[.92,.34],[.94,.48],[.80,.65],[.69,.83],[.37,1]],N=compact?7:9,phase=rnd()*.4,f=Array.from({length:N},()=>.78+rnd()*.21),P=rings.map(([s,H],j)=>{const offX=j===0?0:(rnd()-.5)*w*.16,offZ=j===0?0:(rnd()-.5)*d*.18;return Array.from({length:N},(_,i)=>{const t=i*2*Math.PI/N+phase,skew=.90+rnd()*.12;return[x+offX+w*.5*s*f[i]*skew*Math.cos(t),y+h*H+(j===0?0:(rnd()-.5)*h*.065),z+offZ+d*.5*s*f[i]*skew*Math.sin(t)];});});
  for(let j=0;j<P.length-1;j++)for(let i=0;i<N;i++){const q=(i+1)%N;quad('stone',P[j][i],P[j][q],P[j+1][q],P[j+1][i],shade*(.78+rnd()*.22),Math.abs(Math.cos((i+.5)*2*Math.PI/N+phase))>.72?'zy':'xy');}
  const cap=[x,y+h*.99,z];for(let i=0;i<N;i++)tri('stone',[P.at(-1)[i],P.at(-1)[(i+1)%N],cap],shade*.95,'xz');}
 // Interlocking abutments at sides of the opening; horizontal strata
 // overlap the broader wall, and the arch remains free of any protrusion.
 for(const [x,y,z,w,h,d,s] of [[10.75,.05,-71.88,2.70,1.9,2.4,.98],[11.18,1.42,-72.05,2.45,1.75,1.9,.99],[11.62,2.88,-72.40,2.2,1.8,1.7,1],[12.1,4.38,-73.12,2.35,1.50,1.45,.96],[16.31,.05,-71.35,1.55,2.25,2.15,.93],[16.40,1.54,-72.15,1.60,2.30,1.75,.96],[16.15,3.22,-73.10,1.65,1.7,1.6,.98],[17.45,.05,-72.72,2.4,1.6,2.8,.94],[17.77,.06,-74.32,2.4,2.3,2.4,.9]])rock(x,y,z,w,h,d,s);
 // Low stratified stone at the old moat's outer edge, in place of the
 // straight featureless retaining box. Entirely beyond the existing walk.
 for(let i=0;i<5;i++)rock(16.43,.035,-66.75-i*.88,.86,.40+(i%2)*.12,1.12,.96);
 // A low descending rockwork bank screens the unstreamed background along
 // an already non-walkable moat edge, not a new zone or collision change.
 for(const t of [[18.7,0,-74.8,3.2,1.3,3.0],[19.5,0,-77.0,3.6,2.0,3.2],[17.9,0,-78.5,3.4,2.5,3.3]])rock(...t,.85);
 const meshes=new Map();function add(m,k,x,y,z){m.position.set(x,y,z);m.parent=root;m.material=mat[k];m.isPickable=false;m.receiveShadows=true;if(!meshes.has(k))meshes.set(k,[]);meshes.get(k).push(m);return m;}
 function box(k,x,y,z,w,h,d){return add(M.CreateBox('dragon-grotto-'+k,{width:w,height:h,depth:d},scene),k,x,y,z);}
 function shrub(k,x,y,z,rx,ry,rz){const m=add(M.CreateSphere('dragon-grotto-'+k,{diameter:1,segments:compact?3:4},scene),k,x,y,z);m.scaling.set(2*rx,2*ry,2*rz);m.rotation.y=rnd()*Math.PI;return m;}

 function rod(k,a,b,r){const A=V.FromArray(a),D=V.FromArray(b).subtract(A);const m=add(M.CreateCylinder('dragon-grotto-'+k,{height:D.length(),diameter:2*r,tessellation:8},scene),k,...A.add(D.scale(.5)).asArray());m.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(V.Up(),D.normalize(),new B.Quaternion());return m;}
 // Small clumps of native-looking evergreen plants follow actual ledges,
 // never encroach on the interaction rectangle or hide the mouth/sign.
 for(const [x,y,z,r] of [[10.48,.43,-70.95,.66],[11.08,1.65,-71.36,.38],[11.6,3.8,-72.10,.55],[12.05,5.64,-73.00,.42],[15.94,4.23,-73.0,.49],[16.58,2.19,-71.91,.42],[17.55,1.13,-72.48,.58],[18.5,1.22,-74.4,.72],[19.2,1.62,-76.5,.86],[18.1,2.09,-78.15,.65]]){
  for(let i=0;i<(compact?15:24);i++){
   const a=i*2.399963,u=Math.cos(a),v=Math.sin(a),len=r*(.38+rnd()*.55),width=len*(.16+rnd()*.13),base=[x+u*r*.06,y-r*.1,z+v*r*.06],mid=[x+u*len*.50,y+len*(.12+rnd()*.42),z+v*len*.50],tip=[x+u*len,y+len*(.06+rnd()*.40),z+v*len],L=[mid[0]-v*width,mid[1]-.035,mid[2]+u*width],R=[mid[0]+v*width,mid[1]-.035,mid[2]-u*width],k=i%3?'foliage':'moss',shade=.72+rnd()*.28;
   tri(k,[base,L,mid],shade);tri(k,[L,tip,mid],shade);tri(k,[base,mid,R],shade*.90);tri(k,[R,mid,tip],shade*.90);
  }
 }
 // Grounded, layered evergreens close the view around the existing outer
 // rock bank without building the unloaded Fantasyland courtyard behind it.
 // Each silhouette uses a few coarse compact meshes plus detailed fronds.
 for(const [x,y,z,r] of [[17.68,.94,-72.95,.85],[19.05,1.28,-74.78,1.05],[19.65,1.52,-77.10,1.15],[18.13,1.84,-78.50,1.1],[20.18,.12,-74.5,1.25]]){
  shrub('canopyDark',x,y+r*.28,z,r*.68,r*.46,r*.52);
  for(let i=0;i<5;i++){const a=i*2.399963;shrub(i%2?'canopy':'canopyDark',x+Math.cos(a)*r*.46,y+r*(.30+.20*(i%2)),z+Math.sin(a)*r*.42,r*.42,r*.36,r*.41);}
 }
 // Bracket lanterns mounted to the actual cave jambs, not floating in its
 // center. Their emissive faces avoid adding a real point light on mobile.
 for(const side of [-1,1]){const x=wx+side*1.69,z=front-.03;box('iron',x,2.27,z-.09,.18,.42,.08);rod('iron',[x,2.39,z],[x,2.39,z+.21],.035);rod('iron',[x,2.39,z+.21],[x,2.18,z+.21],.026);box('amber',x,2.02,z+.20,.19,.30,.16);box('iron',x,1.84,z+.2,.25,.055,.22);box('iron',x,2.19,z+.20,.26,.075,.22);for(const sx of [-1,1])for(const sz of [-1,1])rod('iron',[x+sx*.10,1.86,z+.2+sz*.085],[x+sx*.10,2.16,z+.2+sz*.085],.014);}
 // A pair of tiny amber markers further inside gives the recess actual
 // visual depth and direction. They are decorative, never interactive.
 for(const side of [-1,1]){const x=wx+side*1.22,z=front-1.52;box('iron',x,1.58,z,.12,.29,.10);box('amber',x-side*.075,1.58,z+.03,.10,.16,.11);box('iron',x-side*.075,1.48,z+.03,.14,.035,.14);box('iron',x-side*.075,1.68,z+.03,.14,.035,.14);}
 function sign(name,x,y,z,w,h,subtitle){
  const t=new B.DynamicTexture('dragon-grotto-'+name+'-art',{width:compact?512:768,height:compact?160:240},scene,true),ct=t.getContext(),W=t.getSize().width,H=t.getSize().height;
  ct.fillStyle='#263f36';ct.fillRect(0,0,W,H);ct.strokeStyle='#ae955d';ct.lineWidth=W*.014;ct.strokeRect(W*.027,H*.08,W*.946,H*.84);ct.strokeStyle='#d6c48c';ct.lineWidth=W*.004;ct.strokeRect(W*.044,H*.13,W*.912,H*.74);ct.fillStyle='#eee0b4';ct.textAlign='center';ct.textBaseline='middle';ct.font='bold '+Math.round(W*.069)+'px Georgia';ct.fillText('LA TANIÈRE DU DRAGON',W/2,H*.40,W*.85);ct.font=Math.round(W*.039)+'px Georgia';ct.fillText(subtitle,W/2,H*.72,W*.84);t.update();const sm=new B.StandardMaterial('dragon-grotto-'+name,scene);sm.diffuseTexture=t;sm.emissiveColor.set(.20,.17,.10);sm.specularColor.set(.04,.04,.04);sm.backFaceCulling=false;
  box('wood',x,y,z-.077,w+.10,h+.10,.18);for(const side of [-1,1]){rod('brass',[x+side*(w*.46),y-h*.4,z+.018],[x+side*(w*.46),y+h*.4,z+.018],.028);rod('iron',[x+side*w*.40,y,z-.13],[x+side*w*.4,y,z-.61],.048);}
  const plane=M.CreatePlane('dragon-west-'+name,{width:w,height:h},scene);plane.parent=root;plane.position.set(x,y,z+.02);plane.rotation.y=Math.PI;plane.material=sm;plane.isPickable=false;
 }
 sign('cave-label',wx,3.96,front+.015,2.95,.64,'THE DRAGON’S LAIR');
 // Directional sign stands behind the closed moat railing; it cannot
 // intrude on the existing 3.7m-wide approach or avatar movement.
 box('wood',wx+2.82,.86,-66.32,.145,1.55,.15);
 sign('wayfinding',wx+2.82,1.77,-66.32,1.80,.60,'↑  ENTRÉE / ENTRANCE');
 for(const [k,b] of buckets){const m=new B.Mesh('dragon-grotto-'+k+'-strata',scene),vd=new B.VertexData();vd.positions=b.p;vd.indices=b.i;vd.normals=b.n;vd.uvs=b.uv;vd.colors=b.co;vd.applyToMesh(m);m.material=mat[k];m.parent=root;m.isPickable=false;m.receiveShadows=true;}
 for(const [k,ms] of meshes){const m=B.Mesh.MergeMeshes(ms,true,true);if(m){m.name='dragon-grotto-'+k+'-detail';m.parent=root;m.isPickable=false;m.receiveShadows=true;}}
 root.metadata={authored:true,carvedGrotto:true,compact,mouthDepth:2.91,portalX:wx,frontZ:front,rockLayers:layer.length,staticOnly:true};return root;
}
