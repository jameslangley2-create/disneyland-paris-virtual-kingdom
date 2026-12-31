import {pond,floral,sideBeds,entryBeds,parterres,streamGardens,viewGazebos,hotelApron,gardenApproachPaths,sideGalleryPaths} from './layout.js?v=garden7';
import {buildGardenDetails} from './detail.js?v=garden7';
import {beginVirtualTexture,isLowMemoryScene} from '../graphics/low-memory-textures.js?v=1';
// Deterministic, material-batched garden geometry; no external textures.
export function buildFantasiaGardens(scene,shadows,reducedMotion=()=>false){
  const B=BABYLON,M=B.MeshBuilder,root=new B.TransformNode('fantasia-gardens',scene);
  const compact=globalThis.window?.matchMedia?.("(pointer: coarse)")?.matches;
  const mat=(n,hex,gloss=.06)=>{const m=new B.StandardMaterial('fantasia-'+n,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor=new B.Color3(gloss,gloss,gloss);return m;};
  const stone=mat('stone','#d5c3a8',.13),rim=mat('coping','#efe0c4',.17),soil=mat('soil','#695748',.03),iron=mat('iron','#214743',.32),gold=mat('brass','#d6b264',.45);
  const water=mat('water','#ffffff',.33);water.emissiveColor.set(.025,.065,.068);
  const batches=new Map();
  function add(m,material,x,y,z,group=material.name){m.material=material;m.position.set(x,y,z);m.isPickable=false;m.parent=root;if(!batches.has(group))batches.set(group,[]);batches.get(group).push(m);return m;}
  function oval(n,b,y,h,rx,rz,material){const m=add(M.CreateCylinder(n,{diameter:2,height:h,tessellation:64},scene),material,b.x,y,b.z);m.scaling.set(rx,1,rz);return m;}
  function box(n,x,y,z,w,h,d,m){return add(M.CreateBox(n,{width:w,height:h,depth:d},scene),m,x,y,z);}
  function rod(a,b,r,m,n='garden-rail'){
    const A=new B.Vector3(...a),D=new B.Vector3(...b),p=B.Vector3.Center(A,D),delta=D.subtract(A);
    const o=add(M.CreateCylinder(n,{height:delta.length(),diameter:r*2,tessellation:6},scene),m,p.x,p.y,p.z);o.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(B.Vector3.Up(),delta.normalize(),new B.Quaternion());return o;
  }
  // Decorative paving: warm clay setts and two sinuous paths alongside the pond.
  const groundMat=mat('paving','#ffffff',.045),px=compact?1024:2048;
  const paint=beginVirtualTexture(scene,'fantasia-forecourt-plan',px,px/2,768),tex=paint.texture,c=paint.ctx,W=px,H=px/2;
  c.fillStyle='#b1a28d';c.fillRect(0,0,W,H);
  let seed=1247;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const scale=px/2048,tileW=13*scale,tileH=8*scale;
  // Individual warm sandstone setts, pale grout, uneven worn faces.
  for(let y=0;y<H;y+=tileH)for(let x=-tileW;x<W;x+=tileW){
    const off=(Math.floor(y/tileH)%2)*tileW/2,b=(rand()-.5)*23;
    c.fillStyle=`rgb(${Math.round(198+b)},${Math.round(181+b)},${Math.round(163+b)})`;
    c.fillRect(x+off+.6*scale,y+.5*scale,tileW-1.1*scale,tileH-1.0*scale);
    c.fillStyle='rgba(255,243,219,.18)';c.fillRect(x+off+scale,y+scale,tileW-2*scale,.75*scale);
  }
  const project=(x,z)=>[W*(x+36)/72,H*(z-49)/36];
  function strokePath(points,width,colour){c.beginPath();for(let i=0;i<points.length;i++){const p=project(...points[i]);i?c.lineTo(...p):c.moveTo(...p);}c.strokeStyle=colour;c.lineWidth=width*W/72;c.lineJoin='round';c.lineCap='round';c.stroke();}
  // The broad, unobstructed hotel apron is distinct from the two curved
  // promenade ribbons, with Victorian fan paving and open photo space.
  const apronTop=project(-hotelApron.halfW,hotelApron.z0),apronEnd=project(hotelApron.halfW,hotelApron.z1);
  const aw=apronEnd[0]-apronTop[0],ah=apronEnd[1]-apronTop[1];
  c.save();c.beginPath();c.rect(apronTop[0],apronTop[1],aw,ah);c.clip();
  c.fillStyle='rgba(231,200,173,.32)';c.fillRect(apronTop[0],apronTop[1],aw,ah);
  const [ax,az]=project(0,hotelApron.z0-.35);
  for(let n=1;n<=7;n++){
    c.beginPath();c.ellipse(ax,az,n*.91*W/72,n*.91*H/36,0,0,Math.PI);
    c.strokeStyle=n===7?'rgba(145,105,84,.43)':'rgba(117,90,76,.15)';c.lineWidth=(n===7?1.8:.7)*scale;c.stroke();
  }
  for(let j=-4;j<=4;j++){const a=(Math.PI/2)+j*Math.PI/14;c.beginPath();c.moveTo(ax,az);c.lineTo(ax+Math.cos(a)*8*W/72,az+Math.sin(a)*8*H/36);c.lineWidth=.75*scale;c.strokeStyle='rgba(117,90,76,.17)';c.stroke();}
  c.restore();
  // Shared path coordinates keep the map and visible routes consistent.
  for(const [i,s] of [-1,1].entries()){
    strokePath(gardenApproachPaths[i],8.30,'rgba(240,222,193,.72)');
    strokePath(gardenApproachPaths[i],7.65,'rgba(204,175,150,.36)');
    // Side lawns behind the principal walkways.
    for(const b of [{x:s*25.4,z:68.4,rx:10.5,rz:10.1},{x:s*25.2,z:79.8,rx:10.7,rz:3.9}]){
      c.beginPath();const [x,z]=project(b.x,b.z);c.ellipse(x,z,b.rx*W/72,b.rz*H/36,0,0,2*Math.PI);c.fillStyle='#517a43';c.fill();c.strokeStyle='#ddc2a1';c.lineWidth=2*scale;c.stroke();
      c.save();c.clip();
      for(let j=0;j<(compact?1500:4200);j++){const xx=x+(rand()*2-1)*b.rx*W/72,zz=z+(rand()*2-1)*b.rz*H/36;c.fillStyle=j%2?'rgba(22,62,31,.14)':'rgba(165,200,124,.17)';c.fillRect(xx,zz,1.7*scale,3.4*scale);}c.restore();
    }
    // Meandering outer garden walks and soft perimeter stone trim.
    const outer=[[s*18.8,83],[s*25.0,81],[s*30.0,76.5],[s*24.5,71.9],[s*22.7,66.6],[s*28.4,62.6],[s*32.9,58],[s*33.2,55.0]];
    strokePath(outer,3.0,'#e0cdb5');strokePath(outer,2.62,'#b7a28f');
    strokePath(sideGalleryPaths[i],3.5,'#e4d0b6');strokePath(sideGalleryPaths[i],3.03,'#bea98f');
    // Small landing and cross-axis between the two central displays.
    const x=s*8.8,z=(pond.z-pond.rz+floral.z+floral.rz)/2;
    strokePath([[x,z],[s*13.2,z]],2.7,'rgba(227,209,181,.84)');
  }
  // The in-between cross-axis is a generous viewing terrace, not a path
  // drawn over either water or planted geometry.
  strokePath([[-11.2,73.2],[11.2,73.2]],1.85,'rgba(238,218,186,.7)');
  for(const b of [pond,floral,...sideBeds,...entryBeds,...parterres,...streamGardens,...viewGazebos]){const [x,z]=project(b.x,b.z);c.beginPath();c.ellipse(x,z,(b.rx+.34)*W/72,(b.rz+.34)*H/36,0,0,2*Math.PI);c.strokeStyle='#e6cdaa';c.lineWidth=2.6;c.stroke();}
  paint.finish();tex.anisotropicFilteringLevel=isLowMemoryScene(scene)?1:8;groundMat.diffuseTexture=tex;
  const floor=M.CreateGround('fantasia-forecourt',{width:72,height:36},scene);floor.position.set(0,.085,67);floor.material=groundMat;floor.parent=root;floor.receiveShadows=true;floor.isPickable=false;
  // Lower formal pool, pale sandstone edge and original caustic/ripple
  // field. The broad water surface visually connects the entry to the hotel.
  oval('pond-plinth',pond,.115,.13,pond.rx+.09,pond.rz+.09,rim);
  oval('pond-wall',pond,.22,.28,pond.rx,pond.rz,stone);
  oval('pond-coping',pond,.31,.13,pond.rx+.045,pond.rz+.045,rim);
  const basin=oval('pond-water',pond,.372,.032,pond.rx-.23,pond.rz-.23,water);
  const waves=new B.DynamicTexture('fantasia-water-ripples',512,scene,true),wc=waves.getContext();
  const gradient=wc.createRadialGradient(256,256,75,256,256,256);gradient.addColorStop(0,'#376f83');gradient.addColorStop(.64,'#558d99');gradient.addColorStop(1,'#9ebeb3');
  wc.fillStyle=gradient;wc.fillRect(0,0,512,512);
  // Broken overlapping light caustics and subtle deep wave channels. These
  // original curves tile gently as the diffuse UV shifts, not fake reflections.
  for(let i=0;i<650;i++){const x=rand()*512,y=rand()*512,r=4+rand()*21;wc.strokeStyle=i%3?'rgba(224,245,234,.16)':'rgba(29,114,126,.21)';wc.lineWidth=.6+rand()*1.1;wc.beginPath();wc.moveTo(x,y);wc.quadraticCurveTo(x+r*.55,y-1.4-rand()*3,x+r,y);wc.stroke();}
  waves.update();water.diffuseTexture=waves;water.specularPower=76;
  scene.onBeforeRenderObservable.add(()=>{waves.uOffset=reducedMotion()||globalThis.window?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches?0:.012*Math.sin(performance.now()*.00045);});
  // Raised floral portrait, not a flat billboard. The motif is laid out
  // horticulturally with seasonal coloured flower clusters and hedged edges.
  const colours=['#638f48','#244d26','#3c7739','#eab94e','#db7794','#f4cbb7','#99284a','#fff3de','#dd4d85','#678b48'].map(x=>B.Color3.FromHexString(x));
  const bedMat=new B.StandardMaterial('fantasia-flower-colours',scene);bedMat.backFaceCulling=false;bedMat.specularColor.set(.025,.025,.025);
  let positions=[],indices=[],colors=[];
  function vertex(x,y,z,col,light=1){const k=positions.length/3,v=colours[col];positions.push(x,y,z);colors.push(v.r*light,v.g*light,v.b*light,1);return k;}
  function tuft(x,y,z,r,h,d,col){let top=vertex(x,y+h,z,col,1.10),base=vertex(x,y-h,z,col,.70);const n=7;for(let i=0;i<n;i++){const a=2*Math.PI*i/n;let k=vertex(x+r*Math.cos(a),y,z+d*Math.sin(a),col,.87+rand()*.19);let next=i===n-1?top+2:k+1;indices.push(top,k,next,base,next,k);}}
  function bloom(x,y,z,r,col){
    const centre=vertex(x,y+.04,z,3,.95);
    for(let i=0;i<5;i++){const a=i*2*Math.PI/5;
      const k=vertex(x+Math.cos(a-.43)*r*.72,y+.018,z+Math.sin(a-.43)*r*.72,col,.86);
      const q=vertex(x+Math.cos(a-.24)*r*.94,y+.047,z+Math.sin(a-.24)*r*.94,col,1.02);
      const tip=vertex(x+Math.cos(a)*r,y+.052,z+Math.sin(a)*r,col,1.10);
      const t=vertex(x+Math.cos(a+.24)*r*.94,y+.047,z+Math.sin(a+.24)*r*.94,col,1.05);
      const l=vertex(x+Math.cos(a+.43)*r*.72,y+.018,z+Math.sin(a+.43)*r*.72,col,.92);
      indices.push(centre,k,q,centre,q,tip,centre,tip,t,centre,t,l);
    }
  }
  function portrait(u,v){
    // A clipped boxwood silhouette with the ears raised separately; pale eye
    // petals and rose-pink face flowers sit between real sculpted hedges.
    // Guests arrive from +z, so ears are placed on the hotel-facing side.
    const left=Math.hypot((u+.44)/.30,(v+.42)/.32),right=Math.hypot((u-.44)/.30,(v+.42)/.32);
    const head=Math.hypot(u/.676,(v-.13)/.56);
    if(left<1||right<1)return {col:1,lift:.25};
    if(head>1)return {col:3,lift:0};
    if(head>.86)return {col:1,lift:.16};
    // Big separate, upright white eyes; hedge pupils, nose and raised smile.
    const eye=Math.hypot((Math.abs(u)-.17)/.165,(v-.025)/.25);
    if(eye<1){const pupil=Math.hypot((Math.abs(u)-.127)/.061,(v-.114)/.105);return pupil<1?{col:1,lift:.10}:{col:7,lift:0};}
    const nose=Math.hypot(u/.175,(v-.20)/.098);
    if(nose<1)return {col:1,lift:.18};
    const smileY=.45-.28*u*u,smileEdge=.049;
    if(Math.abs(v-smileY)<smileEdge&&Math.abs(u)<.40||Math.hypot((Math.abs(u)-.39)/.065,(v-.39)/.055)<1)return {col:1,lift:.13};
    if(v>.446&&v<.502&&Math.abs(u)<.285)return {col:6,lift:0};
    if(v>.27)return {col:5,lift:0};
    return {col:4,lift:0};
  }
  const moundHeight=(isPortrait,u,v,t,p)=>.66+(isPortrait?(1.24-.76*v):.34)*Math.pow(Math.max(0,1-t*t),.78)+(p?.lift||0)*Math.min(1,(1-t)*5);
  function flushFlowers(label){if(!positions.length)return;const m=new B.Mesh(label,scene),fd=new B.VertexData();fd.positions=positions;fd.indices=indices;fd.colors=colors;fd.normals=[];B.VertexData.ComputeNormals(positions,indices,fd.normals);fd.applyToMesh(m);m.material=bedMat;m.parent=root;m.isPickable=false;m.receiveShadows=true;positions=[];indices=[];colors=[];}
  function mound(b,isPortrait,isEntry=false){
    const rx=b.rx-.15,rz=b.rz-.15;
    oval('flower-bed-plinth',b,.15,.16,b.rx+.075,b.rz+.075,rim);oval('flower-bed-wall',b,.35,.46,b.rx,b.rz,stone);oval('flower-bed-coping',b,.59,.15,b.rx+.03,b.rz+.03,rim);
    const rows=20,steps=72,verts=[],inds=[],cols=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<steps;i++){
      const t=j/rows,a=i*2*Math.PI/steps,u=t*Math.cos(a),v=t*Math.sin(a),x=b.x+rx*u,z=b.z+rz*v,p=isPortrait?portrait(u,v):null,y=moundHeight(isPortrait,u,v,t,p);
      verts.push(x,y,z);const col=colours[p?p.col:9];cols.push(col.r*.82,col.g*.82,col.b*.82,1);
    }
    for(let j=0;j<rows;j++)for(let i=0;i<steps;i++){const k=j*steps+i,l=j*steps+(i+1)%steps;inds.push(k,l,k+steps,l,l+steps,k+steps);}
    const o=new B.Mesh(isPortrait?'floral-mickey-mound':'fantasia-floral-mound',scene),data=new B.VertexData();data.positions=verts;data.indices=inds;data.colors=cols;data.normals=[];B.VertexData.ComputeNormals(verts,inds,data.normals);data.applyToMesh(o);o.material=bedMat;o.parent=root;o.isPickable=false;o.receiveShadows=true;
    const N=isPortrait?(compact?1720:2400):isEntry?(compact?185:300):(compact?270:460);
    for(let j=0;j<N;j++){const a=j*2.39996,r=Math.sqrt((j+.5)/N)*.975,u=r*Math.cos(a),v=r*Math.sin(a),x=b.x+rx*u,z=b.z+rz*v,p=isPortrait?portrait(u,v):null,y=moundHeight(isPortrait,u,v,r,p);
      const col=p?p.col:isEntry?(r>.89?1:r>.69?3:r>.45?7:(Math.sin(a*5)>0?8:4)):r>.85?1:r>.69?7:r>.49?(Math.sin(a*4)>0?8:4):r>.28?3:4,size=isPortrait?.086+.043*rand():.12+.07*rand();
      if(col===1||col===2){tuft(x,y+.052,z,size,.074,size,col);if(p?.lift)tuft(x+.02,y+.096,z-.013,size*.75,.057,size*.73,(j%5===0?2:1));}
      else{tuft(x,y+.045,z,size,.056,size,2);const h=.095+(j%3)*.012;bloom(x,y+h,z,size*.85,col);if(j%5===0)bloom(x+size*.45,y+h*.94,z+size*.25,size*.59,col);}

    }
    flushFlowers(isPortrait?'fantasia-mickey-flowers':'fantasia-mixed-flowerbed-'+b.x+'-'+b.z);
  }
  mound(floral,true);sideBeds.forEach(b=>mound(b,false));entryBeds.forEach(b=>mound(b,false,true));
  // Boxwood scroll borders and sculpted yew topiary are contained within
  // shared collision footprints; the central avenue stays unobstructed.
  const shrub=(x,y,z,rx,ry,rz)=>{
    // Overlapping lobes rather than a single smooth green sphere.
    const n=compact?13:22;
    for(let j=0;j<n;j++){
      const a=j*2.39996,v=(j+.5)/n*2-1,r=Math.sqrt(1-v*v),r0=.29+.11*rand();
      tuft(x+rx*r*.66*Math.cos(a),y+ry*v*.66,z+rz*r*.66*Math.sin(a),rx*r0,ry*r0,rz*r0,j%4===0?0:j%3===0?2:1);
    }
  };
  // Sculpted evergreen garden silhouettes: clipped yews and flowering
  // shrubs sit inside the shared bed footprints, rather than blocking paths.
  for(const b of sideBeds){
    for(const s of [-1,1]){
      const x=b.x+s*(b.rx*.57),z=b.z+.35;
      rod([x,.65,z],[x,2.65,z],.085,soil,'garden-yew-trunk');
      // Pointed yew shapes with broad skirt and narrower overlapping crown.
      shrub(x,1.35,z,.69,.76,.63);shrub(x,2.03,z,.48,.77,.47);shrub(x,2.69,z,.25,.53,.25);
    }
    flushFlowers('fantasia-formal-yews-'+b.x+'-'+b.z);
  }
  for(const b of parterres){
    oval('formal-parterre-coping',b,.16,.30,b.rx,b.rz,stone);
    oval('formal-parterre-soil',b,.31,.04,b.rx-.12,b.rz-.12,soil);
    for(let i=0;i<48;i++){
      const a=i*Math.PI/24,x=b.x+(b.rx-.36)*Math.cos(a),z=b.z+(b.rz-.36)*Math.sin(a);
      tuft(x,.60,z,.34,.39,.34,i%3===0?2:1);
      bloom(b.x+(b.rx-.83)*Math.cos(a),.54,b.z+(b.rz-.83)*Math.sin(a),.17,i%2?4:7);
    }
    for(const s of [-1,1]){
      const z=b.z+s*1.12;rod([b.x,.30,z],[b.x,1.33,z],.075,soil,'topiary-trunk');
      shrub(b.x,1.36,z,.73,.68,.73);shrub(b.x,2.02,z,.47,.61,.47);
    }
    for(let i=0;i<45;i++){const a=i*2.39996,r=Math.sqrt(i/45)*.68;const x=b.x+Math.cos(a)*r,z=b.z+Math.sin(a)*r*.94;tuft(x,.47,z,.17,.20,.17,2);bloom(x,.66,z,.17,i%2?3:8);}
    flushFlowers('fantasia-formal-parterre-'+b.x);
  }
  // Detail meshes are independently batched so the garden still culls when
  // viewed from the hotel or Esplanade. The remaining beds have no loose
  // mesh-per-flower overhead.
  flushFlowers('fantasia-garden-flowers');
  const details=buildGardenDetails(scene,root,shadows,compact,reducedMotion);
  for(const [name,parts] of batches){
    // Merge world-aligned parts while preserving final material and transform.
    const batch=B.Mesh.MergeMeshes(parts,true,true);if(!batch)continue;batch.name=name+'-batch';batch.isPickable=false;batch.receiveShadows=name!==water.name;batch.parent=root;
  }
  root.metadata={authored:true,walkablePaths:true,detailPass:7,hotelApron,sideGalleryPaths,entryBeds:entryBeds.length,parterres:parterres.length,pond:pond,floral:floral,...details};return root;
}
