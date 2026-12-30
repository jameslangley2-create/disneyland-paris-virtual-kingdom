import {onlineConfig,validateOnlineConfig} from './config.js?v=social-profile1';

// The unauthenticated title-screen request deliberately sends only the public
// app key and asks for an aggregate scalar. No session or player data is fetched.
export async function fetchActivePlayerCount(config=onlineConfig,{fetcher=globalThis.fetch,signal}={}){
 if(!validateOnlineConfig(config)||!config.multiplayerEnabled)return null;
 const headers={'apikey':config.publicKey,'content-type':'application/json'};
 // Legacy public JWTs can be used in the Authorization header; publishable
 // keys aren't JWTs and must only be sent as apikey.
 if(!config.publicKey.startsWith('sb_publishable_'))headers.Authorization='Bearer '+config.publicKey;
 const response=await fetcher(new URL('/rest/v1/rpc/vk_active_player_count',config.url),{
  method:'POST',headers,body:'{}',credentials:'omit',cache:'no-store',signal
 });
 if(!response.ok)throw new Error('active_player_count_unavailable');
 const count=await response.json();
 if(count===null)return null; // the server's multiplayer rollout is disabled
 if(!Number.isSafeInteger(count)||count<0)throw new Error('invalid_active_player_count');
 return count;
}

export function mountActivePlayerCount({
 splash=globalThis.document?.getElementById('splash-screen'),
 badge=globalThis.document?.getElementById('active-player-count'),
 doc=globalThis.document,win=globalThis.window,
 load=signal=>fetchActivePlayerCount(onlineConfig,{signal}),
 interval=15000,deadline=8000
}={}){
 if(!splash||!badge||!doc||!win)return ()=>{};
 const label=badge.querySelector('[data-count-label]');
 if(!label)return ()=>{};
 let timer=null,request=null,disposed=false,onPage=true;
 const visible=()=>!disposed&&onPage&&doc.visibilityState!=='hidden'&&!splash.classList.contains('hidden')&&!splash.classList.contains('splash-dismissed');
 const show=(state,message)=>{
  badge.dataset.state=state;
  if(label.textContent!==message)label.textContent=message;
 };
 function clear(){
  if(timer!==null){win.clearTimeout(timer);timer=null;}
  if(request){request.abort();request=null;}
 }
 function schedule(delay){
  if(!visible()||timer!==null)return;
  timer=win.setTimeout(()=>{timer=null;refresh();},delay);
 }
 async function refresh(){
  if(!visible()||request)return;
  const controller=new AbortController();request=controller;
  const timeout=win.setTimeout(()=>controller.abort(),deadline);
  try{
   const count=await load(controller.signal);
   if(request!==controller||!visible())return;
   if(count===null)show('unavailable','Online play unavailable');
   else show(count===0?'empty':'online',count.toLocaleString('en-GB')+' '+(count===1?'player online':'players online'));
  }catch{
   if(request===controller&&visible())show('unavailable','Online player count unavailable');
  }finally{
   win.clearTimeout(timeout);
   if(request===controller){request=null;schedule(interval);}
  }
 }
 function visibilityChanged(){
  if(!visible()){clear();return;}
  if(timer!==null){win.clearTimeout(timer);timer=null;}
  if(!request)refresh();
 }
 const observer=new MutationObserver(visibilityChanged);
 observer.observe(splash,{attributes:true,attributeFilter:['class']});
 doc.addEventListener('visibilitychange',visibilityChanged);
 const hide=()=>{onPage=false;clear();};
 const resume=()=>{onPage=true;visibilityChanged();};
 win.addEventListener('pagehide',hide);win.addEventListener('pageshow',resume);
 if(visible())refresh();
 return ()=>{
  disposed=true;clear();observer.disconnect();
  doc.removeEventListener('visibilitychange',visibilityChanged);
  win.removeEventListener('pagehide',hide);win.removeEventListener('pageshow',resume);
 };
}

if(typeof document!=='undefined')mountActivePlayerCount();
