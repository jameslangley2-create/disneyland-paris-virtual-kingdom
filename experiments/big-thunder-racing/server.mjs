// Private loopback-only test transport. All progression/finish is server
// authoritative; clients can submit controls and receive sanitized state.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {randomBytes} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {newRace,addRacer,setReady,setConnection,startRace,inputRace,stepRace,snapshot,TICK,MAX_RACERS} from './race-core.mjs';
import {appearanceForRace} from './avatar-bridge.mjs';
import {fallbackCourse,compileImportedCourse,publicCourse,validCourseId,SYNTHETIC_ID} from './course-config.mjs';
const self=fileURLToPath(import.meta.url),root=path.resolve(path.dirname(self),'../..'),prefix='/experiments/big-thunder-racing/';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.ogg':'audio/ogg','.mp3':'audio/mpeg','.wav':'audio/wav'};
const bad=(code,msg)=>Object.assign(Error(msg),{code});
const codeOf=s=>String(s??'').trim().toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,16);
const text=s=>String(s??'').replace(/[\x00-\x1f\x7f<>]/g,'').trim().slice(0,18);
const castNames=['Casey','Arthur','Léon','Phoebe','Conductor','Esmeralda'];
const colours=['#7f573b','#e4b994','#c89f7e','#9a654e','#f1c7a5'];
function appearance(a,index){return appearanceForRace(a,{skin:colours[index%colours.length]});}
const token=()=>randomBytes(24).toString('hex');
export async function createThunderServer({babylonFile=process.env.BABYLON_JS,loaderFile=process.env.BABYLON_LOADERS_JS,privateCourse=null,port=0,disconnectMs=2400}={}){
 if(!babylonFile)throw Error('Set BABYLON_JS to a local Babylon.js browser bundle');
 const babylon=await fs.readFile(babylonFile),rooms=new Map(),courses=new Map([[fallbackCourse.id,{course:fallbackCourse}]]);
 let loader=null;try{loader=await fs.readFile(loaderFile||path.join(root,prefix,'babylon-loaders-runtime.js'));}catch{}
 // Fixed original synthetic calibration, and optional owner-local pair
 // explicitly configured at process launch. No arbitrary URL/path accepted
 // from clients. Only the reviewed byte pair is exposed over loopback.
 async function registerCourse(manifestPath,geometryPath,expectedId){
  if(!validCourseId(expectedId)||expectedId===fallbackCourse.id||courses.has(expectedId))throw Error('Duplicate or invalid course identity');
  const [manifest,geometry]=await Promise.all([fs.readFile(manifestPath),fs.readFile(geometryPath)]),course=await compileImportedCourse(manifest,geometry,{expectedId});courses.set(course.id,{course,manifest,geometry});
 }
 await registerCourse(path.join(root,prefix,'synthetic-course/route.json'),path.join(root,prefix,'synthetic-course/course.glb'),SYNTHETIC_ID);
 if(privateCourse){if(!privateCourse.manifestPath||!privateCourse.geometryPath||!privateCourse.id)throw Error('Explicit owner-local course paths required');await registerCourse(privateCourse.manifestPath,privateCourse.geometryPath,privateCourse.id);}
 let audioAvailable=false;try{await fs.access(path.join(root,'experiments/big-thunder-racing/authorized-race-music.mp3'));audioAvailable=true;}catch{}
 function create(code,mode,course){
  const r={code,race:newRace(mode,course),players:new Map(),host:null,lastActive:Date.now()};rooms.set(code,r);return r;
 }
 function updateSeen(r,session){session.seen=Date.now();r.lastActive=session.seen;const p=r.race.racers.find(p=>p.id===session.id);if(p&&!p.online)setConnection(r.race,p.id,true);}
 function auth(req,r){
  const raw=req.headers.authorization??'',id=raw.startsWith('Bearer ')?raw.slice(7):'';
  const session=r?.players.get(id);if(!session)throw bad(401,'Not in this private race');
  updateSeen(r,session);return session;
 }
 function lobbyState(r){return {...snapshot(r.race),room:r.code,host:r.host};}
 function reply(res,status,obj){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(obj));}
 async function body(req){
  if(!String(req.headers['content-type']??'').startsWith('application/json'))throw bad(415,'JSON controls only');
  let buf='';for await(const chunk of req){buf+=chunk.toString();if(buf.length>4096)throw bad(413,'Request too large');}
  try{return JSON.parse(buf||'{}');}catch{throw bad(400,'Invalid JSON');}
 }
 function roomOf(code){const r=rooms.get(codeOf(code));if(!r)throw bad(404,'Private race room not found');return r;}
 function reset(r){
  const old=r.race;r.race=newRace(old.mode,old.course);for(const p of old.racers){addRacer(r.race,{id:p.id,name:p.name,appearance:p.appearance,cast:p.cast});setConnection(r.race,p.id,p.online);}for(const s of r.players.values())s.rate=[];
 }
 const server=http.createServer(async(req,res)=>{
  try{
   const host=String(req.headers.host??'');if(!/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host))throw bad(403,'Private loopback lab only');
   if(req.headers.origin&&req.headers.origin!=='http://'+host)throw bad(403,'Cross-origin request blocked');
   const url=new URL(req.url,'http://'+host);
   if(url.pathname==='/'){res.writeHead(302,{Location:prefix});res.end();return;}
   if(url.pathname==='/babylon-loaders-local.js'){if(!loader)throw bad(404,'Local glTF loader unavailable');res.writeHead(200,{'Content-Type':'application/javascript','Cache-Control':'private, max-age=600'});res.end(loader);return;}
   if(url.pathname==='/babylon-local.js'){res.writeHead(200,{'Content-Type':'application/javascript','Cache-Control':'private, max-age=600'});res.end(babylon);return;}
   if(url.pathname.startsWith('/race/')){
    if(req.method==='GET'&&url.pathname==='/race/capabilities'){reply(res,200,{multi:true,private:true,audioAvailable,importedLoader:!!loader,courses:Array.from(courses.values(),p=>publicCourse(p.course))});return;}
    const courseFetch=url.pathname.match(/^\/race\/course\/([a-z0-9-]{1,48})\/(manifest|geometry)$/);
    if(courseFetch){if(!['GET','HEAD'].includes(req.method))throw bad(405,'Read only');const bundle=courses.get(courseFetch[1]);if(!bundle?.course.imported)throw bad(404,'Course unavailable');const isManifest=courseFetch[2]==='manifest',data=isManifest?bundle.manifest:bundle.geometry;res.writeHead(200,{'Content-Type':isManifest?'application/json; charset=utf-8':'model/gltf-binary','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:data);return;}
    if(req.method==='GET'&&url.pathname==='/race/state'){
     const r=roomOf(url.searchParams.get('room')),s=auth(req,r);
     reply(res,200,{...lobbyState(r),you:s.id});return;
    }
    if(req.method!=='POST')throw bad(405,'POST required');
    const a=await body(req);if(!a||typeof a!=='object'||Array.isArray(a))throw bad(400,'Invalid request');
    if(url.pathname==='/race/join'){
     const mode=a.mode==='practice'?'practice':'multi',name=text(a.name)||'Park Guest';
     let code=mode==='practice'?'SOLO-'+randomBytes(4).toString('hex').toUpperCase():codeOf(a.room);
     if(code.length<3)throw bad(400,'Enter at least three room-code characters');
     const idRequested=a.courseId??fallbackCourse.id,bundle=courses.get(idRequested);if(!bundle)throw bad(404,'Configured course unavailable');
     // All imported clients must show the exact same reviewed manifest and
     // geometry. Legacy fallback clients can omit the ID/fingerprint.
     if((bundle.course.imported||a.courseFingerprint!==undefined)&&a.courseFingerprint!==bundle.course.fingerprint)throw bad(409,'Course revision mismatch; reload the private course');
     let r=rooms.get(code);if(!r){if(rooms.size>=32)throw bad(503,'Local room capacity reached');r=create(code,mode,bundle.course);}
     if(r.race.course.id!==bundle.course.id||r.race.course.fingerprint!==bundle.course.fingerprint)throw bad(409,'Room is locked to a different course');
     if(r.race.mode!==mode||r.race.phase!=='lobby')throw bad(409,'This room already started or has a different mode');
     // Reject remote duplicate names rather than silently replacing a racer.
     if(r.race.racers.some(p=>p.name.toLowerCase()===name.toLowerCase()))throw bad(409,'Choose a distinct racer name');
     const id='r-'+randomBytes(6).toString('hex'),key=token();
     if(!addRacer(r.race,{id,name,appearance:appearance(a.appearance,r.race.racers.length)}))throw bad(409,'Room is full');
     const s={id,seen:Date.now(),rate:[]};r.players.set(key,s);if(!r.host)r.host=id;
     if(mode==='practice')for(let j=0;j<3;j++)addRacer(r.race,{id:'cast-'+j,name:castNames[j],cast:true,appearance:appearance({skin:['#d5a17d','#a87551','#f1c7a5'][j],hair:['#322721','#686260','#b78145'][j],outfit:['#9b4738','#527158','#ad8042'][j]},j+1)});
     reply(res,200,{key,you:id,...lobbyState(r)});return;
    }
    const r=roomOf(a.room),s=auth(req,r);
    if(url.pathname==='/race/resume'){reply(res,200,{you:s.id,...lobbyState(r)});return;}
    if(url.pathname==='/race/input'){
     const now=Date.now();s.rate=s.rate.filter(t=>now-t<1000);if(s.rate.length>=65)throw bad(429,'Control rate limited');s.rate.push(now);
     if(!inputRace(r.race,s.id,a.seq,a.input))throw bad(409,'Stale or invalid controls');
     reply(res,200,{ok:true,seq:a.seq});return;
    }
    if(url.pathname==='/race/ready'){if(!setReady(r.race,s.id,a.ready===true))throw bad(409,'Readiness can only change in the lobby');reply(res,200,lobbyState(r));return;}
    if(url.pathname==='/race/start'){if(s.id!==r.host)throw bad(403,'Only the room host starts the race');if(!startRace(r.race))throw bad(409,'At least two connected racers must be ready');reply(res,200,lobbyState(r));return;}
    if(url.pathname==='/race/rematch'){if(s.id!==r.host||r.race.phase!=='finished')throw bad(409,'Host may rematch after the race ends');reset(r);reply(res,200,lobbyState(r));return;}
    if(url.pathname==='/race/leave'){setConnection(r.race,s.id,false);if(r.race.phase==='lobby'){r.race.racers=r.race.racers.filter(p=>p.id!==s.id);r.players.delete(String(req.headers.authorization).slice(7));if(r.host===s.id)r.host=r.race.racers.find(p=>!p.cast)?.id??null;if(!r.host)rooms.delete(r.code);}reply(res,200,{ok:true});return;}
    throw bad(404,'Unknown race action');
   }
   if(req.method!=='GET'&&req.method!=='HEAD')throw bad(405,'Read-only files');
   const decoded=decodeURIComponent(url.pathname);
   if(decoded.split('/').some(p=>p==='..'||p.startsWith('.'))||decoded.includes('\\'))throw bad(404,'Not found');
   const permitted=decoded.startsWith(prefix)||decoded.startsWith('/models/')||decoded==='/avatar.js';
   if(!permitted)throw bad(404,'Private lab files only');
   const rel=decoded.endsWith('/')?decoded+'index.html':decoded,file=path.resolve(root,'.'+rel),type=types[path.extname(file)];
   if(!file.startsWith(root+path.sep)||!type)throw bad(404,'Not found');
   let data;try{data=await fs.readFile(file);}catch{throw bad(404,'Not found');}
   res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:data);
  }catch(error){reply(res,error.code&&Number.isInteger(error.code)?error.code:500,{error:error.code?error.message:'Private race server error'});}
 });
 let previous=performance.now(),acc=0;const timer=setInterval(()=>{
  const now=performance.now();acc=Math.min(.166,acc+(now-previous)/1000);previous=now;
  while(acc>=TICK){acc-=TICK;for(const r of rooms.values())stepRace(r.race,TICK);}
  const ms=Date.now();for(const [code,r] of rooms){for(const s of r.players.values())if(ms-s.seen>disconnectMs&&r.race.racers.find(p=>p.id===s.id)?.online)setConnection(r.race,s.id,false);if(ms-r.lastActive>15*60*1000)rooms.delete(code);}
 },Math.round(TICK*1000));timer.unref?.();
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve);});
 return {server,courses:Array.from(courses.values(),p=>publicCourse(p.course)),url:'http://127.0.0.1:'+server.address().port,close:()=>new Promise(resolve=>{clearInterval(timer);server.close(resolve);server.closeAllConnections?.();})};
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
 const manifestPath=process.env.VK_PRIVATE_COURSE_MANIFEST,geometryPath=process.env.VK_PRIVATE_COURSE_GLB,id=process.env.VK_PRIVATE_COURSE_ID;
 const privateCourse=manifestPath||geometryPath||id?{manifestPath,geometryPath,id}:null;const app=await createThunderServer({port:Number(process.env.PORT)||8765,privateCourse});console.log('Private Big Thunder racing lab:',app.url);
}
