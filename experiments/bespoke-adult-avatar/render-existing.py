"""Render new angles from an already-authored Blender model without rebuilding."""
import sys, math
import bpy
from mathutils import Vector, Quaternion
from pathlib import Path
from types import SimpleNamespace
sys.path.insert(0,str(Path(__file__).parent))
from author import parse, render
args=parse()
# Optional actual relaxed arm pose for matching the supplied turnarounds;
# the stored authored mesh and exported rest skin remain unchanged.
if args.relaxed:
    rig=next(o for o in bpy.data.objects if o.type=='ARMATURE')
    for side,suffix in ((-1,'.R'),(1,'.L')):
        for name,axis,degree in [('upper_arm',(0,1,0),side*6),('forearm',(1,0,0),-3)]:
            pb=rig.pose.bones[name+suffix];local=pb.bone.matrix_local.to_3x3().inverted()@Vector(axis);pb.rotation_mode='QUATERNION';pb.rotation_quaternion=Quaternion(local.normalized(),math.radians(degree))
    bpy.context.view_layer.update()
for gender in (['male','female'] if args.gender=='both' else [args.gender]):
    for lod in (['desktop','mobile'] if args.lod=='both' else [args.lod]):
        render(SimpleNamespace(gender=gender),args,Path(args.out)/(gender+'-'+lod))
