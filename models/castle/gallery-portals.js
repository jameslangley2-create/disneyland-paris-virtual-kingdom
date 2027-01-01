// Temporary guests reach both attractions on the upstairs castle Gallery
// floor. The central raised Fireworks stair, rail and landing are unchanged.
// Coordinates are absolute Gallery room metres, faces toward the visitor (+Z).
import {boxBlocks} from '../../park-collision.js?v=2';
const galleryX=310;
export const galleryJunglePortal=Object.freeze({x:galleryX+8.7,z:-13.65,yaw:0,halfW:2.20,halfD:.90});
export const galleryTreasurePortal=Object.freeze({x:galleryX-8.7,z:-13.65,yaw:0,halfW:2.35,halfD:1.04});
export const galleryJungleReturn=Object.freeze({x:galleryJunglePortal.x,z:galleryJunglePortal.z+2.9});
export const galleryTreasureReturn=Object.freeze({x:galleryTreasurePortal.x,z:galleryTreasurePortal.z+2.9});
export const galleryPortalBoxes=Object.freeze([galleryJunglePortal,galleryTreasurePortal]);
export const nearGalleryJungle=(x,z)=>Math.abs(x-galleryJunglePortal.x)<2.65&&z>galleryJunglePortal.z+1.25&&z<galleryJunglePortal.z+3.7;
export const nearGalleryTreasure=(x,z)=>Math.abs(x-galleryTreasurePortal.x)<2.0&&z>galleryTreasurePortal.z+1.40&&z<galleryTreasurePortal.z+3.55;
export const galleryPortalBlocks=(x,z,pad=.34)=>galleryPortalBoxes.some(b=>boxBlocks(b,x,z,pad));
