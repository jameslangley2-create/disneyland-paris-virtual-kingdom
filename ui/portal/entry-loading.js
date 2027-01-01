// Same art, caption and progress-track template as the Fantasyland transition.
// Only a genuine, user-authorized park entry can start the overlay.
const byId=id=>document.getElementById(id);
export function showEntryLoading(phase,value,detail){
 if(phase!=='entry'&&phase!=='boot')return;
 const node=byId('loading');if(!node)return;
 if(phase==='boot'&&node.classList.contains('hidden'))return;
 const previous=node.classList.contains('hidden')?0:Number(node.dataset.progress||0);
 const progress=Math.max(previous,Math.min(100,Math.max(0,Number(value)||0)));
 node.classList.remove('hidden','done');node.dataset.phase='entry';node.dataset.progress=String(progress);
 node.setAttribute('aria-hidden','false');
 byId('entry-loading-detail').textContent=detail;
 const track=byId('entry-loading-progress');track.setAttribute('aria-valuenow',String(progress));
 track.setAttribute('aria-valuetext',detail);node.style.setProperty('--zone-progress',progress+'%');
}
export function hideEntryLoading(){
 const node=byId('loading');if(!node)return;
 node.classList.add('hidden','done');node.setAttribute('aria-hidden','true');node.dataset.phase='idle';node.dataset.progress='0';
 node.style.setProperty('--zone-progress','0%');byId('entry-loading-progress')?.setAttribute('aria-valuenow','0');
}
export async function entryStage(value,detail){
 showEntryLoading('boot',value,detail);
 // Allow the visible progress bar to paint before each geometry batch.
 // A task fallback handles hidden tabs without inventing progress.
 await new Promise(resolve=>{let settled=false;const done=()=>{if(!settled){settled=true;clearTimeout(timer);resolve();}};const timer=setTimeout(done,100);
 if(!document.hidden)requestAnimationFrame(()=>requestAnimationFrame(done));else setTimeout(done,0);
 });
}
