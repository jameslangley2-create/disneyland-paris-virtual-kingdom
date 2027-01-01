import {isLowMemoryScene,compactPosterURL} from "../graphics/low-memory-textures.js?v=1";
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
    label:"Fireworks Champion Hat — 4,800+ points in any five ranked shows",
    goalCaption:"4,800+ POINTS IN FIVE SHOWS",
    goalSubcaption:"ANY FIVE RANKED SHOWS · NOT CONSECUTIVE",
    ornament:"fireworksHat"
  }),
  piratesTreasure:Object.freeze({
    id:"pirates-treasure-room",
    poster:new URL("./ads/pirates-treasure-room.webp?v=roof-portals1",import.meta.url).href,
    pixelWidth:1672,pixelHeight:941,
    header:"PARK SPOTLIGHT",
    footer:"PIRATES TREASURE • DAILY CHALLENGE",
    label:"Pirates Treasure Room — Earn your daily Castle Key at 4,660+ Fireworks points; find the portal upstairs beside the Castle Fireworks staircase",
    ornament:"piratesChest",
    style:"timber"
  })
});
export const activeAdvertisingCampaign=advertisingCampaigns.fireworksChampion;
// Separate from the Park News board (27,113) and pin kiosk (27,91).
// The poster's front faces the central walk; its rear is also readable.
export const advertisingBoard=Object.freeze({x:27.3,z:147.0,yaw:0,halfW:7.75,halfD:2.55,top:17.2});
export const piratesAdvertisingBoard=Object.freeze({x:-27.3,z:147.0,yaw:0,halfW:7.9,halfD:2.75,top:17.7});
export const advertisingPlacements=Object.freeze([
 Object.freeze({placement:advertisingBoard,campaign:advertisingCampaigns.fireworksChampion,name:"esplanade-advertising-board"}),
 Object.freeze({placement:piratesAdvertisingBoard,campaign:advertisingCampaigns.piratesTreasure,name:"esplanade-pirates-advertising-board"})
]);
export function advertisingBlocks(x,z,pad=.34){return advertisingPlacements.some(s=>boxBlocks(s.placement,x,z,pad));}
// Clip the boom BEFORE entering the physical board, then the normal
// third-person radius is restored as the player orbits away. A conservative
// horizontal footprint also covers its cap and decorative base.
export function advertisingCameraRadius(x,z,alpha,beta,desired=20){
  return Math.min(...advertisingPlacements.map(slot=>slotRadius(slot.placement,x,z,alpha,beta,desired)));
}
function slotRadius(placement,x,z,alpha,beta,desired){
  const p=localPoint(placement,x,z);
  const d=localPoint(placement,x+Math.cos(alpha)*Math.sin(beta),z+Math.sin(alpha)*Math.sin(beta));
  const du=d.u-p.u,dv=d.v-p.v,pad=.10;
  let near=0,far=desired;
  for(const [a,b,half] of [[p.u,du,placement.halfW+pad],[p.v,dv,placement.halfD+pad]]){
    if(Math.abs(b)<1e-8){if(Math.abs(a)>half)return desired;continue;}
    let t1=(-half-a)/b,t2=(half-a)/b;
    if(t2<t1)[t1,t2]=[t2,t1];
    near=Math.max(near,t1);far=Math.min(far,t2);
    if(far<near)return desired;
  }
  return far>=near&&near<desired?Math.max(.12,near-.07):desired;
}

export function buildAdvertisingBoard(scene,shadows,campaign=activeAdvertisingCampaign,placement=advertisingBoard,name="esplanade-advertising-board"){
  const B=BABYLON,M=B.MeshBuilder;
  const root=new B.TransformNode(name,scene);
  root.position.set(placement.x,0,placement.z);
  root.rotation.y=placement.yaw;
  root.metadata={campaignId:campaign.id,label:campaign.label};
  function finish(name,diffuse,specular="#272e31",shine=48){
    const m=new B.StandardMaterial("advert-"+name,scene);
    m.diffuseColor=B.Color3.FromHexString(diffuse);m.specularColor=B.Color3.FromHexString(specular);m.specularPower=shine;return m;
  }
  const timber=campaign.style==="timber";
  const navy=finish("navy",timber?"#264e52":"#173d4d"),iron=finish("iron",timber?"#49332a":"#243b40"),bronze=finish("bronze","#b08c4a","#e3ce93",80),gold=finish("gilt","#e3b95d","#f2d99d",80),stone=finish("limestone","#d9c39c","#544f40",12);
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
  if(timber){
    box("pirate-center-foot",0,.26,0,1.58,.52,2.1,stone);
    box("pirate-center-post",0,2.83,0,.68,4.75,.68,iron);
    for(const side of [-1,1])beam("pirate-center-brace",[0,1.02,0],[side*3.28,5.04,0],.35,.38,iron);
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
  if(campaign.ornament==="piratesChest"){
    const wood=finish("pirate-chest-wood","#75432f","#514036",36),woodLight=finish("pirate-chest-panel","#a36140","#8c6b49",38),shadow=finish("pirate-lock-shadow","#382a23"),goldRim=finish("pirate-coin-edge","#f1c66e","#fce3ac",86);
    const plankTex=new B.DynamicTexture("pirate-ad-woodgrain",{width:512,height:256},scene,true);
    const c=plankTex.getContext();c.fillStyle="#98603c";c.fillRect(0,0,512,256);
    for(let k=0;k<13;k++){
      c.fillStyle=k%2?"#875233":"#9f6640";c.fillRect(0,k*20,512,19);
      for(let j=0;j<6;j++){c.strokeStyle=j%2?"#d1a06b60":"#472c2150";c.lineWidth=1;const yy=k*20+2+j*2.5;c.beginPath();c.moveTo(0,yy);c.bezierCurveTo(150,yy+3,310,yy-3,512,yy);c.stroke();}
    }
    plankTex.update();plankTex.wrapU=plankTex.wrapV=B.Texture.WRAP_ADDRESSMODE;wood.diffuseTexture=plankTex;wood.diffuseColor.set(.93,.78,.68);iron.diffuseTexture=plankTex;iron.diffuseColor.set(.56,.38,.28);
    // Ornate open barrel-top chest. All ornament surfaces fit above the main
    // poster, and gold coins spill over the right-hand frame rather than text.
    const cx=3.35,baseY=13.23,cz=-.20,W=5.15,D=2.62,H=1.72;
    box("pirate-popup-chest-bracket",cx,13.18,.26,W-.48,.24,1.55,iron);
    box("pirate-popup-chest-body",cx,baseY+H/2,cz,W,H,D,wood);
    for(let j=0;j<4;j++)box("pirate-popup-mahogany-strake",cx,baseY+.22+j*.43,cz-D/2-.025,W-.34,.38,.07,j%2?woodLight:wood);
    for(const sx of [-1,1]){
      box("pirate-popup-corner-gilding",cx+sx*(W/2-.13),baseY+H/2,cz-D/2-.07,.22,H+.16,.18,gold);
      box("pirate-popup-corner-side",cx+sx*(W/2+.015),baseY+H/2,cz,.10,H+.12,D,gold);
      for(const y of [.22,.8,1.36])globe("pirate-popup-rivet",cx+sx*(W/2-.13),baseY+y,cz-D/2-.18,.10,goldRim);
    }
    for(const y of [.09,H-.08]){
      box("pirate-popup-gold-front-rail",cx,baseY+y,cz-D/2-.08,W+.14,.16,.19,gold);
      box("pirate-popup-gold-back-rail",cx,baseY+y,cz+D/2+.05,W+.14,.16,.13,gold);
    }
    box("pirate-popup-lock-plate",cx,baseY+1.05,cz-D/2-.19,.72,.84,.15,goldRim);
    globe("pirate-popup-keyhole-round",cx,baseY+1.16,cz-D/2-.29,.14,shadow);
    box("pirate-popup-keyhole-slot",cx,baseY+.99,cz-D/2-.30,.13,.29,.04,shadow);
    function bentLid(name,x0,x1,a0,a1,r,mat,steps){
      const pos=[],indices=[],uv=[],normals=[],tilt=.91,hingeY=baseY+H,hingeZ=cz+D/2;
      for(let j=0;j<=steps;j++){
        const a=a0+(a1-a0)*j/steps;
        const by=r*Math.sin(a),bz=-D/2-r*Math.cos(a);
        const yy=hingeY+by*Math.cos(tilt)-bz*Math.sin(tilt),zz=hingeZ+by*Math.sin(tilt)+bz*Math.cos(tilt);
        for(const x of [x0,x1]){pos.push(cx+x,yy,zz);uv.push((x-x0)/(x1-x0),j/steps);}
        if(j<steps){const k=j*2;indices.push(k,k+1,k+2,k+1,k+3,k+2);}
      }
      B.VertexData.ComputeNormals(pos,indices,normals);const data=new B.VertexData();data.positions=pos;data.indices=indices;data.normals=normals;data.uvs=uv;
      const mesh=new B.Mesh(name,scene);data.applyToMesh(mesh);mat.backFaceCulling=false;return add(mesh,0,0,0,mat);
    }
    for(let j=0;j<11;j++)bentLid("pirate-popup-curved-lid",-W/2,W/2,j*Math.PI/11+.006,(j+1)*Math.PI/11-.006,D/2,j%2?wood:woodLight,4);
    for(const x of [-W/2+.14,0,W/2-.14]){
      bentLid("pirate-popup-brass-lid-band",x-.14,x+.14,0,Math.PI,D/2+.055,gold,24);
      bentLid("pirate-popup-inner-brass-band",x-.11,x+.11,0,Math.PI,D/2-.067,goldRim,24);
    }
    const lipY=baseY+H+D*Math.sin(.91),lipZ=cz+D/2-D*Math.cos(.91);
    box("pirate-popup-gilded-lid-lip",cx,lipY,lipZ,W+.12,.19,.22,goldRim).rotation.x=.91;
    for(const x of [-W/2+.14,0,W/2-.14])globe("pirate-popup-lid-rivet",cx+x,lipY-.14,lipZ-.13,.12,gold);

    // Lid caps join front to rear; these prevent hollow-looking side gaps.
    for(const s of [-1,1]){
      const v=[],idx=[],uv=[],norm=[],tilt=.91,hy=baseY+H,hz=cz+D/2;
      function pv(a,r){const by=r*Math.sin(a),bz=-D/2-r*Math.cos(a);return[cx+s*W/2,hy+by*Math.cos(tilt)-bz*Math.sin(tilt),hz+by*Math.sin(tilt)+bz*Math.cos(tilt)];}
      v.push(...pv(0,0));uv.push(.5,.5);
      for(let j=0;j<=24;j++){const a=j*Math.PI/24;v.push(...pv(a,D/2));uv.push(.5+.5*Math.cos(a),.5+.5*Math.sin(a));if(j>0)idx.push(0,j,j+1);}
      B.VertexData.ComputeNormals(v,idx,norm);const d=new B.VertexData();d.positions=v;d.indices=idx;d.normals=norm;d.uvs=uv;const mesh=new B.Mesh("pirate-popup-lid-side",scene);d.applyToMesh(mesh);add(mesh,0,0,0,wood);
    }
    // Gold coin piles are actual dimensional discs with embossed rims.
    function coin(x,y,z,r,angle=0,tilt=0){
      const coin=turn("pirate-popup-gold-coin",x,y,z,.10,r*2,r*2,gold,20);
      coin.rotation.set(Math.PI/2+tilt,angle,0);
      const rim=M.CreateTorus("pirate-popup-coin-rim",{diameter:r*1.58,thickness:.043,tessellation:20},scene);
      add(rim,x,y,z-.057,goldRim).rotation.set(Math.PI/2+tilt,angle,0);
    }
    for(let i=0;i<26;i++){
      const t=i/25,a=i*2.399,xx=cx+(t-.5)*4.55,zz=cz-.84+.45*Math.sin(a);
      coin(xx,baseY+H+.09+.16*Math.sin(a),zz,.28+.055*Math.cos(a),Math.sin(a)*.55,Math.PI*.40+Math.cos(a)*.30);
    }
    for(let i=0;i<11;i++){
      const t=i/10,xx=cx+(t-.5)*4.68;
      coin(xx,baseY+H+.27+.10*Math.sin(i*2.31),cz-D/2+.06,.29+.05*Math.sin(i*1.6),Math.sin(i)*.4,.16+Math.cos(i)*.21);
    }
    for(let i=0;i<14;i++){
      const t=i/13,x=6.1+1.03*Math.sin(t*Math.PI/2),y=baseY+H+.4-t*3.2,z=-1.72;
      coin(x+.10*Math.sin(i*2),y,z,.27+.06*Math.sin(i*1.3),Math.sin(i)*.55,Math.sin(i*.85)*.27);
    }
    // A big Castle Key, formed by three interlocking circular bow loops,
    // a turned shaft and sculpted gold teeth, mounted diagonally above left.
    function ring(x,y,z,diameter,thickness,mat){
      const m=M.CreateTorus("pirate-popup-key-ring",{diameter,thickness,tessellation:36},scene);
      add(m,x,y,z,mat).rotation.x=Math.PI/2;
    }
    const kx=-5.68,ky=14.43,kz=-.88;
    beam("pirate-key-mount",[-5.75,13.25,.22],[-5.68,14.1,-.72],.20,.20,iron);
    beam("pirate-key-mount",[-2.2,13.25,.10],[-2.2,14.94,-.70],.16,.18,iron);
    for(const [dx,dy,d] of [[0,.72,1.68],[-.60,-.26,1.47],[.60,-.26,1.47]]){
      ring(kx+dx,ky+dy,kz,d,.30,gold);
      ring(kx+dx,ky+dy,kz-.12,d-.11,.09,goldRim);
    }
    globe("pirate-key-bow-junction",kx+.73,ky-.08,kz,.34,gold);
    beam("pirate-key-main-shaft",[kx+.78,ky-.06,kz],[-.43,15.28,kz],.42,.43,gold);
    beam("pirate-key-shaft-highlight",[kx+.86,ky+.07,kz-.18],[-.48,15.39,kz-.18],.09,.12,goldRim);
    for(const [x,y,d] of [[-4.38,14.72,.61],[-4.06,14.77,.53],[-.50,15.28,.53]]){
      const collar=turn("pirate-key-collar",x,y,kz,.24,d,d,goldRim,16);collar.rotation.z=Math.PI/2-.145;
    }
    box("pirate-key-bit",-.91,14.92,kz,.79,.59,.40,gold).rotation.z=.14;
    box("pirate-key-teeth",-1.14,14.54,kz,.33,.32,.37,goldRim).rotation.z=.14;
    box("pirate-key-teeth",-.63,14.60,kz,.31,.39,.37,goldRim).rotation.z=.14;
    // A small nautical compass medallion finishes the lower-right border.
    const disc=turn("pirate-ad-compass-medallion",6.45,5.71,-.48,.13,.92,.92,bronze,32);disc.rotation.x=Math.PI/2;
    ring(6.45,5.71,-.61,.84,.095,goldRim);
    for(const a of [0,Math.PI/2,Math.PI,3*Math.PI/2]){const tip=box("pirate-ad-compass-point",6.45+.18*Math.cos(a),5.71+.18*Math.sin(a),-.68,.30,.06,.042,goldRim);tip.rotation.z=a;}
  }
  for(const [material,parts] of batches){
    const mesh=B.Mesh.MergeMeshes(parts,true,true);mesh.name="advert-frame-"+material.name;mesh.parent=root;
    mesh.isPickable=false;mesh.receiveShadows=true;shadows?.addShadowCaster(mesh);
  }
  function paper(name,width,height,y,z,texture){
    const m=new B.StandardMaterial(name+"-ink",scene);
    m.disableLighting=true;m.emissiveTexture=texture;
    m.specularColor=B.Color3.Black();m.backFaceCulling=true;
    const p=M.CreatePlane(campaign.ornament==="piratesChest"?"pirates-"+name:name,{width,height},scene);p.parent=root;
    p.position.set(0,y,z);p.rotation.y=z<0?0:Math.PI;p.material=m;p.isPickable=false;return p;
  }
  const low=isLowMemoryScene(scene),poster=new B.Texture(compactPosterURL(campaign.poster,scene),scene,low,true,low?B.Texture.BILINEAR_SAMPLINGMODE:B.Texture.TRILINEAR_SAMPLINGMODE);
  poster.anisotropicFilteringLevel=low?1:4;poster.wrapU=poster.wrapV=B.Texture.CLAMP_ADDRESSMODE;
  // Each side has independent face orientation. No mirrored lettering.
  for(const side of [-1,1])paper("advert-poster-"+(side===-1?"front":"back"),w,h,centerY,side*.37,poster);
  function plaque(name,copy,y,width,height){
    const texture=new B.DynamicTexture("advert-"+name+"-lettering",{width:1024,height:96},scene,true);
    const c=texture.getContext();c.fillStyle="#173d4d";c.fillRect(0,0,1024,96);c.fillStyle="#f3d594";
    c.font="bold 55px Georgia,serif";c.textAlign="center";c.textBaseline="middle";c.fillText(copy,512,50,980);texture.update();
    for(const side of [-1,1])paper("advert-"+name+"-"+side,width,height,y,side*.40,texture);
  }
  // A separately authored lettering plaque covers the obsolete subtitle
  // on the existing Fireworks poster. Its two-sided placement preserves the
  // actual hat artwork, avoids an extra full-resolution texture and leaves
  // the title and both models unobstructed.
  if(campaign.goalCaption){
    const tw=low?512:1024,th=low?64:128;
    const caption=new B.DynamicTexture("advert-champion-qualifying-score",{width:tw,height:th},scene,!low);
    const c=caption.getContext(),k=tw/1024;
    c.fillStyle="#101d37";c.fillRect(0,0,tw,th);
    c.strokeStyle="#bc8c48";c.lineWidth=2*k;c.strokeRect(4*k,4*k,tw-8*k,th-8*k);
    c.textAlign="center";c.textBaseline="middle";c.fillStyle="#f6cf7c";
    c.font="bold "+(54*k)+"px Georgia,serif";c.fillText(campaign.goalCaption,tw/2,th*.38,tw-40*k);
    c.fillStyle="#f4e2b1";c.font="bold "+(27*k)+"px Georgia,serif";c.fillText(campaign.goalSubcaption,tw/2,th*.76,tw-42*k);
    caption.update();caption.wrapU=caption.wrapV=B.Texture.CLAMP_ADDRESSMODE;
    const captionY=centerY+h*(.5-123/941);
    for(const side of [-1,1])paper("advert-champion-goal-"+side,w*.68,h*72/941,captionY,side*.415,caption);
  }
  plaque("footer",campaign.footer,5.03,7.17,.40);
  return root;
}

// Each campaign is independently recoverable; a failed second poster must
// not prevent the first from rendering.
export function buildAdvertisingBoards(scene,shadows){
  const boards=[];for(const slot of advertisingPlacements){try{boards.push(buildAdvertisingBoard(scene,shadows,slot.campaign,slot.placement,slot.name));}catch(error){scene.getTransformNodeByName(slot.name)?.dispose(false,true);console.warn("Park campaign unavailable",slot.campaign.id,error);}}
  return boards.length?boards:null;
}
