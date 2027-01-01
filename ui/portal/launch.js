import {showEntryLoading,hideEntryLoading} from "./entry-loading.js?v=arrival-hotel-0051";
// The website must remain available even on a device that cannot render Babylon.
const e=id=>document.getElementById(id);
let supported=false;
try{supported=!!globalThis.BABYLON?.Engine?.isSupported();}catch{}
if(supported){
 try{showEntryLoading('boot',12,'Starting the park graphics…');await import('../../game.js?v=arrival-hotel-0051');}
 catch(error){
  hideEntryLoading();console.error('Park initialization failed:',error);
  if(e('portal-login').dataset.portalMounted!=='1')await fallback('The 3D park could not start on this device. You can still use your account and the website.');
  else e('splash-note').textContent='The 3D park could not start. Reload the page to retry.';
 }
}else{
 await fallback('This browser does not support the 3D park (WebGL). You can still sign in, browse news and view scores. To play, use a compatible device or enable hardware acceleration.');
}
async function fallback(notice){
 hideEntryLoading();
 const [{mountPortal},{createAccountController},{entryGateView},{parkNews}]=await Promise.all([
  import('./portal.js?v=arrival-hotel-0051'),import('../../online/account.js?v=treasure-hunt1'),import('../../online/entry-gate.js'),import('../../models/esplanade/park-news.js?v=arrival-hotel-0051')
 ]);
 let account=null,loading=false,owner=null;
 e('splash-note').textContent=notice;
 const portal=mountPortal({getAccount:()=>account,news:parkNews});
 function refresh(){
  const entry=entryGateView({account,profile:account?.profile,candidateUserId:owner,profileLoading:loading});
  entry.showEntry=false;entry.entryDisabled=true;
  e('click-to-play').hidden=true;
  e('click-to-play').disabled=true;
  e('account-action').hidden=false;e('account-action').disabled=!account;e('account-action').textContent=entry.signedIn?'My Account':'Sign In';
  e('account-register').hidden=entry.signedIn||!account?.configured;e('account-register').disabled=!account;
  e('account-state').textContent=entry.signedIn?'Signed in. '+(loading?'Loading your profile…':'The 3D park is unavailable on this device.'):entry.note+" The 3D park requires WebGL support.";
  portal.update(entry);
 }
 account=createAccountController({
  mount:e('game-shell'),trigger:e('account-action'),registerTrigger:e('account-register'),onStatus:refresh,
  onSession:async session=>{
   owner=session?.user?.id??null;loading=!!owner;refresh();
   const id=owner;
   if(id){try{await account.loadProfile();}catch{}finally{if(owner===id){loading=false;refresh();}}}
  }
 });
 refresh();account.bootstrap();
 // Keep non-world settings usable without writing to the account or avatar.
 const defaults={resolution:"auto",shadows:true,fps:false,distance:"13",sensitivity:"1",invert:false,touch:"auto",map:true,motion:false,musicVolume:"75"};
 const prefs={...defaults},settings=e('settings');
 try{const raw=JSON.parse(localStorage.getItem('vk-settings-v1'));for(const k of Object.keys(defaults)){const field=e('pref-'+k);if(typeof defaults[k]==='boolean'?typeof raw?.[k]==='boolean':[...field.options].some(o=>o.value===raw?.[k]))prefs[k]=raw[k];}}catch{}
 const fill=values=>{for(const k of Object.keys(values)){const field=e('pref-'+k);field[typeof values[k]==='boolean'?'checked':'value']=values[k];}};
 e('open-settings').onclick=()=>{fill(prefs);if(!settings.open)settings.showModal();};
 e('close-settings').onclick=()=>settings.close();
 e('reset-settings').onclick=()=>fill(defaults);
 e('save-settings').onclick=()=>{for(const k of Object.keys(defaults)){const field=e('pref-'+k);prefs[k]=field[typeof defaults[k]==='boolean'?'checked':'value'];}try{localStorage.setItem('vk-settings-v1',JSON.stringify(prefs));}catch{}settings.close();};
}
