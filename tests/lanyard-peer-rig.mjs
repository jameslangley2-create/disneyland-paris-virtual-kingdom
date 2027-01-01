import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
const B=globalThis.BABYLON=createRequire(import.meta.url)('babylonjs');
const oldFetch=globalThis.fetch;globalThis.fetch=async(input,init)=>String(input).startsWith('file:')?new Response(await readFile(new URL(input))):oldFetch(input,init);
const {createPeerAvatar}=await import('../online/peer-avatar.js');
const studio=await import('../models/guest/stylised.js');
const e=new B.NullEngine(),s=new B.Scene(e),counts=()=>['meshes','materials','textures','lights','skeletons','transformNodes'].map(k=>s[k].length),before=counts();
for(const highDetail of [true,false]){
 const p=createPeerAvatar(s,{gender:'male',hairStyle:'classic',outfitStyle:'varsity',bottoms:'jeans',shoes:'trainers'},null,{studio,highDetail});
 assert.equal(typeof p.setFavoritePins,'function');
 assert(!p.root.getChildMeshes().some(m=>/collector-pin-(enamel|rim|inset)|collector-lanyard-medallion/.test(m.name)),'no decorative fake pin geometry');
 p.setFavoritePins(['castle-pin','cafe-pin','medieval-magic-mickey-knight-pin','hm-2019-barn-dance-pin','fireworks-gold-medal','gifts-pin']);
 // NullEngine intentionally has no browser image/canvas. The rig remains
 // fully renderable and cleanup-safe; WebGL atlas art is tested separately.
 p.applyLook({gender:'female',hairStyle:'long',outfitStyle:'letter',bottoms:'shorts',shoes:'high tops'});
 p.step(.016,true,false);
 p.setFavoritePins([]);p.dispose();p.dispose();assert.deepEqual(counts(),before,'peer resources fully disposed');
}
s.dispose();e.dispose();console.log('PASS existing high/low detail peer rig accessory API, no fake pin geometry, wardrobe pose and resource disposal.');
