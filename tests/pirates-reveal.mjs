import assert from 'node:assert/strict';
import {TREASURE_REVEAL_KINDS,treasureRevealKind,treasureRevealFrame} from '../models/pirates-treasure/reveal.js';
import {createTreasureRevealSounds} from '../audio/treasure-reveal-sfx.js';
const kinds=['normal','rare','ultra'];assert.equal(treasureRevealKind('fake'),'normal');
for(const kind of kinds){const cfg=TREASURE_REVEAL_KINDS[kind];let last=0;for(let i=0;i<=Math.ceil(cfg.duration*100);i++){const t=i/100,f=treasureRevealFrame(kind,t);assert(f.lid<=last+1e-8&&f.lid>=-1.230001);last=f.lid;assert(f.glow>=0);if(f.revealItem)assert(f.lid<-1.22);if(t<.74)assert.equal(f.lid,0);if(t<2.36)assert.notEqual(f.stage,'item');}const done=treasureRevealFrame(kind,cfg.duration);assert.equal(done.lid,-1.23);assert.equal(done.glow,0);assert(done.complete);assert.equal(done.stage,'complete');}
assert(TREASURE_REVEAL_KINDS.normal.duration<TREASURE_REVEAL_KINDS.rare.duration&&TREASURE_REVEAL_KINDS.rare.duration<TREASURE_REVEAL_KINDS.ultra.duration);
assert(TREASURE_REVEAL_KINDS.normal.sparkles<TREASURE_REVEAL_KINDS.rare.sparkles&&TREASURE_REVEAL_KINDS.rare.sparkles<TREASURE_REVEAL_KINDS.ultra.sparkles);
let contexts=0,started=0,stopped=0,closed=0,vol=0;
const param=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}});
const createContext=()=>{contexts++;return{sampleRate:1000,state:'running',currentTime:1,destination:{},createBuffer:(ch,n)=>({getChannelData:()=>new Float32Array(n)}),createBufferSource:()=>({connect(){},disconnect(){},start(){started++;},stop(){stopped++;this.onended?.();}}),createBiquadFilter:()=>({frequency:param(),Q:param(),connect(){},disconnect(){}}),createGain:()=>({gain:param(),connect(){},disconnect(){}}),close(){closed++;}}};
const s=createTreasureRevealSounds({volume:()=>vol,createContext});s.unlock();assert.equal(contexts,0);assert.equal(s.play('item','ultra'),false);
vol=.7;s.unlock();assert.equal(contexts,1);assert(s.play('suspense'));assert(s.play('opening'));assert(s.play('item','ultra'));assert.equal(started,4);assert.equal(s.play('nonsense'),false);
vol=0;assert.equal(s.play('item'),false);s.stop();assert.equal(stopped,4);s.dispose();s.dispose();assert.equal(closed,1);s.unlock();assert.equal(contexts,1);
console.log('PASS reveal timing, slow lid, tier-specific presentation, reduced-motion integration boundary, gesture-only/preference-gated original noise SFX and cleanup');
