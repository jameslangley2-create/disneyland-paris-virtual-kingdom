import {createRun,advanceRun,applyAction,snapshot,previewPhoto,MAX_DURATION_MS} from '../models/jungle-cruise/rules-v2.js';
export function pilot(seed,{shoot=true}={}){
 const run=createRun(seed),events=[];
 for(let t=0;t<=MAX_DURATION_MS&&run.status==='running';t+=50){
  advanceRun(run,t);if(run.status!=='running')break;
  const s=snapshot(run),r=run.plan.rooms[run.roomIndex];
  if(run.t-run.lastDrive>=100){
   let target=0;
   // Steer into supply channels approaching the collection window;
   // at other times use the river centre, avoiding near-centre rocks.
   const ahead=r.props.filter(p=>!run.propContacts.has(p.id)&&p.x-run.x>=-700&&p.x-run.x<=4700);
   const supply=ahead.filter(p=>p.kind!=='rock').sort((a,b)=>a.x-b.x)[0];
   const rock=ahead.filter(p=>p.kind==='rock'&&Math.abs(p.offset)<2000).sort((a,b)=>a.x-b.x)[0];
   if(supply)target=supply.offset;
   else if(rock&&rock.x-run.x<3600)target=(rock.offset>=0?-1:1)*2500;
   const err=target-run.lateral;
   const steer=Math.abs(err)<40?0:Math.round(Math.max(-100,Math.min(100,(err-run.vz*5)/10)));
   const throttle=r.sceneIndex!==0&&r.lap>=1?-(r.lap===2?15:8):0;
   if(steer!==run.steer||throttle!==run.throttle){const e={kind:'drive',t:run.t,steer,throttle};applyAction(run,e);events.push(e);}
  }
  if(shoot&&run.film&&run.t-run.lastPhoto>=400){
   for(const a of s.animals){if(a.captured||a.emerge<.85)continue;const f=previewPhoto(run,a.u,a.v);if(!f.candidate||f.candidate.grade!=='Flawless')continue;
    const e={kind:'photo',t:run.t,u:a.u,v:a.v};applyAction(run,e);events.push(e);break;
   }
  }
 }
 return {run,events,t:run.t,s:snapshot(run)};
}
