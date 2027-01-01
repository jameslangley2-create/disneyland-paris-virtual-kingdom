import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildFantasylandForecourt} from '../models/fantasyland/forecourt.js';
import {buildSmallWorldDistrict} from '../models/small-world/builder.js';
import {fantasylandGardenBeds,fantasylandBlocks,fantasylandBounds} from '../models/fantasyland/layout.js';
import {courtPromenades} from '../models/fantasyland/court-promenades.js';
import {HIDDEN_MICKEY_TARGETS} from '../models/hidden-mickey/targets.js';
import {buildHiddenMickeyMarkers,hiddenMickeyMarkers,photoLineVisible} from '../models/hidden-mickey/markers.js';
import {evaluatePhoto,PHOTO_FOV} from '../models/hidden-mickey/framing.js';
import {loadShopRoom,unloadShopRoom} from '../models/shops/room-runtime.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const gradient={addColorStop(){}};const ctx=new Proxy({}, {get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
const formal=fantasylandGardenBeds.filter(b=>b.design==='rose');assert.equal(formal.length,5);assert.equal(courtPromenades.length,7);assert.equal(fantasylandBounds.maxZ,-91);
for(const b of formal){assert(fantasylandBlocks(b.x,b.z));assert(b.x+b.halfW<40&&b.x-b.halfW>-31&&b.z+b.halfD<-96&&b.z-b.halfD>-132);}
for(const target of HIDDEN_MICKEY_TARGETS.filter(t=>t.scope==='rear'))assert(!fantasylandBlocks(target.anchor[0],target.anchor[2]),target.id+' floor marker must be reachable');
const measures=[];
for(const compact of [true,false]){
 globalThis.window={matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){}};const e=new B.NullEngine(),s=new B.Scene(e);e.getCaps().maxTextureSize=4096;
 const counts=()=>Object.fromEntries(['meshes','materials','textures','geometries','transformNodes','lights'].map(k=>[k,s[k].length]));const base=counts();
 let court;const room={root:null,build(){court=buildFantasylandForecourt(s,null,()=>true,{compact,lowMemory:compact});const district=buildSmallWorldDistrict(s,null,{compact,lowMemory:compact,reducedMotion:()=>true});district.parent=court;return court;}};
 loadShopRoom(s,room);court.setEnabled(true);const m=s.getMeshByName('court-promenades-authored-setts');assert(m?.metadata?.authored);assert(m.metadata.routeCount===7&&m.metadata.rosettes===4);assert(!m.isPickable&&!m.checkCollisions);assert(m.material.diffuseTexture.getSize().width<=(compact?224:512));
 const p=m.getVerticesData(B.VertexBuffer.PositionKind),n=m.getVerticesData(B.VertexBuffer.NormalKind),I=m.getIndices();assert(p.every(Number.isFinite));for(let i=1;i<p.length;i+=3)assert(p[i]>.126&&p[i]<.144,'ground art sub-inlay height');for(let i=1;i<n.length;i+=3)assert(n[i]>.99);assert(I.every(i=>i>=0&&i<m.getTotalVertices()));assert(court.metadata.phase2Finish.formalLamps===5);
 const near=court.getChildMeshes().find(x=>x.name==='fantasyland-stone-batch');assert(near&&near.getTotalVertices()>1000);assert(court.metadata.storybookGarden.flowers>800,'dense blooms');
 s.meshes.forEach(x=>x.computeWorldMatrix(true));const marks=buildHiddenMickeyMarkers(s,'rear',{parent:court,settle:false});assert.equal(marks.metadata.count,3);
 for(const mark of hiddenMickeyMarkers(s)){
  const M=mark.metadata;assert(M.host&&M.normal[1]>.92,M.id+' floor inlay host '+M.host);const [x,y,z]=M.center;assert(y>.125&&y<.23,M.id+' physical height '+y);
  let good=0;for(const d of [2.5,3.0,3.5,4.0])for(let i=0;i<24&&good<8;i++){
   const a=i*Math.PI/12,eye=[x+Math.cos(a)*d,1.85,z+Math.sin(a)*d];if(fantasylandBlocks(eye[0],eye[2]))continue;const v=new B.Vector3(x-eye[0],y-eye[1],z-eye[2]).normalize();const f=evaluatePhoto(M,{eye,forward:[v.x,v.y,v.z],aspect:390/844,fov:PHOTO_FOV,visible:(E,P)=>photoLineVisible(s,E,P)});if(f.valid)good++;
  }assert(good>0,'No valid real geometric shutter angle for '+M.id);console.log('actual court inlay',compact?'compact':'desktop',M.id,M.host,good+' legal full-contour camera approaches');
 }
 const stats={compact,mesh:m.getTotalVertices(),triangles:m.getTotalIndices()/3,atlas:m.metadata.atlasPixels,flowers:court.metadata.storybookGarden.flowers,vertices:court.getChildMeshes().reduce((a,b)=>a+b.getTotalVertices(),0)};measures.push(stats);unloadShopRoom(s,room);assert.deepEqual(counts(),base);s.dispose();e.dispose();console.log('PASS authored paving, flowers, embedded hidden Mickey contours and disposal',stats);
}
assert(measures[0].vertices<measures[1].vertices*.65);console.log('PASS all new Fantasyland garden art on actual geometry, both LODs; no added obstacles beyond declared flowerbeds');
