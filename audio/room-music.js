// Mutually exclusive outdoor and shop soundscapes, with one shared volume.
// The individual controllers remain lazy and keep their playback cursors.
import {createAreaMusic,inEntranceMusicArea} from './area-music.js?v=3';
export const inEmporiumMusicArea=(z={})=>!!(z.entered&&!z.creating&&!z.hidden&&z.indoors&&z.room==='emporium');
export const inMusicArea=(z={})=>inEmporiumMusicArea(z)||inEntranceMusicArea(z);
export function createWorldMusic({outdoorOptions={},shopOptions={}}={}){
 const outside=createAreaMusic(outdoorOptions);
 const emporium=createAreaMusic({
  url:new URL('./emporium-original-loop.mp3?v=1',import.meta.url).href,
  fadeSeconds:1.3,eligible:inEmporiumMusicArea,gainScale:()=>1,hardStop:()=>false,
  ...shopOptions
 });
 let active=null,lastZone=null,unlocked=false,level=.75,disposed=false;
 const choose=z=>inEmporiumMusicArea(z)?emporium:inEntranceMusicArea(z)?outside:null;
 function route(zone,dt,gesture=false){
  if(disposed||!zone)return;
  lastZone=zone;
  if(zone.hidden){suspend();return;}
  const chosen=choose(zone),changed=chosen&&chosen!==active;
  if(changed){active?.suspend();active=chosen;}
  if(active){
   // Synchronously set wanted state before attempting audio inside a gesture.
   active.update(zone,dt);
   if((changed&&unlocked)||gesture)active.unlock();
   if(!chosen&&active.state.current===0){active.suspend();active=null;}
  }
 }
 function unlock(zone=lastZone){if(disposed)return;unlocked=true;if(zone)route(zone,0,true);}
 function setVolume(v){level=Math.max(0,Math.min(1,Number(v)||0));outside.setVolume(level);emporium.setVolume(level);}
 function suspend(){outside.suspend();emporium.suspend();active=null;}
 function update(zone,dt){route(zone,dt);}
 function dispose(){disposed=true;outside.dispose();emporium.dispose();active=null;}
 return {unlock,setVolume,update,suspend,dispose,get state(){
  return {track:active===emporium?'emporium':active===outside?'outdoor':null,level,...(active?.state??{wanted:false,current:0,playing:false,blocked:false,failed:false})};
 }};
}
