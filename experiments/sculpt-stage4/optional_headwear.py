"""Add optional classic round-ear headwear, independently switchable in GLB."""
import bpy,math
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parent
sc=bpy.context.scene;rig=bpy.data.objects['VK Avatar Rig']
mat=bpy.data.materials.new('Park hat | matte black felt');mat.use_nodes=True;mat.diffuse_color=(.015,.018,.024,1)
p=mat.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=mat.diffuse_color;p.inputs['Roughness'].default_value=.84
def bind(o):
 g=o.vertex_groups.new(name='head');g.add(list(range(len(o.data.vertices))),1,'REPLACE');a=o.modifiers.new('VK skeletal deformation','ARMATURE');a.object=rig;o.parent=rig
 o.data.materials.append(mat);o['WardrobeSlot']='hat';o['HatStyle']='round ears'
for k in [-1,1]:
 bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,location=(k*.079,-.034,1.796))
 o=bpy.context.object;o.name='OptionalHat • classic round ear '+('L' if k>0 else 'R');o.scale=(.047,.013,.049)
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 for f in o.data.polygons:f.use_smooth=True
 bind(o)
# Elliptic band across upper scalp, wide black fabric.
vs=[];fs=[];n=48
for i in range(n+1):
 a=math.radians(12+156*i/n);x=.089*math.cos(a);z=1.672+.102*math.sin(a)
 for j in range(8):
  b=2*math.pi*j/8;vs.append((x+.006*math.cos(b)*math.cos(a),-.039+.010*math.sin(b),z+.006*math.cos(b)*math.sin(a)))
  if i:fs.append(((i-1)*8+j,(i-1)*8+(j+1)%8,i*8+(j+1)%8,i*8+j))
me=bpy.data.meshes.new('Classic ears band');me.from_pydata(vs,[],fs);me.update()
o=bpy.data.objects.new('OptionalHat • classic ears band',me);sc.collection.objects.link(o)
for f in me.polygons:f.use_smooth=True
bind(o)
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Virtual-Kingdom-Avatar-Rigged-Complete.blend'),compress=True)
print('Optional ears attached to head',flush=True)
