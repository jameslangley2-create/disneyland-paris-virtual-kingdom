// Compressed Paris Central Plaza and bridge, with an explicit transition boundary at the castle portal.
// Preserve arcade exits, Donald's meet-and-greet, and a central parade path.
import {frontierlandTeaserBlocks} from '../bespoke/frontierland/hoarding.js?v=castle-north1';
import {castleFutureApproachContains} from './future-approaches.js?v=castle-north1';
import {onDragonWestPath} from './ground-layout.js?v=hall1';
import {boxBlocks,circleBlocks} from '../../park-collision.js?v=2';
import {castlePassage,fantasylandBlocks} from '../fantasyland/layout.js?v=garden-rail-combined1';
export const castleBridge={x:0,z0:-63.6,z1:-69.48,halfW:4.40,moatEdge:-66.15};
export const castleGate={x:0,z:-69.48,halfW:4.5};
export const castlePlazaBeds=[
 {x:-9.8,z:-54.4,rx:3.1,rz:2.0},{x:9.8,z:-54.4,rx:3.1,rz:2.0},
 {x:-9.7,z:-62.1,rx:2.6,rz:1.65},{x:9.7,z:-62.1,rx:2.6,rz:1.65}
];
export const castlePlazaBenches=[-1,1].map(s=>({id:'castle-plaza-'+s,x:s*14.7,z:-53.8,yaw:Math.PI,halfW:1.8,halfD:.58,height:.80,slots:[-.75,.75]}));
export const castlePlazaLamps=[
 {x:-5.35,z:-63.9,r:.24},{x:5.35,z:-63.9,r:.24},{x:-13.6,z:-57.5,r:.25},{x:13.6,z:-57.5,r:.25},
 {x:-26.0,z:-60.9,r:.24},{x:26.0,z:-60.9,r:.24}
];
export function castleApproachBlocks(x,z,pad=.34,fantasylandOpen=false){
 if(fantasylandOpen&&onDragonWestPath(x,z,pad))return false;
 if(frontierlandTeaserBlocks(x,z,pad))return true;
 if(castleFutureApproachContains(x,z,pad))return false;
 if(z<castleBridge.moatEdge){
   if(fantasylandOpen&&z<=castlePassage.startZ)return fantasylandBlocks(x,z,pad);
   if((!fantasylandOpen&&z<=castleGate.z+pad)||Math.abs(x)>castleBridge.halfW-pad)return true;
 }
 if(castlePlazaBeds.some(b=>((x-b.x)/(b.rx+pad))**2+((z-b.z)/(b.rz+pad))**2<=1))return true;
 return castlePlazaBenches.some(b=>boxBlocks(b,x,z,pad))||castlePlazaLamps.some(b=>circleBlocks(b,x,z,pad));
}
