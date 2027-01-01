// On the private local server, use its supplied Babylon bundle and real
// multiplayer. A static preview has the same local race simulation, clearly
// labelled practice, and uses the project's standard Babylon CDN.
const loopback=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
let local=false;if(loopback)try{const response=await fetch('/race/capabilities');local=response.ok&&(await response.json()).private===true;}catch{}
window.__thunderLocalServer=local;
await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=local?'/babylon-local.js':'https://cdn.babylonjs.com/babylon.js';s.onload=resolve;s.onerror=()=>reject(Error('Unable to load Babylon renderer'));document.head.append(s);});
await import('./client.mjs');
