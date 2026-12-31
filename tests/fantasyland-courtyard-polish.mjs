// Phase II authored finishing remains inside existing collision footprints,
// and creates one texture/material/mesh for all flat courtyard decoration.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {courtyardFinishPlan,installCourtyardFinish,drawCourtyardFinishAtlas} from '../models/fantasyland/court-polish.js';
import {fantasylandBounds as bounds,fantasylandBeds as beds,fantasylandGardenBeds as gardenBeds,fantasylandFixtures as fixtures,fantasylandCarousel as carousel} from '../models/fantasyland/layout.js';
import {smallWorldConnection as connection} from '../models/small-world/layout.js';
import {fantasylandRenderProfile} from '../models/fantasyland/render-profile.js';
const data={bounds,beds,gardenBeds,fixtures,carousel,connection},plan=courtyardFinishPlan(data);
assert.equal(plan.lamps.length,6);
for(const l of plan.lamps){
 const b=l.bed;
 if(b.r!==undefined)assert(Math.hypot(l.x-b.x,l.z-b.z)+.14<=b.r);
 else assert(Math.abs(l.x-b.x)+.14<=b.halfW&&Math.abs(l.z-b.z)+.14<=b.halfD);
}
for(const p of plan.posts){
 if(p.side==='west'){assert.equal(p.x,bounds.minX-.10);assert(p.z<connection.minZ-1.6||p.z>connection.maxZ+1.6);}
 else if(p.side==='east')assert.equal(p.x,bounds.maxX+.10);
 else assert.equal(p.z,bounds.minZ-.10);
}
const gradient={addColorStop(v){assert(Number.isFinite(v)&&v>=0&&v<=1);}};
let operations=0;
const ctx=new Proxy({},{get:(t,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:t[k]??((...args)=>{for(const a of args)if(typeof a==='number')assert(Number.isFinite(a));operations++;}),set:(t,k,v)=>(t[k]=v,true)});
drawCourtyardFinishAtlas(ctx,448,448);assert(operations>400);
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
for(const compact of [true,false]){
 const engine=new B.NullEngine();engine.getCaps().maxTextureSize=4096;
 const scene=new B.Scene(engine), root=new B.TransformNode('test-court',scene);
 const fakeColor=()=>({set(){}}),profile=fantasylandRenderProfile(scene,{compact,lowMemory:compact});
 assert.equal(profile.compact,compact,'requested profile');
 let conceptualVerts=0;
 const nVerts=(segments=14)=>{const n=compact?Math.max(5,Math.min(segments,12)):segments;return B.VertexData.CreateCylinder({height:1,diameter:1,tessellation:n}).positions.length/3;};
 const d={materials:{glow:{diffuseColor:fakeColor(),emissiveColor:fakeColor()}},box(){conceptualVerts+=24;},cylinder(k,x,y,z,r,h,n=14){conceptualVerts+=nVerts(n);},rod(k,a,b,r,n=6){conceptualVerts+=nVerts(n);}};
 const metadata=installCourtyardFinish(scene,root,d,profile,data),mesh=scene.getMeshByName('court-phase2-batched-decal');
 assert(mesh&&mesh.material&&mesh.material.diffuseTexture&&mesh.material.diffuseTexture.hasAlpha);
 assert.equal(metadata.addedLights,0);
 assert.equal(scene.meshes.length,1);
 assert.equal(scene.materials.length,1);
 assert.equal(scene.textures.length,1);
 assert.equal(mesh.checkCollisions,false);assert.equal(mesh.isPickable,false);
 assert.equal(mesh.material.disableDepthWrite,true);assert.equal(mesh.material.disableLighting,true);
 assert(mesh.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite));
 assert(mesh.getIndices().every(i=>i<mesh.getTotalVertices()));
 assert.equal(mesh.getTotalVertices(),metadata.quads*4);
 assert(metadata.atlasPixels<= (compact?224:512)**2);
 const total=conceptualVerts+mesh.getTotalVertices();
 assert(total<7000,'decorative budget: '+total);
 root.dispose(false,false);assert.equal(scene.meshes.length,0);assert.equal(scene.textures.length,0);assert.equal(scene.materials.length,0);
 console.log('PASS',compact?'compact':'desktop',plan.posts.length+' wall ornaments',plan.lamps.length+' lanterns',metadata.quads+' quads',total+' approximate added vertices',metadata.atlasPixels*4+' texture bytes, zero new lights, cleanup');
 scene.dispose();engine.dispose();
}
console.log('PASS authored courtyard accents preserve castle, queue, carousel and Small World footprints.');
