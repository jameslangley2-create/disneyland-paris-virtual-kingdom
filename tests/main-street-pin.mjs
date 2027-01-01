import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mainStreetPin,mainStreetPinArt,OPEN_EDITION_PIN_PRICE} from '../models/pins/main-street.js';
import {buyablePinsById} from '../models/pins/buyable-collection.js';
import {anniversaryPinsById} from '../models/pins/anniversary.js';
import {catalogueFor,stores} from '../ui/shop-catalogue.js';
import {caseysPin,purchaseCaseysPin} from '../models/caseys/attendant.js';
import {storybookPin,purchaseStorybookPin} from '../models/storybook/attendant.js';
const byId=id=>id===mainStreetPin.id?mainStreetPin:{id,name:id,rarity:'Open Edition'};
assert.equal(OPEN_EDITION_PIN_PRICE,50);
assert.equal(mainStreetPin.price,50);
assert.equal(catalogueFor('emporium',byId).items[0].id,mainStreetPin.id);
for(const id of Object.keys(stores).filter(id=>id!=='emporium'))assert(!catalogueFor(id,byId).items.some(i=>i.id===mainStreetPin.id));
const open=new Set(['main-street-usa-pin','castle-pin','cafe-pin','gifts-pin','bakery-pin',caseysPin.id,storybookPin.id,'disney-co-toy-pin','candy-palace-pin']);
const protectedPrices={'alpha-tester-pin':2000,'mouse-icon-pin':150,'fireworks-pin':150,'arcade-pin':150,'castle-holiday-pin':150,'disneyland-hotel-pin':150,'medieval-magic-mickey-knight-pin':150};
for(const id of Object.keys(stores))for(const p of catalogueFor(id,byId).items.filter(i=>i.kind==='pin')) assert.equal(p.price,open.has(p.id)?50:(protectedPrices[p.id]??buyablePinsById[p.id]?.price??anniversaryPinsById[p.id]?.price),p.id);
for(const [pin,buy] of [[caseysPin,purchaseCaseysPin],[storybookPin,purchaseStorybookPin]]){
 const state={coins:49,pins:[],ownedItems:[],displayedPins:[],activePin:null};
 assert.equal(buy(state).status,'insufficient');state.coins=100;
 assert.equal(buy(state).status,'purchased');assert.equal(state.coins,50);assert.equal(state.activePin,pin.id);assert.equal(buy(state).status,'owned');assert.equal(state.coins,50);
}
assert.match(mainStreetPinArt(),/main-street-usa-enamel\.webp/);
assert.equal(readFileSync(new URL('../models/pins/main-street-usa-enamel.webp',import.meta.url)).subarray(8,12).toString(),'WEBP');
console.log('PASS main-street art, Emporium-only, all standard/limited prices and guest helper wallet safeguards');
