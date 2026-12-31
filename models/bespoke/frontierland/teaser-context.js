// Standalone promotional backdrop only: original stylised silhouette and
// natural approach, no new playable land or imported park photograph.
export function makeTeaserContext(B,scene,ground){
 let seed=812913;const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const material=(name,c)=>{const m=new B.StandardMaterial(name,scene);m.diffuseColor=new B.Color3(...c);m.specularColor.set(.02,.02,.02);return m;};
 const forest=[material('teaser pine dark',[.17,.23,.12]),material('teaser pine sage',[.27,.34,.16]),material('teaser pine highlight',[.33,.40,.20])],trunk=material('teaser bark',[.32,.22,.14]),rock=[material('teaser red rock shade',[.43,.24,.16]),material('teaser sandstone',[.62,.35,.23]),material('teaser light strata',[.74,.47,.33])],dirt=material('teaser warm earth',[.59,.47,.36]);
 let groups=new Map();function collect(m,mesh){mesh.material=m;if(!groups.has(m))groups.set(m,[]);groups.get(m).push(mesh);}
 // Soft textured earth with tiny flecks and no generic flat orange floor.
 const texture=new B.DynamicTexture('original path texture',{width:256,height:256},scene,true);const c=texture.getContext();c.fillStyle='#b4a18c';c.fillRect(0,0,256,256);for(let j=0;j<2900;j++){const v=Math.floor(95+rng()*110);c.fillStyle='rgba('+v+','+Math.floor(v*.88)+','+Math.floor(v*.71)+','+(.06+rng()*.10)+')';c.fillRect(rng()*256,rng()*256,.6+rng()*2,.6+rng()*2);}texture.update();texture.uScale=texture.vScale=12;ground.material=dirt;dirt.diffuseTexture=texture;dirt.diffuseColor.set(.82,.77,.69);
 // Angular far rock pinnacles, stacked sedimentary colour bands.
 function butte(x,z,h,r,phase){const n=12,ys=[0,.17,.34,.40,.55,.66,.77,.90,1],rs=[1,.98,.76,.86,.65,.68,.47,.36,.23],pos=[],idx=[],norm=[];for(let j=0;j<ys.length;j++)for(let k=0;k<n;k++){const a=k*Math.PI*2/n,rad=r*rs[j]*(.82+.19*Math.sin(k*3.5+phase)+.10*rng());pos.push(x+Math.cos(a)*rad,h*ys[j]+(j?(.12*rng()-.06):0),z+Math.sin(a)*rad*.70);}
  // Separate textureless colour bands; deliberately low polygon budget.
  for(let j=0;j<ys.length-1;j++){const p=[],id=[];for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n,d=(j+1)*n+k,e=(j+1)*n+(k+1)%n;const off=p.length/3;for(const index of [a,b,e,d])p.push(...pos.slice(index*3,index*3+3));id.push(off,off+1,off+2,off,off+2,off+3);}const nn=[];B.VertexData.ComputeNormals(p,id,nn);const m=new B.Mesh('rock-strata',scene);const data=new B.VertexData();data.positions=p;data.indices=id;data.normals=nn;data.applyToMesh(m);collect(rock[j%3===0?0:j%3===1?1:2],m);}
 }
 for(const a of [[-8,-28,8.2,4.4,1],[1,-31,13.8,4.8,2],[5,-30,10.6,4.1,3],[-3,-31,10.2,4.5,4],[10,-31,7.8,4.7,5]])butte(...a);
 function pine(x,z,h){const t=B.MeshBuilder.CreateCylinder('trunk',{height:h*.85,diameterTop:.08,diameterBottom:.35,tessellation:7},scene);t.position.set(x,h*.425,z);collect(trunk,t);
  for(let k=0;k<5;k++){const ht=h*(.25-k*.018),rad=h*(.24-k*.035),m=B.MeshBuilder.CreateCylinder('pine-tier',{height:ht,diameterTop:rad*.12,diameterBottom:rad*2,tessellation:7},scene);m.position.set(x+(rng()-.5)*.14,h*(.33+k*.135),z+(rng()-.5)*.14);m.rotation.y=rng()*Math.PI;collect(forest[k%3],m);}
 }
 for(const side of [-1,1]){for(let i=0;i<13;i++)pine(side*(9.5+rng()*9),7-rng()*31,4.2+rng()*4.7);for(let i=0;i<15;i++){const m=B.MeshBuilder.CreateIcoSphere('frontier scrub',{radius:.55+rng()*.32,subdivisions:1},scene);m.scaling.set(1.1,.75,.8);m.position.set(side*(6.7+rng()*4.9),.25,2.9+rng()*8);collect(forest[i%3],m);}}
 for(const [m,list] of groups){if(list.length>1){const mesh=B.Mesh.MergeMeshes(list,true,true,undefined,false,true);mesh.material=m;mesh.isPickable=false;}else list[0].isPickable=false;}
 scene.clearColor.set(.67,.77,.85,1);scene.fogMode=B.Scene.FOGMODE_LINEAR;scene.fogColor=new B.Color3(.67,.77,.85);scene.fogStart=28;scene.fogEnd=85;
 return {landmarkOnly:true};
}
