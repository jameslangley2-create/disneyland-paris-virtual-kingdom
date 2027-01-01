// All Skipper Demo payout numbers live here so the economy pass can rebalance
// without hunting through gameplay code. This demo does not write Park Coins.
export const REWARD_CONFIG=Object.freeze({
 currencyName:"Park Coins",
 baseFinish:40,
 cleanSteeringBonus:20,
 cleanSteeringMaxHits:2,
 photoBonusPerAnimal:5,
 photoJournalCompleteBonus:15,
 tipPoor:4,
 tipFair:10,
 tipGood:16,
 tipGreat:22,
 firstCruiseOfDayBonus:25,
 skipperHat:{
  id:"skipper-hat-demo",
  name:"Skipper Hat",
  unlock:"journal-complete",
  purchaseNote:"Meant to be bought with coins once the wardrobe hook exists.",
  stub:true
 }
});

export const STORAGE_KEY="vk-jungle-skipper-demo";

export function todayStamp(now=new Date()){
 return now.toISOString().slice(0,10);
}

export function readDemoSave(storage=globalThis.localStorage){
 try{
  const raw=storage?.getItem(STORAGE_KEY);
  const data=raw?JSON.parse(raw):{};
  return {
   lastCruiseDate:typeof data.lastCruiseDate==="string"?data.lastCruiseDate:"",
   journal:Array.isArray(data.journal)?data.journal.filter(id=>typeof id==="string"):[],
   hatUnlocked:data.hatUnlocked===true,
   cruises:Number.isFinite(data.cruises)?Math.max(0,data.cruises|0):0
  };
 }catch{
  return {lastCruiseDate:"",journal:[],hatUnlocked:false,cruises:0};
 }
}

export function writeDemoSave(save,storage=globalThis.localStorage){
 try{storage?.setItem(STORAGE_KEY,JSON.stringify(save));return true;}catch{return false;}
}

export function tipForLaugh(laugh,config=REWARD_CONFIG){
 if(laugh>=0.86)return config.tipGreat;
 if(laugh>=0.64)return config.tipGood;
 if(laugh>=0.38)return config.tipFair;
 return config.tipPoor;
}

export function laughLabel(laugh){
 if(laugh>=0.86)return "Howling";
 if(laugh>=0.64)return "Big laugh";
 if(laugh>=0.38)return "Chuckle";
 return "Polite smile";
}

export function scoreCruise({finished,hits,photos,journalComplete,tips,firstOfDay,config=REWARD_CONFIG}){
 const lines=[];
 let total=0;
 const add=(label,amount)=>{if(!amount)return;lines.push({label,amount});total+=amount;};
 if(finished)add("Finished the cruise",config.baseFinish);
 if(finished&&hits<=config.cleanSteeringMaxHits)add("Clean steering",config.cleanSteeringBonus);
 add("Wildlife photos",photos*config.photoBonusPerAnimal);
 if(journalComplete)add("Expedition journal complete",config.photoJournalCompleteBonus);
 add("Passenger tips",tips);
 if(finished&&firstOfDay)add("First cruise of the day",config.firstCruiseOfDayBonus);
 return {total,lines,currencyName:config.currencyName};
}
