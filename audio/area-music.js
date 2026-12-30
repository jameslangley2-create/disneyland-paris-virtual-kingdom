// Area music uses only the supplied, local soundtrack. No sound is loaded
// until the player intentionally enters the game. It resumes at the same
// playback time when the guest returns to the outdoor entrance area.
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const cutoff=zone=>zone.cutoffZ??zone.gateZ??32.5;
// Village is the eastbound connected outdoor corridor; the same soundtrack
// continues without restarting through Esplanade, gardens, admission and the
// station approach. The Town Square/Main Street side of the station is silent.
export const inEntranceMusicArea=(zone={})=>{
 const {entered=false,creating=false,indoors=false,hidden=false,x=0,z=0,village=false}=zone;
 if(!entered||creating||indoors||hidden||!Number.isFinite(x)||!Number.isFinite(z))return false;
 if(x>39.45)return village&&z>=112.5&&z<=131.5&&x<=124.5;
 return z>cutoff(zone);
};

export function createAreaMusic({
 url=new URL('./village-arrival-loop.mp3?v=1',import.meta.url).href,
 createAudio=src=>new Audio(src),
 createContext=()=>{const A=globalThis.AudioContext||globalThis.webkitAudioContext;return A?new A():null;},
 ownsContext=true,
 fadeSeconds=1.5,
 eligible=inEntranceMusicArea,
 gainScale=zone=>zone?.cutoffZ!==undefined&&zone.x<=39.45?clamp((zone.z-zone.cutoffZ)/5,0,1):1,
 hardStop=zone=>zone?.entered&&!zone.indoors&&Number.isFinite(zone.z)&&zone.z<=cutoff(zone)
}={}){
 let media=null,ctx=null,gain=null,unlocked=false,blocked=false,pending=false,failed=false,disposed=false;
 let level=.75,current=0,wanted=false;
 function setGain(v){current=clamp(v,0,1);if(gain&&ctx){gain.gain.setValueAtTime(current,ctx.currentTime);}else if(media){media.volume=current;}}
 function ensureMedia(){
  if(media||disposed)return;
  try{
   media=createAudio(url);media.loop=true;media.preload='none';media.volume=0;
   media.addEventListener?.('error',()=>{failed=true;});
   try{ctx=createContext();if(ctx){gain=ctx.createGain();ctx.createMediaElementSource(media).connect(gain);gain.connect(ctx.destination);media.volume=1;gain.gain.value=0;}}
   catch{ctx=null;gain=null;media.volume=0;}
   setGain(current);
  }catch{failed=true;}
 }
 function resumeContext(){if(ctx?.state==='suspended')Promise.resolve(ctx.resume()).catch(()=>{});}
 function attemptPlay(){
  if(!media||disposed||failed||!unlocked||!wanted||blocked||pending||!media.paused)return;
  pending=true;
  try{
   Promise.resolve(media.play()).then(()=>{
    pending=false;
    if(!wanted&&current===0)media.pause();
   }).catch(()=>{pending=false;blocked=true;});
  }catch{pending=false;blocked=true;}
 }
 // Call from the player's existing click/tap/key gesture. A denied
 // autoplay attempt is retried only on the next deliberate interaction.
 function unlock(){if(disposed)return;unlocked=true;ensureMedia();resumeContext();blocked=false;attemptPlay();}
 function setVolume(v){level=clamp(Number(v)||0,0,1);}
 function suspend(){wanted=false;setGain(0);media?.pause();}
 function update(zone,dt){
  if(disposed)return;
  if(zone?.hidden){suspend();return;}
  // Fade *before* the station's Main Street-facing boundary. Fast movement
  // cannot carry the music beyond that point, even before time-based fade settles.
  if(hardStop(zone)){suspend();return;}
  const scale=clamp(Number(gainScale(zone))||0,0,1);
  wanted=eligible(zone)&&level>0&&scale>0;
  if(wanted&&unlocked)attemptPlay();
  const target=wanted?level*scale:0;
  const step=clamp(Number(dt)||0,0,.25)/Math.max(.05,fadeSeconds);
  const next=current<target?Math.min(target,current+step):Math.max(target,current-step);
  setGain(next);
  if(!wanted&&current<=0&&!media?.paused)media?.pause();
 }
 // World mixer supplies complementary, smoothly changing per-track gains.
 // A newly selected track may be primed at zero volume during a real gesture.
 function mix(volume,keepPlaying=false){
  if(disposed)return;
  wanted=!!keepPlaying;setGain(volume);
  if(wanted)attemptPlay();else media?.pause();
 }
 function dispose(){disposed=true;suspend();if(media){media.removeAttribute?.('src');media.load?.();}if(ownsContext)ctx?.close?.().catch?.(()=>{});}
 return {unlock,setVolume,update,mix,suspend,dispose,get state(){return {wanted,level,current,playing:!!media&&!media.paused,blocked,failed}}};
}
