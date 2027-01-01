// Actual embedded GLB scene via the official matching Babylon glTF loader,
// validated against the same deterministic road profile used by server.
export async function buildImportedScenery(scene,bundle,{compact=false}={}){
 const B=globalThis.BABYLON,{course,geometry}=bundle;
 if(!course.imported||!geometry||course.requiresSurfaceValidation)throw Error('Verified imported geometry and surface required');
 const file=new File([geometry],'course.glb',{type:'model/gltf-binary'});
 const result=await B.SceneLoader.ImportMeshAsync(null,'',file,scene,undefined,'.glb');
 const root=new B.TransformNode('verified-imported-course-root',scene),meshes=result.meshes;
 for(const m of meshes)if(!m.parent)m.parent=root;
 for(const m of meshes){m.isPickable=false;m.computeWorldMatrix(true);}
 // Road node names can be a single mesh or parent of primitive meshes.
 const names=new Set(course.roadNodes||[]),road=new Set(meshes.filter(m=>m.getTotalVertices()>0&&(()=>{for(let n=m;n;n=n.parent)if(names.has(n.name))return true;return false;})()));
 if(!road.size)throw Error('Actual GLB renderer did not load the reviewed road nodes');
 let maxVisualYError=0,visualProbes=0;
 for(let n=0;n<24;n++){
  const s=course.trackLength*n/24;
  for(const lane of [-course.halfWidth+1.03,0,course.halfWidth-1.03]){
   const p=course.trackAt(s,lane),ray=new B.Ray(new B.Vector3(p.x,p.y+1.25,p.z),new B.Vector3(0,-1,0),2.5);let best=null;
   for(const m of road){const hit=ray.intersectsMesh(m,false);if(hit.hit&&(!best||hit.distance<best.distance))best=hit;}
   if(!best?.pickedPoint)throw Error('Rendered road missing at validated route sample '+n);
   const d=Math.abs(best.pickedPoint.y-p.y);maxVisualYError=Math.max(maxVisualYError,d);visualProbes++;if(d>.55)throw Error('Rendered road does not align with authority course');
  }
 }
 const counts={imported:true,vertices:meshes.reduce((n,m)=>n+m.getTotalVertices(),0),triangles:meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0),parts:meshes.length,roadMeshes:road.size,visualProbes,maxVisualYError,surfaceProof:course.surfaceProof};
 root.metadata={...counts,synthetic:course.provenance?.synthetic===true};return {root,counts,update(){}};
}
