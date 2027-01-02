// Explicit version-7 authenticated transport. No URL, SDK, keys, account
// state or network on import. The caller must inject its authenticated RPC
// function (prefer the existing account controller's epoch-guarded rpc) and
// explicitly enable this staged protocol only after release approval.
import {replayScore,validSeed,paletteCount,roundAt,rewardTier,validRewardCoins,FIREWORKS_MAX_SCORE,FIREWORKS_COUNT,FIREWORKS_DURATION} from '../models/fireworks/rules-v7.js?v=build0068';
const WALL=442000,CUTS=Object.freeze(Array.from({length:9},(_,i)=>(i+1)*40000));
const INTERMISSIONS=Object.freeze(Array.from({length:9},(_,i)=>i%2===1?8000:2000));
const PHASES=new Set(['waiting','scheduled','playing','break','finished','solo_fallback','left','expired']);
const MEMBER=new Set(['joined','finished','left','expired','solo_fallback']);
const CHECKPOINT=new Set(['accepted','already_submitted','invalid','too_early','closed']);
const TIERS=new Set(['complete','bronze','silver','gold']);
const PINS=new Set(['fireworks-bronze-medal','fireworks-silver-medal','fireworks-gold-medal','fireworks-champion-pin','fireworks-treasure-pin']);
const LOOK_KEYS=new Set(['gender','face','skin','eyes','hair','hairStyle','beard','build','eyeShape','eyeSize','brows','nose','earrings','freckles','hat','glasses','outfitStyle','bottoms','shoes','outfit','trousers']);
const int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const date=v=>typeof v==='string'&&Number.isFinite(Date.parse(v));
const score=v=>int(v,0,FIREWORKS_MAX_SCORE);
const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const validRate=v=>v===undefined||v===1||v===2;
const rateField=a=>a.medalRateVersion===undefined?{}:{medalRateVersion:a.medalRateVersion};
const fail=code=>{throw Error(code);};
const one=v=>Array.isArray(v)&&v.length===1?v[0]:v;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const name=v=>typeof v==='string'&&v.length<=18&&/^\p{L}[\p{L}\p{N} '-]*$/u.test(v)?v:'Park Guest';
function validLook(a){if(!object(a))fail('invalid_v7_portrait');const out={};for(const [k,v] of Object.entries(a))if(LOOK_KEYS.has(k)&&typeof v==='string'&&v.length<=64&&/^[#a-zA-Z0-9 -]+$/.test(v))out[k]=v;return out;}
export function checkedFireworksV7Events(events){
 if(!Array.isArray(events)||events.length>FIREWORKS_COUNT)fail('invalid_v7_events');
 let prev=-1;const seen=new Set();return events.map(e=>{
  if(!object(e)||!int(e.t,0,FIREWORKS_DURATION-1)||e.t<prev||!int(e.type,0,paletteCount(roundAt(e.t))-1))fail('invalid_v7_event');prev=e.t;
  if(e.kind==='hit'&&Object.keys(e).sort().join(',')==='id,kind,t,type'&&int(e.id,0,FIREWORKS_COUNT-1)&&!seen.has(e.id)){seen.add(e.id);return {kind:'hit',id:e.id,t:e.t,type:e.type};}
  if(e.kind==='finale'&&e.type===0&&Object.keys(e).sort().join(',')==='kind,t,type')return {kind:'finale',t:e.t,type:e.type};
  return fail('invalid_v7_action');
 });
}
function checkedPins(v){if(!Array.isArray(v)||v.length>5||new Set(v).size!==v.length||!v.every(x=>PINS.has(x)))fail('invalid_v7_pins');return v.slice();}
export function checkedFireworksV7Progress(value){const a=one(value);
 if(!object(a)||a.protocolVersion!==7||!validRate(a.medalRateVersion)||!score(a.best)||!int(a.legacyBest,0,36000)||typeof a.hasPlayed!=='boolean'||
  ![a.shows,a.goldShows,a.keys,a.chestsOpened].every(v=>int(v,0,Number.MAX_SAFE_INTEGER))||a.goldShows>a.shows||a.keys+a.chestsOpened>a.goldShows||
  !int(a.perfectStreak,0,5)||!int(a.hatQualifyingShows,0,5)||!int(a.gamesPlayed,0,Number.MAX_SAFE_INTEGER)||typeof a.championHatOwned!=='boolean'||typeof a.keyEarnedToday!=='boolean'||!date(a.nextKeyAt)||a.magicGoldStreak!==undefined&&!int(a.magicGoldStreak,0,5)||a.fireworksMagicOwned!==undefined&&typeof a.fireworksMagicOwned!=='boolean'||a.magicEnabled!==undefined&&typeof a.magicEnabled!=='boolean')fail('invalid_v7_progress');
 return {protocolVersion:7,...rateField(a),...(a.magicGoldStreak!==undefined?{magicGoldStreak:a.magicGoldStreak,fireworksMagicOwned:a.fireworksMagicOwned??false,magicEnabled:a.magicEnabled??false}:{}),best:a.best,legacyBest:a.legacyBest,hasPlayed:a.hasPlayed,shows:a.shows,goldShows:a.goldShows,keys:a.keys,chestsOpened:a.chestsOpened,pins:checkedPins(a.pins),perfectStreak:a.perfectStreak,hatQualifyingShows:a.hatQualifyingShows,gamesPlayed:a.gamesPlayed,championHatOwned:a.championHatOwned,keyEarnedToday:a.keyEarnedToday,nextKeyAt:a.nextKeyAt};
}
export function checkedFireworksV7Leaderboard(rows){
 if(!Array.isArray(rows)||rows.length>20)fail('invalid_v7_rankings');const seen=new Set();let prior=FIREWORKS_MAX_SCORE;
 return rows.map((p,i)=>{if(!object(p)||p.protocolVersion!==7||p.rank!==i+1||!uuid(p.id)||seen.has(p.id)||!score(p.score)||p.score>prior||!TIERS.has(p.tier)||p.tier!==rewardTier(p.score).tier||!date(p.completedAt))fail('invalid_v7_rank');seen.add(p.id);prior=p.score;return {protocolVersion:7,rank:p.rank,id:p.id,nickname:name(p.nickname),score:p.score,tier:p.tier,completedAt:p.completedAt};});
}
export function checkedFireworksV7GamesPlayed(rows){
 if(!Array.isArray(rows)||rows.length>20)fail('invalid_v7_games_rankings');const seen=new Set();let prior=Number.MAX_SAFE_INTEGER;
 return rows.map((p,i)=>{if(!object(p)||p.rank!==i+1||!uuid(p.id)||seen.has(p.id)||!int(p.gamesPlayed,1,prior))fail('invalid_v7_games_rank');seen.add(p.id);prior=p.gamesPlayed;return {rank:p.rank,id:p.id,nickname:name(p.nickname),gamesPlayed:p.gamesPlayed};});
}
export function checkedFireworksV7Match(value){
 const a=one(value);if(!object(a))fail('invalid_v7_match');
 if(['invalid','active_solo','active_legacy','active_other_version'].includes(a.status))return {status:a.status};
 if(a.status==='cooldown'){if(!int(a.remainingSeconds,1,15))fail('invalid_v7_cooldown');return {status:a.status,remainingSeconds:a.remainingSeconds};}
 if(!validRate(a.medalRateVersion)||!PHASES.has(a.status)||a.phase!==a.status||a.protocolVersion!==7||!uuid(a.matchId)||!uuid(a.token)||!date(a.serverNow)||!date(a.joinDeadline)||
  !(a.startsAt===null||date(a.startsAt))||a.startedAt!==a.startsAt||a.durationMs!==FIREWORKS_DURATION||a.wallDurationMs!==WALL||!same(a.cuts,CUTS)||!same(a.intermissions,INTERMISSIONS)||
  !int(a.round,0,9)||!int(a.activeElapsedMs,0,FIREWORKS_DURATION)||!int(a.submittedRound,-1,9)||!score(a.score)||!MEMBER.has(a.ownStatus)||!Array.isArray(a.players)||!int(a.players.length,1,8))fail('invalid_v7_match');
 if(a.startsAt===null?a.seed!==null:!validSeed(a.seed))fail('invalid_v7_seed');
 if(['scheduled','playing','break','finished'].includes(a.status)&&a.startsAt===null)fail('invalid_v7_clock');
 if(a.breakEndsAt!==undefined&&!date(a.breakEndsAt)||a.status==='break'&&(!date(a.breakEndsAt)||a.breakKind!==(a.round%2===1?'level':'wave')))fail('invalid_v7_break');
 const ownEvents=checkedFireworksV7Events(a.ownEvents);
 if(a.seed===null?(ownEvents.length!==0||a.score!==0):replayScore(a.seed,ownEvents).score!==a.score)fail('invalid_v7_replay_receipt');
 const seen=new Set();let prior=FIREWORKS_MAX_SCORE;const players=a.players.map((p,i)=>{
  if(!object(p)||!uuid(p.id)||seen.has(p.id)||!score(p.score)||p.score>prior||p.rank!==i+1||!MEMBER.has(p.status)||!int(p.submittedRound,-1,9)||typeof p.isSelf!=='boolean'||typeof p.finished!=='boolean'||p.finished!==(p.status==='finished'))fail('invalid_v7_player');
  seen.add(p.id);prior=p.score;return {id:p.id,nickname:name(p.nickname),look:validLook(p.look),score:p.score,status:p.status,submittedRound:p.submittedRound,isSelf:p.isSelf,finished:p.finished,rank:p.rank};
 });
 const self=players.filter(p=>p.isSelf);if(self.length!==1||self[0].score!==a.score||self[0].status!==a.ownStatus||self[0].submittedRound!==a.submittedRound)fail('invalid_v7_self');
 const result={status:a.status,phase:a.phase,protocolVersion:7,...rateField(a),matchId:a.matchId,token:a.token,seed:a.seed,startsAt:a.startsAt,startedAt:a.startedAt,serverNow:a.serverNow,joinDeadline:a.joinDeadline,durationMs:FIREWORKS_DURATION,wallDurationMs:WALL,cuts:[...CUTS],intermissions:[...INTERMISSIONS],round:a.round,activeElapsedMs:a.activeElapsedMs,submittedRound:a.submittedRound,score:a.score,ownStatus:a.ownStatus,players,ownEvents};
 if(a.breakEndsAt!==undefined)result.breakEndsAt=a.breakEndsAt;if(a.breakKind!==undefined)result.breakKind=a.breakKind;
 if(a.checkpointStatus!==undefined){if(!CHECKPOINT.has(a.checkpointStatus))fail('invalid_v7_checkpoint');result.checkpointStatus=a.checkpointStatus;}
 return result;
}
function defaultProfile(p){
 if(!object(p)||!int(p.coins,0,Number.MAX_SAFE_INTEGER)||!int(p.version,0,Number.MAX_SAFE_INTEGER)||!object(p.avatar)||!(p.activePin===null||typeof p.activePin==='string'))fail('invalid_v7_profile');
 const keys=['pins','displayedPins','ownedItems','discoveries','meetGreetings','favoritePins'];for(const k of keys)if(!Array.isArray(p[k])||!p[k].every(x=>typeof x==='string'))fail('invalid_v7_profile');
 return {avatar:structuredClone(p.avatar),coins:p.coins,version:p.version,activePin:p.activePin,...Object.fromEntries(keys.map(k=>[k,p[k].slice()]))};
}
export function createFireworksV7Transport({rpc,enabled=false,validateProfile=defaultProfile}={}){
 if(typeof rpc!=='function'||typeof validateProfile!=='function')fail('invalid_v7_transport');
 const guard=()=>{if(!(typeof enabled==='function'?enabled():enabled===true))fail('v7_transport_disabled');};
 // Existing account rpc(name,args,extract) invokes extract before updating its
 // profile with an epoch/account guard. Raw Supabase {data,error} is also
 // supported for an explicitly supplied client; no SDK is imported here.
 async function call(name,args,extract){guard();const resp=await rpc('vk_fireworks_v7_'+name,args,extract);if(object(resp)&&Object.hasOwn(resp,'data')&&Object.hasOwn(resp,'error')){if(resp.error)throw resp.error;return extract(resp.data);}return extract(resp);}
 const receipt=(value,multiplayer)=>{
  const a=one(value);if(!object(a)||!['completed','already_completed','too_early','expired','aborted','invalid'].includes(a.status))fail('invalid_v7_finish');
  const out={status:a.status};if(a.profile!==undefined)out.profile=validateProfile(a.profile);
  if(a.match!==undefined){out.match=checkedFireworksV7Match(a.match);out.standings=out.match.players;}
  if(a.status==='too_early'){if(!int(a.remainingSeconds,1,448))fail('invalid_v7_clock');out.remainingSeconds=a.remainingSeconds;}
  if(['completed','already_completed'].includes(a.status)){
   if(a.protocolVersion!==7||!out.profile||!score(a.score)||!TIERS.has(a.tier)||a.tier!==rewardTier(a.score).tier||!validRewardCoins(a.score,a.coinsAwarded,a.medalRateVersion)||typeof a.firstPinAwarded!=='boolean'||typeof a.newBest!=='boolean'||typeof a.keyAwarded!=='boolean'||typeof a.championHatAwarded!=='boolean'||a.magicPinAwarded!==undefined&&typeof a.magicPinAwarded!=='boolean'||!int(a.hits,0,FIREWORKS_COUNT)||!int(a.flawless,0,a.hits)||typeof a.perfect!=='boolean'||a.perfect!==(a.flawless===FIREWORKS_COUNT)||!int(a.maxStreak,0,a.flawless)||!Array.isArray(a.roundScores)||a.roundScores.length!==10||!a.roundScores.every(score)||a.roundScores.reduce((x,y)=>x+y,0)!==a.score||multiplayer&&(!out.match||out.match.score!==a.score||out.match.ownStatus!=='finished'))fail('invalid_v7_reward');
   return {...out,protocolVersion:7,score:a.score,tier:a.tier,coinsAwarded:a.coinsAwarded,...(a.medalRateVersion!==undefined?{medalRateVersion:a.medalRateVersion}:{}),firstPinAwarded:a.firstPinAwarded,leaderboard:checkedFireworksV7Leaderboard(a.leaderboard),newBest:a.newBest,keyAwarded:a.keyAwarded,newPins:checkedPins(a.newPins),...(a.magicPinAwarded!==undefined?{magicPinAwarded:a.magicPinAwarded}:{}),championHatAwarded:a.championHatAwarded,progress:checkedFireworksV7Progress(a.progress),hits:a.hits,flawless:a.flawless,perfect:a.perfect,maxStreak:a.maxStreak,roundScores:a.roundScores.slice()};
  }
  return out;
 };
 async function start(){return call('medal_start',{},value=>{const a=one(value);if(!object(a))fail('invalid_v7_start');if(a.status==='active_multiplayer')return {status:a.status,match:checkedFireworksV7Match(a.match)};if(['active_legacy','active_other_version'].includes(a.status))return {status:a.status};if(!validRate(a.medalRateVersion)||a.protocolVersion!==7||a.durationMs!==FIREWORKS_DURATION||a.wallDurationMs!==WALL)fail('invalid_v7_version');if(a.status==='cooldown'){if(!int(a.remainingSeconds,1,15))fail('invalid_v7_cooldown');return {status:a.status,remainingSeconds:a.remainingSeconds,protocolVersion:7,durationMs:FIREWORKS_DURATION,wallDurationMs:WALL};}if(!['started','active'].includes(a.status)||!uuid(a.token)||!validSeed(a.seed)||![a.startedAt,a.expiresAt,a.serverNow].every(date))fail('invalid_v7_start');return {status:a.status,...rateField(a),token:a.token,seed:a.seed,startedAt:a.startedAt,expiresAt:a.expiresAt,serverNow:a.serverNow,protocolVersion:7,durationMs:FIREWORKS_DURATION,wallDurationMs:WALL};});}
 async function complete(token,events){if(!uuid(token))fail('invalid_v7_token');const replay=checkedFireworksV7Events(events);return call('complete',{p_token:token,p_events:replay},data=>receipt(data,false));}
 async function abort(token){if(!uuid(token))fail('invalid_v7_token');return call('abort',{p_token:token},v=>{const a=one(v);if(!object(a)||!['aborted','already_completed','expired','invalid'].includes(a.status))fail('invalid_v7_abort');return {status:a.status};});}
 async function join(requestId){if(!uuid(requestId))fail('invalid_v7_request');return call('medal_match_join',{p_request_id:requestId},checkedFireworksV7Match);}
 async function status(matchId){if(!uuid(matchId))fail('invalid_v7_match_id');return call('match_status',{p_match_id:matchId},v=>{const result=checkedFireworksV7Match(v);if(result.matchId&&result.matchId!==matchId)fail('v7_match_changed');return result;});}
 async function checkpoint(matchId,token,round,events){if(!uuid(matchId)||!uuid(token)||!int(round,0,8))fail('invalid_v7_checkpoint');const replay=checkedFireworksV7Events(events);return call('match_checkpoint',{p_match_id:matchId,p_token:token,p_round:round,p_events:replay},v=>{const result=checkedFireworksV7Match(v);if(result.status!=='invalid'&&(result.matchId!==matchId||result.token!==token||!result.checkpointStatus))fail('v7_match_changed');return result;});}
 async function finish(matchId,token,events){if(!uuid(matchId)||!uuid(token))fail('invalid_v7_match');const replay=checkedFireworksV7Events(events);return call('match_finish',{p_match_id:matchId,p_token:token,p_events:replay},v=>{const result=receipt(v,true);if(result.match&&(result.match.matchId!==matchId||result.match.token!==token))fail('v7_match_changed');return result;});}
 async function leave(matchId,token=null){if(!uuid(matchId)||token!==null&&!uuid(token))fail('invalid_v7_match');return call('match_leave',{p_match_id:matchId,p_token:token},v=>{const result=checkedFireworksV7Match(v);if(result.matchId&&result.matchId!==matchId||token!==null&&result.token&&result.token!==token)fail('v7_match_changed');return result;});}
 return Object.freeze({start,complete,abort,progress:()=>call('progress',{},checkedFireworksV7Progress),leaderboard:()=>call('leaderboard',{},checkedFireworksV7Leaderboard),gamesPlayedLeaderboard:()=>call('games_played_leaderboard',{},checkedFireworksV7GamesPlayed),join,status,checkpoint,finish,leave});
}
