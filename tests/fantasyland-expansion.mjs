import assert from 'node:assert/strict';
import {fantasylandBounds as F,fantasylandBlocks as courtBlocked,fantasylandBuildings,fantasylandBeds,fantasylandCarousel,snowWhiteEntrance,snowWhiteReturn,snowWhiteQueueRails,nearSnowWhiteEntrance,fantasylandBenches} from '../models/fantasyland/layout.js';
import {smallWorldBounds,smallWorldConnection as C,smallWorldBoarding,smallWorldExit,smallWorldPaths,smallWorldWalks} from '../models/small-world/layout.js';
import {sirMickeysEntry,sirMickeysReturn,nearSirMickeysEntry} from "../models/sir-mickeys/layout.js";
import {importsEntry,importsReturn,nearImportsEntry} from '../models/small-world-imports/layout.js';
import {piratesPortal,piratesReturn,piratesPortalBlocks,nearPiratesPortal} from '../models/pirates-treasure/layout.js';
import {dock,dockReturn,dockBlocks,nearDock} from '../models/jungle-cruise/dock-layout.js';
import {parkBoundaryBlocks} from '../models/main-street/park-boundary.js';
import {castleGalleryBlocks} from '../models/castle/interior-layout.js';
import {standPosition} from '../park-collision.js';
const blocked=(x,z)=>courtBlocked(x,z)||parkBoundaryBlocks(x,z,.34,true)||piratesPortalBlocks(x,z)||dockBlocks(x,z);
assert.deepEqual(F,{minX:-31,maxX:40,minZ:-132,maxZ:-91});
assert.deepEqual(C,{x:-31,z:-106,minZ:-116,maxZ:-96});
assert.equal(fantasylandBuildings.length,3,'only Snow White, authorized cottage and Sir Mickey’s, no unapproved filler');assert(fantasylandBuildings.some(b=>b.id==='sir-mickeys')&&fantasylandBuildings.some(b=>b.id==='seven-dwarfs-cottage'));
assert(piratesPortal.x<310&&dock.x>310&&piratesPortal.z===dock.z,'flank upstairs Fireworks staircase');assert(!castleGalleryBlocks(piratesReturn.x,piratesReturn.z)&&!castleGalleryBlocks(dockReturn.x,dockReturn.z));
assert(nearPiratesPortal(piratesReturn.x,piratesReturn.z)&&nearDock(dockReturn.x,dockReturn.z));
assert(nearSnowWhiteEntrance(snowWhiteEntrance.x,snowWhiteEntrance.z)&&!nearSnowWhiteEntrance(snowWhiteReturn.x,snowWhiteReturn.z));
assert(nearImportsEntry(importsReturn.x,importsReturn.z));assert(nearSirMickeysEntry(sirMickeysReturn.x,sirMickeysReturn.z));
for(const r of snowWhiteQueueRails)assert(blocked(r.x,r.z));
for(let x=11.5;x<=15.2;x+=.1)assert(!blocked(x,snowWhiteEntrance.z),'open central Snow White queue aisle');
for(let z=C.minZ+.5;z<=C.maxZ-.5;z+=.25)for(const x of [C.x-.5,C.x-.25,C.x,C.x+.25,C.x+.5])assert(!blocked(x,z),'full-width physical seam '+[x,z]);
assert(blocked(C.x,-95));assert(blocked(C.x,-117));
for(const [name,route] of Object.entries(smallWorldPaths))for(let i=0;i<route.length-1;i++){const [x,z]=route[i],[X,Z]=route[i+1];for(let t=0;t<=1;t+=.02)assert(smallWorldWalks(x+(X-x)*t,z+(Z-z)*t),name+' clear route '+i+' '+t);}
const q=[[0,-92]],seen=new Set(['0,-92']);
for(let i=0;i<q.length;i++){const [x,z]=q[i];for(const [dx,dz] of [[.25,0],[-.25,0],[0,.25],[0,-.25]]){const a=x+dx,b=z+dz,k=a+','+b;if(a<smallWorldBounds.minX||a>F.maxX||b<smallWorldBounds.minZ||b>F.maxZ||seen.has(k)||blocked(a,b))continue;seen.add(k);q.push([a,b]);}}
for(const p of [smallWorldBoarding,smallWorldExit,importsEntry,importsReturn,sirMickeysEntry,sirMickeysReturn,snowWhiteEntrance,snowWhiteReturn,...fantasylandBenches.flatMap(b=>b.slots.map(s=>standPosition(b,s)))]){
 assert(!blocked(p.x,p.z));assert(seen.has(Math.round(p.x*4)/4+','+Math.round(p.z*4)/4),'reachable '+JSON.stringify(p));
}
for(const [x,z] of [[0,-104],[6,-116.5],[-6,-116.5],[0,-124],[-26,-110],[29,-124],[37,-121]])assert(seen.has(x+','+z),'open blueprint path/reserve '+[x,z]);
assert(blocked(fantasylandCarousel.x,fantasylandCarousel.z));
console.log('PASS expanded court, full 20m seam (19m sampled with margins), open carousel loop, Snow White rails, old temporary portal pocket cleared, no generic filler, shop/boarding/exit returns and bench paths. Reachable cells:',seen.size);
