import assert from 'node:assert/strict';
import {createWorldMusic,inMusicArea,inEmporiumMusicArea,inFireworksMusicArea,inMainStreetMusicArea,inGardenMusicArea,inOuterMusicArea,inCaseysMusicArea,inFantasylandMusicArea} from '../audio/room-music.js';
class Media{
 constructor(){this.paused=true;this.currentTime=7;this.calls=0;this.volume=0;this.fail=false;}
 play(){this.calls++;if(this.fail)return Promise.reject(Error('Denied'));this.paused=false;return Promise.resolve();}
 pause(){this.paused=true;}
 addEventListener(){}
}
const media={};const tick=()=>new Promise(r=>setTimeout(r,0));
const opts=id=>({createAudio:()=>media[id]=new Media(),createContext:()=>null});
const music=createWorldMusic({outdoorOptions:opts('out'),gardenOptions:opts('garden'),shopOptions:opts('shop'),fireworksOptions:opts('fw'),mainStreetOptions:opts('main'),caseysOptions:opts('caseys'),fantasylandOptions:opts('fantasy')});
const outside={entered:true,x:0,z:100,cutoffZ:32.5},shop={...outside,x:230,z:0,indoors:true,room:'emporium'},street={...outside,z:-155},hotel={...shop,room:'hotel'};
const advance=(z,n=24)=>{for(let i=0;i<n;i++)music.update(z,.15);};
const garden={...outside,z:77},admission={...garden,z:50};
assert(inGardenMusicArea(garden));assert(inGardenMusicArea(admission));assert(!inGardenMusicArea(outside));assert(inOuterMusicArea(outside));assert(!inOuterMusicArea(garden));assert(inOuterMusicArea({...outside,x:65,z:122,village:true}));assert(!inGardenMusicArea({...garden,indoors:true}));
assert(inMusicArea(outside));assert(inMusicArea(shop));assert(inEmporiumMusicArea(shop));assert(!inMusicArea(street));assert(!inMusicArea(hotel));
assert(!inEmporiumMusicArea({...shop,hidden:true}));assert(!inEmporiumMusicArea({...shop,creating:true}));assert(!inEmporiumMusicArea({...shop,entered:false}));
advance(shop);assert(!media.shop&&!media.out); // no gesture => no media
music.unlock(shop);advance(shop);await tick();assert(media.shop&&!media.shop.paused);assert(!media.out);assert.equal(music.state.track,'emporium');
advance(street,1);assert(music.state.current>0&&music.state.current<.75);advance(street);assert(media.shop.paused);assert.equal(music.state.track,null);
advance(outside);await tick();assert(media.out&&!media.out.paused);assert(media.shop.paused);assert.equal(music.state.track,'outdoor');
// Enter the garden: both original uploaded tracks overlap only as their
// complementary gains crossfade, then the old track pauses.
advance(garden,1);await tick();assert.equal(music.state.track,'garden');assert(!media.out.paused&&!media.garden.paused);assert(media.out.volume>0&&media.garden.volume>0);assert(Math.abs(media.out.volume+media.garden.volume-.75)<1e-7);
advance(garden,6);const gBefore=media.garden.volume;assert(gBefore>.05&&gBefore<.75);
advance(outside,1);assert(media.out.volume>0&&media.garden.volume>0);assert(media.garden.volume<gBefore);
for(let i=0;i<15;i++){music.update(i%2?garden:outside,.08);assert(Object.values(music.state.mix).reduce((a,b)=>a+b,0)<=.75000001);}
advance(garden);await tick();assert(media.out.paused&&!media.garden.paused);let gardenCalls=media.garden.calls;
advance(admission);await tick();assert.equal(media.garden.calls,gardenCalls);assert.equal(media.garden.currentTime,7);
advance({...garden,z:84.6},1);assert.equal(music.state.track,'garden'); // gate deadband
advance({...garden,z:86},1);assert.equal(music.state.track,'outdoor');assert(!media.garden.paused&&!media.out.paused);
advance(outside);
music.unlock(shop);advance(shop);await tick();assert(media.out.paused);assert(!media.shop.paused);assert.equal(media.shop.currentTime,7);assert.equal(music.state.track,'emporium');
music.setVolume(0);advance(shop);assert(media.shop.paused);assert.equal(music.state.current,0);music.setVolume(.4);advance(shop);await tick();assert(!media.shop.paused);assert.equal(music.state.current,.4);
music.update({...shop,hidden:true},.1);assert(media.shop.paused);assert(media.out.paused);
music.unlock(shop);advance(shop);await tick();assert(!media.shop.paused);
advance(hotel);assert(media.shop.paused);assert(media.out.paused);
media.shop.fail=true;advance(shop);await tick();assert(music.state.blocked);let calls=media.shop.calls;advance(shop);assert.equal(media.shop.calls,calls);media.shop.fail=false;music.unlock(shop);await tick();assert(!music.state.blocked);advance(shop);assert(!media.shop.paused);
const lobby={...shop,room:'fireworks-lobby'},show={...lobby,room:'fireworks-game'};
assert(inFireworksMusicArea(lobby));assert(inMusicArea(lobby));assert(inMusicArea(show));assert(inFireworksMusicArea(show));assert(!inFireworksMusicArea({...lobby,hidden:true}));
advance(lobby);await tick();assert.equal(music.state.track,'fireworks-lobby');assert(!media.fw.paused&&media.shop.paused&&media.out.paused);
assert.equal(music.state.current,.4);music.setVolume(0);advance(lobby);assert(media.fw.paused);
music.setVolume(.4);advance(lobby);await tick();assert(!media.fw.paused);
const fireworkCalls=media.fw.calls;advance(show,1);assert(!media.fw.paused);assert.equal(music.state.track,'fireworks-lobby');assert.equal(media.fw.calls,fireworkCalls);advance(show);assert(!media.fw.paused);
advance(lobby);await tick();assert(!media.fw.paused&&media.fw.currentTime===7);
music.update({...lobby,hidden:true},.1);assert(media.fw.paused);
music.unlock(shop);advance(shop);await tick();assert(media.fw.paused&&!media.shop.paused);
const main={...outside,z:29},castle={...main,z:-90.9},gallery={...shop,room:'castle-gallery'},fantasy={...main,z:-91.1};
assert(inMainStreetMusicArea(main));assert(inMainStreetMusicArea(castle));assert(inMainStreetMusicArea(gallery));assert(inMusicArea(fantasy)&&inFantasylandMusicArea(fantasy));assert(!inMainStreetMusicArea(outside));
advance(main);await tick();assert.equal(music.state.track,'main-street');assert(!media.main.paused&&media.shop.paused);
advance(castle);advance(gallery);await tick();assert(!media.main.paused);assert.equal(music.state.track,'main-street');
advance(lobby);await tick();assert(media.main.paused&&!media.fw.paused);
advance(gallery);await tick();assert(!media.main.paused&&media.fw.paused);
// Casey's indoor/outdoor track is selected exclusively for the shared
// terrace rectangle; moving indoors or sitting leaves the same media alive.
const patio={...main,x:24,z:-57.6},dining={...shop,room:'caseys'},pavement={...patio,x:16.9};
assert(inCaseysMusicArea(patio));assert(inCaseysMusicArea(dining));assert(!inCaseysMusicArea(pavement));assert(!inCaseysMusicArea({...patio,indoors:true,room:'hotel'}));assert(!inCaseysMusicArea({...patio,hidden:true}));assert(!inMainStreetMusicArea(patio)&&!inMainStreetMusicArea(dining));
advance(pavement);await tick();assert(!media.main.paused);advance(patio,1);await tick();assert.equal(music.state.track,'caseys');assert(!media.main.paused&&!media.caseys.paused);assert(Math.abs(media.main.volume+media.caseys.volume-.4)<1e-7);
advance(patio);await tick();assert(!media.caseys.paused&&media.main.paused);
let cCalls=media.caseys.calls;media.caseys.currentTime=25;
advance(dining);await tick();assert.equal(music.state.track,'caseys');assert.equal(media.caseys.calls,cCalls);assert.equal(media.caseys.currentTime,25);
advance(patio);await tick();assert.equal(media.caseys.calls,cCalls);
advance(pavement,1);assert(media.caseys.volume>0&&media.main.volume>0);
advance(pavement);await tick();assert(media.caseys.paused&&!media.main.paused);
advance(dining);await tick();assert.equal(media.caseys.currentTime,25);music.setVolume(0);advance(dining);assert(media.caseys.paused);music.setVolume(.4);advance(dining);await tick();assert(!media.caseys.paused);
music.update({...dining,hidden:true},.1);assert(media.caseys.paused);
advance(fantasy);await tick();assert(media.main.paused&&!media.fantasy.paused);assert.equal(music.state.track,'fantasyland');
const smallWorld={...fantasy,x:-55,z:-115},imports={...shop,room:'small-world-imports'},ride={...fantasy,indoors:true,room:null};
const fantasyCalls=media.fantasy.calls;media.fantasy.currentTime=22;advance(smallWorld);advance(imports);await tick();
assert(inFantasylandMusicArea(smallWorld)&&inFantasylandMusicArea(imports));assert(!inFantasylandMusicArea(ride));assert.equal(media.fantasy.calls,fantasyCalls);assert.equal(media.fantasy.currentTime,22);
advance(ride);await tick();assert(media.fantasy.paused);assert.equal(music.state.track,null);
advance(smallWorld);await tick();assert.equal(media.fantasy.currentTime,22);assert(!media.fantasy.paused);
advance(main,1);assert(media.fantasy.volume>0&&media.main.volume>0);advance(main);assert(media.fantasy.paused&&!media.main.paused);

music.dispose();assert(media.shop.paused&&media.out.paused&&media.garden.paused&&media.fw.paused&&media.main.paused&&media.caseys.paused&&media.fantasy.paused);
console.log('PASS lazy music, shop entry, exit fade, visibility, independent cursors, master mute/volume, denied autoplay retry, three-second complementary crossfades, garden/admission continuity, Casey’s restaurant and terrace continuity');
