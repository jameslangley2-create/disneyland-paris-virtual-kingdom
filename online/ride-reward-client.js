// Reward settlements are server receipts, never locally inferred grants.
export async function settleRideReceipt({complete,applyProfile=()=>{},isCurrent=()=>true,sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms)),attempts=3,maxEarlySeconds=15}){
 for(let attempt=0;attempt<attempts;attempt++){
  if(!isCurrent())return {status:"abandoned"};
  try{
   const result=await complete();
   if(!isCurrent())return {status:"abandoned"};
   if(result?.profile)applyProfile(result.profile);
   if(["completed","already_completed"].includes(result?.status))return {status:"completed",keyAwarded:result.keyAwarded===true,treasure:result.treasure??null};
   if(result?.status==="too_early"&&Number.isFinite(result.remainingSeconds)&&result.remainingSeconds>=0&&result.remainingSeconds<=maxEarlySeconds&&attempt+1<attempts){
    await sleep((result.remainingSeconds+.25)*1000);continue;
   }
   return {status:"unconfirmed"};
  }catch(error){
   if(attempt+1===attempts||!isCurrent())return {status:"unconfirmed"};
   await sleep(1000*(attempt+1));
  }
 }
 return {status:"unconfirmed"};
}
