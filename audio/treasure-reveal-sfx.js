// Original nonmelodic noise-only effects. No Disney, Zelda or other music,
// no recorded samples, no autoplay attempt and no sustained soundtrack.
export function createTreasureRevealSounds({volume=()=>1,createContext=()=>{const C=globalThis.AudioContext||globalThis.webkitAudioContext;return C?new C():null;}}={}){
 let ctx=null,buffer=null,disposed=false;const active=new Set();
 const level=()=>Math.max(0,Math.min(1,Number(volume())||0));
 function unlock(){if(disposed||level()<=0)return;try{ctx??=createContext();if(!ctx)return;if(ctx.state==='suspended')Promise.resolve(ctx.resume()).catch(()=>{});if(!buffer){const n=Math.ceil(ctx.sampleRate*.85);buffer=ctx.createBuffer(1,n,ctx.sampleRate);const a=buffer.getChannelData(0);let seed=7967;for(let i=0;i<n;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;a[i]=2*(seed/4294967296)-1;}}}catch{}}
 function burst({length,start,end,peak,Q=.72,type='bandpass'}){
  if(!ctx||ctx.state!=='running'||!buffer||level()<=0||globalThis.document?.hidden)return;
  try{const now=ctx.currentTime,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=buffer;f.type=type;f.frequency.setValueAtTime(start,now);f.frequency.exponentialRampToValueAtTime(end,now+length);f.Q.value=Q;g.gain.setValueAtTime(0.00001,now);g.gain.exponentialRampToValueAtTime(Math.max(.00002,peak*level()),now+Math.min(.12,length*.22));g.gain.exponentialRampToValueAtTime(.00001,now+length);s.connect(f);f.connect(g);g.connect(ctx.destination);active.add(s);s.onended=()=>{active.delete(s);s.disconnect();f.disconnect();g.disconnect();};s.start(now,0,length);return true;}catch{return false;}
 }
 function play(phase,kind='normal'){
  if(disposed||!ctx||level()<=0)return false;
  if(phase==='suspense')return burst({length:.12,start:520,end:260,peak:.10,Q:.6,type:'lowpass'});
  if(phase==='opening')return burst({length:.73,start:280,end:2900,peak:.095,Q:.93});
  if(phase==='item'){const yes=burst({length:kind==='ultra'?.64:.32,start:3100,end:5900,peak:.075,Q:1.45});if(kind==='ultra')burst({length:.56,start:740,end:1550,peak:.035,Q:.8});return yes;}
  return false;
 }
 function stop(){for(const s of active)try{s.stop();}catch{}active.clear();}
 function dispose(){if(disposed)return;stop();disposed=true;try{Promise.resolve(ctx?.close()).catch(()=>{});}catch{}ctx=null;buffer=null;}
 return {unlock,play,stop,dispose};
}
