// The server sends only the public character sheet; this client additionally
// strips every field not part of that allowlist, even if an RPC response changes.
import {normalizeLanyard} from "../models/pins/lanyard-selection.js?v=magic-authentic1";
import {publicNickname} from "./multiplayer.js?v=character-master1";
import {normalizePeerAppearance} from "./peer-avatar.js?v=magic-authentic1";
const idOK=value=>typeof value==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
export function normalizePublicCharacter(input,expectedId){
 if(input?.status!=="ok"||!idOK(expectedId)||!idOK(input.id)||input.id.toLowerCase()!==expectedId.toLowerCase())return null;
 // Old servers without explicit offers fail safely closed. Never
 // infer a public trade listing from legacy auto-displayed ownership.
 const tradeOfferPins=normalizeLanyard(input.tradeOfferPins,"offers");
 const favoritePins=normalizeLanyard(input.favoritePins,"favorites");
 return {id:input.id.toLowerCase(),avatar:{...normalizePeerAppearance(input.look),name:publicNickname(input.nickname)},displayedPins:[...tradeOfferPins],favoritePins,tradeOfferPins};
}
export async function fetchPublicCharacter(client,id){
 if(!client?.rpc||!idOK(id))return null;
 try{const result=await client.rpc("vk_social_peer_profile",{p_player_id:id});return result?.error?null:normalizePublicCharacter(result.data,id);}
 catch{return null;}
}
