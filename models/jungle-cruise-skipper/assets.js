const ROOT="./assets/";

export async function loadGlb(scene,file){
 const B=globalThis.BABYLON;
 const result=await B.SceneLoader.ImportMeshAsync("",new URL(ROOT,import.meta.url).href,file,scene);
 const root=new B.TransformNode(file.replace(".glb",""),scene);
 result.meshes.forEach(mesh=>{
  if(!mesh.parent)mesh.parent=root;
  mesh.isPickable=true;
 });
 root.setEnabled(false);
 return root;
}

export async function loadSafariAssets(scene){
 const names=["jungle-tree","palm","tiki","toucan","monkey","hippo","elephant","hyena","flamingo","crocodile","lion","rhino","snake"];
 const loaded={};
 await Promise.all(names.map(async name=>{
  try{loaded[name]=await loadGlb(scene,name+".glb");}
  catch(err){console.warn("Safari asset missing",name,err);loaded[name]=null;}
 }));
 return loaded;
}

export function cloneAsset(template,scene,name){
 if(!template)return null;
 const root=template.clone(name);
 root.setEnabled(true);
 root.getChildMeshes().forEach(mesh=>{mesh.isPickable=true;mesh.setEnabled(true);});
 return root;
}
