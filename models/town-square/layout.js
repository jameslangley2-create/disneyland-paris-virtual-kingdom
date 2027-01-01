// Compressed Paris Town Square after the elevated station. +x is the
// visitor's left when approaching the castle along -z. Keep both sides of
// the bandstand navigable and leave existing Main Street businesses intact.
import {boxBlocks,circleBlocks} from '../../park-collision.js?v=2';
export const townSquare={x:0,z:22.40,halfW:23.2,halfD:10.40};
export const bandstand={x:0,z:20.0,r:2.92};
export const bandstandSteps=[-1,1].map(s=>({x:0,z:bandstand.z+s*3.0,halfW:1.03,halfD:.60}));
export const flagGarden={x:0,z:13.7,rx:2.42,rz:2.05};
// A short side forecourt fits the existing shops rather than overwriting
// their facades, interiors or interactions. Hall's main facade faces -x.
export const cityHall={x:29.6,z:30.5,halfW:4.25,halfD:6.10};
export const hallPorch={x:24.82,z:cityHall.z,halfW:.63,halfD:3.10};
export const hallApproach={x:18.75,z:30.62,halfW:6.85,halfD:1.93};
// Keep the four original lamps. The western rear lamp moves beside the
// Railroad entrance (outside Minnie's unchanged encounter pad and the
// new high platform); the shared builder, collision and camera use it.
export const townLamps=[-1,1].flatMap(s=>[{x:s<0?-12.40:s*10.5,z:s<0?24.60:24.2,r:.24},{x:s*10.5,z:18.9,r:.24}]);
export function flagGardenBlocks(x,z,pad=.34){return ((x-flagGarden.x)/(flagGarden.rx+pad))**2+((z-flagGarden.z)/(flagGarden.rz+pad))**2<=1;}
export function townSquareBlocks(x,z,pad=.34){return circleBlocks(bandstand,x,z,pad)||bandstandSteps.some(b=>boxBlocks(b,x,z,pad))||flagGardenBlocks(x,z,pad)||[cityHall,hallPorch].some(b=>boxBlocks(b,x,z,pad))||townLamps.some(b=>circleBlocks(b,x,z,pad));}
