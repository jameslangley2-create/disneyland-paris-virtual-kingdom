import {HIDDEN_MICKEY_IDS,HIDDEN_MICKEY_TOTAL,HIDDEN_MICKEY_REWARDS} from './targets.js?v=1';
const IDS=new Set(HIDDEN_MICKEY_IDS),PINS=new Set(HIDDEN_MICKEY_REWARDS.map(r=>r.pinId));
export const validHiddenMickeyId=id=>IDS.has(id);
const statuses=new Set(['progress','found','already_found','invalid','not_near','unavailable','disabled']);
const uniqueList=(xs,allowed)=>Array.isArray(xs)&&xs.length<=allowed.size&&new Set(xs).size===xs.length&&xs.every(x=>allowed.has(x));
export function normalizeHiddenMickeyReply(data,validateProfile=null){
 const p=Array.isArray(data)&&data.length===1?data[0]:data;
 if(!p||!statuses.has(p.status)||p.total!==HIDDEN_MICKEY_TOTAL||!uniqueList(p.foundIds,IDS)||p.count!==p.foundIds.length||!uniqueList(p.newPins,PINS))throw Error('invalid_hidden_mickey_receipt');
 if(p.status!=='found'&&p.newPins.length)throw Error('unexpected_hidden_mickey_award');
 if(!p.newPins.every(id=>p.count>=HIDDEN_MICKEY_REWARDS.find(r=>r.pinId===id).count))throw Error('invalid_hidden_mickey_award');
 const out={status:p.status,foundIds:[...p.foundIds],count:p.count,total:p.total,newPins:[...p.newPins]};
 if(p.profile!=null&&validateProfile){out.profile=validateProfile(p.profile);if(!out.newPins.every(id=>out.profile.pins.includes(id)))throw Error('missing_hidden_mickey_pin');}
 if(p.newPins.length&&validateProfile&&!out.profile)throw Error('missing_hidden_mickey_profile');
 return out;
}
// Only the explicit localhost guest laboratory may use this synthetic
// adapter. It is memory-only, returns no profile and never grants a pin.
export function createHiddenMickeyPractice(){
 const found=new Set();
 const result=status=>({status,foundIds:[...found],count:found.size,total:HIDDEN_MICKEY_TOTAL,newPins:[]});
 return {progress:async()=>result('progress'),record:async id=>{if(!IDS.has(id))return result('invalid');if(found.has(id))return result('already_found');found.add(id);return result('found');}};
}
