// Park adapter: the Jungle Cruise dock opens this overlay instead of the
// previous V2 safari. The old modules stay in models/jungle-cruise/.
import {startSkipperDemo} from "./game.js?v=56";

export function createPhotoSafariPark({host,appearance,ranked,start,finish,abort,client,onOpen,onClose}){
 const root=document.createElement("section");
 root.className="jc-v2-overlay";
 root.hidden=true;
 root.setAttribute("role","dialog");
 root.setAttribute("aria-modal","true");
 root.setAttribute("aria-label","Jungle Cruise Photo Safari");
 const mount=document.createElement("div");
 mount.id="skipper-root";
 mount.style.cssText="position:relative;width:100%;height:100%";
 root.append(mount);
 host.append(root);
 let active=false,session=null;
 async function close(){
  if(!active)return;
  active=false;
  if(session?.token)try{await abort?.(session.token);}catch{}
  session=null;
  mount.replaceChildren();
  root.hidden=true;
  onClose?.();
 }
 async function open(){
  if(active)return;
  active=true;root.hidden=false;onOpen?.();
  await startSkipperDemo(mount,{
   park:true,
   appearance:appearance?.(),
   ranked:!!ranked?.(),
   client,
   startRanked:async()=>{
    if(!ranked?.())return {status:"practice"};
    const receipt=await start();
    session=receipt;
    return receipt;
   },
   finishRanked:async payload=>{
    if(!session?.token)return {status:"practice"};
    const receipt=await finish(session.token,payload.events,payload.elapsedMs,payload.score);
    session=null;
    return receipt;
   },
   onExit:close
  });
 }
 return {open,close,isOpen:()=>active};
}
