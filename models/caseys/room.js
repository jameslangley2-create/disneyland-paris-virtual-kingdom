// Original Victorian ballpark diner. Material batches share geometry and textures.
import {caseysRoom,caseysVisual,caseysBoxes,caseysTables,caseysCounterSections,caseysCounterFront,caseysQueueRails} from './layout.js?v=photoref1';
export function builder(scene,root,prefix,colors,sphereSegments=7,compact=false){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,materials={},batches=new Map(),cache=new Map();
 for(const [key,value] of Object.entries(colors)){
  const [hex,gloss=.10,emissive=0]=Array.isArray(value)?value:[value];const m=materials[key]=new B.StandardMaterial(prefix+key,scene);
  m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(gloss,gloss,gloss);m.specularPower=42;
  if(emissive)m.emissiveColor=m.diffuseColor.scale(emissive);
 }
 const boxUnit=B.VertexData.CreateBox({size:1}),sphereUnit=B.VertexData.CreateSphere({diameter:1,segments:sphereSegments});
 const vv=new V(),nn=new V(),out=new V(),zero=Q.Identity();
 function append(key,src,x,y,z,sx=1,sy=1,sz=1,q=zero){
  if(!batches.has(key))batches.set(key,{p:[],n:[],u:[],i:[]});
  const b=batches.get(key),base=b.p.length/3,m=B.Matrix.FromQuaternionToRef(q,new B.Matrix());
  for(let k=0;k<src.positions.length;k+=3){
   vv.set(src.positions[k]*sx,src.positions[k+1]*sy,src.positions[k+2]*sz);V.TransformCoordinatesToRef(vv,m,out);b.p.push(out.x+x,out.y+y,out.z+z);
   nn.set(src.normals[k]/sx,src.normals[k+1]/sy,src.normals[k+2]/sz);V.TransformNormalToRef(nn,m,out);out.normalize();b.n.push(out.x,out.y,out.z);
   b.u.push(src.uvs?.[k/3*2]??0,src.uvs?.[k/3*2+1]??0);
  }for(const i of src.indices)b.i.push(base+i);
 }
 function cylinderSrc(n,top){if(compact)n=Math.max(5,Math.round(n*.68));const k=n+'/'+top;if(!cache.has(k))cache.set(k,B.VertexData.CreateCylinder({diameterTop:top,diameterBottom:1,height:1,tessellation:n}));return cache.get(k);}
 function box(key,x,y,z,w,h,d,yaw=0){append(key,boxUnit,x,y,z,w,h,d,yaw?Q.RotationAxis(B.Axis.Y,yaw):zero);}
 function cylinder(key,x,y,z,r,h,n=14,top=1){append(key,cylinderSrc(n,top),x,y,z,2*r,h,2*r);}
 function sphere(key,x,y,z,r,sy=1){append(key,sphereUnit,x,y,z,2*r,2*r*sy,2*r);}
 function rod(key,a,b,r,n=6){const A=V.FromArray(a),D=V.FromArray(b).subtract(A),mid=A.add(D.scale(.5));append(key,cylinderSrc(n,1),mid.x,mid.y,mid.z,2*r,D.length(),2*r,Q.FromUnitVectorsToRef(V.Up(),D.normalizeToNew(),new Q()));}
 function arch(key,x,y,z,w,h,r=.07,yaw=0,n=24){
  // Rectangular lower legs plus a softly arched crown; y = shoulder/spring.
  if(compact)n=Math.max(9,Math.round(n*.65));
  const p=t=>[x+Math.cos(yaw)*w*Math.cos(t),y+h*Math.sin(t),z-Math.sin(yaw)*w*Math.cos(t)];
  for(let i=0;i<n;i++)rod(key,p(i*Math.PI/n),p((i+1)*Math.PI/n),r,7);
 }
 function ring(key,x,y,z,r,width=.055,n=32){if(compact)n=Math.max(12,Math.round(n*.65));for(let i=0;i<n;i++){const p=t=>[x+r*Math.cos(t),y,z+r*Math.sin(t)];rod(key,p(i*2*Math.PI/n),p((i+1)*2*Math.PI/n),width,6);}}
 function paint(name,w,h,draw){
  const tex=new B.DynamicTexture(prefix+name,{width:w,height:h},scene,true),c=tex.getContext();draw(c,w,h);tex.update();tex.anisotropicFilteringLevel=4;
  const m=new B.StandardMaterial(prefix+name+'-mat',scene);m.diffuseTexture=tex;m.specularColor.set(.05,.05,.05);m.backFaceCulling=false;return m;
 }
 function plane(name,x,y,z,w,h,yaw,m){const p=B.MeshBuilder.CreatePlane(prefix+name,{width:w,height:h},scene);p.position.set(x,y,z);p.rotation.y=yaw;p.material=m;p.parent=root;p.isPickable=false;return p;}
 function floor(name,x,z,w,d,m,y=.02){const p=B.MeshBuilder.CreateGround(prefix+name,{width:w,height:d},scene);p.position.set(x,y,z);p.material=m;p.parent=root;p.isPickable=false;return p;}
 function finish(){
  for(const [key,b] of batches){const mesh=new B.Mesh(prefix+key+'-batch',scene),data=new B.VertexData();data.positions=b.p;data.normals=b.n;data.uvs=b.u;data.indices=b.i;data.applyToMesh(mesh);
   mesh.material=materials[key];mesh.parent=root;mesh.isPickable=false;
  }
  return batches.size;
 }
 return {materials,box,cylinder,sphere,rod,arch,ring,paint,plane,floor,finish};
}
export function border(c,w,h,bg='#eee0b7',line='#8c251e'){
 c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=line;c.lineWidth=9;c.strokeRect(9,9,w-18,h-18);c.lineWidth=2;c.strokeRect(22,22,w-44,h-44);
}
export function title(c,text,x,y,size,color='#822d29',weight='bold'){
 c.fillStyle=color;c.font=weight+' '+size+'px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y);
}
export function ball(c,x,y,r){c.fillStyle='#fff4d6';c.strokeStyle='#643b27';c.lineWidth=3;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.stroke();
 c.strokeStyle='#b12f29';c.lineWidth=3;
 for(const s of [-1,1]){c.beginPath();c.moveTo(x+s*r*.65,y-r*.76);c.quadraticCurveTo(x+s*r*.22,y,x+s*r*.65,y+r*.76);c.stroke();
 for(let q=-.55;q<=.56;q+=.21){c.beginPath();c.moveTo(x+s*r*.35,y+r*q);c.lineTo(x+s*r*.56,y+r*q-r*.09);c.stroke();}}
}
function hotdog(c,x,y,s=1){c.save();c.translate(x,y);c.rotate(-.09);c.scale(s,s);c.fillStyle='#b47736';c.beginPath();c.roundRect(-80,-23,160,49,24);c.fill();c.fillStyle='#8c3221';c.beginPath();c.roundRect(-85,-13,170,25,12);c.fill();c.strokeStyle='#e9b933';c.lineWidth=6;c.beginPath();for(let i=-66;i<=66;i+=6)c.lineTo(i,Math.sin(i*.21)*5);c.stroke();c.restore();}
export function buildCaseysRoom(scene,shadows){
 const B=BABYLON,root=new B.TransformNode('caseys-corner-room',scene);root.position.set(caseysRoom.x,0,caseysRoom.z);
 const compact=globalThis.matchMedia?.('(pointer: coarse)')?.matches===true||(globalThis.innerWidth>0&&globalThis.innerWidth<640);
 const d=builder(scene,root,'caseys-',{
  cream:['#f3e6cd',.09,.06],white:['#fff4df',.14,.07],ivory:['#dfcfae',.13,.045],shade:'#b9a587',latte:'#d0bda1',
  red:['#a8332c',.15,.13],redCeiling:['#bd392d',.08,.47],burgundy:'#6c292b',wine:'#8d3630',green:'#315a48',greenDark:'#263d31',
  gold:['#cba75f',.45,.07],brass:['#e2c185',.5,.08],dark:'#3a302a',black:'#242322',wood:'#865139',
  steel:['#a2a49d',.38],glass:['#8eb1b5',.31,.09],lamp:['#fff1c5',.1,.80],
  pale:'#c9c2ad',bread:'#d6a360',sausage:'#a64a2c',paper:'#f7e9c8',drink:'#773225',navy:'#354d69'
 },compact?4:7,compact);
 const {box,cylinder,sphere,rod,arch,ring,paint,plane,floor}=d,{halfW:X,height:H}=caseysRoom;
 const F=caseysVisual.frontZ,R=caseysVisual.backZ,mid=(F+R)/2,depth=F-R;
 const PI=Math.PI;
 const tile=paint('octagonal-porcelain',512,512,(c,w,h)=>{
  const step=64,cut=14;c.fillStyle='#272522';c.fillRect(0,0,w,h);
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   const x=i*step,y=j*step;c.fillStyle=['#e9e5da','#ece8dc','#dfdccf','#f1ede2'][(i*5+j*3)%4];
   c.beginPath();for(const [a,b] of [[cut,1],[step-cut,1],[step-1,cut],[step-1,step-cut],[step-cut,step-1],[cut,step-1],[1,step-cut],[1,cut]])c.lineTo(x+a,y+b);c.closePath();c.fill();
   c.strokeStyle='#a9a395';c.lineWidth=.6;c.stroke();
   // subtle honed variation, not a checkered floor
   c.fillStyle='#aeaa9b20';c.fillRect(x+22,y+22,18,11);
  }
 });
 tile.diffuseTexture.wrapU=tile.diffuseTexture.wrapV=B.Texture.WRAP_ADDRESSMODE;tile.diffuseTexture.uScale=5;tile.diffuseTexture.vScale=depth/4;floor('octagonal-floor',0,mid,2*X,depth,tile,.018);
 const stripe=paint('burgundy-pinstripe',512,256,(c,w,h)=>{
  c.fillStyle='#f0dec3';c.fillRect(0,0,w,h);
  for(let x=0;x<w;x+=32){c.fillStyle='#783a35';c.fillRect(x+1,0,14,h);c.fillStyle='#b06b58';c.fillRect(x+16,0,3,h);c.fillStyle='#3c2821';c.fillRect(x+19,0,2,h);c.fillStyle='#c29879';c.fillRect(x+24,0,2,h);}
 });stripe.diffuseTexture.wrapU=stripe.diffuseTexture.wrapV=B.Texture.WRAP_ADDRESSMODE;stripe.diffuseTexture.uScale=3.7;
 // Cream panelled Victorian wainscot beneath the authentic burgundy/cream pinstripe.
 function panelFrame(x,y,z,w,h,yaw){
  const C=Math.cos(yaw),S=Math.sin(yaw),P=(a,b)=>[x+a*C+b*S,z-a*S+b*C];
  const b=(key,a,y0,b0,ww,hh,dd)=>{const [px,pz]=P(a,b0);box(key,px,y0,pz,ww,hh,dd,yaw);};
  b('ivory',0,y,0,w,h,.10);b('cream',0,y,.058,w-.14,h-.14,.038);
  for(const a of [-w/2+.095,w/2-.095])b('shade',a,y,.087,.026,h-.19,.025);
  for(const yy of [y-h/2+.094,y+h/2-.094])b('shade',0,yy,.087,w-.19,.026,.025);
  for(const s of [-1,1])for(const yy of [-1,1])b('brass',s*(w/2-.10),y+yy*(h/2-.10),.096,.045,.045,.025);
 }
 // Side and end walls maintain the enlarged entrance vestibule. Red ceiling
 // is painted, not a checkerboard or a low dark ceiling.
 for(const side of [-1,1]){
  const yaw=side>0?PI/2:-PI/2;
  box('cream',side*X,H/2,mid,.31,H,depth+.3);box('cream',0,H/2,side>0?F:R,2*X,H,.31);
  plane('striped-side',side*(X-.18),4.26,mid,depth-.45,5.59,yaw,stripe);
  plane('striped-end',0,4.26,side>0?F-.18:R+.18,2*X-.44,5.59,side>0?0:PI,stripe);
  box('ivory',side*(X-.24),.68,mid,.16,1.36,depth);box('ivory',0,.68,side>0?F-.24:R+.24,2*X,1.36,.16);
  for(const y of [.12,1.34,1.47,6.95,7.14,7.68,8.15]){
   const k=y===1.47||y===7.14?'gold':y<.2?'dark':'cream';
   box(k,side*(X-.29),y,mid,.20,.10,depth);box(k,0,y,side>0?F-.29:R+.29,2*X,.10,.20);
  }
  // Low framed relief panels and vertical pilasters break up the stripe.
  for(let z=R+.95;z<F-.75;z+=1.58)panelFrame(side*(X-.40),.72,z,1.39,1.02,yaw);
  for(let x=-9.85;x<10;x+=1.58)panelFrame(x,.72,side>0?F-.40:R+.40,1.39,1.02,side>0?PI:0);
  for(let z=R+1.18;z<F-1;z+=4.2){box('cream',side*(X-.34),4.2,z,.22,5.52,.30);box('brass',side*(X-.43),6.9,z,.25,.18,.49);}
 }
 box('redCeiling',0,H+.1,mid,2*X+.4,.20,depth+.4);
 // Thin gilded perimeter cornice follows the restored red plaster ceiling.
 for(const s of [-1,1]){box('cream',s*(X-.24),H-.15,mid,.44,.18,depth);box('cream',0,H-.15,s>0?F-.24:R+.24,2*X,.18,.44);box('gold',s*(X-.48),H-.22,mid,.085,.068,depth);box('gold',0,H-.22,s>0?F-.48:R+.48,2*X,.068,.085);}
 // Staff kitchen behind the curved counter: cupboard frames, tiles and
 // cream/gold architectural detail, original art and actual menu signage.
 const splash=paint('kitchen-square-tile',512,256,(c,w,h)=>{
  c.fillStyle='#b8b1a4';c.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<16;i++){c.fillStyle=j<2||j>=6?((i+j)%2?'#343331':'#eee6d9'):'#e8e2d3';c.fillRect(i*32+1,j*32+1,30,30);}
 });splash.diffuseTexture.wrapU=splash.diffuseTexture.wrapV=B.Texture.WRAP_ADDRESSMODE;splash.diffuseTexture.uScale=3;
 plane('kitchen-tile',0,1.98,R+.18,20.3,1.88,PI,splash);
 for(const s of [-1,1]){
  box('cream',s*8.6,2.85,-6.80,2.8,1.36,1.12);for(const x of [s*8.6-.65,s*8.6+.65])panelFrame(x,2.85,-6.19,1.16,1.08,0);
  box('wood',s*8.6,2.06,-6.8,2.9,.11,1.18);box('ivory',s*8.6,1.0,-6.8,2.8,1.99,1.11);
  for(let k=0;k<3;k++){const x=s*8.6-1+k*.96;cylinder('dark',x,3.65,-6.72,.13,.34,10);cylinder('gold',x,3.86,-6.72,.13,.07,10);}
 }
 box('ivory',0,.84,R+1.12,17.8,1.45,1.38);box('white',0,1.61,R+1.12,17.95,.13,1.48);
 for(const x of [-6.0,-3.0,3.0,6.0]){box('steel',x,2.03,R+1.14,1.75,.77,.77);box('black',x,2.07,R+1.58,1.40,.46,.055);rod('steel',[x-.51,2.29,R+1.65],[x+.51,2.29,R+1.65],.026);}
 // Entire curved centre service island is made of continuous cream moulded
 // sections and matching polished top with actual panel relief. Curve and
 // per-piece colliders are authored in layout.js.
 function counterPiece(x,z,w,yaw=0,depth=1.3,decorate=true){
  box('dark',x,.13,z,w+.028,.26,depth+.07,yaw);box('cream',x,.76,z,w+.028,1.26,depth,yaw);box('white',x,1.43,z,w+.06,.15,depth+.13,yaw);
  const C=Math.cos(yaw),S=Math.sin(yaw),frontX=x+S*(depth/2+.026),frontZ=z+C*(depth/2+.026);
  if(decorate)panelFrame(frontX,.78,frontZ,Math.max(.30,w-.075),.86,yaw);
 }
 for(const b of caseysCounterSections)counterPiece(b.x,b.z,b.length,b.yaw,1.3,false);
 // Broader recessed mouldings echo the real counter, rather than making
 // the segmented construction read as a row of tiny panels.
 for(let x=-5.6;x<=5.7;x+=1.40){
  const z=caseysCounterFront(x)+.05,yaw=Math.atan2(.068*x,1);
  panelFrame(x,.78,z,1.18,.88,yaw);
 }
 for(const b of caseysBoxes.filter(b=>b.id.includes('counter')))counterPiece(b.x,b.z,b.halfW*2,0,b.halfD*2);
 // Pronounced round pilasters on every fourth curve panel, as in the photo.
 for(let x=-5.85;x<=6.0;x+=1.47){const z=caseysCounterFront(x)+.024;cylinder('cream',x,.74,z,.095,1.14,12);cylinder('ivory',x,.21,z,.14,.13,12);cylinder('gold',x,1.28,z,.13,.10,12);}
 // Engraved registers, metal warming trays, napkin holder and actual hot dog.
 for(const x of [-4.65,-1.65,1.65,4.65]){
  const z=caseysCounterFront(x)-.68;
  box('wood',x,1.61,z,.58,.23,.43);box('steel',x,1.88,z-.08,.46,.33,.16);box('black',x,1.91,z+.012,.34,.24,.025);
 }
 for(const x of [-3.1,3.1]){const z=caseysCounterFront(x)-.30;box('steel',x,1.53,z,.88,.055,.53);box('paper',x,1.56,z,.77,.027,.45);
  rod('bread',[x-.28,1.62,z],[x+.28,1.62,z],.10,10);rod('sausage',[x-.27,1.69,z],[x+.27,1.69,z],.06,10);
 }
 for(const x of [-5.25,5.25]){const z=caseysCounterFront(x)-.28;for(const [i,k] of ['red','gold'].entries()){cylinder(k,x+i*.22,1.67,z,.07,.27,10);cylinder('cream',x+i*.22,1.84,z,.029,.07,8);}}
 // The real restaurant's elaborate cream lace trellis spans the counter.
 // Ornament made of tiny gilded rods, inset arches and quatrefoils, not a
 // photograph on a box. Central sign is independently mounted above cashier.
 const canopyZ=-3.05;
 for(const s of [-1,1]){
  const x=s*6.7;box('ivory',x,.28,canopyZ,.51,.56,.56);
  cylinder('cream',x,2.65,canopyZ,.22,4.44,16);cylinder('gold',x,.58,canopyZ,.28,.11,16);
  cylinder('ivory',x,4.84,canopyZ,.34,.19,16);box('cream',x,5.02,canopyZ,.76,.24,.63);
 }
 for(let i=0;i<10;i++){
  const x=-5.9+i*1.18,z=canopyZ-.029*x*x;
  box('cream',x,5.76,z,1.19,.23,.28);box('gold',x,5.89,z,1.20,.065,.30);
  box('cream',x,4.60,z,1.18,.18,.25);
  arch('cream',x,4.57,z+.13,.52,.48,.041,0,16);
  arch('gold',x,4.57,z+.174,.44,.38,.018,0,14);
  for(const sx of [-1,1]){
   rod('cream',[x+sx*.54,4.45,z],[x+sx*.54,5.68,z],.055,8);
   for(let k=0;k<3;k++){
    const a=x+sx*(.08+k*.16),b=x+sx*(.22+k*.10);
    rod('ivory',[a,5.12,z],[b,5.67,z],.018,6);
    rod('ivory',[a,5.67,z],[b,5.12,z],.018,6);
   }
   sphere('gold',x+sx*.55,4.44,z,.056,1.3);
  }
  // scallop drop and little baseball medallion on each bay.
  cylinder('ivory',x,4.43,z,.072,.13,8);sphere('gold',x,4.35,z,.041);
 }
 // Exact user-provided sign, perspective-rectified and alpha-masked. The
 // historical prices are scenery; the real in-game menu still lives in UI.
 const signMat=new B.StandardMaterial('caseys-photo-menu-material',scene);
 signMat.diffuseColor=B.Color3.White();signMat.specularColor.set(.03,.03,.03);
 signMat.emissiveColor=B.Color3.FromHexString('#b1a18e').scale(.52);
 const signTexture=new B.Texture(new URL('./photo-menu-sign.png',import.meta.url).href,scene,false,true);
 signTexture.hasAlpha=true;signMat.diffuseTexture=signTexture;signMat.useAlphaFromDiffuseTexture=true;signMat.transparencyMode=B.Material.MATERIAL_ALPHATEST;signMat.alphaCutOff=.18;signMat.backFaceCulling=false;
 const sign=plane('photo-menu-sign',0,5.77,-2.37,8.4,4.48,PI,signMat);sign.metadata={providedPhoto:true,caseysMenuSign:true};
 // Brass queue rails form a broad, navigable central aisle. Actual collision
 // footprints come from caseysQueueRails; no barrier crosses the front path.
 for(const b of caseysQueueRails){
  for(let i=0;i<5;i++){const z=b.z-b.halfD+i*b.halfD*.5;cylinder('gold',b.x,.52,z,.061,1.04,10);cylinder('dark',b.x,.075,z,.12,.09,10);sphere('brass',b.x,1.08,z,.077);}
  rod('gold',[b.x,1.0,b.z-b.halfD],[b.x,1.0,b.z+b.halfD],.041,8);
  rod('gold',[b.x,.49,b.z-b.halfD],[b.x,.49,b.z+b.halfD],.024,6);
 }
 // Side dining booths and white wrought-iron café table forms.
 for(const b of caseysBoxes.filter(b=>b.id.includes('banquette'))){
  const s=Math.sign(b.x);box('wood',b.x,.31,b.z,1.30,.58,b.halfD*2);box('wine',b.x,.64,b.z,1.31,.20,b.halfD*2);
  box('burgundy',b.x+s*.43,1.1,b.z,.26,1.00,b.halfD*2);
  for(let z=b.z-b.halfD+.35;z<b.z+b.halfD;z+=.55)box('gold',b.x+s*.27,1.1,z,.025,.82,.03);
 }
 for(const t of caseysTables){
  cylinder('dark',t.x,.12,t.z,.36,.16,12);cylinder('gold',t.x,.51,t.z,.09,.83,10);cylinder('cream',t.x,.99,t.z,.68,.11,20);cylinder('white',t.x,1.05,t.z,.65,.045,20);
  for(const s of [-1,1]){const z=t.z+s*.94;for(const v of [-1,1])rod('cream',[t.x+v*.22,.08,z],[t.x+v*.15,.63,z],.035,7);cylinder('wine',t.x,.69,z,.30,.14,14);ring('gold',t.x,.33,z,.22,.023,14);}
  cylinder('paper',t.x,1.10,t.z,.15,.045,12);cylinder('drink',t.x+.22,1.23,t.z-.13,.07,.28,10);
 }
 // Stained-glass branded-style pendant lights: original "BALLPARK" script,
 // alternating rich red and cream panels with brass rings.
 const pendant=paint('stained-glass-pendant',512,128,(c,w,h)=>{
  c.fillStyle='#a9302a';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=64){c.fillStyle=(x/64)%2?'#b84834':'#7c291f';c.fillRect(x,0,64,h);c.strokeStyle='#d7b35e';c.lineWidth=5;c.strokeRect(x+1,5,62,h-10);}
  c.strokeStyle='#e2c887';c.lineWidth=4;c.strokeRect(4,4,w-8,h-8);c.fillStyle='#ffebbe';c.textAlign='center';c.textBaseline='middle';c.font='italic bold 30px Georgia';c.fillText('BALLPARK',w*.25,h*.50);c.fillText('REFRESHMENTS',w*.75,h*.50);
 });
 pendant.emissiveColor=B.Color3.FromHexString('#efd0a2').scale(.37);pendant.diffuseTexture.uScale=-1;pendant.diffuseTexture.uOffset=1;
 function pendantLamp(x,z,y){
  rod('dark',[x,H-.10,z],[x,y+.53,z],.035,7);cylinder('gold',x,y+.38,z,.72,.12,22);
  const shade=B.MeshBuilder.CreateCylinder('caseys-stained-glass-pendant',{diameter:1.40,height:.70,tessellation:26},scene);shade.parent=root;shade.position.set(x,y,z);shade.material=pendant;shade.isPickable=false;
  ring('gold',x,y-.33,z,.71,.042,28);sphere('lamp',x,y-.37,z,.665,.20);cylinder('gold',x,y-.53,z,.075,.10,10);
 }
 for(const s of [-1,1]){pendantLamp(s*5.6,.0,5.02);pendantLamp(s*7.4,5.6,5.38);}
 // Original vintage baseball memorabilia and arched window panels.
 const poster=paint('mudville-baseball',384,512,(c,w,h)=>{border(c,w,h,'#e1caa2','#733e32');title(c,'MUDVILLE',w/2,64,39);title(c,'BASE BALL',w/2,118,32,'#355448');ball(c,w/2,267,91);title(c,'THE HOME NINE',w/2,424,26,'#355448');title(c,'EST. 1888',w/2,461,22);});
 const pennant=paint('period-scorecard',384,512,(c,w,h)=>{border(c,w,h,'#e8d5ad','#493425');title(c,'PLAY BALL!',w/2,63,36);c.fillStyle='#7f3730';c.beginPath();c.moveTo(72,142);c.lineTo(313,251);c.lineTo(72,363);c.closePath();c.fill();title(c,'CASEY',131,253,32,'#f1dfad');title(c,'THE NATIONAL GAME',w/2,430,22,'#355448');});
 const window=paint('street-window',384,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#82adbd');g.addColorStop(.65,'#e3d5b2');g.addColorStop(1,'#97977c');c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<6;i++){const x=i*62-12,y=268+(i%3)*27;c.fillStyle=['#b5a17b','#a5b5aa','#ccba91'][i%3];c.fillRect(x,y,55,h-y);c.fillStyle='#ece5c9';for(let j=0;j<3;j++)c.fillRect(x+9+j*14,y+20,8,24);}
  c.strokeStyle='#f4e4c4';c.lineWidth=9;c.strokeRect(4,4,w-8,h-8);for(let i=1;i<3;i++){c.beginPath();c.moveTo(i*w/3,0);c.lineTo(i*w/3,h);c.stroke();}c.beginPath();c.moveTo(0,h*.44);c.lineTo(w,h*.44);c.stroke();
 });
 for(const s of [-1,1]){
  const yaw=s>0?PI/2:-PI/2;for(const z of [-6.6,-1.1,4.6,8.18,12.8,16.5]){
   const x=s*(X-.35);
   if(z===-6.6||z===-1.1){box('dark',x,3.26,z,.13,2.50,1.82);plane('baseball-memorabilia',s*(X-.45),3.26,z,1.59,2.27,yaw,z===-6.6?poster:pennant);}
   else{box('ivory',x,3.48,z,.17,3.43,2.30);plane('window',s*(X-.46),3.48,z,2.04,3.19,yaw,window);arch('cream',s*(X-.52),4.80,z,1.02,.45,.060,yaw,20);box('cream',s*(X-.49),1.79,z,.27,.12,2.38);}
  }
 }
 for(const s of [-1,1]){
  const x=s*7.7,z=R+.31;box('wood',x,4.58,z,2.24,2.74,.12);box('ivory',x,4.58,z+.082,2.04,2.54,.06);plane('sports-poster',x,4.58,z+.122,1.94,2.44,PI,s>0?poster:pennant);
  rod('wood',[x-.73,2.65,z+.21],[x+.73,3.75,z+.21],.078,10);rod('wood',[x+.73,2.65,z+.25],[x-.73,3.75,z+.25],.078,10);sphere('white',x,3.20,z+.34,.16);
 }
 // Real room entry/exit logic and spacious camera vestibule remain intact.
 for(const side of [-1,1]){
  for(let x=3.22;x<=9.3;x+=1.5){cylinder('gold',side*x,.57,caseysVisual.exitZ,.065,1.12,10);sphere('gold',side*x,1.17,caseysVisual.exitZ,.09);}
  rod('gold',[side*3.22,.78,caseysVisual.exitZ],[side*9.22,.78,caseysVisual.exitZ],.055,8);
  box('cream',side*2.85,.77,caseysVisual.exitZ,.30,1.54,.30);sphere('gold',side*2.85,1.58,caseysVisual.exitZ,.14);
 }
 const threshold=paint('threshold',512,160,(c,w,h)=>{border(c,w,h,'#31543b','#e2c48a');title(c,'EXIT  ↑  SORTIE',w/2,h/2,50,'#fff3d0');});floor('exit-threshold',0,8.72,4.75,.70,threshold,.038);
 box('ivory',0,1.75,F-.26,3.45,3.50,.20);for(const s of [-1,1]){box('cream',s*.78,1.6,F-.40,1.42,3.07,.13);box('glass',s*.78,2.05,F-.49,1.2,1.9,.05);box('gold',s*.25,1.37,F-.54,.13,.10,.12);}
 const exit=paint('exit',512,128,(c,w,h)=>{border(c,w,h,'#31543b','#e2c48a');title(c,'EXIT  •  SORTIE',w/2,h/2,47,'#fff3d0');});plane('exit',0,3.83,F-.47,3.45,.69,0,exit);
 for(const side of [-1,1])plane('exit-lane',side*3.25,1.33,caseysVisual.exitZ-.05,1.15,.38,0,exit);
 root.metadata={authored:true,walkable:true,caseysCorner:true,baseballDiner:true,caseysTerraceUpgrade:true,photoRefined:true,curvedCounter:true,photoMenuSign:true,octagonalFloor:true,compact,batches:d.finish()};
 root.setEnabled(false);return root;
}
