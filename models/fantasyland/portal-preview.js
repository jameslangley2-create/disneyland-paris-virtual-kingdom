// A low-poly, non-interactive view of the authored courtyard through the
// shared castle's open arch. Never used for navigation, rewards or rides;
// the real district replaces this visual proxy during its normal stream-in.
import {fantasylandBounds,fantasylandBeds,fantasylandCarousel} from './layout.js?v=wide2';
import {mainStreetBuildings} from '../main-street/facade-layout.js?v=1';
import {townSquare,bandstand,flagGarden} from '../town-square/layout.js?v=1';
function previewKit(scene,root,prefix,colors){
 const B=BABYLON;
 const V=B.Vector3,Q=B.Quaternion,PI=Math.PI,TAU=PI*2,groups=new Map(),mats={},cache=new Map(),zero=Q.Identity();
 for(const [k,hex] of Object.entries(colors)){
  const m=mats[k]=new B.StandardMaterial(prefix+k,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(.045,.045,.045);
  if(k==='gold')m.specularColor.set(.24,.20,.10);if(k==='purple'||k==='blue'||k==='creamRoof')m.emissiveColor=m.diffuseColor.scale(.085);
 }
 const p=new V(),n=new V(),out=new V(),rot=new B.Matrix();
 const bucket=k=>{if(!groups.has(k))groups.set(k,{p:[],n:[],u:[],i:[]});return groups.get(k)};
 function append(k,src,x,y,z,sx=1,sy=1,sz=1,q=zero){
  const b=bucket(k),offset=b.p.length/3,m=B.Matrix.FromQuaternionToRef(q,rot);
  for(let j=0;j<src.positions.length;j+=3){
   p.set(src.positions[j]*sx,src.positions[j+1]*sy,src.positions[j+2]*sz);V.TransformCoordinatesToRef(p,m,out);b.p.push(out.x+x,out.y+y,out.z+z);
   n.set(src.normals[j]/sx,src.normals[j+1]/sy,src.normals[j+2]/sz);V.TransformNormalToRef(n,m,out);out.normalize();b.n.push(out.x,out.y,out.z);
   b.u.push(src.uvs?.[j/3*2]??0,src.uvs?.[j/3*2+1]??0);
  }for(const i of src.indices)b.i.push(offset+i);
 }
 const unit=B.VertexData.CreateBox({size:1}),sphere=B.VertexData.CreateIcoSphere({radius:.5,subdivisions:1,flat:true});
 function box(k,x,y,z,w,h,d,yaw=0){append(k,unit,x,y,z,w,h,d,yaw?Q.RotationAxis(B.Axis.Y,yaw):zero);}
 function cyl(k,x,y,z,r,h,segments=12,top=1){
  const key=segments+'/'+top;if(!cache.has(key))cache.set(key,B.VertexData.CreateCylinder({height:1,diameterBottom:1,diameterTop:top,tessellation:segments}));
  append(k,cache.get(key),x,y,z,r*2,h,r*2);
 }
 function ball(k,x,y,z,rx,ry=rx,rz=rx){append(k,sphere,x,y,z,rx*2,ry*2,rz*2);}
 function finish(){
  let triangles=0,verts=0;
  for(const [key,b] of groups){const m=new B.Mesh(prefix+key+'-batch',scene),vd=new B.VertexData();
   vd.positions=b.p;vd.normals=b.n;vd.uvs=b.u;vd.indices=b.i;vd.applyToMesh(m);m.parent=root;m.material=mats[key];m.isPickable=false;m.checkCollisions=false;m.receiveShadows=false;triangles+=b.i.length/3;verts+=b.p.length/3;
  }return {triangles,vertices:verts,batches:groups.size};
 }
 return {B,V,PI,TAU,mats,bucket,append,box,cyl,ball,finish};
}
export function buildFantasylandPortalPreview(scene){
 const B=BABYLON,root=new B.TransformNode('fantasyland-portal-vista',scene);
 const colors={paving:'#d0c3ad',stone:'#b3a38b',cream:'#e2d0ad',creamRoof:'#f7e6b7',darkstone:'#888b81',leaf:'#55784b',leafLight:'#6e8b57',soil:'#887057',grass:'#759355',gold:'#c9a34e',blue:'#233e81',purple:'#51457f',deep:'#30264d',red:'#9d4148',wood:'#8f6945',ivory:'#f3e6c4',horseTan:'#b18a68',horseGrey:'#9aa6aa',black:'#433a37',iron:'#4d5158'};
 const {V,PI,TAU,mats,bucket,append,box,cyl,ball,finish}=previewKit(scene,root,'portal-vista-',colors);
 // Small procedural paver tile, matching the real forecourt dimensions,
 // warm colors and running-bond pattern. Just one 128px GPU texture.
 const F=fantasylandBounds,w=F.maxX-F.minX,d=F.maxZ-F.minZ;
 const t=new B.DynamicTexture('portal-vista-paving-tile',128,scene,false),c=t.getContext();
 c.fillStyle='#978a77';c.fillRect(0,0,128,128);let seed=419,rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 for(let row=0;row<8;row++)for(let j=-1;j<8;j++){const x=j*16+(row%2)*8,y=row*16,l=192+Math.floor(rand()*31);c.fillStyle='rgb('+l+','+(l-13)+','+(l-25)+')';c.fillRect(x+.45,y+.45,15.1,15.1);}
 t.update();t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.uScale=w/5.2;t.vScale=d/4.9;t.anisotropicFilteringLevel=2;
 mats.paving.diffuseColor.set(1,1,1);mats.paving.diffuseTexture=t;
 append('paving',B.VertexData.CreateGround({width:1,height:1}), (F.minX+F.maxX)/2,.117,(F.minZ+F.maxZ)/2+.05,w+.15,1,d+.16);
 // The original Sword island and its flat radial inlay occupy the exact
 // live courtyard position. No interaction or collider on this preview.
 const S=fantasylandBeds.find(b=>b.id==='sword');
 cyl('stone',S.x,.132,S.z,3.97,.016,22);
 cyl('cream',S.x,.146,S.z,3.78,.012,22);
 cyl('stone',S.x,.158,S.z,3.51,.008,20);
 for(let i=0;i<10;i++){
  const a=i*TAU/10;box(i%2?'red':'leafLight',S.x+2.42*Math.cos(a),.17,S.z+2.42*Math.sin(a),.17,.01,1.48,a+PI/2);
 }
 cyl('darkstone',S.x,.10,S.z,S.r,.20,18);cyl('cream',S.x,.24,S.z,S.r-.02,.13,18);cyl('grass',S.x,.35,S.z,S.r-.10,.12,18);
 ball('stone',S.x,.59,S.z,.81,.43,.77);box('iron',S.x,1.28,S.z,.070,.65,.065);box('gold',S.x,1.69,S.z,.44,.09,.10);ball('gold',S.x,1.88,S.z,.095,.11);
 for(let i=0;i<10;i++){const a=i*TAU/10,x=S.x+.98*Math.cos(a),z=S.z+.98*Math.sin(a);ball('leaf',x,.43,z,.19,.12,.19);ball(i%2?'ivory':'red',x,.55,z,.073,.035,.073);}
 // Simplified, static Lancelot pavilion silhouette. The true animated
 // ride remains lazily streamed and is never duplicated in the preview.
 const C=fantasylandCarousel,X=C.x,Z=C.z,N=16;
 const at=(k,a,y,r,rad,h,n=8,top=1)=>cyl(k,X+Math.cos(a)*r,y,Z+Math.sin(a)*r,rad,h,n,top);
 cyl('stone',X,.12,Z,4.60,.22,N);cyl('cream',X,.24,Z,4.56,.12,N);cyl('wood',X,.36,Z,4.04,.14,N);
 cyl('deep',X,2.18,Z,.76,3.58,10);cyl('gold',X,2.85,Z,.82,.12,12);
 for(let j=0;j<12;j++){
  const a=(j+.5)*TAU/12;at('gold',a,.49,3.83,.13,.20,7);at('blue',a,2.15,3.83,.084,3.15,6);at('gold',a,3.72,3.83,.15,.17,7);
 }
 // Edged blue fascia and cream canopy lettering band, placed at actual
 // roof height. A simple visual ring, not an animated copy of the carousel.
 cyl('deep',X,3.86,Z,4.34,.21,N);cyl('gold',X,4.01,Z,4.44,.09,N);
 cyl('purple',X,4.19,Z,4.43,.29,N);cyl('gold',X,4.35,Z,4.49,.08,N);
 for(let j=0;j<12;j++){const a=j*TAU/12,xx=X+4.41*Math.cos(a),zz=Z+4.41*Math.sin(a);
  box(j%2?'cream':'gold',xx,4.19,zz,.70,.17,.045,PI/2-a);
 }
 // Low-resolution pitched base and striped conical pavilion roof.
 cyl('purple',X,4.58,Z,4.43,.45,N,.52);
 const levels=[[2.29,4.81],[1.64,5.38],[1.02,6.13],[.46,7.15],[.12,7.67]];
 function canopy(){
  const gores=12;for(let k=0;k<gores;k++){const b=bucket(k%2?'creamRoof':'purple'),a=k*TAU/gores,q=(k+1)*TAU/gores;
   for(let j=0;j<levels.length-1;j++){const [r,y]=levels[j],[R,Y]=levels[j+1],pts=[[a,r,y],[q,r,y],[q,R,Y],[a,R,Y]],i0=b.p.length/3;
    for(const [v,rr,yy] of pts){b.p.push(X+rr*Math.cos(v),yy,Z+rr*Math.sin(v));const normal=new V(Math.cos(v),(r-R)/(Y-y),Math.sin(v)).normalize();b.n.push(normal.x,normal.y,normal.z);b.u.push(0,0);}b.i.push(i0,i0+1,i0+2,i0,i0+2,i0+3);
   }
  }
 }
 canopy();cyl('gold',X,7.82,Z,.075,.33,7,.6);ball('gold',X,8.04,Z,.10,.13);
 // A few tiny low-poly ride ornaments make the open platform believable
 // through the distant arch, but have no moving mesh, pose or ride state.
 for(let j=0;j<6;j++){
  const a=j*TAU/6+.24,x=X+2.8*Math.cos(a),z=Z+2.8*Math.sin(a),k=['ivory','horseTan','horseGrey'][j%3];
  box('gold',x,2.13,z,.059,2.95,.059);
  box(k,x,1.32,z,.82,.44,.33,PI/2-a);ball(k,x+.38*Math.sin(a),1.64,z-.38*Math.cos(a),.22,.33,.19);
  for(const u of [-.29,.29])for(const v of [-.105,.105])box(k,x+u*Math.sin(a)+v*Math.cos(a),.84,z-u*Math.cos(a)+v*Math.sin(a),.10,.54,.10);
 }
 // Flanking trees are the real two arrival beds, plus a small fraction
 // of the real rear boundary hedge. Their simple silhouettes finish the
 // sightline so the opening never reads as an empty green field.
 function tree(x,z,r,h){
  cyl('darkstone',x,.10,z,r,.20,12);cyl('cream',x,.24,z,r-.02,.12,12);cyl('grass',x,.33,z,r-.11,.10,12);
  cyl('wood',x,.90,z,.095,1.10,6,.7);
  for(let i=0;i<3;i++)cyl(i%2?'leafLight':'leaf',x,.66+h*(.31+.17*i),z,(.63-.12*i)*r,h*.37,8,.13);
 }
 for(const b of fantasylandBeds.slice(0,2))tree(b.x,b.z,b.r,2.5);
 box('stone',0,.47,F.minZ+.05,40,.90,.52);box('leaf',0,1.49,F.minZ+.05,40,1.17,.86);
 for(let x=-18;x<=18;x+=4.5){cyl('wood',x,.9,F.minZ+.1,.10,1.5,6,.75);for(let i=0;i<3;i++)cyl(i%2?'leafLight':'leaf',x,1.45+i*.66,F.minZ+.1,1.02-i*.19,1.40,8,.10);}
 const metrics=finish();
 root.metadata={visualOnly:true,nonInteractive:true,nonColliding:true,portalPreview:true,realSword:{x:S.x,z:S.z},realCarousel:{x:C.x,z:C.z},...metrics};
 return root;
}

// Reverse direction: captureFrontScenery keeps the bridge and Central Plaza
// (minimum world Z below -49.6) enabled. Only represent the suspended end
// of Main Street at Z >= -49, never overlap the real retained architecture.
// This root starts hidden and is enabled only while front scenery is suspended.
export function buildMainStreetPortalPreview(scene){
 const B=BABYLON,root=new B.TransformNode('main-street-portal-vista',scene);
 const colors={road:'#bd9d92',walk:'#d8c5ad',kerb:'#bbac96',rail:'#645751',band:'#ad786c',cream:'#efddbd',butter:'#e0be86',salmon:'#cb947f',rose:'#c8a09e',teal:'#83aea0',blue:'#a2bac4',white:'#ddd5bf',ochre:'#c9a572',roof:'#575e61',roofBrown:'#745b55',wood:'#795b43',red:'#a74742',green:'#3b7772',navy:'#45646c',gold:'#c0a162',grass:'#6d9257',darkLeaf:'#51764b',station:'#bc8a6c',stone:'#c8baa1',ivory:'#f8da9b'};
 // Only 12–17 modest material batches; all windows are actual shaded
 // color panels, not copied textures or functional shop entrances.
 const {PI,TAU,mats,append,box,cyl,ball,finish}=previewKit(scene,root,'main-street-vista-',colors);
 // The original street road begins at -49, beyond the still-live plaza.
 // Use a small procedural rose paver tile and exact route/rail widths.
 const road=new B.DynamicTexture('main-street-vista-brick',128,scene,false),ctx=road.getContext();
 let seed=317,rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 ctx.fillStyle='#9e7f73';ctx.fillRect(0,0,128,128);
 for(let i=0;i<9;i++)for(let j=-1;j<8;j++){const x=j*18+(i%2)*9,y=i*14,l=Math.floor(161+rand()*36);ctx.fillStyle='rgb('+l+','+(l-19)+','+(l-27)+')';ctx.fillRect(x+.65,y+.55,16.8,13);}
 road.update();road.wrapU=road.wrapV=B.Texture.WRAP_ADDRESSMODE;road.uScale=4;road.vScale=13;road.anisotropicFilteringLevel=2;mats.road.diffuseTexture=road;mats.road.diffuseColor.set(1,1,1);
 const ground=B.VertexData.CreateGround({width:1,height:1}),start=12,end=-49,length=start-end,mid=(start+end)/2;
 append('road',ground,0,.106,mid,18,1,length);
 for(const side of [-1,1]){
  append('walk',ground,side*11,.129,mid,4.55,1,length);
  box('kerb',side*9.1,.14,mid,.25,.13,length);
  // Low contrast tram track bed matches existing red running strips.
  box('band',side*2.90,.113,mid,1.11,.008,length);
 }
 for(const x of [-3.37,-2.43,2.43,3.37])box('rail',x,.127,mid,.045,.010,length);
 const hue=b=>({ochre:'ochre',honey:'butter',aqua:'teal',salmon:'salmon',rose:'rose',mustard:'ochre',butter:'butter',sand:'cream',teal:'teal',ice:'blue',claret:'red',cream:'cream',pink:'rose',sage:'teal',brick:'salmon',terracotta:'salmon',white:'white'}[b.colourKey]||'cream');
 // Exact current shop footprints; modest Victorian two-story silhouettes.
 // From the castle this is small background scenery, not another copy of
 // the detailed Main Street shops or their enterable rooms.
 for(const b of mainStreetBuildings){
  const height=7.1+(b.id.length%3)*.48,x=b.x,z=b.z,d=b.halfD*2,w=b.halfW*2,side=b.side,inner=side*13;
  const body=hue(b),roof=b.id==='caseys'||b.id==='victorias'?'roofBrown':'roof',accent=['red','green','navy'][b.id.length%3];
  box(body,x,height*.5,z,w,height,d);
  box('cream',x,3.20,z,w+.05,.19,d+.04);box('cream',x,height-.12,z,w+.08,.27,d+.06);
  box(roof,x,height+.57,z,w,1.06,d);
  box(roof,x,height+1.22,z,w*.73,.40,d*.91);
  // Shopfront panels and paired upper sash windows face the street.
  const n=Math.max(2,Math.min(4,Math.round(d/1.9)));
  for(let i=0;i<n;i++){
   const zz=z-d*.5+(i+.5)*d/n;
   box('cream',inner-side*.014,1.48,zz,.07,2.66,Math.min(d/n-.15,1.45));
   box('navy',inner-side*.054,1.51,zz,.055,2.27,Math.min(d/n-.30,1.24));
   box('cream',inner-side*.09,1.54,zz,.035,2.27,.06);
   for(const y of [4.70,6.12]){
    box('cream',inner-side*.023,y,zz,.07,1.10,.72);box('navy',inner-side*.066,y,zz,.04,.87,.54);
   }
  }
  box(accent,inner-side*.08,2.91,z,.17,.33,d-.10);
  if(b.corner==='plaza'){
   // Casey's Corner and Victoria's façades actually face the plaza here.
   // The small return elevation is above z=-49.6, not over the live bridge.
   const front=b.z0-.035;
   for(const X of [x-3.35,x-1.15,x+1.15,x+3.35]){
    box('cream',X,1.60,front,1.62,2.82,.11);box('navy',X,1.58,front-.066,1.38,2.55,.05);
    box('cream',X,4.92,front,.86,1.45,.09);box('navy',X,4.92,front-.055,.63,1.17,.045);
   }
   box(accent,x,3.13,front,w-.12,.49,.18);box('cream',x,6.7,front,w-.10,.12,.15);
  }
 }
 // Thin lamp/tree silhouettes lining the actual road on both banks.
 for(const side of [-1,1])for(const z of [-44,-34,-24]){
  const x=side*9.9;cyl('stone',x,.13,z,.23,.23,8);cyl('green',x,1.65,z,.065,3.05,6,.70);
  box('ivory',x,3.35,z,.23,.36,.23);cyl('green',x,3.61,z,.23,.17,6,.25);
 }
 // The original distant Town Square bandstand and flag garden anchor the
 // central axis. At the far end use the existing railway station silhouette.
 append('walk',ground,0,.111,townSquare.z,townSquare.halfW*2,1,townSquare.halfD*2);
 const T=bandstand; cyl('stone',T.x,.13,T.z,T.r,.24,12);cyl('cream',T.x,.33,T.z,T.r-.12,.16,12);
 for(let i=0;i<8;i++){const a=i*TAU/8;const x=T.x+2.58*Math.cos(a),z=T.z+2.58*Math.sin(a);cyl('cream',x,1.73,z,.085,2.78,6);}
 cyl('roof',T.x,3.21,T.z,2.76,.25,12);cyl('roof',T.x,3.98,T.z,2.79,1.35,12,.10);ball('gold',T.x,4.78,T.z,.12,.18);
 cyl('grass',flagGarden.x,.16,flagGarden.z,1.85,.20,12);cyl('cream',flagGarden.x,2.02,flagGarden.z,.045,3.5,6);
 const stZ=32.5;box('station',0,2.23,stZ,21.6,4.46,5.5);box('cream',0,4.43,stZ,21.8,.25,5.7);box('roof',0,5.16,stZ,22.0,1.30,5.9);
 box('cream',0,5.94,stZ,4.75,2.02,3.2);box('roof',0,7.03,stZ,5.12,.46,3.45);cyl('roof',0,8.18,stZ,1.83,2.20,8,.04);ball('gold',0,9.32,stZ,.10,.15);
 for(const x of [-8,-5,5,8])box('navy',x,2.74,stZ-2.78,.83,1.58,.075);
 box('navy',0,1.43,stZ-2.79,4.4,2.68,.08);
 const metrics=finish();root.metadata={visualOnly:true,nonInteractive:true,nonColliding:true,portalPreview:true,mainStreet:true,firstZ:end,realBandstand:{x:T.x,z:T.z},...metrics};
 root.setEnabled(false);return root;
}
