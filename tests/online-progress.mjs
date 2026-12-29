import assert from 'node:assert/strict';
import {normalizeProfile,applyAccountEconomy,createOperationQueue} from '../online/progress.js';
const p=normalizeProfile({avatar:{name:'Test',starter:'park'},coins:250,pins:['castle-pin','castle-pin','fake'],displayedPins:['fake','castle-pin'],activePin:'fake',ownedItems:['wear:navy','malicious'],discoveries:['emporium','other'],meetGreetings:['mickey','bad'],version:2},{validPin:id=>id==='castle-pin',validClothing:id=>id==='navy'});
assert.deepEqual(p.pins,['castle-pin']);assert.deepEqual(p.displayedPins,['castle-pin']);assert.equal(p.activePin,null);assert.deepEqual(p.ownedItems,['wear:navy']);assert.deepEqual(p.discoveries,['emporium']);assert.deepEqual(p.meetGreetings,['mickey']);
const state={coins:900,avatar:{name:'Guest User'},pins:['guest-only']};assert(applyAccountEconomy(state,p));assert.equal(state.coins,250);assert.equal(state.avatar.name,'Guest User');assert.deepEqual(state.pins,['castle-pin']);
assert.equal(normalizeProfile({...p,coins:-1}),null);assert.equal(normalizeProfile({...p,version:-1}),null);
const q=createOperationQueue(),order=[];await Promise.allSettled([q.run(async()=>{order.push('first-start');await new Promise(r=>setTimeout(r,2));order.push('first-end');throw Error('fail') }),q.run(async()=>{order.push('second')})]);assert.deepEqual(order,['first-start','first-end','second']);assert.equal(q.pending,0);
console.log('PASS account economy normalization, guest avatar separation, serialized mutation queue and failed-operation recovery');
