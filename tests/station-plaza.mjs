import assert from 'node:assert/strict';
import {hotel,station,stationPlaza,stationPlazaPlanters,stationPlazaBlocks,stationPlazaHalfWidth,stationPlazaCameraRadius,stationBlocks,admissionBlocks} from '../models/fantasia-gardens/layout.js';
assert(Math.abs(hotel.admissionZ-stationPlaza.z0-13.95)<.001);
assert(Math.abs(stationPlaza.z1-stationPlaza.z0-10.15)<.001);
assert.equal(stationPlazaHalfWidth(40),13.5);
for(const p of stationPlazaPlanters)assert(stationPlazaBlocks(p.x,p.z));
for(const x of [-6.8,0,6.8])for(let z=station.z-3;z<hotel.backZ;z+=.1){
 assert(!stationBlocks(x,z));assert(!stationPlazaBlocks(x,z));assert(!admissionBlocks(x,z));
}
for(let z=stationPlaza.z0+1;z<stationPlaza.z1-1;z+=.5)for(let a=0;a<Math.PI*2;a+=Math.PI/8){
 const r=stationPlazaCameraRadius(0,z,a,1.3,10);
 const x=Math.cos(a)*Math.sin(1.3)*r,Z=z+Math.sin(a)*Math.sin(1.3)*r;
 assert(Z>stationPlaza.z0&&Z<stationPlaza.z1);
 assert(Math.abs(x)<stationPlazaHalfWidth(Z)&&!stationPlazaBlocks(x,Z,.08));
}
console.log('PASS 43% gate separation increase, 10.15-unit outdoor plaza, all three open station portals, planter and camera containment');
