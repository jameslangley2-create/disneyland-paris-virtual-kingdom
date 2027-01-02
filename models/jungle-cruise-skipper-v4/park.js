// Park adapter: the Jungle Cruise dock opens this overlay instead of the
// previous V2 safari. The old modules stay in models/jungle-cruise/.
import {startSkipperDemo} from "./game.js?v=build0074";

export function createPhotoSafariPark({host,appearance,ranked,start,finish,abort,leaderboard,client,onOpen,onClose}){
 const root=document.createElement("section");
 root.className="jc-v2-overlay";
 root.hidden=true;
 root.setAttribute("role","dialog");
 root.setAttribute("aria-modal","true");
 root.setAttribute("aria-label","Jungle Cruise Photo Safari");root.tabIndex=-1;
 const mount=document.createElement("div");
 mount.id="skipper-v4-root";
 mount.style.cssText="position:relative;width:100%;height:100%";
 root.append(mount);
 host.append(root);
 let active=false,session=null,run=null,scope=null,inert=[];
 async function close(){
  if(!active)return;
  active=false;
  scope?.abort();scope=null;run?.dispose?.();run=null;
  const closingSession=session;session=null;
  mount.replaceChildren();
  root.hidden=true;
  inert.forEach(n=>n.inert=false);inert=[];onClose?.();
  if(closingSession?.token)try{await abort?.(closingSession.token);}catch{}
 }
 async function open(){
  if(active)return;
  active=true;root.hidden=false;onOpen?.();
  inert=[...host.children].filter(n=>n!==root&&!n.inert);inert.forEach(n=>n.inert=true);root.focus({preventScroll:true});
  const opening=new AbortController();scope=opening;
  try{const opened=await startSkipperDemo(mount,{
   signal:opening.signal,
   park:true,
   appearance:appearance?.(),
   ranked:!!ranked?.(),
   client,
   leaderboard:ranked?.()?leaderboard:null,
   startRanked:async aspect=>{
    if(!ranked?.())return {status:"practice"};
    const receipt=await start(aspect);
    if(opening.signal.aborted){if(receipt?.status==="started"&&receipt.token)await abort?.(receipt.token);return {status:"practice"};}
    // An active token may belong to another cached tab. Never cancel it
    // merely because a fresh board/controller was opened.
    if(receipt?.status==="active")return {status:"busy"};
    if(receipt?.status==="started")session=receipt;
    return receipt;
   },
   finishRanked:async payload=>{
    if(!session?.token)return {status:"practice"};
    const finishing=session;
    const receipt=await finish(finishing.token,payload.events,payload.ticks);
    if(session===finishing&&["completed","already_completed","aborted","expired"].includes(receipt?.status))session=null;
    return receipt;
   },
   abortRanked:async()=>{const aborting=session;session=null;if(aborting?.token)try{await abort?.(aborting.token);}catch{}},
   onExit:close
  });
  if(opening.signal.aborted||scope!==opening){opened?.dispose?.();return;}
  run=opened;
  }catch(error){if(active&&scope===opening)await close();throw error;}
 }
 return {open,close,isOpen:()=>active};
}
