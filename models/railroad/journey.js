// Data-driven, cancellable rail transport lifecycle. Destination scenery is
// activated by an injected zone adapter, not by inventing coordinates or a
// server-side room. The origin remains the real player position until the
// destination has loaded and its arrival is validated.
import {railroadRoute,railroadStation} from './routes.js?v=station-immersion1';
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
export function railroadTravelFrame(route,time,reduced=false){
 const duration=reduced?2.3:route.travelSeconds,t=Math.max(0,Number(time)||0);
 const fadeStart=reduced?1.1:route.fadeStart,tunnelStart=reduced?.75:route.tunnelStart;
 const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
 return {time:t,duration,stage:t>=duration?'loading':t>=tunnelStart?'tunnel':t<1.05?'boarding':'departing',
  progress:clamp(t/duration),fade:ease((t-fadeStart)/(duration-fadeStart)),done:t>=duration,reduced:!!reduced};
}
export function createRailroadJourney({
 getZone,canDepart,snapshotOrigin,prepareRide,activateZone,validateArrival,placeArrival,restoreOrigin,
 onState=()=>{},onFinish=()=>{},onError=()=>{},paint=()=>Promise.resolve(),reduceMotion=()=>false
}={}){
 for(const [name,fn] of Object.entries({getZone,canDepart,snapshotOrigin,prepareRide,activateZone,validateArrival,placeArrival,restoreOrigin}))if(typeof fn!=='function')throw Error('railroad_missing_'+name);
 let session=null,sequence=0,disposed=false;
 const safe=(fn,...args)=>{try{return fn(...args);}catch(error){console.warn('Railroad hook',error);}};
 function setPhase(run,phase,message=''){if(session!==run)return;run.phase=phase;run.message=message;safe(onState,state());}
 function state(){if(!session)return {active:false,phase:'idle',route:null,elapsed:0,cancelRequested:false,message:''};const {route,phase,elapsed,cancelRequested,message}=session;return {active:true,route,phase,elapsed,cancelRequested,message};}
 function cleanupRide(run){const ride=run.ride;run.ride=null;if(ride)safe(()=>ride.dispose());}
 function finish(run,result){if(session!==run)return;cleanupRide(run);session=null;safe(onState,state());safe(onFinish,result);}
 // Roll back against the *actual* active zone, never expose coordinates in
 // an unloaded district. If reactivation itself fails (e.g. context loss),
 // the adapter restores a safe arrival in whichever zone really exists.
 async function rollback(run,error){
  if(session!==run||run.rollingBack)return;run.rollingBack=true;cleanupRide(run);
  const origin=railroadStation(run.route.from),reason=run.cancelRequested?'cancelled':'failed';
  setPhase(run,'returning',reason==='cancelled'?'Returning to departure station…':'Returning to a safe station…');
  try{if(getZone()!==origin.zone)await activateZone(origin.zone,{route:run.route,reason:'rollback'});}catch(rollbackError){safe(onError,rollbackError);}
  if(session!==run)return;
  try{await restoreOrigin(run.origin,getZone(),origin);}catch(restoreError){safe(onError,restoreError);}
  if(error&&reason!=='cancelled')safe(onError,error);
  finish(run,{status:reason,route:run.route,zone:getZone(),restored:getZone()===origin.zone,error});
 }
 async function transfer(run){
  if(session!==run||run.transferring)return;run.transferring=true;
  cleanupRide(run);setPhase(run,'loading','Preparing your next land…');
  const target=railroadStation(run.route.to);
  try{await paint();if(session!==run)return;
   if(run.cancelRequested)return rollback(run);
   const activated=await activateZone(target.zone,{route:run.route,reason:'arrival'});
   if(session!==run)return;
   if(run.cancelRequested)return rollback(run);
   if(activated===false||getZone()!==target.zone)throw Error('Railroad destination was not loaded');
   if(!await validateArrival(target))throw Error('Railroad arrival is unavailable');
   if(session!==run||run.cancelRequested)return rollback(run);
   // Arrival is the single commit point, only after the destination owns its
   // resources. No economy/inventory calls exist in this transport module.
   setPhase(run,'arriving','Arrived at '+target.name);
   await placeArrival(target,run.origin);
   if(session!==run)return;
   await paint();finish(run,{status:'arrived',route:run.route,zone:target.zone,station:target});
  }catch(error){await rollback(run,error);}
 }
 async function start(from,to){
  const route=railroadRoute(from,to);
  if(disposed||session||!route)return false;
  let origin;try{if(getZone()!==route.fromZone||!canDepart(railroadStation(from),route))return false;origin=snapshotOrigin();}catch(error){safe(onError,error);return false;}
  const run={id:++sequence,route,origin,reduced:!!reduceMotion(),phase:'preparing',elapsed:0,cancelRequested:false,message:'',ride:null,transferring:false,rollingBack:false};
  session=run;setPhase(run,'preparing','Preparing your carriage…');
  try{await paint();if(session!==run)return false;
   const ride=await prepareRide(route,{reducedMotion:run.reduced,isCancelled:()=>session!==run||run.cancelRequested});
   if(session!==run||run.cancelRequested){safe(()=>ride?.dispose());if(session===run)await rollback(run);return false;}
   run.ride=ride;if(!ride||typeof ride.update!=='function'||typeof ride.dispose!=='function'||typeof ride.render!=='function')throw Error('Railroad carriage unavailable');
   setPhase(run,'riding','All aboard');return true;
  }catch(error){if(session===run)await rollback(run,error);return false;}
 }
 function tick(dt,{render=true}={}){
  const run=session;if(!run||run.phase!=='riding'||!run.ride)return null;
  try{run.elapsed+=Math.min(.12,Math.max(0,Number(dt)||0));const frame=railroadTravelFrame(run.route,run.elapsed,run.reduced);
   run.ride.update(frame);if(render)run.ride.render();if(frame.done)void transfer(run);return frame;
  }catch(error){void rollback(run,error);return null;}
 }
 function cancel(){
  const run=session;if(!run||run.phase==='arriving'||run.cancelRequested)return false;
  run.cancelRequested=true;
  if(run.phase==='loading'){setPhase(run,'loading','Returning after the land transition…');return true;}
  void rollback(run);return true;
 }
 function dispose(){disposed=true;cancel();}
 return {start,tick,cancel,dispose,get active(){return !!session;},get state(){return state();},get ride(){return session?.ride||null;}};
}
