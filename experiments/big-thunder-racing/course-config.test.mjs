import assert from 'node:assert/strict';import fs from 'node:fs/promises';import {compileImportedCourse,fallbackCourse,validatedHandling} from './course-config.mjs';import {buildRoadSurface,parseEmbeddedGLB} from './imported-surface.mjs';
const raw=await fs.readFile(new URL('./synthetic-course/route.json',import.meta.url)),glb=await fs.readFile(new URL('./synthetic-course/course.glb',import.meta.url)),manifest=JSON.parse(raw),c=await compileImportedCourse(raw,glb,{expectedId:'synthetic-calibration'});
assert(c.imported&&c.provenance.synthetic);assert(c.trackLength>390&&c.trackLength<400);assert.equal(c.checkpoints.at(-1),c.trackLength);assert.equal(c.laps,3);assert(c.surfaceProof.layeredProbes>=2);assert(c.surfaceProof.maxCentreError<.001);assert(c.surfaceProof.maxBank>.14&&c.surfaceProof.maxBank<.2);
const surf=buildRoadSurface(glb,manifest.roadNodes),upper=surf.query(0,0,11,.1),lower=surf.query(0,0,1,.1);assert(upper&&lower&&upper.layers===2&&lower.layers===2&&upper.y-lower.y>9.8);
for(let s=0;s<c.trackLength;s+=2)for(const lane of [-3.3,0,3.3]){const p=c.trackAt(s,lane),q=surf.query(p.x,p.z,p.y,.23);assert(q,JSON.stringify({s,lane,p}));assert(Math.abs(p.y-q.y)<.23);}
const a=c.trackAt(0),b=c.trackAt(c.trackLength);assert.deepEqual(a,b);
const mutate=x=>new TextEncoder().encode(JSON.stringify({...manifest,...x}));
for(const mod of [{checkpoints:[.5,.22,1]},{checkpoints:[.22,.5,.9]},{roadNodes:['missing']},{width:16},{points:manifest.points.map(p=>[p[0],p[1]+3,p[2]])},{handling:{topSpeed:100}},{id:'fallback'},{sections:[{name:'gap',start:.1,end:1}]}])await assert.rejects(()=>compileImportedCourse(mutate(mod),glb));
const corrupt=glb.slice();corrupt[corrupt.length-1]^=2;await assert.rejects(()=>compileImportedCourse(raw,corrupt),/source do not match/);
assert.equal(validatedHandling({centrifugal:.12}).centrifugal,.12);assert.throws(()=>validatedHandling({rubberband:1}));
console.log('PASS original GLB surface bank/grade/bridge separation, all lanes, start/checkpoint and tamper rejection',c.surfaceProof,'meters',c.trackLength,'fingerprint',c.fingerprint);
