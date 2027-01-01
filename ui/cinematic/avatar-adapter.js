// Drives whichever avatar is currently on the player. The live park uses
// the stylised guest rig; a later concept-explorer overlay still exposes
// updatePose / wave / arm pivots on the same parts object.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));

export function createAvatarAdapter(world){
  const parts=()=>world?.avatarParts;
  const player=()=>world?.player;

  function pose(dt,speed=0,running=false,airborne=false,turn=0){
    const avatar=parts();
    if(avatar?.updatePose)avatar.updatePose(dt,speed,running,airborne,turn,null);
    else if(avatar?.legPivots){
      avatar.phase=(avatar.phase||0)+speed*dt*1.5;
      const step=Math.sin(avatar.phase)*Math.min(.55,speed*.07);
      avatar.legPivots.forEach((leg,i)=>{if(leg)leg.rotation.x=i?step:-step;});
      avatar.armPivots?.forEach((arm,i)=>{if(arm)arm.rotation.x=i?-step:step;});
    }
  }

  function setVisible(visible){
    const avatar=parts(),root=avatar?.root,node=player();
    if(root)root.setEnabled(!!visible);
    if(node)node.setEnabled(true);
    for(const mesh of avatar?.meshes||[])mesh.visibility=visible?1:0;
    for(const mesh of node?.getChildMeshes?.()||[])mesh.visibility=visible?1:0;
  }

  function place(x,y,z,yaw){
    const node=player();
    if(!node)return;
    node.position.set(x,y,z);
    if(Number.isFinite(yaw))node.rotation.y=yaw;
  }

  function cheer(amount){
    const avatar=parts(),lift=clamp(amount,0,1);
    if(!avatar||lift<=0)return;
    const arms=avatar.armPivots||[];
    const elbows=avatar.elbowPivots||[];
    for(let i=0;i<arms.length;i++){
      const arm=arms[i];if(!arm)continue;
      const side=i?1:-1;
      arm.rotation.x=-2.35*lift;
      arm.rotation.z=side*(.18+.55*lift);
      arm.rotation.y=side*.12*lift;
      if(elbows[i])elbows[i].rotation.x=-.18*lift;
    }
    if(avatar.torsoRig)avatar.torsoRig.rotation.x=-.08*lift;
    if(avatar.head)avatar.head.rotation.x=-.12*lift;
    if(avatar.root)avatar.root.position.y+=.04*lift;
  }

  function wave(){parts()?.wave?.();}

  return {pose,setVisible,place,cheer,wave,parts,player};
}
