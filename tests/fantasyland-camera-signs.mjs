import assert from 'node:assert/strict';
import {fantasylandCameraRadius,fantasylandBlocks} from '../models/fantasyland/layout.js';
// Original actual portrait guest view: the Small World sign completely
// obscured the avatar. It is an elevated board, not a full-height wall.
const adjusted=fantasylandCameraRadius(-6.8,-106.4,2,1.25,10);
assert(adjusted>3.0&&adjusted<4.0);
assert(fantasylandCameraRadius(-7.5,-106.8,Math.PI/2,1.25,10)<4.0);
assert(fantasylandCameraRadius(-25,-115.5,Math.PI,1.25,10)<4.0);
// Looking away from sign shouldn't cause unnecessary camera constriction.
assert(fantasylandCameraRadius(-7.5,-106.8,-Math.PI/2,1.25,2.0)>=1.9);
// Only existing poles block real walkers; no wide additional collision.
assert(fantasylandBlocks(-7.5,-102.8,.34));
assert(!fantasylandBlocks(-6.1,-102.8,.34));
assert(fantasylandBlocks(-28.8,-115.5,.34));
assert(!fantasylandBlocks(-28.8,-114.1,.34));
console.log('PASS elevated signed-board camera rays; pole-only movement unchanged');
