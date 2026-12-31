import assert from "node:assert/strict";
import {snowTransitionSamples} from "../models/snow-white/transitions.js";
import {sampleSnowWhite} from "../models/snow-white/layout.js";
const turns=snowTransitionSamples();
assert.equal(turns.length,3);
for(const turn of turns){
 assert(turn.samples.length>30);
 for(let i=1;i<turn.samples.length;i++)assert(Math.hypot(turn.samples[i].x-turn.samples[i-1].x,turn.samples[i].z-turn.samples[i-1].z)<.50);
}
// Entire inter-room bend, excluding one meter of overlapping staged scenery,
// is surrounded by the swept passage and does not expose the outer shell.
let covered=0;for(let t=0;t<150;t+=.05){
 const p=sampleSnowWhite(t);if(Math.abs(p.z)<26.1)continue;
 const turn=turns.find(q=>q.sign*p.z>26.1&&p.x>q.minX&&p.x<q.maxX);
 assert(turn,"uncovered curve at "+t);
 assert(Math.min(...turn.samples.map(q=>Math.hypot(q.x-p.x,q.z-p.z)))<.28);
 covered++;
}
assert(covered>500);console.log("PASS all three continuous curved scenic transitions across "+covered+" track samples");
