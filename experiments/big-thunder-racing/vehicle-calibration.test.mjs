import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {validateVehicleCalibration,adoptVehicleVisual} from './vehicle-calibration.mjs';
const require=createRequire(import.meta.url),B=require('babylonjs');
// Original synthetic fixture: cubic vehicle body and four separate polygon
// wheel pieces. No commercial model, no game file, no original character.
const verts=new Float32Array([-.2,0,-.2,.2,0,-.2,0,.35,0]);
const buffer=Buffer.from(verts.buffer),names=['calibration_body','test_wheel_FL','test_wheel_FR','test_wheel_RL','test_wheel_RR','test_steering'];
function makeGLB(extra={}){const doc={asset:{version:'2.0'},scene:0,scenes:[{nodes:names.map((_,i)=>i)}],nodes:names.map(name=>({name,mesh:0})),meshes:[{primitives:[{attributes:{POSITION:0}}]}],buffers:[{byteLength:buffer.length}],bufferViews:[{buffer:0,byteOffset:0,byteLength:buffer.length}],accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3',min:[-.2,0,-.2],max:[.2,.35,0]}],...extra};let j=Buffer.from(JSON.stringify(doc));j=Buffer.concat([j,Buffer.alloc((4-j.length%4)%4,32)]);const h=Buffer.alloc(20),ch=Buffer.alloc(8);h.writeUInt32LE(0x46546c67,0);h.writeUInt32LE(2,4);h.writeUInt32LE(20+j.length+8+buffer.length,8);h.writeUInt32LE(j.length,12);h.writeUInt32LE(0x4e4f534a,16);ch.writeUInt32LE(buffer.length,0);ch.writeUInt32LE(0x004e4942,4);return Buffer.concat([h,j,ch,buffer]);}
const bytes=makeGLB();const config={schema:'vk-owner-vehicle-v1',name:'Original calibration-only test fixture',geometrySha256:createHash('sha256').update(bytes).digest('hex'),bodyNodes:[names[0]],wheels:names.slice(1,5).map(node=>({node,axis:[1,0,0],radius:.32,direction:1})),steering:{node:names[5],axis:[0,1,0],maxAngle:.4},seat:[0,.95,-.4],avatarScale:.72,groundClearance:.11};
const checked=await validateVehicleCalibration(config,bytes);assert.equal(checked.name,config.name);
await assert.rejects(()=>validateVehicleCalibration({...config,geometrySha256:'bad'},bytes),/fingerprint/);
await assert.rejects(()=>validateVehicleCalibration({...config,bodyNodes:['missing']},bytes),/Unreviewed/);
await assert.rejects(()=>validateVehicleCalibration({...config,wheels:config.wheels.map(w=>({...w,radius:0}))},bytes),/wheel/);
const rigged=makeGLB({skins:[{joints:[0]}]});await assert.rejects(()=>validateVehicleCalibration({...config,geometrySha256:createHash('sha256').update(rigged).digest('hex')},rigged),/driver/);
const engine=new B.NullEngine(),scene=new B.Scene(engine),root=new B.TransformNode('existing physics cart',scene),avatar=new B.TransformNode('existing VK player',scene);avatar.parent=root;avatar.position.set(0,0,-.46);avatar.scaling.setAll(.72);
const original=B.MeshBuilder.CreateBox('old body',{},scene);original.parent=root;const outfit=B.MeshBuilder.CreateBox('existing custom outfit',{},scene);outfit.parent=avatar;let updates=[];
const cart={root,avatar,update(t,speed,steer,dt){updates.push({t,speed,steer,dt});root.position.set(t.x,t.y,t.z);}};
const replacement=new B.TransformNode('original synthetic vehicle mesh',scene);const nodes=names.map((name,i)=>{const m=B.MeshBuilder.CreateBox(name,{width:i===0?1.5:.34,height:i===0?.4:.34,depth:i===0?2:.34},scene);m.parent=replacement;m.position.set(i===0?0:i%2?.8:-.8,i===0?.5:.32,i<3?.8:-.8);return m;});
const ad=adoptVehicleVisual(B,cart,replacement,checked);assert(!original.isEnabled());assert(outfit.isEnabled());assert.equal(ad.avatar,avatar);assert.equal(replacement.parent,root);assert.equal(avatar.position.z,-.4);assert(Math.abs(avatar.position.y+.91-.95)<1e-9);
const state={x:8,y:.6,z:12,pitch:.1,yaw:.7,bank:.03};ad.update(state,12,.5,.1);assert.deepEqual(updates,[{t:state,speed:12,steer:.5,dt:.1}]);assert.equal(root.position.x,8);assert(nodes[1].rotationQuaternion.x!==0);assert(nodes[5].rotationQuaternion.y!==0);assert(Math.abs(nodes[1].rotationQuaternion.x-Math.sin((12*.1/.32)/2))<.000001);
ad.detach();assert(original.isEnabled());assert(outfit.isEnabled());assert.equal(avatar.position.z,-.46);assert.equal(replacement.parent,null);assert.throws(()=>ad.update(state,12,.5,.1),/detached/);scene.dispose();engine.dispose();console.log('PASS synthetic original vehicle fixture, exact hash/mesh allowlist, no driver or rig, calibrated four axle pivots, steering, seated VK appearance, original physics inputs, reversible visual-only replacement');
