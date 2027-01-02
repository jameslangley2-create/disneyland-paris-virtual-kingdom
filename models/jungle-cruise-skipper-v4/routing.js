// Resolve the dock's ranked protocol exactly once per opening. A positive
// V4 availability check pins the chosen version until that overlay closes;
// a failed V4 start/finish is handled by V4, never retried on a legacy RPC.
// Explicit local previews are unranked and never call availability/RPCs.
export async function chooseJungleSafariRoute({onlineMode=false,previewV4=false,previewV3=false,v4Status,v3Status,v2Status}={}){
 if(previewV4)return {version:4,ranked:false,preview:true};
 if(previewV3)return {version:3,ranked:false,preview:true};
 if(!onlineMode)return {version:2,ranked:false,medalRateVersion:1};
 const v4=await v4Status();
 if(v4?.enabled===true)return {version:4,ranked:true,preview:false};
 // Only the V4 transport's valid false/verified absent endpoint can reach
 // legacy selection. Malformed responses and thrown network errors fail shut.
 if(v4?.enabled!==false)throw Error("invalid_safari_v4_availability");
 const v3=await v3Status().catch(()=>({enabled:false}));
 if(v3?.enabled)return {version:3,ranked:true,preview:false};
 const v2=await v2Status();
 if(v2?.enabled)return {version:2,ranked:true,medalRateVersion:v2.medalRateVersion??1};
 return {version:1,ranked:true};
}
