// Original, head-local showman's hat based on the approved concept: flared
// midnight felt crown, curled brim, purple satin band, raised gold stitching,
// three decorative firework motifs and a faceted star buckle. Geometry is
// material-batched, added only when equipped, and inherited by the head rig.
export const FIREWORKS_CHAMPION_HAT_STYLE="fireworks champion hat";
const TAU=2*Math.PI,clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),lerp=(a,b,t)=>a+(b-a)*t;
export function buildFireworksChampionHat(B,scene,head,{simple=false}={}){
 const root=new B.TransformNode("avatar-fireworks-champion-hat",scene);root.parent=head;
 const buckets=new Map();
 const palette={
  navy:["#243159",.055,36],under:["#182547",.04,35],purple:["#6836a9",.17,59],
  gold:["#d6a243",.26,76],goldDark:["#af762a",.20,59],pink:["#ec539c",.24,58],
  cyan:["#62d5de",.23,58],rose:["#ec447f",.25,58]
 };
 const bucket=name=>{
  if(!buckets.has(name))buckets.set(name,{positions:[],indices:[],uvs:[]});return buckets.get(name);
 };
 function patch(name,rows,cols,point,closed=true,flip=false){
  const b=bucket(name),base=b.positions.length/3,w=cols+1;
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
   b.positions.push(...point(i/rows,j/cols));b.uvs.push(j/cols,i/rows);
  }
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
   const a=base+i*w+j,c=a+w;
   if(flip)b.indices.push(a,c,a+1,a+1,c,c+1);
   else b.indices.push(a,a+1,c,a+1,c+1,c);
  }
 }
 const sections=[
  [.255,.396,.374],[.285,.418,.394],[.37,.425,.403],[.46,.427,.406],
  [.61,.452,.425],[.77,.493,.461],[.895,.545,.504],[.94,.547,.505],
  [.959,.525,.489],[.971,.49,.454],[.981,.34,.316],[.986,.001,.001]
 ];
 function profile(y){
  let i=0;while(i<sections.length-2&&y>sections[i+1][0])i++;
  const [ay,ax,az]=sections[i],[by,bx,bz]=sections[i+1],t=clamp((y-ay)/(by-ay),0,1);
  return [lerp(ax,bx,t),lerp(az,bz,t)];
 }
 const ringCols=simple?32:64,rows=simple?24:50;
 patch("navy",rows,ringCols,(u,v)=>{const y=lerp(.255,.986,u),[x,z]=profile(y),t=TAU*v;return [x*Math.sin(t),y,z*Math.cos(t)-.015];});
 // Satin band follows the crown under the embroidered front panel.
 patch("purple",simple?8:16,ringCols,(u,v)=>{
  const y=lerp(.281,.455,u),[x,z]=profile(y),t=TAU*v,roll=.009+.007*Math.sin(Math.PI*u);
  return [(x+roll)*Math.sin(t),y,(z+roll)*Math.cos(t)-.015];
 });
 function brimHeight(t,u){
  return .266+.108*u*u*Math.sin(t)**2-.038*u*Math.cos(t)+.017*u*(1-Math.cos(t))/2;
 }
 // Closed sculpted brim, rising towards the sides and dipped above forehead.
 patch("navy",simple?8:16,ringCols,(u,v)=>{
  const t=TAU*v;return [lerp(.398,.686,u)*Math.sin(t),brimHeight(t,u),lerp(.376,.584,u)*Math.cos(t)-.015];
 },true,true);
 patch("under",simple?8:16,ringCols,(u,v)=>{
  const t=TAU*v;return [lerp(.392,.682,u)*Math.sin(t),brimHeight(t,u)-(.023+.031*u),lerp(.37,.580,u)*Math.cos(t)-.015];
 });
 // A rounded, sealed felt outer edge beneath the continuous metal trim.
 patch("navy",4,ringCols,(u,v)=>{
  const t=TAU*v,a=Math.PI*u,b=.008*Math.sin(a);
  return [(lerp(.686,.682,u)+b)*Math.sin(t),brimHeight(t,1)-.054*u,(lerp(.584,.580,u)+b)*Math.cos(t)-.015];
 });
 function tube(name,points,radii,radial=simple?5:8){
  const V=B.Vector3,vec=p=>new V(...p);
  patch(name,points.length-1,radial,(u,v)=>{
   const n=Math.round(u*(points.length-1)),p=vec(points[n]);
   const tangent=vec(points[Math.min(points.length-1,n+1)]).subtract(vec(points[Math.max(0,n-1)])).normalize();
   const reference=Math.abs(tangent.z)>.92?new V(0,1,0):new V(0,0,1);
   const x=V.Cross(reference,tangent).normalize(),y=V.Cross(tangent,x).normalize(),a=v*TAU;
   const r=typeof radii==="number"?radii:radii[n];
   const pos=p.add(x.scale(r*Math.cos(a))).add(y.scale(r*Math.sin(a)));return pos.asArray();
  },true,true);
 }
 const circle=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i*TAU/n));
 tube("gold",circle(ringCols,t=>[.687*Math.sin(t),brimHeight(t,1)-.015,.585*Math.cos(t)-.015]),.020,8);
 // Slender woven piping at the band seam.
 for(const y of [.291,.445]){
  const [x,z]=profile(y);tube("goldDark",circle(ringCols,t=>[(x+.014)*Math.sin(t),y,(z+.014)*Math.cos(t)-.015]),.006,6);
 }
 // Raised embroidered curves conform exactly to the flared front shell.
 const front=(x,y,offset=.01)=>{const [rx,rz]=profile(y);return [x,y,rz*Math.sqrt(Math.max(.03,1-(x/rx)**2))-.015+offset];};
 function stitch(name,points,width,base=false){
  const rs=points.map((_,i)=>Math.max(.0015,width*(base?.85+.15*Math.sin(i*Math.PI/(points.length-1)):.30+.70*Math.sin(i*Math.PI/(points.length-1)))));
  tube(name,points.map(([x,y])=>front(x,y,base?.012:.020)),rs);
 }
 function trail(points){stitch("gold",points,.006,true);}
 trail([[-.08,.432],[-.102,.51],[-.167,.57],[-.251,.62]]);
 trail([[0,.432],[-.008,.51],[.012,.61],[.016,.707]]);
 trail([[.07,.433],[.119,.51],[.187,.563],[.271,.627]]);
 function burst(cx,cy,r,name,angle=0){
  for(let i=0;i<8;i++){
   const a=angle+i*TAU/8;
   const points=Array.from({length:9},(_,j)=>{
    const u=.10+.88*j/8,curve=.35*u*u,theta=a+curve;
    return [cx+Math.cos(theta)*r*u,cy+Math.sin(theta)*r*u*.95];
   });
   stitch("gold",points,r*.088,true);
   stitch(name,points,r*.064);
  }
  const p=front(cx,cy,.015);
  // Tiny glint at the embroidered centre.
  star(cx,cy,r*.12,p[2],"goldDark",.006,0);
 }
 function star(cx,cy,r,z,material="gold",depth=.018,rotate=0,conform=null){
  const b=bucket(material),base=b.positions.length/3;
  const at=(x,y)=>conform==null?z:front(x,y,conform)[2];
  b.positions.push(cx,cy,at(cx,cy)+depth);b.uvs.push(.5,.5);
  for(let i=0;i<10;i++){
   const a=Math.PI/2+rotate+i*Math.PI/5,k=i%2===0?r:r*.43;
   const x=cx+Math.cos(a)*k,y=cy+Math.sin(a)*k;b.positions.push(x,y,at(x,y));b.uvs.push(.5+.5*Math.cos(a),.5+.5*Math.sin(a));
  }
  for(let i=0;i<10;i++)b.indices.push(base,base+1+i,base+1+(i+1)%10);
  // Back rim gives an embossed edge even in a side profile.
  const rim=b.positions.length/3;
  for(let i=0;i<10;i++){
   const a=Math.PI/2+rotate+i*Math.PI/5,k=i%2===0?r:r*.43;
   const x=cx+Math.cos(a)*k,y=cy+Math.sin(a)*k;b.positions.push(x,y,at(x,y)-.006);b.uvs.push(.5,.5);
  }
  for(let i=0;i<10;i++){const j=(i+1)%10;b.indices.push(base+1+i,rim+i,base+1+j,base+1+j,rim+i,rim+j);}
 }
 burst(.0,.744,.145,"pink",.12);
 burst(-.270,.645,.10,"cyan",.27);
 burst(.273,.640,.099,"rose",.10);
 for(const [x,y,r,a] of [[-.278,.842,.034,.2],[.29,.851,.03,-.1],[-.337,.501,.022,.1],[.155,.48,.023,-.1],[.358,.397,.045,.3]]){
  star(x,y,r,front(x,y,.018)[2],"gold",.014,a,y<.455?.033:.018);
 }
 // The gold star buckle stands proud of the purple silk. Oval dark insert
 // makes the star silhouette read from the same distance as the ear hats.
 const buckleY=.365,buckleZ=front(0,buckleY,.044)[2],buckleR=.119;
 patch("under",1,24,(u,v)=>[u*buckleR*Math.cos(TAU*v),buckleY+u*buckleR*Math.sin(TAU*v),buckleZ-.006],true,true);
 tube("gold",circle(40,t=>[buckleR*Math.cos(t),buckleY+buckleR*Math.sin(t),buckleZ]),.013,8);
 star(0,buckleY,.098,buckleZ+.004,"gold",.031,0);
 const materials=[],meshes=[];
 for(const [name,geo] of buckets){
  const mat=new B.StandardMaterial("champion-hat-"+name,scene),[hex,shine,power]=palette[name];
  mat.diffuseColor=B.Color3.FromHexString(hex);mat.specularColor=new B.Color3(shine,shine,shine);mat.specularPower=power;
  mat.emissiveColor=mat.diffuseColor.scale(name==="navy"||name==="under"?.23:.09);mat.backFaceCulling=false;materials.push(mat);
  const normals=[];B.VertexData.ComputeNormals(geo.positions,geo.indices,normals);
  const vd=new B.VertexData();vd.positions=geo.positions;vd.indices=geo.indices;vd.normals=normals;vd.uvs=geo.uvs;
  const mesh=new B.Mesh("avatar-fireworks-hat-"+name,scene);vd.applyToMesh(mesh);mesh.parent=root;mesh.material=mat;mesh.isPickable=false;
  mesh.metadata={fireworksChampionHat:true,material:name};meshes.push(mesh);
 }
 root.onDisposeObservable.addOnce(()=>{for(const m of materials)if(!m.isDisposed?.())m.dispose(false,false);});
 return {root,meshes,setEnabled(visible){root.setEnabled(!!visible);}};
}
