// A room's first snapshot is history. Only later messages get a bubble.
// Project the interpolated pose from the active scene, including the rooftop.
export function createSpeech(host){
 const layer=document.createElement('div'),live=new Map();
 layer.className='vk-speech';layer.setAttribute('aria-hidden','true');host.append(layer);
 function remove(id){live.get(id)?.node.remove();live.delete(id);}
 function clear(){live.clear();layer.replaceChildren();}
 function sync(fresh,visible){
  for(const id of live.keys())if(!visible.has(id))remove(id);
  for(const m of fresh){
   if(!visible.has(m.senderId)||!m.text)continue;
   remove(m.senderId);
   if(live.size>=5)remove(live.keys().next().value);
   const node=document.createElement('div');
   node.className='vk-bubble'+(m.self?' mine':'');node.textContent=m.text;
   node.hidden=true;layer.append(node);live.set(m.senderId,{node,expires:performance.now()+5500});
  }
 }
 function project(scene,position,scale=1){
  if(!live.size)return;
  const now=performance.now(),B=globalThis.BABYLON,camera=scene?.activeCamera;
  const w=layer.clientWidth,h=layer.clientHeight,used=[];
  for(const [id,{node,expires}] of [...live].reverse()){
   if(now>=expires){remove(id);continue;}
   const pos=position(id);
   if(!pos||!B||!camera||!w||!h){node.hidden=true;continue;}
   const top=new B.Vector3(pos.x,pos.y+3.10*scale,pos.z);
   const point=B.Vector3.Project(top,B.Matrix.IdentityReadOnly,scene.getTransformMatrix(),camera.viewport.toGlobal(w,h));
   if(!(point.z>0&&point.z<1&&point.x>0&&point.x<w&&point.y>0&&point.y<h)){node.hidden=true;continue;}
   node.hidden=false;
   const width=node.offsetWidth,height=node.offsetHeight;
   const x=Math.max(6,Math.min(w-width-6,point.x-width/2));
   let y=point.y-height-12;
   for(const box of used)if(x<box.x+box.width+6&&box.x<x+width+6&&y+height+15>box.y&&y<box.y+box.height+15)y=box.y-height-15;
   if(y<4){node.hidden=true;continue;}
   node.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0)';
   node.style.setProperty('--tail',Math.round(Math.min(width-14,Math.max(14,point.x-x)))+'px');
   used.push({x,y,width,height});
  }
 }
 return {sync,project,clear};
}
