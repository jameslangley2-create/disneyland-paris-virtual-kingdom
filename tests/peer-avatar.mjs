import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
const require=createRequire(import.meta.url);const B=globalThis.BABYLON=require('babylonjs');
const oldFetch=globalThis.fetch;globalThis.fetch=async(input,init)=>String(input).startsWith('file:')?new Response(await readFile(new URL(input))):oldFetch(input,init);
const {createPeerAvatar,normalizePeerAppearance}=await import('../online/peer-avatar.js');
const studio=await import('../models/guest/stylised.js');
const engine=new B.NullEngine(),scene=new B.Scene(engine);
const counts=()=>['meshes','materials','textures','lights','skeletons','transformNodes'].map(k=>scene[k].length);
const base=counts(),look=normalizePeerAppearance({gender:'female',face:'round',skin:'#d6a27e',eyes:'green',hair:'#241b18',hairStyle:'layered waves',beard:'none',build:'slim',hat:'stitch ears',outfitStyle:'varsity',bottoms:'jeans',shoes:'trainers',glasses:'round',name:'private',email:'private@example.com',meshUrl:'https://bad.example',coins:999});
assert(!('name'in look)&&!('email'in look)&&!('meshUrl'in look)&&!('coins'in look));
assert.equal(look.outfit,'#21395c');assert.equal(look.trousers,'#486987');
assert.equal(normalizePeerAppearance({skin:'url(https://bad.example)',hairStyle:'<script>',outfit:'#b02132'}).outfitStyle,'letter');
assert.equal(normalizePeerAppearance({outfitStyle:'fantasy sorcerer tunic',outfit:'#b02132'}).outfitStyle,'fantasy sorcerer tunic');
for(const highDetail of [true,false]){
 const peer=createPeerAvatar(scene,look,()=>{}, {studio,highDetail});
 assert.equal(peer.highDetail,highDetail);let children=peer.root.getChildMeshes();assert(children.length>50);
 assert(children.some(m=>m.name==='avatar-tailored-jacket'));assert(children.some(m=>m.name==='avatar-stitch-ear-outer'&&m.isEnabled()));
 for(const m of children)if(m.getTotalVertices()>0)assert(m.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite));
 peer.root.position.set(2,0,1);for(let i=0;i<10;i++){peer.root.position.z+=.08;peer.step(.016,true,i<6);}
 peer.applyLook({...look,hat:'round ears',gender:'male',hairStyle:'taper fade',outfitStyle:'letter',bottoms:'shorts',shoes:'high tops',beard:'short boxed beard',glasses:'none'});
 children=peer.root.getChildMeshes();assert(children.some(m=>m.name==='avatar-round-ear'&&m.isEnabled()));assert(!children.some(m=>m.name==='avatar-stitch-ear-outer'&&m.isEnabled()));
 peer.dispose();peer.dispose();assert.deepEqual(counts(),base,'peer resources fully disposed, '+highDetail);
}
console.log('PASS authored remote rig at two detail levels, garment and headwear changes, animation, safe normalization and scene cleanup');
scene.dispose();engine.dispose();
