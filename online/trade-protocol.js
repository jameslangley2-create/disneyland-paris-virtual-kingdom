// Parse only the public trade fields. Never accept user-supplied artwork,
// account IDs or HTML. The UI resolves each identifier in the local catalogue.
const flagKeys=['incoming','locked','peerLocked','confirmed','peerConfirmed'];
const pinsOK=ids=>Array.isArray(ids)&&ids.length<=5&&new Set(ids).size===ids.length&&
 ids.every(id=>typeof id==='string'&&/^[a-z0-9-]{1,80}$/.test(id));

export function normalizeTrade(raw,self,profile,idOK){
 const peer=profile(raw?.peer);
 if(!peer||peer.id===self.id||!idOK(raw.id)||!['invited','open','completed'].includes(raw.phase)||
    !Number.isSafeInteger(raw.revision)||raw.revision<1||!Number.isInteger(raw.seconds)||raw.seconds<0||raw.seconds>300||
    !pinsOK(raw.mine)||!pinsOK(raw.theirs)||!flagKeys.every(k=>typeof raw[k]==='boolean'))return null;
 return {id:raw.id,phase:raw.phase,revision:raw.revision,seconds:raw.seconds,peer,
  mine:[...raw.mine],theirs:[...raw.theirs],...Object.fromEntries(flagKeys.map(k=>[k,raw[k]]))};
}

export function tradeArguments(op,request,current,peers,idOK){
 if(op==='invite'){
  if(!idOK(request?.peer)||!peers.has(request.peer)||(current&&current.phase!=='completed'))return null;
  return {p_action:op,p_player_id:request.peer};
 }
 if(!current||current.phase==='completed'||request?.id!==current.id||request.revision!==current.revision||
    !['accept','cancel','offer','lock','unlock','confirm'].includes(op))return null;
 if(op==='offer'&&!pinsOK(request.pins))return null;
 return {p_action:op,p_trade_id:current.id,p_revision:current.revision,...(op==='offer'?{p_pins:[...request.pins]}:{})};
}
