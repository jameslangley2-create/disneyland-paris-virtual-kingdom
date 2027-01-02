// Original sculpted 3D tropical dock perimeter. It does not change any deck,
// NPC, camera, exit, boarding, collision, multiplayer or mini-game rule.
// Batches are split by shore and material, with one shared small texture set.
const TAU=Math.PI*2, clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const seeded=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
export function buildDockBanksRefined(t,root,{compact=false}={}){
 const B=t.B,scene=root.getScene(),rng=seeded(18376),jitter=(a,b)=>a+(b-a)*rng(),C=h=>B.Color3.FromHexString(h),P=(x,y,z)=>({x,y,z});
 const mats={},batches=new Map(),anchors=[];
 const decks=[[-9.5,9.5,7.7,16.7],[-2.05,2.05,2.15,9.25],[-11.1,11.1,-6.85,2.65],[-8.7,8.7,-13.25,-6.75],[10.8,12.5,-2.4,-.3]];
 const boat=[11.9,15.25,-6.0,4.3];
 function safe(x,z,r=.35){return ![...decks,boat].some(([a,b,c,d])=>x>a-r&&x<b+r&&z>c-r&&z<d+r);}
 const compactTex={'v2-exp-stone.webp':'dock-compact-stone.webp','v2-b/forest-bed.webp':'dock-compact-forest.webp','v2-exp-canopy.webp':'dock-compact-canopy.webp','v2-bark.webp':'dock-compact-bark.webp'};
 function tex(file){const q=new B.Texture(new URL('./materials/'+(compact?(compactTex[file]||file):file),import.meta.url).href,scene,false,true,B.Texture.TRILINEAR_SAMPLINGMODE);q.wrapU=q.wrapV=B.Texture.WRAP_ADDRESSMODE;q.anisotropicFilteringLevel=compact?2:4;return q;}
 function mat(key,hex,file,em=.036,spec=.035){const m=t.mat('scenic-'+key,hex,em,spec);m.backFaceCulling=false;m.twoSidedLighting=true;if(file)m.diffuseTexture=tex(file);mats[key]=m;return m;}
 mat('rock','#f4e9d4','v2-exp-stone.webp',.055,.025);mat('soil','#f5dfb4','v2-bank.webp',.048,.02);mat('forest','#e9e6c4','v2-b/forest-bed.webp',.06,.018);
 mat('bark','#d9c6a2','v2-bark.webp',.055,.018);mat('leaf','#f2ffdb','leaf.webp',.11,.07);mat('crown','#eef5df','v2-exp-canopy.webp',.11,.04);mat('flower','#fff9e5',null,.15,.12);
 const leafCol=['#c6e4a8','#e7f2bd','#badca4','#fff3a2','#85bd98','#c4ead0'].map(C),crownCol=['#d4e9b7','#c4e1ab','#a0c5aa','#8fb4ab','#dcebb1'].map(C),rockCol=['#e4d3a7','#cecfbb','#d6c2a1','#b8c8b8'].map(C),barkCol=['#eadbc0','#c2b59e','#e6d5b7'].map(C);
 function bucket(group,key){const id=group+'/'+key;if(!batches.has(id))batches.set(id,{group,key,p:[],i:[],uv:[],colors:[]});return batches.get(id);}
 function vtx(b,p,u,v,c,s=1){b.p.push(p.x,p.y,p.z);b.uv.push(u,v);b.colors.push(c.r*s,c.g*s,c.b*s,1);}
 const land=[
  {id:'arrival',x:0,z:12.3,rx:11.45,rz:6.0,base:.06,h:.10,phase:1.2},
  {id:'west',x:-18.5,z:-.4,rx:6.40,rz:18.50,base:.22,h:1.05,phase:2.2},
  {id:'east',x:20.3,z:-6.7,rx:5.35,rz:13.20,base:.22,h:1.20,phase:4.9},
  {id:'rear',x:0,z:-20.7,rx:20.3,rz:6.25,base:.26,h:2.40,phase:6.1},
  {id:'front-east',x:16.3,z:13.6,rx:3.6,rz:4.0,base:.17,h:.52,phase:3.4}
 ];
 function spot(s,a,r){let k=1+.045*Math.sin(a*5+s.phase)+.026*Math.sin(a*9+s.phase*1.7),x=s.x+Math.cos(a)*s.rx*r*k,z=s.z+Math.sin(a)*s.rz*r*k;
  // This is the original scenic east shore. Hold its boat-facing side back
  // for the complete berth and gangway, rather than covering them with land.
  if(s.id==='east'&&z>-6.15&&z<4.75)x=Math.max(16.15,x);
  const y=s.base+s.h*Math.pow(Math.max(0,1-r),.85)*(.83+.10*Math.sin(a*3+s.phase)+.09*Math.sin(a*8));return P(x,y,z);}
 function terrain(s){
  const levels=[[1.08,-.55,'rock'],[1.00,-.31,'rock'],[.945,-.05,'rock'],[.885,.09,'soil'],[.78,null,'soil'],[.56,null,'forest'],[.28,null,'forest'],[.0,null,'forest']];
  const cols=compact?44:72;
  for(let j=1;j<levels.length;j++){
   const [r0,y0,key0]=levels[j-1],[r1,y1,key]=levels[j],b=bucket(s.id,key),base=b.p.length/3;
   for(let i=0;i<=cols;i++){let a=i/cols*TAU,shade=.84+.10*Math.sin(a*7+s.phase)+.09*Math.sin(a*15+s.phase);
    for(let k=0;k<2;k++){let q=spot(s,a,k?r1:r0),y=k?y1:y0;if(y!==null)q.y=y+(.035*Math.sin(a*13+s.phase));// Keep the irregular bank under the walkable landing and bridge, including
     // the coarse radial terrain's interpolated seam. No stone protrudes
     // through deck boards or the sandy walking surface.
     if(s.id==='arrival'&&((Math.abs(q.x)<10.15&&q.z>7.25&&q.z<17.4)||(Math.abs(q.x)<3.20&&q.z>4.5&&q.z<10.0)))q.y=Math.min(-.18,q.y);
     const c=key==='rock'?rockCol[0]:key==='soil'?C('#f2e0b8'):C('#cfe1a4');vtx(b,q,q.x*.28,q.z*.28,c,shade*(k?1.04:.89));}
    if(i){let n=base+i*2;b.i.push(n-2,n,n-1,n-1,n,n+1);}
   }
  }
 }
 function blade(group,o,a,len,w,rise,drop,c,key='leaf',steps=compact?5:8,twist=.0){
  const b=bucket(group,key),base=b.p.length/3,dx=Math.cos(a),dz=Math.sin(a);
  for(let j=0;j<=steps;j++){const u=j/steps,s=Math.pow(Math.sin(u*Math.PI),.73),x=o.x+dx*len*u,z=o.z+dz*len*u,y=o.y+rise*Math.sin(u*Math.PI*.86)-drop*u*u;
   for(let k=-1;k<=1;k++){const f=w*k*s*(1-.16*Math.abs(k)*(j%2));vtx(b,P(x-dz*f,y+(.075*(1-Math.abs(k))+twist*k)*len*s,z+dx*f),(k+1)*.5,u,c,.84+.18*s+.08*(k===0));}
   if(j){let n=base+j*3;for(let k=0;k<2;k++)b.i.push(n-3+k,n+k,n-2+k,n-2+k,n+k,n+1+k);}
  }
 }
 function limb(group,a,b,r0,r1,c,key='bark',sides=compact?6:9){const m=bucket(group,key),base=m.p.length/3,U=new B.Vector3(b.x-a.x,b.y-a.y,b.z-a.z).normalize(),H=B.Vector3.Cross(U,Math.abs(U.y)>.9?new B.Vector3(1,0,0):new B.Vector3(0,1,0)).normalize(),J=B.Vector3.Cross(U,H).normalize();
  for(let i=0;i<2;i++)for(let s=0;s<=sides;s++){const th=s/sides*TAU,q=i?b:a,r=(i?r1:r0)*(1+.10*Math.cos(3*th));vtx(m,P(q.x+r*(H.x*Math.cos(th)+J.x*Math.sin(th)),q.y+r*(H.y*Math.cos(th)+J.y*Math.sin(th)),q.z+r*(H.z*Math.cos(th)+J.z*Math.sin(th))),s/sides,i?Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)*.32:0,c,.88+.13*Math.sin(2*th)+.1*i);if(i&&s){let k=base+sides+1+s;m.i.push(k-sides-2,k-1,k-sides-1,k-sides-1,k-1,k);}}
 }
 function mound(group,q,w,h,d,c,key,phase,terrace=false){const b=bucket(group,key),base=b.p.length/3,rows=compact?5:7,cols=compact?10:14,yaw=phase*2.17,cs=Math.cos(yaw),sn=Math.sin(yaw);
  for(let j=0;j<=rows;j++){let t=j/rows,ang=t*Math.PI-Math.PI/2;for(let k=0;k<=cols;k++){let a=k/cols*TAU,rx=Math.cos(a)*Math.cos(ang),rz=Math.sin(a)*Math.cos(ang),ry=Math.sin(ang),f=key==='crown'?1+.23*Math.sin(a*4+phase)*Math.cos(ang*3)+.13*Math.sin(a*7+t*2.8+phase)+.10*Math.sin(6*ang+2*a):1+.13*Math.sin(7*a+phase)*Math.cos(5*ang)+.09*Math.sin(a*11+4*t);
   let x=rx*w*f,z=rz*d*f,y=ry*h*(terrace?1+.10*Math.sin(ry*17):1)+(key==='crown'?.15*h*Math.sin(a*3+phase)*Math.cos(ang):0),moss=key==='rock'?clamp((ry-.18)*.42+.14*Math.sin(a*5+phase)):0,tone=.78+.36*t+.11*Math.sin(a*2+phase)+(key==='rock'?.12*Math.sin(t*17+phase):0);
   vtx(b,P(q.x+x*cs-z*sn,q.y+y,q.z+x*sn+z*cs),k/cols*1.5,t*1.5,{r:c.r*(1-moss*.28),g:c.g*(1+moss*.13),b:c.b*(1-moss*.36)},tone);
   if(j&&k){let n=base+j*(cols+1)+k;b.i.push(n-cols-2,n-cols-1,n-1,n-1,n-cols-1,n);}
  }}
 }
 function clump(group,q,size,type='broad'){if(!safe(q.x,q.z,Math.min(1.0,size*.61)))return;anchors.push({group,x:q.x,z:q.z,type});const a0=jitter(0,TAU),n=type==='fern'?(compact?4:6):(compact?6:7);
  for(let i=0;i<n;i++){let a=a0+i*TAU/n+jitter(-.17,.17),l=size*jitter(.70,1.20),c=leafCol[(i+Math.floor(a0))%leafCol.length];
   if(type==='grass')blade(group,q,a,l*.65,l*.045,l*.58,l*.18,c,'leaf',4);
   else if(type==='fern'){blade(group,q,a,l,.038*l,.48*l,.28*l,c,'leaf',7);const pairs=compact?3:4;for(let k=1;k<=pairs;k++){let u=k/(pairs+1),p=P(q.x+Math.cos(a)*l*u,q.y+.48*l*Math.sin(u*Math.PI*.86)-.28*l*u*u,q.z+Math.sin(a)*l*u);for(const sign of [-1,1])blade(group,p,a+sign*1.10,l*.33*Math.sin(u*Math.PI),l*.066,.09*l,.10*l,c,'leaf',3);}}
   else blade(group,q,a,l,l*(type==='banana'?.26:.32),size*jitter(.52,1.05),.17*l,c,'leaf',compact?5:8,jitter(-.055,.055));
  }
 }
 function flowers(group,q,size,n=4){if(!safe(q.x,q.z,.52))return;for(let j=0;j<n;j++){let a=jitter(0,TAU),r=jitter(0,size*.62),p=P(q.x+Math.cos(a)*r,q.y+.04,q.z+Math.sin(a)*r),h=jitter(.68,1.35)*size,top=P(p.x,p.y+h,p.z),c=C(j%3===0?'#ec8fbd':j%3===1?'#fff9df':'#f4c75a');limb(group,p,top,.013,.008,leafCol[1],'leaf',5);for(let i=0;i<5;i++)blade(group,top,a+i*TAU/5,size*.28,size*.12,size*.10,size*.04,c,'flower',4);}}
 function palm(group,p,size){if(!safe(p.x,p.z,1.7))return;anchors.push({group,x:p.x,z:p.z,type:'palm'});const a=jitter(0,TAU),h=size*jitter(4.8,6.5),lean=size*jitter(.35,1.40),color=barkCol[0],steps=compact?5:8;let prev=p;
  for(let j=1;j<=steps;j++){let u=j/steps,q=P(p.x+Math.cos(a)*lean*u*u,p.y+h*u,p.z+Math.sin(a)*lean*u*u);limb(group,prev,q,size*(.25-.11*(j-1)/steps),size*(.25-.11*u),color);prev=q;}
  const n=compact?7:9;for(let i=0;i<n;i++){let f=i*TAU/n+jitter(-.14,.14),l=size*jitter(2.35,3.4),rise=size*jitter(.55,1.08),drop=size*jitter(.82,1.48),c=leafCol[i%leafCol.length];blade(group,prev,f,l,.025*l,rise,drop,c,'leaf',9);const count=compact?6:8;
   for(let j=1;j<=count;j++){let u=j/(count+1),q=P(prev.x+Math.cos(f)*l*u,prev.y+rise*Math.sin(u*Math.PI*.86)-drop*u*u,prev.z+Math.sin(f)*l*u),ll=l*.29*Math.sin(u*Math.PI);for(const side of [-1,1])blade(group,q,f+side*(1.04-.32*u),ll,ll*.15,ll*.09,ll*.38,c,'leaf',3);}
  }
 }
 function hardwood(group,p,size,far=false){if(!safe(p.x,p.z,1.8))return;anchors.push({group,x:p.x,z:p.z,type:'hardwood'});let h=size*jitter(5.3,7.3),a0=jitter(0,TAU),mid=P(p.x,p.y+h*.48,p.z),top=P(p.x+Math.cos(a0)*size*.5,p.y+h,p.z+Math.sin(a0)*size*.5),color=barkCol[1];
  limb(group,p,mid,size*.49,size*.29,color);limb(group,mid,top,size*.29,size*.13,color);
  if(!far)for(let i=0;i<4;i++){let a=a0+i*TAU/4;limb(group,P(p.x+Math.cos(a)*size*1.25,p.y+.04,p.z+Math.sin(a)*size*1.25),P(p.x,p.y+size*.90,p.z),size*.075,size*.30,color);}
  let n=far?3:5;
  for(let i=0;i<n;i++){let a=a0+i*TAU/n,rad=size*jitter(1.25,2.05),q=P(top.x+Math.cos(a)*rad,top.y+size*jitter(-.55,.35),top.z+Math.sin(a)*rad),s=size*jitter(1.15,1.65);limb(group,mid,q,size*.15,size*.035,color);mound(group,q,s,s*(.78+.16*Math.sin(a*2)),s*.83,crownCol[i%5],'crown',rng()*8);
   if(!far){mound(group,P(q.x+Math.cos(a)*s*.26,q.y+s*.61,q.z+Math.sin(a)*s*.26),s*.73,s*.68,s*.66,crownCol[(i+1)%5],'crown',rng()*8);for(let k=0;k<5;k++)blade(group,P(q.x,q.y+s*.28,q.z),a+k*TAU/5,s*1.04,s*.24,s*.28,s*.18,leafCol[(i+k)%6],'leaf',5);}
  }
 }
 function lily(group,x,z,r,bloom){if(!safe(x,z,r+.2))return;const b=bucket(group,'leaf'),base=b.p.length/3,a0=jitter(0,TAU),color=leafCol[1];vtx(b,P(x,-.512,z),.5,.5,color);for(let j=0;j<=14;j++){let a=a0+j/14*(TAU-.54);vtx(b,P(x+r*Math.cos(a),-.507+.007*Math.sin(a*4),z+r*Math.sin(a)),.5+.48*Math.cos(a),.5+.48*Math.sin(a),color,.9+.12*Math.sin(a*2));if(j)b.i.push(base,base+j+1,base+j);}
  if(bloom)for(let i=0;i<7;i++)blade(group,P(x,-.485,z),a0+i*TAU/7,r*.65,r*.16,r*.32,.03,C(i%2?'#ffc4d8':'#f9edc9'),'flower',4);
 }
 // Eroded rock rims and textured moss shelves are continuous 3D banks,
 // with layered canopies and irregular small plant clusters instead of blobs.
 for(const s of land){terrain(s);let n=s.id==='arrival'?22:s.id==='front-east'?12:compact?25:34;
  for(let i=0;i<n;i++){const a=i/n*TAU+jitter(-.05,.05),q=spot(s,a,.90);if(!safe(q.x,q.z,.70))continue;mound(s.id,P(q.x,q.y-.10,q.z),jitter(.52,.96),jitter(.36,.56),jitter(.65,1.16),rockCol[i%4],'rock',rng()*8,true);}
  for(let i=0;i<(s.id==='arrival'?28:s.id==='front-east'?12:compact?30:42);i++){const a=i/(s.id==='arrival'?28:s.id==='front-east'?12:compact?30:42)*TAU+jitter(-.12,.12),q=spot(s,a,jitter(.69,.86)),size=s.id==='arrival'?jitter(.52,.86):jitter(.75,1.35);clump(s.id,q,size,i%5===0?'fern':i%3===0?'banana':i%7===0?'grass':'broad');if(i%4===0)flowers(s.id,q,size*.63,3);}
  if(s.id==='arrival'||s.id==='front-east')continue;
  const k=compact?14:22;
  for(let i=0;i<k;i++){const a=i/k*TAU+jitter(-.08,.08),q=spot(s,a,jitter(.40,.70));clump(s.id,q,jitter(.95,1.60),i%3?'banana':'fern');if(i%5===0)flowers(s.id,q,.55);}
 }
 // Distinct silhouettes, staggered heights and shaded backdrop. Tall trees
 // remain beyond the walking bounds, with the arrival and boat area open.
 for(const [id,x,z,sz,type] of [
  ['west',-15.9,12.0,.95,'palm'],['west',-19.8,9.0,1.2,'tree'],['west',-17.4,5.3,1.08,'palm'],['west',-21.5,0,1.35,'tree'],['west',-16.3,-3.6,.94,'tree'],['west',-19.5,-8.7,1.28,'palm'],['west',-17.0,-14.6,1.20,'tree'],['west',-22.3,-13.0,1.2,'tree'],
  ['east',20.2,4.2,.99,'palm'],['east',23,-1.8,1.05,'tree'],['east',19.9,-8.2,1.16,'palm'],['east',23.1,-10.8,1.28,'tree'],['east',18.0,-15.5,1.14,'tree'],['east',21.8,-18,1.25,'palm'],
  ['rear',-17.4,-20.0,1.18,'palm'],['rear',-13.6,-21.8,1.45,'tree'],['rear',-8.3,-22.7,1.18,'palm'],['rear',-3.9,-21.3,1.32,'tree'],['rear',1.5,-22.9,1.4,'tree'],['rear',7.2,-22.1,1.32,'palm'],['rear',12.2,-20.7,1.42,'tree'],['rear',16.8,-21.8,1.1,'palm'],
  ['west',-16.7,14.0,.85,'palm'],['front-east',16.5,13.2,.84,'palm']]){
   const s=land.find(q=>q.id===id),a=Math.atan2((z-s.z)/s.rz,(x-s.x)/s.rx),r=Math.hypot((z-s.z)/s.rz,(x-s.x)/s.rx),p=P(x,spot(s,a,Math.min(.96,r)).y,z);if(type==='palm')palm(id,p,sz);else hardwood(id,p,sz,id==='rear');
 }
 // Behind the high bank, dark lime and teal canopies intermingle with a
 // few restrained, moss-clad geological outcrops. No distant blank horizon.
 for(let i=0;i<9;i++){let x=-20+i*5.0,z=-23.1+jitter(-.7,.4),y=1.2+jitter(.2,.6),s=2.7+jitter(.2,1.2);mound('rear',P(x,y,z),s,1.7+jitter(0,1.45),1.6,rockCol[i%4],'rock',rng()*8,true);mound('rear',P(x,y+2.7+jitter(0,.7),z),s*1.06,1.5+jitter(0,.8),s*.75,crownCol[i%5],'crown',rng()*8);}
 // A low near-bank strip by the arrival, ferns and flowers outside the
 // land rectangle: no plant colliders or invisible walkway obstructions.
 for(const side of [-1,1])for(let j=0;j<8;j++){let x=side*(10.52+jitter(0,.65)),z=8.65+j*.92,p=P(x,.12,z);mound('arrival',P(x,-.18,z),.64,.30,.82,rockCol[j%4],'rock',j,true);clump('arrival',p,jitter(.66,.98),j%3?'broad':'fern');if(j%2===0)flowers('arrival',p,.50,3);}
 // Two small scenic plant pockets alongside the rope bridge (outside
 // its collision footprint), echo the original VMK foreground ferns.
 for(const side of [-1,1]){for(let j=0;j<3;j++){const q=P(side*(3.5+j*.66),-.04,6.9+j*.21);mound('arrival',P(q.x,-.28,q.z),.79,.38,.65,rockCol[(j+1)%4],'rock',j+side,true);clump('arrival',q,.88+j*.08,j%2?'fern':'broad');if(j===1)flowers('arrival',q,.45,3);}}
 // Lily pads break the water edge, with loose groupings and openings in
 // the river; there is no scenery in the boarding gangway or launch berth.
 for(const side of [-1,1])for(let j=0;j<21;j++){let x=side*(side<0?jitter(11.3,13.25):jitter(15.7,17.15)),z=-15.4+j*1.4+jitter(-.35,.35);if(side>0&&z>-6.35&&z<5.3)continue;lily(side<0?'west':'east',x,z,jitter(.25,.49),j%4===0);if(j%3===0)lily(side<0?'west':'east',x+side*.52,z+.44,jitter(.21,.33),false);}
 for(let i=0;i<10;i++){let x=(i%2?1:-1)*jitter(4.3,9.4),z=jitter(5.1,7.0);lily('arrival',x,z,jitter(.25,.40),i%3===0);}
 let vertices=0,triangles=0,meshes=0;
 for(const b of batches.values()){
  if(!b.i.length)continue;const m=new B.Mesh('jungle-refined-'+b.group+'-'+b.key,scene),n=[],d=new B.VertexData();B.VertexData.ComputeNormals(b.p,b.i,n);d.positions=b.p;d.indices=b.i;d.normals=n;d.uvs=b.uv;d.colors=b.colors;d.applyToMesh(m);m.parent=root;m.material=mats[b.key];m.isPickable=false;m.receiveShadows=true;m.useVertexColors=true;m.hasVertexAlpha=false;vertices+=b.p.length/3;triangles+=b.i.length/3;meshes++;
 }
 return {vertices,triangles,meshes,anchors};
}
