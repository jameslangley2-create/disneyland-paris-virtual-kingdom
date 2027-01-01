// Third-person camera settings shared across all enterable shops. The room
// stays fully enclosed; no orthographic framing, cutaway, or camera prompt.
import {caseysRoom,caseysCameraRadius} from "../caseys/layout.js?v=photoref1";
import {storyRoom,storyCameraRadius} from "../storybook/layout.js?v=price50";
import {emporiumRoom,emporiumCameraRadius} from "../emporium/layout.js?v=vmk2";
import {boutiqueRoom,boutiqueCameraRadius} from "../castle-boutique/layout.js?v=hall1";
import {disneyCoRoom,disneyCoCameraRadius} from "../disney-co/layout.js?v=1";
import {importsRoom,importsCameraRadius} from '../small-world-imports/layout.js?v=1';
import {sirMickeysRoom,sirMickeysCameraRadius} from "../sir-mickeys/layout.js?v=boutique-paris-0050";
import {motorsRoom,motorsCameraRadius} from "../motors/layout.js?v=motors1";
import {candyRoom,candyCameraRadius} from "../candy-palace/layout.js?v=1";
const config=(layout,bound,desired,max=desired)=>Object.freeze({layout,bound,desired,max});
export const SHOP_FOLLOW=Object.freeze({
 caseys:Object.freeze({...config(caseysRoom,caseysCameraRadius,14.6,17),wideRoom:true,entryBeta:1.22}),
 storybook:config(storyRoom,storyCameraRadius,4.1,5.4),
 emporium:config(emporiumRoom,emporiumCameraRadius,4.9,7.2),
 boutique:config(boutiqueRoom,boutiqueCameraRadius,4.4,6.5),
 disneyCo:config(disneyCoRoom,disneyCoCameraRadius,4.6,6.5),
 candy:config(candyRoom,candyCameraRadius,4.0,5.2),
 motors:Object.freeze({...config(motorsRoom,motorsCameraRadius,11.8,15),wideRoom:true,entryBeta:1.28}),
 sirMickeys:Object.freeze({...config(sirMickeysRoom,sirMickeysCameraRadius,12.2,15),wideRoom:true,entryBeta:1.25,cameraCeiling:5.8}),
 imports:Object.freeze({...config(importsRoom,importsCameraRadius,13.3,15),wideRoom:true,entryBeta:1.22})
});
export const SHOP_TARGET_Y=1.5;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
// Widen only while the camera arm is shortened by nearby walls. This
// retains normal perspective and avoids filling a phone screen with the
// avatar's back when entering a shop. Restore the outdoor FOV on exit.
function indoorFov(c,room,spec,aspect=1){
 const base=Number.isFinite(room.followOriginalFov)?room.followOriginalFov:.8;
 const normal=Math.max(base,Math.min(1.17,.89+Math.max(0,3.9-c.radius)*.14));
 // Babylon FOV is vertical. An aspect-aware lens keeps the entire wide
 // restaurant back wall legible on portrait, without imposing this lens
 // or an orthographic camera on the other shops.
 c.fov=spec.wideRoom?Math.max(normal,clamp(2*Math.atan(.4/Math.max(.35,aspect))+.14,1.04,1.70)):normal;
}
export function leaveShopFollow(c,room){if(Number.isFinite(room.followOriginalFov))c.fov=room.followOriginalFov;delete room.followOriginalFov;}

export function shopFollowRadius(spec,p,alpha,beta){
 // Limit the horizontal arm before it passes a wall. The existing per-shop
 // collision-aware radius functions deliberately err on the safe side.
 const wall=spec.bound(p.x,p.z,alpha,spec.max);
 const ceiling=Math.cos(beta)>.001?((spec.cameraCeiling??spec.layout.height)-.55-p.y-SHOP_TARGET_Y)/Math.cos(beta):Infinity;
 return Math.max(.85,Math.min(wall,ceiling,spec.max));
}
export function enterShopFollow(c,room,spec,p,perspectiveMode,aspect=1){
 room.followOriginalFov=c.fov;c.mode=perspectiveMode;c.alpha=Math.PI/2;c.beta=spec.entryBeta??1.40;
 c.lowerBetaLimit=1.08;c.upperBetaLimit=1.78;
 c.target.set(p.x,p.y+SHOP_TARGET_Y,p.z);
 room.desiredRadius=spec.desired;
 c.upperRadiusLimit=shopFollowRadius(spec,p,c.alpha,c.beta);c.lowerRadiusLimit=Math.min(1.2,c.upperRadiusLimit);
 c.radius=Math.min(room.desiredRadius,c.upperRadiusLimit);room.lastCameraRadius=c.radius;indoorFov(c,room,spec,aspect);
 c.inertialAlphaOffset=0;c.inertialBetaOffset=0;c.inertialRadiusOffset=0;
}
export function updateShopFollow(c,room,spec,p,aspect=1){
 // Preserve a player's zoom preference while walls temporarily shorten the arm.
 if(!Number.isFinite(room.desiredRadius))room.desiredRadius=spec.desired;
 if(Number.isFinite(room.lastCameraRadius)&&Math.abs(c.radius-room.lastCameraRadius)>.08)room.desiredRadius=clamp(c.radius,1.2,spec.max);
 c.target.set(p.x,p.y+SHOP_TARGET_Y,p.z);
 c.lowerBetaLimit=1.08;c.upperBetaLimit=1.78;c.beta=clamp(c.beta,c.lowerBetaLimit,c.upperBetaLimit);
 c.upperRadiusLimit=shopFollowRadius(spec,p,c.alpha,c.beta);c.lowerRadiusLimit=Math.min(1.2,c.upperRadiusLimit);
 c.radius=Math.max(c.lowerRadiusLimit,Math.min(room.desiredRadius,c.upperRadiusLimit));room.lastCameraRadius=c.radius;indoorFov(c,room,spec,aspect);
}
