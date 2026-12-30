import assert from 'node:assert/strict';
import {anniversaryPins,anniversarySaleActive,anniversaryStock,anniversaryDialogue,ANNIVERSARY_END_ISO} from '../models/pins/anniversary.js';
import {pinById,pinArtwork} from '../models/pins/catalogue.js';
import {pinGuideEntries} from '../models/pins/guide.js';
import {catalogueFor,stores,shopForGuide} from '../ui/shop-catalogue.js';
import {guideLayout,guideInRange,guideBlocks} from '../models/park-guides/layout.js';
import {PIRATE_TREASURE_PIN_IDS} from '../models/pirates-treasure/protocol.js';
import {existsSync} from 'node:fs';
const end=Date.parse(ANNIVERSARY_END_ISO),start=end-86400000;
assert.equal(anniversaryPins.length,6);assert.equal(new Set(anniversaryPins.map(p=>p.id)).size,6);assert(anniversarySaleActive(start));assert(!anniversarySaleActive(end));assert.equal(anniversaryStock(end).length,0);assert.equal(anniversaryStock(start).length,6);
const host=guideLayout.find(g=>g.anniversaryHost);assert(host&&host.name==='Chloé');assert.equal(shopForGuide(host),'pin-stall');assert(guideInRange(host,{x:host.x+1,z:host.z,y:0},false));assert(guideBlocks([host],host.x,host.z));
assert.match(anniversaryDialogue(start).greeting,/500 credits/);assert.match(anniversaryDialogue(start).details,/3,000/);assert.match(anniversaryDialogue(end).greeting,/retired/);
for(const p of anniversaryPins){
 assert.equal(p.price,500);assert(existsSync(new URL('../models/pins/'+p.artwork,import.meta.url)));assert(pinArtwork(pinById(p.id)).includes('radialGradient'));assert(!PIRATE_TREASURE_PIN_IDS.includes(p.id));
 for(const s of Object.keys(stores)){const matches=catalogueFor(s,pinById,null,start).items.filter(i=>i.id===p.id);assert.equal(matches.length,s==='pin-stall'?1:0);if(matches.length)assert.equal(matches[0].price,500);}
 const on=pinGuideEntries(start).find(e=>e.id===p.id),off=pinGuideEntries(end).find(e=>e.id===p.id);
 assert.equal(on.availability,'buyable');assert.deepEqual(on.prices,[500]);assert.equal(on.offers[0].shopId,'pin-stall');assert.equal(off.availability,'unavailable');assert.equal(off.offers.length,0);assert.match(off.unlock,/Existing owners|existing owners/);assert(pinById(p.id));
}
console.log('PASS six original collectible photos, two-week sale cutoff, individual price, exclusive Esplanade shop, retired catalogue and NPC copy.');
