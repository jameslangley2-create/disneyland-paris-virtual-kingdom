import {replayScore} from "../models/fireworks/rules.js?v=match1";
import {normalizePiratesTreasureProgress,normalizePiratesTreasureOpening,validPiratesChest} from "../models/pirates-treasure/protocol.js?v=1";
// Account UI and authenticated API adapter. This module never reads or writes
// the guest profile, invents currency, or imports local guest progress.
import {onlineConfig,validateOnlineConfig} from './config.js?v=social-profile1';
const SDK='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/+esm';
const KINDS=new Set(['buy_pin','buy_clothing','claim']);
const EMAIL_NOTICE='If the address can receive account email, check your inbox and spam folder for the link.';
const genericError='Online services are temporarily unavailable. Please try again.';
const safeError=e=>{
  const code=e?.code;
  if(code==='42501'&&e?.message==='Park account suspended')return 'Your park account is suspended.';
  if(code==='42501'&&e?.message==='Park account deleted')return 'Your park account was deleted. Create a new account to visit the park.';
  if(code==='invalid_credentials'||code==='email_not_confirmed')return 'Sign-in was unsuccessful. Check your password and confirm your email first.';
  if(code==='over_email_send_rate_limit'||code==='over_request_rate_limit'||e?.status===429)return 'Too many requests. Please wait and try again.';
  if(code==='weak_password')return 'Choose a stronger password with at least eight characters.';
  if(code==='same_password')return 'Choose a password different from the previous one.';
  if(code==='session_expired'||e?.status===401)return 'Your account session has expired. Sign in again.';
  return genericError;
};
const validId=id=>typeof id==='string'&&id.length>=1&&id.length<=100&&/^[A-Za-z0-9_.:-]+$/.test(id);
const asList=xs=>Array.isArray(xs)&&xs.every(x=>typeof x==='string')?xs.slice():null;
function checkedProfile(data){
  let p=Array.isArray(data)&&data.length===1?data[0]:data;
  if(!p||typeof p!=='object'||Array.isArray(p))throw Error('invalid_profile');
  const pins=asList(p.pins),displayedPins=asList(p.displayedPins),ownedItems=asList(p.ownedItems),discoveries=asList(p.discoveries),meetGreetings=asList(p.meetGreetings);
  if(!pins||!displayedPins||!ownedItems||!discoveries||!meetGreetings||!Number.isSafeInteger(p.coins)||p.coins<0||!Number.isSafeInteger(p.version)||p.version<0||!(p.avatar===null||typeof p.avatar==='object'&&!Array.isArray(p.avatar))||!(p.activePin===null||typeof p.activePin==='string'))throw Error('invalid_profile');
  // Missing favoritePins denotes an older server. Explicit empty is not a
  // missing value and must not resurrect displayed pins after a clear.
  const favoritePins=Object.hasOwn(p,'favoritePins')?asList(p.favoritePins):[...new Set(displayedPins.filter(id=>pins.includes(id)))].slice(0,5);
  if(!favoritePins||favoritePins.length>5||new Set(favoritePins).size!==favoritePins.length||!favoritePins.every(id=>pins.includes(id)))throw Error('invalid_favorite_pins');
  // Explicit whitelist: never expose unexpected columns or sensitive fields.
  return {avatar:p.avatar===null?null:structuredClone(p.avatar),coins:p.coins,pins,displayedPins,favoritePins,activePin:p.activePin,ownedItems,discoveries,meetGreetings,version:p.version};
}
function makeDialog(mount,actions){
 const d=document.createElement('dialog');d.id='vk-account-dialog';d.className='vk-account-dialog';d.setAttribute('aria-labelledby','vk-account-title');
 d.innerHTML='<div class="vk-account-head"><div><small>VIRTUAL KINGDOM</small><h2 id="vk-account-title">Park Account</h2></div><button type="button" class="vk-account-close" aria-label="Close account panel">×</button></div><div class="vk-account-content"></div><p class="vk-account-message" role="status" aria-live="polite" tabindex="-1"></p>';
 mount.append(d);d.querySelector('.vk-account-close').addEventListener('click',actions.close);
 d.addEventListener('cancel',e=>{e.preventDefault();actions.close();});
 const content=d.querySelector('.vk-account-content'),msg=d.querySelector('.vk-account-message');
 function el(tag,text,cls){const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;}
 function button(text,fn,cls='vk-account-secondary'){const b=el('button',text,cls);b.type='button';b.addEventListener('click',fn);return b;}
 function label(text,type,auto,required=true){const l=el('label',text),i=el('input');i.type=type;i.autocomplete=auto;i.required=required;if(type==='email'){i.maxLength=254;i.inputMode='email';}else{i.maxLength=128;}l.append(i);return [l,i];}
 function form(mode){
  const f=el('form'),isRecovery=mode==='recovery',isReset=mode==='reset',isRegister=mode==='register';
  let email,pass,confirm;
  if(!isRecovery){const [l,i]=label('Email address','email','email');email=i;f.append(l);}
  if(!isReset){const [l,i]=label(isRecovery?'New password':'Password','password',isRegister||isRecovery?'new-password':'current-password');pass=i;if(isRegister||isRecovery)pass.minLength=8;f.append(l);}
  if(isRegister||isRecovery){const [l,i]=label('Confirm password','password','new-password');confirm=i;confirm.minLength=8;f.append(l);}
  const submit=el('button',isRecovery?'Set new password':isReset?'Send reset email':isRegister?'Create account':'Sign in','vk-account-primary');submit.type='submit';f.append(submit);
  f.addEventListener('submit',async e=>{e.preventDefault();if(confirm&&confirm.value!==pass.value){msg.textContent='The passwords do not match.';confirm.focus();return;}
   const values={email:email?.value.trim()||'',password:pass?.value||''};if(pass)pass.value='';if(confirm)confirm.value='';await actions.submit(mode,values);});
  return f;
 }
 function render(state,mode,message){
  content.replaceChildren();msg.textContent=message||'';
  d.querySelector("#vk-account-title").textContent=state.recovery?"Set New Password":state.signedIn?"My Account":!state.configured?"Park Account":mode==="register"?"Create Account":mode==="reset"?"Reset Password":"Sign In";
  const text=t=>content.append(el('p',t));
  if(!state.configured){
   content.append(el('span','ACCOUNT SERVICES UNAVAILABLE','vk-account-badge'));
   text('You need an account to visit the park. Account services are not currently available. Please try again later.');return;
  }
  if(state.locked){text('Return to the title screen before changing accounts.');content.append(button('Close',actions.close,'vk-account-primary'));return;}
  if(!state.clientReady){text(state.phase==='error'?'Could not connect to online services. Retry to sign in.':'Connecting securely to online services…');if(state.phase==='error')content.append(button('Retry connection',actions.retry,'vk-account-primary'));return;}
  if(state.recovery){text('Choose a new password for your account. After saving it, sign in again.');content.append(form('recovery'),button('Cancel recovery',actions.signOut));}
  else if(state.signedIn){
   content.append(el('span','SIGNED IN','vk-account-badge'));
   text(state.profileReady?'Your account is ready. Return to the title screen to enter the park.':'Your account is signed in. Load your online profile before entering the park.');
   if(!state.profileReady)content.append(button('Load online profile',actions.load,'vk-account-primary'));
   else content.append(button('Return to title',actions.close,'vk-account-primary'));
   content.append(button('Sign out / switch account',actions.signOut));
   text('Signing out does not delete your saved progress.');
  }else{
   content.append(el('span',mode==='register'?'NEW ACCOUNT':mode==='reset'?'PASSWORD HELP':'ONLINE ACCOUNT','vk-account-badge'));
   text(mode==='register'?'Create your park account. Confirm your email before signing in. Account progress is saved online. The initial account pilot has limited email delivery.':mode==='reset'?'Enter your account email to request a secure password reset link.':'Sign in to visit the park with your saved character, pins and progress. Shared park play uses approved quick-chat phrases and friends.');
   content.append(form(mode));
   const links=el('div','','vk-account-links');
   if(mode!=='login')links.append(button('Back to sign in',()=>actions.mode('login'),'vk-account-link'));
   else links.append(button('Create an account',()=>actions.mode('register'),'vk-account-link'),button('Forgot password?',()=>actions.mode('reset'),'vk-account-link'));
   content.append(links);
  }
  for(const b of content.querySelectorAll('button,input'))b.disabled=state.busy;
 }
 return {element:d,render,open(){if(!d.open){if(d.showModal)d.showModal();else d.setAttribute('open','');}},close(){if(d.open){if(d.close)d.close();else d.removeAttribute('open');}},get isOpen(){return d.open;}};
}
export function createAccountController({
  onProfile=()=>{},onSession=()=>{},onStatus=()=>{},onError=()=>{},
  mount=globalThis.document?.body,trigger=null,registerTrigger=null,config=onlineConfig,
  clientFactory=async (url,key,options)=>(await import(SDK)).createClient(url,key,options),
  redirectTo=globalThis.location?globalThis.location.origin+globalThis.location.pathname:undefined
}={}){
 const configured=validateOnlineConfig(config);
 let client=null,session=null,profile=null,subscription=null,bootstrapPromise=null,epoch=0,locked=false,busy=false,recovery=false,phase=configured?'idle':'disabled',mode='login',message='',queue=Promise.resolve(),dialog=null,disposed=false,eventSeq=0,transition=false;
 const report=(fn,...args)=>{try{fn(...args);}catch{/* Do not let external UI callback errors corrupt auth state. */}};
 const status=()=>({configured,clientReady:!!client,signedIn:!!session&&!recovery,profileReady:!!profile&&!recovery,phase,busy,recovery,locked});
 function notify(){report(onStatus,status());if(dialog?.isOpen)dialog.render(status(),mode,message);}
 function error(e){message=safeError(e);report(onError,message);notify();}
 function say(text){message=text;notify();}
 function resetState(){epoch++;profile=null;queue=Promise.resolve();}
 function handleSession(next,event){
  if(disposed)return;
  transition=false;
  const previous=session?.user?.id||null,id=next?.user?.id||null;
  if(event==='PASSWORD_RECOVERY'){
   resetState();recovery=true;session=next;phase='recovery';mode='recovery';message='';report(onSession,null,event);if(!locked)open();notify();return;
  }
  if(id!==previous){resetState();message='';}
  session=next||null;
  if(!session){recovery=false;if(previous||event==='SIGNED_OUT')mode='login';}
  phase=recovery?'recovery':session?'signed-in':'ready';
  // A token refresh keeps the same profile and does not repeat activation.
  if(id!==previous||event==='SIGNED_OUT'||event==='INITIAL_SESSION')report(onSession,recovery?null:session,event);
  notify();
 }
 function redirect(){if(!redirectTo)return undefined;try{const u=new URL(redirectTo);if(globalThis.location&&u.origin!==globalThis.location.origin)return undefined;u.hash='';u.search='';return u.toString();}catch{return undefined;}}
 async function bootstrap(){
  if(disposed||!configured)return null;
  if(bootstrapPromise)return bootstrapPromise;
  if(client)return session;
  phase='connecting';notify();
  bootstrapPromise=(async()=>{
   try{
    const hostname=new URL(config.url).hostname.split('.')[0],key='vk-online-auth-v1-'+hostname;
    const c=await clientFactory(config.url,config.publicKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'pkce',storageKey:key}});
    if(disposed)return null;client=c;
    // Do not call Supabase methods inside the auth callback (its lock may
    // still be held); dispatch after the callback via a task.
    const sub=c.auth.onAuthStateChange((event,next)=>{
      const sequence=++eventSeq;
      // Invalidate in-flight data synchronously; never call Supabase itself
      // from this callback. The next task updates the external UI/session.
      if(event==='PASSWORD_RECOVERY'||(next?.user?.id||null)!==(session?.user?.id||null)){transition=true;resetState();}
      if(event==='PASSWORD_RECOVERY')recovery=true;
      setTimeout(()=>{if(sequence===eventSeq||event==='PASSWORD_RECOVERY')handleSession(next,event);},0);
    });
    subscription=sub?.data?.subscription;
    const seq=eventSeq,{data,error:e}=await c.auth.getSession();
    if(e)throw e;
    if(eventSeq===seq&&seq===0)handleSession(data?.session||null,'INITIAL_SESSION');
    // Allow previously dispatched INITIAL_SESSION/PASSWORD_RECOVERY to settle.
    await new Promise(r=>setTimeout(r,0));
    if(phase==='connecting')handleSession(data?.session||null,'INITIAL_SESSION');
    notify();return recovery?null:session;
   }catch(e){
    subscription?.unsubscribe();subscription=null;client=null;session=null;resetState();phase='error';error(e);return null;
   }finally{bootstrapPromise=null;}
  })();return bootstrapPromise;
 }
 function open(requestedMode){if(disposed||locked)return false;if(!session&&!recovery&&!busy&&['login','register','reset'].includes(requestedMode)){mode=requestedMode;message='';}if(!dialog&&mount&&typeof document!=='undefined')dialog=makeDialog(mount,{close,mode:m=>{if(!busy){mode=m;message='';notify();}},submit,signOut,load:()=>loadProfile().catch(()=>{}),retry:bootstrap});dialog?.open();notify();if(configured&&!client&&!bootstrapPromise)bootstrap();return true;}
 function close(){if(busy)return false;dialog?.close();return true;}
 async function submit(action,{email,password}){
  if(locked||busy||!client||!configured||disposed)return null;
  if(action==='recovery'?!recovery:!!session)return null;
  if(!['login','register','reset','recovery'].includes(action))return null;
  if(action!=='recovery'&&(typeof email!=='string'||email.length>254||!/^[^\s@]+@[^\s@]+$/.test(email))){say('Enter a valid email address.');return null;}
  if(action!=='reset'&&(typeof password!=='string'||password.length>128||password.length<(['register','recovery'].includes(action)?8:1))){say('Choose a password with at least eight characters.');return null;}
  busy=true;message='';notify();
  try{
   let result;const url=redirect();
   if(action==='login')result=await client.auth.signInWithPassword({email,password});
   else if(action==='register')result=await client.auth.signUp({email,password,options:url?{emailRedirectTo:url}:{}});
   else if(action==='reset')result=await client.auth.resetPasswordForEmail(email,url?{redirectTo:url}:{});
   else if(action==='recovery')result=await client.auth.updateUser({password});
   else throw Error('invalid_action');
   if(result.error){
    // No account enumeration for sign-up or recovery email: same success
    // text regardless of whether an address exists or has confirmed.
    if(action==='reset'||action==='register'){if(result.error.code==='weak_password'||result.error.status===429)throw result.error;say(EMAIL_NOTICE);return null;}
    throw result.error;
   }
   if(action==='recovery'){
    await signOutImpl();say('Password updated. Sign in with your new password.');return null;
   }
   if(action==='register'&&!result.data?.session){mode='login';say(EMAIL_NOTICE);return null;}
   if(action==='reset'){mode='login';say(EMAIL_NOTICE);return null;}
   if(result.data?.session){handleSession(result.data.session,'SIGNED_IN');say('Signed in. Your account progress is saved online.');}
   return session;
  }catch(e){error(e);return null;}finally{busy=false;notify();}
 }
 async function signOutImpl(){
   if(!client)return;
   const {error:e}=await client.auth.signOut({scope:'local'});if(e)throw e;
   handleSession(null,'SIGNED_OUT');mode='login';
 }
 async function signOut(){
  if(locked||busy||disposed||!client)return false;
  busy=true;notify();
  try{await signOutImpl();say('Signed out. Your saved progress has not been deleted.');return true;}
  catch(e){error(e);return false;}
  finally{busy=false;notify();}
 }
 function rpc(name,args,extract){
  if(!client||!session||recovery||transition||disposed)return Promise.reject(Error('account_required'));
  const c=client,owner=session.user.id,started=epoch;
  const current=()=>!disposed&&epoch===started&&session?.user?.id===owner&&!recovery;
  const work=async()=>{
   if(!current())throw Error('account_changed');
   try{
    const {data,error:e}=await c.rpc(name,args);
    if(!current())throw Error('account_changed');
    if(e)throw e;
    const result=extract(data),next=result.profile||result;
    if(Number.isSafeInteger(next.version)&&(!profile||next.version>=profile.version)){profile=next;report(onProfile,structuredClone(profile),{userId:owner,operation:name});notify();}
    // Never return the superseded account's profile.
    return structuredClone(result);
   }catch(e){
    // An explicit server identity guard confirms the auth.users row is gone.
    // Only this exact trusted RPC response invalidates a local session; an
    // ordinary timeout, auth error or network failure must not sign users out.
    if(current()&&e?.code==='42501'&&e?.message==='Park account deleted'){
     transition=true;resetState();
     try{await c.auth.signOut({scope:'local'});}catch{/* The server already removed the account; discard this in-memory session even offline. */}
     if(!disposed&&session?.user?.id===owner)handleSession(null,'SIGNED_OUT');
     if(!disposed&&!session){say(safeError(e));report(onError,safeError(e));}
     throw Error('account_deleted');
    }
    if(current())error(e);throw Error(current()?'online_request_failed':'account_changed');
   }
  };
  const operation=queue.then(work);queue=operation.catch(()=>{});return operation;
 }
 function loadProfile(){return rpc('vk_get_profile',{},checkedProfile);}
 function saveProfile(avatar,displayedPins,activePin){
  if(!profile)return Promise.reject(Error('profile_required'));
  if(!avatar||typeof avatar!=='object'||Array.isArray(avatar)||!asList(displayedPins)||displayedPins.length>64||!(activePin===null||validId(activePin))||!displayedPins.every(validId))return Promise.reject(Error('invalid_profile_fields'));
  return rpc('vk_save_profile',{p_avatar:structuredClone(avatar),p_displayed_pins:[...displayedPins],p_active_pin:activePin},checkedProfile);
 }
 function saveFavoritePins(ids){
  if(!profile||!Array.isArray(ids)||ids.length>5||new Set(ids).size!==ids.length||!ids.every(validId))return Promise.reject(Error('invalid_favorite_pins'));
  return rpc('vk_set_favorite_pins',{p_pin_ids:[...ids]},data=>{const a=Array.isArray(data)&&data.length===1?data[0]:data;if(!a||!['saved','invalid','unowned'].includes(a.status))throw Error('invalid_favorite_result');return {status:a.status,profile:checkedProfile(a.profile)};});
 }
 function economy(kind,id){
  if(!profile)return Promise.reject(Error('profile_required'));
  if(!KINDS.has(kind)||!validId(id))return Promise.reject(Error('invalid_economy_action'));
  return rpc('vk_economy_action',{p_kind:kind,p_id:id},data=>{
   const a=Array.isArray(data)&&data.length===1?data[0]:data;
   if(!a||typeof a.status!=='string'||a.status.length>80)throw Error('invalid_action_result');
   return {status:a.status,profile:checkedProfile(a.profile)};
  });
 }
 function visitFortune(){
  if(!profile)return Promise.reject(Error('profile_required'));
  return rpc('vk_esmeralda_visit',{},data=>{
   const a=Array.isArray(data)&&data.length===1?data[0]:data;
   if(!a||!['first','returned','cooldown'].includes(a.status)||typeof a.nextAt!=='string'||!Number.isFinite(Date.parse(a.nextAt)))throw Error('invalid_fortune_result');
   return {status:a.status,nextAt:a.nextAt,profile:checkedProfile(a.profile)};
  });
 }
 const validToken=t=>typeof t==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(t);
 const unwrapRide=data=>Array.isArray(data)&&data.length===1?data[0]:data;
 function caseysBuyFood(requestId){
  if(!profile||!validToken(requestId))return Promise.reject(Error("invalid_food_order"));
  return rpc("vk_caseys_buy_food",{p_request_id:requestId,p_item_id:"caseys-classic-hot-dog"},data=>{
   const a=unwrapRide(data);if(!a||!["purchased","already_purchased","insufficient","invalid"].includes(a.status)||a.itemId!=="caseys-classic-hot-dog"||a.cost!==100)throw Error("invalid_food_receipt");
   return {status:a.status,itemId:a.itemId,cost:a.cost,profile:checkedProfile(a.profile)};
  });
 }
 function checkedCaseysChallengeProgress(p){
  if(!p||!Number.isSafeInteger(p.completed)||p.completed<0||p.completed>15||typeof p.pinOwned!=="boolean")throw Error("invalid_caseys_progress");return {completed:p.completed,pinOwned:p.pinOwned};
 }
 function caseysChallengeProgress(){return rpc("vk_caseys_challenge_progress",{},data=>checkedCaseysChallengeProgress(unwrapRide(data)));}
 function caseysChallengeStart(requestId){
  if(!profile||!validToken(requestId))return Promise.reject(Error("invalid_challenge_request"));
  return rpc("vk_caseys_challenge_start",{p_request_id:requestId},data=>{
   const a=unwrapRide(data);if(!a||!["started","active","already_completed","insufficient","invalid"].includes(a.status))throw Error("invalid_challenge_start");
   const result={status:a.status,progress:checkedCaseysChallengeProgress(a.progress),profile:checkedProfile(a.profile)};
   if(["started","active"].includes(a.status)){if(!validToken(a.token)||!Number.isInteger(a.seed)||a.seed<1||a.seed>2147483646||![a.startedAt,a.expiresAt,a.serverNow].every(v=>typeof v==="string"&&Number.isFinite(Date.parse(v))))throw Error("invalid_challenge_session");Object.assign(result,{token:a.token,seed:a.seed,startedAt:a.startedAt,expiresAt:a.expiresAt,serverNow:a.serverNow});}
   return result;
  });
 }
 function checkedCaseysFinish(data){const a=unwrapRide(data);if(!a||!["completed","already_completed","failed","too_early","expired","aborted","invalid"].includes(a.status)||typeof a.successful!=="boolean"||typeof a.pinAwarded!=="boolean")throw Error("invalid_challenge_result");return {status:a.status,successful:a.successful,pinAwarded:a.pinAwarded,progress:checkedCaseysChallengeProgress(a.progress),profile:checkedProfile(a.profile)};}
 function caseysChallengeFinish(token,bites){
  if(!profile||!validToken(token)||!Array.isArray(bites)||bites.length<3||bites.length>7||!bites.every(e=>e&&Number.isInteger(e.t)&&e.t>=0&&e.t<=120000))return Promise.reject(Error("invalid_challenge_replay"));
  return rpc("vk_caseys_challenge_finish",{p_token:token,p_bites:bites.map(e=>({t:e.t}))},checkedCaseysFinish);
 }
 function caseysChallengeAbort(token){if(!profile||!validToken(token))return Promise.reject(Error("invalid_challenge_token"));return rpc("vk_caseys_challenge_abort",{p_token:token},checkedCaseysFinish);}
 function rideStart(){
  if(!profile)return Promise.reject(Error("profile_required"));
  return rpc("vk_ride_start",{p_ride_id:"snow-white"},data=>{
   const a=unwrapRide(data);if(!a||!["started","active","cooldown","invalid"].includes(a.status))throw Error("invalid_ride_result");
   if(a.status==="started"||a.status==="active"){
    if(!validToken(a.token)||a.minDurationSeconds!==150||![a.startedAt,a.expiresAt,a.serverNow].every(v=>typeof v==="string"&&Number.isFinite(Date.parse(v))))throw Error("invalid_ride_start");
    return {status:a.status,token:a.token,startedAt:a.startedAt,expiresAt:a.expiresAt,serverNow:a.serverNow,minDurationSeconds:150};
   }
   return {status:a.status,remainingSeconds:Number.isSafeInteger(a.remainingSeconds)?a.remainingSeconds:0};
  });
 }
 function rideComplete(token){
  if(!profile||!validToken(token))return Promise.reject(Error("invalid_ride_token"));
  return rpc("vk_ride_complete",{p_ride_id:"snow-white",p_token:token},data=>{
   const a=unwrapRide(data);if(!a||!["completed","already_completed","too_early","expired","aborted","invalid"].includes(a.status))throw Error("invalid_ride_result");
   return {status:a.status,profile:checkedProfile(a.profile),remainingSeconds:Number.isSafeInteger(a.remainingSeconds)?a.remainingSeconds:0};
  });
 }
 function rideAbort(token){
  if(!profile||!validToken(token))return Promise.reject(Error("invalid_ride_token"));
  return rpc("vk_ride_abort",{p_ride_id:"snow-white",p_token:token},data=>{
   const a=unwrapRide(data);if(!a||!["aborted","already_completed","expired","invalid"].includes(a.status))throw Error("invalid_ride_result");
   return {status:a.status};
  });
 }
 const FIREWORK_TIERS=new Set(["complete","bronze","silver","gold"]);
 const fireScore=v=>Number.isSafeInteger(v)&&v>=0&&v<=36000;
 const fireName=v=>typeof v==="string"&&v.length<=18&&/^\p{L}[\p{L}\p{N} '-]*$/u.test(v)?v:"Park Guest";
 function checkedLeaderboard(data){
  if(!Array.isArray(data)||data.length>20)throw Error("invalid_fireworks_leaderboard");
  const result=[],seen=new Set();
  for(const row of data){
   if(!row||!validToken(row.id)||seen.has(row.id)||!Number.isSafeInteger(row.rank)||row.rank<1||row.rank>20||!fireScore(row.score)||!FIREWORK_TIERS.has(row.tier)||typeof row.completedAt!=="string"||!Number.isFinite(Date.parse(row.completedAt)))throw Error("invalid_fireworks_entry");
   seen.add(row.id);result.push({rank:row.rank,id:row.id,nickname:fireName(row.nickname),score:row.score,tier:row.tier,completedAt:row.completedAt});
  }
  return result;
 }
 const FIREWORK_REWARD_IDS=new Set(["fireworks-bronze-medal","fireworks-silver-medal","fireworks-gold-medal","fireworks-champion-pin","fireworks-treasure-pin"]);
 function checkedFireworkPins(pins){if(!Array.isArray(pins)||pins.length>5||new Set(pins).size!==pins.length||!pins.every(id=>FIREWORK_REWARD_IDS.has(id)))throw Error("invalid_fireworks_pins");return [...pins];}
 function checkedFireworkProgress(value){
  const p=unwrapRide(value);
  if(!p||!fireScore(p.best)||typeof p.hasPlayed!=="boolean"||![p.shows,p.goldShows,p.keys,p.chestsOpened].every(n=>Number.isSafeInteger(n)&&n>=0)||p.goldShows>p.shows||p.keys+p.chestsOpened>p.goldShows)throw Error("invalid_fireworks_progress");
  const perfectStreak=p.perfectStreak??0,championHatOwned=p.championHatOwned??false;
  if(!Number.isInteger(perfectStreak)||perfectStreak<0||perfectStreak>5||typeof championHatOwned!=="boolean")throw Error("invalid_fireworks_hat_progress");
  const keyEarnedToday=p.keyEarnedToday??false,nextKeyAt=p.nextKeyAt??null;
  if(typeof keyEarnedToday!=="boolean"||nextKeyAt!==null&&(typeof nextKeyAt!=="string"||!Number.isFinite(Date.parse(nextKeyAt))))throw Error("invalid_fireworks_key_day");
  return {best:p.best,hasPlayed:p.hasPlayed,shows:p.shows,goldShows:p.goldShows,keys:p.keys,chestsOpened:p.chestsOpened,pins:checkedFireworkPins(p.pins),perfectStreak,championHatOwned,keyEarnedToday,nextKeyAt};
 }
 function fireworksProgress(){
  if(!profile)return Promise.reject(Error("profile_required"));
  return rpc("vk_fireworks_progress",{},checkedFireworkProgress);
 }
 // Legacy RPC remains a no-op server-side for stale cached clients.
 function fireworksChest(claim){
  if(!profile||!Number.isSafeInteger(claim)||claim<1)return Promise.reject(Error("invalid_fireworks_claim"));
  return rpc("vk_fireworks_open_chest",{p_claim:claim},data=>{
   const a=unwrapRide(data);if(!a||!["opened","already_claimed","no_key","invalid"].includes(a.status)||a.coinsAwarded!==(a.status==="opened"?25:0)||typeof a.pinAwarded!=="boolean")throw Error("invalid_fireworks_chest");
   return {status:a.status,coinsAwarded:a.coinsAwarded,pinAwarded:a.pinAwarded,profile:checkedProfile(a.profile),progress:checkedFireworkProgress(a.progress)};
  });
 }
 function piratesTreasureProgress(){
  if(!profile)return Promise.reject(Error("profile_required"));
  return rpc("vk_pirates_treasure_progress",{},data=>normalizePiratesTreasureProgress(unwrapRide(data)));
 }
 function piratesTreasureOpen(chest){
  if(!profile||!validPiratesChest(chest))return Promise.reject(Error("invalid_pirate_chest"));
  return rpc("vk_pirates_treasure_open",{p_chest:chest},data=>{
   const a=unwrapRide(data);
   if(!a||!["opened","already_opened","no_key","invalid"].includes(a.status))throw Error("invalid_pirate_open");
   const progress=normalizePiratesTreasureProgress(a.progress),reward=normalizePiratesTreasureOpening(a.reward);
   if(["opened","already_opened"].includes(a.status)){
    if(!reward||JSON.stringify(reward)!==JSON.stringify(progress.opening)||!progress.openedToday||a.status==="opened"&&reward.chestNumber!==chest)throw Error("invalid_pirate_receipt");
   }else if(reward!==null)throw Error("invalid_pirate_receipt");
   return {status:a.status,reward,progress,profile:checkedProfile(a.profile)};
  });
 }
 function jungleStart(){
  if(!profile)return Promise.reject(Error("profile_required"));
  return rpc("vk_jungle_start",{},data=>{const a=unwrapRide(data);if(!a||!["started","active","cooldown"].includes(a.status))throw Error("invalid_safari_start");if(a.status==="cooldown"){if(!Number.isSafeInteger(a.remainingSeconds)||a.remainingSeconds<1||a.remainingSeconds>10)throw Error("invalid_safari_cooldown");return a;}if(!validToken(a.token)||!Number.isSafeInteger(a.seed)||a.seed<1||a.seed>2147483646||a.durationMs!==210000)throw Error("invalid_safari_start");return a;});
 }
 function jungleComplete(token,events){
  if(!profile||!validToken(token)||!Array.isArray(events)||events.length>500)return Promise.reject(Error("invalid_safari_replay"));
  return rpc("vk_jungle_complete",{p_token:token,p_events:events},data=>{const a=unwrapRide(data);if(!a||!["completed","already_completed","too_early","expired","aborted","invalid"].includes(a.status))throw Error("invalid_safari_result");
   if(["completed","already_completed"].includes(a.status)){if(!Number.isSafeInteger(a.score)||a.score<0||a.score>45000||![0,25,50,75,100].includes(a.coinsAwarded)||typeof a.firstPinAwarded!=="boolean")throw Error("invalid_safari_reward");return {...a,profile:checkedProfile(a.profile)};}return a;});
 }
 function jungleAbort(token){if(!profile||!validToken(token))return Promise.reject(Error("invalid_safari_token"));return rpc("vk_jungle_abort",{p_token:token},data=>{const a=unwrapRide(data);if(!a||!["aborted","already_completed","expired","invalid"].includes(a.status))throw Error("invalid_safari_abort");return a;});}
 function jungleLeaderboard(){if(!profile)return Promise.reject(Error("profile_required"));return rpc("vk_jungle_leaderboard",{},data=>{if(!Array.isArray(data)||data.length>20||data.some(r=>!Number.isSafeInteger(r.score)||r.score<1||r.score>45000||typeof r.nickname!=="string"||r.nickname.length>28))throw Error("invalid_safari_leaderboard");return data.map(r=>({nickname:r.nickname,score:r.score}));});}
 function fireworksStart(){
  if(!profile)return Promise.reject(Error("profile_required"));
  return rpc("vk_fireworks_start",{},data=>{
   const a=unwrapRide(data);if(a?.status==="active_multiplayer")return {status:a.status,match:checkedFireworksMatch(a.match),durationMs:75000};
   if(!a||!["started","active","cooldown"].includes(a.status)||a.durationMs!==75000)throw Error("invalid_fireworks_start");
   if(a.status==="cooldown")return {status:a.status,remainingSeconds:Math.max(1,Math.min(15,Number(a.remainingSeconds)||15)),durationMs:75000};
   if(!validToken(a.token)||!Number.isInteger(a.seed)||a.seed<1||a.seed>2147483646||![a.startedAt,a.expiresAt,a.serverNow].every(v=>typeof v==="string"&&Number.isFinite(Date.parse(v))))throw Error("invalid_fireworks_start");
   return {status:a.status,token:a.token,seed:a.seed,startedAt:a.startedAt,expiresAt:a.expiresAt,serverNow:a.serverNow,durationMs:75000};
  });
 }
 function fireworksComplete(token,events){
  if(!profile||!validToken(token)||!Array.isArray(events)||events.length>36)return Promise.reject(Error("invalid_fireworks_replay"));
  const seen=new Set();let last=-1;
  for(const e of events){if(!e||typeof e!=="object"||Object.keys(e).sort().join(",")!=="id,t,type"||![e.id,e.t,e.type].every(Number.isSafeInteger)||e.id<0||e.id>=36||seen.has(e.id)||e.t<last||e.t<0||e.t>75000||e.type<0||e.type>4)return Promise.reject(Error("invalid_fireworks_replay"));seen.add(e.id);last=e.t;}
  return rpc("vk_fireworks_complete",{p_token:token,p_events:events.map(e=>({id:e.id,t:e.t,type:e.type}))},data=>{
   const a=unwrapRide(data);if(!a||!["completed","already_completed","too_early","expired","aborted","invalid"].includes(a.status))throw Error("invalid_fireworks_result");
   const result={status:a.status,profile:checkedProfile(a.profile)};
   if(["completed","already_completed"].includes(a.status)){
    if(!fireScore(a.score)||!FIREWORK_TIERS.has(a.tier)||![0,25,50,75,100].includes(a.coinsAwarded)||typeof a.firstPinAwarded!=="boolean")throw Error("invalid_fireworks_reward");
    const advancement=a.progress?{newBest:a.newBest===true,keyAwarded:a.keyAwarded===true,newPins:checkedFireworkPins(a.newPins),championHatAwarded:a.championHatAwarded===true,progress:checkedFireworkProgress(a.progress)}:{};
    return {...result,score:a.score,tier:a.tier,coinsAwarded:a.coinsAwarded,firstPinAwarded:a.firstPinAwarded,leaderboard:checkedLeaderboard(a.leaderboard),...advancement};
   }
   if(a.status==="too_early")result.remainingSeconds=Math.max(1,Math.min(75,Number(a.remainingSeconds)||1));
   return result;
  });
 }
 // Synchronized Fireworks RPCs expose only an opaque match/member token,
 // authenticated caller's immutable replay, and sanitized participants.
 const MATCH_PHASES=new Set(["waiting","scheduled","playing","break","finished","solo_fallback","left","expired"]);
 const MATCH_MEMBER_STATES=new Set(["joined","finished","left","expired","solo_fallback"]);
 const CHECKPOINT_STATES=new Set(["accepted","already_submitted","invalid","too_early","closed"]);
 const actualDate=x=>typeof x==="string"&&Number.isFinite(Date.parse(x));
 function matchReplay(events){
  if(!Array.isArray(events)||events.length>36)return null;
  const seen=new Set(),copy=[];let last=-1;
  for(const e of events){
   if(!e||typeof e!=="object"||Object.keys(e).sort().join(",")!=="id,t,type"||![e.id,e.t,e.type].every(Number.isSafeInteger)||e.id<0||e.id>=36||seen.has(e.id)||e.t<last||e.t<0||e.t>75000||e.type<0||e.type>4)return null;
   seen.add(e.id);last=e.t;copy.push({id:e.id,t:e.t,type:e.type});
  }return copy;
 }
 const validRound=(r,min=-1,max=4)=>Number.isInteger(r)&&r>=min&&r<=max;
 function checkedFireworksMatch(value){
  const a=unwrapRide(value);
  if(!a||typeof a!=="object"||Array.isArray(a))throw Error("invalid_fireworks_match");
  if(["invalid","active_solo"].includes(a.status))return {status:a.status};
  if(a.status==="cooldown"){
   if(!Number.isInteger(a.remainingSeconds)||a.remainingSeconds<1||a.remainingSeconds>15)throw Error("invalid_fireworks_match_cooldown");
   return {status:a.status,remainingSeconds:a.remainingSeconds};
  }
  if(!MATCH_PHASES.has(a.status)||a.phase!==a.status||!validToken(a.matchId)||!validToken(a.token)
    ||!actualDate(a.serverNow)||!actualDate(a.joinDeadline)||!(a.startsAt===null||actualDate(a.startsAt))
    ||a.startedAt!==a.startsAt||a.durationMs!==75000||a.wallDurationMs!==91000||a.intermissionMs!==4000
    ||JSON.stringify(a.cuts)!=="[15000,29000,43000,57000]"||!validRound(a.round,0,4)
    ||!Number.isSafeInteger(a.activeElapsedMs)||a.activeElapsedMs<0||a.activeElapsedMs>75000
    ||!validRound(a.submittedRound)||!fireScore(a.score)||!MATCH_MEMBER_STATES.has(a.ownStatus)
    ||!Array.isArray(a.players)||a.players.length<1||a.players.length>8)throw Error("invalid_fireworks_match");
  if(a.startsAt===null?a.seed!==null:!Number.isInteger(a.seed)||a.seed<1||a.seed>2147483646)throw Error("invalid_fireworks_match_seed");
  if(["scheduled","playing","break","finished"].includes(a.status)&&a.startsAt===null)throw Error("invalid_fireworks_match_clock");
  if(a.breakEndsAt!==undefined&&!actualDate(a.breakEndsAt)||a.status==="break"&&!actualDate(a.breakEndsAt))throw Error("invalid_fireworks_match_break");
  const ownEvents=matchReplay(a.ownEvents);
  if(!ownEvents||a.seed===null&&(ownEvents.length>0||a.score!==0)||a.seed!==null&&replayScore(a.seed,ownEvents).score!==a.score)throw Error("invalid_fireworks_match_replay");
  const seen=new Set();const players=a.players.map(row=>{
   if(!row||!validToken(row.id)||seen.has(row.id)||!fireScore(row.score)||!MATCH_MEMBER_STATES.has(row.status)
     ||!validRound(row.submittedRound)||typeof row.isSelf!=="boolean"||typeof row.finished!=="boolean"||row.finished!==(row.status==="finished"))throw Error("invalid_fireworks_match_player");
   seen.add(row.id);return {id:row.id,nickname:fireName(row.nickname),score:row.score,status:row.status,submittedRound:row.submittedRound,isSelf:row.isSelf,finished:row.finished};
  });
  const self=players.filter(p=>p.isSelf);
  if(self.length!==1||self[0].score!==a.score||self[0].status!==a.ownStatus||self[0].submittedRound!==a.submittedRound)throw Error("invalid_fireworks_match_self");
  const result={status:a.status,phase:a.phase,matchId:a.matchId,token:a.token,seed:a.seed,startsAt:a.startsAt,startedAt:a.startsAt,serverNow:a.serverNow,joinDeadline:a.joinDeadline,durationMs:75000,wallDurationMs:91000,intermissionMs:4000,cuts:[15000,29000,43000,57000],round:a.round,activeElapsedMs:a.activeElapsedMs,players,ownEvents,submittedRound:a.submittedRound,score:a.score,ownStatus:a.ownStatus};
  if(a.breakEndsAt!==undefined)result.breakEndsAt=a.breakEndsAt;
  if(a.checkpointStatus!==undefined){if(!CHECKPOINT_STATES.has(a.checkpointStatus))throw Error("invalid_fireworks_checkpoint");result.checkpointStatus=a.checkpointStatus;}
  return result;
 }
 function fireworksMatchJoin(requestId){
  if(!profile||!validToken(requestId))return Promise.reject(Error("invalid_fireworks_match_request"));
  return rpc("vk_fireworks_match_join",{p_request_id:requestId},checkedFireworksMatch);
 }
 function fireworksMatchStatus(matchId){
  if(!profile||!validToken(matchId))return Promise.reject(Error("invalid_fireworks_match_id"));
  return rpc("vk_fireworks_match_status",{p_match_id:matchId},data=>{
   const result=checkedFireworksMatch(data);if(result.matchId&&result.matchId!==matchId)throw Error("fireworks_match_changed");return result;
  });
 }
 function fireworksMatchCheckpoint(matchId,token,round,events){
  const replay=matchReplay(events);if(!profile||!validToken(matchId)||!validToken(token)||!validRound(round,0,3)||!replay)return Promise.reject(Error("invalid_fireworks_match_replay"));
  return rpc("vk_fireworks_match_checkpoint",{p_match_id:matchId,p_token:token,p_round:round,p_events:replay},data=>{
   const result=checkedFireworksMatch(data);if(result.status!=="invalid"&&(result.matchId!==matchId||result.token!==token||!result.checkpointStatus))throw Error("fireworks_match_changed");return result;
  });
 }
 function fireworksMatchFinish(matchId,token,events){
  const replay=matchReplay(events);if(!profile||!validToken(matchId)||!validToken(token)||!replay)return Promise.reject(Error("invalid_fireworks_match_replay"));
  return rpc("vk_fireworks_match_finish",{p_match_id:matchId,p_token:token,p_events:replay},data=>{
   const a=unwrapRide(data);if(!a||!["completed","already_completed","too_early","expired","aborted","invalid"].includes(a.status))throw Error("invalid_fireworks_match_result");
   const result={status:a.status};
   if(a.match!==undefined){const match=checkedFireworksMatch(a.match);if(match.matchId!==matchId||match.token!==token)throw Error("fireworks_match_changed");result.match=match;result.standings=match.players;}
   if(a.profile!==undefined)result.profile=checkedProfile(a.profile);
   if(["completed","already_completed"].includes(a.status)){
    if(!result.match||!result.profile||!fireScore(a.score)||a.score!==result.match.score||result.match.ownStatus!=="finished"||!FIREWORK_TIERS.has(a.tier)||![0,25,50,75,100].includes(a.coinsAwarded)||typeof a.firstPinAwarded!=="boolean")throw Error("invalid_fireworks_match_reward");
    return {...result,score:a.score,tier:a.tier,coinsAwarded:a.coinsAwarded,firstPinAwarded:a.firstPinAwarded,leaderboard:checkedLeaderboard(a.leaderboard),newBest:a.newBest===true,keyAwarded:a.keyAwarded===true,newPins:checkedFireworkPins(a.newPins),championHatAwarded:a.championHatAwarded===true,progress:checkedFireworkProgress(a.progress)};
   }
   if(a.status==="too_early"){if(!Number.isInteger(a.remainingSeconds)||a.remainingSeconds<1||a.remainingSeconds>116)throw Error("invalid_fireworks_match_clock");result.remainingSeconds=a.remainingSeconds;}
   return result;
  });
 }
 function fireworksMatchLeave(matchId,token=null){
  if(!profile||!validToken(matchId)||token!==null&&!validToken(token))return Promise.reject(Error("invalid_fireworks_match_leave"));
  return rpc("vk_fireworks_match_leave",{p_match_id:matchId,p_token:token},data=>{
   const result=checkedFireworksMatch(data);if(result.matchId&&result.matchId!==matchId||token!==null&&result.token&&result.token!==token)throw Error("fireworks_match_changed");return result;
  });
 }
 function fireworksAbort(token){
  if(!profile||!validToken(token))return Promise.reject(Error("invalid_fireworks_token"));
  return rpc("vk_fireworks_abort",{p_token:token},data=>{
   const a=unwrapRide(data);if(!a||!["aborted","already_completed","expired","invalid"].includes(a.status))throw Error("invalid_fireworks_abort");
   return {status:a.status};
  });
 }
 function checkedPerfectLeaderboard(data){
  if(!Array.isArray(data)||data.length>20)throw Error("invalid_perfect_leaderboard");
  const seen=new Set();return data.map((row,i)=>{if(!row||!validToken(row.id)||seen.has(row.id)||row.rank!==i+1||!Number.isSafeInteger(row.perfectShows)||row.perfectShows<1)throw Error("invalid_perfect_rank");seen.add(row.id);return {rank:row.rank,id:row.id,nickname:fireName(row.nickname),perfectShows:row.perfectShows};});
 }
 function fireworksPerfectLeaderboard(){if(!profile)return Promise.reject(Error("profile_required"));return rpc("vk_fireworks_perfect_leaderboard",{},checkedPerfectLeaderboard);}
 function fireworksLeaderboard(){if(!profile)return Promise.reject(Error("profile_required"));return rpc("vk_fireworks_leaderboard",{},checkedLeaderboard);}
 function setLocked(value){locked=!!value;if(locked){dialog?.close();}notify();}
 const openLogin=()=>open('login'),openRegister=()=>open('register');
 function dispose(){disposed=true;resetState();subscription?.unsubscribe();dialog?.element.remove();trigger?.removeEventListener('click',openLogin);registerTrigger?.removeEventListener('click',openRegister);}
 trigger?.addEventListener('click',openLogin);registerTrigger?.addEventListener('click',openRegister);
 return {bootstrap,open,openLogin,openRegister,close,signOut,loadProfile,saveProfile,saveFavoritePins,economy,visitFortune,caseysBuyFood,caseysChallengeProgress,caseysChallengeStart,caseysChallengeFinish,caseysChallengeAbort,rideStart,rideComplete,rideAbort,jungleStart,jungleComplete,jungleAbort,jungleLeaderboard,fireworksStart,fireworksComplete,fireworksMatchJoin,fireworksMatchStatus,fireworksMatchCheckpoint,fireworksMatchFinish,fireworksMatchLeave,fireworksAbort,fireworksLeaderboard,fireworksPerfectLeaderboard,fireworksProgress,fireworksChest,piratesTreasureProgress,piratesTreasureOpen,setLocked,dispose,
  // For UI-less tests and custom embedding; same validation and restrictions.
  login:(email,password)=>submit('login',{email,password}),register:(email,password)=>submit('register',{email,password}),requestReset:email=>submit('reset',{email}),updatePassword:password=>submit('recovery',{password}),
  get message(){return message;},get client(){return client;},get session(){return recovery?null:session;},get profile(){return profile&&structuredClone(profile);},get configured(){return configured;},get status(){return status();}};
}
