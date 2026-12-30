"""Mobile-oriented GLB export of the actual rigged source, with packed PBR
textures and named animation clips. Export only avatar, no studio or refs."""
from pathlib import Path
import bpy, numpy as np, json, math
ROOT=Path(__file__).resolve().parent
sc=bpy.context.scene;rig=bpy.data.objects['VK Avatar Rig'];body=next(o for o in bpy.data.objects if o.name.startswith('Male base'))
rig.animation_data.action=None
for b in rig.pose.bones:b.rotation_quaternion=(1,0,0,0);b.location=(0,0,0)
sc.frame_set(1);bpy.context.view_layer.update()
# Bake the existing editable skin shading to an efficient standard texture.
# Original supplied source file remains unchanged.
bpy.ops.object.select_all(action='DESELECT');body.select_set(True);bpy.context.view_layer.objects.active=body
for m in body.modifiers:
 if m.type=='SUBSURF':m.show_render=False;m.show_viewport=False
sc.render.engine='CYCLES';sc.cycles.samples=4
img=bpy.data.images.new('VK skin and base layer',width=1024,height=1024,alpha=False)
for m in body.data.materials:
 m.use_nodes=True;n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=img;m.node_tree.nodes.active=n
sc.render.bake.margin=12
try:
 bpy.ops.object.bake(type='DIFFUSE',pass_filter={'COLOR'})
 img.filepath_raw=str(ROOT/'skin-base-baked.png');img.file_format='PNG';img.save();img.pack()
 print('Baked actual skin/base layer texture',flush=True)
except Exception as e:
 raise RuntimeError('Skin bake failed: '+str(e))
def tex_material(name,image=None,rgba=(1,1,1,1),rough=.65,alpha=False,normal=None):
 m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=rgba
 nt=m.node_tree;bs=nt.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=rgba;bs.inputs['Roughness'].default_value=rough
 if image:
  t=nt.nodes.new('ShaderNodeTexImage');t.image=image;nt.links.new(t.outputs['Color'],bs.inputs['Base Color'])
  if alpha:
   nt.links.new(t.outputs['Alpha'],bs.inputs['Alpha']);m.surface_render_method='DITHERED'
 if normal:
  t=nt.nodes.new('ShaderNodeTexImage');t.image=normal
  node=nt.nodes.new('ShaderNodeNormalMap');node.inputs['Strength'].default_value=.19;nt.links.new(t.outputs['Color'],node.inputs['Color']);nt.links.new(node.outputs[0],bs.inputs['Normal'])
 return m
# Flatten texture tint for hair/eyebrows, retain native alpha and texture UV.
def tinted_image(source,name,tint):
 old=bpy.data.images[source];w,h=old.size
 p=np.empty(w*h*4,dtype=np.float32);old.pixels.foreach_get(p);a=p.reshape((-1,4)).copy();a[:,:3]*=np.array(tint,dtype=np.float32)
 new=bpy.data.images.new(name,width=w,height=h,alpha=True);new.pixels.foreach_set(a.ravel());new.update()
 new.filepath_raw=str(ROOT/(name+'.png'));new.file_format='PNG';new.save();new.pack();return new
skin=tex_material('VK Skin • baked PBR',img,rough=.60,normal=bpy.data.images.get('skin-normal.webp'))
body.data.materials.clear();body.data.materials.append(skin)
for p in body.data.polygons:p.material_index=0
# Default outfit always covers these parts; hide the interior geometry in the
# mobile GLB only, preventing clothing intersections and reducing triangles.
# The full anatomical body remains unchanged in the editable .blend.
import bmesh
bm=bmesh.new();bm.from_mesh(body.data)
covered=[]
for face in bm.faces:
 c=face.calc_center_median()
 if abs(c.x)<.64 and c.z<1.436 and (c.z>.101 or c.z<.068):
  covered.append(face)
bmesh.ops.delete(bm,geom=covered,context='FACES')
bm.to_mesh(body.data);bm.free();body.data.update()
hairtex=bpy.data.images['hair-short04.webp']
browtex=bpy.data.images['hair-eyebrow001.webp']
hairmat=tex_material('VK Swept Hair',hairtex,rough=.76,alpha=True)
browmat=tex_material('VK Natural Eyebrows',browtex,rough=.72,alpha=True)
iris=tex_material('VK Iris',bpy.data.images['eye-brown.webp'],rough=.23)
for o in bpy.data.objects:
 if o.type!='MESH':continue
 mat=None
 if o.name.startswith('Classic swept hair'):mat=hairmat
 elif o.name.startswith('Natural eyebrows'):mat=browmat
 elif o.name.startswith('Iris '):mat=iris
 if mat:o.data.materials.clear();o.data.materials.append(mat)
 # No dense studio-only subdivisions in browser: normalized weighted base quads.
 for mod in list(o.modifiers):
  if mod.type!='ARMATURE':
   # Apply minor thickness/rounding only for tiny shoe, trim and lace meshes;
   # keep the 13k-vertex editable anatomical base and clothing shells lean.
   if o.name.startswith(('Wardrobe • sculpted trainer','Wardrobe • fine brass','Wardrobe • zipper','Wardrobe • angled','Accessory •')) or (mod.type=='SUBSURF' and o.name.startswith(('Wardrobe • tailored varsity','Wardrobe • straight-fit denim'))):
    bpy.context.view_layer.objects.active=o
    try:bpy.ops.object.modifier_apply(modifier=mod.name)
    except RuntimeError:o.modifiers.remove(mod)
   else:o.modifiers.remove(mod)
# Skin texture and garment names retained for optional runtime tinting/cosmetic toggles.
# The only selected objects are the rig and its actual mounted render meshes.
bpy.ops.object.select_all(action='DESELECT');rig.select_set(True)
for o in bpy.data.objects:
 if o.type=='MESH' and o.parent==rig:o.select_set(True)
bpy.context.view_layer.objects.active=rig
# NLA strip action names are preserved; export all named source actions.
for track in rig.animation_data.nla_tracks:track.mute=False
rig.animation_data.action=None
out=str(ROOT/'virtual-kingdom-male-classic.glb')
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',use_selection=True,export_apply=False,
    export_extras=True,export_animations=True,export_animation_mode='ACTIONS',
    export_anim_single_armature=True,export_optimize_animation_size=True,
    export_skins=True,export_all_influences=False,export_influence_nb=4,export_yup=True)
# Store default hair and eyebrow tint as a standard glTF PBR factor, allowing runtime colour customisation.
import struct
raw=Path(out).read_bytes();head=struct.unpack('<5I',raw[:20]);ln=head[3];doc=json.loads(raw[20:20+ln]);binary=raw[20+ln:]
for m in doc['materials']:
 if m.get('name')=='VK Swept Hair':m['pbrMetallicRoughness']['baseColorFactor']=[.053,.031,.020,1]
 if m.get('name')=='VK Natural Eyebrows':m['pbrMetallicRoughness']['baseColorFactor']=[.09,.045,.023,1]
new=json.dumps(doc,separators=(',',':')).encode();new+=b' '*((-len(new))%4);Path(out).write_bytes(struct.pack('<5I',head[0],head[1],20+len(new)+len(binary),len(new),head[4])+new+binary)
print('GLB EXPORT COMPLETE',flush=True)
