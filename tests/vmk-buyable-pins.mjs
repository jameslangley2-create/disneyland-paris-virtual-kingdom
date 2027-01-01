import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {buyablePins,buyablePinsById,buyablePinArt,RETIRED_PIN_IDS} from '../models/pins/buyable-collection.js';
import {catalogueFor,stores} from '../ui/shop-catalogue.js';
import {normalizeProfile} from '../online/progress.js';
const expected=['Aladdin','Alice in Wonderland','Autopia','Blank Pin','Cinderella','Disney-MGM Studio','Disney’s Animal Kingdom','Disney’s California Adventure','Dumbo','Epcot','Fantasyland Castle (2/9)','Hong Kong – Fantasyland','Hong Kong – Main Street USA','Nightmare Before Christmas','Rocketship','Snow White','The Haunted Mansion (1/9)','The Matterhorn (7/9)','The Pirates of the Caribbean (6/9)','Unopened Ring Box (Blue)','Unopened Ring Box (Red)'];
assert.deepEqual(buyablePins.map(p=>p.name),expected);
assert.equal(new Set(buyablePins.map(p=>p.id)).size,21);
const manifest=JSON.parse(readFileSync(new URL('../models/pins/wiki-originals/sources.json',import.meta.url),'utf8'));
assert.equal(Object.keys(manifest.items).length,21);
assert.equal(new Set(buyablePins.map(p=>p.artwork)).size,21);
assert.equal(new Set(Object.values(manifest.items).map(p=>p.sha256)).size,21);
assert.equal(new Set(buyablePins.filter(p=>!p.retired).map(p=>p.shop)).size,8);
const byId=id=>buyablePinsById[id]??{id,name:id,rarity:'Existing'};
for(const pin of buyablePins){
 const appearances=Object.keys(stores).flatMap(s=>catalogueFor(s,byId).items.filter(i=>i.id===pin.id).map(i=>({shop:s,item:i})));
 assert.equal(appearances.length,pin.retired?0:1,pin.id);if(!pin.retired){assert.equal(appearances[0].shop,pin.shop);assert.equal(appearances[0].item.price,pin.price);}
 assert.equal(pin.price,pin.historicStatus==='open'?50:150);assert(pin.id.length<=80);
 const meta=manifest.items[pin.id];assert.equal(meta.name,pin.name);assert.equal(meta.file,pin.artwork.split('/').at(-1));assert.match(meta.sourceImage,/^https:\/\/static\.wikia\.nocookie\.net\/myvmks\/images\//);const bytes=readFileSync(new URL('../models/pins/'+pin.artwork,import.meta.url));assert.equal(bytes.subarray(8,12).toString(),'WEBP');assert.equal(createHash('sha256').update(bytes).digest('hex'),meta.sha256);assert.match(buyablePinArt(pin),/<svg.*<image/s);assert(!buyablePinArt(pin).includes('https:'));assert.match(buyablePinArt(pin,'small'),/pin-art small/);
 if(pin.historicStatus==='magic')assert.match(pin.detail,/No opening or magic effect/);
}
assert.equal(buyablePins.filter(p=>p.price===50).length,13);assert.equal(buyablePins.filter(p=>p.price===150).length,8);
assert.deepEqual(buyablePins.filter(p=>p.retired).map(p=>p.id).sort(),[...RETIRED_PIN_IDS].sort());
const ids=buyablePins.map(p=>p.id),profile=normalizeProfile({coins:0,version:21,pins:ids,ownedItems:ids,displayedPins:ids,activePin:ids[0]},{validPin:id=>Object.hasOwn(buyablePinsById,id)});
assert.deepEqual(profile.pins,ids);assert.deepEqual(profile.ownedItems,ids);assert.equal(profile.displayedPins.length,15);assert.equal(profile.activePin,ids[0]);
const src=readFileSync(new URL('../game.js',import.meta.url),'utf8');
const shared=readFileSync(new URL('../models/pins/catalogue.js',import.meta.url),'utf8');assert.match(shared,/\.\.\.buyablePinsById/);assert.match(shared,/return buyablePinArt\(pin,size\)/);assert.match(src,/import \{pinById,pinArtwork\} from .*catalogue\.js/);for(const [store,canonical] of [['hotel','hotelPin'],['caseys','caseysPin'],['storybook','storybookPin']])assert(src.includes(`id==="${store}"&&canonical.id===${canonical}.id`));
console.log('PASS exact 21-source-item list, 13 open/8 special and magic-themed, unique byte-preserved wiki source images, eight themed stores, no duplicate new SKU, saved inventory and 15-slot display limit');
