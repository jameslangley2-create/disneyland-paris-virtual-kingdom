// Brake hiss, door pneumatics and an optional owner-supplied music file.
// Missing music never blocks the cutscene.
import {ARRIVAL_MUSIC_PATH} from "./policy.js?v=shuttle1";

export const ARRIVAL_MUSIC_URL=ARRIVAL_MUSIC_PATH;

function audioContext(){
  const C=globalThis.AudioContext||globalThis.webkitAudioContext;
  return C?new C():null;
}

function noiseBuffer(ctx,seconds=.45){
  const buffer=ctx.createBuffer(1,Math.max(1,Math.floor(ctx.sampleRate*seconds)),ctx.sampleRate);
  const data=buffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length);
  return buffer;
}

export function createArrivalAudio({musicUrl=ARRIVAL_MUSIC_URL,volume=()=>.75}={}){
  let ctx=null,music=null,musicGain=null,disposed=false,unlocked=false;

  function ensure(){
    if(disposed)return null;
    if(!ctx)try{ctx=audioContext();}catch{ctx=null;}
    return ctx;
  }

  async function unlock(){
    const audio=ensure();
    if(!audio)return;
    unlocked=true;
    if(audio.state==="suspended")try{await audio.resume();}catch{}
  }

  function hiss(){
    const audio=ensure();if(!audio||!unlocked)return;
    const src=audio.createBufferSource();src.buffer=noiseBuffer(audio,.55);
    const filter=audio.createBiquadFilter();filter.type="bandpass";filter.frequency.value=1800;filter.Q.value=.7;
    const gain=audio.createGain();
    const now=audio.currentTime,level=Math.max(0,Math.min(1,volume()))*.22;
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(level,now+.04);
    gain.gain.exponentialRampToValueAtTime(.0001,now+.5);
    src.connect(filter);filter.connect(gain);gain.connect(audio.destination);
    src.start();src.stop(now+.55);
  }

  function door(){
    const audio=ensure();if(!audio||!unlocked)return;
    const now=audio.currentTime,level=Math.max(0,Math.min(1,volume()))*.16;
    for(const [freq,delay] of [[420,0],[280,.09]]){
      const osc=audio.createOscillator();osc.type="triangle";osc.frequency.value=freq;
      const gain=audio.createGain();
      gain.gain.setValueAtTime(0,now+delay);
      gain.gain.linearRampToValueAtTime(level,now+delay+.02);
      gain.gain.exponentialRampToValueAtTime(.0001,now+delay+.18);
      osc.connect(gain);gain.connect(audio.destination);
      osc.start(now+delay);osc.stop(now+delay+.2);
    }
    hiss();
  }

  function startMusic(){
    if(disposed||music)return;
    try{
      music=new Audio(musicUrl);
      music.preload="auto";
      music.loop=false;
      music.volume=0;
      const play=music.play();
      if(play&&play.catch)play.catch(()=>{});
      const audio=ensure();
      if(audio){
        try{
          musicGain=audio.createGain();
          audio.createMediaElementSource(music).connect(musicGain);
          musicGain.connect(audio.destination);
          musicGain.gain.value=Math.max(0,Math.min(1,volume()));
          music.volume=1;
        }catch{music.volume=Math.max(0,Math.min(1,volume()));}
      }else music.volume=Math.max(0,Math.min(1,volume()));
    }catch{music=null;}
  }

  function fadeMusic(to,seconds=.6){
    const level=Math.max(0,Math.min(1,to));
    if(musicGain&&ctx){
      const now=ctx.currentTime;
      musicGain.gain.cancelScheduledValues(now);
      musicGain.gain.setValueAtTime(musicGain.gain.value,now);
      musicGain.gain.linearRampToValueAtTime(level,now+seconds);
    }else if(music)music.volume=level;
  }

  function stopMusic(){
    try{music?.pause();}catch{}
    music=null;musicGain=null;
  }

  function dispose(){
    disposed=true;stopMusic();
    try{ctx?.close();}catch{}
    ctx=null;
  }

  return {unlock,hiss,door,startMusic,fadeMusic,stopMusic,dispose};
}
