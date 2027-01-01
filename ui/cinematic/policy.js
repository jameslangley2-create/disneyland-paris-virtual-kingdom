// Arrival cinematic policy. First play is remembered for this browser
// session (and this signed-in account, when one is present). A new tab
// session or a later login plays it again. ?cinematic=1 always replays.
export const CINEMATIC_STORAGE_PREFIX="vk-arrival-cinematic-v1:";
export const ARRIVAL_MUSIC_PATH="./audio/arrival-cinematic.mp3";

export function cinematicQuery(search=globalThis.location?.search||""){
  const value=new URLSearchParams(search).get("cinematic");
  if(value==null)return null;
  const normalised=String(value).trim().toLowerCase();
  if(["0","false","off","skip"].includes(normalised))return "off";
  return "on";
}

export function cinematicStorageKey(userId=null){
  return CINEMATIC_STORAGE_PREFIX+(userId||"guest");
}

export function hasSeenArrivalCinematic(storage,userId=null){
  try{return storage?.getItem(cinematicStorageKey(userId))==="1";}
  catch{return false;}
}

export function markArrivalCinematicSeen(storage,userId=null){
  try{storage?.setItem(cinematicStorageKey(userId),"1");}catch{}
}

export function shouldPlayArrivalCinematic({
  search=globalThis.location?.search||"",
  storage=globalThis.sessionStorage,
  userId=null,
  studio=false,
  reducedMotion=false
}={}){
  if(studio)return false;
  const query=cinematicQuery(search);
  if(query==="off")return false;
  if(query==="on")return true;
  if(reducedMotion)return false;
  return !hasSeenArrivalCinematic(storage,userId);
}

export function arrivalCinematicForced(search=globalThis.location?.search||""){
  return cinematicQuery(search)==="on";
}
