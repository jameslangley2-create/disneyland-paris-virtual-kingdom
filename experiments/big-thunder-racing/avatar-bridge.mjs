// Only public-facing VK cosmetic appearance is transferred. Never copy
// authentication, account IDs, wallets, inventory, pins, or friends.
export const RACE_AVATAR_KEY='vk-race-avatar-v1';
export const defaultLook=Object.freeze({name:'Park Guest',face:'oval',eyes:'hazel',gender:'male',skin:'#f1c7a5',hair:'#503a32',outfit:'#385b78',trousers:'#303b4a',hairStyle:'classic',outfitStyle:'varsity',hat:'none',glasses:'none',beard:'none',bottoms:'jeans',shoes:'trainers'});
const palette=['skin','hair','outfit','trousers'];
const styles=['gender','face','hairStyle','eyes','outfitStyle','hat','glasses','beard','bottoms','shoes','build','eyeShape','eyeSize','brows','nose','earrings','freckles'];
export function cleanRaceName(name){return typeof name==='string'?name.replace(/[\x00-\x1f\x7f<>]/g,'').trim().slice(0,18)||defaultLook.name:defaultLook.name;}
export function appearanceForRace(input,defaults=defaultLook){
 const out={...defaultLook,...defaults};if(!input||typeof input!=='object'||Array.isArray(input))return out;
 out.name=cleanRaceName(input.name??out.name);
 for(const k of palette)if(typeof input[k]==='string'&&/^#[0-9a-f]{6}$/i.test(input[k]))out[k]=input[k];
 for(const k of styles)if(typeof input[k]==='string'&&/^[a-z0-9 -]{1,36}$/i.test(input[k]))out[k]=input[k];
 if(typeof input.lanyardVisible==='boolean')out.lanyardVisible=input.lanyardVisible;
 return out;
}
// Called only from a future approved same-origin VK park launch, passing
// the already loaded wardrobe appearance (not profile/account object).
export function writeRaceAvatarHandoff(storage,appearance,now=Date.now()){
 const look=appearanceForRace(appearance);storage.setItem(RACE_AVATAR_KEY,JSON.stringify({v:1,createdAt:now,appearance:look}));return look;
}
export function readRaceAvatar({session,local,now=Date.now()}={}){
 try{const h=JSON.parse(session?.getItem(RACE_AVATAR_KEY)||'null');if((h?.v===1||h?.v===2)&&Number.isFinite(h.createdAt)&&h.createdAt<=now+1000&&now-h.createdAt<30*60*1000&&typeof h.appearance==='object')return {look:appearanceForRace(h.appearance),source:'park-handoff',handoff:h.v===2?{v:2,returnPath:h.returnPath}:null};}catch{}
 try{const a=JSON.parse(local?.getItem('vk-avatar')||'null');if(a&&typeof a==='object'&&!Array.isArray(a))return {look:appearanceForRace(a),source:'saved-guest'};}catch{}
 return {look:{...defaultLook},source:'standalone-preview'};
}
