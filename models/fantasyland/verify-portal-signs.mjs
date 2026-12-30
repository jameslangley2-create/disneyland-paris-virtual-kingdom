import assert from 'node:assert/strict';
import {createRequire} from 'node:module';import {resolve} from 'node:path';
const require=createRequire(import.meta.url),B=globalThis.BABYLON=require(resolve(process.env.BABYLON_LOCAL_JS));
const c=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),measureText:()=>({width:10})},{get(o,k){return o[k]??(()=>{})},set(o,k,v){o[k]=v;return true;}});
let unavailable=false;
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return unavailable?undefined:c;}};
const e=new B.NullEngine();e.createCanvas=(w,h)=>new OffscreenCanvas(w,h);
const {buildPiratesPortal}=await import('../pirates-treasure/room.js');
const {buildJunglePortal}=await import('../jungle-cruise/dock.js');
for(const mode of [false,true]){
 unavailable=mode;const s=new B.Scene(e);let pirates=0,jungle=0;
 const p=buildPiratesPortal(s,()=>pirates++),j=buildJunglePortal(s,()=>jungle++);
 assert(p.isEnabled()&&j.isEnabled());assert(p.getChildMeshes().length&&j.getChildMeshes().length);
 const clickPirate=p.getChildMeshes().find(m=>m.name==='portal-compass'),clickJungle=j.getChildMeshes().find(m=>m.name==='jungle-portal-name-sign');
 assert(clickPirate?.isPickable&&clickPirate.actionManager&&clickJungle?.isPickable&&clickJungle.actionManager);
 clickPirate.actionManager.processTrigger(B.ActionManager.OnPickTrigger);clickJungle.actionManager.processTrigger(B.ActionManager.OnPickTrigger);assert(pirates===1&&jungle===1);
 const raw=s.textures.filter(t=>t.name?.endsWith('-raw-fallback'));
 if(mode)assert(raw.length===3,'both labels and compass use readable raw 2D fallback '+raw.map(x=>x.name));else assert(raw.length===0);
 assert(p.getChildMeshes().every(m=>m.getVerticesData(B.VertexBuffer.PositionKind)?.every(Number.isFinite)));
 console.log('PASS',mode?'missing Canvas2D: raw lettering':'normal Canvas2D','both portals build and interact, compass valid, no texture exception');
 s.dispose();
}
e.dispose();
