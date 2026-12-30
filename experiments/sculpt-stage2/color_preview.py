"""Actual material study of the same Blender sculpture; no geometry changes."""
import bpy, math, json, numpy as np
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parent; scene=bpy.context.scene;cam=scene.camera
body=next(o for o in bpy.data.objects if o.name.startswith('Male base'))
# Restore the original complete CC0 mesh's per-corner UVs, preserving shape edits.
uv=[];faces=[];V=[];body_faces=[];g=None
for l in (ROOT/'source'/'base.obj').open():
    a=l.split()
    if not a:continue
    if a[0]=='v':V.append(tuple(map(float,a[1:4])))
    elif a[0]=='vt':uv.append(tuple(map(float,a[1:3])))
    elif a[0]=='g':g=a[1]
    elif a[0]=='f' and g=='body':
        faces.append([int(x.split('/')[1])-1 for x in a[1:]])
        body_faces.append([int(x.split('/')[0])-1 for x in a[1:]])
assert len(body.data.polygons)==len(faces)
V=np.array(V);body_ids=sorted({i for f in body_faces for i in f});head_ids=sorted({i for f in body_faces if all(V[j,1]>=5.85 for j in f) for i in f});oldidx={x:i for i,x in enumerate(body_ids)};new=np.array([tuple(v.co) for v in body.data.vertices])
layer=body.data.uv_layers.new(name='CC0 body UV')
for poly,f in zip(body.data.polygons,faces):
    assert len(poly.loop_indices)==len(f)
    for j,idx in enumerate(poly.loop_indices):layer.data[idx].uv=uv[f[j]]
# Existing neutral skin detail from the verified CC0 skin atlas in the project.
# Applying the map to original topology, not generating an image of a person.
atlas=ROOT.parent/'anatomical-avatar'
skin=bpy.data.materials['Warm limestone clay'];nt=skin.node_tree
skinshader=nt.nodes.get('Principled BSDF')
mix=next(n for n in nt.nodes if n.type=='MIX_RGB' and not n.inputs[1].is_linked)
tex=nt.nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(atlas/'skin-detail.webp'),check_existing=True)
uvn=nt.nodes.new('ShaderNodeUVMap');uvn.uv_map=layer.name;nt.links.new(uvn.outputs[0],tex.inputs['Vector'])
tint=nt.nodes.new('ShaderNodeMixRGB');tint.blend_type='MULTIPLY';tint.inputs[0].default_value=.72;tint.inputs[1].default_value=(.52,.327,.223,1);nt.links.new(tex.outputs['Color'],tint.inputs[2]);nt.links.new(tint.outputs[0],mix.inputs[1])
# Subtle complexion texture without relying on a photo as geometry.
normal_tex=nt.nodes.new('ShaderNodeTexImage');normal_tex.image=bpy.data.images.load(str(atlas/'skin-normal.webp'),check_existing=True);normal_tex.image.colorspace_settings.name='Non-Color';nt.links.new(uvn.outputs[0],normal_tex.inputs['Vector'])
normal=nt.nodes.new('ShaderNodeNormalMap');normal.inputs['Strength'].default_value=.17;nt.links.new(normal_tex.outputs[0],normal.inputs['Color']);nt.links.new(normal.outputs[0],skinshader.inputs['Normal'])
skinshader.inputs['Roughness'].default_value=.51
if 'Subsurface Weight' in skinshader.inputs:skinshader.inputs['Subsurface Weight'].default_value=.056
# A subtle pigment mask follows the real mouth topology from CC0 lip
# targets, making the relaxed expression clearer without lipstick.
delta=np.zeros(len(V))
for f in ['mouth-upperlip-volume-incr.target','mouth-lowerlip-volume-incr.target']:
    for line in (ROOT/'source'/f).open():
        if line.startswith('#') or not line.strip():continue
        a=line.split();delta[int(a[0])]+=float(np.linalg.norm(np.array(list(map(float,a[1:4])))))
norm=max(1e-5,np.percentile(delta[delta>0],70))
attr=body.data.color_attributes.new(name='LipPigment',type='FLOAT_COLOR',domain='POINT')
for j,i in enumerate(body_ids):
    val=min(.45,delta[i]/norm*.26)
    x,y,z=new[j];val*=math.exp(-((x/.041)**4)-(((z-1.555)/.021)**4)) if y<-.04 else 0
    attr.data[j].color=(val,val,val,1)
vcol=nt.nodes.new('ShaderNodeVertexColor');vcol.layer_name='LipPigment'
lipmix=nt.nodes.new('ShaderNodeMixRGB');lipmix.blend_type='MIX'
nt.links.new(vcol.outputs['Color'],lipmix.inputs[0]);nt.links.new(tint.outputs[0],lipmix.inputs[1]);lipmix.inputs[2].default_value=(.43,.19,.14,1)
nt.links.new(lipmix.outputs[0],mix.inputs[1])
# Neutral training-color garment mask, deliberately not final game clothing.
mix.inputs[2].default_value=(.035,.075,.12,1)
mix2=next(n for n in nt.nodes if n.type=='MIX_RGB' and n.inputs[1].is_linked and n is not tint)
mix2.inputs[2].default_value=(.075,.084,.10,1)
def paint(name,color,rough,spec=None):
    m=bpy.data.materials[name];s=m.node_tree.nodes.get('Principled BSDF');m.diffuse_color=(*color,1);s.inputs['Base Color'].default_value=(*color,1);s.inputs['Roughness'].default_value=rough
    if spec is not None and 'Specular IOR Level' in s.inputs:s.inputs['Specular IOR Level'].default_value=spec
    return s
paint('Clay eye globe',(.73,.69,.63),.18,.58)
irissh=paint('Clay iris relief',(.13,.072,.038),.23,.50)
irisnt=bpy.data.materials['Clay iris relief'].node_tree
iristex=irisnt.nodes.new('ShaderNodeTexImage');iristex.image=bpy.data.images.load(str(atlas/'eye-brown.webp'),check_existing=True)
irisuv=irisnt.nodes.new('ShaderNodeUVMap');irisuv.uv_map='CC0 iris atlas UV';irisnt.links.new(irisuv.outputs[0],iristex.inputs['Vector']);irisnt.links.new(iristex.outputs['Color'],irissh.inputs['Base Color'])
paint('Clay pupil',(.010,.008,.006),.18,.55)
paint('Clay eyebrow',(.047,.027,.016),.72,.22)
hs=paint('Sculpted hair clay',(.045,.025,.014),.63,.25)
if 'Anisotropic IOR Level' in hs.inputs:hs.inputs['Anisotropic IOR Level'].default_value=.25
for i,col in enumerate([(.052,.027,.013),(.075,.041,.021),(.039,.019,.009),(.092,.052,.026)]):
    name='Combed fibre clay '+str(i)
    if bpy.data.materials.get(name):paint(name,col,.69,.22)

# The licensed eyebrow hair mesh/alpha map already in this project's
# anatomical experiment is fitted to the same underlying source vertices.
# This solves the painted-block look while retaining the editable clay brow.
d=json.load((atlas/'hair-eyebrow001.json').open())
ps=np.array(d['positions']).reshape((-1,3));uvs=np.array(d['uvs']).reshape((-1,2));out=[]
def inv(p):
    x,y,z=p
    if y>.16:y=.16+(y-.16)/.78
    if y<-.04:y=-.04+(y+.04)/1.15
    return np.array((x/.42,y/.34+7.02,z/.34+.65))
def to_blender(p):return np.array((p[0],-p[2],p[1]))*.1
for p,a in zip(ps,d['anchors']):
    ids=a[:3];w=np.array(a[3:]);ok=[k for k in range(3) if ids[k]>=0 and w[k]>0]
    if not ok:
        z=min(range(len(head_ids)),key=lambda j:np.linalg.norm(V[head_ids[j]]-inv(p)));ids=[z,z,z];w=np.array([1.,0.,0.]);ok=[0]
    ww=w[ok];ww/=ww.sum();ids=[head_ids[ids[k]] for k in ok]
    original=(V[ids]*ww[:,None]).sum(0);updated=(new[[oldidx[i] for i in ids]]*ww[:,None]).sum(0)
    pp=updated+to_blender(inv(p)-original)
    out.append(pp)
mesh=bpy.data.meshes.new('CC0 fitted natural eyebrow strands')
mesh.from_pydata(out,[],np.array(d['indices']).reshape((-1,3)).tolist());mesh.update()
bo=bpy.data.objects.new('Natural eyebrows • fitted fine hair',mesh);scene.collection.objects.link(bo)
uvl=mesh.uv_layers.new(name='Eyebrow UV')
for loop in mesh.loops:uvl.data[loop.index].uv=uvs[loop.vertex_index]
for poly in mesh.polygons:poly.use_smooth=True
mat=bpy.data.materials.new('Natural fine brows');mat.use_nodes=True;mat.diffuse_color=(.05,.027,.015,1)
bn=mat.node_tree;bs=bn.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.72
bt=bn.nodes.new('ShaderNodeTexImage');bt.image=bpy.data.images.load(str(atlas/'hair-eyebrow001.webp'),check_existing=True)
bu=bn.nodes.new('ShaderNodeUVMap');bu.uv_map=uvl.name;bn.links.new(bu.outputs[0],bt.inputs[0]);bm=bn.nodes.new('ShaderNodeMixRGB');bm.blend_type='MULTIPLY';bm.inputs[0].default_value=1;bm.inputs[1].default_value=(.09,.045,.023,1);bn.links.new(bt.outputs['Color'],bm.inputs[2]);bn.links.new(bm.outputs[0],bs.inputs['Base Color']);bn.links.new(bt.outputs['Alpha'],bs.inputs['Alpha'])
mesh.materials.append(mat)
for obj in bpy.data.objects:
    if obj.name.startswith('Sculpted brow '):obj.hide_render=True
# Defined small catchlight reflection from a photographic fill source.
ld=bpy.data.lights.new('Eye catchlight fill','AREA');ld.energy=9;ld.shape='DISK';ld.size=.15
lo=bpy.data.objects.new('Eye catchlight fill',ld);scene.collection.objects.link(lo);lo.location=(-.40,-1.05,1.88)
lo.rotation_euler=(Vector((0,-.09,1.64))-lo.location).to_track_quat('-Z','Y').to_euler()
scene.cycles.samples=48
scene.cycles.use_denoising=False
scene.render.resolution_x=800;scene.render.resolution_y=900;scene.render.resolution_percentage=100
# Slightly more flattering neutral studio material-review lighting.
scene.world.node_tree.nodes['Background'].inputs[1].default_value=.38
target=Vector((0,-.043,1.655))
def render(name,angle):
 a=math.radians(angle);cam.location=(1.4*math.sin(a),target.y-1.4*math.cos(a),target.z+.016)
 cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=.37
 scene.render.filepath=str(ROOT/'renders-classic-v4'/name);bpy.ops.render.render(write_still=True)
# Material preview is separate from the retained clay asset.
render('color-front.png',0)
render('color-three-quarter.png',-36)
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Virtual-Kingdom-Classic-Color-Study.blend'),compress=True)
print('COLOR MATERIAL STUDY COMPLETE')
