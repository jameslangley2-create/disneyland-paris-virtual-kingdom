// Ranked V4 Safari transport. The account controller supplies its existing
// identity/epoch-guarded authenticated RPC function. No SDK, keys, URLs,
// account state or network on import. Only a confirmed absent *availability*
// endpoint or explicitly false server gate permits a legacy version.
export const JUNGLE_V4_LIMITS=Object.freeze({score:40900,captured:50,photos:135,ticks:16000,events:5000,replayBytes:750000});
export const jungleV4RewardCoins=score=>score>=16000?100:score>=9500?75:score>=4500?50:0;
const one=v=>Array.isArray(v)&&v.length===1?v[0]:v;
const record=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
const int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
const uuid=v=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const aspect=v=>Number.isFinite(v)&&v>=.35&&v<=2.5;
const fail=message=>{throw Error(message);};
const statusIn=(a,allowed,code)=>{if(!record(a)||!allowed.includes(a.status))fail(code);return a;};
export function checkedJungleV4Start(value){
 const a=statusIn(one(value),["started","active","cooldown","unavailable","invalid","busy"],"invalid_safari_v4_start");
 if(a.status==="cooldown"){
  if(!int(a.remainingSeconds,1,10))fail("invalid_safari_v4_cooldown");
  return {status:a.status,remainingSeconds:a.remainingSeconds};
 }
 if(a.status==="started"||a.status==="active"){
  if(a.protocol!==4||!uuid(a.token)||!aspect(a.aspect))fail("invalid_safari_v4_token");
  return {status:a.status,token:a.token,aspect:a.aspect,protocol:4};
 }
 return {status:a.status};
}
export function checkedJungleV4CurrentStart(value){
 const a=one(value),result=checkedJungleV4Start(value);
 if(result.token){if(a.fuelRateVersion!==1&&a.fuelRateVersion!==2)fail("invalid_safari_v4_fuel_rate");return {...result,fuelRateVersion:a.fuelRateVersion};}
 return result;
}
export function checkedJungleV4Result(value,validateProfile,validateKeyReceipt){
 const a=statusIn(one(value),["completed","already_completed","too_early","expired","aborted","invalid","unavailable"],"invalid_safari_v4_result"),L=JUNGLE_V4_LIMITS;
 if(a.status==="completed"||a.status==="already_completed"){
  if(a.protocol!==4||!int(a.score,0,L.score)||!int(a.elapsedTicks,1,L.ticks)||!int(a.captured,0,L.captured)||!int(a.photosTaken,a.captured,L.photos)||typeof a.firstPinAwarded!=="boolean"||typeof a.keyAwarded!=="boolean"||a.coinsAwarded!==jungleV4RewardCoins(a.score)||a.score===0&&(a.firstPinAwarded||a.keyAwarded))fail("invalid_safari_v4_reward");
  return {status:a.status,protocol:4,score:a.score,elapsedTicks:a.elapsedTicks,captured:a.captured,photosTaken:a.photosTaken,coinsAwarded:a.coinsAwarded,firstPinAwarded:a.firstPinAwarded,profile:validateProfile(a.profile),...validateKeyReceipt(a)};
 }
 if(a.status==="too_early"){
  if(!int(a.remainingSeconds,1,800))fail("invalid_safari_v4_time");
  return {status:a.status,remainingSeconds:a.remainingSeconds};
 }
 return {status:a.status};
}
// Accept only serialized bounded replay event records. Replay rules and
// actual outcomes are verified by the database, not the client's score.
export function checkedJungleV4Replay(events,ticks){
 const L=JUNGLE_V4_LIMITS;
 if(!Array.isArray(events)||events.length>L.events||!int(ticks,1,L.ticks)||events.some(e=>!record(e)))fail("invalid_safari_v4_replay");
 let json;
 try{json=JSON.stringify(events);}catch{fail("invalid_safari_v4_replay");}
 if(new TextEncoder().encode(json).length>L.replayBytes)fail("invalid_safari_v4_replay");
 const replay=JSON.parse(json);if(!Array.isArray(replay)||replay.length!==events.length)fail("invalid_safari_v4_replay");
 let lastTick=0,lastKind=null;
 for(const e of replay){
  if(!record(e)||!int(e.tick,1,ticks)||e.tick<lastTick||e.tick===lastTick&&(lastKind!=="control"||e.kind!=="photo"))fail("invalid_safari_v4_replay");
  const keys=Object.keys(e).sort().join(",");
  if(e.kind==="control"){
   if(keys!=="kind,pace,steer,tick"||![-1,0,1].includes(e.steer)||![-1,0,1].includes(e.pace))fail("invalid_safari_v4_replay");
  }else if(e.kind==="photo"){
   if(keys!=="id,kind,q,tick,x,y"||!(e.id===null||typeof e.id==="string"&&e.id.length>0&&e.id.length<=100)||!Number.isFinite(e.x)||Math.abs(e.x)>1||!Number.isFinite(e.y)||Math.abs(e.y)>1||!int(e.q,e.id===null?0:1,e.id===null?0:1000))fail("invalid_safari_v4_replay");
  }else fail("invalid_safari_v4_replay");
  lastTick=e.tick;lastKind=e.kind;
 }
 return replay;
}
export function createJungleSafariV4Transport({rpc,enabled=false,validateProfile,validateKeyReceipt}={}){
 if(typeof rpc!=="function"||typeof validateProfile!=="function"||typeof validateKeyReceipt!=="function")fail("invalid_safari_v4_transport");
 const guard=()=>{if(!(typeof enabled==="function"?enabled():enabled===true))fail("profile_required");};
 const invoke=(suffix,args,extract,options)=>rpc("vk_jungle_safari_v4_"+suffix,args,extract,options);
 return Object.freeze({
  async status(){
   guard();
   // An absent V4 RPC is a backward compatibility condition, not a network
   // fallback. Account RPC checks PostgREST's exact function-not-found code
   // and requested endpoint name before returning this fixed safe result.
   return invoke("available",{},data=>{const a=one(data);if(typeof a!=="boolean")fail("invalid_safari_v4_status");return {enabled:a};},{quiet:true,missingRpcResult:{enabled:false}});
  },
  async start(value){
   guard();if(!aspect(value))fail("invalid_safari_v4_aspect");
   return invoke("start",{p_aspect:value},checkedJungleV4Start);
  },
  async currentStart(value){
   guard();if(!aspect(value))fail("invalid_safari_v4_aspect");
   return invoke("current_start",{p_aspect:value},checkedJungleV4CurrentStart);
  },
  async complete(token,events,ticks){
   guard();if(!uuid(token))fail("invalid_safari_v4_token");
   const replay=checkedJungleV4Replay(events,ticks);
   return invoke("complete",{p_token:token,p_events:replay,p_ticks:ticks},data=>checkedJungleV4Result(data,validateProfile,validateKeyReceipt));
  },
  async abort(token){
   guard();if(!uuid(token))fail("invalid_safari_v4_token");
   return invoke("abort",{p_token:token},data=>{const a=statusIn(one(data),["aborted","completed","expired","invalid"],"invalid_safari_v4_abort");return {status:a.status};});
  }
 });
}
