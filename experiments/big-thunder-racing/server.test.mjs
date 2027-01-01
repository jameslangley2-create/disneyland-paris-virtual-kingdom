import assert from 'node:assert/strict';
import {createThunderServer} from './server.mjs';
const app=await createThunderServer({disconnectMs:350}),host=app.url;
const post=async(path,obj,key,expected=200)=>{let r=await fetch(host+'/race/'+path,{method:'POST',headers:{'Content-Type':'application/json',...(key?{Authorization:'Bearer '+key}:{})},body:JSON.stringify(obj)});assert.equal(r.status,expected);return r.json();};
const state=async(key)=>{let r=await fetch(host+'/race/state?room=TEST-99',{headers:{Authorization:'Bearer '+key}});assert.equal(r.status,200);return r.json();};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
try{
 const a=await post('join',{room:'TEST-99',name:'Alice',mode:'multi',appearance:{skin:'#123456',evil:'secret',email:'private',accountId:'private',hat:'fantasy pointed hat',outfitStyle:'fantasy sorcerer tunic',eyeSize:'large',freckles:'light',lanyardVisible:true}});const b=await post('join',{room:'TEST-99',name:'Bob',mode:'multi'});
 assert.notEqual(a.key,b.key);assert.equal(b.racers.length,2);assert.equal(b.racers[0].appearance.skin,'#123456');assert(!('evil' in b.racers[0].appearance));assert(!('email' in b.racers[0].appearance));assert(!('accountId' in b.racers[0].appearance));assert.equal(b.racers[0].appearance.hat,'fantasy pointed hat');assert.equal(b.racers[0].appearance.outfitStyle,'fantasy sorcerer tunic');assert.equal(b.racers[0].appearance.eyeSize,'large');assert.equal(b.racers[0].appearance.freckles,'light');assert.equal(b.racers[0].appearance.lanyardVisible,true);assert(!('key' in b.racers[0]));
 await post('start',{room:'TEST-99'},a.key,409);await post('ready',{room:'TEST-99',ready:true},a.key);await post('ready',{room:'TEST-99',ready:true},b.key);await post('start',{room:'TEST-99'},b.key,403);await post('start',{room:'TEST-99'},a.key);
 assert.equal((await state(a.key)).phase,'countdown');assert.equal((await state(b.key)).racers.length,2);
 let seq=0;for(let i=0;i<38;i++){await post('input',{room:'TEST-99',seq:seq,input:{throttle:1,distance:999999}},a.key);await post('input',{room:'TEST-99',seq:seq++,input:{throttle:1,steer:.1}},b.key);await wait(100);}
 const p=await state(a.key),q=await state(b.key);assert.equal(p.phase,'racing');assert(p.racers[0].distance<30&&p.racers[0].distance>-4);assert(p.racers[0].speed>0);assert.equal(q.racers[0].id,p.racers[0].id);
 await post('input',{room:'TEST-99',seq:0,input:{throttle:1}},a.key,409);
 // Keep A alive independently while B disconnects; B's token resumes same
 // seat, position and input sequence rather than creating another racer.
 for(let j=0;j<5;j++){await state(a.key);await wait(120);}let o=await state(a.key);assert.equal(o.racers.find(r=>r.id===b.you).online,false);
 let resume=await post('resume',{room:'TEST-99'},b.key);assert.equal(resume.you,b.you);assert.equal(resume.racers.length,2);assert.equal(resume.racers.find(r=>r.id===b.you).online,true);
 await post('input',{room:'TEST-99',seq:seq,input:{throttle:1}},b.key);let rejected=await fetch(host+'/race/state?room=TEST-99');assert.equal(rejected.status,401);
 let cross=await fetch(host+'/race/state?room=TEST-99',{headers:{Origin:'https://example.org',Authorization:'Bearer '+a.key}});assert.equal(cross.status,403);
 console.log('PASS independent HTTP clients, real countdown synchronized, validated controls, disconnect/reconnect, no production calls');
}finally{await app.close();}
