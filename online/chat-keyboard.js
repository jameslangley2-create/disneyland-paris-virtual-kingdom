// Mobile OS keyboards can resize only the visual viewport, resize the
// layout viewport, or overlay fullscreen without reporting either. Anchor
// the existing composer to the actual visible rectangle, never the canvas.
const finite=(v,d=0)=>Number.isFinite(v)?v:d;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));

export function visibleChatRect(rect,{width,height,viewport,keyboard}={}){
 const w=Math.max(0,finite(width,rect.right)),h=Math.max(0,finite(height,rect.bottom));
 const vt=finite(viewport?.offsetTop),vl=finite(viewport?.offsetLeft);
 const vw=Math.max(0,finite(viewport?.width,w)),vh=Math.max(0,finite(viewport?.height,h));
 let top=Math.max(rect.top,0,vt),left=Math.max(rect.left,0,vl);
 let right=Math.min(rect.right,w,vl+vw),bottom=Math.min(rect.bottom,h,vt+vh);
 // Available on some Chromium installations. Do not request overlay mode;
 // only use geometry the browser already exposes.
 const keyboardTop=finite(keyboard?.top,NaN),keyboardLeft=finite(keyboard?.left,0),keyboardRight=finite(keyboard?.right,w);
 if(finite(keyboard?.height)>0&&Number.isFinite(keyboardTop)&&keyboardLeft<right&&keyboardRight>left&&keyboardTop>=top){
  bottom=Math.min(bottom,keyboardTop);
 }
 top=clamp(top,rect.top,rect.bottom);left=clamp(left,rect.left,rect.right);
 bottom=clamp(bottom,top,rect.bottom);right=clamp(right,left,rect.right);
 return {top:top-rect.top,left:left-rect.left,bottom:rect.bottom-bottom,width:right-left,height:bottom-top};
}
const touchLayout=()=>!!(window.matchMedia?.('(pointer: coarse)')?.matches||
 (navigator.maxTouchPoints>0&&(/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)||window.matchMedia?.('(max-width: 900px)')?.matches)));

export function createChatKeyboard({wrapper,composer,input,send,done,onDismiss=()=>{}}){
 const viewport=window.visualViewport;
 let virtual;try{virtual=navigator.virtualKeyboard;}catch{}
 let frame=0,timer=0,destroyed=false,armed=false,measured=false,editing=false,signature='',baseline=null;
 const size=()=>({width:window.innerWidth||document.documentElement.clientWidth,height:window.innerHeight||document.documentElement.clientHeight});
 const inComposer=()=>[input,send,done].includes(document.activeElement);
 const read=()=>{const rect=wrapper.getBoundingClientRect(),dims=size();let keyboard;try{keyboard=virtual?.boundingRect;}catch{}return {rect,dims,visible:visibleChatRect(rect,{...dims,viewport,keyboard}),keyboard};};
 const cancelDismiss=()=>{clearTimeout(timer);timer=0;};
 function clearStyle(){
  if(!editing&&!signature)return;
  editing=false;signature='';
  wrapper.classList.remove('vk-chat-editing');delete wrapper.dataset.chatAnchor;delete wrapper.dataset.chatShort;
  for(const key of ['top','left','bottom','width','height','safe-height','keyboard-inset'])wrapper.style.removeProperty('--vk-chat-'+key);
  done.hidden=true;
 }
 function reset(){cancelDismiss();armed=measured=false;clearStyle();}
 function write(v,kind,nested){
  // Fallback position is deliberately conservative for fullscreen WebViews
  // that expose no keyboard dimensions even after a successful focus.
  const safeHeight=kind==='fallback'?Math.min(v.height,Math.max(120,Math.round(v.height*.43))):v.height;
  const lift=kind==='fallback'&&nested?Math.max(v.bottom,v.bottom+v.height-safeHeight):v.bottom;
  const values={top:v.top,left:v.left,bottom:v.bottom,width:v.width,height:v.height,'safe-height':safeHeight,'keyboard-inset':lift};
  const short=safeHeight<235;
  const next=JSON.stringify([kind,short,...Object.values(values).map(Math.round)]);
  if(signature===next)return;signature=next;editing=true;
  wrapper.classList.add('vk-chat-editing');wrapper.dataset.chatAnchor=kind;wrapper.dataset.chatShort=String(short);
  for(const [key,val] of Object.entries(values))wrapper.style.setProperty('--vk-chat-'+key,Math.round(val)+'px');
  done.hidden=false;
 }
 function refresh(){
  frame=0;if(destroyed)return;
  const {rect,dims,visible,keyboard}=read();
  if(!touchLayout()||wrapper.hidden||!composer.getClientRects().length||!inComposer()||rect.width<=0||rect.height<=0){
   reset();baseline=dims;return;
  }
  const orientationChange=baseline&&Math.abs(dims.width-baseline.width)>40;
  if(!baseline||orientationChange){baseline=dims;cancelDismiss();measured=false;armed=true;}
  const sameWidth=Math.abs(dims.width-baseline.width)<40;
  const threshold=Math.min(90,Math.max(48,rect.height*.15));
  const layoutReduction=sameWidth&&baseline.height-dims.height>threshold;
  const obscured=rect.height-visible.height>threshold;
  const keyboardGeometry=finite(keyboard?.height)>threshold&&visible.bottom>0;
  const showing=layoutReduction||obscured||keyboardGeometry;
  if(showing){cancelDismiss();armed=measured=true;write(visible,'measured',composer.parentNode!==wrapper);return;}
  if(measured&&!orientationChange){
   // On Android the keyboard can dismiss while focus survives. Wait out the
   // resize animation before ending the editing session. No page scroll.
   measured=false;armed=false;clearStyle();
   if(!timer)timer=setTimeout(()=>{
    timer=0;if(destroyed||armed||!inComposer())return;
    const next=read(),same=Math.abs(next.dims.width-dims.width)<40&&Math.abs(next.dims.height-dims.height)<24;
    const stillClosed=next.rect.height-next.visible.height<threshold&&finite(next.keyboard?.height)<threshold;
    if(same&&stillClosed){input.blur();send.blur();done.blur();onDismiss();}
   },180);
   return;
  }
  if(armed){write(visible,'fallback',composer.parentNode!==wrapper);return;}
  clearStyle();
 }
 function schedule(){if(destroyed||frame)return;frame=requestAnimationFrame(refresh);}
 function arm(){if(!touchLayout())return;cancelDismiss();armed=true;if(!baseline)baseline=size();schedule();}
 function blur(){schedule();}
 function preventFocusLoss(e){if(editing&&document.activeElement===input)e.preventDefault();}
 // Send remains the same real form submit button. Avoid moving it underneath
 // a pointer between down/up when a mobile tap would otherwise blur the input.
 input.addEventListener('focus',arm);input.addEventListener('pointerdown',arm);input.addEventListener('blur',blur);
 send.addEventListener('pointerdown',preventFocusLoss);done.addEventListener('pointerdown',preventFocusLoss);
 send.addEventListener('blur',blur);done.addEventListener('blur',blur);
 const listeners=[[viewport,'resize'],[viewport,'scroll'],[window,'resize'],[window,'orientationchange'],[document,'fullscreenchange'],[document,'webkitfullscreenchange'],[virtual,'geometrychange']];
 for(const [target,event] of listeners)target?.addEventListener?.(event,schedule,{passive:true});
 baseline=size();
 return {schedule,reset,isEditing:()=>editing,isMobileFocused:()=>touchLayout()&&inComposer()&&!wrapper.hidden,dispose(){
  destroyed=true;if(frame)cancelAnimationFrame(frame);reset();
  input.removeEventListener('focus',arm);input.removeEventListener('pointerdown',arm);input.removeEventListener('blur',blur);
  send.removeEventListener('pointerdown',preventFocusLoss);done.removeEventListener('pointerdown',preventFocusLoss);
  send.removeEventListener('blur',blur);done.removeEventListener('blur',blur);
  for(const [target,event] of listeners)target?.removeEventListener?.(event,schedule);
 }};
}
