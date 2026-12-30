// Original safari cast uniform tailored to the existing cartoon avatar rig.
// Short sleeve/bare-arm and knee-length skin/short geometry retains the
// original bend weights and all normal wave poses; no guest apparel or
// global wardrobe/equipment is modified.
export function safariCastLook(def){
 const shorts=def.id!=="louis",hat=def.id==="arthur"?"safari":"none";
 return {gender:def.gender,face:"oval",skin:def.skin,hair:def.hair,hairStyle:def.id==="mara"?"ponytail":def.hairStyle,eyes:def.eyes,build:"average",eyeShape:"almond",eyeSize:"medium",brows:"natural",nose:"classic",earrings:"none",freckles:"none",beard:"none",hat,glasses:"none",outfitStyle:"letter",outfit:"#bfa878",bottoms:shorts?"shorts":"cargo trousers",trousers:"#a88d5d",shoes:"boots"};
}
export function applySafariUniform(scene,parts,def){
 if(!parts?.torsoRig||!parts.torso)return parts;
 const B=BABYLON,V=B.Vector3,parent=parts.torsoRig,shorts=def.id!=="louis";
 const label="safari-uniform-"+def.id;
 const mat=(n,h,s=.035)=>{const m=new B.StandardMaterial(label+"-"+n,scene);m.diffuseColor=B.Color3.FromHexString(h);m.specularColor.set(s,s,s);m.specularPower=42;m.backFaceCulling=false;m.twoSidedLighting=true;return m;};
 const khaki=mat("khaki-shirt","#c7b084"),flap=mat("khaki-flaps","#bca474"),stitch=mat("ochre-stitch","#9b845d"),cargo=mat("khaki-shorts","#b59b6e"),cargoEdge=mat("cargo-pocket-edge","#a28b60"),belt=mat("dark-leather","#332921",.055),button=mat("horn-buttons","#786447",.09),metal=mat("brass-buckle","#b69858",.34),enamel=mat("oval-name-badge","#f3e5bd",.16),letterInk=mat("badge-mark","#554338"),socks=mat("dark-socks","#514a3e"),sockEdge=mat("sock-edge","#786b54");
 if(parts.materials.coat.diffuseTexture){khaki.diffuseTexture=parts.materials.coat.diffuseTexture;flap.diffuseTexture=parts.materials.coat.diffuseTexture;}
 if(parts.materials.pants.diffuseTexture){cargo.diffuseTexture=parts.materials.pants.diffuseTexture;cargoEdge.diffuseTexture=parts.materials.pants.diffuseTexture;}
 function add(mesh,material,par,x=0,y=0,z=0){mesh.parent=par;mesh.position.set(x,y,z);mesh.material=material;mesh.isPickable=false;parts.meshes.push(mesh);return mesh;}
 function box(n,x,y,z,w,h,d,m,par=parent){return add(B.MeshBuilder.CreateBox(label+"-"+n,{width:w,height:h,depth:d},scene),m,par,x,y,z);}
 function ball(n,x,y,z,w,h,d,m,par=parent){const q=add(B.MeshBuilder.CreateSphere(label+"-"+n,{diameter:1,segments:12},scene),m,par,x,y,z);q.scaling.set(w,h,d);return q;}
 function mesh(n,p,idx,uv,m,par=parent){const norm=[];B.VertexData.ComputeNormals(p,idx,norm);if(par===parent&&n!=="tucked-waist-belt")for(let i=0;i<norm.length;i+=3){if(norm[i+2]<0){norm[i]*=-1;norm[i+1]*=-1;norm[i+2]*=-1;}}const v=new B.VertexData();v.positions=p;v.indices=idx;v.uvs=uv;v.normals=norm;const q=new B.Mesh(label+"-"+n,scene);v.applyToMesh(q);return add(q,m,par);}
 const samplePos=parts.torso.getVerticesData(B.VertexBuffer.PositionKind),sampleInd=parts.torso.getIndices();
 // Project seams and patches onto the actual fitted cartoon torso surface,
 // not flat floating plates. Dense scan is performed once at construction.
 function depth(x,y,offset=.01){
   let z=-Infinity;
   for(let i=0;i<sampleInd.length;i+=3){
    const a=sampleInd[i]*3,b=sampleInd[i+1]*3,c=sampleInd[i+2]*3;
    const ax=samplePos[a],ay=samplePos[a+1],bx=samplePos[b],by=samplePos[b+1],cx=samplePos[c],cy=samplePos[c+1];
    if(x<Math.min(ax,bx,cx)-1e-5||x>Math.max(ax,bx,cx)+1e-5||y<Math.min(ay,by,cy)-1e-5||y>Math.max(ay,by,cy)+1e-5)continue;
    const u=bx-ax,v=cx-ax,r=by-ay,s=cy-ay,det=u*s-v*r;if(Math.abs(det)<1e-9)continue;
    const l=((x-ax)*s-(y-ay)*v)/det,h=((y-ay)*u-(x-ax)*r)/det;
    if(l>=-.0001&&h>=-.0001&&l+h<=1.0001)z=Math.max(z,samplePos[a+2]+(samplePos[b+2]-samplePos[a+2])*l+(samplePos[c+2]-samplePos[a+2])*h);
   }
   if(!Number.isFinite(z))z=.20*Math.sqrt(Math.max(.06,1-(x/.40)**2));
   return z+offset;
 }
 function patch(n,cx,cy,w,h,m,offset=.017,bulge=.005){
   const p=[],uv=[],idx=[],rows=8,cols=8;
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){const u=i/cols,v=j/rows,x=cx+(u-.5)*w*(.96+.04*Math.sin(Math.PI*v)),y=cy+(v-.5)*h;
    p.push(x,y,depth(x,y,offset+bulge*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)));uv.push(u,v);if(j<rows&&i<cols){const k=j*(cols+1)+i;idx.push(k,k+1,k+cols+1,k+1,k+cols+2,k+cols+1);}}
   return mesh(n,p,idx,uv,m);
 }
 function polygon(n,coords,m,offset=.02){const p=[],uv=[],idx=[],center=coords.reduce((o,q)=>[o[0]+q[0]/coords.length,o[1]+q[1]/coords.length],[0,0]);p.push(...center,depth(center[0],center[1],offset+.008));uv.push(.5,.5);
   for(const [x,y] of coords){p.push(x,y,depth(x,y,offset));uv.push((x-center[0])/.3+.5,(y-center[1])/.3+.5);}
   for(let i=0;i<coords.length;i++)idx.push(0,i+1,(i+1)%coords.length+1);return mesh(n,p,idx,uv,m);
 }
 function ring(n,rows,m,par){const p=[],idx=[],uv=[],sides=32;
  for(let j=0;j<rows.length;j++){const [y,rx,rz,xx=0,zz=0]=rows[j];for(let i=0;i<=sides;i++){let a=i*Math.PI*2/sides;p.push(xx+rx*Math.sin(a),y,zz+rz*Math.cos(a));uv.push(i/sides,j/(rows.length-1));if(i&&j){const k=j*(sides+1)+i;idx.push(k-sides-2,k-sides-1,k-1,k-sides-1,k,k-1);}}}return mesh(n,p,idx,uv,m,par);
 }
 // Retain the actual bare arm and short sleeve binding from the guest rig,
 // but remove its ringer tee identifiers and all original jacket detailing.
 for(const q of parts.meshes){
   if(/^avatar-(monogram|ringer|shirt-inset|linen-collar|folded-lapel|lapel-piping|brass-button|pocket-|jacket-side|jacket-hem|cuff|classic-pocket|shirt-tail)/.test(q.name))q.setEnabled(false);
   if(/^avatar-(tailored-jacket|tee-sleeve)$/.test(q.name))q.material=khaki;
   if(q.name==="avatar-tee-trim")q.material=flap;
   if(q.name==="avatar-shorts"||q.name==="avatar-trouser-hips"||!shorts&&q.name==="avatar-thigh")q.material=cargo;
   if(/^avatar-(cargo-pocket|cargo-flap)$/.test(q.name))q.material=cargoEdge;
   if(/^avatar-(shoe-upper-boots|shoe-sole|boot-|toe-|rubber-foxing)/.test(q.name)&&q.isEnabled())q.material=belt;
 }
 parts.torso.material=khaki;
 // Folded collar, central placket with horn buttons and a pair of proper
 // box-pleat chest pockets with pointed buttoned flaps.
 patch("button-placket",0,1.80,.074,.78,flap,.018,.003);
 for(const y of [1.43,1.55,1.67,1.79,1.91,2.03,2.15])ball("shirt-button",.010,y,depth(.010,y,.036),.027,.028,.014,button);
 for(const s of [-1,1]){
   polygon("pointed-folded-collar",[[s*.035,2.28],[s*.145,2.307],[s*.258,2.20],[s*.135,2.109],[s*.072,2.196]],flap,.018);
   const px=s*.192,py=1.925;
   patch("box-pleat-chest-pocket",px,py,.167,.190,khaki,.018,.013);
   patch("pocket-center-pleat",px,py-.013,.028,.134,flap,.031,.004);
   polygon("pointed-flap",[[px-.088,py+.102],[px+.088,py+.102],[px+.081,py+.054],[px,py+.025],[px-.081,py+.054]],flap,.035);
   ball("flap-button",px,py+.061,depth(px,py+.061,.052),.022,.022,.012,button);
   // Shoulder epaulet follows the actual short sleeve shoulder pivot.
   const arm=parts.armPivots[s===-1?0:1];
   const strap=box("shoulder-epaulet",-s*.026,.126,0,.214,.031,.084,flap,arm);strap.rotation.z=s*-.14;
   ball("epaulet-button",s*.024,.148,.003,.024,.016,.025,button,arm);
 }
 // Name badge on right chest, small oval ivory enamel with actual raised
 // brass border and tiny engraved mark; not a copied company insignia.
 const bx=.218,by=2.106,bz=depth(bx,by,.033);
 ball("oval-badge-brass",bx,by,bz,.095,.059,.022,metal);
 ball("oval-badge-enamel",bx,by,bz+.016,.080,.048,.012,enamel);
 box("badge-engraving",bx,by,bz+.023,.043,.006,.004,letterInk);
 // Dark leather belt and rectangular brass buckle follow the torso waist.
 ring("tucked-waist-belt",[[1.293,.351,.238,0,-.009],[1.352,.360,.244,0,-.009],[1.365,.357,.242,0,-.009]],belt,parent);
 box("belt-brass-buckle",0,1.333,.246,.088,.062,.024,metal);
 box("belt-buckle-center",0,1.333,.261,.056,.035,.010,belt);
 for(const s of [-1,1]){
  box("belt-loop",s*.128,1.331,depth(s*.128,1.331,.05),.024,.091,.018,cargo);
  if(shorts){
   const leg=parts.legPivots[s===-1?0:1],knee=parts.kneePivots[s===-1?0:1];
   box("side-cargo-pocket",s*.157,-.285,0,.055,.165,.182,cargoEdge,leg);
   box("side-cargo-bellows",s*.190,-.286,0,.022,.138,.145,cargo,leg);
   box("side-cargo-flap",s*.194,-.222,0,.028,.057,.193,flap,leg);
   ball("cargo-pocket-button",s*.211,-.239,0,.012,.025,.025,button,leg);
   ring("dark-mid-calf-sock",[[-.455,.132,.128,s*.006,-.008],[-.395,.137,.136,s*.005,-.012],[-.27,.126,.141,s*.004,-.014],[-.242,.120,.131,s*.003,-.013]],socks,knee);
   ring("ribbed-sock-top",[[-.272,.128,.142,s*.004,-.014],[-.249,.125,.137,s*.003,-.013]],sockEdge,knee);
  }
 }
 parts.fill?.includedOnlyMeshes.push(...parts.meshes.filter(m=>m.name.startsWith(label)&&!parts.fill.includedOnlyMeshes.includes(m)));
 parts.safariUniform={shortSleeves:true,shorts,hat:def.id==="arthur",badge:true,pockets:2};
 return parts;
}
