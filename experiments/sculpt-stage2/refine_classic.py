"""Retain the continuous anatomical face and licensed fitted swept hair,
refine iris proportion, forehead hairline and asymmetric swept crown."""
from pathlib import Path
import bpy, math
from mathutils import Vector
ROOT=Path(__file__).resolve().parent
(ROOT/'renders-classic-refined').mkdir(exist_ok=True)
scene=bpy.context.scene;cam=scene.camera
for side in ['L','R']:
    globe=bpy.data.objects['Eyeball '+side];c=globe.location; r=globe.scale
    for name,factor,depth in [('Iris',.83,.00048),('Pupil',.78,.00069)]:
        o=bpy.data.objects[name+' '+side]
        for v in o.data.vertices:
            x=(v.co.x-c.x)*factor;z=(v.co.z-c.z)*factor
            v.co.x=c.x+x;v.co.z=c.z+z
            v.co.y=c.y-r.y*math.sqrt(max(.03,1-(x/r.x)**2-(z/r.z)**2))-depth
        o.data.update()
em=bpy.data.materials['Clay eye globe'].node_tree.nodes.get('Principled BSDF')
em.inputs['Base Color'].default_value=(.80,.77,.70,1);em.inputs['Roughness'].default_value=.25
hair=next(o for o in bpy.data.objects if o.name.startswith('Classic swept hair'))
# More natural asymmetry at the temples and front, preserve the real card UVs.
for v in hair.data.vertices:
    x,y,z=v.co
    f=math.exp(-((y+.092)/.043)**2)*math.exp(-((z-1.765)/.059)**2)
    # sweep a higher outer wave and offset the front hairline downward at one side
    v.co.z+=f*.006*math.exp(-((x+.028)/.040)**2)
    v.co.x+=f*.0015*math.exp(-((z-1.782)/.040)**2)
    # subtle curvature of forehead hairline rather than a straight edge
    v.co.z+=.0015*math.exp(-((y+.114)/.033)**2)*math.exp(-((z-1.753)/.032)**2)*math.exp(-((x+.010)/.050)**2)
hair.data.update()
mat=hair.data.materials[0];nt=mat.node_tree;bs=nt.nodes.get('Principled BSDF')
bs.inputs['Roughness'].default_value=.76
if 'Specular IOR Level' in bs.inputs:bs.inputs['Specular IOR Level'].default_value=.10
for n in nt.nodes:
    if n.type=='MIX_RGB' and n.blend_type=='MULTIPLY':n.inputs[1].default_value=(.053,.031,.020,1)
# Remove rejected cap study, not merely conceal it in the final review file.
for col in list(bpy.data.collections):
    if col.name.startswith('04 Hair study'):
        for ob in list(col.objects):bpy.data.objects.remove(ob,do_unlink=True)
# Make the two rendered previews representative of the recoverable 3D mesh.
scene.cycles.samples=32;scene.cycles.use_denoising=False
scene.render.resolution_x=640;scene.render.resolution_y=720
target=Vector((0,-.043,1.655))
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Virtual-Kingdom-Male-Classic-Refined.blend'),compress=True)
for name,angle in [('front',0),('three-quarter',-36)]:
    a=math.radians(angle);cam.location=(1.4*math.sin(a),target.y-1.4*math.cos(a),target.z+.016)
    cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=.37
    scene.render.filepath=str(ROOT/'renders-classic-refined'/f'{name}.png')
    bpy.ops.render.render(write_still=True)
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Virtual-Kingdom-Male-Classic-Refined.blend'),compress=True)
