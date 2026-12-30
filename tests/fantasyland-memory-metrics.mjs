import {createRequire} from 'node:module';
import {buildSmallWorldDistrict} from '../models/small-world/builder.js';
import {buildFantasylandForecourt} from '../models/fantasyland/forecourt.js';
import {buildImportsExterior} from '../models/small-world-imports/exterior.js';
import {buildPiratesPortal} from '../models/pirates-treasure/room.js';
import {buildJunglePortal} from '../models/jungle-cruise/dock.js';
import {buildLandscapeBelts} from '../models/park-landscape/landscape.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const gradient={addColorStop(){}};const ctx=new Proxy({}, {get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
const lowMemory=process.argv.includes('--low-memory');globalThis.window={innerWidth:390,matchMedia:()=>({matches:true}),addEventListener(){},removeEventListener(){}};
const eng=new B.NullEngine(),scene=new B.Scene(eng);
function metrics(){const tex=scene.textures.reduce((sum,t)=>{const s=t.getSize();return sum+s.width*s.height*(t._texture?.generateMipMaps?4/3:1)*4},0);return {meshes:scene.meshes.length,materials:scene.materials.length,textures:scene.textures.length,textureMiB:+(tex/1048576).toFixed(2),vertices:scene.meshes.reduce((n,m)=>n+m.getTotalVertices(),0),triangles:scene.meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0),heapMiB:+(process.memoryUsage().heapUsed/1048576).toFixed(2)}}
const timer=performance.now();const a=buildFantasylandForecourt(scene,null,()=>true,{compact:true,lowMemory});console.log('court',metrics(),performance.now()-timer);
const b=buildSmallWorldDistrict(scene,null,{reducedMotion:()=>true,compact:true,lowMemory});b.parent=a;console.log('small world',metrics(),performance.now()-timer);
for(const p of [buildPiratesPortal(scene,()=>{},{lowMemory}),buildJunglePortal(scene,()=>{},{lowMemory}),buildImportsExterior(scene,{lowMemory})])p.parent=a;buildLandscapeBelts(scene,'court',{parent:a,compact:true,lowMemory});console.log('complete',metrics(),performance.now()-timer);
scene.dispose();eng.dispose()
