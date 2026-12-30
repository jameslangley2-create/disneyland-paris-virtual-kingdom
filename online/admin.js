import {onlineConfig,validateOnlineConfig} from './config.js?v=2';
const SDK='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/+esm';
const $=id=>document.getElementById(id);
const put=(tag,value,cls)=>{const el=document.createElement(tag);el.textContent=String(value??'');if(cls)el.className=cls;return el;};
const formatDate=value=>value?new Date(value).toLocaleString():'Not yet';
export function mountAdmin({config=onlineConfig,clientFactory=async(url,key,options)=>(await import(SDK)).createClient(url,key,options)}={}){
 let client=null,active=false,selected=null,pending=null,offset=0,total=0,busy=false,epoch=0,sessionSub=null;
 const say=message=>{$('status').textContent=message;};
 const lock=value=>{busy=value;for(const b of document.querySelectorAll('button,input,select,textarea'))b.disabled=value||b.dataset.permanentDisabled==='true';if(!value){$('previous').disabled=offset===0;$('next').disabled=offset+50>=total;updateConfirmButton();}};
 async function rpc(name,args={}){const {data,error}=await client.rpc(name,args);if(error)throw error;return data;}
 function errorMessage(error){if(error?.code==='42501'&&error?.message==='Administrator session expired; sign in again')return 'Your administrator session has expired. Sign in again before deleting an account.';if(error?.code==='22023'&&error?.message==='Account owns storage objects; remove those explicitly first')return 'This account owns stored files. Remove those explicitly from Storage before deleting the account.';if(error?.code==='42501')return 'Administrator access denied. Ask the project owner to grant your verified account.';if(error?.code==='40001')return 'Player changed since you opened this record. Refresh and review before making a new change.';if(error?.code==='22023')return 'The requested change is invalid or no longer applies. Refresh and check the player.';return 'The service could not confirm the request. Refresh the player and audit history before trying again.';}
 function resetConfirmation(){pending=null;$('confirmation').hidden=true;$('deleteWarning').hidden=true;$('deleteTyped').value='';$('deletePhrase').textContent='';$('apply').textContent='Confirm change';$('apply').disabled=busy;}
 function updateConfirmButton(){$('apply').disabled=busy||!!(pending?.kind==='delete'&&$('deleteTyped').value!==pending.confirmation);}
 function clearSelection(){selected=null;resetConfirmation();$('selected').hidden=true;$('reason').value='';}
 function screen(signedIn){active=signedIn;epoch++;clearSelection();$('dashboard').hidden=!signedIn;$('connection').hidden=signedIn;if(!signedIn){$('players').replaceChildren();$('audit').replaceChildren();$('count').textContent='';$('search').value='';}}
 async function signOut(){screen(false);if(client)await client.auth.signOut({scope:'local'}).catch(()=>{});say('Signed out. No player data retained on this page.');}
 function renderRows(players){$('players').replaceChildren();for(const p of players){const tr=put('tr','');const identity=put('td',p.name||'Avatar not created');identity.append(put('small',p.email||p.id));const status=put('td','');status.append(put('span',p.administrator?'Administrator':p.suspended_at?'Suspended':p.email_confirmed_at?'Active':'Unconfirmed','badge'+(p.suspended_at?' suspended':'')));const action=put('td','');const view=put('button','Manage','secondary');view.type='button';view.dataset.permanentDisabled=String(!!p.administrator);view.disabled=!!p.administrator;view.addEventListener('click',()=>choose(p));action.append(view);tr.append(identity,put('td',p.coins),put('td',p.pins),status,action);$('players').append(tr);}if(!players.length){const tr=put('tr','');const cell=put('td','No matching accounts.');cell.colSpan=5;tr.append(cell);$('players').append(tr);}}
 async function loadPlayers(){const stamp=epoch;const data=await rpc('vk_admin_players',{p_search:$('search').value.trim(),p_offset:offset});if(stamp!==epoch||!active)return;total=Number(data.total)||0;renderRows(data.players||[]);$('count').textContent=total?Math.min(offset+1,total)+'–'+Math.min(offset+50,total)+' of '+total+' accounts':'No accounts';}
 async function loadAudit(target=null){const stamp=epoch;const records=await rpc('vk_admin_audit',{p_target:target});if(stamp!==epoch||!active)return;$('audit').replaceChildren();for(const a of records){let item=put('div','','audit-item');item.append(put('strong',a.action==='coins'?'Coin adjustment · '+a.before_coins+' → '+a.after_coins:a.action==='suspend'?'Suspended account':a.action==='delete'?'Deleted account permanently':'Restored account'),put('p',a.reason),put('div',formatDate(a.created_at)+' · Player '+a.target_id,'muted'));$('audit').append(item);}if(!records.length)$('audit').append(put('p','No recorded changes.','muted'));}
 async function refresh(reset=false){if(!active||busy)return;lock(true);try{if(reset)offset=0;clearSelection();await loadPlayers();await loadAudit();say('Account list refreshed.');}catch(e){say(errorMessage(e));if(e?.code==='42501')screen(false);}finally{lock(false);}}
 async function choose(player){if(!active||busy||player.administrator)return;clearSelection();selected=player;$('selected').hidden=false;$('playerTitle').textContent=player.name||'New player';$('playerDetails').textContent=(player.email||player.id)+' · '+player.coins+' coins · '+player.pins+' pins · Last sign-in: '+formatDate(player.last_sign_in_at)+' · ID '+player.id;$('action').value='coins';$('action').querySelector('[value=suspend]').disabled=!!player.suspended_at;$('action').querySelector('[value=restore]').disabled=!player.suspended_at;$('amountLabel').hidden=false;$('amount').disabled=false;$('reason').value='';lock(true);try{await loadAudit(player.id);}catch(e){say(errorMessage(e));}finally{lock(false);}$('selected').scrollIntoView({block:'nearest',behavior:'smooth'});}
 $('action').addEventListener('change',()=>{$('amountLabel').hidden=$('action').value!=='coins';$('amount').disabled=$('action').value!=='coins';resetConfirmation();});
 $('actionForm').addEventListener('input',resetConfirmation);
 $('deleteTyped').addEventListener('input',updateConfirmButton);
 $('actionForm').addEventListener('submit',e=>{
  e.preventDefault();if(!selected||selected.administrator||busy||!active)return;
  const action=$('action').value,delta=action==='coins'?Number($('amount').value):0,reason=$('reason').value.trim();
  resetConfirmation();
  if(!['coins','suspend','restore','delete'].includes(action)||reason.length<3||reason.length>240||!Number.isInteger(delta)||(action==='coins'&&(!delta||Math.abs(delta)>100000||selected.coins+delta<0))){say('Enter a valid action and reason.');return;}
  const args={p_target:selected.id,p_reason:reason,p_version:selected.version,p_request:crypto.randomUUID()};
  if(action==='delete'){
   pending={kind:'delete',args,confirmation:'DELETE '+(selected.email||selected.id)};
   $('confirmText').textContent='Permanently delete '+(selected.name||'this account')+' ('+(selected.email||selected.id)+')? Reason: '+reason;
   $('deletePhrase').textContent=pending.confirmation;$('deleteWarning').hidden=false;$('apply').textContent='Permanently delete account';
  }else{
   pending={kind:action,args:{...args,p_action:action,p_delta:delta}};
   $('confirmText').textContent=(action==='coins'?(delta>0?'Add ':'Remove ')+Math.abs(delta)+' Park Coins '+(delta>0?'to ':'from '):action==='suspend'?'Suspend ':'Restore ')+(selected.name||selected.email||selected.id)+'? Reason: '+reason;
  }
  $('confirmation').hidden=false;updateConfirmButton();if(action==='delete')$('deleteTyped').focus();
 });
 $('cancel').addEventListener('click',resetConfirmation);
 $('apply').addEventListener('click',async()=>{
  if(!active||busy||!pending)return;const request=pending,del=request.kind==='delete';
  if(del&&$('deleteTyped').value!==request.confirmation)return;
  const args=del?{...request.args,p_confirmation:$('deleteTyped').value}:request.args;
  resetConfirmation();lock(true);
  try{
   const result=await rpc(del?'vk_admin_delete_account':'vk_admin_action',args);
   if(!(del?['deleted','already_deleted']:['applied','already_applied']).includes(result?.status))throw Error('invalid response');
   clearSelection();await loadPlayers();
   if(del&&offset>0&&offset>=total){offset=Math.max(0,Math.floor(Math.max(0,total-1)/50)*50);await loadPlayers();}
   await loadAudit();
   say(del?'Account permanently deleted. The same email can be used to register a brand-new account.':'Change saved and recorded in the audit history.');
  }catch(e){clearSelection();say(errorMessage(e));try{await loadPlayers();await loadAudit();}catch{}if(e?.code==='42501')screen(false);}finally{lock(false);}
 });
 $('searchForm').addEventListener('submit',e=>{e.preventDefault();refresh(true);});
 $('refresh').addEventListener('click',()=>refresh());$('previous').addEventListener('click',()=>{if(offset>0&&!busy){offset=Math.max(0,offset-50);refresh();}});$('next').addEventListener('click',()=>{if(offset+50<total&&!busy){offset+=50;refresh();}});
 $('allAudit').addEventListener('click',async()=>{if(!active||busy)return;lock(true);try{await loadAudit();}catch(e){say(errorMessage(e));}finally{lock(false);}});
 $('logout').addEventListener('click',()=>{if(!busy)signOut();});
 $('login').addEventListener('submit',async e=>{e.preventDefault();if(!client||busy)return;const email=$('email').value.trim(),password=$('password').value;$('password').value='';lock(true);say('Signing in…');try{const {data,error}=await client.auth.signInWithPassword({email,password});if(error||!data?.session)throw Error('Sign-in unsuccessful');if(await rpc('vk_admin_access')!==true)throw {code:'42501'};screen(true);offset=0;await loadPlayers();await loadAudit();say('Owner access verified.');}catch(e){screen(false);await client.auth.signOut({scope:'local'}).catch(()=>{});say(e?.code?errorMessage(e):'Sign-in unsuccessful. Check your credentials and email confirmation.');}finally{lock(false);}});
 async function boot(){if(!validateOnlineConfig(config)){$('setup').textContent='Online service is not connected yet. This owner dashboard will become available when the project database is configured. No player accounts are displayed.';return;}try{client=await clientFactory(config.url,config.publicKey,{auth:{persistSession:false,autoRefreshToken:true,detectSessionInUrl:false,flowType:'pkce',storageKey:'vk-admin-session'}});sessionSub=client.auth.onAuthStateChange((event)=>{if(event==='SIGNED_OUT'&&active)setTimeout(()=>{screen(false);say('Administrator session ended.');},0);})?.data?.subscription;$('setup').textContent='Sign in with your administrator account.';$('login').hidden=false;}catch{$('setup').textContent='Could not connect to the account service. Reload to retry.';}}
 boot();return {dispose(){screen(false);sessionSub?.unsubscribe();client?.auth.signOut({scope:'local'}).catch(()=>{});}};
}
if(typeof document!=='undefined'&&!globalThis.__VK_ADMIN_MANUAL__)mountAdmin();
