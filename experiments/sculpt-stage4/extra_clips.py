"""Add gameplay-ready in-place jump, dance and photo pose clips."""
from pathlib import Path
import bpy,math
from mathutils import Quaternion,Vector
from math import sin,cos,pi
ROOT=Path(__file__).resolve().parent;scene=bpy.context.scene;rig=bpy.data.objects['VK Avatar Rig']
def rest():
 for b in rig.pose.bones:b.rotation_mode='QUATERNION';b.rotation_quaternion=(1,0,0,0);b.location=(0,0,0)
def rot(name,rx=0,ry=0,rz=0):
 b=rig.pose.bones[name];q=Quaternion((0,0,1),math.radians(rz))@Quaternion((1,0,0),math.radians(rx))@Quaternion((0,1,0),math.radians(ry));r=b.bone.matrix_local.to_quaternion();b.rotation_quaternion=r.inverted()@q@r
def loc(name,xyz):
 b=rig.pose.bones[name];b.location=b.bone.matrix_local.to_3x3().inverted()@Vector(xyz)
for name,length in [('Jump',24),('Dance',48),('Pose',48)]:
 a=bpy.data.actions.new(name);a.use_fake_user=True;rig.animation_data.action=a
 for f in range(1,length+2,4):
  t=(f-1)/length;angle=2*pi*t;rest();lift=sin(pi*t)**.7
  for side,k in [('L',1),('R',-1)]:
   if name=='Jump':
    rot('upperarm01.'+side,rx=k*20*lift,ry=k*(76-32*lift));rot('lowerarm01.'+side,rx=-12-38*lift)
    rot('upperleg01.'+side,rx=(-25 if k>0 else -12)*lift);rot('lowerleg01.'+side,rx=(55 if k>0 else 39)*lift);rot('foot.'+side,rx=-20*lift)
   elif name=='Dance':
    rot('upperarm01.'+side,rx=25*sin(angle+k*pi/2),ry=k*(52+18*cos(angle+k*pi/2)));rot('lowerarm01.'+side,rx=-42-18*cos(angle+k*pi/2));rot('wrist.'+side,rz=k*18*sin(angle))
    rot('upperleg01.'+side,rx=k*10*sin(angle),rz=k*5);rot('lowerleg01.'+side,rx=max(0,k*24*sin(angle)))
   else:
    rot('upperarm01.'+side,ry=k*(63 if k>0 else 37),rx=(-8 if k>0 else -15));rot('lowerarm01.'+side,rx=(-56 if k>0 else -27),ry=(k*15 if k>0 else 60));rot('wrist.'+side,rz=8*sin(angle))
  if name=='Dance':rot('spine03',ry=5*sin(angle),rz=7*cos(angle));loc('root',(0,0,.014*(1-cos(2*angle))))
  if name=='Pose':rot('head',ry=-4,rz=4)
  for b in rig.pose.bones:
   b.keyframe_insert(data_path='rotation_quaternion',frame=f,group=b.name);b.keyframe_insert(data_path='location',frame=f,group=b.name)
 rig.animation_data.action=None;track=rig.animation_data.nla_tracks.new();track.name=name;track.strips.new(name,1,a);track.mute=True
rest();scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Virtual-Kingdom-Avatar-Rigged-Complete.blend'),compress=True)
print('Added Jump Dance Pose',flush=True)
