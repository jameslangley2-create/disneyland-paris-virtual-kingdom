// Private same-origin launch handoff. The eventual park integration calls
// this with its already equipped appearance; no account object or backend.
import {appearanceForRace,RACE_AVATAR_KEY} from './avatar-bridge.mjs';
import {validCourseId,FALLBACK_ID} from './course-config.mjs';
export function safeReturnPath(value,origin){
 if(typeof value!=='string'||!value.startsWith('/')||value.startsWith('//')||value.length>240||/[?#\\\x00-\x1f]/.test(value))return null;
 try{const u=new URL(value,origin);if(u.origin!==origin||u.pathname!==value||u.pathname.split('/').some(x=>x==='..'||x.startsWith('.'))||!/(?:\/|\/index\.html|\/park-handoff\.html)$/.test(u.pathname))return null;return u.pathname;}catch{return null;}
}
export function prepareParkRaceLaunch({storage,appearance,location,courseId=FALLBACK_ID,now=Date.now()}){
 if(!storage||!location?.origin||!validCourseId(courseId))throw Error('Private same-origin park launch required');
 const returnPath=safeReturnPath(location.pathname,location.origin);if(!returnPath)throw Error('Unreviewed park return path');
 const look=appearanceForRace(appearance),target=new URL('./',import.meta.url);if(target.origin!==location.origin)throw Error('Cross-origin race launch refused');
 if(courseId!==FALLBACK_ID)target.searchParams.set('course',courseId);
 storage.setItem(RACE_AVATAR_KEY,JSON.stringify({v:2,createdAt:now,appearance:look,returnPath,courseId}));
 storage.removeItem('vk-thunder-private'); // never resume a stale local room on fresh park launch
 return {href:target.href,look};
}
export function parseParkReturn(handoff,origin){return handoff?.v===2?safeReturnPath(handoff.returnPath,origin):null;}
