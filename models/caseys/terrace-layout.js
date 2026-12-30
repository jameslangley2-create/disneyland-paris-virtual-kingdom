// Covered Victorian terrace at the corner of Main Street and Central Plaza.
// The two table rows leave the shop entry, Liberty Arcade mouth and central
// promenade clear; chair centers and access points are shared by both clients.
import {boxBlocks,circleBlocks,seatPosition,standPosition} from '../../park-collision.js?v=caseysterrace1';
export const terraceBounds=Object.freeze({x:24,z:-57.6,halfW:7,halfD:6.15});
export const terraceTables=Object.freeze([20.3,27.6].flatMap((x,i)=>[-54.4,-59.85].map((z,j)=>({id:'caseys-table-'+i+'-'+j,x,z,r:.74}))));
export const terraceSeats=Object.freeze(terraceTables.flatMap(t=>[-1,1].map(s=>Object.freeze({
 id:t.id+'-chair-'+s,table:t.id,x:t.x,z:t.z+s*1.35,yaw:s>0?Math.PI:0,halfW:.45,halfD:.46,height:.845,slots:[0],accessSide:-1,terrace:true
}))));
export const terracePosts=Object.freeze([17.05,30.95].flatMap(x=>[-51.45,-57.45,-63.75].map(z=>({x,z,r:.19}))));
export const terraceRails=Object.freeze([
 {x:30.98,z:-57.6,halfW:.13,halfD:6.15},
 {x:27.92,z:-63.75,halfW:3.07,halfD:.13},
 {x:18.5,z:-63.75,halfW:1.45,halfD:.13}
]);
// Walk-up statue by the restaurant-side entrance, clear of all eight seats.
export const caseysStatuePlacement=Object.freeze({x:18.55,z:-52.65,y:.215,yaw:-Math.PI/2,halfW:.55,halfD:.40});
export const caseysStatueBody=Object.freeze({x:caseysStatuePlacement.x-.14,z:caseysStatuePlacement.z,yaw:caseysStatuePlacement.yaw,halfW:.67,halfD:.60});
export const terraceBlocks=(x,z,pad=.34)=>terraceTables.some(b=>circleBlocks(b,x,z,pad))||terracePosts.some(b=>circleBlocks(b,x,z,pad))||terraceRails.some(b=>boxBlocks(b,x,z,pad))||boxBlocks(caseysStatuePlacement,x,z,pad)||boxBlocks(caseysStatueBody,x,z,pad);
// Presence transports two-decimal position & yaw. Only an exact known chair
// plus seat-facing rotation is recognized. No arbitrary peer pose accepted.
export function terraceSeatAt(p,yaw){
 if(!p||![p.x,p.y,p.z,yaw].every(Number.isFinite)||Math.abs(p.y)>.03)return null;
 return terraceSeats.find(b=>Math.hypot(b.x-p.x,b.z-p.z)<.065&&Math.abs(Math.atan2(Math.sin(yaw-b.yaw),Math.cos(yaw-b.yaw)))<.11)||null;
}
export function peerAtTerraceSeat(peers,bench){
 return (peers||[]).find(peer=>terraceSeatAt(peer.position,peer.yaw)?.id===bench.id)||null;
}
export function terraceSeatLoser(peers,bench,selfId){
 if(typeof selfId!=='string')return false;
 return (peers||[]).some(peer=>typeof peer.id==='string'&&peer.id<selfId&&terraceSeatAt(peer.position,peer.yaw)?.id===bench.id);
}
