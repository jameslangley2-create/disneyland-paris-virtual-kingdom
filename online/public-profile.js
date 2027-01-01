// The server sends only the public character sheet; this client additionally
// strips every field not part of that allowlist, even if an RPC response changes.
import {isRetiredPin} from "../models/pins/buyable-collection.js?v=pin-retirement1";
import {publicNickname} from "./multiplayer.js?v=character-master1";
import {normalizePeerAppearance} from "./peer-avatar.js?v=portrait-quality-0051";
const idOK=value=>typeof value==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
const pinOK=id=>!isRetiredPin(id)&&typeof id==="string"&&/^[a-z0-9][a-z0-9-]{0,63}$/.test(id);
export function normalizePublicCharacter(input,expectedId){
 if(input?.status!=="ok"||!idOK(expectedId)||!idOK(input.id)||input.id.toLowerCase()!==expectedId.toLowerCase())return null;
 const displayedPins=[...new Set((Array.isArray(input.displayedPins)?input.displayedPins.slice(0,15):[]).filter(pinOK))];
 const favoritePins=[...new Set((Object.hasOwn(input,"favoritePins")?(Array.isArray(input.favoritePins)?input.favoritePins:[]):displayedPins).filter(pinOK))].slice(0,5);
 return {id:input.id.toLowerCase(),avatar:{...normalizePeerAppearance(input.look),name:publicNickname(input.nickname)},displayedPins,favoritePins};
}
export async function fetchPublicCharacter(client,id){
 if(!client?.rpc||!idOK(id))return null;
 try{const result=await client.rpc("vk_social_peer_profile",{p_player_id:id});return result?.error?null:normalizePublicCharacter(result.data,id);}
 catch{return null;}
}
