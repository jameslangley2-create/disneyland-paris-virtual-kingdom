// Local authoritative network or static practice. Imported mode loads only a
// reviewed same-origin, embedded GLB+manifest pair, never external game files.
import {fallbackCourse,FALLBACK_ID,SYNTHETIC_ID,validCourseId,compileImportedCourse} from './course-config.mjs';
const loopback=['localhost','127.0.0.1','[::1]'].includes(location.hostname),query=new URLSearchParams(location.search);
let local=false,authorizedAudio=false,capability=null;
if(loopback)try{const response=await fetch('/race/capabilities');if(response.ok){capability=await response.json();local=capability.private===true;authorizedAudio=local&&capability.audioAvailable===true;}}catch{}
if(!local&&query.get('authorizedAudio')==='1')try{const r=await fetch('./authorized-race-music.mp3',{method:'HEAD'});authorizedAudio=r.ok&&String(r.headers.get('content-type')).includes('audio/');}catch{}
window.__thunderLocalServer=local;window.__thunderAuthorizedAudio=authorizedAudio?'./authorized-race-music.mp3':null;
const loadScript=url=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=url;s.onload=resolve;s.onerror=()=>reject(Error('Unable to load private race renderer'));document.head.append(s);});
async function getBytes(url,max){
 const r=await fetch(url,{cache:'no-store'});if(!r.ok)throw Error('Configured course file unavailable');const declared=Number(r.headers.get('content-length'));if(declared>max)throw Error('Course exceeds local memory budget');const b=new Uint8Array(await r.arrayBuffer());if(b.byteLength>max)throw Error('Course exceeds local memory budget');return b;
}
try{
 const choice=query.get('course')||FALLBACK_ID;if(!validCourseId(choice))throw Error('Invalid private course ID');
 let course=fallbackCourse,geometry=null,available=local?capability?.courses||[]:[{id:FALLBACK_ID,name:fallbackCourse.name,imported:false},{id:SYNTHETIC_ID,name:'Original calibration course',imported:true,synthetic:true}];
 if(choice!==FALLBACK_ID){
  const configured=available.find(c=>c.id===choice);if(!configured?.imported)throw Error('Requested owner-local course is not configured');
  if(local&&!capability.importedLoader)throw Error('Local glTF loader is not installed');
  const base=local?'/race/course/'+choice+'/':'./synthetic-course/',manifestURL=base+(local?'manifest':'route.json'),geometryURL=base+(local?'geometry':'course.glb');
  const [manifest,bytes]=await Promise.all([getBytes(manifestURL,6*1024*1024),getBytes(geometryURL,128*1024*1024)]);geometry=bytes;course=await compileImportedCourse(manifest,geometry,{expectedId:choice});
  if(local&&course.fingerprint!==configured.fingerprint)throw Error('Course fingerprint changed, reload required');
 }
 let bundled=false;if(!local)try{const r=await fetch('./babylon-runtime.js',{method:'HEAD'});bundled=r.ok&&/javascript/.test(r.headers.get('content-type')||'');}catch{}
 await loadScript(local?'/babylon-local.js':bundled?'./babylon-runtime.js':'https://cdn.babylonjs.com/babylon.js');
 if(course.imported){
  // Imported geometry mode is deliberately self-contained; never use a
  // cross-origin loader or a dynamic external compression decoder.
  await loadScript(local?'/babylon-loaders-local.js':'./babylon-loaders-runtime.js');
  if(!window.BABYLON?.SceneLoader?.IsPluginForExtensionAvailable('.glb'))throw Error('Local Babylon glTF loader unavailable');
 }
 window.__thunderCourseBundle={course,geometry,available};
 await import('./client.mjs');
}catch(error){
 const loading=document.getElementById('loading'),p=loading?.querySelector('p');if(p)p.textContent='Private course could not be verified: '+(error?.message||'Unknown error');const a=document.createElement('a');a.href='./';a.textContent='Return to original practice';a.style.cssText='color:#ffe0a3;margin-top:1rem';loading?.append(a);console.error('Private race start failed',error);
}
