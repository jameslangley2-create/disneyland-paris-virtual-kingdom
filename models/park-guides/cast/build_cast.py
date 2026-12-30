"""Authored cast uniforms on Virtual Kingdom's continuous CC0 anatomical
guest rig. Source head morph: MakeHuman CC0, pinned upstream a8bc2d54ff0ac92e78ff71431b1023eda42bf482.
Exports reusable male & female rigs whose wardrobe colours and optional
themed details are varied per role by the live game."""
from pathlib import Path
import bpy, math, numpy as np, sys, bmesh
from mathutils import Vector
from mathutils.kdtree import KDTree
from mathutils.bvhtree import BVHTree
from math import sin,cos,pi
ROOT=Path(__file__).resolve().parent
female='female' in sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else False
scene=bpy.context.scene;rig=bpy.data.objects['VK Avatar Rig'];body=next(o for o in bpy.data.objects if o.name.startswith('Male base'))
rig.animation_data.action=None
for b in rig.pose.bones:b.rotation_quaternion=(1,0,0,0);b.location=(0,0,0)
for tr in rig.animation_data.nla_tracks:tr.mute=True
scene.frame_set(1);bpy.context.view_layer.update()
# Optional ears and guest lanyard are not cast uniform accessories.
for o in list(bpy.data.objects):
 if o.name.startswith(('Accessory •','OptionalHat','Wardrobe • zipper','Wardrobe • fine brass','Wardrobe • angled','Wardrobe • raised trainer')):bpy.data.objects.remove(o,do_unlink=True)
# Preserve real body vertex order from the original sculpt, and transfer a
# restrained, aligned CC0 female head morph. Keep the approved eye globes/rims.
V=[];F=[];group=None
for line in (ROOT/'source/base.obj').open():
 a=line.split()
 if not a:continue
 if a[0]=='v':V.append(tuple(map(float,a[1:4])))
 elif a[0]=='g':group=a[1]
 elif a[0]=='f' and group=='body':F.append([int(t.split('/')[0])-1 for t in a[1:]])
ids=sorted({i for p in F for i in p});assert len(ids)==len(body.data.vertices)
old=[v.co.copy() for v in body.data.vertices]
tree=KDTree(len(old))
for i,p in enumerate(old):tree.insert(p,i)
tree.balance()
if female:
 def morph(n):
  d=np.zeros((len(V),3))
  for l in (ROOT/'source'/f'{n}.target').open():
   if l.startswith('#') or not l.strip():continue
   a=l.split();d[int(a[0])]=np.array(a[1:4],dtype=float)
  return d
 df=(morph('caucasian-female-young')-morph('caucasian-male-young'))[ids]
 # Retain aligned eye/upper skull; gently taper chin & jaw and softer brow.
 # Delta y includes different overall height; offset relative forehead/eye
 # average before use, keeping all face details in the same skeletal space.
 xyz=np.array([tuple(p) for p in old]);head=xyz[:,2]>1.57;anchor=(xyz[:,2]>1.65)&(xyz[:,2]<1.70)
 df[:]-=np.median(df[anchor],axis=0)
 delta=np.column_stack([df[:,0],-df[:,2],df[:,1]])*.055
 for i,v in enumerate(body.data.vertices):
  x,y,z=old[i]
  if z>1.52:
   w=min(1,max(0,(z-1.52)/.075));w=w*w*(3-2*w)
   # Suppress deformation at the eye rims; transfer eyebrows separately.
   eye=math.exp(-((abs(x)-.036)/.030)**4-((z-1.648)/.024)**4)*max(0,min(1,(-y-.035)/.06))
   d=Vector(tuple(delta[i]))*w*(1-.94*eye)
   d.x=max(-.018,min(.018,d.x));d.y=max(-.012,min(.012,d.y));d.z=max(-.012,min(.012,d.z))
   v.co+=d
   v.co.x*=1-.095*math.exp(-((z-1.565)/.053)**2)
 # Same T-pose skeleton, gentler shoulder/waist silhouette and fuller hips;
 # move only soft tissue between joint anchors, not bone centres.
 def shape(p):
  x,y,z=p
  flank=math.exp(-(max(0,abs(x)-.19)/.16)**2)
  f=1+(.075*math.exp(-((z-.96)/.105)**2)-.065*math.exp(-((z-1.16)/.12)**2)-.05*math.exp(-((z-1.39)/.078)**2))*flank
  return Vector((x*f,y*(1+.09*math.exp(-((z-1.36)/.08)**2)*flank),z))
 for v in body.data.vertices:
  if v.co.z<1.49:v.co=shape(v.co)
 for o in list(bpy.data.objects):
  if o.type!='MESH' or o==body:continue
  if o.name.startswith(('Wardrobe • tailored','Wardrobe • straight')):
   for v in o.data.vertices:v.co=shape(v.co)
  elif o.name.startswith(('Classic swept hair','Natural eyebrows')):
   for v in o.data.vertices:
    p=v.co;_,i,dist=tree.find(p);v.co+=body.data.vertices[i].co-old[i]
 body.data.update()
# Nearest-surface skinning for sculpted tailoring details.
coords=[v.co.copy() for v in body.data.vertices];tree=KDTree(len(coords))
for i,p in enumerate(coords):tree.insert(p,i)
tree.balance()
bvh=BVHTree.FromPolygons(coords,[p.vertices[:] for p in body.data.polygons],all_triangles=False)
jacket=next(o for o in bpy.data.objects if o.name.startswith('Wardrobe • tailored varsity'))
coat_bvh=BVHTree.FromPolygons([v.co.copy() for v in jacket.data.vertices],[p.vertices[:] for p in jacket.data.polygons],all_triangles=False)
per=[{body.vertex_groups[g.group].name:float(g.weight) for g in v.groups} for v in body.data.vertices]
def weights_at(p):return per[tree.find(Vector(p))[1]]
def mat(name,col,metal=0,rough=.72):
 m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*col,1);b=m.node_tree.nodes.get('Principled BSDF');b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;return m
cloth=mat('CAST | coat',(.045,.10,.12))
trim=mat('CAST | trim',(.025,.045,.055))
linen=mat('CAST | shirt',(.87,.83,.70))
cravat=mat('CAST | scarf',(.31,.07,.10))
gold=mat('CAST | brass',(.75,.50,.18),.48,.36)
shoes=mat('CAST | polished shoes',(.04,.029,.022),.14,.44)
slacks=mat('CAST | trousers',(.035,.055,.08),0,.82)
apron=mat('CAST | apron',(.78,.70,.54),0,.82)
skirtmat=mat('CAST | skirt',(.035,.055,.08),0,.84)
hair=mat('CAST | swept gathered hair',(.05,.026,.015))
hair_high=mat('CAST | sculpted hair relief',(.075,.045,.025))
badge=mat('CAST | enamel name badge',(.96,.87,.62),.26,.38)
# Reuse original separately modelled coat and tailoring shell, but replace
# varsity-specific materials (solid sleeve, cloth cuffs, matching wool slacks).
for o in bpy.data.objects:
 if o.name.startswith('Wardrobe • tailored varsity'):
  o.name='Cast fitted uniform coat';o.data.materials[0]=cloth;o.data.materials[1]=cloth;o.data.materials[2]=trim
 elif o.name.startswith('Wardrobe • straight-fit denim'):
  o.name='Cast tailored uniform trousers';o.data.materials[0]=slacks
 elif o.name.startswith('Wardrobe • sculpted trainer'):
  o.name=o.name.replace('Wardrobe • sculpted trainer','Cast polished shoe')
  for i in range(len(o.data.materials)):o.data.materials[i]=shoes
def mesh(name,vs,faces,material,where='surface',indices=None,extras=None):
 m=bpy.data.meshes.new(name);m.from_pydata(vs,[],faces);m.update();o=bpy.data.objects.new(name,m);scene.collection.objects.link(o)
 if isinstance(material,list):
  for a in material:m.materials.append(a)
 else:m.materials.append(material)
 for p in m.polygons:p.use_smooth=True;p.material_index=indices[p.index] if indices else 0
 groups={}
 for i,v in enumerate(vs):
  w=weights_at(v) if where=='surface' else {where:1.0}
  for n,k in w.items():
   if n not in groups:groups[n]=o.vertex_groups.new(name=n)
   groups[n].add([i],k,'REPLACE')
 mod=o.modifiers.new('VK cast skeletal deformation','ARMATURE');mod.object=rig;mod.use_deform_preserve_volume=True;o.parent=rig
 if extras:
  for k,v in extras.items():o[k]=v
 return o
def front(x,z,offset=.038):
 ray=Vector((x,-1,z));forward=Vector((0,1,0))
 hit=bvh.ray_cast(ray,forward,2)[0]
 cloth_hit=coat_bvh.ray_cast(ray,forward,2)[0]
 target=(hit.y if hit else -.13)-offset
 if cloth_hit:target=min(target,cloth_hit.y-.012-max(0,offset-.048))
 return (x,target,z)
def patch(name,rows,material,offset=.04,extras=None):
 # Each row weights to actual underlying anatomy; fitted curved front surfaces.
 vs=[];fs=[];n=12
 for i,(z,lo,hi) in enumerate(rows):
  for j in range(n+1):vs.append(front(lo+(hi-lo)*j/n,z,offset))
  if i:
   for j in range(n):
    a=(i-1)*(n+1)+j;fs.append((a,a+1,a+n+2,a+n+1))
 return mesh(name,vs,fs,material,extras=extras)
# Clean broad V shirt insert, two pointed lapels and cravat, physically follows
# torso contour; no body paint or free-floating cubes.
patch('Cast cream shirt insert',[(1.205,-.012,.012),(1.24,-.025,.025),(1.30,-.036,.036),(1.37,-.049,.049),(1.43,-.050,.050),(1.478,-.041,.041)],linen,.056)
for side in (-1,1):
 rows=[(1.235,.010,.022),(1.29,.017,.045),(1.36,.035,.079),(1.405,.040,.102),(1.445,.038,.087),(1.47,.040,.081)]
 rows=[(z,min(side*a,side*b),max(side*a,side*b)) for z,a,b in rows]
 patch('Cast tailored lapel '+str(side),rows,trim,.063)
patch('Cast role cravat',[(1.270,-.005,.005),(1.296,-.020,.020),(1.392,-.017,.017),(1.431,-.026,.026),(1.451,-.018,.018)],cravat,.072)
def disc(name,x,z,rx,rz,material,offset=.052,extras=None):
 c=front(x,z,offset);vs=[c]+[front(x+rx*cos(2*pi*i/24),z+rz*sin(2*pi*i/24),offset+.001) for i in range(24)]
 fs=[(0,i+1,(i+1)%24+1) for i in range(24)]
 return mesh(name,vs,fs,material,extras=extras)
for i,z in enumerate([1.070,1.143,1.216]):disc('Cast brass coat button '+str(i),.009,z,.009,.009,gold,.065)
disc('Cast embroidered oval name badge',-.103,1.379,.033,.013,badge,.069)
# Belt reader attaches to uniform for turnstile hosts.
patch('OptionalReader | ticket scanner case',[(1.026,.100,.150),(1.047,.100,.150),(1.116,.10,.15),(1.129,.108,.142)],trim,.057,{'castAccessory':'reader'})
patch('OptionalReader | ticket scanner face',[(1.078,.11,.14),(1.115,.11,.14)],badge,.061,{'castAccessory':'reader'})
# Role apron. Rounded scalloped hem and upper bib over coat; a real curved
# mesh follows body rather than a flat plane crossing limbs.
rows=[(.66,-.10,.10),(.70,-.145,.145),(.77,-.16,.16),(.85,-.171,.171),(.93,-.17,.17),(1.02,-.166,.166),(1.085,-.148,.148),(1.14,-.116,.116),(1.22,-.082,.082),(1.29,-.070,.070)]
def apron_panel(name,rows,material,float_offset=0):
 vs=[];fs=[];n=20
 for i,(z,lo,hi) in enumerate(rows):
  for j in range(n+1):
   x=lo+(hi-lo)*j/n;side=(x/max(abs(lo),abs(hi)))**2
   # Smooth fabric bridges the trouser split rather than clinging to each thigh.
   y=(-.203+.026*side) if z<=1.02 else front(x,z,.067)[1]
   vs.append((x,y-float_offset-(.046*min(1,max(0,(1.14-z)/.12)) if female else 0),z))
  if i:
   for j in range(n):
    a=(i-1)*(n+1)+j;fs.append((a,a+1,a+n+2,a+n+1))
 return mesh(name,vs,fs,material,extras={'castAccessory':'apron'})
apron_panel('OptionalApron | woven shop apron',rows,apron)
apron_panel('OptionalApron | patch pocket',[(.80,-.062,.062),(.86,-.071,.071),(.91,-.071,.071)],trim,.009)
if female:
 # Subtle A-line skirt and soft folds over the opaque trousers/tights.
 # Fitted real waist and a wider hem preserve the female shopkeeper silhouettes.
 vs=[];fs=[];n=64
 for i,(z,rx,ry) in enumerate([(.55,.255,.163),(.61,.25,.16),(.71,.244,.15),(.81,.232,.146),(.91,.220,.140),(.98,.191,.124),(1.03,.178,.117)]):
  for j in range(n):
   a=2*pi*j/n;pleat=1+.027*cos(12*a)*(1-i/7)
   blend=min(1,max(0,(1.03-z)/.2));vs.append((rx*cos(a)*pleat*(1.07+.08*blend),-.021+ry*sin(a)*pleat*(1.12+.24*blend),z))
  if i:
   for j in range(n):fs.append(((i-1)*n+j,(i-1)*n+(j+1)%n,i*n+(j+1)%n,i*n+j))
 mesh('OptionalSkirt | tailored A-line skirt',vs,fs,skirtmat,'root',extras={'castAccessory':'skirt'})
# Shoulder flashes for hotel and gate cast uniforms.
for side in [-1,1]:
 # capsule-like trapezoidal shoulder tab hugs top of upper sleeve T pose.
 vs=[(side*x,y,z) for x,y,z in [( .137,-.044,1.494),(.222,-.036,1.490),(.238,.011,1.477),(.144,.022,1.493)]]
 mesh('OptionalFlashes | brass shoulder tab '+str(side),vs,[(0,1,2,3)],gold,extras={'castAccessory':'flashes'})
# Smooth fitted peaked cap option for Casey's. Head-rigid; separate crest,
# fabric dome and visor apply actual role palette.
def ring_surface(name,rows,material,extras=None,n=48):
 vs=[];fs=[]
 for i,(rx,ry,y,z) in enumerate(rows):
  for j in range(n):a=2*pi*j/n;vs.append((rx*cos(a),y+ry*sin(a),z))
  if i:
   for j in range(n):fs.append(((i-1)*n+j,(i-1)*n+(j+1)%n,i*n+(j+1)%n,i*n+j))
 return mesh(name,vs,fs,material,'head',extras=extras)
ring_surface('OptionalCap | wool crown',[(.085,.101,-.031,1.704),(.09,.104,-.031,1.720),(.086,.099,-.031,1.756),(.070,.083,-.031,1.779),(.016,.025,-.031,1.790),(.001,.001,-.031,1.793)],trim,{'castAccessory':'cap'})
vs=[];fs=[]
for i in range(31):
 a=-pi/2+pi*i/30
 for j in range(6):
  t=j/5;rx=.081+.019*t;ry=.09+.075*t;vs.append((rx*sin(a),-.030-ry*cos(a),1.712-.016*t+.009*sin(a)**2))
  if i and j:
   k=(i-1)*6+j-1;fs.append((k,k+1,k+7,k+6))
mesh('OptionalCap | curved peak',vs,fs,trim,'head',extras={'castAccessory':'cap'})
# Original tapered low bun at rear of head for female cast, with separately
# switchable ponytail. Close-fitted crown remains textured from original rig.
if female:
 def ellipsoid(name,c,r,material,detail=0,extra=None):
  vs=[];fs=[];n=40;nr=22
  for i in range(nr+1):
   p=pi*i/nr
   for j in range(n):
    a=2*pi*j/n;wave=1+detail*cos(14*a+3*p)*sin(p)**2
    vs.append((c[0]+r[0]*cos(a)*sin(p)*wave,c[1]+r[1]*sin(a)*sin(p)*wave,c[2]+r[2]*cos(p)*wave))
    if i:fs.append(((i-1)*n+j,(i-1)*n+(j+1)%n,i*n+(j+1)%n,i*n+j))
  return mesh(name,vs,fs,material,'head',extras=extra)
 # Crown is sculpted to the latest female face, not a male quiff plus bun.
 # A ray-fitted continuous hairline preserves forehead, temples and exposed ears.
 for o in list(bpy.data.objects):
  if o.name.startswith('Classic swept hair'):bpy.data.objects.remove(o,do_unlink=True)
 center=Vector((0,-.025,1.665))
 vs=[];fs=[];n=96;nr=36
 for i in range(nr+1):
  t=i/nr
  for j in range(n):
   a=2*pi*j/n
   # sweep off face, curve around temples and cover nape behind ear.
   limit=1.28+.72*max(0,-cos(a))**.8+.20*(1-abs(cos(a)))+.06*sin(a+.4)
   p=max(.002,t*limit);direction=Vector((sin(a)*sin(p),-cos(a)*sin(p),cos(p)))
   hit=bvh.ray_cast(center+direction*.26,-direction,.30)[0]
   if hit is None:hit=center+direction*.075
   ripple=(.0012*cos(58*(sin(a)*sin(p)+.36*cos(a)*sin(p))+.4*sin(p*4)))*min(1,(1-t)*8)
   quiff=.008*math.exp(-((a-.65+pi)%(2*pi)-pi)**2/.75-((p-.72)/.55)**2)
   vol=.001+.007*(1-t*t)+quiff*min(1,(1-t)*5)+ripple
   vs.append(tuple(hit+direction*vol))
   if i:
    fs.append(((i-1)*n+j,(i-1)*n+(j+1)%n,i*n+(j+1)%n,i*n+j))
 # ensure hair faces point away from head; cap has zero physically hanging strips.
 me=mesh('Cast sculpted swept-back crown',vs,fs,hair,'head')
 for face in me.data.polygons:
  if face.normal.dot(face.center-center)<0:face.flip()
 me.data.update()
 ellipsoid('OptionalBun | sculpted gathered coil',(0,.063,1.669),(.057,.049,.053),hair,.065,{'castAccessory':'bun'})
 # Four subtly ribbed overlapping locks follow bun surface, not loose spheres.
 for k in range(4):
  a=k*pi/2;ellipsoid('OptionalBun | sculpted gathered lock '+str(k),(.025*cos(a),.096,1.669+.024*sin(a)),(.028,.022,.025),hair_high,.075,{'castAccessory':'bun'})
 # Ponytail tie and a long gathered section for Main Street welcome.
 ellipsoid('OptionalPonytail | band',(0,.068,1.713),(.034,.044,.029),trim,.035,{'castAccessory':'ponytail'})
 ellipsoid('OptionalPonytail | flowing gathered locks',(0,.090,1.607),(.040,.045,.102),hair,.10,{'castAccessory':'ponytail'})
# Use existing packed skin/hair textures; preserve exact texture atlas as
# authored in the player model. Reassign all source shaders for standard glTF.
def tex_material(name,image=None,rgba=(1,1,1,1),rough=.65,alpha=False,normal=None):
 m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=rgba
 nt=m.node_tree;bs=nt.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=rgba;bs.inputs['Roughness'].default_value=rough
 if image:
  t=nt.nodes.new('ShaderNodeTexImage');t.image=image;nt.links.new(t.outputs['Color'],bs.inputs['Base Color'])
  if alpha:nt.links.new(t.outputs['Alpha'],bs.inputs['Alpha']);m.surface_render_method='DITHERED'
 if normal:
  t=nt.nodes.new('ShaderNodeTexImage');t.image=normal
  node=nt.nodes.new('ShaderNodeNormalMap');node.inputs['Strength'].default_value=.19;nt.links.new(t.outputs['Color'],node.inputs['Color']);nt.links.new(node.outputs[0],bs.inputs['Normal'])
 return m
img=bpy.data.images.load(str(ROOT/'skin-base-baked.png'));img.pack()
skin=tex_material('VK Skin • baked PBR',img,rough=.60,normal=bpy.data.images.get('skin-normal.webp'))
body.data.materials.clear();body.data.materials.append(skin)
for p in body.data.polygons:p.material_index=0
# Retain full skin in source, remove hidden sections for small mobile model.
bm=bmesh.new();bm.from_mesh(body.data);covered=[]
for face in bm.faces:
 c=face.calc_center_median()
 if abs(c.x)<.64 and c.z<1.436 and (c.z>.101 or c.z<.068):covered.append(face)
bmesh.ops.delete(bm,geom=covered,context='FACES');bm.to_mesh(body.data);bm.free();body.data.update()
hairmat=tex_material('VK Swept Hair',bpy.data.images['hair-short04.webp'],rgba=(.053,.031,.020,1),rough=.76,alpha=True)
browmat=tex_material('VK Natural Eyebrows',bpy.data.images['hair-eyebrow001.webp'],rgba=(.09,.045,.023,1),rough=.72,alpha=True)
iris=tex_material('VK Iris',bpy.data.images['eye-brown.webp'],rough=.23)
for o in bpy.data.objects:
 if o.type!='MESH':continue
 mat=None
 if o.name.startswith('Classic swept hair'):mat=hairmat
 elif o.name.startswith('Natural eyebrows'):mat=browmat
 elif o.name.startswith('Iris '):mat=iris
 if mat:o.data.materials.clear();o.data.materials.append(mat)
 for mod in list(o.modifiers):
  if mod.type!='ARMATURE':
   if o.name.startswith('Cast polished shoe') or (mod.type=='SUBSURF' and o.name.startswith(('Cast fitted uniform','Cast tailored uniform'))):
    bpy.context.view_layer.objects.active=o
    try:bpy.ops.object.modifier_apply(modifier=mod.name)
    except RuntimeError:o.modifiers.remove(mod)
   else:o.modifiers.remove(mod)
# Keep only two staff animations, no walking or sitting in fixed shop/scanner
# footprint, and include source for reusing the rig in future uniform releases.
for tr in list(rig.animation_data.nla_tracks):
 if not any(s.action and s.action.name in ('Idle','Wave') for s in tr.strips):rig.animation_data.nla_tracks.remove(tr)
 else:tr.mute=False
for a in list(bpy.data.actions):
 if a.name not in ('Idle','Wave'):bpy.data.actions.remove(a)
bpy.ops.object.select_all(action='DESELECT');rig.select_set(True)
for o in bpy.data.objects:
 if o.type=='MESH' and o.parent==rig:o.select_set(True)
bpy.context.view_layer.objects.active=rig
out=ROOT/('female-staff.glb' if female else 'male-staff.glb')
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',use_selection=True,export_apply=False,export_extras=True,export_animations=True,export_animation_mode='ACTIONS',export_anim_single_armature=True,export_optimize_animation_size=True,export_skins=True,export_all_influences=False,export_influence_nb=4,export_yup=True)
import json,struct
raw=out.read_bytes();head=struct.unpack('<5I',raw[:20]);ln=head[3];doc=json.loads(raw[20:20+ln]);binary=raw[20+ln:]
for m in doc['materials']:
 if m.get('name')=='VK Swept Hair':m['pbrMetallicRoughness']['baseColorFactor']=[.053,.031,.020,1]
 if m.get('name')=='VK Natural Eyebrows':m['pbrMetallicRoughness']['baseColorFactor']=[.09,.045,.023,1]
new=json.dumps(doc,separators=(',',':')).encode();new+=b' '*((-len(new))%4);out.write_bytes(struct.pack('<5I',head[0],head[1],20+len(new)+len(binary),len(new),head[4])+new+binary)
print('COMPLETE',out,len(doc['meshes']),[a['name'] for a in doc.get('animations',[])],flush=True)
