import {showEntryLoading,hideEntryLoading} from "./entry-loading.js?v=arrival-hotel-0051";
// Present the existing account controller on the VMK-style title page.
// Authentication, profile readiness, recovery and entry remain owned by account.js / entry-gate.js.
export function mountPortal({getAccount,news,doc=document}){
 const el=id=>doc.getElementById(id),form=el('portal-login'),email=el('portal-email'),password=el('portal-password'),submit=el('portal-sign-in'),forgot=el('portal-forgot'),action=el('account-action'),entryButton=el('click-to-play'),dialog=el('portal-dialog'),body=el('portal-dialog-content'),title=el('portal-dialog-title'),playButton=el('portal-play');
 form.dataset.portalMounted='1';
 let view=null,submitting=false,dialogEpoch=0;
 function update(entry){
  view=entry;
  const account=getAccount(),status=account?.status;
  const showForm=!entry.signedIn&&!entry.preview&&!status?.recovery;
  form.hidden=!showForm;
  const ready=showForm&&!!status?.clientReady&&!status?.locked&&!status?.busy&&!submitting;
  for(const field of [email,password,submit,forgot])field.disabled=!ready;
  if(entry.signedIn||status?.recovery) password.value='';
  action.hidden=!!entry.preview||(!entry.signedIn&&showForm&&!!status?.clientReady);
  if(!action.hidden&&status?.recovery)action.textContent='Reset Password';
  if(!action.hidden&&status?.phase==='error')action.textContent='Retry Connection';
  el('portal-member-title').textContent=entry.signedIn?'My Account':status?.recovery?'Password Recovery':'✦ Member Login';
  el('portal-auth-message').textContent=account?.message||'';
  playButton.disabled=!!status?.busy||submitting||(!entry.preview&&entry.signedIn&&entry.entryDisabled);
  playButton.setAttribute('aria-label',entry.signedIn?'Enter the online park':'Play now — sign in to enter the park');
 }
 function focusLogin(){
  if(view?.showEntry&&!entryButton.disabled){entryButton.click();return;}
  if(view?.signedIn||getAccount()?.status?.recovery){if(!action.disabled)action.click();return;}
  if(!email.disabled){email.scrollIntoView({block:'center',behavior:'auto'});email.focus({preventScroll:true});}
  else if(!action.disabled) action.click();
 }
 playButton.addEventListener('click',focusLogin);
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  const account=getAccount();
  if(submitting||submit.disabled||!account?.status?.clientReady||!form.reportValidity())return;
  const address=email.value.trim(),secret=password.value;
  password.value='';submitting=true;update(view);
  showEntryLoading('auth',30,'Checking your park account…');
  try{await account.login(address,secret);}finally{submitting=false;if(doc.getElementById('loading')?.dataset.phase==='auth')hideEntryLoading();update(view);}
 });
 forgot.addEventListener('click',()=>getAccount()?.open('reset'));
 function node(tag,value){const e=doc.createElement(tag);e.textContent=value;return e;}
 function addText(value){body.append(node('p',value));}
 function addAction(label,fn){const b=node('button',label);b.type='button';b.className='portal-blue';b.addEventListener('click',fn);body.append(b);}
 function close(){dialogEpoch++;dialog.close();}
 el('portal-dialog-close').addEventListener('click',close);
 dialog.addEventListener('close',()=>{dialogEpoch++;});
 async function open(kind){
  const epoch=++dialogEpoch;title.textContent=({news:'Park News',scores:'High Scores',help:'Welcome, Park Guest!',jungle:'Jungle Cruise Photo Safari',fireworks:'Castle Fireworks'})[kind]||'Virtual Kingdom';
  body.replaceChildren();if(!dialog.open)dialog.showModal();
  if(kind==='news'){body.append(node('h3',news.headline),node('small',news.edition));addText(news.body);return;}
  if(kind==='help'){addText('Create a free account or sign in with your existing email and password. Your character, coins and collectibles are saved securely to your account.\n\nPC: WASD or arrow keys to move, Space to jump, E to interact. Mobile: use the on-screen joystick and action buttons.\n\nVisit the Pin Guide to find collectible pins, and speak to cast members in the park for help. Adjust graphics, audio and controls using Settings.');return;}
  if(kind==='jungle'){addText('Find the decorated portal just beyond the castle in Fantasyland. Cross the rope bridge and board the boat to begin a 3D photo safari. Skipper your own park avatar through five detailed wildlife scenes on three progressively harder cruises. Tap the animals directly to photograph them; steer around hazards and collect fuel and film.\n\nComplete a ranked expedition to earn 25–100 Park Coins according to your verified score. The exclusive Safari pin is awarded once on your first successful ranked safari. Practice has no rewards.');addAction('Play Now',()=>{close();focusLogin();});return;}
  if(kind==='fireworks'){addText('Head upstairs inside Sleeping Beauty Castle to the Castle Fireworks rooftop. Match and time your bursts through ten rounds across five park views. Play with park Cast Members or join a ranked multiplayer show. At the end of every second round, wait for the bright flash and burst the entire Grand Finale volley together. Score 4,660+ on your first qualifying show each UK day to earn a Castle Key. Score 4,800+ in any five completed ranked shows to unlock the Champion Hat.');addAction('Play Now',()=>{close();focusLogin();});return;}
  if(kind==='scores'){
   const account=getAccount(),owner=account?.session?.user?.id;
   if(!owner||!account.status.profileReady){addText('Sign in and load your park account to view the ranked leaderboards.');addAction('Sign In',()=>{close();focusLogin();});return;}
   addText('Loading the latest verified scores…');
   const results=await Promise.allSettled([account.jungleV2Leaderboard(),account.jungleLeaderboard(),account.fireworksV7.leaderboard(),account.fireworksV7.gamesPlayedLeaderboard(),account.fireworksV6.leaderboard(),account.fireworksLeaderboard()]);
   if(!dialog.open||epoch!==dialogEpoch||getAccount()?.session?.user?.id!==owner)return;
   body.replaceChildren();
   for(const [i,name] of ['Jungle Cruise · Photo Safari V2','Jungle Cruise · Classic archive','Castle Fireworks · Grand Finale best','Castle Fireworks · Games played','Castle Fireworks · Previous Remixed archive','Castle Fireworks · Classic archive'].entries()){
    body.append(node('h3',name));if(i===0)addText('Verified V2 expeditions on the new 83,500-point scale.');if(i===1)addText('Historical scores from the original 45,000-point safari, preserved separately.');if(i===3)addText('All known completed ranked shows; practice and abandoned runs excluded.');if(i===4)addText('Previous Remixed challenge scores are preserved separately.');if(i===5)addText('Historical scores from the original version on its 36,000-point scale. Separate from Remixed.');
    if(results[i].status!=='fulfilled'){addText('Scores temporarily unavailable.');continue;}
    const entries=results[i].value;
    if(!entries.length){addText('No ranked scores yet.');continue;}
    const list=node('ol','');for(const record of entries)list.append(node('li',record.nickname+' — '+(i===3?record.gamesPlayed.toLocaleString('en-GB')+' games played':record.score.toLocaleString('en-GB'))));body.append(list);
   }
  }
 }
 doc.querySelectorAll('[data-portal]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.portal)));
 return {update};
}
