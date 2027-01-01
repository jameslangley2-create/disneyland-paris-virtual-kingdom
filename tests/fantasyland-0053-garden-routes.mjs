import assert from 'node:assert/strict';
import {fantasylandBounds,fantasylandGardenBeds,fantasylandBeds,fantasylandBuildings,fantasylandFixtures,fantasylandCarousel,fantasylandBenches,snowWhiteQueueRails,snowWhiteEntrance,snowWhiteReturn,fantasylandBlocks,fantasylandCameraRadius} from '../models/fantasyland/layout.js';
import {smallWorldBoarding,smallWorldExit,smallWorldConnection} from '../models/small-world/layout.js';
import {importsEntry,importsReturn} from '../models/small-world-imports/layout.js';
import {piratesPortal,piratesReturn,piratesPortalBlocks} from '../models/pirates-treasure/layout.js';
import {dock,dockReturn,dockBlocks} from '../models/jungle-cruise/dock-layout.js';
import {sirMickeysExterior,sirMickeysEntry,sirMickeysReturn} from '../models/sir-mickeys/layout.js';
import {boxBlocks,circleBlocks} from '../park-collision.js';
const sirMickeysReserve=sirMickeysExterior;
assert(piratesReturn.x>280&&dockReturn.x>280,'Build0053 both portals now belong to upstairs gallery, not outdoor court');
const targets=[
 ['Snow White door',snowWhiteEntrance],['Snow White return',snowWhiteReturn],
 ['Sword approach',{x:2.3,z:-100.5}],['carousel east',{x:5.7,z:-116.5}],['carousel west',{x:-5.7,z:-116.5}],['carousel rear',{x:0,z:-122}],
 ['Wishing well',{x:-9.3,z:-121.3}],['Sir Mickey door',sirMickeysEntry],['Sir Mickey return',sirMickeysReturn],['Sir Mickey approach',{x:-9,z:-124.2}],
 ['Small World seam',{x:smallWorldConnection.x,z:smallWorldConnection.z}],['Small World boarding',smallWorldBoarding],['Small World exit',smallWorldExit],['Imports entry',importsEntry],['Imports return',importsReturn],
 ...fantasylandBenches.map(b=>['Bench '+b.id,{x:b.x,z:b.z+(b.yaw?-.94:.94)}])
];
function blocked(x,z,pad=.34){return fantasylandBlocks(x,z,pad)||piratesPortalBlocks(x,z,pad)||dockBlocks(x,z,pad)||boxBlocks(sirMickeysReserve,x,z,pad);}
for(const b of fantasylandGardenBeds){assert(![...fantasylandBuildings,...fantasylandBenches,...snowWhiteQueueRails,piratesPortal,dock,sirMickeysReserve].some(a=>Math.abs(a.x-b.x)<a.halfW+b.halfW&&Math.abs(a.z-b.z)<a.halfD+b.halfD),'overlap '+b.id);for(const o of [...fantasylandBeds,...fantasylandFixtures,fantasylandCarousel])assert(!boxBlocks(b,o.x,o.z,o.r+.01),'overlap '+b.id+' with '+o.x+','+o.z);}
for(const pad of [.34,.50]){
 const D=.24,X=-78,Z=-150,nx=Math.ceil((40-X)/D)+1,nz=Math.ceil((-91-Z)/D)+1,seen=new Uint8Array(nx*nz),id=(x,z)=>z*nx+x,at=(x,z)=>({x:X+x*D,z:Z+z*D}),cell=(x,z)=>[Math.round((x-X)/D),Math.round((z-Z)/D)];
 let [a,b]=cell(0,-92.0);const q=[[a,b]];seen[id(a,b)]=1;let k=0;
 while(k<q.length){const [x,z]=q[k++];for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const i=x+dx,j=z+dz;if(i<0||i>=nx||j<0||j>=nz||seen[id(i,j)])continue;seen[id(i,j)]=2;const p=at(i,j);if(blocked(p.x,p.z,pad))continue;seen[id(i,j)]=1;q.push([i,j]);}}
 for(const [n,p] of targets){const [x,z]=cell(p.x,p.z);let ok=false;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(seen[id(x+i,z+j)]===1)ok=true;assert(ok,'unreachable '+n+' at radius '+pad);}
 console.log('PASS connected all '+targets.length+' entrances/return/seat/landmark points, '+q.length+' sampled reachable cells at body clearance '+pad);
}
for(let x=-7;x<7;x+=.3)for(let z=-112;z>-121;z-=.3){if(!blocked(x,z,.34))for(let a=0;a<Math.PI*2;a+=.32){const d=fantasylandCameraRadius(x,z,a,1.20,9);assert(Number.isFinite(d)&&d>=.85&&d<=9);}}
assert(fantasylandBlocks(9.3,-95.55)&&fantasylandBlocks(17.3,-95.55),'former temporary portal sites have actual landscaped beds');
for(let x=6.8;x<26;x+=.25)assert(!blocked(x,-92.65),'clear north garden/cottage route '+x);
console.log('PASS camera radius remains finite/valid around the carousel and adjacent beds');
