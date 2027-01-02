import {fullscreenOnEntry} from './fullscreen.js?v=compact1';
import {mountPortal} from './portal.js?v=roof-portals1';
import {createAccountController} from '../../online/account.js?v=two-chests1';
import {entryGateView,localGuestPreviewAllowed,canEnterPark} from '../../online/entry-gate.js';
import {parkNews} from '../../models/esplanade/park-news.js?v=stability0064';
import {showEntryLoading,hideEntryLoading,entryStage} from './entry-loading.js?v=entry-click1';
import {stageEntrySession,clearEntrySession} from './entry-session.js?v=entry-click1';

// This page is a usable website first. It does not boot Babylon, request 3D
// assets or obscure authentication while guests read news or sign in.
const e=id=>document.getElementById(id),localPreview=localGuestPreviewAllowed(location),studio=localPreview&&new URLSearchParams(location.search).get('avatarLab')==='studio';
let account=null,profile=null,owner=null,profileWork=null,loading=false,suspended=false,booting=false,unsupported=false,runtime=null,importAttempted=false;
const portal=mountPortal({getAccount:()=>account,news:parkNews});
const current=()=>({account,profile,candidateUserId:owner,suspended,studio,localPreview,profileLoading:loading});
function refresh(){
 if(runtime){runtime.onStatus?.();return;}
 const entry=entryGateView(current()),title=e('click-to-play'),action=e('account-action'),register=e('account-register');
 title.textContent=entry.entryText;title.hidden=!entry.showEntry||unsupported;title.classList.toggle('hidden',title.hidden);title.disabled=entry.entryDisabled||booting||unsupported;
 title.classList.toggle('online-title-action',entry.signedIn);title.classList.toggle('title-guest',entry.preview);
 action.hidden=studio;action.disabled=!account;action.textContent=entry.signedIn?'My Account':'Sign In';
 register.hidden=studio||entry.signedIn||!account?.configured;register.disabled=!account;
 e('account-state').textContent=entry.note;
 portal.update({...entry,entryDisabled:entry.entryDisabled||booting||unsupported,showEntry:entry.showEntry&&!unsupported});
}
function receiveProfile(next,context){
 if(runtime){runtime.onProfile?.(next,context);return;}
 if(context?.userId===owner&&account?.session?.user?.id===owner){profile=next;refresh();}
}
async function loadProfile(session){
 const id=session?.user?.id;if(!id||!account)return null;
 if(owner!==id){owner=id;profile=null;profileWork=null;suspended=false;}
 if(profile)return profile;if(profileWork)return profileWork;
 loading=true;refresh();const work=account.loadProfile().then(next=>{if(owner===id&&account.session?.user?.id===id)profile=next;return next;}).catch(()=>null).finally(()=>{if(profileWork===work){profileWork=null;loading=false;refresh();}});
 profileWork=work;return work;
}
function receiveSession(session,event){
 if(runtime){runtime.onSession?.(session,event);return;}
 const id=session?.user?.id??null;
 if(id!==owner){owner=id;profile=null;profileWork=null;loading=false;suspended=false;}
 if(id)loadProfile(session);else refresh();
}
function receiveError(message){
 if(runtime){runtime.onError?.(message);return;}
 if(message==='Your park account is suspended.'){suspended=true;profile=null;refresh();}
}
if(!studio){
 account=createAccountController({mount:e('game-shell'),trigger:e('account-action'),registerTrigger:e('account-register'),onStatus:refresh,onProfile:receiveProfile,onSession:receiveSession,onError:receiveError});
 refresh();Promise.resolve(account.bootstrap()).then(session=>{if(session)loadProfile(session);refresh();}).catch(refresh);
}else refresh();

// Keep page settings functional before the engine exists. Runtime adopts
// the same saved preference keys and replaces these local handlers.
const defaults={mobileFullscreen:true,resolution:'auto',shadows:true,fps:false,distance:'13',sensitivity:'1',invert:false,touch:'auto',map:true,motion:false,musicVolume:'75'};
const prefs={...defaults},settings=e('settings'),settingHandlers=new AbortController();
try{const raw=JSON.parse(localStorage.getItem('vk-settings-v1'));for(const key of Object.keys(defaults)){const field=e('pref-'+key);if(typeof defaults[key]==='boolean'?typeof raw?.[key]==='boolean':[...field.options].some(o=>o.value===raw?.[key]))prefs[key]=raw[key];}}catch{}
const fill=values=>{for(const key of Object.keys(values)){const field=e('pref-'+key);field[typeof values[key]==='boolean'?'checked':'value']=values[key];}};
const listen=(id,fn)=>e(id).addEventListener('click',fn,{signal:settingHandlers.signal});
listen('open-settings',()=>{fill(prefs);if(!settings.open)settings.showModal();});
listen('close-settings',()=>settings.close());listen('reset-settings',()=>fill(defaults));
listen('save-settings',()=>{for(const key of Object.keys(defaults)){const field=e('pref-'+key);prefs[key]=field[typeof defaults[key]==='boolean'?'checked':'value'];}try{localStorage.setItem('vk-settings-v1',JSON.stringify(prefs));}catch{}settings.close();});

function loadBabylon(){
 if(globalThis.BABYLON?.Engine)return Promise.resolve();
 return new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://cdn.babylonjs.com/babylon.js';script.async=true;
 let done=false;const finish=error=>{if(done)return;done=true;clearTimeout(timer);script.onload=script.onerror=null;if(error){script.remove();reject(error);}else resolve();};
 const timer=setTimeout(()=>finish(Error('Graphics download timed out')),45000);script.onload=()=>finish(globalThis.BABYLON?.Engine?null:Error('Graphics library unavailable'));script.onerror=()=>finish(Error('Graphics download failed'));document.head.append(script);});
}
async function enter(){
 if(booting||unsupported||importAttempted)return;
 const entry=entryGateView(current());if(entry.preview&&!canEnterPark(false,current()))return;
 if(!entry.preview&&!entry.online){if(account?.session)loadProfile(account.session);else account?.openLogin();return;}
 const intent={wantsOnline:!entry.preview,owner:account?.session?.user?.id??null};
 if(!canEnterPark(intent.wantsOnline,current()))return;
 fullscreenOnEntry(prefs.mobileFullscreen);
 booting=true;refresh();e('splash-note').textContent='';
 showEntryLoading('entry',4,'Starting the park graphics…');
 try{
  // The first request for game assets is issued only after Enter Online Park
  // (or the explicit localhost-only preview button).
  await loadBabylon();
  if(!globalThis.BABYLON.Engine.isSupported()){unsupported=true;throw Error('WebGL is unavailable');}
  if(intent.wantsOnline&&(account?.session?.user?.id!==intent.owner||!canEnterPark(true,current())))return;
  await entryStage(12,'Preparing the park graphics…');
  stageEntrySession({account,portal,get owner(){return owner;},get profile(){return profile;},get suspended(){return suspended;},
    adopt(callbacks){runtime=callbacks;settingHandlers.abort();}});
  importAttempted=true;
  const game=await import('../../game.js?v=stability0064');
  if(!game.enterFromPortal(intent)){hideEntryLoading();e('splash-note').textContent='Your park account changed. Sign in or retry your profile before entering.';}
 }catch(error){
  console.error('Park initialization failed:',error);clearEntrySession();hideEntryLoading();
  e('splash-note').textContent=unsupported?'This browser does not support the 3D park (WebGL). You can still use your account, news and scores.':importAttempted?'The 3D park could not start. Reload the page to retry.':'The park graphics could not load. Select Enter Park to retry.';
 }finally{
  booting=false;if(!runtime){hideEntryLoading();if(importAttempted)unsupported=true;refresh();}
 }
}
e('click-to-play').onclick=enter;
