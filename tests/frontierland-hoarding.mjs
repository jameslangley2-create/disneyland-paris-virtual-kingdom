import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {frontierlandTeaserBlocks,frontierlandTeaserWorldBounds,frontierlandTeaserPlacement,buildHoarding,buildFrontierlandTeaser} from '../models/bespoke/frontierland/hoarding.js';
import {castleApproachBlocks} from '../models/castle/plaza-layout.js';
import {parkBoundaryBlocks} from '../models/main-street/park-boundary.js';
import {parseGatewayGLB} from '../models/bespoke/frontierland/gateway-loader.js';
const p=frontierlandTeaserPlacement,b=frontierlandTeaserWorldBounds();
for(let z=b.minZ+.1;z<=b.maxZ-.1;z+=.2){assert(castleApproachBlocks(b.frontX,z));assert(frontierlandTeaserBlocks(b.frontX+.6,z));assert(!frontierlandTeaserBlocks(b.frontX-1,z));}
for(const z of [b.minZ-.8,b.maxZ+.8])assert(!frontierlandTeaserBlocks(b.frontX,z));
assert(!frontierlandTeaserBlocks(p.x-12,p.z));
for(let x=b.frontX;x<=31.99;x+=.1)for(const z of [b.minZ,b.maxZ])assert(frontierlandTeaserBlocks(x,z)||parkBoundaryBlocks(x,z,.34,true));
for(let z=-50;z>=-69;z-=.25)assert(!frontierlandTeaserBlocks(0,z));
for(let z=-64;z>=-69.5;z-=.25)assert(!frontierlandTeaserBlocks(14,z));
for(let x=-28;x<=27;x+=.5)assert(!frontierlandTeaserBlocks(x,-58.75));
const file=await readFile(new URL('../models/bespoke/frontierland/fort-comstock-gateway.glb',import.meta.url));const asset=parseGatewayGLB(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength));assert.equal(asset.triangleCount,55328);assert.equal(asset.textures.length,4);assert(asset.vertexCount<54000);
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');const e=new B.NullEngine(),s=new B.Scene(e);globalThis.window={matchMedia:()=>({matches:true}),addEventListener(){},removeEventListener(){}};const root=new B.TransformNode('test-root',s);const r=buildHoarding(B,s,root,{compact:true});assert(r.metadata.closed&&r.metadata.panels===7);assert(r.metadata.triangleCount<2000);const art=r.getChildMeshes().find(m=>m.name==='frontier-hoarding-artwork-panels');assert(art&&art.getTotalVertices()===28);assert(art.getVerticesData(B.VertexBuffer.UVKind).every(v=>v>=0&&v<=1));console.log('PASS closed construction footprint, preserved central and Dragon routes, original GLB',asset.triangleCount,'tris, wall',r.metadata.triangleCount,'tris',r.getChildMeshes().length,'batches',JSON.stringify(b));const placed=buildFrontierlandTeaser(s,null,{compact:true});const wall=placed.getChildMeshes().filter(m=>m.name==='frontier-hoarding-cream-batch')[0];wall.computeWorldMatrix(true);const bb=wall.getBoundingInfo().boundingBox;assert(Math.abs(bb.minimumWorld.x-b.frontX)<.1,'wall actual front aligns with collision');assert(Math.abs(bb.minimumWorld.z-b.minZ)<.15&&Math.abs(bb.maximumWorld.z-b.maxZ)<.15,'wall world span');assert(placed.metadata.closed&&!await placed.gateLoading);console.log('PASS actual world placement',bb.minimumWorld.asArray(),bb.maximumWorld.asArray());s.dispose();e.dispose();