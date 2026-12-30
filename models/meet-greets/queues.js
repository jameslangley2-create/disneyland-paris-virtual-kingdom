// Temporary park queues: open entrances/exits, low velvet ropes and character
// attendants. Queue footprints are used by both geometry and movement.
import {boxBlocks,circleBlocks} from '../../park-collision.js?v=2';
import {meetQueues,meetQueueById,queuePoint,queueLocal,encounterPads,gazebo,gazeboPosts,gazeboRear,townPhotoPosts,townPhotoRails} from './encounter-layout.js?v=parismeets1';
export {meetQueues,meetQueueById,queuePoint,queueLocal,encounterPads,gazeboPosts,townPhotoPosts};
const costumes=['#245362','#784052','#245362'];
export const meetHandlers=meetQueues.map((q,i)=>({id:'handler-'+q.id,meetHandler:true,meetId:q.id,name:q.name,role:q.character+' · Character attendant',x:q.handler.x,z:q.handler.z,yaw:q.handler.yaw,r:.42,range:4.2,inside:true,
 look:{gender:i===1?'female':'male',skin:i===2?'#a96f4f':'#f1c7a5',hair:i===1?'#714b37':'#49322a',hairStyle:i===1?'bun':'side part',eyes:'brown',outfit:costumes[i],outfitStyle:'classic',bottoms:'chinos',trousers:'#283d48',shoes:'boots'},
 greeting:'Bonjour! Welcome to '+q.character+'’s meet-and-greet. I’m your character attendant. I’ll check you in. Follow the roped queue to the photo spot.',
 directions:'Enter between the two ropes beside the welcome sign and walk to the marked photo point. At the front, select Meet '+q.character+' for a wave, dance or souvenir photo.',
 moreLabel:'Check in for the meet-and-greet',more:'Check in, enter between the ropes, and follow the roped lane to meet '+q.character+'.'}));
export function meetAtFront(id,p){const q=meetQueueById(id);if(!q||!p||(p.y||0)>=.2)return false;const {along,lateral}=queueLocal(q,p);return Math.abs(along-q.length)<1.38&&Math.abs(lateral)<1.12;}
export function meetQueueProgress(id,p){const q=meetQueueById(id);if(!q||!p||(p.y||0)>.24)return null;const {along,lateral}=queueLocal(q,p);if(Math.abs(lateral)>q.halfW-.26)return null;const progress=along/q.length;if(progress<-.22||progress>1.22)return null;return Math.max(0,Math.min(1,progress));}
export function meetEntryInside(id,p){const n=meetQueueProgress(id,p);return n!==null&&n<=.30;}
export function meetHandlerInRange(id,p){const q=meetQueueById(id);return !!q&&Math.hypot(p.x-q.handler.x,p.z-q.handler.z)<=4.2&&(p.y||0)<.7;}
export const queuePosts=meetQueues.flatMap(q=>[-1,1].flatMap(s=>Array.from({length:5},(_,i)=>({...queuePoint(q,i/4,s*q.halfW),r:.14}))));
export const queueRails=meetQueues.flatMap(q=>[-1,1].map(s=>({...queuePoint(q,.5,s*q.halfW),yaw:Math.atan2(q.direction.x,q.direction.z),halfW:.045,halfD:q.length/2})));
export const queueSigns=meetQueues.map(q=>({...q.sign,r:.22}));
export function meetQueueBlocks(x,z,pad=.34){return queueRails.some(b=>boxBlocks(b,x,z,pad))||[...queuePosts,...queueSigns,...gazeboPosts,...townPhotoPosts].some(b=>circleBlocks(b,x,z,pad))||[gazeboRear,...townPhotoRails].some(b=>boxBlocks(b,x,z,pad));}
export function buildMeetQueues(scene,shadows){
 const B=BABYLON,M=B.MeshBuilder,V=B.Vector3,Q=B.Quaternion,root=new B.TransformNode('character-meet-queues',scene),materials={},groups=new Map();let parent=root;
 for(const [k,hex] of Object.entries({gold:'#c39b5b',dark:'#244958',red:'#8e384a',cream:'#ead9b7',stone:'#b9ad96',deep:'#193041',green:'#315947',ivory:'#f4e5c3',roof:'#497468',roofDark:'#365446',wood:'#94674a',brick:'#b88b75',lamp:'#fff1d0'})){const m=materials[k]=new B.StandardMaterial('meet-queue-'+k,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(k==='gold'?.32:.07,k==='gold'?.29:.07,k==='gold'?.23:.07);}
 function put(o,k,x,y,z){o.parent=parent;o.position.set(x,y,z);o.material=materials[k];o.isPickable=false;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(o);return o;}
 function cylinder(k,x,y,z,r,h,n=10,top=1){return put(M.CreateCylinder('queue-post',{diameterBottom:2*r,diameterTop:2*r*top,height:h,tessellation:n},scene),k,x,y,z);}
 function sphere(k,x,y,z,r){return put(M.CreateSphere('queue-post-top',{diameter:2*r,segments:5},scene),k,x,y,z);}
 function rod(k,a,b,r){const A=new V(...a),D=new V(...b).subtract(A),c=A.add(D.scale(.5)),o=put(M.CreateCylinder('queue-rope',{diameter:2*r,height:D.length(),tessellation:7},scene),k,c.x,c.y,c.z);o.rotationQuaternion=Q.FromUnitVectorsToRef(V.Up(),D.normalize(),new Q());}
 function box(k,x,y,z,w,h,d,yaw=0){const o=put(M.CreateBox('encounter-detail',{width:w,height:h,depth:d},scene),k,x,y,z);o.rotation.y=yaw;return o;}
 for(const p of encounterPads){
  const tex=new B.DynamicTexture('meet-pad-'+p.id,{width:256,height:256},scene,true),c=tex.getContext();c.fillStyle='#a9846d';c.fillRect(0,0,256,256);for(let j=0;j<16;j++)for(let i=-1;i<8;i++){c.fillStyle=['#bf9c83','#b88e76','#c4a58e'][(i+j+12)%3];c.fillRect(i*32+(j%2)*16+1,j*16+1,30,14);}tex.update();tex.uScale=2;tex.vScale=2;
  const mat=new B.StandardMaterial('meet-paving-'+p.id,scene);mat.diffuseTexture=tex;mat.specularColor.set(.035,.035,.035);const o=M.CreateGround('meet-pad-'+p.id,{width:p.halfW*2,height:p.halfD*2},scene);o.position.set(p.x,.183,p.z);o.parent=root;o.material=mat;o.isPickable=false;o.receiveShadows=true;
 }
 for(const s of [-1,1]){
  for(const x of [s*15.12,s*20.12]){cylinder('stone',x,.25,18.3,.21,.30,8);cylinder('green',x,1.95,18.3,.105,3.35,9);cylinder('gold',x,3.61,18.3,.16,.13,12);sphere('gold',x,3.79,18.3,.12);}
  box('green',s*17.62,3.27,18.3,5.05,.15,.20);box('ivory',s*17.62,3.43,18.3,5.03,.09,.23);
  for(let i=0;i<=10;i++){const x=s*(15.20+i*.48);rod('green',[x,.39,18.3],[x,1.38,18.3],.035);sphere('gold',x,1.41,18.3,.036);}
  box('green',s*17.62,1.27,18.3,5.0,.10,.13);box('green',s*17.62,.38,18.3,5.0,.10,.13);
 }
 // The 2024 Casey-side covered gazebo: signature metalwork, hipped roof,
 // accessible flush floor and open front for the guest/photo camera.
 for(const p of gazeboPosts){cylinder('stone',p.x,.28,p.z,.20,.24,8);cylinder('green',p.x,.55,p.z,.15,.42,10,.7);cylinder('ivory',p.x,2.55,p.z,.095,3.63,10,.9);cylinder('green',p.x,4.39,p.z,.15,.12,10);}
 const G=gazebo,top=4.54;
 for(const z of [G.z-G.halfD,G.z+G.halfD]){box('ivory',G.x,top,z,G.halfW*2,.21,.17);for(let x=G.x-G.halfW+.16;x<G.x+G.halfW;x+=.22){rod('green',[x,4.00,z],[x,4.43,z],.027);sphere('gold',x,4.20,z,.045);}}
 for(const x of [G.x-G.halfW,G.x+G.halfW]){box('ivory',x,top,G.z,.17,.21,2*G.halfD);for(let z=G.z-G.halfD+.16;z<G.z+G.halfD;z+=.25)rod('green',[x,4.03,z],[x,4.43,z],.028);}
 const corners=[[G.x-G.halfW-.09,top,G.z-G.halfD-.09],[G.x+G.halfW+.09,top,G.z-G.halfD-.09],[G.x+G.halfW+.09,top,G.z+G.halfD+.09],[G.x-G.halfW-.09,top,G.z+G.halfD+.09]],apex=[G.x,5.50,G.z],pos=[],ind=[];
 for(let i=0;i<4;i++){const base=pos.length/3;pos.push(...corners[i],...corners[(i+1)%4],...apex);ind.push(base,base+2,base+1);rod('roofDark',corners[i],apex,.048);rod('green',corners[i],corners[(i+1)%4],.055);}
 const mesh=new B.Mesh('caseys-meet-gazebo-roof',scene),data=new B.VertexData(),normals=[];data.positions=pos;data.indices=ind;B.VertexData.ComputeNormals(pos,ind,normals);data.normals=normals;data.applyToMesh(mesh);mesh.parent=root;mesh.material=materials.roof;mesh.material.backFaceCulling=false;mesh.isPickable=false;
 cylinder('gold',G.x,5.58,G.z,.050,.19,8);sphere('gold',G.x,5.72,G.z,.085);
 for(const y of [.44,1.10])box('green',16.44,y,G.z,.10,.10,3.93);for(let z=-61.85;z<=-58;z+=.27)rod('green',[16.44,.46,z],[16.44,1.12,z],.028);
 rod('gold',[G.x,4.46,G.z],[G.x,4.09,G.z],.04);sphere('lamp',G.x,3.92,G.z,.17);
 function finishGroups(){
  for(const [key,meshes] of groups){const m=B.Mesh.MergeMeshes(meshes,true,true);if(!m)continue;m.name='meet-'+(parent===root?'venue':'queue')+'-'+key+'-batch';m.parent=parent;m.isPickable=false;m.receiveShadows=true;if(shadows&&key==='dark')shadows.addShadowCaster(m);}groups.clear();
 }
 finishGroups();const ropeRoot=new B.TransformNode('meet-ropes-and-signs',scene);ropeRoot.parent=root;parent=ropeRoot;root.setQueueVisible=shown=>ropeRoot.setEnabled(!!shown);
 for(const q of meetQueues){
  for(const s of [-1,1])for(let i=0;i<5;i++){const p=queuePoint(q,i/4,s*q.halfW);cylinder('stone',p.x,.08,p.z,.14,.16);cylinder('gold',p.x,.20,p.z,.11,.12,10,.72);cylinder('dark',p.x,.64,p.z,.050,.82,10,.86);sphere('gold',p.x,1.09,p.z,.11);
   if(i!==4){const point=t=>{const v=queuePoint(q,(i+t)/4,s*q.halfW);return [v.x,1.00-.16*Math.sin(t*Math.PI),v.z];};for(let j=0;j<7;j++)rod('red',point(j/7),point((j+1)/7),.036);}
  }
  const sx=q.sign.x,sz=q.sign.z;cylinder('stone',sx,.12,sz,.22,.24);cylinder('gold',sx,1.12,sz,.065,1.9,10);
  const t=new B.DynamicTexture('character-queue-'+q.id,{width:512,height:320},scene,true),c=t.getContext();const grad=c.createLinearGradient?.(0,0,512,320);if(grad?.addColorStop){grad.addColorStop(0,'#284b5c');grad.addColorStop(1,'#132c3d');c.fillStyle=grad;}else c.fillStyle='#244959';c.fillRect(0,0,512,320);c.strokeStyle='#d8ba77';c.lineWidth=6;c.strokeRect(8,8,496,304);c.strokeRect(18,18,476,284);
  c.fillStyle='#fff1d1';c.textAlign='center';c.textBaseline='middle';c.font='bold 32px Georgia';c.fillText('RENCONTRE / MEET & GREET',256,58,466);c.font='bold 47px Georgia';c.fillText(q.character.toUpperCase(),256,130,466);c.font='bold 25px sans-serif';c.fillText('CHECK IN WITH CAST MEMBER',256,211,466);c.font='bold 22px sans-serif';c.fillText('ENTER BETWEEN THE ROPES',256,269,466);t.update();
  const mat=new B.StandardMaterial('queue-sign-'+q.id,scene);mat.diffuseTexture=t;mat.emissiveTexture=t;mat.emissiveColor.set(.07,.065,.04);mat.specularColor.set(.05,.05,.05);
  const sign=M.CreatePlane('meet-queue-sign-'+q.id,{width:1.55,height:.98},scene);sign.parent=ropeRoot;sign.position.set(sx,2.48,sz);sign.rotation.y=Math.atan2(q.direction.x,q.direction.z);sign.material=mat;sign.isPickable=false;
  // Small flush brass plaque only, rather than a glowing game marker.
  const f=q.front,mark=box('stone',f.x,.193,f.z,.70,.023,.42,Math.atan2(q.direction.x,q.direction.z));mark.name='meet-queue-front-'+q.id;

 }
 finishGroups();
 root.metadata={authored:true,queues:meetQueues.length,handlerCheckIn:true,parisLocationRefresh:true};return root;
}
