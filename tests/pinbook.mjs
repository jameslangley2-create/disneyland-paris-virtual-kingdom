import assert from 'node:assert/strict';
import {pinCatalog,pinArtwork} from '../models/pins/catalogue.js';
import {pinGuideEntries} from '../models/pins/guide.js';
import {PINBOOK_CATEGORIES,PINBOOK_PAGE_SIZE,pinbookCategory,pinbookModel,validFavorites} from '../ui/pinbook.js';
const entries=pinGuideEntries(Date.parse('2026-12-30T19:00:00Z')),ids=Object.values(pinCatalog).filter(p=>!p.retired).map(p=>p.id),known=entries.map(e=>e.id);
assert.deepEqual(new Set(known),new Set(ids));assert.equal(new Set(known).size,known.length);
const owned=known.filter((_,i)=>i%2===0),duplicates=[...owned,owned[0],'bogus-id',null],m=pinbookModel([...entries,entries[0]],duplicates);
assert.equal(m.total,ids.length);assert.equal(m.collected,owned.length);assert.equal(m.groups.reduce((n,c)=>n+c.total,0),ids.length);assert.equal(m.groups.reduce((n,c)=>n+c.owned,0),owned.length);
assert.equal([...m.globalSeries.values()].reduce((n,v)=>n+v.total,0),ids.length);assert.equal([...m.globalSeries.values()].reduce((n,v)=>n+v.owned,0),owned.length);
const allCategorized=[];
const magic=m.groups.find(c=>c.id==='magic');assert.equal(magic?.total,9);assert.equal(magic.pins.filter(e=>e.series==='2019 Hidden Mickey · Disney Short Films').length,7);assert.equal(magic.pins.filter(e=>e.series==='Kingdom Magic'&&e.id==='fireworks-magic-pin'&&e.availability==='reward').length,1);
for(const category of PINBOOK_CATEGORIES.filter(c=>m.groups.some(g=>g.id===c.id))){
 const a=pinbookModel(entries,owned,{category:category.id});assert(a.current.total>0,category.id);
 allCategorized.push(...a.current.pins.map(e=>e.id));
 for(const filter of ['all','owned','missing']){
  const base=pinbookModel(entries,owned,{category:category.id,filter,pageSize:3});const seen=[];
  for(let page=0;page<base.pageCount;page++){
   const next=pinbookModel(entries,owned,{category:category.id,filter,pageSize:3,page});
   assert(next.visible.length<=3);seen.push(...next.visible.map(e=>e.id));
   for(const section of next.sections){assert(section.total>=section.owned);assert(section.items.every(e=>e.series===section.name));assert(section.global.total>=section.total);}
  }assert.deepEqual(seen,base.filtered.map(e=>e.id));assert.equal(new Set(seen).size,seen.length);
 }
 assert.equal(pinbookModel(entries,owned,{category:category.id,query:'zz-no-such-pin'}).visible.length,0);
}
assert.deepEqual(new Set(allCategorized),new Set(ids));assert.equal(allCategorized.length,ids.length);
const limited=entries.filter(e=>e.series==='25th Anniversary Collection');assert.equal(limited.length,6);assert(entries.filter(e=>/Limited Edition|Limited Release/i.test(e.rarity)).every(e=>pinbookCategory(e)==='limited'));assert(limited.every(e=>pinbookCategory(e)==='limited'&&e.availability==='buyable'));
const expired=pinGuideEntries(Date.parse('2027-01-14T00:00:00Z')).filter(e=>e.series==='25th Anniversary Collection');assert(expired.every(e=>e.availability==='unavailable'));
assert.deepEqual(validFavorites([...owned.slice(0,6),owned[0],'bogus-id',...known.filter(id=>!owned.includes(id))],m),owned.slice(0,5));assert.equal(PINBOOK_PAGE_SIZE,9);
for(const e of entries)assert(pinArtwork(e.pin).includes('pin-art'),e.id);
console.log('PASS '+ids.length+' actual catalogue IDs, exclusive category/series counts, ownership and search filters, pagination, five valid favourites, real art, live anniversary availability and expired offer');
