// Private permanent quest: server confirms progress and all checkpoints.
// No client events, timestamps, reward values or inventory writes.
const steps=Object.freeze({'caseys-hotdog':1,'castle-spark':1,'storybook-journey':2,'pirate-treasure':1});
const ids=Object.keys(steps), rewardPin='kingdom-adventurer-quest';
const unpack=x=>Array.isArray(x)&&x.length===1?x[0]:x;
export function normalizeParkQuestProgress(raw){
 const p=unpack(raw);
 if(!p||typeof p!=='object'||Array.isArray(p))throw Error('invalid_park_quest_progress');
 if(p.status==='unavailable')return {status:'unavailable',stage:0,ready:false,steps:[],rewardPin};
 if(p.status!=='ok'||!Number.isInteger(p.stage)||p.stage<0||p.stage>6||typeof p.ready!=='boolean'||p.rewardPin!==rewardPin||!Array.isArray(p.steps)||p.steps.length!==ids.length)throw Error('invalid_park_quest_progress');
 const seen=new Set();const records=p.steps.map(s=>{
  if(!s||!Object.hasOwn(steps,s.id)||seen.has(s.id)||s.target!==steps[s.id]||!Number.isInteger(s.progress)||s.progress<0||s.progress>s.target)throw Error('invalid_park_quest_step');
  seen.add(s.id);return{id:s.id,target:s.target,progress:s.progress};
 }).sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id));
 for(const [i,s] of records.entries())if(i+1<p.stage&&s.progress!==s.target||i+1>p.stage&&s.progress!==0)throw Error('invalid_park_quest_chronology');
 const ready=p.stage>0&&p.stage<=4&&records[p.stage-1].progress===records[p.stage-1].target;
 if(p.ready!==ready)throw Error('invalid_park_quest_readiness');
 return {status:'ok',stage:p.stage,ready,steps:records,rewardPin};
}
export function createParkQuestTransport({rpc,enabled,validateProfile}){
 const unavailable=()=>Promise.reject(Error('account_required'));
 function progress(){if(!enabled())return unavailable();return rpc('vk_park_quest_progress',{},normalizeParkQuestProgress,{quiet:true});}
 function action(action,stage){
  if(!enabled())return unavailable();
  if(!(action==='start'&&stage===0||action==='continue'&&[1,2,3,4].includes(stage)||action==='claim'&&stage===5))return Promise.reject(Error('invalid_park_quest_request'));
  return rpc('vk_park_quest_action',{p_action:action,p_expected_stage:stage},data=>{
   const r=unpack(data);
   if(!r||!['started','advanced','claimed','already_done','not_ready','stage_changed','not_near_phoebe','invalid','unavailable'].includes(r.status))throw Error('invalid_park_quest_result');
   const quest=normalizeParkQuestProgress(r.quest),profile=r.profile==null?null:validateProfile(r.profile);
   if(r.status!=='unavailable'&&!profile)throw Error('invalid_park_quest_profile');
   if(r.status==='started'&&quest.stage!==1||r.status==='advanced'&&quest.stage!==stage+1||r.status==='claimed'&&quest.stage!==6||quest.stage===6&&(!profile?.pins.includes(rewardPin)||!profile?.ownedItems.includes(rewardPin)))throw Error('invalid_park_quest_receipt');
   return {status:r.status,quest,profile};
  },{quiet:true});
 }
 return Object.freeze({progress,action});
}
