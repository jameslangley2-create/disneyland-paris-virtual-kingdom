// Smooth, shared-volume crossfades between independently cached soundtracks.
// Each zone's cursor survives departure. No new media is loaded until a
// deliberate game gesture, and hidden tabs / character creation are silent.
import {createAreaMusic,inEntranceMusicArea} from './area-music.js?v=4';
import {terraceBounds} from '../models/caseys/terrace-layout.js?v=caseystatue1';
import {fantasylandBounds} from '../models/fantasyland/layout.js?v=garden-rail-combined1';
import {smallWorldBounds} from '../models/small-world/layout.js?v=station-immersion1';
export const inEmporiumMusicArea=(z={})=>!!(z.entered&&!z.creating&&!z.hidden&&z.indoors&&z.room==='emporium');
export const inFireworksMusicArea=(z={})=>!!(z.entered&&!z.creating&&!z.hidden&&z.indoors&&['fireworks-lobby','fireworks-game'].includes(z.room));
// Fantasia Gardens starts at the actual Esplanade gateway (z=84.5).
// Its ambience continues through the admission canopy and station approach.
export const GARDEN_GATE_Z=84.5;
export const inGardenMusicArea=(z={})=>inEntranceMusicArea(z)&&z.x<=39.45&&z.z<=GARDEN_GATE_Z;
export const inOuterMusicArea=(z={})=>inEntranceMusicArea(z)&&!inGardenMusicArea(z);
// Both Casey's restaurant and its outdoor seating pavilion are one music
// destination. The player can leave the table to enter the restaurant
// without changing the track or resetting the media cursor.
export const inCaseysMusicArea=(z={})=>{
 if(!z.entered||z.creating||z.hidden)return false;
 if(z.indoors)return z.room==='caseys';
 return Number.isFinite(z.x)&&Number.isFinite(z.z)&&Math.abs(z.x-terraceBounds.x)<=terraceBounds.halfW&&Math.abs(z.z-terraceBounds.z)<=terraceBounds.halfD;
};
export const inMainStreetMusicArea=(z={})=>{
 if(!z.entered||z.creating||z.hidden||inCaseysMusicArea(z))return false;
 if(z.indoors)return ['storybook','disneyCo','candy','motors','boutique','castle-gallery','castle-cavern'].includes(z.room);
 return Number.isFinite(z.x)&&Number.isFinite(z.z)&&Math.abs(z.x)<=39.45&&z.z<= (z.cutoffZ??32.5)&&z.z>=-91;
};
// One soundtrack for the whole land, including the adjacent Small World
// plaza and Imports. The Snow White ride and other isolated rooms stay separate.
export const inFantasylandMusicArea=(z={})=>{
 if(!z.entered||z.creating||z.hidden)return false;
 if(z.indoors)return z.room==='small-world-imports';
 if(!Number.isFinite(z.x)||!Number.isFinite(z.z))return false;
 const b=z.x>=fantasylandBounds.minX&&z.x<=fantasylandBounds.maxX&&z.z>=fantasylandBounds.minZ&&z.z<fantasylandBounds.maxZ;
 const e=z.x>=smallWorldBounds.minX&&z.x<=smallWorldBounds.maxX&&z.z>=smallWorldBounds.minZ&&z.z<=smallWorldBounds.maxZ;
 return b||e;
};
export const inMusicArea=(z={})=>inFantasylandMusicArea(z)||inEmporiumMusicArea(z)||inFireworksMusicArea(z)||inCaseysMusicArea(z)||inMainStreetMusicArea(z)||inEntranceMusicArea(z);
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const smooth=t=>t*t*(3-2*t);
export function createWorldMusic({outdoorOptions={},gardenOptions={},shopOptions={},fireworksOptions={},mainStreetOptions={},caseysOptions={},fantasylandOptions={},transitionSeconds=3}={}){
 let sharedContext=null;
 const getContext=()=>{if(sharedContext)return sharedContext;const C=globalThis.AudioContext||globalThis.webkitAudioContext;return C?(sharedContext=new C()):null;};
 const mediaOptions={eligible:()=>true,gainScale:()=>1,hardStop:()=>false,createContext:getContext,ownsContext:false};
 const tracks={
  outdoor:createAreaMusic({...mediaOptions,...outdoorOptions}),
  garden:createAreaMusic({...mediaOptions,url:new URL('./fantasia-gardens-loop.mp3?v=1',import.meta.url).href,...gardenOptions}),
  emporium:createAreaMusic({...mediaOptions,url:new URL('./emporium-room-loop.mp3?v=1',import.meta.url).href,...shopOptions}),
  'fireworks-lobby':createAreaMusic({...mediaOptions,url:new URL('./fireworks-lobby-loop.mp3?v=1',import.meta.url).href,...fireworksOptions}),
  'main-street':createAreaMusic({...mediaOptions,url:new URL('./main-street-castle-loop.mp3?v=1',import.meta.url).href,...mainStreetOptions}),
  caseys:createAreaMusic({...mediaOptions,url:new URL('./caseys-terrace-loop.mp3?v=1',import.meta.url).href,...caseysOptions}),
  fantasyland:createAreaMusic({...mediaOptions,url:new URL('./fantasyland-courtyard-loop.mp3?v=1',import.meta.url).href,...fantasylandOptions})
 };
 const keys=Object.keys(tracks),zeros=()=>Object.fromEntries(keys.map(k=>[k,0]));
 let weights=zeros(),from=zeros(),target=null,elapsed=0,lastZone=null,unlocked=false,level=.75,disposed=false;
 const primed=new Set(),duration=clamp(Number(transitionSeconds)||3,.1,10);
 function choose(z){
  if(inFireworksMusicArea(z))return 'fireworks-lobby';
  if(inEmporiumMusicArea(z))return 'emporium';
  if(inCaseysMusicArea(z))return 'caseys';
  if(inFantasylandMusicArea(z))return 'fantasyland';
  if(inMainStreetMusicArea(z))return 'main-street';
  if(inEntranceMusicArea(z)){
   // A short overlap deadband at the gate prevents repeated handoffs if
   // guests pause or step sideways exactly on the boundary.
   if(z.x<=39.45&&Math.abs(z.z-GARDEN_GATE_Z)<.9&&(target==='garden'||target==='outdoor'))return target;
   return inGardenMusicArea(z)?'garden':'outdoor';
  }
  return null;
 }
 function apply(gesture=false){
  for(const k of keys){
   const wanted=unlocked&&level>0&&(weights[k]>1e-7||target===k);
   tracks[k].mix(wanted?weights[k]*level:0,wanted);
   if(wanted&&(gesture&&k===target||!primed.has(k))){
    primed.add(k);tracks[k].unlock();
   }
  }
 }
 function route(zone,dt,gesture=false){
  if(disposed||!zone)return;lastZone=zone;
  if(zone.hidden||zone.creating||!zone.entered){suspend();return;}
  const chosen=choose(zone);
  if(chosen!==target){from={...weights};target=chosen;elapsed=0;}
  elapsed=Math.min(duration,elapsed+clamp(Number(dt)||0,0,.25));
  const t=smooth(elapsed/duration);
  for(const k of keys)weights[k]=from[k]+((target===k?1:0)-from[k])*t;
  // Convex interpolation keeps the aggregate gain at or below master
  // volume, including rapid reversals and multi-zone teleports.
  apply(gesture);
 }
 function unlock(zone=lastZone){if(disposed)return;unlocked=true;if(zone)route(zone,0,true);}
 function setVolume(v){level=clamp(Number(v)||0,0,1);for(const audio of Object.values(tracks))audio.setVolume(level);if(lastZone?.entered&&!lastZone.hidden&&!lastZone.creating)apply();}
 function suspend(){for(const audio of Object.values(tracks))audio.suspend();weights=zeros();from=zeros();target=null;elapsed=0;}
 function update(zone,dt){route(zone,dt);}
 function dispose(){disposed=true;for(const audio of Object.values(tracks))audio.dispose();sharedContext?.close?.().catch?.(()=>{});target=null;weights=zeros();}
 return {unlock,setVolume,update,suspend,dispose,get state(){
  const active=target??keys.reduce((best,k)=>weights[k]>(best?weights[best]:0)?k:best,null),track=active;
  return {track,level,...(active?tracks[active].state:{wanted:false,current:0,playing:false,blocked:false,failed:false}),mix:Object.fromEntries(keys.map(k=>[k,tracks[k].state.current]))};
 }};
}
