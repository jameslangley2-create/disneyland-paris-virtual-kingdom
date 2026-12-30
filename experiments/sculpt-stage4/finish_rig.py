"""Finishing pass: loosen denim and improve trainer details, real elbow
wave and planted walk, preserving the editable model and 61-bone rig."""
from pathlib import Path
import bpy, math, numpy as np
from mathutils import Vector,Quaternion
from math import sin,cos,pi
ROOT=Path(__file__).resolve().parent
scene=bpy.context.scene;rig=bpy.data.objects['VK Avatar Rig']
pants=bpy.data.objects['Wardrobe • straight-fit denim']
# Slightly straighter lower legs rather than skin-tight leggings.
for v in pants.data.vertices:
    x,y,z=v.co
    if .10<z<.58:
        cx=(.16-.035*min(1,max(0,(z-.10)/.48)))*(1 if x>=0 else -1)
        amount=.14*math.exp(-((z-.28)/.24)**2)
        v.co.x=cx+(x-cx)*(1+amount)
        v.co.y=-.025+(y+.025)*(1+amount)
pants.data.update()
# Distinct real raised lace geometry, three crossbars on the upper of each shoe.
lace=bpy.data.materials.new('Park trainers | woven laces');lace.use_nodes=True;lace.diffuse_color=(.79,.77,.70,1);lace.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=lace.diffuse_color;lace.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.8
for side,suf in [(-1,'R'),(1,'L')]:
    cx=side*.164;verts=[];faces=[]
    for y,z,w in [(-.103,.115,.039),(-.081,.125,.036),(-.057,.135,.034),(-.032,.147,.031)]:
        a=len(verts)
        verts.extend([(cx-w,y-.003,z-.009),(cx+w,y-.003,z-.009),(cx+w,y+.003,z-.009),(cx-w,y+.003,z-.009),(cx-w,y-.003,z),(cx+w,y-.003,z),(cx+w,y+.003,z),(cx-w,y+.003,z)])
        faces.extend([tuple(a+i for i in f) for f in [(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)]])
    m=bpy.data.meshes.new('Raised trainer laces '+suf);m.from_pydata(verts,[],faces);m.update()
    o=bpy.data.objects.new('Wardrobe • raised trainer laces '+suf,m);scene.collection.objects.link(o);m.materials.append(lace)
    g=o.vertex_groups.new(name='foot.'+suf);g.add(list(range(len(verts))),1,'REPLACE')
    mod=o.modifiers.new('VK skeletal deformation','ARMATURE');mod.object=rig;o.parent=rig
# Re-author the waving arm using same rest-space quaternion conversion.
def rot(name,rx=0,ry=0,rz=0):
    b=rig.pose.bones[name];q=Quaternion((0,0,1),math.radians(rz))@Quaternion((1,0,0),math.radians(rx))@Quaternion((0,1,0),math.radians(ry));r=b.bone.matrix_local.to_quaternion();b.rotation_quaternion=r.inverted()@q@r
action=bpy.data.actions['Wave'];rig.animation_data.action=action
for f in range(1,66,4):
    scene.frame_set(f);a=2*pi*(f-1)/64
    rot('upperarm01.R',rx=-11,ry=20,rz=-10)
    rot('lowerarm01.R',rx=-16,ry=69,rz=-8)
    rot('wrist.R',ry=7*sin(a*2),rz=23*sin(a*2))
    for n in ['upperarm01.R','lowerarm01.R','wrist.R']:rig.pose.bones[n].keyframe_insert(data_path='rotation_quaternion',frame=f,group=n)
# Plant the lowest sole through idle/walk/sit/wave; run deliberately keeps flight.
shoes=[o for o in bpy.data.objects if o.name.startswith('Wardrobe • sculpted trainer')]
root=rig.pose.bones['root'];inv=root.bone.matrix_local.to_3x3().inverted()
for name in ['Idle','Walk','Wave','Sit']:
    action=bpy.data.actions[name];rig.animation_data.action=action
    end=int(action.frame_range[1])
    for frame in range(1,end+1,4):
        scene.frame_set(frame);bpy.context.view_layer.update()
        dep=bpy.context.evaluated_depsgraph_get()
        low=min((o.evaluated_get(dep).matrix_world@v.co).z for o in shoes for v in o.evaluated_get(dep).data.vertices)
        # Smooth modest correction; avoid moving sitting pose away from bench-height range.
        correction=max(-.09,min(.09,-low))
        root.location+=inv@Vector((0,0,correction))
        root.keyframe_insert(data_path='location',frame=frame,group='root')
rig.animation_data.action=None
for b in rig.pose.bones:b.location=(0,0,0);b.rotation_quaternion=(1,0,0,0)
scene.frame_set(1)
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Virtual-Kingdom-Avatar-Rigged-Final.blend'),compress=True)
print('FINAL RIG SOURCE SAVED')
