import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {readFileSync,statSync} from 'node:fs';import {createHash} from 'node:crypto';import {fileURLToPath} from 'node:url';
import {createSmallWorldRide,SMALL_WORLD_CHAPTERS,SMALL_WORLD_DURATION} from '../models/small-world/ride.js';
import {smallWorldMuralCrop,smallWorldMuralURL} from '../models/small-world/ride-scenery.js';
import {finishUV,finishRegion} from '../models/small-world/ride-hero-materials.js';
const req=createRequire(import.meta.url),B=globalThis.BABYLON=req(process.env.BABYLONJS_PATH||process.env.VKBABYLON||'babylonjs');
const provenance=JSON.parse(readFileSync(new URL('../models/small-world/art/hero/provenance.json',import.meta.url),'utf8'));
assert.equal(provenance.source_commit,'a4453d40d0a6d01672e786cdc8dca4d2b09128d7');assert.equal(Object.keys(provenance.murals).length,8);
for(const chapter of SMALL_WORLD_CHAPTERS){
 const key=['boarding','unloading'].includes(chapter.id)?'welcome':chapter.id,entry=provenance.murals[key];
 assert(entry);for(const profile of ['compact','desktop']){const url=smallWorldMuralURL(chapter.id,profile==='compact'),bytes=readFileSync(fileURLToPath(url)),v=entry.variants[profile];assert.equal(bytes.length,v.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),v.sha256);assert.equal(bytes.slice(0,4).toString(),'RIFF');assert.equal(v.height,256);assert.equal(v.width,profile==='compact'?1536:2048);}
 assert(statSync(fileURLToPath(smallWorldMuralURL(chapter.id,true,true))).size>0);
 const [a,b]=smallWorldMuralCrop(chapter.id,-1),[c,d]=smallWorldMuralCrop(chapter.id,1);assert(a===0&&d===1&&b<1&&c>0&&Math.abs(b-c-((b*2)-1))<1e-6);
 assert(Math.abs((b-a)*entry.source_aspect-41.8/7.82)<.0001,'native mural proportions');assert(Math.abs(d-c-b+a)<1e-6);
}
for(const [name,[x,y]] of Object.entries(finishRegion)){const a=finishUV(name,0,0),b=finishUV(name,1,1);assert(a[0]>x*.5&&a[1]>y*.5&&b[0]<(x+1)*.5&&b[1]<(y+1)*.5);}
// True scenic mesh positions: no scenery penetrates the unobstructed canal
// where the original boat and first-person camera travel. Boat poses and
// no-control/reduced-motion behavior remain the same public contract.
const e=new B.NullEngine({renderWidth:390,renderHeight:844}),park=new B.Scene(e),P=new B.Vector3(),W=new B.Vector3();
for(const compact of [true,false]){
 const ride=createSmallWorldRide(e,{compact,B}),visited=new Set();let pose=ride.pose();let peak=0;
 while(!pose.finished){
  if(!visited.has(pose.index)){
   visited.add(pose.index);
   const subjects=ride.chapterMetrics.heroTableaux;assert.equal(subjects.length,6);
   assert(new Set(subjects).size>=(pose.chapter.id==='finale'?2:3));
   peak=Math.max(peak,ride.chapterMetrics.vertices);
   for(const m of ride.scene.meshes){if(m.name.includes('passenger-boat')||m.name.includes('-water'))continue;const xyz=m.getVerticesData(B.VertexBuffer.PositionKind);m.computeWorldMatrix(true);const matrix=m.getWorldMatrix();for(let j=0;j<xyz.length;j+=3){P.set(xyz[j],xyz[j+1],xyz[j+2]);B.Vector3.TransformCoordinatesToRef(P,matrix,W);
    assert(!(Math.abs(W.x)<2.84&&W.y>.10&&W.y<2.85&&W.z>-15.82&&W.z<15.82),'scenic obstruction '+pose.chapter.id+' '+m.name+' '+W.asArray());
   }}
  }
  pose=ride.update(.12);
 }
 assert.equal(visited.size,9);assert.equal(pose.elapsed,SMALL_WORLD_DURATION);ride.dispose();assert.equal(e.scenes.length,1);console.log('PASS distinct hero sets & complete protected canal',compact?'compact':'desktop',peak);
}
park.dispose();e.dispose();console.log('PASS original mural provenance, profile-specific local files, native aspect-correct distinct bank crops, atlas UV bounds, all nine hero sets, actual clear first-person channel');
