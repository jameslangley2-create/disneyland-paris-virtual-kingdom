// Original Paris-inspired carved three-row mine car. The exact original
// vehicle envelope, seat camera, route, timing and ride award stay in
// ride.js. Only the visible body, worn materials and joinery are changed.
export function buildSnowWhiteShowVehicle(scene,cart,S){
 const B=BABYLON,{M,mat,box,ell,cylinder,tube,beam,node,sign,vehicleSurface}=S,compact=!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches;
 const oak=mat('car-atelier-oak','#986842',.16,.095),darkOak=mat('car-atelier-dark-oak','#573a2b',.14,.085),
 honey=mat('car-atelier-wood-edge','#b78b54',.17,.11),shadow=mat('car-atelier-inner-shadow','#3f2925',.11,.06),
 leather=mat('car-atelier-worn-leather','#5f3a35',.12,.095),leatherEdge=mat('car-atelier-leather-piping','#9c6755',.13,.12),
 metal=mat('car-atelier-patinated-iron','#45444a',.10,.28),brass=mat('car-atelier-tarnished-brass','#b79c6a',.16,.28);
 for(const m of [oak,darkOak,honey,shadow]){m.diffuseTexture=vehicleSurface?.oak?.albedo||M.wood.diffuseTexture;if(!compact&&vehicleSurface?.oak?.normal)m.bumpTexture=vehicleSurface.oak.normal;}
 const N=compact?96:128,leatherData=new Uint8Array(N*N*4),metalData=new Uint8Array(N*N*4);
 function h(x,y){const t=Math.sin(x*127.17+y*311.74+17.11)*43758.5453;return t-Math.floor(t);}
 function n(x,y){const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,s=u*u*(3-2*u),t=v*v*(3-2*v),mix=(a,b,t)=>a+(b-a)*t;return mix(mix(h(a,b),h(a+1,b),s),mix(h(a,b+1),h(a+1,b+1),s),t);}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=x/N,v=y/N,f=n(u*11,v*11),g=n(u*37,v*37),fine=h(x,y),grain=Math.max(0,1-Math.abs(Math.sin((u*67+v*19+f*.75)*Math.PI*2))/.24);
  let l=.87+.13*(f-.5)+.09*(g-.5)+.045*(fine-.5)-.08*grain;
  let m=.79+.13*n(u*45,v*5)+.09*n(u*63,v*7)+.06*(fine-.5),i=4*(y*N+x);
  leatherData.set([l*1.03,l,l*.98,1].map(a=>Math.round(Math.min(1,Math.max(0,a))*255)),i);
  metalData.set([m,m*.995,m*1.01,1].map(a=>Math.round(Math.min(1,Math.max(0,a))*255)),i);
 }
 for(const [m,pixels,name] of [[leather,leatherData,'leather'],[metal,metalData,'iron'],[brass,metalData,'brass']]){
  const t=B.RawTexture.CreateRGBATexture(pixels,N,N,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
  t.name='snow-car-atelier-'+name;t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.uScale=t.vScale=name==='leather'?1.25:2.0;S.textures.push(t);m.diffuseTexture=t;t.metadata={snowCarFinish:true};
 }
 function rounded(m,x,y,z,w,h,d,b=.035){
  if(compact&&Math.max(w,h,d)<.12)return box(cart,m,x,y,z,w,h,d);
  const P=[],I=[],U=[],norm=[],col=[],half=[w/2,h/2,d/2],r=Math.min(b,...half.map(q=>q*.66)),core=half.map(q=>q-r);
  for(let a=0;a<3;a++)for(const side of [-1,1]){
   const u=(a+1)%3,v=(a+2)%3,idx=P.length/3,rr=[-half[u],-core[u],core[u],half[u]],cc=[-half[v],-core[v],core[v],half[v]];
   for(let j=0;j<4;j++)for(let i=0;i<4;i++){
    const p=[0,0,0];p[a]=side*half[a];p[u]=rr[j];p[v]=cc[i];
    const q=p.map((k,t)=>Math.min(core[t],Math.max(-core[t],k))),normal=p.map((k,t)=>k-q[t]),l=Math.hypot(...normal)||1;
    P.push(...q.map((k,t)=>k+normal[t]/l*r));norm.push(...normal.map(k=>k/l));
    U.push((rr[j]/half[u]+1)*.5,(cc[i]/half[v]+1)*.5);const tone=j===0||j===3||i===0||i===3?.82:.97;col.push(tone,tone,tone,1);
   }
   for(let j=0;j<3;j++)for(let i=0;i<3;i++){const k=idx+j*4+i;I.push(...(side===1?[k,k+1,k+4,k+1,k+5,k+4]:[k,k+4,k+1,k+1,k+4,k+5]));}
  }
  const mesh=new B.Mesh('snow-car-carved-profile',scene),vd=new B.VertexData();vd.positions=P;vd.indices=I;vd.normals=norm;vd.uvs=U;vd.colors=col;vd.applyToMesh(mesh);mesh.parent=cart;mesh.material=m;mesh.position.set(x,y,z);mesh.isPickable=false;return mesh;
 }
 // Sculpted plank hull on iron undercarriage. Individual shaped oak
 // panels and iron binding, instead of one large flat box.
 rounded(shadow,0,.28,0,1.55,.28,2.65,.075);
 for(const s of [-1,1]){
   for(let i=0;i<3;i++)rounded(i===1?oak:i===0?darkOak:honey,s*(.748+.018*i),.35+i*.184,0,.135,.174,2.60,.025);
   // Inner plank faces in the passenger view; darker joinery seams.
   for(let i=0;i<3;i++)rounded(i===1?oak:darkOak,s*.695,.35+i*.185,0,.041,.170,2.48,.014);
   for(let i=0;i<6;i++){
     const z=-1.08+i*.432;rounded(metal,s*.825,.575,z,.036,.61,.055,.011);
     for(const y of [.331,.812])rounded(brass,s*.850,y,z,.025,.041,.039,.008);
   }
   rounded(honey,s*.800,.927,0,.148,.125,2.71,.046);
   tube(cart,darkOak,[[s*.805,.967,-1.30],[s*.822,.975,-.90],[s*.825,.975,0],[s*.822,.975,.90],[s*.805,.967,1.30]],.054,compact?8:12);
   tube(cart,brass,[[s*.841,.839,-1.26],[s*.861,.839,0],[s*.841,.839,1.26]],.018,8);
   for(const z of [-.86,.83]){
     cylinder(cart,metal,s*.76,.18,z,.25,.25,.18,0,Math.PI/2,compact?12:20);
     cylinder(cart,darkOak,s*.835,.18,z,.187,.187,.036,0,Math.PI/2,compact?12:20);
     cylinder(cart,brass,s*.855,.18,z,.058,.058,.055,0,Math.PI/2,10);
   }
 }
 for(const s of [-1,1]){
  // Outer ends carry three horizontal bands and real beveled corners.
  for(let i=0;i<3;i++)rounded(i===1?oak:darkOak,0,.31+i*.192,s*1.244,1.57,.181,.17,.036);
  rounded(honey,0,.940,s*1.275,1.61,.115,.19,.041);
  tube(cart,darkOak,[[-.80,.941,s*1.301],[-.62,.970,s*1.321],[.62,.970,s*1.321],[.80,.941,s*1.301]],.043,compact?7:10);
  for(let j=0;j<9;j++)rounded(brass,-.67+j*.167,.879,s*1.338,.038,.038,.022,.008);
  // Inner joinery and relief strip are visible from the middle seat.
  for(const i of [-1,1])rounded(honey,i*.61,.57,s*1.142,.095,.447,.032,.018);
 }
 for(const z of [-.79,0,.78]){
   // A shaped bench frame and worn leather pads: restrained seam piping,
   // rounded corners and a broader inset wood backing, no flat rectangles.
   rounded(darkOak,0,.516,z,1.39,.17,.62,.04);
   rounded(leather,0,.612,z,1.31,.161,.55,.052);
   rounded(honey,0,.849,z-.292,1.39,.52,.16,.045);
   rounded(leather,0,.849,z-.285,1.23,.407,.186,.040);
   const zz=z-.392;
   tube(cart,leatherEdge,[[-.594,.686,zz],[-.605,.712,zz],[-.605,.982,zz],[-.580,1.018,zz],[.58,1.018,zz],[.605,.982,zz],[.605,.712,zz],[.594,.686,zz]],.013,compact?6:8);
   for(const x of [-.47,.47])tube(cart,darkOak,[[x,.686,zz-.004],[x,.792,zz-.007],[x,.921,zz-.007],[x,1.018,zz-.004]],.009,6);
   // Original safety bar shape remains entirely within original envelope.
   tube(cart,metal,[[-.66,.99,z+.25],[-.66,1.08,z+.37],[.66,1.08,z+.37],[.66,.99,z+.25]],.038,compact?9:13);
   for(const x of [-.66,.66])rounded(brass,x,.988,z+.252,.075,.074,.067,.017);
 }
 sign(cart,'SIMPLET',0,.64,1.35,1.04,.37,darkOak);
 cart.metadata={snowVehicleAtelier:true,seatRows:3,unchangedEnvelope:true};
}
