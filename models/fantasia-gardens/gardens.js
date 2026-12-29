import {pond,floral,sideBeds,parterres,hotel} from './layout.js?v=3';
// Deterministic, material-batched garden geometry; no external textures.
export function buildFantasiaGardens(scene,shadows){
  const B=BABYLON,M=B.MeshBuilder,root=new B.TransformNode('fantasia-gardens',scene);
  const compact=window.matchMedia?.("(pointer: coarse)")?.matches;
  const mat=(n,hex,gloss=.06)=>{const m=new B.StandardMaterial('fantasia-'+n,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor=new B.Color3(gloss,gloss,gloss);return m;};
  const stone=mat('stone','#ecdbbc',.13),rim=mat('coping','#f6e3bf',.17),soil=mat('soil','#695748',.03),iron=mat('iron','#214743',.32),gold=mat('brass','#d6b264',.45);
  const water=mat('water','#428d97',.46),jets=mat('water-jets','#b6e6df',.25);water.emissiveColor.set(.027,.069,.074);jets.emissiveColor.set(.15,.23,.22);jets.alpha=.77;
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
  const tex=new B.DynamicTexture('fantasia-forecourt-plan',{width:px,height:px/2},scene,true),c=tex.getContext(),W=px,H=px/2;
  c.fillStyle='#bca28c';c.fillRect(0,0,W,H);
  let seed=1247;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const scale=px/2048,tileW=13*scale,tileH=8*scale;
  // Individual warm sandstone setts, pale grout, uneven worn faces.
  for(let y=0;y<H;y+=tileH)for(let x=-tileW;x<W;x+=tileW){
    const off=(Math.floor(y/tileH)%2)*tileW/2,b=(rand()-.5)*23;
    c.fillStyle=`rgb(${Math.round(194+b)},${Math.round(166+b)},${Math.round(145+b)})`;
    c.fillRect(x+off+.6*scale,y+.5*scale,tileW-1.1*scale,tileH-1.0*scale);
    c.fillStyle='rgba(255,243,219,.18)';c.fillRect(x+off+scale,y+scale,tileW-2*scale,.75*scale);
  }
  const project=(x,z)=>[W*(x+36)/72,H*(z-49)/36];
  function strokePath(points,width,colour){c.beginPath();for(let i=0;i<points.length;i++){const p=project(...points[i]);i?c.lineTo(...p):c.moveTo(...p);}c.strokeStyle=colour;c.lineWidth=width*W/72;c.lineJoin='round';c.lineCap='round';c.stroke();}
  // A pale double ribbon follows the circulation loop, not a straight highway.
  for(const s of [-1,1]){
    strokePath([[s*2.7,84],[s*7.7,81],[s*11.1,76.1],[s*11.7,70.8],[s*10.0,66.5],[s*10.2,60.8],[s*6.1,56.9],[s*4.0,54.2]],7.1,'rgba(239,217,179,.65)');
    // A translucent lighter stone wash leaves fine sett joints visible.
    strokePath([[s*2.7,84],[s*7.7,81],[s*11.1,76.1],[s*11.7,70.8],[s*10.0,66.5],[s*10.2,60.8],[s*6.1,56.9],[s*4.0,54.2]],6.55,'rgba(185,151,129,.50)');
    // Side lawns behind the principal walkways.
    for(const b of [{x:s*25.4,z:68.6,rx:9,rz:7.6},{x:s*25.8,z:80.2,rx:9,rz:3.7}]){
      c.beginPath();const [x,z]=project(b.x,b.z);c.ellipse(x,z,b.rx*W/72,b.rz*H/36,0,0,2*Math.PI);c.fillStyle='#66824e';c.fill();c.strokeStyle='#ddc2a1';c.lineWidth=2*scale;c.stroke();
      c.save();c.clip();
      for(let j=0;j<(compact?1500:4200);j++){const xx=x+(rand()*2-1)*b.rx*W/72,zz=z+(rand()*2-1)*b.rz*H/36;c.fillStyle=j%2?'rgba(28,64,25,.13)':'rgba(177,199,116,.16)';c.fillRect(xx,zz,1.7*scale,3.4*scale);}c.restore();
    }
  }
  for(const b of [pond,floral,...sideBeds,...parterres]){const [x,z]=project(b.x,b.z);c.beginPath();c.ellipse(x,z,(b.rx+.34)*W/72,(b.rz+.34)*H/36,0,0,2*Math.PI);c.strokeStyle='#e6cdaa';c.lineWidth=2.6;c.stroke();}
  tex.update();tex.anisotropicFilteringLevel=8;groundMat.diffuseTexture=tex;
  const floor=M.CreateGround('fantasia-forecourt',{width:72,height:36},scene);floor.position.set(0,.085,67);floor.material=groundMat;floor.parent=root;floor.receiveShadows=true;floor.isPickable=false;
  // Central water garden with pale stepped coping and an iron scroll fence.
  oval('pond-wall',pond,.30,.54,pond.rx,pond.rz,stone);
  oval('pond-coping',pond,.58,.16,pond.rx+.06,pond.rz+.06,rim);
  const basin=oval('pond-water',pond,.67,.035,pond.rx-.35,pond.rz-.35,water);
  const waves=new B.DynamicTexture('fantasia-water-ripples',256,scene,true),wc=waves.getContext();
  wc.fillStyle='#75b6b4';wc.fillRect(0,0,256,256);for(let i=0;i<80;i++){const x=rand()*256,y=rand()*256;wc.strokeStyle=i%3?'#88c3c0':'#559593';wc.lineWidth=1.1;wc.beginPath();wc.moveTo(x,y);wc.quadraticCurveTo(x+8,y-3,x+19,y);wc.stroke();}waves.update();water.diffuseTexture=waves;water.specularPower=80;
  const count=72;
  for(let i=0;i<count;i++){
    const a=i*2*Math.PI/count,b=(i+1)*2*Math.PI/count;
    const p=[pond.x+(pond.rx-.01)*Math.cos(a),1.52,pond.z+(pond.rz-.01)*Math.sin(a)];
    const q=[pond.x+(pond.rx-.01)*Math.cos(b),1.52,pond.z+(pond.rz-.01)*Math.sin(b)];
    rod(p,q,.033,iron);rod([p[0],.72,p[2]],[p[0],1.52,p[2]],.027,iron);
    if(i%3===0){rod([p[0],.80,p[2]],[q[0],1.23,q[2]],.021,iron);rod([p[0],1.23,p[2]],[q[0],.80,q[2]],.021,iron);}
  }
  for(const x of [-3.2,0,3.2]){
    const h=x===0?2.65:1.38;
    oval('fountain-nozzle',{x,z:pond.z},.72,.15,.22,.22,gold);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,path=Array.from({length:12},(_,j)=>{const t=j/11;return new B.Vector3(x+Math.cos(a)*t*.85,.78+h*4*t*(1-t),pond.z+Math.sin(a)*t*.85);});
      add(M.CreateTube('fantasia-water-stream',{path,radius:x===0?.038:.028,tessellation:5},scene),jets,0,0,0);
    }
    rod([x,.80,pond.z],[x,.80+h,pond.z],.055,jets,'fantasia-jet');
  }
  // Raised floral portrait, not a flat billboard. The motif is laid out
  // horticulturally with seasonal coloured flower clusters and hedged edges.
  const colours=['#568040','#244e28','#457739','#e9b94d','#ec9cab','#f4dfc3','#962e48','#fcf6e7','#d85c88','#6e9653'].map(x=>B.Color3.FromHexString(x));
  const bedMat=new B.StandardMaterial('fantasia-flower-colours',scene);bedMat.backFaceCulling=false;bedMat.specularColor.set(.025,.025,.025);
  let positions=[],indices=[],colors=[];
  function vertex(x,y,z,col,light=1){const k=positions.length/3,v=colours[col];positions.push(x,y,z);colors.push(v.r*light,v.g*light,v.b*light,1);return k;}
  function tuft(x,y,z,r,h,d,col){let top=vertex(x,y+h,z,col,1.10),base=vertex(x,y-h,z,col,.70);const n=6;for(let i=0;i<n;i++){const a=2*Math.PI*i/n;let k=vertex(x+r*Math.cos(a),y,z+d*Math.sin(a),col,.87+rand()*.19);let next=i===n-1?top+2:k+1;indices.push(top,k,next,base,next,k);}}
  function bloom(x,y,z,r,col){
    const centre=vertex(x,y+.04,z,3,.95);
    for(let i=0;i<5;i++){const a=i*2*Math.PI/5;
      const k=vertex(x+Math.cos(a-.43)*r*.64,y+.018,z+Math.sin(a-.43)*r*.64,col,.86);
      const tip=vertex(x+Math.cos(a)*r,y+.052,z+Math.sin(a)*r,col,1.10);
      const l=vertex(x+Math.cos(a+.43)*r*.64,y+.018,z+Math.sin(a+.43)*r*.64,col,.92);
      indices.push(centre,k,tip,centre,tip,l);
    }
  }
  function colour(u,v){
    const head=Math.hypot(u/.65,(v-.16)/.57),ear=Math.min(Math.hypot((u-.46)/.29,(v+.38)/.32),Math.hypot((u+.46)/.29,(v+.38)/.32));
    if(ear<1||head<1.02){
      if(head>.86||ear<1&&head>1.0)return 1;
      if(Math.hypot((u-.20)/.15,(v-.045)/.22)<1||Math.hypot((u+.20)/.15,(v-.045)/.22)<1){
        if(Math.hypot((Math.abs(u)-.20)/.062,(v-.11)/.078)<1)return 1;return 7;
      }
      if(Math.hypot(u/.145,(v-.23)/.115)<1)return 1;
      if(Math.abs(v-(.45-.33*u*u))<.055&&Math.abs(u)<.34)return 6;
      return v>.30?5:4;
    }
    return 3;
  }
  function mound(b,isPortrait){
    const rx=b.rx-.15,rz=b.rz-.15;
    oval('flower-bed-wall',b,.31,.54,b.rx,b.rz,stone);oval('flower-bed-coping',b,.59,.15,b.rx+.03,b.rz+.03,rim);
    const rows=20,steps=72,verts=[],inds=[],cols=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<steps;i++){
      const t=j/rows,a=i*2*Math.PI/steps,u=t*Math.cos(a),v=t*Math.sin(a),x=b.x+rx*u,z=b.z+rz*v,y=.66+(isPortrait?.66:.34)*(1-t*t)+(isPortrait?-.16*v:0);
      verts.push(x,y,z);const col=colours[isPortrait?colour(u,v):9];cols.push(col.r*.82,col.g*.82,col.b*.82,1);
    }
    for(let j=0;j<rows;j++)for(let i=0;i<steps;i++){const k=j*steps+i,l=j*steps+(i+1)%steps;inds.push(k,l,k+steps,l,l+steps,k+steps);}
    const o=new B.Mesh(isPortrait?'floral-mickey-mound':'fantasia-floral-mound',scene),data=new B.VertexData();data.positions=verts;data.indices=inds;data.colors=cols;data.normals=[];B.VertexData.ComputeNormals(verts,inds,data.normals);data.applyToMesh(o);o.material=bedMat;o.parent=root;o.isPickable=false;o.receiveShadows=true;
    const N=isPortrait?(compact?900:1400):(compact?180:320);
    for(let j=0;j<N;j++){const a=j*2.39996,r=Math.sqrt((j+.5)/N)*.975,u=r*Math.cos(a),v=r*Math.sin(a),x=b.x+rx*u,z=b.z+rz*v,y=.66+(isPortrait?.66:.34)*(1-r*r)+(isPortrait?-.16*v:0);
      const col=isPortrait?colour(u,v):r>.85?1:r>.69?7:r>.49?8:r>.28?3:4,size=isPortrait?.10+.045*rand():.13+.07*rand();
      tuft(x,y+.055,z,size,.075,size,col);if(col!==1&&col!==2)bloom(x,y+.14,z,size*.66,col);
    }
  }
  mound(floral,true);sideBeds.forEach(b=>mound(b,false));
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
  }
  // One vertex-coloured flower mesh, independent of individual prop count.
  const flowers=new B.Mesh('fantasia-flowers',scene),fd=new B.VertexData();fd.positions=positions;fd.indices=indices;fd.colors=colors;fd.normals=[];B.VertexData.ComputeNormals(positions,indices,fd.normals);fd.applyToMesh(flowers);flowers.material=bedMat;flowers.parent=root;flowers.isPickable=false;flowers.receiveShadows=true;
  for(const [name,parts] of batches){
    // Merge world-aligned parts while preserving final material and transform.
    const batch=B.Mesh.MergeMeshes(parts,true,true);if(!batch)continue;batch.name=name+'-batch';batch.isPickable=false;batch.receiveShadows=name!==water.name&&name!==jets.name;batch.parent=root;
  }
  root.metadata={authored:true,walkablePaths:true,detailPass:2,parterres:parterres.length,pond:pond,floral:floral};return root;
}
