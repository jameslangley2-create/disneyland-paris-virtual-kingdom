"""Create a legible editable Blender hairstyle source library from the
original authored volume JSON and the actual final reduced sculpt JSON.
Each hairstyle includes editable source volumes and both in-game LODs
with UVs, vertex pigment and a neutral fitting head. Runtime assets can
be rebuilt with portrait-bake.py and pack-portrait-bake.py.

blender --background --python models/guest/portrait-hair-project.py -- source_dir destination.blend
"""
import bpy, json, sys, math
from pathlib import Path
from mathutils import Vector
source,dest=map(Path,sys.argv[sys.argv.index('--')+1:])
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene;scene.unit_settings.system='METRIC'
def mat(name,rgba,rough):
 m=bpy.data.materials.new(name);m.diffuse_color=rgba;m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=rgba;p.inputs['Roughness'].default_value=rough;return m
hair=mat('Chestnut sculpt reference',(.17,.095,.061,1),.44)
clay=mat('Neutral fit reference',(.57,.43,.35,1),.7)
root=scene.collection
def group(name,parent=root):
 c=bpy.data.collections.new(name);parent.children.link(c);return c
def obj(name,d,c,material,offset):
 p=d['positions'];i=d['indices'];pts=[(p[k],-p[k+2],p[k+1]) for k in range(0,len(p),3)]
 ix=[(i[k+1],i[k],i[k+2]) for k in range(0,len(i),3)];m=bpy.data.meshes.new(name);m.from_pydata(pts,[],ix);m.update()
 o=bpy.data.objects.new(name,m);c.objects.link(o);o.location=offset;m.materials.append(material)
 if d.get('uvs'):
  uv=m.uv_layers.new(name='Original sculpt UV')
  for l in m.loops:
   v=l.vertex_index;uv.data[l.index].uv=(d['uvs'][2*v],d['uvs'][2*v+1])
 if d.get('colors'):
  color=m.color_attributes.new(name='Authored pigment',type='FLOAT_COLOR',domain='POINT')
  for k,v in enumerate(m.vertices):color.data[k].color=d['colors'][4*k:4*k+4]
 for face in m.polygons:face.use_smooth=True
 return o
heads=json.loads((source/'heads-source.json').read_text())
styles=['classic','curly','long','layered-waves','long-curls','bob','curly-bob']
for n,style in enumerate(styles):
 c=group(str(n+1).zfill(2)+' · '+style.replace('-',' ').title());offset=((n%4-1.5)*1.35,0,-2.35*(n//4))
 g='male' if n<2 else 'female';h=next(h for h in heads['heads'] if h['gender']==g and h['face']=='oval')
 fit=obj('Neutral bind head · '+g,dict(h,indices=heads['indices'],uvs=heads['uvs']),c,clay,offset)
 fit.hide_render=False
 for mode in ['desktop','compact']:
  d=json.loads((source/(style+'-'+mode+'.json')).read_text())
  o=obj(style+' · '+mode+' game sculpt',d,c,hair,offset);o['triangles']=len(d['indices'])//3
  o['documentation']='Original Blender voxel sculpt and reduced game LOD. Vertex pigment and UV flow retained. Compact is the mobile variant.'
  if mode=='compact':o.hide_set(True);o.hide_render=True
 controls=group('Editable original control volumes · hidden',c)
 for i,p in enumerate(json.loads((source/(style+'-source.json')).read_text())['parts']):
  o=obj('Control '+str(i+1)+' · '+p['name'],p,controls,hair,offset);o.hide_set(True);o.hide_render=True
 c.hide_render=False
for scr in bpy.data.screens:
 for area in scr.areas:
  if area.type=='VIEW_3D':
   v=area.spaces.active;v.region_3d.view_distance=8.6;v.region_3d.view_location=Vector((0,0,-1.0));v.region_3d.view_rotation=(.7071068,.7071068,0,0)
   v.shading.color_type='MATERIAL';v.shading.light='STUDIO';v.overlay.show_floor=False;v.overlay.show_axis_x=False;v.overlay.show_axis_y=False
bpy.ops.wm.save_as_mainfile(filepath=str(dest.resolve()))
print('Saved editable final haircut library: seven fit-head/desktop/compact/control collections.')
