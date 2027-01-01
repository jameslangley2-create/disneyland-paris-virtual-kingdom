// Exact old/new registry and artwork contract, using an isolated live0048 worktree.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {pinCatalog,pinById,pinArtwork} from '../models/pins/catalogue.js';
import {authenticPinReferences} from '../models/pins/authentic-reference.js';
import {pinGuideEntries,filterPins} from '../models/pins/guide.js';
import {pinbookModel,pinbookCategory} from '../ui/pinbook.js';
import {catalogueFor,stores} from '../ui/shop-catalogue.js';
const base=process.env.VK_BASELINE||resolve('../authentic-pin-baseline');
const at=p=>import(pathToFileURL(resolve(base,p)).href);
const old=await at('models/pins/catalogue.js'),oldGuide=await at('models/pins/guide.js'),oldBook=await at('ui/pinbook.js'),oldShop=await at('ui/shop-catalogue.js');
const REPLACED=['castle-holiday-pin','disneyland-hotel-pin','castle-pin','gifts-pin','mouse-icon-pin','fireworks-pin','halloween-pin','fireworks-treasure-pin','castle-fireworks-game-pin','character-master-pin','esmeralda-pin','fireworks-bronze-medal','fireworks-silver-medal','fireworks-gold-medal','fireworks-champion-pin'];
const KEPT=['disney-co-toy-pin','candy-palace-pin','caseys-hotdog-pin','storybook-store-pin','cafe-pin','arcade-pin','bakery-pin','main-street-usa-pin','winter-pin','alpha-tester-pin'];
const provenance=JSON.parse(readFileSync(new URL('../models/pins/authentic-reference/provenance.json',import.meta.url),'utf8'));
assert.deepEqual(new Set(Object.keys(authenticPinReferences)),new Set(REPLACED));assert.deepEqual(new Set(Object.keys(provenance)),new Set(REPLACED));
assert.deepEqual(Object.keys(pinCatalog),Object.keys(old.pinCatalog));assert.equal(new Set(Object.values(authenticPinReferences).map(x=>x.sourceURL)).size,15);
const clean=markup=>{let s=markup.replace(/\/authentic-pin-(?:replacement|baseline)\//g,'/VK/');const ids=[...s.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);for(const [i,id] of ids.entries())s=s.split(id).join('gradient-'+i);return s;};
for(const [id,p] of Object.entries(pinCatalog)){
 const {artReference,...metadata}=p;assert.deepEqual(metadata,old.pinCatalog[id],id+' identical gameplay metadata');
 if(REPLACED.includes(id)){
  const r=provenance[id];assert(artReference&&artReference.name===r.name&&artReference.series===r.series&&artReference.sourceURL===r.sourceURL&&artReference.relationship===r.relationship);
  const bytes=readFileSync(new URL('../models/pins/authentic-reference/'+id+'.webp',import.meta.url));assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.subarray(8,12).toString(),'WEBP');assert.equal(createHash('sha256').update(bytes).digest('hex'),r.artworkSha256);assert.deepEqual(r.artworkSize,[512,512]);assert(bytes.length<100000);
  assert.match(pinArtwork(p),/authentic-reference-art/);assert.match(pinArtwork({id},'small'),new RegExp(id+'\\.webp'));assert(!pinArtwork(p).includes('http://')&&!pinArtwork(p).includes('https://'));
 }else{
  assert.equal(artReference,undefined);assert.equal(clean(pinArtwork(p)),clean(old.pinArtwork(old.pinCatalog[id])),id+' untouched art');
  assert.equal(clean(pinArtwork(p,'small')),clean(old.pinArtwork(old.pinCatalog[id],'small')),id+' untouched small art');
 }
}
for(const id of KEPT)assert(!pinById(id).artReference);
const now=Date.UTC(2027,0,1,4),after=pinGuideEntries(now),before=oldGuide.pinGuideEntries(now);assert.equal(after.length,before.length);
const gameFields=e=>({id:e.id,name:e.name,rarity:e.rarity,series:e.series,release:e.release,availability:e.availability,prices:e.prices,places:e.places,treasureEligible:e.treasureEligible,unlock:e.unlock,rewardKind:e.rewardKind,offers:e.offers.map(({shopId,shop,location,price,fallbackOnly})=>({shopId,shop,location,price,fallbackOnly}))});
for(const e of after){const prior=before.find(x=>x.id===e.id);assert.deepEqual(gameFields(e),gameFields(prior),e.id+' identical offer/reward metadata');assert.equal(pinbookCategory(e),oldBook.pinbookCategory(prior));if(REPLACED.includes(e.id)){assert(e.source.includes('reference')||e.source.includes('VMK'));assert(e.artReference?.name);assert(filterPins(after,{query:e.artReference.name}).some(x=>x.id===e.id));}}
const owned=[...REPLACED,...KEPT.slice(0,3)];const groups=m=>m.groups.map(({id,total,owned})=>[id,total,owned]);assert.deepEqual(groups(pinbookModel(after,owned)),groups(oldBook.pinbookModel(before,owned)));
for(const shop of Object.keys(stores)){
 const a=catalogueFor(shop,pinById,pinById('esmeralda-pin'),now),b=oldShop.catalogueFor(shop,old.pinById,old.pinById('esmeralda-pin'),now);const offers=m=>m.items.map(({id,kind,price,featured,rarity})=>({id,kind,price,featured,rarity}));assert.deepEqual(offers(a),offers(b),shop+' unchanged SKU/price/eligibility');
}
const artworkFiles=readdirSync(new URL('../models/pins/authentic-reference/',import.meta.url)).filter(x=>x.endsWith('.webp'));assert.equal(artworkFiles.length,15);
console.log('PASS exact '+Object.keys(pinCatalog).length+' pin identities and metadata, all old/new prices/acquisition/trade/category/ownership counts, 15 replacement art digests/provenance, 10 excluded pins and every other artwork identical, all shop lists unchanged');
