import {vintagePrintMaterial} from '../guest/vintage-mickey-tee.js?v=1';
// Low-cost static retail mannequin. Neutral matte ivory form rather than an
// active player, but proportions, cotton top and print match the guest tee.
export function buildVintageMickeyMannequin(B,scene,parent,{x,z,compact=false}){
 const root=new B.TransformNode('motors-vintage-display',scene);root.parent=parent;root.position.set(x,.41,z);root.rotation.y=-Math.PI/2;root.scaling.setAll(.91);
 const mats=[];
 const mat=(name,color,shine=.025)=>{const m=new B.StandardMaterial('motors-vintage-'+name,scene);m.diffuseColor=B.Color3.FromHexString(color);m.specularColor.set(shine,shine,shine);m.emissiveColor=m.diffuseColor.scale(.065);m.specularPower=32;mats.push(m);return m;};
 const ivory=mat('mannequin','#e4c9a7'),cotton=mat('cotton','#f5f2e9'),jeans=mat('denim','#395b86'),sole=mat('outsole','#b8b7ab'),stitch=mat('seam','#c6a570'),white=mat('trainer','#f4f1e8'),dark=mat('shoe-tongue','#a9a7a3');
 const print=vintagePrintMaterial(B,scene,'motors-vintage-tshirt-print');mats.push(print);
 const add=(mesh,m)=>{mesh.parent=root;mesh.material=m;mesh.isPickable=false;mesh.receiveShadows=true;return mesh;};
 const sphere=(name,x,y,z,sx,sy,sz,m)=>{const mesh=add(B.MeshBuilder.CreateSphere('motors-vintage-'+name,{diameter:1,segments:compact?10:18},scene),m);mesh.position.set(x,y,z);mesh.scaling.set(sx,sy,sz);return mesh;};
 const sample=(p,y)=>{let i=0;while(i<p.length-2&&y>p[i+1][0])i++;const a=p[i],b=p[i+1],t=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])));return a.slice(1).map((v,j)=>v+(b[j+1]-v)*t);};
 function surface(name,rows,cols,fn,m,wrap=true,flip=false){
  const ps=[],uv=[],ix=[],ns=[],w=wrap?cols:cols+1;
  for(let j=0;j<=rows;j++)for(let i=0;i<w;i++){ps.push(...fn(j/rows,i/cols));uv.push(i/cols,j/rows);}
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*w+i,b=j*w+(wrap?(i+1)%cols:i+1),c=a+w,d=b+w;if(flip)ix.push(a,c,b,b,c,d);else ix.push(a,b,c,b,d,c);}
  B.VertexData.ComputeNormals(ps,ix,ns);const vd=new B.VertexData();Object.assign(vd,{positions:ps,indices:ix,normals:ns,uvs:uv});const mesh=new B.Mesh('motors-vintage-'+name,scene);vd.applyToMesh(mesh);return add(mesh,m);
 }
 function loft(name,profile,m,rows=20,cols=compact?14:26){return surface(name,rows,cols,(u,v)=>{const y=profile[0][0]+u*(profile.at(-1)[0]-profile[0][0]),[rx,rz,cx=0,cz=0]=sample(profile,y),a=v*2*Math.PI;return [cx+rx*Math.cos(a),y,cz+rz*Math.sin(a)];},m);}
 const torsoProfile=[[1.235,.37,.209,0,-.003],[1.25,.37,.215,0,-.003],[1.37,.352,.207,0,-.003],[1.55,.292,.187,0,0],[1.78,.33,.213,0,0],[1.99,.373,.23,0,0],[2.10,.405,.194,0,0],[2.20,.302,.163,0,0],[2.27,.148,.128,0,0],[2.29,.138,.118,0,0]];
 const torso=loft('tee-body',torsoProfile,cotton,compact?16:28);torso.metadata={vintageDisplay:true,garment:'vintage mickey tee'};
 loft('crewneck',[[2.269,.154,.135,0,0],[2.272,.159,.138,0,0],[2.296,.143,.128,0,0],[2.30,.129,.12,0,0]],cotton,6);
 loft('neck',[[2.285,.117,.105,0,0],[2.34,.119,.109,0,0],[2.42,.128,.115,0,.003]],ivory,8);
 sphere('blank-head',0,2.57,.005,.418,.548,.351,ivory);
 // Same original print UVs as the actual wearable. Continuously sample
 // the front of the mannequin tee to avoid floating or planar artwork.
 const patch=surface('tee-print',compact?16:24,compact?16:24,(u,v)=>{
   const x=-(v-.5)*.604,y=1.878+(u-.5)*.604*621/768,[rx,rz,cx=0,cz=0]=sample(torsoProfile,y);
   return [x,y,cz+rz*Math.sqrt(Math.max(0,1-(x/rx)**2))+.0055];
 },print,false,true);patch.metadata={vintageDisplay:true,sourceArtwork:true,side:'front'};
 for(const s of [-1,1]){
   loft('tee-sleeve',[[1.83,.135,.108,s*.426,0],[1.91,.145,.126,s*.414,0],[2.02,.149,.142,s*.386,0],[2.11,.131,.131,s*.367,0],[2.15,.07,.078,s*.33,0]],cotton,10);
   loft('arm',[[1.30,.063,.047,s*.47,.035],[1.41,.072,.055,s*.471,.015],[1.59,.095,.082,s*.461,.004],[1.70,.095,.084,s*.448,0],[1.84,.11,.093,s*.431,0],[1.92,.109,.088,s*.414,0]],ivory,14);
   sphere('hand',s*.47,1.225,.042,.115,.198,.089,ivory);
   sphere('thumb',s*.423,1.249,.079,.052,.112,.061,ivory).rotation.z=-s*.23;
   loft('denim-leg',[[.16,.082,.097,s*.19,0],[.30,.099,.097,s*.188,0],[.55,.107,.115,s*.18,.01],[.83,.132,.131,s*.164,0],[1.08,.152,.145,s*.16,0],[1.27,.163,.162,s*.155,0],[1.31,.148,.143,s*.155,0]],jeans,24);
   // Matte cotton trainer silhouettes with separate sole, tongue & toe.
   sphere('trainer-rubber',s*.19,.081,.09,.225,.10,.338,sole);
   sphere('trainer-canvas',s*.19,.133,.09,.216,.16,.312,white);
   sphere('trainer-tongue',s*.19,.196,.036,.145,.11,.195,dark);
   sphere('trainer-toe',s*.19,.13,.198,.192,.082,.119,white);
   for(let j=0;j<3;j++)sphere('shoe-lace',s*.19,.232-j*.012,.076+j*.025,.126,.009,.012,white);
 }
 // Resource cleanup uses the room's normal recursive disposal, but the
 // one dedicated graphic texture is explicitly owned by this display.
 let cleaned=false;root.onDisposeObservable.add(()=>{if(cleaned)return;cleaned=true;for(const m of mats)m.dispose(false,true);});
 root.metadata={vintageDisplay:true,sourceArtwork:true,price:150};
 return root;
}
