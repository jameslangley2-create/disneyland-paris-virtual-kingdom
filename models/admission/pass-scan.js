// Original free-entry pass presentation; no account or economy data.
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v);};
export const scanDuration=1.45, accessibleScanDuration=.45;
export function planAdmissionApproach(position,posts,blocked){
  const origin={x:position.x,z:position.z};
  const clear=(a,b)=>{
    const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.12));
    for(let i=1;i<=n;i++){const t=i/n;if(blocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false;}
    return true;
  };
  const options=[];
  for(const post of posts){
    for(const side of [-1,1]){
      const target={x:post.x+side*.69,z:post.z+1.00};
      if(Math.abs(target.x)>=6.75)continue;
      const routes=[[target],[{x:origin.x,z:post.z+2.05},{x:target.x,z:post.z+2.05},target],
        [{x:origin.x,z:post.z+5.0},{x:0,z:post.z+5.0},{x:0,z:post.z+2.05},{x:target.x,z:post.z+2.05},target],
        [{x:0,z:origin.z},{x:0,z:post.z+2.05},{x:target.x,z:post.z+2.05},target],
        [{x:origin.x,z:post.z+7.55},{x:0,z:post.z+7.55},{x:0,z:post.z+2.05},{x:target.x,z:post.z+2.05},target]];
      for(const route of routes){let cost=0,prev=origin,valid=true;for(const point of route){if(!clear(prev,point)){valid=false;break;}cost+=Math.hypot(point.x-prev.x,point.z-prev.z);prev=point;}if(valid)options.push({post,side,route,cost});}
    }
  }
  return options.sort((a,b)=>a.cost-b.cost)[0]||null;
}
export function createPassScan(scene,post,side,parts,player,{reduced=false}={}){
  const B=BABYLON,M=B.MeshBuilder,V=B.Vector3;
  const assets=[],materials=[],textures=[];
  const material=(name,hex)=>{const m=new B.StandardMaterial(name,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(.28,.28,.28);materials.push(m);return m;};
  const prop=new B.TransformNode('park-pass-swipe',scene);assets.push(prop);
  const navy=material('park-pass-navy','#172e49'),gold=material('park-pass-brass','#e4bc77');
  const makeBox=(name,w,h,d,x,y,z,mat,parent=prop)=>{const m=M.CreateBox(name,{width:w,height:h,depth:d},scene);m.parent=parent;m.position.set(x,y,z);m.material=mat;m.isPickable=false;return m;};
  makeBox('park-pass-edge',.31,.205,.018,0,0,0,gold);makeBox('park-pass-body',.298,.193,.022,0,0,0,navy);
  function art(name,w,h,draw){const t=new B.DynamicTexture(name,{width:w,height:h},scene,true);textures.push(t);draw(t.getContext());t.update();const m=material(name+'-material','#ffffff');m.emissiveTexture=t;m.disableLighting=true;m.backFaceCulling=false;return m;}
  const face=art('park-pass-art',512,336,c=>{
    c.fillStyle='#152d48';c.fillRect(0,0,512,336);const g=c.createLinearGradient(0,0,512,336);g.addColorStop(0,'#2a5775');g.addColorStop(1,'#13213d');c.fillStyle=g;c.fillRect(10,10,492,316);
    c.strokeStyle='#eac27a';c.lineWidth=5;c.strokeRect(18,18,476,300);c.fillStyle='#ffe1a0';c.textAlign='center';c.font='bold 46px Georgia';c.fillText('PARK PASS',256,79);
    c.font='24px Georgia';c.fillText('VIRTUAL KINGDOM',256,113);c.beginPath();c.moveTo(256,132);c.lineTo(270,170);c.lineTo(311,184);c.lineTo(270,198);c.lineTo(256,239);c.lineTo(242,198);c.lineTo(201,184);c.lineTo(242,170);c.closePath();c.fill();
    c.font='bold 17px system-ui';c.fillText('ENTRÉE • ADMISSION',256,268);c.fillStyle='#f2d18f';for(let i=0;i<17;i++)c.fillRect(178+i*9,284,(i%3===0?5:2),17);
  });
  const plane=(name,width,height,parent,mat)=>{const m=M.CreatePlane(name,{width,height},scene);m.parent=parent;m.material=mat;m.rotation.y=Math.PI;m.isPickable=false;return m;};
  plane('park-pass-front',.292,.187,prop,face).position.z=.015;
  const verified=art('park-pass-verified',256,320,c=>{
    c.fillStyle='#133f35';c.fillRect(0,0,256,320);c.fillStyle='#75e5ab';c.fillRect(0,0,256,52);c.textAlign='center';c.fillStyle='#123f35';c.font='bold 24px system-ui';c.fillText('BIENVENUE',128,35);
    c.strokeStyle='#b7ffd0';c.lineWidth=13;c.beginPath();c.arc(128,144,54,0,Math.PI*2);c.stroke();c.beginPath();c.moveTo(100,145);c.lineTo(121,167);c.lineTo(160,120);c.stroke();c.fillStyle='#e7ffe8';c.font='bold 24px system-ui';c.fillText('PASS ACCEPTÉ',128,242);c.font='18px system-ui';c.fillText('WELCOME!',128,273);
  });
  const screen=plane('park-pass-reader-confirmed',.31,.39,null,verified);assets.push(screen);screen.position.set(post.x,1.765,post.z+.146);screen.setEnabled(false);
  const lampMat=material('park-pass-green','#80ffb2');lampMat.emissiveColor.set(.24,.85,.40);
  const lamp=makeBox('park-pass-green-indicator',.27,.046,.01,post.x,2.035,post.z+.146,lampMat,null);assets.push(lamp);lamp.setEnabled(false);
  function render(t){
    const dur=reduced?accessibleScanDuration:scanDuration,u=clamp(t/dur),confirm=u>=.61;
    screen.setEnabled(confirm);lamp.setEnabled(confirm);
    if(reduced){prop.position.set(post.x,1.77,post.z+.235);prop.rotation.set(0,0,0);return confirm;}
    const reach=ease(u/.30),swipe=ease((u-.30)/.31),withdraw=ease((u-.73)/.27);
    const pickup=new V(player.position.x-side*.17,1.39,player.position.z-.20),reader=new V(post.x-side*.085+side*.17*swipe,1.59+.34*swipe,post.z+.232);
    prop.position.copyFrom(V.Lerp(V.Lerp(pickup,reader,reach),pickup,withdraw));prop.rotation.set(.16*(1-reach),.24*side*(1-reach),-.10*side*(1-reach));
    const amount=reach*(1-withdraw);
    if(!parts.riggedActive&&parts.armPivots?.length&&parts.elbowPivots?.length){
      const i=side>0?1:0,arm=parts.armPivots[i],elbow=parts.elbowPivots[i],wrist=parts.wrists?.[i];arm.rotation.x+=(-1.14-arm.rotation.x)*amount;arm.rotation.z+=((i?1:-1)*.14-arm.rotation.z)*amount;
      elbow.rotation.x+=(-.69-.24*swipe-elbow.rotation.x)*amount;if(wrist)wrist.rotation.set(.02,-side*.25,.12*side);parts.syncPoseJoints?.();
    }
    return confirm;
  }
  return {render,dispose(){for(const a of assets)a.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();}};
}
