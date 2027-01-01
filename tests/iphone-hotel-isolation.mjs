import assert from 'node:assert/strict';import {createRequire} from 'node:module';
import {buildLandscapeGround,buildLandscapeBelts} from '../models/park-landscape/landscape.js';
import {buildHotelLobby} from '../models/hotel-lobby/lobby.js';
import {room,lobbyBlocks,roomSpawn,lobbyReturn,nearLobbyEntry} from '../models/hotel-lobby/layout.js';
import {isolateShopMeshes,loadShopRoom,unloadShopRoom} from '../models/shops/room-runtime.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const gradient={addColorStop(){}};const ctx=new Proxy({}, {get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
globalThis.window={matchMedia:()=>({matches:true}),addEventListener(){},removeEventListener(){}};
const eng=new B.NullEngine(),scene=new B.Scene(eng);scene.metadata={vkLowMemory:true};
const terrain=buildLandscapeGround(scene),horizon=buildLandscapeBelts(scene,'horizon',{compact:true,lowMemory:true,enhancedCanopies:true});
const player=new B.TransformNode('guest',scene),body=B.MeshBuilder.CreateBox('avatar-body',{},scene);body.parent=player;
const host=new B.TransformNode('hotel-host',scene),cast=B.MeshBuilder.CreateBox('hotel-cast',{},scene);cast.parent=host;
const parkHost=B.MeshBuilder.CreateBox('park-cast',{},scene);parkHost.layerMask=0x8;
const outdoor=new Map(scene.meshes.map(m=>[m,m.layerMask])),keys=['meshes','transformNodes','materials','textures','geometries'],count=()=>Object.fromEntries(keys.map(k=>[k,scene[k].length])),baseline=count();
let vertices=0,meshes=0;const candidates=[];
for(const m of horizon.getChildMeshes()){m.computeWorldMatrix(true);const v=m.getVerticesData(B.VertexBuffer.PositionKind),M=m.getWorldMatrix();let n=0;const q=new B.Vector3(),out=new B.Vector3();for(let i=0;i<v.length;i+=3){q.set(v[i],v[i+1],v[i+2]);B.Vector3.TransformCoordinatesToRef(q,M,out);if(out.x>room.x-room.halfW+.36&&out.x<room.x+room.halfW-.36&&Math.abs(out.z-room.z)<room.halfD-.36&&out.y>.3&&out.y<room.height-.2)n++;}
 if(n){meshes++;vertices+=n;candidates.push(m.name);}
}
console.log('actual intersection',vertices,meshes,candidates);assert(vertices>0&&meshes>0,'the actual outdoor landscape physically intersects existing hotel volume');
const lobby={root:null,build:()=>buildHotelLobby(scene)};assert(!lobbyBlocks(roomSpawn.x,roomSpawn.z));assert(nearLobbyEntry(lobbyReturn.x,lobbyReturn.z));
for(let i=0;i<2;i++){
 loadShopRoom(scene,lobby);lobby.root.setEnabled(true);
 const restore=isolateShopMeshes(scene,lobby,player,[cast]);
 assert(horizon.getChildMeshes().every(m=>m.layerMask===0));
 assert(terrain.getChildMeshes().every(m=>m.layerMask===0));
 assert(parkHost.layerMask===0);
 assert(body.layerMask!==0&&cast.layerMask!==0&&lobby.root.getChildMeshes().every(m=>m.layerMask!==0));
 const peer=B.MeshBuilder.CreateBox('late-room-peer',{},scene);assert(peer.layerMask!==0,'new real room peer should remain visible');
 restore();assert([...outdoor].every(([mesh,mask])=>mesh.layerMask===mask),'original outdoor mask must be restored exactly');
 peer.dispose();unloadShopRoom(scene,lobby);assert.deepEqual(count(),baseline,'compact lobby disposal must release exactly its geometry/materials');
}
console.log('PASS actual hotel overlap regression,',vertices,'outdoor vertices from',meshes,'horizon meshes physically intersect room',candidates,'; two real owned room isolate/restore cycles, late cast/peer, exact disposal, untouched garden gate coordinates');
scene.dispose();eng.dispose();
