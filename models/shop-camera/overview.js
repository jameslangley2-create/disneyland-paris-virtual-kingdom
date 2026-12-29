// A fixed, room-scale orthographic view with a reversible architectural cutaway.
// The shop's collision and gameplay surfaces remain unchanged. Only the room's
// own visual geometry is filtered, never players, attendants or other zones.
const cache=new WeakMap();
const MAX_ALPHA=2.12, BETA=.76, RADIUS=42;
function cutTriangle(points,room){
 const xs=points.map(p=>p.x-room.x),ys=points.map(p=>p.y),zs=points.map(p=>p.z-room.z);
 const minY=Math.min(...ys),maxY=Math.max(...ys),maxX=Math.max(...xs),minZ=Math.min(...zs);
 // Drop ceiling/ceiling beams; keep the tall rear and east wall silhouettes.
 if(minY>=room.height-.53)return true;
 // The southern and western wall faces are removed, but low skirting survives.
 if(maxY>.46&&(minZ>=room.halfD-.92||maxX<=-room.halfW+.83))return true;
 // In the bookshop, preserve two lower rows of the west shelf for an obvious
 // physical obstacle, while revealing the aisle behind the cut gallery.
 if(room.id==='storybook'&&maxX<=-5.72&&minY>1.65)return true;
 if(room.id==='storybook'&&maxX<=-6.18&&maxY>1.65&&maxY-minY>2.0)return true;
 return false;
}
function prepare(root,room){
 const B=BABYLON,records=[];
 for(const mesh of root.getChildMeshes()){
  if(!mesh.geometry||!mesh.getTotalVertices?.()||mesh.subMeshes?.length>1)continue;
  const p=mesh.getVerticesData(B.VertexBuffer.PositionKind),idx=mesh.getIndices();
  if(!p||!idx?.length)continue;
  if(mesh.metadata?.classicHide===true){records.push({mesh,original:Array.from(idx),filtered:[],visible:mesh.isVisible,vertices:mesh.getTotalVertices()});continue;}
  const mat=mesh.computeWorldMatrix(true),points=[];
  for(let i=0;i<p.length;i+=3)points.push(B.Vector3.TransformCoordinates(new B.Vector3(p[i],p[i+1],p[i+2]),mat));
  const filtered=[];
  for(let i=0;i<idx.length;i+=3){
   const tri=[points[idx[i]],points[idx[i+1]],points[idx[i+2]]];
   if(!cutTriangle(tri,room))filtered.push(idx[i],idx[i+1],idx[i+2]);
  }
  if(filtered.length===idx.length)continue;
  if(filtered.length)mesh.makeGeometryUnique();
  records.push({mesh,original:Array.from(idx),filtered,visible:mesh.isVisible,vertices:mesh.getTotalVertices()});
 }
 const entry={records,active:false};cache.set(root,entry);return entry;
}
export function setShopCutaway(root,room,on){
 if(!root)return;
 const entry=cache.get(root)||(on?prepare(root,room):null);
 if(!entry||entry.active===on)return;
 for(const r of entry.records){
  if(r.filtered.length)r.mesh.setIndices(on?r.filtered:r.original,r.vertices,true);
  else r.mesh.isVisible=on?false:r.visible;
 }
 entry.active=on;
}
// Floor corners plus the two remaining wall faces define the fixed composition.
// Fit both axes, even when the player rotates the phone, without moving camera
// target with the walking avatar. Maintain generous room to clear fixed HUD.
export function shopOverviewFrame(room,aspect=1){
 const alpha=MAX_ALPHA,beta=BETA;
 const sx=Math.cos(alpha)*Math.sin(beta),sy=Math.cos(beta),sz=Math.sin(alpha)*Math.sin(beta);
 const len=Math.hypot(sx,sz),rx=-sz/len,rz=sx/len;
 const ux=-sy*sx/len,uy=len,uz=-sy*sz/len;
 const points=[];
 for(const x of [-room.halfW,room.halfW])for(const z of [-room.halfD,room.halfD])points.push([x,0,z]);
 for(const z of [-room.halfD,room.halfD])points.push([room.halfW,room.height,z]);
 for(const x of [-room.halfW,room.halfW])points.push([x,room.height,-room.halfD]);
 const xx=points.map(([x,y,z])=>rx*x+rz*z);
 const yy=points.map(([x,y,z])=>ux*x+uy*y+uz*z);
 const minX=Math.min(...xx),maxX=Math.max(...xx),minY=Math.min(...yy),maxY=Math.max(...yy);
 const cx=(minX+maxX)/2,cy=(minY+maxY)/2;
 const w=(maxX-minX)/2,h=(maxY-minY)/2;
 const a=Math.max(.24,Math.min(4,Number(aspect)||1));
 const halfHeight=Math.max(w/(a*.91),h/.74),halfWidth=halfHeight*a;
 return {alpha,beta,radius:RADIUS,target:{x:room.x+rx*cx+ux*cy,y:uy*cy,z:room.z+rz*cx+uz*cy},halfWidth,halfHeight};
}
export function frameShopOverview(camera,room,engine){
 const B=BABYLON,f=shopOverviewFrame(room,engine.getRenderWidth()/Math.max(1,engine.getRenderHeight()));
 camera.mode=B.Camera.ORTHOGRAPHIC_CAMERA;
 camera.orthoLeft=-f.halfWidth;camera.orthoRight=f.halfWidth;camera.orthoTop=f.halfHeight;camera.orthoBottom=-f.halfHeight;
 camera.lowerRadiusLimit=1;camera.upperRadiusLimit=60;camera.lowerBetaLimit=.2;camera.upperBetaLimit=1.78;
 camera.minZ=.08;camera.maxZ=100;
 camera.alpha=f.alpha;camera.beta=f.beta;camera.radius=f.radius;camera.target.set(f.target.x,f.target.y,f.target.z);
 camera.inertialAlphaOffset=0;camera.inertialBetaOffset=0;camera.inertialRadiusOffset=0;camera.getViewMatrix(true);
}
