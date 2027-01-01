// Online co-op for the photo safari. One player steers, the other photographs.
// Uses the park's authenticated Supabase client when the embedding page supplies
// one. The standalone demo falls back to BroadcastChannel for two tabs.
const TOPIC=code=>"vk:safari:"+code;

export function createSafariCoop({client=null,code,role,onRemote}={}){
 const listeners=[];
 let channel=null,local=null,closed=false;
 function emit(payload){if(!closed)onRemote?.(payload);}
 if(client?.channel){
  channel=client.channel(TOPIC(code),{config:{broadcast:{self:false}}});
  channel.on("broadcast",{event:"safari"},event=>emit(event.payload)).subscribe();
 }else if(typeof BroadcastChannel!=="undefined"){
  local=new BroadcastChannel(TOPIC(code));
  local.onmessage=event=>emit(event.data);
 }
 return {
  role,code,
  send(payload){
   if(closed)return;
   const message={...payload,role,at:Date.now()};
   if(channel)channel.send({type:"broadcast",event:"safari",payload:message});
   local?.postMessage(message);
  },
  close(){
   closed=true;
   try{channel?.unsubscribe();}catch{}
   try{local?.close();}catch{}
   listeners.length=0;
  }
 };
}

export function makeRoomCode(){
 return Math.random().toString(36).slice(2,6).toUpperCase();
}
