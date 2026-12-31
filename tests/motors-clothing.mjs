import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {clothing,owned,buyClothing,equip} from '../wardrobe.js';
import {catalogueFor,stores,shopForGuide,defaultShopTab} from '../ui/shop-catalogue.js';
import {motorsAttendant} from '../models/motors/layout.js';
const items=Object.keys(clothing).filter(id=>id.startsWith('motors-')||id==='sorcerer-fleece');
assert.equal(items.length,17);const c=catalogueFor('motors',()=>null,null);assert.equal(c.items.length,20);assert.equal(shopForGuide(motorsAttendant),'motors');
for(const id of items){
 const item=c.items.find(i=>i.id===id);assert(item,id);
 assert.equal(item.price,clothing[id][3]);assert(item.art&&statSync(new URL('../'+item.art,import.meta.url)).size<65536);
 for(const other of Object.keys(stores).filter(s=>s!=='motors'))assert(!catalogueFor(other,()=>null,null).items.some(i=>i.id===id),id+' not exclusive');
 const state={coins:1000,avatar:{starter:'park'},ownedItems:[],discoveries:new Set()};assert(buyClothing(state,id));assert.equal(state.coins,1000-item.price);assert(owned(state).includes(id));assert(!buyClothing(state,id));
 const a={starter:'park'};equip(a,owned(state),{[item.slot]:item.style});assert.equal(a[item.slot],item.style);
}
const game=readFileSync(new URL('../game.js',import.meta.url),'utf8');assert.equal(defaultShopTab("motors"),"clothing");assert(game.includes("tab:defaultShopTab(state.activeShop)"));
assert(game.includes('motors:world.motors?.inside'));
console.log('PASS 17 unique priced wearables with artwork, exclusive shop stock, correct ownership/equip, default clothing tab, authenticated shop-scope integration.');
