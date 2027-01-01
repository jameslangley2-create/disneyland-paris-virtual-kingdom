// Each milestone corresponds to real work, not a countdown. The frame yield
// lets the mobile browser paint progress before a synchronous geometry batch.
const byId=id=>document.getElementById(id);
export function showEntryLoading(phase,value,detail){
 const node=byId('loading');if(!node)return;
 node.classList.remove('done');node.dataset.phase=phase;
 node.setAttribute('aria-hidden','false');
 byId('entry-loading-detail').textContent=detail;
 const track=byId('entry-loading-progress');track.value=value;
 track.setAttribute('aria-valuetext',detail);
}
export function hideEntryLoading(){
 const node=byId('loading');if(!node)return;
 node.classList.add('done');node.setAttribute('aria-hidden','true');node.dataset.phase='idle';
}
export async function entryStage(value,detail){
 showEntryLoading('boot',value,detail);
 // rAF may pause in a hidden tab. A task fallback allows background bootstrap.
 await new Promise(resolve=>{let settled=false;const done=()=>{if(!settled){settled=true;clearTimeout(timer);resolve();}};const timer=setTimeout(done,100);
 if(!document.hidden)requestAnimationFrame(()=>requestAnimationFrame(done));
 else setTimeout(done,0);
 });
}
