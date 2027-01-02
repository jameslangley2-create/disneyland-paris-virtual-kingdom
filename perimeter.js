import {villageGate,nearVillageGate,villageEnvelopeBlocks} from "./models/disney-village/layout.js?v=1";
import {westDisneyVillageGate} from './models/disney-village/teaser-layout.js?v=1';
// Positions shared by scenery and player movement.
const gateway=84.5, halfGap=13.5, palmX=16.5, palmZ=87.4;
export function atBoundary(x,z,villageOpen=false){
  if(villageOpen&&x>39.45&&(x>40||z>54)){
    return villageEnvelopeBlocks(x,z)||(x<41.8&&!nearVillageGate(x,z));
  }
  const lateral=Math.abs(x);
  return z>141.75 || (z>54&&lateral>39.45) ||
    (lateral>=halfGap-1.25&&Math.abs(z-gateway)<1.25) ||
    Math.hypot(lateral-palmX,z-palmZ)<1.82;
}

export function buildPerimeter(scene,shadows,stone,cream,iron,gold,bark,glass,villageOpen=false,villageClosed=false,westVillageClosed=false){
  const B=BABYLON,V=B.Vector3;
  const batches=new Map(),unit=B.VertexData.CreateBox({size:1});
  // A narrow iron hoop needs fewer segments around its wire than its circumference.
  const ring={positions:[],normals:[],uvs:[],indices:[]};
  const steps=window.matchMedia?.("(pointer: coarse)")?.matches?8:12;
  for(let i=0;i<steps;i++)for(let j=0;j<4;j++){
    const a=i*2*Math.PI/steps,b=j*Math.PI/2,r=.5+.056*Math.cos(b);
    ring.positions.push(r*Math.cos(a),.056*Math.sin(b),r*Math.sin(a));
    ring.normals.push(Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b));
    ring.uvs.push(i/steps,j/4);
    const k=i*4+j,l=i*4+(j+1)%4,n=4*steps;
    ring.indices.push(k,(k+4)%n,l,l,(k+4)%n,(l+4)%n);
  }
  const finial=B.VertexData.CreateCylinder({diameterTop:.03,diameterBottom:1,height:1,tessellation:6});
  const drum=B.VertexData.CreateCylinder({diameter:1,height:1,tessellation:12});
  // Accumulate repeated shapes without creating hundreds of individual scene nodes.
  function piece(mat,source,x,y,z,w,h,d,rotation=B.Quaternion.Identity()){
    if(!batches.has(mat))batches.set(mat,{positions:[],indices:[],normals:[],uvs:[]});
    const data=batches.get(mat),base=data.positions.length/3;
    const rot=B.Matrix.FromQuaternionToRef(rotation,new B.Matrix());
    const src=source.positions;
    for(let i=0;i<src.length;i+=3){
      const p=V.TransformNormal(new V(src[i]*w,src[i+1]*h,src[i+2]*d),rot);
      const n=V.FromArray(source.normals,i);n.set(n.x/w,n.y/h,n.z/d);
      const normal=V.TransformNormal(n,rot).normalize();
      data.positions.push(x+p.x,y+p.y,z+p.z);
      data.normals.push(normal.x,normal.y,normal.z);
      if(mat===stone)data.uvs.push((Math.abs(normal.x)>.7?z+p.z:x+p.x)/6,(y+p.y)/3);
      else data.uvs.push(source.uvs[i/3*2],source.uvs[i/3*2+1]);
    }
    for(const index of source.indices)data.indices.push(base+index);
  }
  function run(x,z,length,vertical){
    function bar(mat,along,y,width,height,depth){
      piece(mat,unit,x+(vertical?0:along),y,z+(vertical?along:0),vertical?depth:width,height,vertical?width:depth);
    }
    bar(stone,0,.86,length,1.72,.89);
    bar(cream,0,.23,length,.36,1.1);
    bar(cream,0,1.76,length,.2,1.14);
    bar(gold,0,1.89,length,.065,1.04);
    for(const y of [2.04,2.78,3.09])bar(iron,0,y,length,.09,.12);
    const count=Math.ceil(length/.68);
    for(let j=0;j<count;j++){
      const u=length*((j+.5)/count-.5);
      const px=x+(vertical?0:u),pz=z+(vertical?u:0);
      bar(iron,u,2.57,.065,1.34,.065);
      if(j%2===0)piece(gold,finial,px,3.29,pz,.165,.28,.165);
      else piece(iron,ring,px,2.415,pz,.49,.49,.49,B.Quaternion.RotationYawPitchRoll(vertical?Math.PI/2:0,Math.PI/2,0));
    }
  }
  function pillar(x,z,entry=false){
    const top=entry?4.15:3.42,w=entry?1.67:1.35;
    piece(cream,unit,x,top/2,z,w,top,w);
    for(const [y,h,extra,m] of [[.36,.65,.3,stone],[.78,.12,.16,gold],[top-.31,.12,.14,gold],[top,.28,.39,cream],[top+.2,.12,.21,iron]]){
      piece(m,unit,x,y,z,w+extra,h,w+extra);
    }
    if(entry){
      piece(iron,drum,x,top+.39,z,.87,.24,.87);
      piece(glass,drum,x,top+.91,z,.73,.85,.73);
      for(let i=0;i<6;i++)piece(iron,unit,x+.38*Math.sin(i*Math.PI/3),top+.91,z+.38*Math.cos(i*Math.PI/3),.06,.89,.06);
      piece(iron,finial,x,top+1.57,z,1.17,.55,1.17);
      piece(gold,finial,x,top+1.95,z,.22,.35,.22);
    }else piece(gold,finial,x,top+.56,z,.55,.6,.55);
  }
  for(const side of [-1,1]){
    if((side===1&&(villageOpen||villageClosed))||(side===-1&&westVillageClosed)){
      const gate=side===1?villageGate:westDisneyVillageGate;
      const lo=55,hi=143,gateLo=gate.z-gate.halfD,gateHi=gate.z+gate.halfD;
      run(side*40.8,(lo+gateLo)/2,gateLo-lo,true);
      run(side*40.8,(gateHi+hi)/2,hi-gateHi,true);
    }else run(side*40.8,99,88,true);
    for(const z of [55,68,gateway,91,114,137,143.5])pillar(side*40.8,z);
    run(side*27.15,gateway,27.3,false);
    pillar(side*halfGap,gateway,true);pillar(side*27,gateway);
    for(const x of [14.8,28])pillar(side*x,143.5);
  }
  run(0,143.5,81.6,false);
  const green=new B.StandardMaterial("palm-leaves",scene);
  green.backFaceCulling=false;green.specularColor.set(.05,.05,.04);
  const positions=[],indices=[],colors=[];
  function point(p,tone){
    positions.push(p.x,p.y,p.z);colors.push(.16*tone,.46*tone,.19*tone,1);
    return positions.length/3-1;
  }
  for(const side of [-1,1]){
    const x=side*palmX,z=palmZ;
    piece(cream,drum,x,.46,z,2.86,.87,2.86);
    piece(gold,drum,x,.91,z,2.97,.14,2.97);
    piece(iron,drum,x,1,z,2.61,.09,2.61);
    for(let i=0;i<20;i++){
      const w=.61-i*.012;
      piece(bark,drum,x,1.19+.31*i,z,w,.32,w);
      piece(stone,drum,x,1.32+.31*i,z,w+.034,.04,w+.034);
    }
    for(let i=0;i<17;i++){
      const angle=2.4*i+side,along=new V(Math.cos(angle),0,Math.sin(angle)),cross=new V(-along.z,0,along.x);
      const lift=2.5+i*.22,drop=5.4-i*.15;
      const spine=t=>new V(x,7.28+lift*t-drop*t*t,z).add(along.scale((3.94-i*.078)*t));
      const start=point(spine(0),.7);
      for(let k=0;k<16;k++){
        const t=k/16,q=spine(t+.0625);
        const width=.64*Math.sin(Math.PI*(t+.05))**.7;
        const mid=point(q,1.18);
        for(const direction of [-1,1]){
          const tip=spine(t+.11).add(cross.scale(direction*width));
          tip.y-=width*.56;
          const outer=point(tip,.72+i*.023);
          const edge=point(tip.add(along.scale(.165)),.86+i*.018);
          const prev=k?mid-5:start;
          indices.push(prev,outer,edge,prev,edge,mid);
        }
      }
    }
  }
  const leaves=new B.Mesh("esplanade-palms",scene),data=new B.VertexData();
  data.positions=positions;data.indices=indices;data.colors=colors;data.normals=[];
  B.VertexData.ComputeNormals(positions,indices,data.normals);data.applyToMesh(leaves);
  leaves.material=green;leaves.isPickable=false;shadows.addShadowCaster(leaves);
  for(const [mat,geometry] of batches){
    const mesh=new B.Mesh("perimeter-"+mat.name,scene);
    Object.assign(new B.VertexData(),geometry).applyToMesh(mesh);
    mesh.material=mat;mesh.receiveShadows=true;mesh.isPickable=false;
    if(mat===cream||mat===iron||mat===stone)shadows.addShadowCaster(mesh);
  }
}
