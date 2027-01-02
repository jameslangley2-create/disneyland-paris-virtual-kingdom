// Adapter for the existing physical Jungle Cruise dock. Each open mounts only
// one ride engine; closing aborts any unsettled token and restores park controls.
import {createSafariGame} from './game-v2.js?v=build0068';
export function createJungleCruiseV2({host,appearance,studio,makeAvatar,quality,ranked,medalRateVersion=()=>1,start,finish,abort,leaderboard,legacyLeaderboard,onOpen,onClose,worldFactory}){
 const root=document.createElement('section');root.className='jc-v2-overlay';root.hidden=true;
 root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Jungle Cruise Photo Safari');root.tabIndex=-1;
 const app=document.createElement('main');app.className='jcv2-app';root.append(app);host.append(root);
 let active=false,generation=0,game=null,inert=[];
 function close(){
  if(!active)return;active=false;generation++;
  game?.dispose();game=null;app.replaceChildren();root.hidden=true;
  inert.forEach(n=>n.inert=false);inert=[];onClose?.();
 }
 function open(){
  if(active)return;active=true;root.hidden=false;app.innerHTML='<div class="boot" role="status">Preparing the Jungle Cruise river…</div>';
  onOpen?.();inert=[...host.children].filter(n=>n!==root&&!n.inert);inert.forEach(n=>n.inert=true);root.focus({preventScroll:true});
  const id=++generation;
  (async()=>{
   try{
    // Allow the new surface to size before allocating its compact 3D engine.
    await new Promise(r=>requestAnimationFrame(r));if(!active||id!==generation)return;
    const canRank=ranked();
    const mounted=await createSafariGame(app,{appearance:appearance(),studio:studio(),makeAvatar,quality:quality(),medalRateVersion:medalRateVersion(),...(worldFactory?{worldFactory}:{}),
     parkSession:{start:()=>canRank?start():Promise.resolve({status:'disabled'}),finish,abort,leaderboard:()=>canRank?leaderboard():Promise.resolve([]),legacyLeaderboard:()=>canRank?legacyLeaderboard():Promise.resolve([]),exit:close}});
    if(!active||id!==generation){mounted.dispose();return;}game=mounted;
   }catch(error){
    console.warn('Jungle Cruise V2 could not load',error);if(!active||id!==generation)return;
    app.innerHTML='<div class="boot"><p>The 3D river could not open. Return to the dock and try again at reduced graphics quality.</p><button type="button">Return to dock</button></div>';
    app.querySelector('button').addEventListener('click',close,{once:true});
   }
  })();
 }
 return {open,close,isOpen:()=>active};
}
