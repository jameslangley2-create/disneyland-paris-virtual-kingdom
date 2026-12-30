import assert from 'node:assert/strict';
import {fantasylandBounds,fantasylandBlocks, fantasylandCarousel} from '../models/fantasyland/layout.js';
import {parkBoundaryBlocks} from '../models/main-street/park-boundary.js';
import {smallWorldBoarding,smallWorldExit,smallWorldBounds,smallWorldPaths} from '../models/small-world/layout.js';
import {importsReturn,importsRoom,importsEntry,nearImportsEntry,importsBlocks} from '../models/small-world-imports/layout.js';
import {piratesPortalBlocks,piratesReturn} from '../models/pirates-treasure/layout.js';
import {dockBlocks,dockReturn} from '../models/jungle-cruise/dock-layout.js';
import {roomForWorld,inSocialRoom,knownRoom} from '../online/social-rooms.js';
import {socialZone,normalizeSocialData} from '../online/social-presence.js';
import {catalogueFor,shopForGuide} from '../ui/shop-catalogue.js';
import {pinById} from '../models/pins/catalogue.js';
import {pinGuideEntries} from '../models/pins/guide.js';
const blocked=(x,z)=>parkBoundaryBlocks(x,z,.34,true)||fantasylandBlocks(x,z)||piratesPortalBlocks(x,z)||dockBlocks(x,z);
const todo=[[0,-92]],seen=new Set(['0,-92']);
while(todo.length){const[x,z]=todo.shift();for(const [dx,dz] of [[.25,0],[-.25,0],[0,.25],[0,-.25]]){const a=x+dx,b=z+dz,k=a+','+b;if(a< -78||a>fantasylandBounds.maxX||b< -150||b> fantasylandBounds.maxZ||seen.has(k)||blocked(a,b))continue;seen.add(k);todo.push([a,b]);}}
for(const p of [importsReturn,smallWorldBoarding,smallWorldExit,piratesReturn,dockReturn]){const a=Math.round(p.x*4)/4,b=Math.round(p.z*4)/4;assert(seen.has(a+','+b),JSON.stringify(p));}
assert(!blocked(-31,-105));assert(blocked(-31,-95));assert(blocked(-78,-120));assert(blocked(-79,-143));assert(blocked(-56,-150));assert(nearImportsEntry(importsReturn.x,importsReturn.z));assert(!importsBlocks(860,6.6));
assert.equal(socialZone({x:importsReturn.x,y:0,z:importsReturn.z},true),'park');assert.equal(socialZone({x:-77.5,y:0,z:-149.5},true),'park');assert.equal(socialZone({x:-79,y:0,z:-149.5},true),null);assert.equal(socialZone({x:-60,y:0,z:-149.5},false),null);
assert(knownRoom('small-world-imports'));assert.equal(roomForWorld({imports:{inside:true}}),'small-world-imports');assert(inSocialRoom({x:860,y:0,z:0},'small-world-imports'));assert(!inSocialRoom({x:840,y:0,z:0},'small-world-imports'));assert.equal(socialZone({x:860,y:0,z:6},true,true,'small-world-imports'),'small-world-imports');
assert.equal(shopForGuide({imports:true,shopkeeper:true}),'imports');
const c=catalogueFor('imports',pinById,pinById('esmeralda-pin')),pins=c.items.filter(x=>x.kind==='pin');
assert.deepEqual(pins.map(p=>[p.id,p.price]),[['vmk-fantasyland-castle-pin',50],['vmk-hong-kong-fantasyland-pin',50]]);
for(const p of pins){assert(!catalogueFor('boutique',pinById).items.some(i=>i.id===p.id));assert.equal(pinGuideEntries().find(i=>i.id===p.id).offers[0].shopId,'imports');}
console.log('PASS connected district routes',seen.size,'cells; new indoor/outdoor social envelopes; two authentic 50-credit pins and updated Pin Guide');
