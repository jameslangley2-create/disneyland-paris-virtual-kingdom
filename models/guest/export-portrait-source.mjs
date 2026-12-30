// Export reproducible editable portrait sculpt geometry for Blender 4.3.
// Usage: BABYLON_LOCAL_JS=/path/to/babylon.js node models/guest/export-portrait-source.mjs /output
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {buildPortraitHair,PORTRAIT_HAIR_STYLES} from './portrait-hair.js';
import {headTopology} from './sculpted-head.js';
import {FACE_PRESET_IDS} from './face-presets.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):'babylonjs');
const target=resolve(process.argv[2]||'portrait-source');await mkdir(target,{recursive:true});
const engine=new B.NullEngine(),scene=new B.Scene(engine),root=new B.TransformNode('head',scene),hair=new B.StandardMaterial('hair',scene);
for(const style of process.argv.slice(3).length?process.argv.slice(3):PORTRAIT_HAIR_STYLES){
 const parts=buildPortraitHair({B,scene,skinHead:root,hair,simple:false,style,bakeSource:true,add:(m,mat,node)=>{m.material=mat;m.parent=node;return m}});
 const bare=parts.filter(m=>!m.metadata.hatOnly).map(m=>({name:m.name,positions:Array.from(m.getVerticesData(B.VertexBuffer.PositionKind)),indices:Array.from(m.getIndices()),uvs:Array.from(m.getVerticesData(B.VertexBuffer.UVKind)),colors:Array.from(m.getVerticesData(B.VertexBuffer.ColorKind))}));
 await writeFile(join(target,style.replaceAll(' ','-')+'-source.json'),JSON.stringify({style,parts:bare}));
 for(const p of parts)p.dispose();
}
// Same topology in all twelve sculpts. A technical artist can edit each
// shape separately in Blender and compare neutral head forms from any angle.
const heads=[];for(const gender of ['male','female'])for(const face of FACE_PRESET_IDS){const t=headTopology({face,gender,nose:'classic'});heads.push({gender,face,positions:t.positions});}
const topo=headTopology({face:'oval',gender:'male',nose:'classic'});
await writeFile(join(target,'heads-source.json'),JSON.stringify({indices:topo.indices,uvs:topo.uvs,heads}));
scene.dispose();engine.dispose();console.log('Exported editable authored hairstyle volumes and twelve independent face shape surfaces.');
