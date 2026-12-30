import assert from 'node:assert/strict';
import {parkMapBounds,parkMapProjection,mapZoneName,mapHeadingVector} from '../models/park-map.js';
const bounds=parkMapBounds({village:true,mainStreet:true}),player={x:0,z:123};
for(const [w,h] of [[180,180],[296,390],[700,520]]){
 const p=parkMapProjection(w,h,bounds,player,1,false);
 assert(p.sy(-79.8)<p.sy(123),'castle above Esplanade');
 assert(p.sx(29.6)<p.sx(-29.6),'City Hall on visitor-left');
 assert(p.sx(86)<p.sx(0),'Village on visitor-left');
 assert(p.sx(bounds.maxX)>=8&&p.sx(bounds.minX)<=w-8);
 assert(p.sy(bounds.minZ)>=8&&p.sy(bounds.maxZ)<=h-8);
 assert(Math.abs(p.sx(0)-p.sx(1)-p.scale)<1e-9);
 assert(Math.abs(p.sy(1)-p.sy(0)-p.scale)<1e-9);
 const local=parkMapProjection(w,h,bounds,{x:90,z:122},1,true);
 assert.equal(local.sx(90),w/2);assert.equal(local.sy(122),h/2);
 const zoom=parkMapProjection(w,h,bounds,{x:90,z:122},3,false);
 assert.equal(zoom.sx(90),w/2);assert.equal(zoom.sy(122),h/2);
 const pan=parkMapProjection(w,h,bounds,player,3,false,{x:1000,z:-1000});
 assert.equal(pan.cx,bounds.maxX);assert.equal(pan.cz,bounds.minZ);
}
for(const [yaw,x,y] of [[0,0,1],[Math.PI,0,-1],[Math.PI/2,-1,0],[-Math.PI/2,1,0]]){
 const r=mapHeadingVector(yaw);assert(Math.abs(r.x-x)<1e-9&&Math.abs(r.y-y)<1e-9);
}
for(const [x,z,flags,name] of [[0,123,{},'ESPLANADE'],[80,122,{village:true},'DISNEY VILLAGE'],[0,70,{},'FANTASIA GARDENS'],[0,49,{},'PARK ENTRANCE'],[0,40,{},'STATION PLAZA'],[0,23,{},'TOWN SQUARE'],[0,-24,{},'MAIN STREET'],[0,-57,{},'CENTRAL PLAZA'],[0,-68,{},'CASTLE BRIDGE'],[160,0,{lobby:{inside:true}},'HOTEL LOBBY'],[210,0,{caseys:{inside:true}},"CASEY'S CORNER"],[260,0,{storybook:{inside:true}},'STORYBOOK STORE']])assert.equal(mapZoneName({player:{position:{x,z}},...flags}),name);
console.log('PASS map projection, aspect, bounds, player centering, heading, zoom/pan and all zone captions');
assert.equal(parkMapBounds({fantasyland:true}).minZ,-125);
assert.equal(mapZoneName({player:{position:{x:0,z:-80}},fantasyland:true}),"CASTLE GROUND FLOOR");
assert.equal(mapZoneName({player:{position:{x:0,z:-100}},fantasyland:true}),"FANTASYLAND");
