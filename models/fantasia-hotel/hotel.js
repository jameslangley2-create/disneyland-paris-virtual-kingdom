// Original Victorian-style exterior, a through entrance rather than playable hotel rooms.
import {loadExplorer} from '../../avatar.js?v=premium-avatar-0053';
import {hotel} from '../fantasia-gardens/layout.js?v=3';
import {isLowMemoryScene,virtualPaint} from '../graphics/low-memory-textures.js?v=1';
const palette={stone:['#d3bda0',.11],pink:['#e1a09d',.08],cream:['#f7e6c9',.13],rose:['#a97574',.09],glass:['#647e87',.38],teal:['#20746b',.33],roof:['#8f343b',.17],roofdark:['#713039',.13],gold:['#d9b96f',.52],brick:['#ac604d',.07],amber:['#ffe1a8',.19],canopyGlass:['#7dada2',.15]};
let pending;
export function prepareHotel(){return pending??=loadExplorer(new URL('./hotel.glb?v=2',import.meta.url),120000).catch(e=>{console.warn('Hotel detail unavailable; using exterior fallback',e);return null;});}
export function buildHotel(scene,shadows,{x=hotel.x,z=hotel.z,yaw=hotel.yaw}={}){
  const B=BABYLON,M=B.MeshBuilder,root=new B.TransformNode('disneyland-hotel-admission',scene);root.position.set(x,0,z);root.rotation.y=yaw;root.metadata={authored:false,throughEntrance:true};
  const materials={};
  for(const [key,[hex,gloss]] of Object.entries(palette)){
    const m=new B.StandardMaterial('hotel-'+key,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor=new B.Color3(gloss,gloss,gloss);m.specularPower=gloss>.3?58:18;m.backFaceCulling=false;
    if(key==='amber')m.emissiveColor.set(.35,.20,.08);if(key==='glass')m.emissiveColor.set(.027,.042,.049);
    if(key==='canopyGlass'){m.alpha=.39;m.transparencyMode=B.Material.MATERIAL_ALPHABLEND;}
    materials[key]=m;
  }
  // Material micro-detail, generated locally and shared across the entire
  // façade. World-scale UVs avoid stretching a single texture over a wing.
  const compact=window.matchMedia?.('(pointer: coarse)')?.matches;
  function finishTexture(key,kind){
    const size=compact?256:512,t=new B.DynamicTexture('hotel-'+key+'-finish',size,scene,true),c=t.getContext();
    let state=1701;const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
    c.fillStyle='#ededed';c.fillRect(0,0,size,size);
    if(kind==='slate'){
      const rows=8,cols=8,h=size/rows,w=size/cols;
      for(let y=0;y<rows;y++)for(let x=-1;x<cols;x++){
        const xx=x*w+(y%2)*w/2,yy=y*h,tone=208+Math.round(rand()*36);
        c.fillStyle=`rgb(${tone},${tone},${tone})`;c.fillRect(xx,yy,w,h);
        c.fillStyle='rgba(32,20,28,.35)';c.fillRect(xx,yy+h-2.4,w,2.4);c.fillRect(xx+w-1.6,yy,1.6,h);
        c.fillStyle='rgba(255,255,255,.30)';c.fillRect(xx+1,yy+1,w-2,1.6);
      }
    }else if(kind==='stone'){
      const h=size/4,w=size/2;
      for(let y=0;y<4;y++)for(let x=-1;x<2;x++){
        const xx=x*w+(y%2)*w*.5,yy=y*h,tone=221+Math.round(rand()*28);
        c.fillStyle=`rgb(${tone},${tone},${tone})`;c.fillRect(xx,yy,w,h);
        c.fillStyle='#c1bfbc';c.fillRect(xx,yy+h-2,w,2);c.fillRect(xx+w-2,yy,2,h);
        c.fillStyle='#faf8f4';c.fillRect(xx+2,yy+1,w-4,1);
      }
    }else if(kind==='glass'){
      const grad=c.createLinearGradient(0,0,0,size);grad.addColorStop(0,'#e5f0f0');grad.addColorStop(.47,'#b1c6c9');grad.addColorStop(.53,'#839598');grad.addColorStop(1,'#6d797b');c.fillStyle=grad;c.fillRect(0,0,size,size);
      c.fillStyle='rgba(239,228,207,.12)';for(let i=0;i<8;i++)c.fillRect(i*size/8,0,size/26,size);
      c.fillStyle='rgba(246,249,249,.15)';c.beginPath();c.moveTo(0,size*.18);c.lineTo(size,size*.51);c.lineTo(size,size*.60);c.lineTo(0,size*.27);c.fill();
    }
    if(kind!=='glass')for(let i=0;i<size*size/5;i++){
      const g=rand()<.48?28:255;c.fillStyle=`rgba(${g},${g},${g},${.018+rand()*.065})`;c.fillRect(rand()*size,rand()*size,1+rand()*2,1+rand()*2);
    }
    t.update();t.anisotropicFilteringLevel=4;materials[key].diffuseTexture=t;
  }
  finishTexture('roof','slate');materials.roofdark.diffuseTexture=materials.roof.diffuseTexture;
  finishTexture('pink','paint');finishTexture('stone','stone');finishTexture('glass','glass');
  function facadeUV(positions,normals,finish){
    const uv=[],tile=finish==='roof'||finish==='roofdark'?2.1:finish==='stone'?3.25:finish==='glass'?2.2:1.7;
    for(let i=0;i<positions.length;i+=3){
      const x=positions[i],y=positions[i+1],z=positions[i+2],nx=Math.abs(normals[i]),ny=Math.abs(normals[i+1]),nz=Math.abs(normals[i+2]);
      if(ny>Math.max(nx,nz)&&finish!=='roof'&&finish!=='roofdark')uv.push(x/tile,z/tile);
      else uv.push((nx>nz?z:x)/tile,y/tile);
    }return uv;
  }
  const fallback=[];
  function box(n,centre,dimensions,key){
    const o=M.CreateBox(n,{width:dimensions[0],height:dimensions[1],depth:dimensions[2]},scene);o.parent=root;o.position.set(...centre);o.material=materials[key];o.isPickable=false;fallback.push(o);return o;
  }
  // A real open underpass exists even on a slow connection or failed GLB.
  for(const side of [-1,1]){
    const x=side*24.15;box('hotel-fallback-ground',[x,2.3,0],[30.7,4.6,7],'stone');box('hotel-fallback-wing',[x,9.26,0],[30.7,9.32,7.05],'pink');
    box('hotel-fallback-eave',[x,13.85,0],[31,.28,7.5],'cream');
    const roof=M.CreateCylinder('hotel-fallback-roof',{diameterBottom:9.0,diameterTop:.25,height:5.5,tessellation:8},scene);roof.parent=root;roof.position.set(side*15,16.3,-.5);roof.material=materials.roof;roof.isPickable=false;fallback.push(roof);
    box('hotel-fallback-pier',[side*7.95,3.22,0],[.92,6.45,7.14],'stone');
  }
  box('hotel-fallback-bridge',[0,10.11,0],[17.6,7.28,7.08],'pink');
  box('hotel-fallback-clock-bay',[0,11.67,-3.36],[7.75,10.3,1.05],'pink');
  box('hotel-fallback-canopy',[0,5.38,-5.22],[16.4,.30,3.44],'teal');
  function print(n,w,h,draw,alpha=false){
    let t;if(isLowMemoryScene(scene)&&w>=768){t=virtualPaint(scene,n,w,h,draw,n==='hotel-entrance-arched-sign'?1024:768);t.hasAlpha=alpha;}else{t=new B.DynamicTexture(n,{width:w,height:h},scene,true);draw(t.getContext(),w,h);t.hasAlpha=alpha;t.anisotropicFilteringLevel=4;t.update();}
    const m=new B.StandardMaterial(n+'-material',scene);m.disableLighting=true;m.emissiveTexture=t;m.backFaceCulling=false;
    if(alpha){m.opacityTexture=t;m.transparencyMode=B.Material.MATERIAL_ALPHABLEND;}return m;
  }
  function sign(n,x,y,z,w,h,m){const o=M.CreatePlane(n,{width:w,height:h},scene);o.parent=root;o.position.set(x,y,z);o.material=m;o.isPickable=false;return o;}
  const clock=print('hotel-clock-face',512,512,(c,w,h)=>{
    c.clearRect(0,0,w,h);c.translate(w/2,h/2);c.beginPath();c.arc(0,0,245,0,Math.PI*2);c.fillStyle='#e6cea0';c.fill();c.strokeStyle='#bc873b';c.lineWidth=12;c.stroke();
    c.beginPath();c.arc(0,0,217,0,Math.PI*2);c.strokeStyle='#5b4531';c.lineWidth=3;c.stroke();
    for(let i=0;i<60;i++){const a=i*Math.PI/30,r=i%5===0?192:206;c.beginPath();c.moveTo(Math.cos(a)*r,Math.sin(a)*r);c.lineTo(Math.cos(a)*214,Math.sin(a)*214);c.lineWidth=i%5===0?5:2;c.stroke();}
    c.textAlign='center';c.textBaseline='middle';c.font='bold 43px Georgia';c.fillStyle='#49372b';
    for(const [i,n] of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].entries()){const a=i*Math.PI/6-Math.PI/2;c.fillText(n,163*Math.cos(a),163*Math.sin(a));}
    c.lineCap='round';c.strokeStyle='#382923';c.lineWidth=10;c.beginPath();c.moveTo(0,0);c.lineTo(-115,-72);c.stroke();c.lineWidth=7;c.beginPath();c.moveTo(0,0);c.lineTo(154,-84);c.stroke();c.beginPath();c.arc(0,0,12,0,Math.PI*2);c.fill();
  },true);
  sign('disneyland-hotel-clock',0,15.82,-4.15,3.09,3.09,clock);
  const entrance=print('hotel-entrance-arched-sign',1536,256,(c,w,h)=>{
    c.clearRect(0,0,w,h);c.textBaseline='middle';c.textAlign='center';c.font='bold 88px Georgia';const label='DISNEYLAND PARK',widths=[...label].map(t=>c.measureText(t).width+8),total=widths.reduce((a,b)=>a+b,0);let used=0;
    for(let i=0;i<label.length;i++){const f=(used+widths[i]/2)/total;used+=widths[i];const x=(f-.5)*12.9,y=5.96-.98*(x/7.5)**2;c.save();c.translate((.5+x/15.4)*w,(.5-(y-5.50)/2.0)*h);c.rotate(Math.atan(2*.98*x/56.25));c.strokeStyle='#6b432a';c.lineWidth=7;c.strokeText(label[i],0,0);c.fillStyle='#f7dc8e';c.fillText(label[i],0,0);c.restore();}
  },true);
  sign('park-admission-marquee',0,5.50,-6.92,15.4,2.0,entrance);
  const admission=print('hotel-admission-sign',768,160,(c,w,h)=>{c.fillStyle='#f1e0ba';c.fillRect(0,0,w,h);c.strokeStyle='#204d49';c.lineWidth=5;c.strokeRect(6,6,w-12,h-12);c.font='bold 68px Georgia';c.fillStyle='#244e49';c.textAlign='center';c.fillText('ADMISSION',w/2,110);});
  for(const x of [-5.35,5.35])sign('hotel-admission-direction',x,3.68,-5.40,2.6,.62,admission);
  prepareHotel().then(parts=>{
    if(!parts||scene.isDisposed||root.isDisposed())return;
    const made=[];
    try{
      for(const [name,p] of Object.entries(parts)){
        const finish=name.slice(6),material=materials[finish];if(!material||!p.positions.length||!p.indices.length)throw Error('Bad hotel finish '+name);
        const v=new B.VertexData();v.positions=Array.from(p.positions);v.indices=Array.from(p.indices);for(let i=0;i<v.indices.length;i+=3)[v.indices[i],v.indices[i+1]]=[v.indices[i+1],v.indices[i]];v.normals=[];B.VertexData.ComputeNormals(v.positions,v.indices,v.normals);if(material.diffuseTexture)v.uvs=facadeUV(v.positions,v.normals,finish);
        const m=new B.Mesh('authored-'+name,scene);m.parent=root;v.applyToMesh(m);m.material=material;m.isPickable=false;m.receiveShadows=true;made.push(m);
        if(shadows&&['stone','pink','roof','roofdark','teal'].includes(finish))shadows.addShadowCaster(m);
      }
      fallback.forEach(m=>m.dispose(false,false));root.metadata={authored:true,throughEntrance:true,detailPass:2,meshCount:made.length};
    }catch(e){made.forEach(m=>m.dispose(false,false));console.warn('Hotel detail fallback',e);}
  });
  return root;
}
