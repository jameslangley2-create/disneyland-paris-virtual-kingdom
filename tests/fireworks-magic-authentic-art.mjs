// Exact selected archive art, no invented detail or unapproved legacy swaps.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pinById,pinArtwork} from '../models/pins/catalogue.js';
import {pinGuideEntries} from '../models/pins/guide.js';
import {eligibleLanyardPins} from '../models/pins/lanyard-selection.js';
const id='fireworks-magic-pin',pin=pinById(id),bytes=await readFile(new URL('../models/pins/magic/fireworks-magic.webp',import.meta.url));
assert.equal(createHash('sha256').update(bytes).digest('hex'),'f201cb7e327481cf848ae05f5a48ed371f4343da0f074b7510ffd6edc6e4dff6');
assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
const i=bytes.indexOf(Buffer.from('VP8X'));assert(i>=0);assert(bytes[i+8]&0x10,'transparent alpha');assert.equal(bytes.readUIntLE(i+12,3)+1,512);assert.equal(bytes.readUIntLE(i+15,3)+1,512);
assert.equal(pin.sourceUrl,'https://www.disneysonlineworlds.com/File:Fireworksmagicpin.jpg');assert.match(pin.source,/2006, upscaled/);assert.equal(pin.tradeable,false);
const guide=pinGuideEntries().find(x=>x.id===id);assert.equal(guide.availability,'reward');assert.equal(guide.treasureEligible,false);assert.equal(guide.offers.length,0);assert.match(guide.unlock,/4,250\+/);
assert.match(pinArtwork(pin),/fireworks-magic\.webp\?v=magic-authentic1/);
assert.deepEqual(eligibleLanyardPins([id],'favorites'),[id]);assert.deepEqual(eligibleLanyardPins([id],'offers'),[]);
console.log('PASS original 2006 archive art SHA256, transparent 512 × 512 WebP, provenance and owned-only wearable/nontradeable catalogue/guide');
