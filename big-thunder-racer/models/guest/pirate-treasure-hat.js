// Custom head-local tricorn. All geometry authored in the explorer head's
// coordinates: three rolled corners, closed leather brim, gilded braid,
// original compass emblem and a swept burgundy quill. Material-batched,
// deterministic, and built lazily only for an equipped wearable.
export const PIRATE_TREASURE_HAT_ID="pirate-treasure-hat";
export const PIRATE_TREASURE_HAT_STYLE="pirate tricorn";
const TAU=2*Math.PI,clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),mix=(a,b,t)=>a+(b-a)*t;
export function buildPirateTreasureHat(B,scene,head,{simple=false}={}){
 const root=new B.TransformNode("avatar-pirate-treasure-hat",scene);root.parent=head;
 const buckets=new Map(),V=B.Vector3;
 const palette={
  leather:["#272e40",.09,44,.16],inner:["#17202e",.05,35,.13],
  edge:["#3a3b44",.13,52,.13],wine:["#633044",.15,65,.13],
  gold:["#d5a652",.30,84,.12],bronze:["#916737",.22,67,.12],
  quill:["#a44657",.12,50,.13],feather:["#8e324a",.12,52,.13],
  featherDark:["#53263a",.10,43,.12]
 };
 const vec=p=>new V(...p),add=(a,b)=>a.map((x,i)=>x+b[i]),scale=(a,n)=>a.map(x=>x*n),sub=(a,b)=>a.map((x,i)=>x-b[i]);
 const bucket=name=>{if(!buckets.has(name))buckets.set(name,{positions:[],indices:[],uvs:[],colors:[]});return buckets.get(name);};
 function patch(name,rows,cols,point,flip=false){
  const b=bucket(name),base=b.positions.length/3,w=cols+1;
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
   const u=i/rows,v=j/cols,p=point(u,v);b.positions.push(...p);b.uvs.push(v,u);
   // Non-uniform aged leather, subdued so the gold and feather stay legible.
   const cloth=name==="leather"||name==="inner"||name==="edge";
   const plume=name==="feather"||name==="featherDark";
   const grain=cloth?.94+.06*Math.sin(53*p[0]+92*p[1]+73*p[2])*.6+.045*Math.sin(133*p[0]-57*p[2])*.4:plume?.86+.10*Math.cos(11*v-19*u)+.07*Math.sin(Math.PI*v):1;
   b.colors.push(grain,grain,grain,1);
  }
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
   const a=base+i*w+j,c=a+w;
   if(flip)b.indices.push(a,c,a+1,a+1,c,c+1);
   else b.indices.push(a,a+1,c,a+1,c+1,c);
  }
 }
 function tube(name,points,radius,radial=simple?5:8,loop=false){
  patch(name,points.length-1,radial,(u,v)=>{
   const i=Math.round(u*(points.length-1));
   const prev=i===0&&loop?points.length-2:Math.max(0,i-1),next=i===points.length-1&&loop?1:Math.min(points.length-1,i+1);
   const p=vec(points[i]),tangent=vec(points[next]).subtract(vec(points[prev])).normalize();
   const ref=Math.abs(tangent.z)>.9?new V(0,1,0):new V(0,0,1);
   const x=V.Cross(ref,tangent).normalize(),y=V.Cross(tangent,x).normalize(),a=v*TAU;
   const r=typeof radius==="number"?radius:radius[i];return p.add(x.scale(r*Math.cos(a))).add(y.scale(r*Math.sin(a))).asArray();
  },true);
 }
 const circle=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n*TAU));
 const cols=simple?48:96,rows=simple?14:26;
 // Three rounded corners point towards the wearer's nose and rear-left/right.
 // Deep rolled edges rise between them, rather than a flat circular sun hat.
 const corner=t=>Math.max(0,.5+.5*Math.cos(3*t))**2.0;
 const outer=t=>[.535+.235*corner(t),.235+.354*(1-corner(t))**.64-.025*Math.cos(t)];
 const brimY=.266;
 function brim(u,t,under=false){
  const [outerR,outerY]=outer(t),rx=mix(.421,outerR,u),rz=mix(.399,outerR*.968,u);
  const y=brimY+(outerY-brimY)*u**1.35-.033*Math.sin(Math.PI*u);
  return [rx*Math.sin(t),y-(under?.027+.008*u:0),rz*Math.cos(t)-.012];
 }
 patch("leather",rows,cols,(u,v)=>brim(u,v*TAU),true);
 patch("inner",rows,cols,(u,v)=>brim(u,v*TAU,true));
 patch("edge",5,cols,(u,v)=>{
  const t=v*TAU,p=brim(1,t);return [p[0]+.006*Math.sin(Math.PI*u)*Math.sin(t),p[1]-.035*u,p[2]+.006*Math.sin(Math.PI*u)*Math.cos(t)];
 });
 // Rolled gold cord follows each dramatic corner and dips above the brow.
 const edgePoint=(t,offset=0)=>{const p=brim(1,t);return [p[0]+offset*Math.sin(t),p[1]-.010,p[2]+offset*Math.cos(t)];};
 tube("bronze",circle(cols,t=>edgePoint(t,.007)),.024,simple?5:8,true);
 tube("gold",circle(cols,t=>{const p=edgePoint(t,.020);return [p[0],p[1]+.008,p[2]];}),.013,simple?5:8,true);
 if(!simple)tube("gold",circle(cols*2,t=>{const p=edgePoint(t,.029+.004*Math.sin(t*36));return [p[0],p[1]+.004+.009*Math.cos(t*36),p[2]];}),.004,5,true);
 // Rounded crown covers the existing head and scalp cap. Its opening is left
 // hollow because the head is inside; the top is closed by the final ring.
 const profile=[[.257,.422,.399],[.28,.429,.404],[.37,.421,.397],[.49,.409,.380],[.57,.379,.349],[.63,.320,.293],[.66,.236,.218],[.678,.083,.077],[.681,.001,.001]];
 function crownPoint(y,t,offset=0){
  let i=0;while(i<profile.length-2&&y>profile[i+1][0])i++;
  const [ya,ax,az]=profile[i],[yb,bx,bz]=profile[i+1],a=clamp((y-ya)/(yb-ya),0,1);
  return [(mix(ax,bx,a)+offset)*Math.sin(t),y,(mix(az,bz,a)+offset)*Math.cos(t)-.012];
 }
 patch("leather",simple?22:38,cols,(u,v)=>crownPoint(mix(.257,.681,u),TAU*v));
 patch("wine",simple?5:10,cols,(u,v)=>crownPoint(mix(.275,.368,u),TAU*v,.010+.005*Math.sin(Math.PI*u)));
 for(const y of [.286,.359])tube("bronze",circle(cols,t=>crownPoint(y,t,.017)),.006,simple?4:6,true);
 // Fine stitched lines traverse the crown instead of a busy graphic print.
 if(!simple)for(const t of [Math.PI/2,Math.PI,Math.PI*1.5]){
  tube("edge",Array.from({length:18},(_,i)=>crownPoint(mix(.372,.650,i/17),t,.003)),.004,5);
 }
 // Compass medallion placed on the outward folded panel, facing forward-left.
 // Follow the exact brim contour rather than intersecting the leather.
 const emblemTheta=.70,emblemU=.76,rosette=(x,y,offset=.012)=>{
  const t=emblemTheta+x*.22,u=emblemU+y*.20,p=brim(clamp(u,.43,.98),t,true);
  return [p[0]+offset*Math.sin(t),p[1]-.010,p[2]+offset*Math.cos(t)];
 };
 patch("inner",simple?3:6,simple?18:32,(u,v)=>rosette(Math.cos(v*TAU)*u,Math.sin(v*TAU)*u,.014));
 tube("bronze",circle(simple?18:40,t=>rosette(Math.cos(t),Math.sin(t),.021)),.009,6,true);
 tube("gold",circle(simple?18:40,t=>rosette(.88*Math.cos(t),.88*Math.sin(t),.025)),.0055,5,true);
 // Four-point compass rose with four alternating smaller diamond points.
 const medal=bucket("gold"),base=medal.positions.length/3,center=rosette(0,0,.035);
 medal.positions.push(...center);medal.uvs.push(.5,.5);medal.colors.push(1,1,1,1);
 for(let i=0;i<16;i++){
  const a=Math.PI/2+i*TAU/16,r=i%4===0?.73:i%2===0?.40:.17;
  medal.positions.push(...rosette(Math.cos(a)*r,Math.sin(a)*r,.031));medal.uvs.push(.5+.5*Math.cos(a),.5+.5*Math.sin(a));medal.colors.push(1,1,1,1);
 }
 for(let i=0;i<16;i++)medal.indices.push(base,base+1+i,base+1+(i+1)%16);
 // A small burgundy feather, swept backwards from the left folded edge.
 const ft=-1.02,attach=brim(.85,ft,true),p0=add(attach,[-.018,-.012,.012]);
 function featherLine(t){
  return [p0[0]-.28*t+.04*t*t,p0[1]+.35*t+.028*Math.sin(Math.PI*t),p0[2]-.20*t-.12*t*t];
 }
 const lateral=[.22,.46,.86],featherNormal=[.75,.43,-.48],width=t=>.108*Math.sin(Math.PI*t)**.82*(1-.18*t);
 function featherPoint(t,v,side=1){
  const p=featherLine(t),w=width(t),q=(2*v-1)*w;
  return add(add(p,scale(lateral,q)),scale(featherNormal,side*(.004+.004*Math.sin(Math.PI*v))));
 }
 patch("feather",simple?16:32,simple?5:10,(u,v)=>featherPoint(u,v,1),true);
 patch("featherDark",simple?16:32,simple?5:10,(u,v)=>featherPoint(u,v,-1));
 for(const side of [-1,1])tube("quill",Array.from({length:21},(_,i)=>add(featherLine(i/20),scale(featherNormal,side*.009))),Array.from({length:21},(_,i)=>mix(.009,.0022,i/20)),6);
 if(!simple){
  for(let k=1;k<12;k++)for(const side of [-1,1])for(const sideFace of [-1,1]){
   const t=.07+k*.066;const ps=Array.from({length:6},(_,i)=>{const u=i/5;return add(featherPoint(Math.min(.998,t+.16*u),(1+side*u)/2,sideFace),scale(featherNormal,sideFace*.0025));});
   tube("quill",ps,ps.map((_,i)=>.0024*(1-i/5)+.0009),4);
  }
 }
 // A small brass fastening loop at the quill base.
 tube("gold",circle(24,t=>[p0[0]+.032*Math.cos(t),p0[1]+.045*Math.sin(t),p0[2]+.015]),.008,6,true);
 const materials=[],meshes=[];
 for(const [name,b] of buckets){
  const [hex,shine,power,emission]=palette[name],mat=new B.StandardMaterial("pirate-hat-"+name,scene);
  mat.diffuseColor=B.Color3.FromHexString(hex);mat.specularColor=new B.Color3(shine,shine,shine);mat.specularPower=power;
  mat.emissiveColor=mat.diffuseColor.scale(emission);mat.backFaceCulling=false;materials.push(mat);
  const normals=[];B.VertexData.ComputeNormals(b.positions,b.indices,normals);
  const vd=new B.VertexData();vd.positions=b.positions;vd.indices=b.indices;vd.uvs=b.uvs;vd.normals=normals;vd.colors=b.colors;
  const m=new B.Mesh("avatar-pirate-hat-"+name,scene);vd.applyToMesh(m);m.parent=root;m.material=mat;m.isPickable=false;
  m.metadata={pirateTreasureHat:true,material:name};meshes.push(m);
 }
 root.onDisposeObservable.addOnce(()=>{for(const m of materials)if(!m.isDisposed?.())m.dispose(false,false);});
 return {root,meshes,setEnabled(value){root.setEnabled(!!value);}};
}
