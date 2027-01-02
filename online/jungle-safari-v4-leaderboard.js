// Strict projection of an authenticated, read-only ranked V4 board.
export const SAFARI_PERIODS=Object.freeze(["daily","weekly","all-time"]);
const one=v=>Array.isArray(v)&&v.length===1?v[0]:v;
const object=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const integer=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const timestamp=x=>typeof x==="string"&&x.length<=45&&/^\d{4}-\d{2}-\d{2}T/.test(x)&&Number.isFinite(Date.parse(x));
const medal=score=>score>=16000?"gold":score>=9500?"silver":score>=4500?"bronze":"complete";
const invalid=()=>{throw Error("invalid_safari_leaderboard");};
function row(r){
 if(!object(r)||!integer(r.rank,1,1000000000)||typeof r.nickname!=="string"||r.nickname.trim().length===0||r.nickname.length>80||!integer(r.score,0,40900)||!timestamp(r.achievedAt)||r.medal!==medal(r.score)||typeof r.isSelf!=="boolean")invalid();
 return {rank:r.rank,nickname:r.nickname,score:r.score,achievedAt:r.achievedAt,medal:r.medal,isSelf:r.isSelf};
}
export function checkedSafariLeaderboard(raw,period){
 const a=one(raw);
 if(!SAFARI_PERIODS.includes(period)||!object(a)||!["ok","unavailable","invalid"].includes(a.status)||a.protocol!==4||a.period!==period)invalid();
 if(a.status!=="ok")return {status:a.status,protocol:4,period};
 if(period==="all-time"?a.windowStart!==null||a.windowEnd!==null:!timestamp(a.windowStart)||!timestamp(a.windowEnd)||Date.parse(a.windowEnd)<=Date.parse(a.windowStart))invalid();
 if(!Array.isArray(a.entries)||a.entries.length>50||!(a.personalBest===null||object(a.personalBest)))invalid();
 const entries=a.entries.map(row),personalBest=a.personalBest===null?null:row(a.personalBest);
 if(entries.some((r,i)=>r.rank!==i+1||(i>0&&r.score>entries[i-1].score))||entries.filter(r=>r.isSelf).length>1)invalid();
 if(personalBest){
  if(!personalBest.isSelf)invalid();
  if(personalBest.rank<=entries.length&&JSON.stringify(entries[personalBest.rank-1])!==JSON.stringify(personalBest))invalid();
 }
 if(entries.some(r=>r.isSelf&&(!personalBest||r.rank!==personalBest.rank)))invalid();
 return {status:"ok",protocol:4,period,windowStart:a.windowStart,windowEnd:a.windowEnd,entries,personalBest};
}
export function createSafariLeaderboardTransport({rpc,enabled=false}={}){
 if(typeof rpc!=="function")throw Error("invalid_safari_leaderboard_transport");
 return Object.freeze({async load(period){
  if(!(typeof enabled==="function"?enabled():enabled===true))throw Error("profile_required");
  if(!SAFARI_PERIODS.includes(period))invalid();
  return rpc("vk_jungle_safari_v4_leaderboard",{p_period:period},data=>checkedSafariLeaderboard(data,period),{quiet:true});
 }});
}
