const clamp=v=>Math.max(0,Math.min(1,Number.isFinite(+v)?+v:.65));
export function createRaceMusic({source=null,volume=.65,muted=false,AudioCtor=globalThis.Audio,onBlocked=()=>{},onError=()=>{}}={}){
 let audio=null,racing=false,visible=true,blocked=false,failed=false,attempt=0;
 const safe=typeof source==='string'&&source.startsWith('./')&&!source.includes('..')&&!source.includes('://');
 if(safe&&typeof AudioCtor==='function'){try{audio=new AudioCtor(source);audio.preload='auto';audio.loop=true;audio.volume=clamp(volume);audio.muted=!!muted;audio.addEventListener?.('error',()=>{failed=true;stop();onError();});}catch{failed=true;audio=null;}}
 function tryPlay(){
  if(!audio||failed||!racing||!visible||!audio.paused)return;
  const n=++attempt;let play;try{play=audio.play();}catch{blocked=true;onBlocked(true);return;}Promise.resolve(play).then(()=>{if(n!==attempt||!racing||!visible)audio.pause();else{blocked=false;onBlocked(false);}}).catch(()=>{if(n===attempt&&racing&&visible){blocked=true;onBlocked(true);}});
 }
 function stop(){attempt++;if(audio){audio.pause();try{audio.currentTime=0;}catch{}}blocked=false;onBlocked(false);}
 function setRacing(value){value=!!value;if(value===racing)return;racing=value;if(racing)tryPlay();else stop();}
 function setVisible(value){visible=!!value;if(!visible){attempt++;audio?.pause();}else if(racing)tryPlay();}
 function setVolume(value){if(audio)audio.volume=clamp(value);}
 function setMuted(value){if(audio)audio.muted=!!value;}
 return {get configured(){return !!audio&&!failed;},get blocked(){return blocked;},get status(){return {configured:!!audio&&!failed,paused:audio?.paused??true,currentTime:audio?.currentTime??0,duration:Number.isFinite(audio?.duration)?audio.duration:null,readyState:audio?.readyState??0,muted:audio?.muted??false,volume:audio?.volume??0,error:audio?.error?.code??null,racing};},setRacing,setVisible,setVolume,setMuted,tryPlay,stop(){racing=false;stop();}};
}
