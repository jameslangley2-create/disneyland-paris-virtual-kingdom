import {FACE_PRESET_IDS,FACE_PRESET_LABELS,normalizeFacePreset} from '../models/guest/face-presets.js?v=premium-avatar-0051';
// A real select retains the existing creator/save flow. The visible control
// cycles through complete, labelled authored faces; only deliberate user changes reset hidden cosmetic modifiers.
export function createFacePresetPicker(select){
 if(!select||select.tagName!=='SELECT')throw new TypeError('Face preset select missing');
 const root=select.parentElement,previous=root.querySelector('[data-face-step="-1"]'),next=root.querySelector('[data-face-step="1"]'),label=root.querySelector('[data-face-name]'),counter=root.querySelector('[data-face-count]'),dots=root.querySelector('[data-face-dots]');
 if(!previous||!next||!label||!counter||!dots)throw new Error('Face preset controls missing');
 const sync=()=>{
  const id=normalizeFacePreset(select.value),i=FACE_PRESET_IDS.indexOf(id);
  if(select.value!==id)select.value=id;
  label.textContent=FACE_PRESET_LABELS[id];counter.textContent=`${i+1} of ${FACE_PRESET_IDS.length}`;
  for(const [n,dot] of [...dots.children].entries())dot.classList.toggle('active',n===i);
  root.dataset.face=id;
  previous.title=`Previous face: ${FACE_PRESET_LABELS[FACE_PRESET_IDS[(i-1+FACE_PRESET_IDS.length)%FACE_PRESET_IDS.length]]}`;
  next.title=`Next face: ${FACE_PRESET_LABELS[FACE_PRESET_IDS[(i+1)%FACE_PRESET_IDS.length]]}`;
  return id;
 };
 const set=id=>{id=normalizeFacePreset(id);if(select.value!==id){select.value=id;select.dispatchEvent(new Event('change',{bubbles:true}));}sync();};
 const step=amount=>{const current=FACE_PRESET_IDS.indexOf(normalizeFacePreset(select.value));set(FACE_PRESET_IDS[(current+amount+FACE_PRESET_IDS.length)%FACE_PRESET_IDS.length]);};
 dots.replaceChildren(...FACE_PRESET_IDS.map(()=>document.createElement('span')));
 previous.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));
 root.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey)return;const move=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;if(move){e.preventDefault();e.stopPropagation();step(move);}else if(e.key==='Home'||e.key==='End'){e.preventDefault();e.stopPropagation();set(e.key==='Home'?FACE_PRESET_IDS[0]:FACE_PRESET_IDS.at(-1));}});
 select.addEventListener('change',sync);sync();return{sync,step,set};
}
