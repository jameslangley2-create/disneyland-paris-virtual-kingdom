import assert from 'node:assert/strict';
import {anniversaryPinsById} from '../models/pins/anniversary.js';
import {buyablePinsById} from '../models/pins/buyable-collection.js';
import {catalogueFor,shopForGuide,stores} from '../ui/shop-catalogue.js';
const pinById=id=>({id,name:id,rarity:'Collectible'});
const fortune={id:'esmeralda-pin',name:'Esmeralda’s Fortune'};
const expected={
 emporium:[['main-street-usa-pin',50],['castle-pin',50],['mouse-icon-pin',150],['fireworks-pin',150],['arcade-pin',150]],
 'pin-stall':[['alpha-tester-pin',2000],['castle-pin',50],['mouse-icon-pin',150],['fireworks-pin',150]],
 hotel:[['disneyland-hotel-pin',150]],caseys:[['caseys-hotdog-pin',50]],storybook:[['storybook-store-pin',50]],
 sirMickeys:[['medieval-magic-mickey-knight-pin',150]],disneyCo:[['disney-co-toy-pin',50]],candy:[['candy-palace-pin',50]],boutique:[['castle-holiday-pin',150]],
 cafe:[['cafe-pin',50]],arcade:[['arcade-pin',150]],gifts:[['gifts-pin',50]],bakery:[['bakery-pin',50]]
};
for(const [id,list] of Object.entries(expected)){
 const c=catalogueFor(id,pinById,fortune);assert.deepEqual(c.items.filter(i=>i.kind==='pin'&&!Object.hasOwn(buyablePinsById,i.id)&&!Object.hasOwn(anniversaryPinsById,i.id)).map(i=>[i.id,i.price]),list,id);
 assert(!c.items.some(i=>!['pin','clothing','reward'].includes(i.kind)));
 assert.equal(c.items.filter(i=>i.kind==='reward').length,id==='emporium'?1:0);
}
assert.equal(catalogueFor('unknown',pinById,fortune),null);
assert.deepEqual(catalogueFor('disneyCo',pinById,fortune).items.filter(i=>i.kind==='clothing').map(i=>i.id).sort(),['ears','roses','crimson','royal'].sort());
assert.deepEqual(catalogueFor('boutique',pinById,fortune).items.filter(i=>i.kind==='clothing').map(i=>i.id).sort(),['knit','royal','coat','roses'].sort());
assert.equal(shopForGuide({fortune:true,emporium:true,shopkeeper:true}),null);
for(const [g,id] of [[{lobby:true},'hotel'],[{caseys:true},'caseys'],[{storybook:true},'storybook'],[{shopkeeper:true,boutique:true},'boutique'],[{shopkeeper:true,disneyCo:true},'disneyCo'],[{shopkeeper:true,candy:true},'candy'],[{shopkeeper:true,emporium:true},'emporium']])assert.equal(shopForGuide(g),id);
assert.equal(shopForGuide({admissionStaff:true}),null);
console.log('PASS existing merchant inventory and prices, clothing permissions, fortune reward and NPC routes');
