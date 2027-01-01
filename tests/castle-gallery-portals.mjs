import assert from 'node:assert/strict';
import {castleGalleryBlocks,castleGalleryCameraRadius,castleGalleryFloorY,castleGallerySpawn,nearCastleGalleryExit,nearCastleGalleryRearExit,galleryStairFlight} from '../models/castle/interior-layout.js';
import {galleryPortalBoxes} from '../models/castle/gallery-portals.js';
import {dock,dockReturn,nearDock,dockBlocks} from '../models/jungle-cruise/dock-layout.js';
import {piratesPortal,piratesReturn,nearPiratesPortal,piratesPortalBlocks} from '../models/pirates-treasure/layout.js';
import {nearFireworksStair,atFireworksDoor} from '../models/castle-boutique/layout.js';
import {roomForWorld,inSocialRoom,socialGroundY} from '../online/social-rooms.js';
import {readFileSync} from 'node:fs';
assert.equal(galleryPortalBoxes.length,2);assert(dock.x>310&&piratesPortal.x<310&&dock.z===piratesPortal.z);
for(const [portal,point,near,blocks] of [[dock,dockReturn,nearDock,dockBlocks],[piratesPortal,piratesReturn,nearPiratesPortal,piratesPortalBlocks]]){
 assert(near(point.x,point.z));assert(!near(portal.x,portal.z-2));assert(!blocks(point.x,point.z));assert(castleGalleryBlocks(portal.x,portal.z));assert(!castleGalleryBlocks(point.x,point.z));assert.equal(castleGalleryFloorY(point.x,point.z),0);assert(inSocialRoom({...point,y:0},'castle-gallery'));assert.equal(socialGroundY('castle-gallery',point.x,point.z),0);
 assert(!castleGalleryBlocks(point.x,point.z,.50),'larger avatar pad');assert(castleGalleryCameraRadius(point.x,point.z,-Math.PI/2,8)<2.5,'camera avoids portal rear');
}
assert(!nearDock(17,-92.5)&&!nearPiratesPortal(9.3,-92.8));assert(!dockBlocks(17,-95.5)&&!piratesPortalBlocks(9.3,-95.5));
for(const pad of [.34,.50]){const step=.25,targets=[nearDock,nearPiratesPortal,nearFireworksStair,atFireworksDoor,nearCastleGalleryExit,nearCastleGalleryRearExit],reached=targets.map(()=>false),q=[[castleGallerySpawn.x,castleGallerySpawn.z]],seen=new Set();for(let i=0;i<q.length;i++){const [x,z]=q[i],k=x+','+z;if(seen.has(k)||castleGalleryBlocks(x,z,pad))continue;seen.add(k);targets.forEach((t,j)=>{if(t(x,z))reached[j]=true;});for(const [dx,dz] of [[step,0],[-step,0],[0,step],[0,-step]])q.push([x+dx,z+dz]);}assert(reached.every(Boolean),'both portals, Fireworks entry/direct door, both original exits reachable '+reached);console.log('Gallery flood fill',pad,seen.size,reached);}
for(let z=-4.5;z>=-16.5;z-=.25)for(const x of [308,310,312])assert(!castleGalleryBlocks(x,z,.50),'central Fireworks flight unobstructed');assert.equal(castleGalleryFloorY(310,-16.4),galleryStairFlight.landingHeight);
const g={active:'gallery'};assert.equal(roomForWorld({castleTour:g}),'castle-gallery');assert.equal(roomForWorld({castleTour:g,jungleDock:{inside:true}}),'jungle-cruise-dock');assert.equal(roomForWorld({castleTour:g,pirates:{inside:true}}),'pirates-treasure-room');
const game=readFileSync(new URL('../game.js',import.meta.url),'utf8');assert(!game.includes('build:rear=>{const pirate=buildPiratesPortal')&&!game.includes('build:rear=>{const jungle=buildJunglePortal'));assert(game.includes('portal.parent=gallery.root')&&game.includes('suspendGalleryPortal(room)')&&game.includes('restoreGalleryPortal(room,dockReturn)')&&game.includes('restoreGalleryPortal(room,piratesReturn)'));assert(game.includes('RETURN TO CASTLE GALLERY'));
console.log('PASS actual Gallery paths and collision, room ownership, safe return, camera clearance, no old outdoor triggers or gameplay changes');
