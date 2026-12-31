// Original approved, quiet non-musical effect samples. A successful action
// emits one effect; never emit a sound for selection, an empty tap or a miss.
const urls={
 pop:new URL('./sfx/normal-pop.wav?v=1',import.meta.url).href,
 flawless:new URL('./sfx/flawless-crackle.wav?v=1',import.meta.url).href,
 finale:new URL('./sfx/grand-finale-burst.wav?v=1',import.meta.url).href
};
export function soundForAction(action,result){
 if(!result||!(Number(result.points)>0))return null;
 if(action.kind==='finale')return 'finale';
 if(action.kind==='hit')return result.hits?.at(-1)?.quality==='flawless'?'flawless':'pop';
 return null;
}
export function createFireworksSounds({volume=()=>1,createAudio=src=>typeof Audio==='function'?new Audio(src):null,now=()=>performance.now()}={}){
 const clips=new Map(),last=new Map();let disposed=false;
 const level=()=>Math.min(1,Math.max(0,Number(typeof volume==='function'?volume():volume)||0));
 function prepare(){
  if(disposed||level()<=0)return;
  for(const [id,src] of Object.entries(urls))if(!clips.has(id))try{
   const a=createAudio(src);if(!a)continue;a.preload='auto';a.loop=false;a.volume=level();clips.set(id,a);a.load?.();
  }catch{}
 }
 function play(kind){
  if(disposed||!kind||!urls[kind]||level()<=0||globalThis.document?.hidden)return false;
  const t=now();if(t-(last.get(kind)??-Infinity)<45)return false;
  prepare();const a=clips.get(kind);if(!a)return false;
  try{last.set(kind,t);a.volume=level();a.currentTime=0;Promise.resolve(a.play()).catch(()=>{});return true;}catch{return false;}
 }
 function stop(){for(const a of clips.values())try{a.pause();a.currentTime=0;}catch{}last.clear();}
 function dispose(){if(disposed)return;stop();disposed=true;for(const a of clips.values())try{a.removeAttribute?.('src');a.load?.();}catch{}clips.clear();}
 return {prepare,play,stop,dispose};
}
