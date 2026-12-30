// Offline guest play is retained as an explicitly local developer preview.
// Production visitors, including those using avatarLab query parameters, must
// have a verified account and its own loaded profile before entering.
export function localGuestPreviewAllowed(loc=globalThis.location){
 if(!loc||!['localhost','127.0.0.1','[::1]'].includes(loc.hostname))return false;
 const query=new URLSearchParams(loc.search);
 return query.get('guestLab')==='1'||['classic','1','studio','rigged'].includes(query.get('avatarLab'));
}
export function accountProfileReady(account,profile,candidateUserId,{suspended=false,studio=false}={}){
 const id=account?.session?.user?.id;
 return !!(!suspended&&!studio&&id&&profile&&candidateUserId===id);
}
export function canEnterPark(wantsOnline,{account,profile,candidateUserId,suspended=false,studio=false,localPreview=false}={}){
 return wantsOnline?accountProfileReady(account,profile,candidateUserId,{suspended,studio}):!!localPreview;
}
export function entryGateView({account,profile,candidateUserId,suspended=false,studio=false,localPreview=false,profileLoading=false}={}){
 const signedIn=!!(account?.session?.user?.id&&!studio);
 const online=accountProfileReady(account,profile,candidateUserId,{suspended,studio});
 const preview=localPreview&&!signedIn;
 let note='Sign in or create your account to enter the park.';
 if(studio)note='Local avatar preview · separate local saves';
 else if(suspended)note='Your park account is suspended. Sign out or contact support.';
 else if(online)note='Signed in · your progress is saved to your account.';
 else if(signedIn)note=profileLoading?'Loading your private online profile…':'Your online profile could not be loaded. Select Retry Profile to try again.';
 else if(preview)note='Local preview · offline progress stays separate.';
 else if(account?.configured===false)note='Account services are unavailable. Sign-in is required to visit the park.';
 else if(account?.status?.phase==='error')note='Could not connect to account services. Select Sign In to retry.';
 else if(!account?.status?.clientReady)note='Connecting securely to account services…';
 return {signedIn,online,preview,showEntry:!suspended&&(signedIn||preview),entryDisabled:suspended||(!signedIn&&!preview)||(signedIn&&profileLoading),
  entryText:preview?'Enter Local Preview':online?'Enter Online Park':profileLoading?'Loading online profile…':'Retry Profile',note};
}
