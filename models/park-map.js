import {castleFutureApproachAt} from './castle/future-approaches.js?v=castle-north1';
import {castleHall,onDragonWestPath} from './castle/ground-layout.js?v=hall1';
import {stationPlaza} from "./fantasia-gardens/layout.js?v=arrival2";
// A park-facing plan: -Z leads to the castle and +X is visitor-left.
// Both axes rotate together so west/east are never accidentally mirrored.
export function parkMapBounds({village=false,mainStreet=true,fantasyland=false}={}){
  return {minX:fantasyland?-82:-44,maxX:village?128:44,minZ:fantasyland?-154:mainStreet?-101:-64,maxZ:150};
}
export function parkMapProjection(w,h,bounds,player,zoom=1,mini=false,pan=null){
  const fit=Math.min((w-18)/(bounds.maxX-bounds.minX),(h-18)/(bounds.maxZ-bounds.minZ));
  const scale=mini?Math.min(w,h)/64:Math.max(.01,fit)*Math.max(1,zoom);
  const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
  const middleX=(bounds.minX+bounds.maxX)/2,middleZ=(bounds.minZ+bounds.maxZ)/2;
  const cx=mini?player.x:zoom<=1?middleX:clamp(pan?.x??player.x,bounds.minX,bounds.maxX);
  const cz=mini?player.z:zoom<=1?middleZ:clamp(pan?.z??player.z,bounds.minZ,bounds.maxZ);
  return {scale,cx,cz,sx:x=>w/2-(x-cx)*scale,sy:z=>h/2+(z-cz)*scale};
}
export function mapZoneName(world){
  const {x,z}=world.player.position;
  if(world.jungleDock?.inside)return "JUNGLE CRUISE DOCK";
  if(world.pirates?.inside)return "PIRATES TREASURE ROOM";
  if(world.castleTour?.active==="gallery")return "CASTLE GALLERY";
  if(world.castleTour?.active==="cavern")return "DRAGON’S LAIR";
  if(world.lobby?.inside)return "HOTEL LOBBY";
  if(world.caseys?.inside)return "CASEY'S CORNER";
  if(world.storybook?.inside)return "STORYBOOK STORE";
  if(world.emporium?.inside)return "EMPORIUM";
  if(world.boutique?.inside)return "CASTLE BOUTIQUE";
  if(world.disneyCo?.inside)return "DISNEY & CO.";
  if(world.candy?.inside)return "CANDY PALACE";
  if(world.imports?.inside)return "SMALL WORLD IMPORTS";
  if(world.fantasyland&&x<-31&&z<-93)return "IT’S A SMALL WORLD";
  if(world.village&&x>39.45)return "DISNEY VILLAGE";
  if(z>=84)return "ESPLANADE";
  if(z>=56.5)return "FANTASIA GARDENS";
  if(z>=stationPlaza.z1)return "PARK ENTRANCE";
  if(z>=stationPlaza.z0)return "STATION PLAZA";
  if(z>=12)return "TOWN SQUARE";
  if(z>=-49)return "MAIN STREET";
  if(z>=-64)return "CENTRAL PLAZA";
  const future=world.castlePlaza&&castleFutureApproachAt(x,z,0);if(future)return future.side===1?"FRONTIERLAND APPROACH · CLOSED":"DISCOVERYLAND APPROACH · RESERVED";
  if(world.fantasyland&&z< -91)return "FANTASYLAND";
  if(world.fantasyland&&onDragonWestPath(x,z))return "DRAGON’S LAIR ENTRANCE";
  if(world.fantasyland&&z<=castleHall.startZ&&z>=castleHall.endZ)return "CASTLE GROUND FLOOR";
  if(world.fantasyland&&z< -69.45)return "CASTLE PASSAGE";
  return "CASTLE BRIDGE";
}
export function mapHeadingVector(yaw){return {x:-Math.sin(yaw),y:Math.cos(yaw)};}
