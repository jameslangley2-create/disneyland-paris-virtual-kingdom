import assert from 'node:assert/strict';import {cameraOccluderOpacity as alpha} from './camera-occlusion.mjs';
assert.equal(alpha({isLocal:true,relativeS:-3.2}),1);
assert.equal(alpha({relativeS:2.2}),1);assert.equal(alpha({relativeS:-14}),1);assert.equal(alpha({relativeS:-3.2,lateralDelta:3.1}),1);
assert(alpha({relativeS:-3.2,lateralDelta:0,compact:true,tall:true})<=.13);
assert(alpha({relativeS:-7.6,lateralDelta:.3,compact:true,tall:true})<1);
assert(alpha({relativeS:-3.2,lateralDelta:1.8,compact:true})>.13);
console.log('PASS local-only near-camera occluder opacity, no forward/opposite-lane fade');
