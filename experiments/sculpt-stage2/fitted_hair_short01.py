"""Optional CC0 authored hair study on the same adult anatomy.
Fit the existing previously licensed Short01 hair cards to exact full body UV mesh.
"""
import bpy,json,math,numpy as np
from pathlib import Path
ROOT=Path(__file__).resolve().parent
atlas=ROOT/'new-hair-assets'
body=next(o for o in bpy.data.objects if o.name.startswith('Male base'))
# Recover original global CC0 base vertex IDs; corresponding original head
# anchors are recorded in the existing project's hair asset and crop script.
V=[];F=[];g=''
for l in (ROOT/'source'/'base.obj').open():
 a=l.split()
 if not a:continue
 if a[0]=='v':V.append([float(x) for x in a[1:4]])
 elif a[0]=='g':g=a[1]
 elif a[0]=='f' and g=='body':F.append([int(x.split('/')[0])-1 for x in a[1:]])
V=np.array(V);body_ids=sorted({i for f in F for i in f});head_ids=sorted({i for f in F if all(V[j,1]>=5.85 for j in f) for i in f})
assert len(body_ids)==len(body.data.vertices)
oldidx={x:i for i,x in enumerate(body_ids)}
new=np.array([tuple(v.co) for v in body.data.vertices])
d=json.load((atlas/'hair-short01.json').open());ps=np.array(d['positions']).reshape((-1,3))
out=[]
def old_inverse(p):
 x,y,z=p
 if y>.16:y=.16+(y-.16)/.78
 if y<-.04:y=-.04+(y+.04)/1.15
 return np.array((x/.42,y/.34+7.02,z/.34+.65))
def delta(p):return np.array([p[0],-p[2],p[1]])*.10
for p,anchor in zip(ps,d['anchors']):
 ids=anchor[:3]; w=np.array(anchor[3:]);valid=[k for k in range(3) if ids[k]>=0 and w[k]>0]
 if not valid:
  nearest=min(range(len(head_ids)),key=lambda j:np.linalg.norm(V[head_ids[j]]-old_inverse(p)))
  valid=[0];ids=[nearest,nearest,nearest];w=np.array([1.,0.,0.])
 ww=w[valid];ww/=ww.sum()
 a=[head_ids[ids[i]] for i in valid]
 old=(V[a]*ww[:,None]).sum(0);n=(new[[oldidx[x] for x in a]]*ww[:,None]).sum(0)
 v=n+delta(old_inverse(p)-old)
 # modulate front volume for the classic swept portrait; retain original
 # authored hairline and texture coordinate mapping.
 x,y,z=v
 lift=.004*math.exp(-((x+.029)/.065)**2-((y+.095)/.065)**2-((z-1.755)/.07)**2)
 v[2]+=lift
 out.append(v)
m=bpy.data.meshes.new('CC0 Short01 fitted hair');m.from_pydata(out,[],np.array(d['indices']).reshape((-1,3)).tolist());m.update()
ob=bpy.data.objects.new('Classic swept hair • authored fine strand cards',m);bpy.context.scene.collection.objects.link(ob)
layer=m.uv_layers.new(name='Hair texture UV')
uv=np.array(d['uvs']).reshape((-1,2))
for poly in m.polygons:
 poly.use_smooth=True
 for idx in poly.loop_indices:layer.data[idx].uv=uv[m.loops[idx].vertex_index]
mat=bpy.data.materials.new('CC0 Short01 natural hair');mat.diffuse_color=(.045,.026,.017,1);mat.use_nodes=True
nt=mat.node_tree;b=nt.nodes.get('Principled BSDF');b.inputs['Roughness'].default_value=.74
if 'Specular IOR Level' in b.inputs:b.inputs['Specular IOR Level'].default_value=.12
tex=nt.nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(atlas/'hair-short01.webp'),check_existing=True)
uvnode=nt.nodes.new('ShaderNodeUVMap');uvnode.uv_map=layer.name;nt.links.new(uvnode.outputs[0],tex.inputs[0])
mix=nt.nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1;mix.inputs[1].default_value=(.055,.032,.020,1);nt.links.new(tex.outputs['Color'],mix.inputs[2]);nt.links.new(mix.outputs[0],b.inputs['Base Color']);nt.links.new(tex.outputs['Alpha'],b.inputs['Alpha'])
if 'Anisotropic IOR Level' in b.inputs:b.inputs['Anisotropic IOR Level'].default_value=.28
m.materials.append(mat)
# Remove the provisional bowl-style clay cap from render only; both assets
# can still be compared in the editable source if selected.
old=next(c for c in bpy.data.collections if c.name.startswith('04 Hair study'))
for o in old.objects:o.hide_render=True;o.hide_viewport=True
# use the original colour study with the same actual head geometry and this
# fitted (not generated) authored hair asset.
script=(ROOT/'color_preview.py').read_text().replace('renders-classic-v4','renders-classic-short01').replace('Virtual-Kingdom-Classic-Color-Study.blend','Virtual-Kingdom-Classic-Short01.blend').replace('color-front.png','authored-hair-front.png').replace('color-three-quarter.png','authored-hair-three-quarter.png')
exec(compile(script,'color_preview.py','exec'))
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'MaleClassicAuthoredShort01.blend'),compress=True)