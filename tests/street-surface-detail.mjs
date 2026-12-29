import assert from 'node:assert/strict';
import {makeDetailPixels} from '../models/main-street/surface-detail.js';
import {createHash} from 'node:crypto';
const hash=x=>createHash('sha256').update(x).digest('hex');
for(const kind of ['road','sidewalk','brick','paint','turf']){
 const compact=makeDetailPixels(kind,256,false),again=makeDetailPixels(kind,256,false),desktop=makeDetailPixels(kind,512,true);
 assert.equal(compact.pixels.length,256*256*4);assert.equal(compact.normal,null);assert.equal(hash(compact.pixels),hash(again.pixels),'deterministic surface');
 assert.equal(desktop.pixels.length,512*512*4);assert.equal(desktop.normal.length,512*512*4);
 let min=255,max=0,maxTilt=0;
 for(let i=0;i<desktop.pixels.length;i+=4){const r=desktop.pixels[i],n=desktop.normal;min=Math.min(min,r);max=Math.max(max,r);maxTilt=Math.max(maxTilt,Math.abs(n[i]-128),Math.abs(n[i+1]-128));assert.equal(desktop.pixels[i+3],255);assert.equal(n[i+3],255);assert(n[i+2]>=128);}
 assert(max-min>15,'surface has believable variation');assert(maxTilt>1,'meaningful relief');assert(maxTilt<100,'no extreme normal map noise');
 console.log('PASS',kind,'compact diffuse, desktop diffuse + normal',hash(compact.pixels).slice(0,12),'range',min,max,'tilt',maxTilt);
}
