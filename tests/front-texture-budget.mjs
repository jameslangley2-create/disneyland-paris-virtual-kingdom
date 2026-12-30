import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {beginVirtualTexture,virtualPaint,compactPosterURL} from '../models/graphics/low-memory-textures.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
let scales=[],saved=0,restored=0;
const ctx={save(){saved++},restore(){restored++},scale(x,y){scales.push([x,y])},fillRect(){}};
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
const e=new B.NullEngine();e.getCaps().maxTextureSize=4096;
for(const low of [false,true]){
 const s=new B.Scene(e);s.metadata={vkLowMemory:low};const paint=beginVirtualTexture(s,'test-sign',2048,640,1024);const expectedSign=new B.DynamicTexture('expected-sign',{width:low?1024:2048,height:low?320:640},s,!low);assert.deepEqual(paint.texture.getSize(),expectedSign.getSize());
 assert.equal(paint.texture._texture.generateMipMaps,!low);const t=paint.finish();assert.equal(paint.finish(),t);
 const a=virtualPaint(s,'test-atlas',1024,1024,(c,w,h)=>{assert.equal(w,1024);assert.equal(h,1024);c.fillRect(0,0,w,h)},768);const expectedAtlas=new B.DynamicTexture('expected-atlas',{width:low?768:1024,height:low?768:1024},s,!low);assert.deepEqual(a.getSize(),expectedAtlas.getSize());assert.equal(a._texture.generateMipMaps,!low);
 assert.equal(compactPosterURL('./park-title.webp',s),low?'./park-title-mobile.webp':'./park-title.webp');assert.equal(compactPosterURL('https://example.test/poster.webp?x=1',s),low?'https://example.test/poster-mobile.webp?x=1':'https://example.test/poster.webp?x=1');
 s.dispose();
}
assert.deepEqual(scales,[[.5,.5],[.75,.75]]);assert.equal(saved,2);assert.equal(restored,2);e.dispose();console.log('PASS texture compatibility tier dimensions, virtual draw coordinates, mipmaps, and unchanged desktop assets');
