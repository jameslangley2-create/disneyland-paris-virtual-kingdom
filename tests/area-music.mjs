import assert from 'node:assert/strict';
import {createAreaMusic,inEntranceMusicArea} from '../audio/area-music.js';
const tick=()=>new Promise(r=>setTimeout(r,0));
class FakeAudio{
 constructor(){this.paused=true;this.volume=0;this.calls=0;this.pauses=0;this.currentTime=17;this.fail=false;}
 play(){this.calls++;if(this.fail)return Promise.reject(Error('Autoplay denied'));this.paused=false;return Promise.resolve();}
 pause(){this.paused=true;this.pauses++;}
 addEventListener(){}
}
const good={entered:true,creating:false,indoors:false,hidden:false,z:123,gateZ:47};
assert(inEntranceMusicArea(good));
assert(inEntranceMusicArea({...good,z:47}));
assert(!inEntranceMusicArea({...good,z:46.99}));
for(const key of ['creating','indoors','hidden'])assert(!inEntranceMusicArea({...good,[key]:true}));
assert(!inEntranceMusicArea({...good,entered:false}));
assert(!inEntranceMusicArea({...good,z:NaN}));
let media,count=0;
const music=createAreaMusic({createAudio:()=>{count++;return media=new FakeAudio()},createContext:()=>null});
const advance=(zone,n=12)=>{for(let i=0;i<n;i++)music.update(zone,.15);};
advance(good);assert.equal(count,0); // no sound or network until deliberate entry
music.unlock();await tick();assert.equal(media.loop,true);assert.equal(media.preload,'none');assert.equal(count,1);advance(good);await tick();assert.equal(music.state.playing,true);assert.equal(music.state.current,.75);
advance({...good,z:50});assert.equal(music.state.current,.75);
advance({...good,z:46},1);assert(music.state.current<.75&&music.state.current>0);
advance({...good,z:46});assert.equal(media.paused,true);assert.equal(music.state.current,0);assert.equal(media.currentTime,17);
advance(good);await tick();assert.equal(media.paused,false);assert.equal(media.currentTime,17);advance({...good,indoors:true});assert.equal(media.paused,true);
advance(good);music.setVolume(0);advance(good);assert.equal(media.paused,true);assert.equal(music.state.current,0);music.setVolume(.5);advance(good);assert.equal(music.state.current,.5);
music.update({...good,hidden:true},.01);await tick();assert.equal(media.paused,true);assert.equal(music.state.current,0);
media.fail=true;advance(good);await tick();assert(music.state.blocked);const old=media.calls;advance(good);assert.equal(media.calls,old);media.fail=false;music.unlock();await tick();assert(!music.state.blocked);advance(good);assert(music.state.playing);
music.dispose();assert.equal(media.paused,true);
console.log('PASS entrance zone boundary, lazy audio, looping, smooth fade, pause/resume, controls, background pause, autoplay retry');
