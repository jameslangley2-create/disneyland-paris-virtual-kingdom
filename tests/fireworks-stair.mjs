import assert from 'node:assert/strict';
import {castleGalleryBlocks,castleGalleryFloorY,castleGalleryCameraRadius,galleryStairFlight} from '../models/castle/interior-layout.js';
import {nearFireworksStair,atFireworksDoor,fireworksGalleryReturn} from '../models/castle-boutique/layout.js';
let last=0;
for(let z=-3.5;z>=-16.60;z-=.05){
 assert(!castleGalleryBlocks(310,z),'center stair route '+z);
 const h=castleGalleryFloorY(310,z);
 assert(h>=last&&h<=galleryStairFlight.landingHeight);
 assert(h-last<=.22,'step height constrained');last=h;
 if(z<-4.5&&z>-16.5)for(const x of [305.85,314.15])assert(castleGalleryBlocks(x,z),'rail collision '+x+','+z);
}
assert(last>4.1);assert(!nearFireworksStair(310,-3));assert(nearFireworksStair(310,-15.5));assert(atFireworksDoor(310,-16.4));assert(!atFireworksDoor(fireworksGalleryReturn.x,fireworksGalleryReturn.z));assert(castleGalleryFloorY(fireworksGalleryReturn.x,fireworksGalleryReturn.z)>4);
assert(castleGalleryCameraRadius(310,-10,Math.PI/2,7)>2.5,'camera does not clip on climb');
console.log('PASS physical stair flight, guard rails, elevated landing, rooftop-only access and safe return');
