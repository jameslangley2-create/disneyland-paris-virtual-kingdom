// Camera model and shutter validation for Skipper. Pure framing arithmetic is
// separated from Babylon projection/occlusion, so touch and mouse use exactly
// the same client-pixel rules. This is a visual gameplay criterion, not server
// proof: ranked receipts still require their own server-side validation.
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
const finite=v=>Number.isFinite(v);
function normalRect(rect){
 const left=rect?.left??rect?.x??0,top=rect?.top??rect?.y??0,right=rect?.right??left+(rect?.width??0),bottom=rect?.bottom??top+(rect?.height??0);
 return {left,top,right,bottom,width:Math.max(0,right-left),height:Math.max(0,bottom-top)};
}
function intersection(a,b){
 const left=Math.max(a.left,b.left),right=Math.min(a.right,b.right),top=Math.max(a.top,b.top),bottom=Math.min(a.bottom,b.bottom);
 if(right<=left||bottom<=top)return null;
 return normalRect({left,right,top,bottom});
}
const area=r=>r?r.width*r.height:0;
export function photoFrameAt(x,y,viewport,width=92,height=width){
 const v=normalRect(viewport),raw=normalRect({left:x-width/2,top:y-height/2,right:x+width/2,bottom:y+height/2});
 const visible=intersection(v,raw);
 return visible?{...visible,aimX:x,aimY:y,rawWidth:raw.width,rawHeight:raw.height}:null;
}
/** A centered, sufficiently large, fully visible subject gives quality 1.
 * Bounds/viewport/reticle all share DOM client CSS pixels. A barely clipped
 * or tiny animal may count as a weak photo, not automatically a perfect one.
 * Fully obstructed or a sliver alone is always a miss. */
export function evaluateFraming(bounds,reticle,viewport,{visibility=1,hitRatio=1}={}){
 const miss=(reason,extra={})=>({hit:false,reason,quality:0,center:0,coverage:0,viewportCoverage:0,visibility:clamp(visibility),...extra});
 if(!bounds||!reticle||!viewport)return miss('no-subject');
 const b=normalRect(bounds),r=normalRect(reticle),v=normalRect(viewport),onScreen=intersection(b,v),frame=intersection(r,v),overlap=onScreen&&frame?intersection(onScreen,frame):null;
 const a=area(b),screenArea=area(onScreen),overlapArea=area(overlap);
 if(a<=0||Math.min(b.width,b.height)<2)return miss('too-small');
 if(!frame||!onScreen||!overlap)return miss('outside-frame');
 const viewportCoverage=clamp(screenArea/a),coverage=clamp(overlapArea/a),possible=Math.min(b.width,frame.width)*Math.min(b.height,frame.height),relative=clamp(overlapArea/Math.max(1,possible));
 if(viewportCoverage<.24)return miss('off-screen',{coverage,viewportCoverage});
 if(coverage<.12||relative<.25||overlap.width<4||overlap.height<4)return miss('edge',{coverage,viewportCoverage});
 if(visibility<.38||hitRatio<=0)return miss('occluded',{coverage,viewportCoverage});
 const bx=(b.left+b.right)/2,by=(b.top+b.bottom)/2,fx=reticle.aimX??(r.left+r.right)/2,fy=reticle.aimY??(r.top+r.bottom)/2;
 const dx=(bx-fx)/Math.max(1,(reticle.rawWidth??r.width)*.54),dy=(by-fy)/Math.max(1,(reticle.rawHeight??r.height)*.54);
 const center=clamp(1-Math.hypot(dx,dy));
 const fits=clamp(coverage/.93); // penalise a large subject cut in half
 const size=clamp(Math.min(b.width,b.height)/Math.max(14,Math.min(r.width,r.height)*.34));
 const cropQuality=clamp(Math.min(viewportCoverage,relative)*.6+fits*.4);
 const quality=clamp((center*.49+cropQuality*.37+size*.14)*(.71+.29*visibility)*(.90+.10*Math.sqrt(clamp(hitRatio))));
 return {hit:true,reason:quality>=.9?'well-framed':coverage<.88?'partial-frame':visibility<.95?'partly-obscured':'framed',quality,center,coverage,viewportCoverage,visibility:clamp(visibility),hitRatio:clamp(hitRatio),overlap};
}
const waterAnimal=actor=>['hippo','crocodile'].includes(actor?.spawn?.species);
// Do not include FX in target bounds; e.g. huge animal ripples, ground
// contact shade, smoke, or elephant water spray. Their bounds are not body.
const decorative=/\b(ripple|ripples|waterline|water displacement|wavelet|contact shadow|ground contact|ground-contact|shadow|mist|smoke|spray|droplet|bubble|foam|wake|glow|puff)\b/i;
function present(mesh){
 return !!mesh&&(!mesh.isEnabled||mesh.isEnabled())&&mesh.isVisible!==false&&(mesh.visibility??1)>.08&&(!mesh.isDisposed||!mesh.isDisposed())&&mesh.getTotalVertices?.()>0;
}
function photoBody(mesh,root){
 if(!present(mesh)||mesh.metadata?.noPhotoTarget||mesh.material?.alpha<.75||mesh.material?.disableDepthWrite)return false;
 for(let n=mesh;n&&n!==root;n=n.parent)if(n.metadata?.noPhotoTarget||decorative.test(n.name??''))return false;
 return true;
}
function targetMeshes(actor){
 const root=actor?.animal?.root??actor?.root;
 if(!root||root.isEnabled?.()===false)return [];
 const children=root.getChildMeshes?.(false)||[];
 return [...(root.getTotalVertices?.()>0?[root]:[]),...children].filter(m=>photoBody(m,root));
}
function renderingContext(world,canvas){
 const {scene,camera,engine}=world,rect=normalRect(canvas.getBoundingClientRect()),w=engine.getRenderWidth(),h=engine.getRenderHeight();
 if(!rect.width||!rect.height||!w||!h)return null;
 const viewport=camera.viewport.toGlobal(w,h),view=camera.getViewMatrix(),projection=camera.getProjectionMatrix(),transform=view.multiply(projection);
 return {scene,camera,engine,rect,w,h,viewport,view,projection,transform};
}
/** Project oriented child mesh bounding corners, not species-specific radius
 * guesses. Capture coordinates are client CSS px even on scaled HiDPI canvas.
 * Conservative oriented bounds include actual animated head/jaw/limbs but
 * will exclude submerged portions when the river is opaque. */
export function projectAnimalBounds(world,canvas,actor,{context=null,body=null}={}){
 const B=globalThis.BABYLON,ctx=context??renderingContext(world,canvas);
 if(!B||!ctx)return null;
 const meshes=body??targetMeshes(actor),p=B.Vector3.Project,identity=B.Matrix.Identity(),water=waterAnimal(actor),minWater=-.029;
 let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity,depth=Infinity,seen=0;
 for(const mesh of meshes){
  mesh.computeWorldMatrix?.();
  const corners=mesh.getBoundingInfo?.()?.boundingBox?.vectorsWorld;
  if(!corners?.length)continue;
  if(water&&corners.every(v=>v.y<minWater))continue;
  for(const original of corners){
   // Clamping below-water corners keeps the waterline bounds conservative;
   // a shutter ray below that surface is independently rejected below.
   const v=water&&original.y<minWater?new B.Vector3(original.x,minWater,original.z):original;
   const q=p(v,identity,ctx.transform,ctx.viewport);
   if(!finite(q.x)||!finite(q.y)||!finite(q.z)||q.z<0||q.z>1)continue;
   const x=ctx.rect.left+q.x*ctx.rect.width/ctx.w,y=ctx.rect.top+q.y*ctx.rect.height/ctx.h;
   left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);depth=Math.min(depth,q.z);seen++;
  }
 }
 if(!seen||right<=left||bottom<=top)return null;
 return {...normalRect({left,top,right,bottom}),depth,x:(left+right)/2,y:(top+bottom)/2};
}
function opaqueBlocker(mesh,target){
 if(target.has(mesh)||!present(mesh)||mesh.metadata?.noPhotoOcclusion)return false;
 const mat=mesh.material;
 if(mat?.alpha<.76||mat?.disableDepthWrite||mat?.needAlphaBlending?.())return false;
 // Water/understory are non-solid display layers; water surface itself is
 // handled by the target waterline test. Solid opaque foliage and rocks DO
 // occlude photos even though our decorative meshes often are not pickable.
 if(/(?:^|[- ])(?:safari-water|water sheet|river water|understory|shadow|foam|mist|smoke|ripple|wake|dapple|glow|water displacement)(?:$|[- ])/i.test(mesh.name??'')||decorative.test(mesh.name??''))return false;
 return true;
}
function rayForPoint(B,ctx,x,y){
 // Ray.CreateNew expects coordinates inside the render viewport; convert the
 // exact CSS client pixels with real framebuffer size, not devicePixelRatio.
 const px=(x-ctx.rect.left)*ctx.w/ctx.rect.width-ctx.viewport.x,py=(y-ctx.rect.top)*ctx.h/ctx.rect.height-ctx.viewport.y;
 return B.Ray.CreateNew(px,py,ctx.viewport.width,ctx.viewport.height,B.Matrix.Identity(),ctx.view,ctx.projection);
}
/** At most five ray pairs per candidate. Each detects real body triangles
 * and the nearer opaque scene geometry. Explicit scene.pickWithRay predicate
 * permits non-pickable art meshes; no scene state or pick flags are modified. */
export function sampleVisibleFraction(world,canvas,actor,bounds,reticle,{context=null,body=null}={}){
 const B=globalThis.BABYLON,ctx=context??renderingContext(world,canvas),zero={visibility:0,hitRatio:0,samples:0,hits:0,visibleHits:0};
 if(!B||!ctx||!bounds||!reticle)return zero;
 const crop=intersection(normalRect(reticle),ctx.rect),region=crop&&intersection(normalRect(bounds),crop);
 if(!region)return zero;
 const meshes=body??targetMeshes(actor),target=new Set(meshes),water=waterAnimal(actor);
 if(!target.size)return zero;
 const samples=[[.5,.5],[.25,.5],[.75,.5],[.5,.25],[.5,.75]];
 let hits=0,visibleHits=0,used=0;
 for(const [u,v] of samples){
  const x=region.left+region.width*u,y=region.top+region.height*v,ray=rayForPoint(B,ctx,x,y);
  used++;
  // The precise picked triangle must actually lie above the waterline.
  const hit=ctx.scene.pickWithRay(ray,m=>target.has(m)&&present(m),false);
  if(!hit?.hit||!hit.pickedPoint||!finite(hit.distance)||(water&&hit.pickedPoint.y<-.030))continue;
  hits++;
  const end=Math.max(0,hit.distance-.035);
  if(end<=0){visibleHits++;continue;}
  const limited=new B.Ray(ray.origin,ray.direction,end);
  const blocker=ctx.scene.pickWithRay(limited,m=>opaqueBlocker(m,target),false);
  if(!blocker?.hit||!finite(blocker.distance)||blocker.distance>=end)visibleHits++;
 }
 return {visibility:hits?visibleHits/hits:0,hitRatio:used?hits/used:0,samples:used,hits,visibleHits};
}
/** Cheap projected-box feedback by default. Shutter path validates no more
 * than two plausible targets × five ray pairs, avoiding per-frame ray work. */
export function pickPhotoCandidate(world,canvas,actors,reticle,{verify=false}={}){
 if(!reticle)return null;
 const ctx=renderingContext(world,canvas);if(!ctx)return null;
 const options=[];
 for(const actor of actors??[]){
  const body=targetMeshes(actor),bounds=projectAnimalBounds(world,canvas,actor,{context:ctx,body});if(!bounds)continue;
  const frame=evaluateFraming(bounds,reticle,ctx.rect);if(!frame.hit)continue;
  options.push({actor,body,bounds,...frame,p:{x:bounds.x,y:bounds.y,z:bounds.depth}});
 }
 options.sort((a,b)=>b.quality-a.quality||a.bounds.depth-b.bounds.depth);
 if(!verify){const best=options[0];if(!best)return null;const {body,...result}=best;return result;}
 let best=null;
 for(const candidate of options.slice(0,2)){
  const {actor,body,bounds,p}=candidate,sampled=sampleVisibleFraction(world,canvas,actor,bounds,reticle,{context:ctx,body});
  const frame=evaluateFraming(bounds,reticle,ctx.rect,sampled);if(!frame.hit)continue;
  const result={actor,bounds,p,...frame,sample:sampleCopy(sampled)};
  if(!best||result.quality>best.quality)best=result;
 }
 return best;
}
function sampleCopy(x){return {samples:x.samples,hits:x.hits,visibleHits:x.visibleHits,hitRatio:x.hitRatio};}
