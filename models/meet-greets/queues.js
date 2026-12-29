// Temporary park queues: open entrances/exits, low velvet ropes and character
// attendants. Queue footprints are used by both geometry and movement.
import {boxBlocks,circleBlocks} from '../../park-collision.js?v=2';
const make=(id,x,z0,z1,handler,name,character)=>({id,x,z0,z1,entry:{x,z:z1},front:{x,z:z0},halfW:1.40,handler,name,character});
export const meetQueues=[
 make('mickey',8.4,22.7,28.8,{x:11.0,z:28.5,yaw:0},'Julien','Mickey Mouse'),
 make('minnie',-8.4,22.7,28.8,{x:-11.0,z:28.5,yaw:0},'Lucie','Minnie Mouse'),
 make('donald',-17.3,-60.8,-65.1,{x:-20.25,z:-64.6,yaw:Math.PI},'Mathieu','Donald Duck'),
];
const costumes=['#245362','#784052','#245362'];
export const meetHandlers=meetQueues.map((q,i)=>({id:'handler-'+q.id,meetHandler:true,meetId:q.id,name:q.name,role:q.character+' · Character attendant',x:q.handler.x,z:q.handler.z,yaw:q.handler.yaw,r:.42,range:4.2,inside:true,
 look:{gender:i===1?'female':'male',skin:i===2?'#a96f4f':'#f1c7a5',hair:i===1?'#714b37':'#49322a',hairStyle:i===1?'bun':'side part',eyes:'brown',outfit:costumes[i],outfitStyle:'classic',bottoms:'chinos',trousers:'#283d48',shoes:'boots'},
 greeting:'Bonjour! Welcome to '+q.character+'’s meet-and-greet. I’m your character attendant. I’ll check you in. Follow the golden route markers to the photo spot.',
 directions:'Enter between the two ropes beside the welcome sign and walk to the marked photo point. At the front, select Meet '+q.character+' for a wave, dance or souvenir photo.',
 moreLabel:'Check in for the meet-and-greet',more:'Check in, enter between the ropes, and follow the golden markers to meet '+q.character+'.'}));
export const meetQueueById=id=>meetQueues.find(q=>q.id===id)||null;
export function meetAtFront(id,p){const q=meetQueueById(id);return !!q&&Math.abs(p.x-q.front.x)<1.12&&Math.abs(p.z-q.front.z)<1.38&&(p.y||0)<.2;}
// One local check-in pass is rewarded only after walking the marked lane.
// Direction is derived from each queue's entry/end order (Donald faces south).
export function meetQueueProgress(id,p){
 const q=meetQueueById(id);if(!q||!p||(p.y||0)>.24||Math.abs(p.x-q.x)>q.halfW-.26)return null;
 const progress=(p.z-q.z1)/(q.z0-q.z1);
 if(progress<-.22||progress>1.22)return null;
 return Math.max(0,Math.min(1,progress));
}
export function meetEntryInside(id,p){const n=meetQueueProgress(id,p);return n!==null&&n<=.30;}
export function meetHandlerInRange(id,p){const q=meetQueueById(id);return !!q&&Math.hypot(p.x-q.handler.x,p.z-q.handler.z)<=4.2&&(p.y||0)<.7;}
export const queuePosts=meetQueues.flatMap(q=>[-1,1].flatMap(s=>Array.from({length:4},(_,i)=>({x:q.x+s*q.halfW,z:q.z0+(q.z1-q.z0)*i/3,r:.14}))));
export const queueRails=meetQueues.flatMap(q=>[-1,1].map(s=>({x:q.x+s*q.halfW,z:(q.z0+q.z1)/2,halfW:.045,halfD:Math.abs(q.z1-q.z0)/2})));
export const queueSigns=meetQueues.map(q=>({x:q.x+(q.x>0?-1:1)*1.84,z:q.z1,r:.22}));
export function meetQueueBlocks(x,z,pad=.34){return queueRails.some(b=>boxBlocks(b,x,z,pad))||[...queuePosts,...queueSigns].some(b=>circleBlocks(b,x,z,pad));}
export function buildMeetQueues(scene,shadows){
 const B=BABYLON,M=B.MeshBuilder,V=B.Vector3,Q=B.Quaternion,root=new B.TransformNode('character-meet-queues',scene),materials={},groups=new Map();
 for(const [k,hex] of Object.entries({gold:'#c39b5b',dark:'#244958',red:'#8e384a',cream:'#ead9b7',stone:'#b9ad96',deep:'#193041'})){const m=materials[k]=new B.StandardMaterial('meet-queue-'+k,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(k==='gold'?.32:.07,k==='gold'?.29:.07,k==='gold'?.23:.07);}
 function put(o,k,x,y,z){o.parent=root;o.position.set(x,y,z);o.material=materials[k];o.isPickable=false;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(o);return o;}
 function cylinder(k,x,y,z,r,h,n=10,top=1){return put(M.CreateCylinder('queue-post',{diameterBottom:2*r,diameterTop:2*r*top,height:h,tessellation:n},scene),k,x,y,z);}
 function sphere(k,x,y,z,r){return put(M.CreateSphere('queue-post-top',{diameter:2*r,segments:8},scene),k,x,y,z);}
 function rod(k,a,b,r){const A=new V(...a),D=new V(...b).subtract(A),c=A.add(D.scale(.5)),o=put(M.CreateCylinder('queue-rope',{diameter:2*r,height:D.length(),tessellation:7},scene),k,c.x,c.y,c.z);o.rotationQuaternion=Q.FromUnitVectorsToRef(V.Up(),D.normalize(),new Q());}
 for(const q of meetQueues){
  for(const s of [-1,1]){
   const x=q.x+s*q.halfW;
   for(let i=0;i<4;i++){const z=q.z0+(q.z1-q.z0)*i/3;cylinder('stone',x,.08,z,.14,.16);cylinder('gold',x,.20,z,.11,.12,10,.72);cylinder('dark',x,.64,z,.050,.82,10,.86);sphere('gold',x,1.09,z,.115);
    if(i!==3){const z1=q.z0+(q.z1-q.z0)*(i+1)/3,point=t=>[x,1.00-.19*Math.sin(t*Math.PI),z+(z1-z)*t];for(let j=0;j<9;j++)rod('red',point(j/9),point((j+1)/9),.037);}
   }
  }
  const sx=q.x+(q.x>0?-1:1)*1.84,sz=q.z1;
  cylinder('stone',sx,.12,sz,.22,.24);cylinder('gold',sx,1.12,sz,.065,1.9,10);
  const t=new B.DynamicTexture('character-queue-'+q.id,{width:512,height:320},scene,true),c=t.getContext();const grad=c.createLinearGradient?.(0,0,512,320);if(grad?.addColorStop){grad.addColorStop(0,'#284b5c');grad.addColorStop(1,'#132c3d');c.fillStyle=grad;}else c.fillStyle='#244959';c.fillRect(0,0,512,320);c.strokeStyle='#d8ba77';c.lineWidth=6;c.strokeRect(8,8,496,304);c.strokeRect(18,18,476,284);
  c.fillStyle='#fff1d1';c.textAlign='center';c.textBaseline='middle';c.font='bold 32px Georgia';c.fillText('RENCONTRE / MEET & GREET',256,58,466);c.font='bold 47px Georgia';c.fillText(q.character.toUpperCase(),256,130,466);c.font='bold 25px sans-serif';c.fillText('CHECK IN WITH CAST MEMBER',256,211,466);c.font='bold 22px sans-serif';c.fillText('ENTER BETWEEN THE ROPES',256,269,466);t.update();
  const mat=new B.StandardMaterial('queue-sign-'+q.id,scene);mat.diffuseTexture=t;mat.emissiveTexture=t;mat.emissiveColor.set(.07,.065,.04);mat.specularColor.set(.05,.05,.05);
  const sign=M.CreatePlane('meet-queue-sign-'+q.id,{width:1.55,height:.98},scene);sign.parent=root;sign.position.set(sx,2.48,sz);sign.rotation.y=q.z1>q.z0?Math.PI:0;sign.material=mat;sign.isPickable=false;
  // Flush golden entry, halfway and photo-ready marks are visual guides,
  // never collision obstacles. Small inlaid arrows point toward the actor.
  for(const [key,t,r] of [["entry",0,.41],["mid",.50,.38],["front",1,.69]]){
   const zz=q.z1+(q.z0-q.z1)*t,marker=M.CreateDisc('meet-queue-'+key+'-'+q.id,{radius:r,tessellation:32},scene);
   marker.parent=root;marker.position.set(q.x,.127,zz);marker.rotation.x=Math.PI/2;marker.material=materials.gold;marker.isPickable=false;
   const core=M.CreateDisc('meet-queue-'+key+'-inlay-'+q.id,{radius:r*.78,tessellation:28},scene);core.parent=root;core.position.set(q.x,.131,zz);core.rotation.x=Math.PI/2;core.material=materials.deep;core.isPickable=false;
   const t2=(q.z0-q.z1)>0?1:-1,tip=[q.x,.137,zz+t2*r*.48],a=[q.x-r*.26,.137,zz-t2*r*.09],b=[q.x+r*.26,.137,zz-t2*r*.09];
   rod('cream',[q.x,.138,zz-t2*r*.45],tip,.025);rod('cream',a,tip,.025);rod('cream',b,tip,.025);
  }
 }
 for(const [key,meshes] of groups){const m=B.Mesh.MergeMeshes(meshes,true,true);if(!m)continue;m.name='meet-queue-'+key+'-batch';m.parent=root;m.isPickable=false;m.receiveShadows=true;if(shadows&&key==='dark')shadows.addShadowCaster(m);}
 root.metadata={authored:true,queues:meetQueues.length,handlerCheckIn:true};return root;
}
