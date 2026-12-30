// Mutually exclusive outdoor and shop soundscapes, with one shared volume.
// The individual controllers remain lazy and keep their playback cursors.
import {createAreaMusic,inEntranceMusicArea} from './area-music.js?v=3';
export const inEmporiumMusicArea=(z={})=>!!(z.entered&&!z.creating&&!z.hidden&&z.indoors&&z.room==='emporium');
export const inFireworksMusicArea=(z={})=>!!(z.entered&&!z.creating&&!z.hidden&&z.indoors&&['fireworks-lobby','fireworks-game'].includes(z.room));
// Town Square begins behind the station; the castle passage ends at z=-91.
export const inMainStreetMusicArea=(z={})=>{
 if(!z.entered||z.creating||z.hidden)return false;
 if(z.indoors)return ['caseys','storybook','disneyCo','candy','boutique','castle-gallery','castle-cavern'].includes(z.room);
 return Number.isFinite(z.x)&&Number.isFinite(z.z)&&Math.abs(z.x)<=39.45&&z.z<= (z.cutoffZ??32.5)&&z.z>=-91;
};
export const inMusicArea=(z={})=>inEmporiumMusicArea(z)||inFireworksMusicArea(z)||inMainStreetMusicArea(z)||inEntranceMusicArea(z);
export function createWorldMusic({outdoorOptions={},shopOptions={},fireworksOptions={},mainStreetOptions={}}={}){
 const outside=createAreaMusic(outdoorOptions);
 const emporium=createAreaMusic({
  url:new URL('./emporium-room-loop.mp3?v=1',import.meta.url).href,
  fadeSeconds:1.3,eligible:inEmporiumMusicArea,gainScale:()=>1,hardStop:()=>false,
  ...shopOptions
 });
 const fireworks=createAreaMusic({
  url:new URL('./fireworks-lobby-loop.mp3?v=1',import.meta.url).href,
  fadeSeconds:1.0,eligible:inFireworksMusicArea,gainScale:()=>1,hardStop:()=>false,
  ...fireworksOptions
 });
 const mainStreet=createAreaMusic({
  url:new URL('./main-street-castle-loop.mp3?v=1',import.meta.url).href,
  fadeSeconds:1.3,eligible:inMainStreetMusicArea,gainScale:()=>1,hardStop:()=>false,
  ...mainStreetOptions
 });
 let active=null,lastZone=null,unlocked=false,level=.75,disposed=false;
 const choose=z=>inFireworksMusicArea(z)?fireworks:inEmporiumMusicArea(z)?emporium:inMainStreetMusicArea(z)?mainStreet:inEntranceMusicArea(z)?outside:null;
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
 function setVolume(v){level=Math.max(0,Math.min(1,Number(v)||0));outside.setVolume(level);emporium.setVolume(level);fireworks.setVolume(level);mainStreet.setVolume(level);}
 function suspend(){outside.suspend();emporium.suspend();fireworks.suspend();mainStreet.suspend();active=null;}
 function update(zone,dt){route(zone,dt);}
 function dispose(){disposed=true;outside.dispose();emporium.dispose();fireworks.dispose();mainStreet.dispose();active=null;}
 return {unlock,setVolume,update,suspend,dispose,get state(){
  return {track:active===mainStreet?'main-street':active===fireworks?'fireworks-lobby':active===emporium?'emporium':active===outside?'outdoor':null,level,...(active?.state??{wanted:false,current:0,playing:false,blocked:false,failed:false})};
 }};
}
