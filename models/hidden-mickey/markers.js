import {HIDDEN_MICKEY_TARGETS} from './targets.js?v=1';
// An original low-relief three-circle motif in six existing architectural
// material families. No billboards, UI sprites, glowing hotspots, or labels.
// Tiny vertex-colour variation and a beveled edge read as an aged inlay.
// Each is one static mesh, ~200 vertices, zero added textures.
const palettes=Object.freeze({
 mosaic:['#9c725d','#ba8a65','#825e4c',.055],
 stone:['#9a8e79','#bcb09a','#7d7566',.055],
 limestone:['#b7a58b','#dccab0','#95856e',.075],
 bronze:['#9e7847','#c4a36a','#735737',.21],
 iron:['#526e65','#729186','#334a47',.16],
 tile:['#b3a27c','#c8b891','#8b7c62',.10]
});
const lobes=Object.freeze([[0,-.10,1],[-.77,.78,.56],[.77,.78,.56]]);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function silhouetteRadius(angle){
 const x=Math.cos(angle),y=Math.sin(angle);
 let r=0;
 for(const [cx,cy,rad] of lobes){
  const d=x*cx+y*cy,D=d*d-(cx*cx+cy*cy-rad*rad);
  if(D>=0)r=Math.max(r,d+Math.sqrt(D));
 }
 return r;
}
function buildShape(scene,target,mat){
 const B=BABYLON,mesh=new B.Mesh('park-inlay-'+target.id,scene),N=64,r=target.radius;
 const [hexA,hexB,hexC]=palettes[target.style],base=B.Color3.FromHexString(hexA),hi=B.Color3.FromHexString(hexB),edge=B.Color3.FromHexString(hexC);
 const positions=[],normals=[],colors=[],indices=[];
 const tone=(ring,i,a)=>{const seed=Number(target.id.slice(2)),grain=Math.sin(i*9.9+seed*2.17)*.032+Math.sin(i*2.6+seed)*.024;
  const lit=.48+.29*Math.cos(a-2.2);
  if(ring===0)return edge.scale(.97+grain);
  if(ring===1)return B.Color3.Lerp(edge,hi,lit);
  return B.Color3.Lerp(base,hi,clamp(.22+grain+lit*.16,0,1));};
 const append=(x,y,z,c,n)=>{positions.push(x,y,z);normals.push(...n);colors.push(c.r,c.g,c.b,1);};
 // Three continuous closed rings remove any Z-fighting in the overlapping
 // head/ear outline. The top face tessellation stays extremely lightweight.
 for(let k=0;k<3;k++)for(let i=0;i<N;i++){
  const a=i/N*Math.PI*2,rr=silhouetteRadius(a)*r*[1,.94,.87][k],z=[0,.009,.012][k];
  const s=k===0?.28:k===1?.16:0;
  append(Math.cos(a)*rr,Math.sin(a)*rr,z,tone(k,i,a),[Math.cos(a)*s,Math.sin(a)*s,Math.sqrt(1-s*s)]);
 }
 for(let k=0;k<2;k++)for(let i=0;i<N;i++){
  const j=(i+1)%N,a=k*N+i,b=k*N+j,c=(k+1)*N+i,d=(k+1)*N+j;indices.push(a,b,c,b,d,c);
 }
 const center=positions.length/3;append(0,0,.012,base,[0,0,1]);
 for(let i=0;i<N;i++)indices.push(2*N+i,2*N+(i+1)%N,center);
 const vd=new B.VertexData();Object.assign(vd,{positions,normals,colors,indices});vd.applyToMesh(mesh);
 mesh.material=mat;mesh.isPickable=false;mesh.receiveShadows=true;mesh.hasVertexAlpha=false;
 mesh.metadata={hiddenMickey:true,id:target.id,target,center:null,normal:null,samples:null,host:null};
 return mesh;
}
function staticSurface(mesh,player=null,{occlusion=false}={}){
 if(!mesh||mesh.isDisposed?.()||mesh.infiniteDistance||mesh.metadata?.hiddenMickey||!mesh.isEnabled?.()||!mesh.isVisible||mesh.visibility<.15||!mesh.getTotalVertices?.())return false;
 if(/sky|horizon|cloud|shadow-overlay|shadow-disc|contact-shad|lightmap|weather-particle|sparkle|haze|beam-effect/i.test(mesh.name))return false;
 if(mesh.material&&(mesh.material.alpha<.24||mesh.material.disableDepthWrite))return false;
 for(let node=mesh;node;node=node.parent){
  if(node===player)return false;
  if(!occlusion&&/^(player|avatar-root|peer-|remote-|park-guide|cast-actor|npc-)/i.test(node.name||''))return false;
 }
 return true;
}
const asVec=a=>new BABYLON.Vector3(...a);
const arr=v=>[v.x,v.y,v.z];
function pickSurface(scene,anchor,normal,range,player,maxShift=.55){
 const B=BABYLON,a=asVec(anchor),n=asVec(normal),from=a.add(n.scale(range)),ray=new B.Ray(from,n.scale(-1),range*2);
 const hit=scene.pickWithRay?.(ray,m=>staticSurface(m,player),false);
 if(!hit?.hit||!hit.pickedPoint||B.Vector3.Distance(hit.pickedPoint,a)>maxShift)return null;
 let outward=hit.getNormal?.(true,true);
 if(!outward||!Number.isFinite(outward.lengthSquared())||outward.lengthSquared()<.25)outward=n;
 outward=outward.normalize();
 if(B.Vector3.Dot(outward,n)<0)outward=outward.scale(-1);
 if(B.Vector3.Dot(outward,n)<.64)return null;
 return {point:hit.pickedPoint,normal:outward,host:hit.pickedMesh?.name||null};
}
function placeMesh(scene,mesh,player){
 const B=BABYLON,t=mesh.metadata.target,n=asVec(t.normal),nominal=asVec(t.surfaceAnchor||t.anchor);
 let snap=pickSurface(scene,t.surfaceAnchor||t.anchor,t.normal,.57,player,.54);
 // Never sink a ground inlay into an underlying landscape layer when the
 // decorative pavement is temporarily omitted from collision picking.
 if(snap&&n.y>.8&&snap.point.y<nominal.y-.08)snap=null;
 if(!snap&&n.y<.5){
  // Fallback for an optional authored façade replaced asynchronously: place
  // a flush ground medallion just outside the same architectural footprint.
  // X/Z stay within the same server proximity envelope and land.
  const fallback=nominal.add(n.scale(.72));fallback.y=.145;
  snap=pickSurface(scene,arr(fallback),[0,1,0],.48,player,.42);
  if(!snap)snap={point:fallback,normal:B.Vector3.Up(),host:'ground-fallback'};
 }
 if(!snap)snap={point:nominal,normal:n,host:'nominal-fallback'};
 const normal=snap.normal.normalize();
 let up=normal.y>.8?new B.Vector3(Math.sin(t.turn),0,Math.cos(t.turn)):B.Vector3.Up();
 up=up.subtract(normal.scale(B.Vector3.Dot(up,normal))).normalize();
 if(up.lengthSquared()<.1)up=new B.Vector3(0,0,1);
 const right=B.Vector3.Cross(up,normal).normalize();up=B.Vector3.Cross(normal,right).normalize();
 const center=snap.point.add(normal.scale(.012));
 // World transforms are explicit, even when the rear mesh-owning root is
 // parented beneath the streamed courtyard root.
 mesh.setAbsolutePosition(center);
 mesh.rotationQuaternion=B.Quaternion.RotationQuaternionFromAxis(right,up,normal);
 if(mesh.parent&&mesh.parent.rotationQuaternion&&!mesh.parent.rotationQuaternion.equals(B.Quaternion.Identity())){
  const parentRotation=new B.Quaternion(),dummyScale=new B.Vector3(),dummyOffset=new B.Vector3();
  mesh.parent.getWorldMatrix().decompose(dummyScale,parentRotation,dummyOffset);
  mesh.rotationQuaternion=parentRotation.conjugate().multiply(mesh.rotationQuaternion);
 }
 mesh.computeWorldMatrix(true);
 const point=(u,v)=>arr(center.add(right.scale(u*t.radius)).add(up.scale(v*t.radius)).add(normal.scale(.016)));
 const samples=[[0,-.10],[-.77,.78],[.77,.78],[-1.3,.77],[1.3,.77],[0,-1.10],[-.78,1.34],[.78,1.34]].map(([u,v])=>point(u,v));
 Object.assign(mesh.metadata,{center:arr(center.add(normal.scale(.015))),normal:arr(normal),samples,host:snap.host});
}
export function hiddenMickeyMarkers(scene){
 return scene?.meshes?.filter(mesh=>mesh.metadata?.hiddenMickey&&mesh.isEnabled?.()&&mesh.isVisible&&!mesh.isDisposed?.())||[];
}
export function refreshHiddenMickeyMarkers(scene,position=null,player=null){
 const markers=hiddenMickeyMarkers(scene);
 for(const mesh of markers){
  const a=mesh.metadata.target.anchor;
  if(position&&Math.hypot(position.x-a[0],position.z-a[2])>11)continue;
  placeMesh(scene,mesh,player);
 }
 return markers;
}
export function buildHiddenMickeyMarkers(scene,scope,{parent=null,player=null,settle=true}={}){
 const B=BABYLON,root=new B.TransformNode('hidden-mickey-inlays-'+scope,scene);
 if(parent)root.parent=parent;
 const materials=new Map(),meshes=[];
 for(const t of HIDDEN_MICKEY_TARGETS.filter(t=>t.scope===scope)){
  if(!materials.has(t.style)){
   const m=new B.StandardMaterial('hidden-mickey-'+scope+'-'+t.style,scene);m.diffuseColor.set(1,1,1);m.specularColor.setAll(palettes[t.style][3]);m.specularPower=24;m.backFaceCulling=false;materials.set(t.style,m);
  }
  const mesh=buildShape(scene,t,materials.get(t.style));mesh.parent=root;placeMesh(scene,mesh,player);meshes.push(mesh);
 }
 root.metadata={hiddenMickeyScope:scope,count:meshes.length,textureCount:0,geometry:meshes.reduce((n,m)=>n+m.getTotalVertices(),0)};
 const pending=[];
 if(settle&&globalThis.setTimeout)for(const delay of [500,1800,4000]){
  // Optional bespoke scenery swaps its fallback geometry once ready; re-seat
  // the inlays rather than leaving them detached on a replaced façade.
  const timer=setTimeout(()=>{if(!root.isDisposed?.())for(const m of meshes)if(m.isEnabled?.())placeMesh(scene,m,player);},delay);pending.push(timer);
 }
 root.onDisposeObservable.addOnce(()=>{for(const t of pending)clearTimeout(t);for(const m of materials.values())if(!m.isDisposed?.())m.dispose(false,false);});
 return root;
}
export function photoLineVisible(scene,eye,point,player=null){
 const B=BABYLON,origin=asVec(eye),to=asVec(point).subtract(origin),distance=to.length();
 if(distance<=.06)return false;
 // Deliberately provide a predicate so opaque, normally non-pickable
 // architecture still blocks a shot. The mark itself is excluded.
 const ray=new B.Ray(origin,to.scale(1/distance),Math.max(0,distance-.035));
 const hit=scene.pickWithRay?.(ray,m=>staticSurface(m,player,{occlusion:true}),false);
 return !hit?.hit;
}
