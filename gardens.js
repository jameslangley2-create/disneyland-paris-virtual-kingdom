import {beds,blossom} from "./models/esplanade/court.js";
import {hubBenches,gardenBoxes} from "./park-collision.js?v=newsrear1";

// Local, seeded planting. Batch by garden section so off-screen beds can be culled.
export function buildGardens(scene,shadows,iron,brass,wood,stone){
  const B=BABYLON,M=B.MeshBuilder,V=B.Vector3,tau=Math.PI*2;
  const compact=window.matchMedia?.("(pointer: coarse)")?.matches;
  let seed=793;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const leaf=new B.StandardMaterial("garden-colour",scene);
  leaf.backFaceCulling=false;leaf.specularColor=new B.Color3(.045,.05,.035);
  const palette=["#234c39","#34623d","#497642","#71934d","#8da65c","#ee6383","#ad305d","#ffdc85","#fff5db","#74523b","#4c372e","#6e4499","#c186d8","#cf3358","#f290a6","#fff0df"].map(c=>B.Color3.FromHexString(c));
  const batches=new Map();
  function part(mesh,material,x,y,z,name){
    mesh.position.set(x,y,z);mesh.material=material;
    if(!batches.has(name))batches.set(name,[]);
    batches.get(name).push(mesh);
    return mesh;
  }
  function box(name,m,x,y,z,w,h,d){
    return part(M.CreateBox(name,{width:w,height:h,depth:d},scene),m,x,y,z,name);
  }
  function stem(a,b,r,end=r){
    const diff=b.subtract(a),mid=V.Center(a,b);
    const mesh=part(M.CreateCylinder("branch",{height:diff.length(),diameterBottom:r*2,diameterTop:end*2,tessellation:8},scene),wood,mid.x,mid.y,mid.z,"garden-bark");
    mesh.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(V.Up(),diff.normalize(),new B.Quaternion());
  }
  let positions=[],indices=[],colors=[];
  function vertex(x,y,z,index,light=1){
    const c=palette[index];positions.push(x,y,z);colors.push(c.r*light,c.g*light,c.b*light,1);
    return positions.length/3-1;
  }
  function tuft(x,y,z,r,h,d,tone){
    const top=vertex(x,y+h,z,tone,1.16),bottom=vertex(x,y-h,z,tone,.58);
    for(let i=0;i<7;i++){
      const a=tau*i/7,scale=.86+.24*random();
      const j=vertex(x+r*Math.cos(a)*scale,y+h*(random()-.5)*.48,z+d*Math.sin(a)*scale,tone,.83+.18*random());
      const next=i===6?top+2:j+1;
      indices.push(top,j,next,bottom,next,j);
    }
  }
  // Rounded, irregular leaf masses with three latitude rings. Mature plane
  // trees have overlapping rounded crowns rather than pointed solid blocks.
  // Vertices are shared, so computed normals smooth the light across each lobe.
  function canopy(x,y,z,r,h,d,tone){
    const n=compact?8:10,base=positions.length/3,top=vertex(x,y+h,z,tone,1.07);
    const profiles=[[.59,.72,1.03],[1,0,.91],[.68,-.64,.74]];
    for(let j=0;j<profiles.length;j++){
      const [radius,height,light]=profiles[j];
      for(let i=0;i<n;i++){
        const a=tau*i/n+j*.12,variation=.88+.24*random();
        vertex(x+r*radius*Math.cos(a)*variation,y+h*(height+.13*(random()-.5)),z+d*radius*Math.sin(a)*variation,tone,light*(.92+.16*random()));
      }
    }
    const bottom=vertex(x,y-h,z,tone,.64);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      indices.push(top,base+1+i,base+1+j);
      for(let k=0;k<2;k++){
        const a=base+1+k*n+i,b=base+1+k*n+j,c=base+1+(k+1)*n+i,e=base+1+(k+1)*n+j;
        indices.push(a,c,b,b,c,e);
      }
      indices.push(bottom,base+1+2*n+j,base+1+2*n+i);
    }
  }
  // A folded leaf catches the light with two triangles per outer spray.
  function spray(x,y,z,tone,angle){
    const c=Math.cos(angle),s=Math.sin(angle);
    const i=vertex(x-.35*c,y-.18,z-.35*s,tone,.64);
    vertex(x+.31*s,y,z-.31*c,tone,.94);
    vertex(x+.51*c,y+.23,z+.51*s,tone,1.1);
    vertex(x-.31*s,y,z+.31*c,tone,.91);
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  function flower(x,y,z,tone){
    const r=.12+.08*random();
    spray(x,y-.19,z,2,x*z);
    for(let i=0;i<5;i++){
      const a=tau*i/5,c=Math.cos(a),s=Math.sin(a);
      const j=vertex(x,y,z,tone,.66);
      vertex(x+(c*.72+s*.52)*r,y+.067,z+(s*.72-c*.52)*r,tone);
      vertex(x+c*r,y+.11*random(),z+s*r,tone,1.09);
      vertex(x+(c*.72-s*.52)*r,y+.067,z+(s*.72+c*.52)*r,tone);
      indices.push(j,j+1,j+2,j,j+2,j+3);
    }
    const i=vertex(x-.06,y+.041,z,7);
    vertex(x,y+.055,z-.06,7);vertex(x+.06,y+.041,z,7);vertex(x,y+.055,z+.06,7);
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  function flush(label){
    const mesh=new B.Mesh("garden-"+label,scene),data=new B.VertexData();
    data.positions=positions;data.indices=indices;data.colors=colors;data.normals=[];
    B.VertexData.ComputeNormals(positions,indices,data.normals);
    data.applyToMesh(mesh);mesh.material=leaf;mesh.isPickable=false;mesh.receiveShadows=true;
    if(label.startsWith("crown"))shadows.addShadowCaster(mesh);
    positions=[];indices=[];colors=[];
  }
  function tree(x,z,blossom=false){
    const fork=new V(x+.16,3.42+random()*.55,z-.09);
    stem(new V(x,.65,z),fork,.39,.24);
    for(let i=0;i<8;i++){
      const a=i*2.4,reach=i===7?.18:1.5+random()*.75;
      const tip=fork.add(new V(Math.cos(a)*reach,1.31+i*.28,Math.sin(a)*reach));
      const bend=V.Lerp(fork,tip,.52);bend.y-=.29;
      stem(fork,bend,.15,.11);stem(bend,tip,.11,.055);
      for(let j=0;j<6;j++){
        const theta=j*tau/6;
        const cx=tip.x+.78*Math.cos(theta),cz=tip.z+.78*Math.sin(theta),cy=tip.y+random()*.96;
        canopy(cx,cy,cz,1.18,1.03,1.15,blossom?i<3?13:14:i<3?1:2);
        for(let k=0;k<(compact?8:17);k++){
          const t=random()*tau,v=random()*2-1,w=Math.sqrt(1-v*v);
          spray(cx+w*Math.cos(t),cy+v,cz+w*Math.sin(t),blossom?v<0?13:14+Math.floor(random()*2):v<0?1:2+Math.floor(random()*3),t);
        }
      }
    }
    flush("crown-"+x+"-"+z);
  }
  function bed(x,z,w,d,withTree=false){
    const name=withTree?"hub-planter":"hub-perimeter-flower-planter";
    box(name,stone,x,.38,z,w,.66,d);
    box("garden-coping",stone,x,.73,z,w+.14,.14,d+.14);
    box("garden-soil",wood,x,.82,z,w-.24,.08,d-.24);
    for(let a=-w/2+.55;a<w/2-.24;a+=.58)for(let b=-d/2+.55;b<d/2-.24;b+=.58){
      const edge=Math.min(w/2-Math.abs(a),d/2-Math.abs(b));
      const h=edge>.92?.56:.31;
      tuft(x+a,.94+h*.43,z+b,.59,h,.57,1+Math.floor(random()*2));
      if(edge<.93){
        for(let k=0;k<(compact?2:3);k++)flower(x+a+random()*.38-.19,1.27+random()*.18,z+b+random()*.38-.19,[5,6,8,7][Math.floor(random()*4)]);
      }else tuft(x+a,1.59,z+b,.48,.24,.49,2);
    }
    flush("border-"+x+"-"+z);
    if(withTree)tree(x,z);
  }
  for(const b of gardenBoxes)bed(b.x,b.z,b.w,b.d,!!b.tree);
  // Low curved walls, tightly planted edges and a clipped bay at each end.
  const rim=new B.StandardMaterial("parterre-stone",scene);
  rim.diffuseColor=B.Color3.FromHexString("#f7dbb5");
  rim.specularColor=new B.Color3(.065,.059,.053);
  const panel=new B.StandardMaterial("parterre-panel",scene);
  panel.diffuseColor=B.Color3.FromHexString("#b56050");
  for(const b of beds){
    const {x,z,angle,rx,rz}=b,c=Math.cos(angle),s=Math.sin(angle);
    function oval(y,h,margin,material){
      const mesh=part(M.CreateCylinder("coping",{height:h,diameter:2,tessellation:48},scene),
        material,x,y,z,"parterre-"+material.name);
      mesh.rotation.y=-angle;mesh.scaling.set(rx+margin,1,rz+margin);
    }
    oval(.14,.19,.04,rim);oval(.436,.44,-.04,panel);
    oval(.613,.044,.003,brass);oval(.696,.13,.045,rim);oval(.77,.04,-.114,wood);
    for(const [radial,count,tone] of [[.89,67,5],[.66,49,8],[.39,32,11],[.12,13,13]]){
      for(let i=0;i<count;i++){
        const a=tau*i/count;
        const u=(rx-.24)*Math.cos(a)*radial,v=(rz-.2)*Math.sin(a)*radial;
        const px=x+c*u-s*v,pz=z+s*u+c*v,y=1.31-.41*radial+.08*random();
        tuft(px,y,pz,.396,.276,.384,1+Math.floor(3*random()));
        for(let j=0;j<(compact?1:2);j++){
          flower(px+random()*.24-.12,y+.248+random()*.16,pz+random()*.23-.115,
            tone===8?8:tone+Math.floor(2*random()));
        }
      }
    }
    for(const offset of [-2.83,2.83]){
      const px=x+offset*c,pz=z+offset*s;
      stem(new V(px,1,pz),new V(px,2.31,pz),.107,.069);
      for(const [y,r] of [[1.66,.725],[2.51,.508]]){
        tuft(px,y,pz,r,r,r,2);
        for(let k=0;k<(compact?42:73);k++){
          const v=2*random()-1,a=k*2.39996,w=Math.sqrt(1-v*v);
          tuft(px+r*w*Math.cos(a),y+r*v,pz+r*w*Math.sin(a),.178,.154,.168,v<-.18?1:v<.26?2:3);
        }
      }
    }
    flush("parterre-"+x+"-"+z);
  }
  // Blossom canopies frame the approach without filling the centre walk.
  for(const side of [-1,1]){
    bed(side*blossom.x,blossom.z,2*blossom.r,2*blossom.r);
    tree(side*blossom.x,blossom.z,true);
  }
  // Small flowering boxes under the two Guest Services windows.
  for(const side of [-1,1]){
    for(let i=0;i<16;i++){
      const x=-21.30+.08*Math.sin(i*5),z=113+5.42*side+(i-7.5)*.168;
      tuft(x,1.38,z,.245,.18,.244,2);
      flower(x+.05,1.54+.072*Math.cos(i),z,i%3===0?8:5);
    }
  }
  flush("window-boxes");
  // Inward-facing slatted benches with iron end frames and brass scrolls.
  for(const {x,z,yaw:facing,height} of hubBenches){
    const c=Math.cos(facing),s=Math.sin(facing);
    function benchPiece(name,m,u,y,v,w,h,d){
      const part=box(name,m,x+u*c+v*s,y,z-u*s+v*c,w,h,d);
      part.rotation.y=facing;return part;
    }
    for(let i=0;i<5;i++)benchPiece("hub-bench-seat",wood,0,height-.065,(i-2)*.25,5,.13,.207);
    for(let i=0;i<4;i++)benchPiece("hub-bench-back",wood,0,1.22+i*.29,-.58-i*.055,5,.24,.12);
    for(const side of [-1,1]){
      const u=side*2.12;
      for(const v of [-.46,.46])benchPiece("garden-iron",iron,u,.48,v,.13,.87,.155);
      benchPiece("garden-iron",iron,u,.79,0,.19,.12,1.35);
      benchPiece("garden-iron",iron,u,1.49,-.73,.12,1.53,.14).rotation.x=-.18;
      benchPiece("garden-iron",iron,u,1.5,-.09,.16,.11,1.12);
      const scroll=part(M.CreateTorus("armrest",{diameter:.51,thickness:.086,tessellation:16},scene),iron,x+u*c+.24*s,1.23,z-u*s+.24*c,"garden-iron");
      scroll.rotationQuaternion=B.Quaternion.RotationYawPitchRoll(facing,0,Math.PI/2);
      benchPiece("garden-brass",brass,u,1.57,-.09,.18,.042,1.14);
    }
  }
  for(const [name,parts] of batches){
    const merged=B.Mesh.MergeMeshes(parts,true,true);
    merged.name=name;merged.isPickable=false;merged.receiveShadows=true;
    if(name==="garden-iron"||name==="garden-bark")shadows.addShadowCaster(merged);
  }
}
