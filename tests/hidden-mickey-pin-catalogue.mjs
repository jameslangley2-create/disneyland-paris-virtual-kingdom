import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {hiddenMickeyPins,HIDDEN_MICKEY_SERIES,HIDDEN_MICKEY_CHEST_PIN_IDS,HIDDEN_MICKEY_QUEST_PIN_IDS} from '../models/pins/hidden-mickey-2019.js';
import {pinCatalog,pinById,pinArtwork} from '../models/pins/catalogue.js';
import {pinGuideEntries,filterPins} from '../models/pins/guide.js';
import {catalogueFor,stores} from '../ui/shop-catalogue.js';
import {pinbookModel,pinbookCategory,validFavorites} from '../ui/pinbook.js';
import {PIRATE_TREASURE_PIN_IDS,PIRATE_TREASURE_SHORT_FILM_IDS} from '../models/pirates-treasure/protocol.js';
const approved=[['barn-dance','Barn Dance'],['barnyard-concert','Barnyard Concert'],['plane-crazy','Plane Crazy'],['skeleton-dance','Skeleton Dance'],['steamboat-willie','Steamboat Willie'],['steamboat-willie-chaser','Steamboat Willie (Chaser)'],['two-gun-mickey','Two Gun Mickey']];
assert.equal(hiddenMickeyPins.length,7);const ids=approved.map(([slug])=>'hm-2019-'+slug+'-pin');assert.deepEqual(hiddenMickeyPins.map(p=>p.id),ids);assert.deepEqual(hiddenMickeyPins.map(p=>p.name),approved.map(([,name])=>name));
const provenance=JSON.parse(readFileSync(new URL('../models/pins/hidden-mickey-2019/asset-provenance.json',import.meta.url),'utf8'));assert.equal(provenance.artworks.length,7);assert.equal(provenance.artworks.filter(a=>a.original_sha256).length,5);assert.equal(provenance.artworks.filter(a=>a.derived_from==='hidden-mickey-enlarged-finish-review.png').length,2);
for(const [slug,name] of approved){
 const id='hm-2019-'+slug+'-pin',p=pinById(id);assert(p===pinCatalog[id]);assert(p.name===name&&p.series===HIDDEN_MICKEY_SERIES&&!Object.hasOwn(p,'price')&&!p.shop);assert.equal(p.tradeable,HIDDEN_MICKEY_CHEST_PIN_IDS.includes(id));assert(!p.retired);
 const data=readFileSync(new URL('../models/pins/hidden-mickey-2019/'+slug+'.webp',import.meta.url)),meta=provenance.artworks.find(a=>a.slug===slug);assert.equal(data.subarray(0,4).toString(),'RIFF');assert.equal(data.subarray(8,12).toString(),'WEBP');assert.equal(createHash('sha256').update(data).digest('hex'),meta.sha256);assert(meta.dimensions.every(n=>n<=512&&n>180));assert.equal(meta.bytes,data.length);
 const img=pinArtwork(p);assert(img.includes('hidden-mickey-2019/'+slug+'.webp')&&img.includes('width="89"')&&img.includes('hm-2019-pin-art'));assert(!img.includes('https://pinandpop')&&!img.includes('https://parkbound'));
}
assert.deepEqual(HIDDEN_MICKEY_QUEST_PIN_IDS,['hm-2019-barnyard-concert-pin','hm-2019-steamboat-willie-pin']);assert.match(pinById(HIDDEN_MICKEY_QUEST_PIN_IDS[0]).acquisition.unlock,/10 distinct/);assert.match(pinById(HIDDEN_MICKEY_QUEST_PIN_IDS[1]).acquisition.unlock,/all 20/);
assert.equal(HIDDEN_MICKEY_CHEST_PIN_IDS.length,5);assert.deepEqual(new Set(HIDDEN_MICKEY_CHEST_PIN_IDS),new Set(PIRATE_TREASURE_SHORT_FILM_IDS));assert(HIDDEN_MICKEY_CHEST_PIN_IDS.every(id=>!PIRATE_TREASURE_PIN_IDS.includes(id)));assert(HIDDEN_MICKEY_QUEST_PIN_IDS.every(id=>!PIRATE_TREASURE_PIN_IDS.includes(id)&&!PIRATE_TREASURE_SHORT_FILM_IDS.includes(id))); 
const stock=new Set(Object.keys(stores).flatMap(s=>catalogueFor(s,pinById,pinById('esmeralda-pin')).items.filter(i=>i.kind==='pin').map(i=>i.id)));assert(ids.every(id=>!stock.has(id)));
const entries=pinGuideEntries(),series=filterPins(entries,{series:HIDDEN_MICKEY_SERIES});assert.equal(series.length,7);for(const e of series){assert.equal(e.availability,'reward');assert.equal(e.treasureEligible,HIDDEN_MICKEY_CHEST_PIN_IDS.includes(e.id));assert(!e.offers.length&&!e.prices.length);assert.equal(pinbookCategory(e),'magic');}
const owned=HIDDEN_MICKEY_QUEST_PIN_IDS,model=pinbookModel(entries,owned,{category:'magic'});assert.equal(model.current.total,7);assert.equal(model.current.owned,2);assert.equal(model.visible.length,7);assert.equal(model.pageCount,1);assert.equal(model.sections.length,1);assert.equal(model.sections[0].total,7);assert.equal(model.sections[0].owned,2);assert.equal(pinbookModel(entries,owned,{category:'magic',filter:'missing'}).visible.length,5);assert.equal(pinbookModel(entries,owned,{category:'magic',filter:'owned'}).visible.length,2);assert.deepEqual(validFavorites(ids,model),owned);
console.log('PASS seven approved art hashes, exact two bound milestones, five eligible tradeable rare chest pins, no shop stock, Special Collectibles counts and ownership filters');
