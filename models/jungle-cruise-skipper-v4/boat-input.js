// One captured pointer steers the boat; photography is independently captured
// by the canvas. Quantized axes match the authoritative control event format.
export function bindBoatJoystick(stick, {signal,enabled=()=>true}={}){
 const thumb=stick.querySelector(".boat-joystick-thumb");
 let id=null,steer=0,pace=0;
 const listen=(el,name,fn)=>el.addEventListener(name,fn,{signal});
 function display(x=0,y=0){thumb.style.transform=`translate(${x}px,${y}px)`;stick.classList.toggle("is-held",id!==null);}
 function reset(){
  const held=id;id=null;steer=0;pace=0;display();
  if(held!==null&&stick.hasPointerCapture?.(held))try{stick.releasePointerCapture(held);}catch{}
 }
 function axis(v,old){return Math.abs(v)>=(old ? .20 : .32)?Math.sign(v):0;}
 function move(event){
  const r=stick.getBoundingClientRect(),radius=Math.max(1,Math.min(r.width,r.height)*.31);
  let x=(event.clientX-(r.left+r.width/2))/radius,y=(event.clientY-(r.top+r.height/2))/radius;
  const len=Math.hypot(x,y);if(len>1){x/=len;y/=len;}
  steer=axis(x,steer);pace=-axis(y,-pace);display(x*radius,y*radius);
 }
 listen(stick,"pointerdown",event=>{
  if(!enabled()||id!==null||event.button!==0)return;
  event.preventDefault();event.stopPropagation();id=event.pointerId;
  try{stick.setPointerCapture(event.pointerId);}catch{}
  move(event);
 });
 listen(stick,"pointermove",event=>{if(event.pointerId!==id)return;event.preventDefault();if(!enabled()){reset();return;}move(event);});
 const clear=event=>{if(event.pointerId===id)reset();};
 // Window fallback covers capture failures and releases outside the joystick.
 listen(window,"pointerup",clear);listen(window,"pointercancel",clear);
 listen(stick,"lostpointercapture",clear);
 listen(window,"blur",reset);
 signal?.addEventListener("abort",reset,{once:true});
 return {reset,read(){return {steer,pace};},owns(pointerId){return pointerId===id;}};
}
