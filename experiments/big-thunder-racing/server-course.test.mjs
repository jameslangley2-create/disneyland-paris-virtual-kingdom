import assert from 'node:assert/strict';import {createThunderServer} from './server.mjs';import {compileImportedCourse,fallbackCourse} from './course-config.mjs';
const app=await createThunderServer({babylonFile:process.env.BABYLON_JS,loaderFile:process.env.BABYLON_LOADERS_JS});
const post=(action,body,key)=>fetch(app.url+'/race/'+action,{method:'POST',headers:{'Content-Type':'application/json',...(key?{Authorization:'Bearer '+key}:{})},body:JSON.stringify(body)});
try{
 const caps=await (await fetch(app.url+'/race/capabilities')).json(),syn=caps.courses.find(c=>c.id==='synthetic-calibration');assert(syn?.synthetic&&syn.imported);assert(caps.courses.find(c=>c.id==='fallback'));const base=app.url+'/race/course/'+syn.id+'/',manifest=new Uint8Array(await (await fetch(base+'manifest')).arrayBuffer()),glb=new Uint8Array(await (await fetch(base+'geometry')).arrayBuffer());const c=await compileImportedCourse(manifest,glb);assert.equal(c.fingerprint,syn.fingerprint);
 assert.equal((await fetch(app.url+'/race/course/unknown/geometry')).status,404);assert.equal((await fetch(app.url+'/race/course/fallback/geometry')).status,404);
 const opts={room:'IMPORT',mode:'multi',courseId:c.id,courseFingerprint:c.fingerprint};
 assert.equal((await post('join',{...opts,courseFingerprint:'wrong',name:'Bad'})).status,409);
 const a=await (await post('join',{...opts,name:'Alice'})).json();assert.equal(a.courseId,c.id);assert.equal(a.courseFingerprint,c.fingerprint);
 assert.equal((await post('join',{room:'IMPORT',mode:'multi',courseId:fallbackCourse.id,courseFingerprint:fallbackCourse.fingerprint,name:'Bad'})).status,409);
 const b=await (await post('join',{...opts,name:'Bob'})).json();assert.equal(b.racers.length,2);
 assert.equal((await post('ready',{room:'IMPORT',ready:true},a.key)).status,200);assert.equal((await post('ready',{room:'IMPORT',ready:true},b.key)).status,200);
 const begin=await (await post('start',{room:'IMPORT'},a.key)).json();assert.equal(begin.phase,'countdown');assert.equal(begin.courseId,c.id);assert.equal(begin.trackLength,c.trackLength);
 const resumed=await (await post('resume',{room:'IMPORT'},b.key)).json();assert.equal(resumed.you,b.you);assert.equal(resumed.courseFingerprint,c.fingerprint);
 console.log('PASS independent authoritative clients locked to imported course fingerprint, mismatched revision/route rejected, actual manifest and GLB verified');
}finally{await app.close();}
