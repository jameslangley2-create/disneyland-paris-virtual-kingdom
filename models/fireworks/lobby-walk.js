// Local avatar and movement controller for the real Fireworks rooftop.
// The park scene remains paused while this isolated VMK room is open.
import {createExplorer} from '../../avatar.js?v=portrait-quality-0051';
import {rooftopDeck,rooftopMosaic,rooftopSpawn,rooftopStairs,rooftopFloor,rooftopBlocked,rooftopPath,nearRooftopDoor} from './lobby-layout.js?v=walk1';
const basicAvatar={face:'oval',eyes:'hazel',name:'Park Guest',gender:'male',skin:'#f1c7a5',hair:'#503a32',outfit:'#385b78',trousers:'#303b4a',hairStyle:'classic',outfitStyle:'varsity',hat:'none',glasses:'none',beard:'none',bottoms:'jeans',shoes:'trainers'};
export function createRooftopWalker({scene,engine,camera,canvas,avatarFactory,appearance,start,onDoor=()=>{},canWalk=()=>true,onMoving=()=>{},blocksPeer=()=>false}){
 const B=globalThis.BABYLON,V=B.Vector3,actor=new B.TransformNode('fireworks-rooftop-player',scene),spawn=start&&!rooftopBlocked(start.x,start.z)?start:rooftopSpawn;
 actor.position.set(spawn.x,rooftopFloor(spawn.x,spawn.z),spawn.z);actor.scaling.setAll(.73);actor.rotation.y=Math.PI;
 let parts;
 try{parts=avatarFactory?avatarFactory(scene,actor):createExplorer(scene,actor,{...basicAvatar,...appearance});if(!parts?.root)throw Error('Avatar unavailable');parts.apply?.({...basicAvatar,...appearance});}
 catch(error){console.warn('Rooftop avatar fallback',error);for(const m of actor.getChildren())m.dispose(false,true);parts=createExplorer(scene,actor,{...basicAvatar,...appearance},true);}
 actor.metadata={rooftopAvatar:true};
 // An inexpensive, scene-scoped contact patch keeps the guest planted on
 // the flagstones even on devices which disable dynamic shadows.
 const contact=B.MeshBuilder.CreateDisc('rooftop-player-contact',{radius:.43,tessellation:30},scene);contact.rotation.x=Math.PI/2;contact.position.set(actor.position.x,actor.position.y+.007,actor.position.z);contact.scaling.set(1,.7,1);contact.isPickable=false;
 const cm=new B.StandardMaterial('rooftop-player-contact-mat',scene);cm.diffuseColor.set(.05,.045,.10);cm.specularColor.set(0,0,0);cm.alpha=.22;cm.disableLighting=true;cm.backFaceCulling=false;contact.material=cm;
 const marker=B.MeshBuilder.CreateTorus('rooftop-tap-target',{diameter:.57,thickness:.031,tessellation:32},scene),markMat=new B.StandardMaterial('rooftop-tap-target-mat',scene);markMat.diffuseColor.set(.91,.66,.29);markMat.emissiveColor.set(.52,.33,.07);markMat.disableLighting=true;marker.material=markMat;marker.isPickable=false;marker.setEnabled(false);
 let route=[],keys=new Set(),frame=0,last=0,lastRender=0,lastPeerRender=0,disposed=false,doorId=null,moving=false,joystick={x:0,z:0};
 const motionKeys=new Set(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift']);
 const position=()=>({x:actor.position.x,z:actor.position.z});
 function checkDoor(){const d=nearRooftopDoor(actor.position.x,actor.position.z);if((d?.id??null)!==doorId){doorId=d?.id??null;onDoor(d??null);}}
 function render(){if(!disposed)scene.render();}
 // The main park loop also runs while this separate scene is visible.
 // Idle guests need a redraw for incoming remote movement; when the local
 // walker is already rendering, avoid a duplicate frame.
 function renderPeers(force=false){const t=performance.now();if(!disposed&&!frame&&(force||t-lastPeerRender>45)){render();lastPeerRender=t;}}
 function stepClear(x,z){if(rooftopBlocked(x,z))return false;
  const p=actor.position;
  return !blocksPeer({x:p.x,y:rooftopFloor(p.x,p.z),z:p.z},{x,y:rooftopFloor(x,z),z});
 }
 function stop(){route=[];keys.clear();joystick={x:0,z:0};cancelAnimationFrame(frame);frame=0;last=0;marker.setEnabled(false);if(moving){moving=false;onMoving(false);}parts.updatePose?.(.04,0,false,false,0,null);render();}
 function startLoop(){if(!frame&&!disposed&&canWalk()){last=performance.now();lastRender=0;frame=requestAnimationFrame(tick);}}
 function goTo(x,z){if(disposed||!canWalk())return false;const result=rooftopPath(position(),{x,z});if(!result?.length)return false;
  keys.clear();joystick={x:0,z:0};route=result;const p=route.at(-1);marker.position.set(p.x,rooftopFloor(p.x,p.z)+.039,p.z);marker.setEnabled(true);startLoop();return true;
 }
 function direction(){
  let f=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0)+joystick.z;
  let r=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0)+joystick.x;
  const length=Math.hypot(f,r);if(length<.03)return null;
  if(length>1){f/=length;r/=length;}
  const F=camera.getDirection(B.Axis.Z),R=camera.getDirection(B.Axis.X);F.y=0;R.y=0;F.normalize();R.normalize();
  return {x:F.x*f+R.x*r,z:F.z*f+R.z*r};
 }
 function tick(now){
  frame=0;if(disposed||!canWalk()){stop();return;}
  const dt=Math.min(.12,Math.max(.001,(now-last)/1000));last=now;
  const prev=position(),direct=direction();let dx=0,dz=0,run=keys.has('shift');
  if(direct){route=[];marker.setEnabled(false);dx=direct.x;dz=direct.z;}
  else if(route.length){let goal=route[0],distance=Math.hypot(goal.x-prev.x,goal.z-prev.z);
   while(distance<.004&&route.length){route.shift();goal=route[0];distance=goal?Math.hypot(goal.x-prev.x,goal.z-prev.z):0;}
   if(goal&&distance>0){dx=(goal.x-prev.x)/distance;dz=(goal.z-prev.z)/distance;}
  }
  let speed=run?4.9:3.45;const maxDist=speed*dt;
  if(route.length&&!direct){const g=route[0],d=Math.hypot(g.x-prev.x,g.z-prev.z);if(d<maxDist){speed=d/dt;}}
  // Substep long frames so a slow mobile device never tunnels through rails
  // and retain exact path waypoints rather than cutting across tight corners.
  const travel=speed*dt,steps=Math.max(1,Math.ceil(travel/.07)),stride=travel/steps;
  for(let i=0;i<steps;i++){
   const X=actor.position.x+dx*stride,Z=actor.position.z+dz*stride;
   if(stepClear(X,Z)){actor.position.x=X;actor.position.z=Z;}
   else if(direct){if(stepClear(X,actor.position.z))actor.position.x=X;if(stepClear(actor.position.x,Z))actor.position.z=Z;}
   else if(!rooftopBlocked(X,Z)){
    // A transient guest occupies a valid waypoint. Stop the click route
    // instead of tunnelling or endlessly recalculating the same static path.
    route=[];break;
   }else {route=rooftopPath(position(),route.at(-1)||position())||[];break;}
  }
  const actual=Math.hypot(actor.position.x-prev.x,actor.position.z-prev.z)/dt;
  actor.position.y=rooftopFloor(actor.position.x,actor.position.z);contact.position.set(actor.position.x,actor.position.y+.007,actor.position.z);
  let turn=0;if(actual>.015){const target=Math.atan2(actor.position.x-prev.x,actor.position.z-prev.z),delta=Math.atan2(Math.sin(target-actor.rotation.y),Math.cos(target-actor.rotation.y));actor.rotation.y+=Math.sign(delta)*Math.min(Math.abs(delta),dt*13);turn=Math.max(-1,Math.min(1,delta));}
  parts.updatePose?.(dt,actual,run,false,turn,null);checkDoor();
  const active=!!direct||route.length>0;if(active!==moving){moving=active;onMoving(active);}
  if(!active)marker.setEnabled(false);
  if(now-lastRender>30||!active){render();lastRender=now;}
  if(active)frame=requestAnimationFrame(tick);
 }
 function pointer(e){
  if(disposed||!canWalk()||e.button>0)return;
  const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;e.preventDefault();
  const w=engine.getRenderWidth(),h=engine.getRenderHeight(),x=(e.clientX-rect.left)*w/rect.width,y=(e.clientY-rect.top)*h/rect.height,world=B.Matrix.Identity();
  // Clicking another guest should select them, not walk through to the
  // floor beneath their body. Babylon's existing pick action handles the UI.
  const peer=scene.pick?.(x,y,m=>{let n=m;while(n){if(n.metadata?.remoteAvatar===true)return true;n=n.parent;}return false;});
  if(peer?.hit){stop();return;}
  // Unproject the fixed camera instead of using an invisible giant plane.
  // Match the actual stepped floor and detect clicks on the door faces.
  const a=V.Unproject(new V(x,y,0),w,h,world,scene.getViewMatrix(),scene.getProjectionMatrix()),b=V.Unproject(new V(x,y,1),w,h,world,scene.getViewMatrix(),scene.getProjectionMatrix()),D=b.subtract(a).normalize();
  const hits=[];
  for(const stair of rooftopStairs){if(Math.abs(D.z)>.00001){const t=(stair.doorZ-a.z)/D.z,p=a.add(D.scale(t));
   if(t>0&&Math.abs(p.x-stair.x)<stair.w*.65&&p.y>=stair.landing-.12&&p.y<=stair.landing+2.4)hits.push({t,x:stair.goal.x,z:stair.goal.z,door:true});
  }}
  const levels=[rooftopDeck.y,rooftopMosaic.y];
  for(const st of rooftopStairs){levels.push(st.landing+.12);for(let i=1;i<=st.steps;i++)levels.push(.58+(st.landing-.58)*i/st.steps+.072);}
  for(const level of levels){if(Math.abs(D.y)<.00001)continue;const t=(level-a.y)/D.y;if(t<0)continue;
   const p=a.add(D.scale(t));if(!rooftopBlocked(p.x,p.z)&&Math.abs(rooftopFloor(p.x,p.z)-level)<.025)hits.push({t,x:p.x,z:p.z});
  }
  hits.sort((a,b)=>a.t-b.t);if(hits.length)goTo(hits[0].x,hits[0].z);
 }
 function keydown(e){const k=e.key.toLowerCase();if(!motionKeys.has(k)||!canWalk()||e.target?.matches?.('input,textarea,[contenteditable]'))return;e.preventDefault();e.stopPropagation();if(k!=='shift')route=[];keys.add(k);startLoop();}
 function keyup(e){keys.delete(e.key.toLowerCase());}
 function visibility(){if(document.hidden)stop();}
 function setJoystick(x,z){if(!canWalk())return;joystick={x:Math.max(-1,Math.min(1,x)),z:Math.max(-1,Math.min(1,z))};if(Math.hypot(x,z)>.03){route=[];startLoop();}}
 canvas.addEventListener('pointerdown',pointer,{passive:false});document.addEventListener('keydown',keydown,true);document.addEventListener('keyup',keyup,true);window.addEventListener('blur',stop);document.addEventListener('visibilitychange',visibility);
 checkDoor();render();
 function moveArrival({x,y,z}){
  if(disposed||moving||route.length||rooftopBlocked(x,z))return;
  actor.position.set(x,y,z);contact.position.set(x,y+.007,z);checkDoor();renderPeers(true);
 }
 return {actor,goTo,stop,setJoystick,position,renderPeers,blocksArrival:rooftopBlocked,moveArrival,dispose(){if(disposed)return;stop();disposed=true;canvas.removeEventListener('pointerdown',pointer);document.removeEventListener('keydown',keydown,true);document.removeEventListener('keyup',keyup,true);window.removeEventListener('blur',stop);document.removeEventListener('visibilitychange',visibility);actor.dispose(false,true);contact.dispose();marker.dispose();}};
}
