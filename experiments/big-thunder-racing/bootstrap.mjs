// On the private local server, use its supplied Babylon bundle and real
// multiplayer. A static preview has the same local race simulation, clearly
// labelled practice, and uses the project's standard Babylon CDN.
const loopback=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
let local=false,authorizedAudio=false;if(loopback)try{const response=await fetch('/race/capabilities');if(response.ok){const capability=await response.json();local=capability.private===true;authorizedAudio=local&&capability.audioAvailable===true;}}catch{}
// A static private rehearsal can contain the same local file, explicitly
// opted in by URL. Do not fetch media from external sources.
if(!local&&new URLSearchParams(location.search).get('authorizedAudio')==='1')try{const r=await fetch('./authorized-race-music.mp3',{method:'HEAD'});authorizedAudio=r.ok&&String(r.headers.get('content-type')).includes('audio/');}catch{}
window.__thunderLocalServer=local;window.__thunderAuthorizedAudio=authorizedAudio?'./authorized-race-music.mp3':null;
let bundled=false;if(!local)try{const r=await fetch('./babylon-runtime.js',{method:'HEAD'});bundled=r.ok&&/javascript/.test(r.headers.get('content-type')||'');}catch{}
await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=local?'/babylon-local.js':bundled?'./babylon-runtime.js':'https://cdn.babylonjs.com/babylon.js';s.onload=resolve;s.onerror=()=>reject(Error('Unable to load Babylon renderer'));document.head.append(s);});
await import('./client.mjs');
