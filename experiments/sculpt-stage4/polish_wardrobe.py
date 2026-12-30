"""Step 4 garment improvement, preserving exact Step 3 head and Step 4 rig.
Replace the temporary body-colour cloth shells with better fitted standalone
wardrobe objects, real ribbing, trim, rounded trainers and optional lanyard."""
from pathlib import Path
import bpy, math, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
from math import sin,cos,pi
ROOT=Path(__file__).resolve().parent
sc=bpy.context.scene;rig=bpy.data.objects['VK Avatar Rig'];body=next(o for o in bpy.data.objects if o.name.startswith('Male base'))
for o in list(bpy.data.objects):
 if o.name.startswith(('Wardrobe •','Accessory •')):bpy.data.objects.remove(o,do_unlink=True)
rig.animation_data.action=None
for p in rig.pose.bones:p.rotation_quaternion=(1,0,0,0);p.location=(0,0,0)
sc.frame_set(1);bpy.context.view_layer.update()
per=[{body.vertex_groups[g.group].name:float(g.weight) for g in v.groups} for v in body.data.vertices]
bvh=BVHTree.FromPolygons([v.co for v in body.data.vertices],[p.vertices[:] for p in body.data.polygons],all_triangles=False)
tree=KDTree(len(body.data.vertices))
for v in body.data.vertices:tree.insert(v.co,v.index)
tree.balance()
def weights_at(p):return per[tree.find(Vector(p))[1]]
def bind(ob,ws):
    groups={}
    for i,w in enumerate(ws):
        for name,v in w.items():
            if name not in groups:groups[name]=ob.vertex_groups.new(name=name)
            groups[name].add([i],v,'REPLACE')
    mod=ob.modifiers.new('VK skeletal deformation','ARMATURE');mod.object=rig;mod.use_deform_preserve_volume=True;ob.parent=rig
def mat(name,col,rough=.8,metal=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*col,1);b=m.node_tree.nodes.get('Principled BSDF');b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;return m
navy=mat('Park varsity | deep navy wool',(.016,.035,.077))
ivory=mat('Park varsity | cream sleeves',(.62,.58,.49))
rib=mat('Park varsity | ribbed midnight knit',(.012,.021,.035))
gold=mat('Park varsity | brass zipper',(.49,.28,.075),.38,.45)
pocket=mat('Park varsity | welt seam',(.022,.046,.083))
denim=mat('Park trousers | dark indigo denim',(.022,.049,.091))
stitch=mat('Park trousers | subtle stitch',(.065,.10,.14))
shoe=mat('Park trainers | warm white leather',(.72,.70,.64),.57)
sole=mat('Park trainers | charcoal rubber',(.018,.025,.036),.82)
rubber=mat('Park trainers | off-white midsole',(.56,.56,.51),.86)
laces=mat('Park trainers | woven laces',(.79,.77,.7),.79)
blue=mat('Lanyard | rich blue fabric',(.016,.045,.16),.66)
enamel=mat('Lanyard | gold enamel',(.78,.48,.10),.31,.4)
# Restore skin shader using the approved colour/lip branch, without the old
# world-coordinate garment mask (which incorrectly coloured hands during animation).
skin=body.data.materials[0];nt=skin.node_tree;bs=nt.nodes.get('Principled BSDF')
lip=next(n for n in nt.nodes if n.type=='MIX_RGB' and n.blend_type=='MIX' and n.inputs[2].default_value[0]>.40 and n.inputs[2].default_value[0]<.45)
for link in list(bs.inputs['Base Color'].links):nt.links.remove(link)
nt.links.new(lip.outputs[0],bs.inputs['Base Color'])
# A neutral compression layer uses rest-pose material indices; independent of animation.
base=mat('Base layer | modest dark training top and shorts',(.065,.082,.105))
body.data.materials.append(base)
for p in body.data.polygons:
 c=p.center;p.material_index=1 if (.69<c.z<1.39 and abs(c.x)<.145) else 0
def mesh(name,vs,fs,mats,ws,indices=None):
    m=bpy.data.meshes.new(name);m.from_pydata(vs,[],fs);m.update()
    o=bpy.data.objects.new(name,m);sc.collection.objects.link(o)
    for mat in mats:m.materials.append(mat)
    for p in m.polygons:p.use_smooth=True;p.material_index=indices[p.index] if indices else 0
    bind(o,ws);return o
def shell(name,selector,offset,mats,mi):
    polys=[p for p in body.data.polygons if selector(p.center)]
    used=sorted({i for p in polys for i in p.vertices});mp={i:j for j,i in enumerate(used)}
    vs=[]
    for i in used:
        v=body.data.vertices[i];x,y,z=v.co
        d=offset(Vector((x,y,z)))
        vs.append(v.co+v.normal*d)
    fs=[[mp[i] for i in p.vertices] for p in polys]
    o=mesh(name,vs,fs,mats,[per[i] for i in used],[mi(p.center) for p in polys])
    uv=o.data.uv_layers.new(name='Garment UV')
    for p,sp in zip(o.data.polygons,polys):
        for l,sl in zip(p.loop_indices,sp.loop_indices):uv.data[l].uv=body.data.uv_layers.active.data[sl].uv
    sub=o.modifiers.new('Smooth fabric profile','SUBSURF');sub.levels=1;sub.render_levels=1
    solid=o.modifiers.new('Seam thickness','SOLIDIFY');solid.thickness=.003;solid.offset=-1
    o['WardrobeSlot']=name;return o
# Shoulder/trap and collar actual T-pose geometry. Loose woven shell, snug cuffs.
wrist=abs(rig.data.bones['wrist.L'].head_local.x)
def in_jacket(c):
    x=abs(c.x);z=c.z
    # collar sits at base of neck; include whole shoulder and trapezius.
    cap=1.48 if x<.065 else (1.515 if x<.14 else 1.58)
    return 1.002<z<cap and x<wrist-.018
def coat_offset(v):
 x=abs(v.x)
 if x>wrist-.065:return .011
 return .023+.010*math.exp(-((v.z-1.15)/.13)**2) if x<.22 else .019
def coat_index(c):
 x=abs(c.x)
 if c.z<1.041 or x>wrist-.063 or c.z>1.466 and x<.105:return 2
 return 1 if x>.22 else 0
jacket=shell('Wardrobe • tailored varsity jacket',in_jacket,coat_offset,[navy,ivory,rib],coat_index)
pants=shell('Wardrobe • straight-fit denim',lambda c:.084<c.z<1.036 and abs(c.x)<.30,lambda v:.022+.009*math.exp(-((v.z-.42)/.32)**2),[denim],lambda c:0)
# Subtle tailored details sit just outside actual cloth surface and carry weights
# from the source anatomy rather than being disconnected static marks.
def front(x,z,extra):
 hit=bvh.ray_cast(Vector((x,-1,z)),Vector((0,1,0)),2)[0]
 return Vector((x,(hit.y if hit else -.13)-extra,z))
def strip(name,points,width,material,stereo=False):
 vs=[];fs=[]
 for i,p in enumerate(points):
  tangent=(points[min(i+1,len(points)-1)]-points[max(0,i-1)]).normalized()
  cross=Vector((tangent.z,0,-tangent.x)).normalized()*width/2
  vs.extend([p-cross,p+cross])
  if i:fs.append((i*2-2,i*2-1,i*2+1,i*2))
 o=mesh(name,vs,fs,[material],[weights_at(v) for v in vs]);mod=o.modifiers.new('Trim thickness','SOLIDIFY');mod.thickness=.002;return o
zipper=[front(0,z,.047) for z in np.linspace(1.045,1.454,30)]
strip('Wardrobe • zipper track',zipper,.013,rib)
strip('Wardrobe • fine brass zipper',zipper,.0035,gold)
for side in [-1,1]:
 ps=[front(side*x,z,.046) for x,z in zip(np.linspace(.042,.125,18),np.linspace(1.11,1.165,18))]
 strip('Wardrobe • angled welt pocket '+str(side),ps,.009,pocket)
# Rounded trainers; no individual toe outlines. Rigid foot geometry with collars
# that smoothly transfer to the lower leg. Rounded cross sections authored along y.
def shoe_geom(side):
 cx=side*.164
 sections=[(-.241,.024,.048),(-.227,.048,.067),(-.193,.066,.082),(-.144,.072,.090),(-.087,.070,.109),(-.037,.064,.142),(.016,.057,.145),(.047,.050,.116),(.066,.026,.077)]
 n=24;vs=[];fs=[];ix=[];weights=[]
 for i,(y,w,h) in enumerate(sections):
  for j in range(n):
   a=2*pi*j/n
   x=cx+w*cos(a);z=.023+(h-.023)*(max(0,sin(a))**.56) if sin(a)>=0 else .023+.017*sin(a)
   vs.append((x,y,z))
   if z>.115:
    f=min(.70,(z-.115)/.041);weights.append({'foot.'+('L' if side>0 else 'R'):1-f,'lowerleg01.'+('L' if side>0 else 'R'):f})
   else:weights.append({'foot.'+('L' if side>0 else 'R'):1.})
   if i:
    fs.append(((i-1)*n+j,(i-1)*n+(j+1)%n,i*n+(j+1)%n,i*n+j))
    ix.append(2 if sin(a)<-.55 else 1 if sin(a)<.1 else 0)
 fs.extend([tuple(reversed(range(n))),tuple(range((len(sections)-1)*n,len(sections)*n))]);ix.extend([1,1])
 o=mesh('Wardrobe • sculpted trainer '+('L' if side>0 else 'R'),vs,fs,[shoe,rubber,sole],weights,ix)
 sub=o.modifiers.new('Rounded toe and sole','SUBSURF');sub.levels=1;sub.render_levels=1
 return o
for s in [-1,1]:shoe_geom(s)
# Optional lanyard: dense interpolated sampling from collar to medal stops
# long straight chords from intersecting the jacket.
ctrl=[(-.05,1.496),(-.075,1.442),(-.09,1.37),(-.08,1.31),(-.046,1.25),(0,1.205),(.046,1.25),(.08,1.31),(.09,1.37),(.075,1.442),(.05,1.496)]
p=[]
for i in range(len(ctrl)-1):
 a=ctrl[i];b=ctrl[i+1]
 for t in np.linspace(0,1,7,endpoint=False):p.append(front(a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t,.051))
p.append(front(*ctrl[-1],.051))
lanyard=strip('Accessory • optional pin lanyard',p,.017,blue);lanyard['WardrobeSlot']='lanyard';lanyard['Togglable']=True
# Decorative circular pins on the ribbon. They are fixed cosmetics, not inventory data.
def coin(name,x,z,r):
 center=front(x,z,.060);vs=[tuple(center)]+[(center.x+r*cos(2*pi*i/20),center.y-.001,center.z+r*sin(2*pi*i/20)) for i in range(20)]
 fs=[(0,1+i,1+(i+1)%20) for i in range(20)]
 o=mesh(name,vs,fs,[enamel],[weights_at(Vector(v)) for v in vs]);th=o.modifiers.new('Pin thickness','SOLIDIFY');th.thickness=.002;o['WardrobeSlot']='lanyard';return o
coin('Accessory • lanyard medallion',0,1.205,.020)
coin('Accessory • lanyard pin A',-.080,1.31,.009)
coin('Accessory • lanyard pin B',.090,1.37,.009)
rig['Wardrobe']='Separate varsity, denim, trainers, optional decorative lanyard'
# Keep all source geometry and controls; no live game replacement.
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Virtual-Kingdom-Avatar-Rigged-Polished.blend'),compress=True)
print('POLISHED WARDROBE SAVED',flush=True)
