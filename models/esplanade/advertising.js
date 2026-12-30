// A separate campaign/display module: change this data to run a new park
// advert without touching news, interactions, gameplay or the frame geometry.
import {boxBlocks,localPoint} from "../../park-collision.js?v=2";

export const advertisingCampaigns=Object.freeze({
  fireworksChampion:Object.freeze({
    id:"fireworks-champion-hat",
    poster:new URL("./ads/fireworks-champion-hat.webp",import.meta.url).href,
    pixelWidth:1672,pixelHeight:941,
    header:"PARK SPOTLIGHT",
    footer:"CASTLE FIREWORKS • CHALLENGE",
    label:"Fireworks Champion Hat — five perfect shows in a row",
    ornament:"fireworksHat"
  })
});
export const activeAdvertisingCampaign=advertisingCampaigns.fireworksChampion;
// Separate from the Park News board (27,113) and pin kiosk (27,91).
// The poster's front faces the central walk; its rear is also readable.
export const advertisingBoard=Object.freeze({x:27.3,z:147.0,yaw:0,halfW:7.75,halfD:2.55,top:17.2});
export function advertisingBlocks(x,z,pad=.34){return boxBlocks(advertisingBoard,x,z,pad);}
// Clip the boom BEFORE entering the physical board, then the normal
// third-person radius is restored as the player orbits away. A conservative
// horizontal footprint also covers its cap and decorative base.
export function advertisingCameraRadius(x,z,alpha,beta,desired=20){
  const p=localPoint(advertisingBoard,x,z);
  const d=localPoint(advertisingBoard,x+Math.cos(alpha)*Math.sin(beta),z+Math.sin(alpha)*Math.sin(beta));
  const du=d.u-p.u,dv=d.v-p.v,pad=.10;
  let near=0,far=desired;
  for(const [a,b,half] of [[p.u,du,advertisingBoard.halfW+pad],[p.v,dv,advertisingBoard.halfD+pad]]){
    if(Math.abs(b)<1e-8){if(Math.abs(a)>half)return desired;continue;}
    let t1=(-half-a)/b,t2=(half-a)/b;
    if(t2<t1)[t1,t2]=[t2,t1];
    near=Math.max(near,t1);far=Math.min(far,t2);
    if(far<near)return desired;
  }
  return far>=near&&near<desired?Math.max(.12,near-.07):desired;
}

export function buildAdvertisingBoard(scene,shadows,campaign=activeAdvertisingCampaign){
  const B=BABYLON,M=B.MeshBuilder;
  const root=new B.TransformNode("esplanade-advertising-board",scene);
  root.position.set(advertisingBoard.x,0,advertisingBoard.z);
  root.rotation.y=advertisingBoard.yaw;
  root.metadata={campaignId:campaign.id,label:campaign.label};
  function finish(name,diffuse,specular="#272e31",shine=48){
    const m=new B.StandardMaterial("advert-"+name,scene);
    m.diffuseColor=B.Color3.FromHexString(diffuse);m.specularColor=B.Color3.FromHexString(specular);m.specularPower=shine;return m;
  }
  const navy=finish("navy","#173d4d"),iron=finish("iron","#243b40"),bronze=finish("bronze","#b08c4a","#e3ce93",80),gold=finish("gilt","#e3b95d","#f2d99d",80),stone=finish("limestone","#d9c39c","#544f40",12);
  const batches=new Map();
  function add(mesh,x,y,z,m){
    mesh.position.set(x,y,z);mesh.material=m;mesh.isPickable=false;
    if(!batches.has(m))batches.set(m,[]);batches.get(m).push(mesh);return mesh;
  }
  const box=(name,x,y,z,w,h,d,m)=>add(M.CreateBox(name,{width:w,height:h,depth:d},scene),x,y,z,m);
  const turn=(name,x,y,z,h,b,t,m,n=16)=>add(M.CreateCylinder(name,{height:h,diameterBottom:b,diameterTop:t,tessellation:n},scene),x,y,z,m);
  const globe=(name,x,y,z,r,m)=>add(M.CreateSphere(name,{diameter:r*2,segments:12},scene),x,y,z,m);
  // Vintage roadside billboard: a tall, cross-braced steel structure just
  // outside the northern boundary. The foreground wall stays intact.
  const panelW=13.1,panelH=7.38,centerY=9.07;
  const aspect=campaign.pixelWidth/campaign.pixelHeight;
  const w=Math.min(panelW,panelH*aspect),h=w/aspect;
  function beam(name,a,b,width,depth,material){
    const start=new B.Vector3(...a),end=new B.Vector3(...b),vec=end.subtract(start),p=B.Vector3.Center(start,end);
    const mesh=box(name,p.x,p.y,p.z,width,vec.length(),depth,material);
    mesh.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(B.Vector3.Up(),vec.normalize(),new B.Quaternion());return mesh;
  }
  for(const x of [-6.15,6.15]){
    box("advert-foundation",x,.25,0,1.52,.5,2.20,stone);
    box("advert-post-base",x,.64,0,.92,.28,.91,bronze);
    box("advert-tall-post",x,6.3,0,.64,11.4,.64,iron);
    box("advert-post-highlight",x,6.3,-.345,.10,11.2,.04,bronze);
    box("advert-rear-shoe",x,.19,2.05,1.12,.38,1.0,stone);
    beam("advert-back-brace",[x,.48,2.05],[x,8.0,.24],.38,.38,iron);
    beam("advert-side-brace",[x,.48,2.05],[x,5.05,.24],.14,.14,bronze);
    for(const y of [1.0,4.8,12.9])box("advert-post-collar",x,y,0,.84,.22,.84,gold);
  }
  for(const dir of [-1,1]){
    beam("advert-cross-brace",[dir*5.85,1.1,.12],[-dir*5.85,5.17,.12],.32,.31,iron);
    for(const x of [-6.15,6.15])globe("advert-bolt",x,4.72,dir*.39,.105,gold);
  }
  box("advert-support-rail",0,5.04,0,13.85,.42,.68,iron);
  box("advert-panel",0,centerY,0,13.52,7.80,.48,navy);
  for(const z of [-.29,.29]){
    for(const y of [centerY-panelH/2-.08,centerY+panelH/2+.08])box("advert-gilt-horizontal",0,y,z,13.38,.15,.12,gold);
    for(const x of [-panelW/2-.08,panelW/2+.08])box("advert-gilt-vertical",x,centerY,z,.15,7.68,.12,gold);
  }
  box("advert-cornice",0,13.08,0,13.8,.25,.92,navy);
  box("advert-cornice-gilt",0,13.25,0,13.95,.09,1.1,gold);
  box("advert-bottom-plaque",0,5.03,-.03,7.3,.45,.66,navy);
  box("advert-bottom-plaque-trim",0,4.77,-.03,7.5,.07,.7,gold);
  // Themed campaign ornament: larger-than-life dimensional hat and shaped
  // fireworks bursts escape the rectangular poster, like classic roadside
  // Disney adverts. This geometry is purely decorative, not the wearable.
  if(campaign.ornament==="fireworksHat"){
    const velvet=finish("hat-velvet","#1e225a","#55588a",22),purple=finish("hat-band","#6531b5","#b482f0",45);
    const pink=finish("firework-pink","#e74091","#ffd6ef",65),aqua=finish("firework-aqua","#20c8d4","#daffff",65);
    const hatX=-.9,hatBottom=13.33,hatZ=-.14;
    function lathe(name,profile,material){
      const mesh=M.CreateLathe(name,{shape:profile.map(([r,y])=>new B.Vector3(r,y,0)),tessellation:40,sideOrientation:B.Mesh.DOUBLESIDE,cap:B.Mesh.CAP_ALL},scene);
      return add(mesh,hatX,hatBottom,hatZ,material);
    }
    // Oversized navy crown flares toward the top, with rounded silhouette.
    lathe("advert-hat-crown",[[1.57,.24],[1.56,.45],[1.65,1.03],[1.80,1.82],[1.94,2.57],[1.86,2.86],[1.70,3.02],[0,3.05]],velvet);
    lathe("advert-hat-brim",[[0,.12],[1.8,.09],[2.36,.14],[2.82,.36],[2.90,.48],[2.82,.56],[2.35,.36],[1.65,.25],[0,.25]],velvet);
    lathe("advert-hat-gold-brim",[[2.35,.29],[2.83,.45],[2.95,.51],[2.93,.61],[2.83,.63],[2.36,.40]],gold);
    lathe("advert-hat-band",[[1.59,.38],[1.73,1.36],[1.80,1.39],[1.75,.43],[1.59,.38]],purple);
    function medallion(x,y,z,r){
      const ring=M.CreateTorus("advert-medallion",{diameter:r*2,thickness:.14,tessellation:24},scene);
      add(ring,x,y,z,gold).rotation.x=Math.PI/2;
    }
    function star(name,x,y,z,r,material){
      // Solid gold-edged star cut-out, not a billboard sprite.
      const vertices=[],indices=[],n=10;
      for(const depth of [-.075,.075]){
        vertices.push(0,0,depth);
        for(let i=0;i<n;i++){
          const a=i*Math.PI/5+Math.PI/2,q=i%2?r*.42:r;
          vertices.push(Math.cos(a)*q,Math.sin(a)*q,depth);
        }
      }
      for(let i=0;i<n;i++){const j=(i+1)%n;
        indices.push(0,1+i,1+j,11,12+j,12+i,1+i,12+i,1+j,1+j,12+i,12+j);}
      const normals=[];B.VertexData.ComputeNormals(vertices,indices,normals);
      const v=new B.VertexData();v.positions=vertices;v.indices=indices;v.normals=normals;v.uvs=Array.from({length:vertices.length/3*2},(_,i)=>.5+vertices[3*Math.floor(i/2)+i%2]/Math.max(.01,2*r));
      const mesh=new B.Mesh(name,scene);v.applyToMesh(mesh);mesh.material=material;material.backFaceCulling=false;
      add(mesh,x,y,z,material);
    }
    medallion(hatX,hatBottom+1.15,hatZ-1.83,.55);
    star("advert-gold-star",hatX,hatBottom+1.15,hatZ-1.90,.49,gold);
    function burst(x,y,z,r,col){
      for(let i=0;i<9;i++){
        const angle=i*2*Math.PI/9,dx=Math.cos(angle),dy=Math.sin(angle);
        const path=[.18,.49,.78,1].map((t,j)=>new B.Vector3(x+dx*r*t-dy*.12*r*t*t,y+dy*r*t+dx*.12*r*t*t,z+j*.025));
        add(M.CreateTube("advert-burst-gold",{path,radius:.105,tessellation:8,cap:B.Mesh.CAP_ALL},scene),0,0,0,gold);
        const highlight=path.map(v=>v.add(new B.Vector3(0,0,-.09)));
        add(M.CreateTube("advert-burst-colour",{path:highlight,radius:.067,tessellation:8,cap:B.Mesh.CAP_ALL},scene),0,0,0,col);
      }
      globe("advert-burst-center",x,y,z-.1,.17,gold);
    }
    // Firework cut-outs at both top corners and painted-looking raised
    // emblems on the hat crown, clear of the poster text.
    burst(-5.85,14.28,-.62,1.36,aqua);
    burst(5.52,14.52,-.63,1.72,pink);
    burst(hatX,hatBottom+2.31,hatZ-2.12,.64,pink);
    burst(hatX-1.01,hatBottom+2.05,hatZ-1.92,.42,aqua);
    burst(hatX+1.0,hatBottom+2.10,hatZ-1.91,.40,pink);
    for(const [x,y,r] of [[-7.08,13.24,.42],[-4.58,15.56,.43],[3.72,15.74,.55],[7.01,13.17,.45],[.25,16.75,.37]])star("advert-floating-star",x,y,-.70,r,gold);
  }
  for(const [material,parts] of batches){
    const mesh=B.Mesh.MergeMeshes(parts,true,true);mesh.name="advert-frame-"+material.name;mesh.parent=root;
    mesh.isPickable=false;mesh.receiveShadows=true;shadows?.addShadowCaster(mesh);
  }
  function paper(name,width,height,y,z,texture){
    const m=new B.StandardMaterial(name+"-ink",scene);
    m.disableLighting=true;m.emissiveTexture=texture;
    m.specularColor=B.Color3.Black();m.backFaceCulling=true;
    const p=M.CreatePlane(name,{width,height},scene);p.parent=root;
    p.position.set(0,y,z);p.rotation.y=z<0?0:Math.PI;p.material=m;p.isPickable=false;return p;
  }
  const poster=new B.Texture(campaign.poster,scene,false,true,B.Texture.TRILINEAR_SAMPLINGMODE);
  poster.anisotropicFilteringLevel=4;poster.wrapU=poster.wrapV=B.Texture.CLAMP_ADDRESSMODE;
  // Each side has independent face orientation. No mirrored lettering.
  for(const side of [-1,1])paper("advert-poster-"+(side===-1?"front":"back"),w,h,centerY,side*.37,poster);
  function plaque(name,copy,y,width,height){
    const texture=new B.DynamicTexture("advert-"+name+"-lettering",{width:1024,height:96},scene,true);
    const c=texture.getContext();c.fillStyle="#173d4d";c.fillRect(0,0,1024,96);c.fillStyle="#f3d594";
    c.font="bold 55px Georgia,serif";c.textAlign="center";c.textBaseline="middle";c.fillText(copy,512,50,980);texture.update();
    for(const side of [-1,1])paper("advert-"+name+"-"+side,width,height,y,side*.40,texture);
  }
  plaque("footer",campaign.footer,5.03,7.17,.40);
  return root;
}
