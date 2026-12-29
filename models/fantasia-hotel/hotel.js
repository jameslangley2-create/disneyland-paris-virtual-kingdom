// Original Victorian-style exterior, a through entrance rather than playable hotel rooms.
import {loadExplorer} from '../../avatar.js?v=seats1';
import {hotel} from '../fantasia-gardens/layout.js';
const palette={stone:['#d3bda0',.11],pink:['#e5aaa9',.08],cream:['#fff0d6',.13],rose:['#a97574',.09],glass:['#6f969e',.31],teal:['#20746b',.33],roof:['#8f3943',.17],roofdark:['#6e303c',.13],gold:['#d9b96f',.52],brick:['#ac604d',.07],amber:['#ffe1a8',.19],canopyGlass:['#7dada2',.15]};
let pending;
export function prepareHotel(){return pending??=loadExplorer(new URL('./hotel.glb',import.meta.url),120000).catch(e=>{console.warn('Hotel detail unavailable; using exterior fallback',e);return null;});}
export function buildHotel(scene,shadows,{x=hotel.x,z=hotel.z,yaw=hotel.yaw}={}){
  const B=BABYLON,M=B.MeshBuilder,root=new B.TransformNode('disneyland-hotel-admission',scene);root.position.set(x,0,z);root.rotation.y=yaw;root.metadata={authored:false,throughEntrance:true};
  const materials={};
  for(const [key,[hex,gloss]] of Object.entries(palette)){
    const m=new B.StandardMaterial('hotel-'+key,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor=new B.Color3(gloss,gloss,gloss);m.specularPower=gloss>.3?58:18;m.backFaceCulling=false;
    if(key==='amber')m.emissiveColor.set(.35,.20,.08);if(key==='glass')m.emissiveColor.set(.027,.042,.049);
    if(key==='canopyGlass'){m.alpha=.39;m.transparencyMode=B.Material.MATERIAL_ALPHABLEND;}
    materials[key]=m;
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
    const t=new B.DynamicTexture(n,{width:w,height:h},scene,true),c=t.getContext();draw(c,w,h);t.hasAlpha=alpha;t.anisotropicFilteringLevel=4;t.update();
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
        const v=new B.VertexData();v.positions=Array.from(p.positions);v.indices=Array.from(p.indices);for(let i=0;i<v.indices.length;i+=3)[v.indices[i],v.indices[i+1]]=[v.indices[i+1],v.indices[i]];v.normals=[];B.VertexData.ComputeNormals(v.positions,v.indices,v.normals);
        const m=new B.Mesh('authored-'+name,scene);m.parent=root;v.applyToMesh(m);m.material=material;m.isPickable=false;m.receiveShadows=true;made.push(m);
        if(shadows&&['stone','pink','roof','roofdark','teal'].includes(finish))shadows.addShadowCaster(m);
      }
      fallback.forEach(m=>m.dispose(false,false));root.metadata={authored:true,throughEntrance:true,meshCount:made.length};
    }catch(e){made.forEach(m=>m.dispose(false,false));console.warn('Hotel detail fallback',e);}
  });
  return root;
}
