import assert from 'node:assert/strict';
import {createWorldMusic,inMusicArea,inEmporiumMusicArea} from '../audio/room-music.js';
class Media{
 constructor(){this.paused=true;this.currentTime=7;this.calls=0;this.volume=0;this.fail=false;}
 play(){this.calls++;if(this.fail)return Promise.reject(Error('Denied'));this.paused=false;return Promise.resolve();}
 pause(){this.paused=true;}
 addEventListener(){}
}
const media={};const tick=()=>new Promise(r=>setTimeout(r,0));
const opts=id=>({createAudio:()=>media[id]=new Media(),createContext:()=>null});
const music=createWorldMusic({outdoorOptions:opts('out'),shopOptions:opts('shop')});
const outside={entered:true,x:0,z:100,cutoffZ:32.5},shop={...outside,x:230,z:0,indoors:true,room:'emporium'},street={...outside,z:29},hotel={...shop,room:'hotel'};
const advance=(z,n=16)=>{for(let i=0;i<n;i++)music.update(z,.15);};
assert(inMusicArea(outside));assert(inMusicArea(shop));assert(inEmporiumMusicArea(shop));assert(!inMusicArea(street));assert(!inMusicArea(hotel));
assert(!inEmporiumMusicArea({...shop,hidden:true}));assert(!inEmporiumMusicArea({...shop,creating:true}));assert(!inEmporiumMusicArea({...shop,entered:false}));
advance(shop);assert(!media.shop&&!media.out); // no gesture => no media
music.unlock(shop);advance(shop);await tick();assert(media.shop&&!media.shop.paused);assert(!media.out);assert.equal(music.state.track,'emporium');
advance(street,1);assert(music.state.current>0&&music.state.current<.75);advance(street);assert(media.shop.paused);assert.equal(music.state.track,null);
advance(outside);await tick();assert(media.out&&!media.out.paused);assert(media.shop.paused);assert.equal(music.state.track,'outdoor');
music.unlock(shop);advance(shop);await tick();assert(media.out.paused);assert(!media.shop.paused);assert.equal(media.shop.currentTime,7);assert.equal(music.state.track,'emporium');
music.setVolume(0);advance(shop);assert(media.shop.paused);assert.equal(music.state.current,0);music.setVolume(.4);advance(shop);await tick();assert(!media.shop.paused);assert.equal(music.state.current,.4);
music.update({...shop,hidden:true},.1);assert(media.shop.paused);assert(media.out.paused);
music.unlock(shop);advance(shop);await tick();assert(!media.shop.paused);
advance(hotel);assert(media.shop.paused);assert(media.out.paused);
media.shop.fail=true;advance(shop);await tick();assert(music.state.blocked);let calls=media.shop.calls;advance(shop);assert.equal(media.shop.calls,calls);media.shop.fail=false;music.unlock(shop);await tick();assert(!music.state.blocked);advance(shop);assert(!media.shop.paused);
music.dispose();assert(media.shop.paused&&media.out.paused);
console.log('PASS lazy music, shop entry, exit fade, visibility, independent cursors, master mute/volume, denied autoplay retry, exclusive audio handoff');
