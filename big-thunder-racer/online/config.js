// Public browser-only configuration. Enable after the backend is deployed,
// email confirmation and redirect allow-list are configured, and RLS tested.
// Never use an sb_secret_ key, a service_role JWT, or DB credentials here.
// Do not read project URL/key from user-supplied query parameters.
export const onlineConfig=Object.freeze({
  url:'https://sqbziaeyyuswdrqxfmpd.supabase.co',
  publicKey:'sb_publishable_IovQnOaFU6CbgRyiKkOpRA_5N7SCgBw',
  multiplayerEnabled:true,
  socialTransport:"authenticated-rpc"
});
export function validateOnlineConfig(config=onlineConfig){
  if(!config?.url&&!config?.publicKey)return false;
  try {
    const u=new URL(config.url),key=config.publicKey;
    if(u.protocol!=='https:'||!u.hostname.endsWith('.supabase.co')||u.username||u.password||u.port||u.pathname!=='/'||u.search||u.hash)return false;
    if(typeof key!=='string'||key.length>4096)return false;
    if(/^sb_publishable_[A-Za-z0-9_-]+$/.test(key))return true;
    // Legacy JWT keys must explicitly be anon role, never service_role.
    const parts=key.split('.');
    if(parts.length!==3)return false;
    const claims=JSON.parse(atob(parts[1].replace(/-/g,'+').replace(/_/g,'/')));
    return claims?.role==='anon';
  } catch{return false;}
}
