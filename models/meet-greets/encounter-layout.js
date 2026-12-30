// Paris-inspired Town Square greetings and Casey's Corner gazebo.
const point=(x,z)=>Object.freeze({x,z});
function make(id,entry,front,handler,name,character,actor,site,sign,halfW=1.55){
 const dx=front.x-entry.x,dz=front.z-entry.z,length=Math.hypot(dx,dz);
 return Object.freeze({id,entry,front,handler,name,character,actor,site,sign,halfW,length,direction:point(dx/length,dz/length),normal:point(-dz/length,dx/length)});
}
export const meetQueues=Object.freeze([
 make('mickey',point(17.6,28.7),point(17.6,22.5),{x:20.70,z:28.65,yaw:0},'Julien','Mickey Mouse',{x:18.45,z:19.95,poseX:16.55,poseZ:19.95,yaw:0,height:3.6,zone:'Town Square',greeting:"Hiya, pal! I'm so glad you're here!"},'town-west',point(15.20,28.7)),
 make('minnie',point(-17.6,28.7),point(-17.6,22.5),{x:-20.70,z:28.65,yaw:0},'Lucie','Minnie Mouse',{x:-18.45,z:19.95,poseX:-16.55,poseZ:19.95,yaw:0,height:3.8,zone:'Town Square',greeting:"Oh, how lovely to meet you! Let's take a picture!"},'town-east',point(-15.20,28.7)),
 make('donald',point(5.65,-58.65),point(12.35,-58.65),{x:5.75,z:-56.35,yaw:-Math.PI/2},'Mathieu','Donald Duck',{x:15.25,z:-59.00,poseX:15.25,poseZ:-60.90,yaw:-Math.PI/2,height:3.35,zone:"Casey's Corner · Central Plaza",greeting:"Well, hello there! Ready for a picture?"},'caseys-gazebo',point(5.70,-61.02),1.50)
]);
export const meetQueueById=id=>meetQueues.find(q=>q.id===id)||null;
export const queuePoint=(q,t,offset=0)=>point(q.entry.x+q.direction.x*q.length*t+q.normal.x*offset,q.entry.z+q.direction.z*q.length*t+q.normal.z*offset);
export function queueLocal(q,p){const dx=p.x-q.entry.x,dz=p.z-q.entry.z;return {along:dx*q.direction.x+dz*q.direction.z,lateral:dx*q.normal.x+dz*q.normal.z};}
export const encounterPads=Object.freeze([{id:'town-west',x:17.6,z:24.2,halfW:4.6,halfD:6.1},{id:'town-east',x:-17.6,z:24.2,halfW:4.6,halfD:6.1},{id:'caseys-gazebo',x:15.10,z:-59.95,halfW:1.65,halfD:2.1}]);
export const gazebo={x:15.10,z:-59.95,halfW:1.65,halfD:2.10,yaw:-Math.PI/2};
export const gazeboPosts=Object.freeze([13.80,16.40].flatMap(x=>[-57.98,-61.92].map(z=>({x,z,r:.16}))));
export const gazeboRear={x:16.44,z:-59.95,halfW:.10,halfD:1.96};
export const townPhotoPosts=Object.freeze([-1,1].flatMap(s=>[{x:s*15.12,z:18.3,r:.14},{x:s*20.12,z:18.3,r:.14}]));
export const townPhotoRails=Object.freeze([-1,1].map(s=>({x:s*17.62,z:18.3,halfW:2.50,halfD:.065})));
