// Original, material-batched Victorian park admission and elevated station.
// Decorative ticket windows; free park entry uses the existing button.
import {admissionPosts,admissionLanes,ticketBooths,station,stationPiers} from '../fantasia-gardens/layout.js?v=3';
export function buildAdmission(scene,shadows){
  const B=BABYLON,M=B.MeshBuilder,V=B.Vector3,root=new B.TransformNode('covered-park-admission',scene);
  const mats={};
  for(const [key,hex] of Object.entries({cream:'#f1e2c3',stone:'#c9b69d',brick:'#9b5548',green:'#244f49',dark:'#1a3836',gold:'#c9a25d',wood:'#76533b',glass:'#577c8a',slate:'#414e58',amber:'#f9dca3',pink:'#dbb4ae',screen:'#68bd9b',red:'#783b37'})){
    const m=mats[key]=new B.StandardMaterial('admission-'+key,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor=new B.Color3(.12,.12,.12);
    if(['gold','green','glass'].includes(key)){m.specularColor.set(.28,.28,.28);m.specularPower=48;}
    if(key==='slate')m.backFaceCulling=false;
    if(key==='amber')m.emissiveColor.set(.42,.28,.12);
    if(key==='screen')m.emissiveColor.set(.10,.28,.20);
  }
  const batches=new Map();
  function mesh(m,key,x,y,z,parent=root){m.position.set(x,y,z);m.material=mats[key];m.parent=parent;m.isPickable=false;if(parent===root){if(!batches.has(key))batches.set(key,[]);batches.get(key).push(m);}return m;}
  function box(name,x,y,z,w,h,d,key,parent=root){return mesh(M.CreateBox(name,{width:w,height:h,depth:d},scene),key,x,y,z,parent);}
  function cyl(name,x,y,z,r,h,key,parent=root,tessellation=12){return mesh(M.CreateCylinder(name,{diameter:2*r,height:h,tessellation},scene),key,x,y,z,parent);}
  function rod(a,b,r,key,parent=root){const p=new V(...a),q=new V(...b),d=q.subtract(p),c=V.Center(p,q),m=mesh(M.CreateCylinder('ironwork',{diameter:2*r,height:d.length(),tessellation:6},scene),key,c.x,c.y,c.z,parent);m.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(V.Up(),d.normalize(),new B.Quaternion());return m;}
  function arc(x,y,z,rx,ry,start,end,key,r=.04,parent=root){for(let i=0;i<24;i++){const a=start+(end-start)*i/24,b=start+(end-start)*(i+1)/24;rod([x+rx*Math.cos(a),y+ry*Math.sin(a),z],[x+rx*Math.cos(b),y+ry*Math.sin(b),z],r,key,parent);}}
  function panelPlane(n,x,y,z,w,h,material,back=false){
    const p=M.CreatePlane(n,{width:w,height:h},scene);p.position.set(x,y,z);p.parent=root;p.material=material;p.rotation.y=back?0:Math.PI;p.isPickable=false;return p;
  }
  function signMaterial(n,label,subtitle='',colour='#244f49'){
    const t=new B.DynamicTexture(n,{width:1024,height:256},scene,true),c=t.getContext();
    c.fillStyle=colour;c.fillRect(0,0,1024,256);c.lineWidth=8;c.strokeStyle='#c9a25d';c.strokeRect(12,12,1000,232);c.lineWidth=2;c.strokeRect(24,24,976,208);
    c.fillStyle='#f8e4b3';c.font='bold 78px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText(label,512,subtitle?99:128,932);
    if(subtitle){c.font='36px Georgia';c.fillText(subtitle,512,174,920);}
    t.update();const m=new B.StandardMaterial(n+'-material',scene);m.emissiveTexture=t;m.disableLighting=true;m.backFaceCulling=false;return m;
  }
  // Recessed ticket / information windows on each side, no additional economy.
  const ticketSign=signMaterial('admission-information','BILLETS / TICKETS','PARK INFORMATION');
  for(const b of ticketBooths){
    const {x,z,halfW:w,halfD:d}=b;
    box('ticket-window-plinth',x,.18,z,2*w,.36,2*d,'stone');
    box('ticket-window-panel',x,.79,z,2*w,1.24,2*d,'green');
    for(const e of [-1,1]){box('ticket-window-trim',x+e*(w-.04),1.76,z,.13,2.9,2*d,'cream');box('ticket-window-pilaster',x+e*(w-.08),1.78,z+d-.08,.18,2.9,.18,'cream');}
    box('ticket-window-rear',x,1.95,z-d+.08,2*w,1.38,.16,'wood');
    box('ticket-counter-glass',x,2.02,z+d-.10,2*w-.34,1.13,.10,'glass');
    for(let i=-1;i<=1;i++)box('ticket-window-mullion',x+i*.53,2.03,z+d-.02,.07,1.18,.08,'cream');
    box('ticket-window-counter',x,1.42,z+d-.01,2*w+.14,.12,.38,'gold');
    box('ticket-window-canopy',x,3.12,z,2*w+.24,.18,2*d+.20,'green');
    box('ticket-window-cornice',x,3.26,z,2*w+.34,.13,2*d+.30,'cream');
    for(const y of [.43,1.28])box('ticket-window-panel-moulding',x,y,z+d+.01,2*w-.12,.05,.05,'gold');
    panelPlane('ticket-information-plaque',x,2.83,z+d+.02,2*w-.14,.49,ticketSign);
  }
  // The underside is a sheltered Victorian concourse: panelled ceiling,
  // rib beams and amber lanterns above the lanes. A clear floor remains.
  box('admission-ceiling',0,6.16,49.8,14.1,.25,7.20,'cream');
  for(const z of [47.5,49.4,51.3,53.2]){
    box('admission-ceiling-beam',0,5.94,z,14.1,.22,.19,'green');
    for(const x of [-4.75,0,4.75]){
      rod([x,5.83,z],[x,5.42,z],.033,'green');cyl('admission-pendant-cap',x,5.42,z,.19,.10,'green');
      cyl('admission-pendant-glass',x,5.21,z,.15,.36,'amber');cyl('admission-pendant-cap',x,5.00,z,.19,.09,'gold');
    }
  }
  for(const s of [-1,1]){
    box('concourse-side-wainscot',s*7.07,1.35,49.8,.13,2.4,6.50,'green');
    box('concourse-trim',s*7.00,2.60,49.8,.13,.09,6.50,'gold');
    box('concourse-upper-panelling',s*7.07,4.16,49.8,.14,3.05,6.50,'cream');
  }
  // Fine chequered stone mosaic with threshold stripe, tightly batched.
  const tex=new B.DynamicTexture('admission-mosaic',512,scene,true),ctx=tex.getContext();
  ctx.fillStyle='#cdbba1';ctx.fillRect(0,0,512,512);
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){
    ctx.fillStyle=(x+y)%2?'#d7c6b0':'#bb9b8a';ctx.fillRect(x*32+1,y*32+1,30,30);
    ctx.fillStyle='rgba(240,230,214,.2)';ctx.fillRect(x*32+2,y*32+2,29,1);
  }
  tex.update();tex.uScale=4;tex.vScale=3;tex.anisotropicFilteringLevel=4;
  const mosaic=new B.StandardMaterial('admission-mosaic-material',scene);mosaic.diffuseTexture=tex;mosaic.specularColor.set(.055,.055,.055);
  const floor=M.CreateGround('admission-mosaic-floor',{width:14.2,height:8.15},scene);floor.position.set(0,.094,49.15);floor.material=mosaic;floor.parent=root;floor.isPickable=false;floor.receiveShadows=true;
  for(const x of [-6.82,6.82])box('concourse-mosaic-edging',x,.11,49.15,.1,.025,8.1,'gold');
  // Six original Art Nouveau turnstile posts, five real walk-through lanes.
  for(const p of admissionPosts){
    cyl('turnstile-base',p.x,.16,p.z,.30,.27,'stone');
    cyl('turnstile-column',p.x,.73,p.z,.23,1.04,'green');
    cyl('turnstile-brass-ring',p.x,1.29,p.z,.26,.10,'gold');
    box('turnstile-reader',p.x,1.43,p.z,.51,.23,.50,'dark');
    box('turnstile-scan-display',p.x,1.56,p.z+.07,.30,.032,.23,'screen');
    box('turnstile-brass-label',p.x,1.12,p.z+.235,.28,.16,.035,'gold');
  }
  const gates=admissionLanes.map((lane,i)=>{
    const pivot=new B.TransformNode('admission-turnstile-'+i,scene);pivot.parent=root;
    const len=lane.length;
    box('turnstile-rail',len/2,1.07,0,len,.105,.12,'green',pivot);
    box('turnstile-rail',len/2,.46,0,len,.08,.10,'green',pivot);
    for(let k=0;k<6;k++)rod([(k+.5)*len/6,.50,0],[(k+.5)*len/6,1.04,0],.035,'green',pivot);
    rod([len*.5-.21,.57,0],[len*.5+.21,.94,0],.026,'gold',pivot);
    rod([len*.5-.21,.94,0],[len*.5+.21,.57,0],.026,'gold',pivot);
    // Reduce moving meshes to two draw calls for each lane.
    for(const key of ['green','gold']){const parts=pivot.getChildMeshes().filter(m=>m.material===mats[key]);if(parts.length>1){const o=B.Mesh.MergeMeshes(parts,true,true);o.parent=pivot;o.isPickable=false;}}
    pivot.position.set(lane.x,0,lane.z);return pivot;
  });
  const laneSign=signMaterial('admission-lanes-sign','ENTRÉE / ENTRANCE','WELCOME TO DISNEYLAND PARK');
  panelPlane('admission-entry-board',0,3.98,53.33,6.8,.95,laneSign);
  // First vista inside the park: elevated Victorian railway station.
  // Three walk-through portals, with an open central axis towards Town Square.
  const sz=station.z;
  box('station-elevated-platform',0,4.62,sz,21.5,.58,5.50,'cream');
  box('station-brass-cornice',0,4.96,sz,21.55,.12,5.58,'gold');
  for(const p of stationPiers){
    box('station-pier-foot',p.x,.22,p.z,.94,.39,.94,'stone');
    box('station-masonry-pier',p.x,1.83,p.z,.84,2.92,.84,'stone');
    for(const y of [.58,1.28,1.98,2.68,3.30])box('station-masonry-course',p.x,y,p.z,.88,.045,.88,'cream');
    cyl('station-iron-column',p.x,3.70,p.z,.25,.75,'green');
    cyl('station-pier-capital',p.x,4.13,p.z,.39,.40,'gold');
    cyl('station-column-base',p.x,.58,p.z,.34,.34,'green');
    for(const s of [-1,1])rod([p.x,3.46,p.z],[p.x+s*.78,4.37,p.z],.065,'green');
  }
  for(const z of [sz-2.75,sz+2.75]){
    for(const [a,b] of [[-10.2,-3.5],[-3.5,3.5],[3.5,10.2]]){
      const mid=(a+b)/2,rx=(b-a)/2-.24;
      arc(mid,3.12,z,rx,1.23,0,Math.PI,'green',.075);
      arc(mid,3.12,z,rx-.14,1.02,0,Math.PI,'gold',.026);
      for(const x of [a+.55,b-.55]){arc(x,3.92,z,.26,.26,0,2*Math.PI,'gold',.032);}
    }
    box('station-truss',0,4.47,z,21.4,.22,.14,'green');
    for(let x=-10.1;x<10.2;x+=.55)rod([x,4.02,z],[x+.3,4.47,z],.025,'gold');
  }
  // Cream and red brick upper station, narrow slate mansard and dormers.
  box('station-upper-wall',0,6.16,sz,19.8,2.48,4.2,'cream');
  box('station-upper-brick',0,5.34,sz,19.9,.64,4.27,'cream');
  for(const z of [sz-2.14]){
    for(const x of [-8,-6,-4,-2,2,4,6,8]){
      box('station-window-frame',x,6.30,z,1.12,1.72,.16,'green');
      box('station-window-glass',x,6.3,z+(z>sz?.10:-.10),.87,1.43,.08,'glass');
      box('station-window-mullion',x,6.3,z+(z>sz?.16:-.16),.055,1.49,.065,'cream');
      box('station-window-transom',x,6.44,z+(z>sz?.16:-.16),.87,.055,.065,'cream');
      box('station-window-sill',x,5.41,z,1.27,.16,.32,'cream');
    }
    for(let x=-9.6;x<=9.6;x+=1.2)box('station-cornice-corbels',x,7.42,z,.13,.27,.25,'cream');
  }
  // Paris station: cream pilasters, stained-glass rosettes, decorated
  // wrought-iron balcony and central marquee on the hotel-facing facade.
  const glassTex=new B.DynamicTexture('station-original-stained-glass',256,scene,true),gc=glassTex.getContext();
  gc.clearRect(0,0,256,256);gc.beginPath();gc.moveTo(11,250);gc.lineTo(11,112);gc.arc(128,112,117,Math.PI,2*Math.PI);gc.lineTo(245,250);gc.closePath();gc.save();gc.clip();
  gc.fillStyle='#496c79';gc.fillRect(0,0,256,256);
  for(let j=0;j<6;j++)for(let i=0;i<8;i++){gc.fillStyle=['#4f7483','#6e9c98','#879c86','#b69a62','#456373'][(i*3+j*7)%5];gc.fillRect(i*32,j*44,31,43);}
  gc.strokeStyle='#725c4c';gc.lineWidth=6;for(let x=32;x<256;x+=32){gc.beginPath();gc.moveTo(x,0);gc.lineTo(x,256);gc.stroke();}for(let y=44;y<256;y+=44){gc.beginPath();gc.moveTo(0,y);gc.lineTo(256,y);gc.stroke();}
  gc.beginPath();gc.arc(128,91,45,0,Math.PI*2);gc.fillStyle='#914e61';gc.fill();gc.strokeStyle='#d4b16c';gc.lineWidth=5;gc.stroke();
  for(let j=0;j<8;j++){const a=j*Math.PI/4;gc.beginPath();gc.moveTo(128,91);gc.lineTo(128+41*Math.cos(a),91+41*Math.sin(a));gc.stroke();}
  gc.beginPath();gc.arc(128,91,16,0,Math.PI*2);gc.fillStyle='#416b83';gc.fill();gc.stroke();gc.restore();glassTex.hasAlpha=true;glassTex.update();
  const glassArt=new B.StandardMaterial('station-original-stained-glass-mat',scene);glassArt.diffuseTexture=glassTex;glassArt.opacityTexture=glassTex;glassArt.useAlphaFromDiffuseTexture=true;glassArt.backFaceCulling=false;glassArt.specularColor.set(.16,.16,.16);
  for(const x of [-7.8,-4.15,0,4.15,7.8]){
    panelPlane('station-stained-glass-window',x,6.30,sz+2.172,2.92,2.21,glassArt);
    arc(x,6.28,sz+2.21,1.38,1.08,0,Math.PI,'cream',.085);
    box('station-window-jamb',x-1.37,5.76,sz+2.22,.12,1.02,.16,'cream');box('station-window-jamb',x+1.37,5.76,sz+2.22,.12,1.02,.16,'cream');
    box('station-window-edging',x,5.23,sz+2.21,2.9,.13,.15,'cream');
  }
  for(const x of [-9.82,-5.98,-2.1,2.1,5.98,9.82]){
    box('station-facade-pilaster',x,6.24,sz+2.25,.29,2.15,.30,'cream');box('station-pilaster-cap',x,7.31,sz+2.28,.45,.18,.43,'gold');
  }
  for(const s of [-1,1]){
    const z=sz+s*2.70;box('station-balcony-coping',0,5.02,z,21.45,.16,.35,'cream');
    box('station-balcony-rail',0,5.89,z,21.35,.065,.09,'green');box('station-balcony-rail',0,5.15,z,21.35,.055,.08,'green');
    for(let x=-10.45;x<=10.45;x+=.47)rod([x,5.15,z],[x,5.89,z],.022,'green');
    for(const x of [-10.2,-6.4,-2.1,2.1,6.4,10.2]){cyl('station-balcony-post',x,5.52,z,.086,.79,'green');cyl('station-post-cap',x,5.97,z,.115,.13,'gold');}
    for(const x of [-7.9,-4.2,0,4.2,7.9])arc(x,5.53,z+s*.045,.235,.235,0,2*Math.PI,'gold',.032);
  }
  // Encaustic tile floor through all three portals. Surface only: no collider.
  const tileTex=new B.DynamicTexture('station-encaustic-tile',256,scene,true),tc=tileTex.getContext();
  tc.fillStyle='#ae886c';tc.fillRect(0,0,256,256);
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){const x=i*32,y=j*32;tc.fillStyle=(i+j)%2?'#d9c19b':'#945849';tc.fillRect(x+1,y+1,30,30);tc.beginPath();tc.moveTo(x+16,y+5);tc.lineTo(x+27,y+16);tc.lineTo(x+16,y+27);tc.lineTo(x+5,y+16);tc.closePath();tc.fillStyle=(i+j)%2?'#855d48':'#d3b37f';tc.fill();}
  tileTex.update();tileTex.uScale=4;tileTex.vScale=2;const tiles=new B.StandardMaterial('station-encaustic-tile-mat',scene);tiles.diffuseTexture=tileTex;tiles.specularColor.set(.04,.04,.04);const tileFloor=M.CreateGround('station-portal-tile-floor',{width:21.4,height:5.5},scene);tileFloor.position.set(0,.096,sz);tileFloor.material=tiles;tileFloor.parent=root;tileFloor.isPickable=false;tileFloor.receiveShadows=true;
  // Double-sloped roof geometry with ribbed slate silhouette.
  const roof=(x,y,z,w,d,h)=>{
    const pos=[x-w/2,y,z-d/2,x+w/2,y,z-d/2,x-w/2,y,z+d/2,x+w/2,y,z+d/2,x-w*.34,y+h,z-d*.12,x+w*.34,y+h,z-d*.12,x-w*.34,y+h,z+d*.12,x+w*.34,y+h,z+d*.12],ix=[0,4,5,0,5,1,2,3,7,2,7,6,0,2,6,0,6,4,1,5,7,1,7,3,4,6,7,4,7,5];
    const o=new B.Mesh('station-slate-roof',scene),v=new B.VertexData();v.positions=pos;v.indices=ix;v.normals=[];B.VertexData.ComputeNormals(pos,ix,v.normals);v.applyToMesh(o);mesh(o,'slate',0,0,0);
    for(let k=0;k<=12;k++){const u=k/12,xx=x-w/2+w*u;for(const s of [-1,1])rod([xx,y,z+s*d/2],[x-w*.34+w*.68*u,y+h,z+s*d*.12],.023,'dark');}
    box('station-roof-eave',x,y,z,w+.16,.16,d+.14,'cream');
  };
  roof(0,7.50,sz,20.35,4.75,1.95);
  // Central clock tower and little cupola, recognisable from Disneyland Park.
  box('station-clock-tower',0,8.06,sz,3.86,3.3,4.75,'cream');
  for(const x of [-1.87,1.87])for(const z of [sz-2.39,sz+2.39])box('station-clock-pilaster',x,8.08,z,.19,3.25,.21,'brick');
  roof(0,9.71,sz,4.22,5.05,2.48);rod([0,12.19,sz],[0,13.03,sz],.06,'gold');
  const dial=new B.DynamicTexture('railway-clock-dial',256,scene,true),dc=dial.getContext();
  dc.fillStyle='#edddb8';dc.fillRect(0,0,256,256);dc.beginPath();dc.arc(128,128,112,0,Math.PI*2);dc.strokeStyle='#a28246';dc.lineWidth=7;dc.stroke();
  dc.fillStyle='#493d2f';dc.textAlign='center';dc.textBaseline='middle';dc.font='bold 23px Georgia';
  for(let i=0;i<12;i++){const a=i*Math.PI/6-Math.PI/2;dc.fillText(String(i||12),128+84*Math.cos(a),128+84*Math.sin(a));}
  dc.strokeStyle='#493d2f';dc.lineWidth=6;dc.beginPath();dc.moveTo(128,128);dc.lineTo(86,95);dc.moveTo(128,128);dc.lineTo(174,83);dc.stroke();dial.update();
  const dm=new B.StandardMaterial('railway-clock-material',scene);dm.emissiveTexture=dial;dm.disableLighting=true;dm.backFaceCulling=false;
  for(const s of [-1,1]){const z=sz+s*2.43;panelPlane('main-street-station-clock',0,8.67,z,1.67,1.67,dm,s<0);arc(0,8.67,z+s*.04,.91,.91,0,Math.PI*2,'gold',.042);}
  const stationSign=signMaterial('railway-station-sign','MAIN STREET STATION','DISNEYLAND RAILROAD','#783b37');
  panelPlane('railway-station-name',0,6.07,sz-2.79,8.0,1.0,stationSign,true);
  const marquee=signMaterial('railway-entrance-marquee','DISNEYLAND PARIS','MAIN STREET STATION','#244f49');
  panelPlane('railway-entrance-name',0,7.62,sz+2.83,6.25,1.05,marquee);
  box('station-marquee-cornice',0,8.18,sz+2.79,6.5,.19,.34,'cream');
  for(const side of [-1,1])rod([0,8.91,sz+2.80],[side*3.31,8.22,sz+2.80],.108,'cream');
  cyl('station-pediment-finial',0,9.04,sz+2.80,.07,.33,'gold');
  // Vintage attraction poster frames in the covered portals, no copyrighted art.
  const posters=[signMaterial('station-poster-fantasy','FANTASYLAND','DISCOVER THE MAGIC','#426270'),signMaterial('station-poster-adventure','ADVENTURELAND','EXPLORE THE UNKNOWN','#596a48')];
  for(const s of [-1,1]){
    const x=s*10.2;panelPlane('vintage-park-poster',x,2.3,sz+2.87,1.45,.78,posters[s<0?0:1]);
    for(const z of [sz-2.1,sz+2.1]){cyl('railway-pendant-glass',s*6.8,3.97,z,.17,.34,'amber');cyl('railway-pendant-cap',s*6.8,4.18,z,.20,.12,'green');}
  }
  for(const [key,parts] of batches){
    const o=B.Mesh.MergeMeshes(parts,true,true);if(!o)continue;o.name='admission-'+key+'-batch';o.parent=root;o.isPickable=false;o.receiveShadows=true;
    if(shadows&&['slate','cream','green'].includes(key))shadows.addShadowCaster(o);
  }
  root.metadata={authored:true,lanes:gates.length,station:true,stationDetailPass:2,freeEntry:true};return {root,gates};
}
