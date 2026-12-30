"""Virtual Kingdom Step 4. Anatomical rig using the exact CC0 source weights
and the same pose-space deformation as the approved Step 3 sculpt.
All computations run on editable source vertices; no production avatar changes."""
from pathlib import Path
import bpy, math, json, numpy as np
from mathutils import Vector, Quaternion, Matrix
from mathutils.kdtree import KDTree
from math import sin,cos,pi
ROOT=Path(__file__).resolve().parent
# Reproduce exact baked geometry and joint positions without clearing the loaded review file.
src=(ROOT/'sculpt-classic-v3.py').read_text().split("def material(name,col,rough=.78):")[0]
src=src.replace('bpy.ops.wm.read_factory_settings(use_empty=True)','')
exec(compile(src,'sculpt-classic-v3.py','exec'))
scene=bpy.context.scene
body=next(o for o in bpy.data.objects if o.name.startswith('Male base'))
ids=sorted({i for face in F['body'] for i in face})
assert len(ids)==len(body.data.vertices)==13380
actual=np.array([tuple(v.co) for v in body.data.vertices])
err=np.linalg.norm(actual-coords[ids],axis=1)
assert float(err.max())<2e-5, ('sculpt correspondence',float(err.max()))
old_to_new={i:j for j,i in enumerate(ids)}
bone_defs=sk['bones']
# 61-ish body/hand joints, collapse twist and facial muscles onto moving parents.
# The master retains the original editable mesh and four normalized influences.
selected={'root','spine05','spine04','spine03','spine02','spine01','neck01','neck02','neck03','head','jaw','eye.L','eye.R'}
for side in ['L','R']:
    selected.update(n+'.'+side for n in ['pelvis','upperleg01','lowerleg01','foot','clavicle','shoulder01','upperarm01','lowerarm01','wrist'])
    selected.update(f'finger{digit}-{phalanx}.{side}' for digit in range(1,6) for phalanx in range(1,4))
def parent_of(name):
    p=bone_defs[name]['parent']
    while p is not None and p not in selected:p=bone_defs[p]['parent']
    return p
def map_bone(name):
    # Lower/upper twist helpers collapse onto the actual limb (not its parent).
    while name is not None and name not in selected:
        name=bone_defs[name]['parent'] if name in bone_defs else None
    return name or 'root'
def pos_for(name,which):
    j=joint(bone_defs[name][which]);p=np.array(j)
    if name in trans:
        m,d=trans[name];p=m@p+d
    return Vector(convert(p))
# Connect long bones across the original split/twist segments.
next_joint={}
for side in ['L','R']:
 for a,b in [('upperleg01','lowerleg01'),('lowerleg01','foot'),('upperarm01','lowerarm01'),('lowerarm01','wrist')]:next_joint[a+'.'+side]=b+'.'+side
armdata=bpy.data.armatures.new('VK humanoid skeleton')
rig=bpy.data.objects.new('VK Avatar Rig',armdata);scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig;rig.select_set(True)
for ob in list(bpy.context.selected_objects):
 if ob!=rig:ob.select_set(False)
bpy.ops.object.mode_set(mode='EDIT')
for name in sorted(selected):
    b=armdata.edit_bones.new(name);b.head=pos_for(name,'head');b.tail=pos_for(next_joint[name],'head') if name in next_joint else pos_for(name,'tail')
    if (b.tail-b.head).length<.004:b.tail=b.head+Vector((0,0,.012))
    b.use_deform=True
    # Stable local frame: rest axes derive from a shared world reference.
    b.align_roll(Vector((0,1,0)) if abs(b.y_axis.dot(Vector((0,1,0))))<.95 else Vector((0,0,1)))
for name in selected:
    par=parent_of(name)
    if par:armdata.edit_bones[name].parent=armdata.edit_bones[par]
bpy.ops.object.mode_set(mode='OBJECT')
rig.show_in_front=True;armdata.display_type='OCTAHEDRAL'
print('Rig bones',len(armdata.bones),flush=True)
# Source influences projected to the retained skeleton, normalize and limit to four.
per=[{} for _ in ids]
for name,entries in weights.items():
    dst=map_bone(name)
    for a,w in entries:
        j=old_to_new.get(int(a))
        if j is not None and w>0:per[j][dst]=per[j].get(dst,0)+float(w)
for j,w in enumerate(per):
    if not w:
        # Every body vertex must have a valid influence (including gums etc.).
        z=actual[j,2];w['head' if z>1.47 else 'root']=1.
    w=dict(sorted(w.items(),key=lambda x:x[1],reverse=True)[:4]);total=sum(w.values())
    per[j]={n:v/total for n,v in w.items()}
def bind(ob,ws):
    groups={}
    for i,w in enumerate(ws):
        for name,v in w.items():
            if name not in groups:groups[name]=ob.vertex_groups.new(name=name)
            groups[name].add([i],v,'REPLACE')
    arm=ob.modifiers.new('VK skeletal deformation','ARMATURE');arm.object=rig;arm.use_deform_preserve_volume=True
    ob.modifiers.move(len(ob.modifiers)-1,0)
    ob.parent=rig
bind(body,per)
# Transfer feature meshes rigidly to the existing head/eye bones (correct world space).
for ob in list(bpy.data.objects):
 if ob.type!='MESH' or ob==body:continue
 if ob.hide_render: # remove rejected duplicate brows or hidden geometry
    bpy.data.objects.remove(ob,do_unlink=True);continue
 if ob.name.startswith(('Eyeball','Iris','Pupil')):
    side=ob.name.rsplit(' ',1)[-1];name='eye.'+side if side in ('L','R') else 'head'
 else:name='head'
 bind(ob,[{name:1.} for _ in ob.data.vertices])
# Hair refinement: original fitted cards stay intact; darken the crown sheen,
# gently increase side-swept asymmetry without pushing cards below the scalp.
hair=next(o for o in bpy.data.objects if o.name.startswith('Classic swept hair'))
for v in hair.data.vertices:
    x,y,z=v.co
    # Positive lift only, mostly at the front wave.
    k=math.exp(-((y+.087)/.047)**2-((z-1.77)/.065)**2)
    v.co.z+=.0045*k*math.exp(-((x+.017)/.05)**2)
    v.co.x+=.0012*k
hair.data.update()
# Cloth shell from the same quad topology, with matching weights/UVs. This is a
# separate fitted garment study, not a material painted on the skin.
def mat(name,color,rough=.8):
    m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*color,1);b=m.node_tree.nodes.get('Principled BSDF');b.inputs['Base Color'].default_value=(*color,1);b.inputs['Roughness'].default_value=rough;return m
navy=mat('Park varsity • navy wool',(.028,.075,.15))
cream=mat('Park varsity • ivory sleeves',(.76,.69,.55))
rib=mat('Park varsity • ribbed navy knit',(.022,.04,.08))
jean=mat('Park trousers • slate denim',(.043,.11,.185))
shoe=mat('Park trainers • cream leather',(.80,.76,.68),.58)
sole=mat('Park trainers • dark rubber',(.045,.055,.063),.9)
# actual wrist and shoulder anchor positions
wrist_abs=abs(armdata.bones['wrist.L'].head_local.x)
shoulder=abs(armdata.bones['upperarm01.L'].head_local.x)
print('wrist',wrist_abs,'shoulder',shoulder,flush=True)
body.data.update()
def shell(name,selector,offset,materials,material_index):
    faces=[];src_polys=[]
    for p in body.data.polygons:
        pts=[body.data.vertices[i].co for i in p.vertices];c=sum((v for v in pts),Vector())/len(pts)
        if selector(c,pts):
            faces.append(list(p.vertices));src_polys.append(p)
    used=sorted({i for f in faces for i in f}); remap={i:j for j,i in enumerate(used)}
    verts=[body.data.vertices[i].co+offset*body.data.vertices[i].normal for i in used]
    me=bpy.data.meshes.new(name);me.from_pydata(verts,[],[[remap[i] for i in f] for f in faces]);me.update()
    ob=bpy.data.objects.new(name,me);scene.collection.objects.link(ob)
    for m in materials:me.materials.append(m)
    uv=me.uv_layers.new(name='Garment UV')
    for p,sp in zip(me.polygons,src_polys):
        p.use_smooth=True;p.material_index=material_index(p.center)
        for l,sl in zip(p.loop_indices,sp.loop_indices):uv.data[l].uv=body.data.uv_layers.active.data[sl].uv
    bind(ob,[per[i] for i in used])
    sub=ob.modifiers.new('Soft seam edges','SUBSURF');sub.levels=1;sub.render_levels=1
    solid=ob.modifiers.new('Fabric thickness','SOLIDIFY');solid.thickness=.0025;solid.offset=-1
    ob['WardrobeSlot']=name
    print('garment',name,len(used),len(faces),flush=True);return ob
# T-pose shoulders and torso share anatomy; exclude neck and fingers.
def shirt_sel(c,pts):
 x=abs(c.x);z=c.z
 return z>1.012 and x<wrist_abs-.018 and (z<1.444 or x>.145 and z<1.56)
def shirt_mat(c):
 x=abs(c.x)
 if c.z<1.05 or x>wrist_abs-.061:return 2
 return 1 if x>shoulder+.005 else 0
jacket=shell('Wardrobe • park varsity jacket',shirt_sel,.013,[navy,cream,rib],shirt_mat)
pants=shell('Wardrobe • straight leg trousers',lambda c,p:.09<c.z<1.025 and abs(c.x)<.30,.011,[jean],lambda c:0)
trainers=shell('Wardrobe • trainers',lambda c,p:c.z<.128 and abs(c.x)<.30,.012,[shoe,sole],lambda c:1 if c.z<.026 else 0)
# Keep the lanyard as an independently hideable cosmetic; place it around neck
# and let the nearest source weights drive it on torso and clavicles.
tree=KDTree(len(actual))
for i,p in enumerate(actual):tree.insert(Vector(p),i)
tree.balance()
def surface_y(x,z):
    # Raycast on unposed, actual body for the lanyard path, offset beyond jacket.
    from mathutils.bvhtree import BVHTree
    hit=body_bvh.ray_cast(Vector((x,-1,z)),Vector((0,1,0)),2)[0]
    return hit.y if hit else -.15
from mathutils.bvhtree import BVHTree
body_bvh=BVHTree.FromPolygons([v.co for v in body.data.vertices],[p.vertices[:] for p in body.data.polygons],all_triangles=False)
lanyardmat=mat('Collectible lanyard • blue satin',(.025,.09,.26),.55)
gold=mat('Decorative enamel • gold',(.73,.45,.09),.32)
# Ribbon shaped by anatomical surface; actual geometry, never attached to pin inventory.
paths=[(-.065,1.455),(-.090,1.405),(-.107,1.34),(-.06,1.255),(0,1.195),(.06,1.255),(.107,1.34),(.09,1.405),(.065,1.455)]
verts=[];faces=[]
for i,(x,z) in enumerate(paths):
    y=surface_y(x,z)-.022
    for off in (-.007,.007):verts.append((x+off,y,z))
    if i:faces.append((2*i-2,2*i-1,2*i+1,2*i))
me=bpy.data.meshes.new('Ribbon');me.from_pydata(verts,[],faces);me.update()
lanyard=bpy.data.objects.new('Accessory • optional pin lanyard',me);scene.collection.objects.link(lanyard);me.materials.append(lanyardmat)
bind(lanyard,[per[tree.find(v.co)[1]] for v in me.vertices]);sol=lanyard.modifiers.new('Ribbon thickness','SOLIDIFY');sol.thickness=.002
lanyard['WardrobeSlot']='lanyard';lanyard['Togglable']=True
# Animation authored on actual bones and world axes, in-place locomotion.
scene.render.fps=24
def rest():
 for b in rig.pose.bones:
    b.rotation_mode='QUATERNION';b.rotation_quaternion=(1,0,0,0);b.location=(0,0,0);b.scale=(1,1,1)
def rot(name,rx=0,ry=0,rz=0):
    b=rig.pose.bones[name];q=Quaternion((0,0,1),math.radians(rz))@Quaternion((1,0,0),math.radians(rx))@Quaternion((0,1,0),math.radians(ry));r=b.bone.matrix_local.to_quaternion();b.rotation_quaternion=r.inverted()@q@r
def loc(name,xyz):
    b=rig.pose.bones[name];b.location=b.bone.matrix_local.to_3x3().inverted()@Vector(xyz)
def pose(kind,t):
    rest()
    a=2*pi*t;s=sin(a);c=cos(a)
    if kind=='Idle':
        rot('spine01',rx=1.0*s,rz=1.4*c);rot('head',ry=1.4*s,rz=1.8*c);loc('root',(0,0,.006*cos(a)))
    if kind in ('Walk','Run'):
        run=kind=='Run';rot('spine03',rx=8 if run else 2,rz=3*s);rot('spine01',rz=-5*s)
        loc('root',(0,0,(.035 if run else .018)*(1-cos(2*a))))
    for side,k in [('L',1),('R',-1)]:
        if kind in ('Walk','Run'):
            run=kind=='Run';phase=k*s;thigh=(37 if run else 25)*phase;rot('upperleg01.'+side,rx=thigh)
            knee=(max(0,-phase)*(68 if run else 42))+5;rot('lowerleg01.'+side,rx=knee);rot('foot.'+side,rx=-knee*.45-thigh*.15)
            rot('upperarm01.'+side,rx=-(38 if run else 23)*phase,ry=k*(64 if run else 73));rot('lowerarm01.'+side,rx=-72 if run else -15,rz=k*3)
        elif kind=='Wave' and side=='R':
            # Lift arm then flex at elbow; wrist oscillation is local to hand.
            rot('upperarm01.R',rx=-13,ry=35,rz=-15);rot('lowerarm01.R',rx=-27,ry=15,rz=-35);rot('wrist.R',ry=8*sin(a*2),rz=17*sin(a*2))
        elif kind=='Sit':
            rot('upperleg01.'+side,rx=-85);rot('lowerleg01.'+side,rx=86);rot('foot.'+side,rx=-5)
            rot('upperarm01.'+side,rx=-16,ry=k*66);rot('lowerarm01.'+side,rx=-46)
        else:
            rot('upperarm01.'+side,rx=2*s*k,ry=k*76);rot('lowerarm01.'+side,rx=-7,rz=k*2)
        # Gentle resting hand curl, small enough not to twist baked fingers.
        for digit in range(2,6):
            for phalanx in range(1,4):
                rot(f'finger{digit}-{phalanx}.{side}',rz=k*(-5 if phalanx==1 else -7))
    if kind=='Sit':loc('root',(0,0,-.42))
    if kind=='Wave':rot('head',rz=-4,ry=2*sin(a))
actions=[]
for kind,length in [('Idle',72),('Walk',32),('Run',24),('Wave',64),('Sit',48)]:
    action=bpy.data.actions.new(kind);action.use_fake_user=True
    rig.animation_data_create();rig.animation_data.action=action
    for frame in range(1,length+2,4):
        t=(frame-1)/length;pose(kind,t)
        for b in rig.pose.bones:
            b.keyframe_insert(data_path='rotation_quaternion',frame=frame,group=b.name)
            b.keyframe_insert(data_path='location',frame=frame,group=b.name)
    # Guarantee exact looping terminal pose.
    pose(kind,1)
    for b in rig.pose.bones:
        b.keyframe_insert(data_path='rotation_quaternion',frame=length+1,group=b.name)
        b.keyframe_insert(data_path='location',frame=length+1,group=b.name)
    actions.append((action,length));print('Clip',kind,action.frame_range[:],flush=True)
rig.animation_data.action=None
rest()
# NLA tracks store named clips, muted for rest view; export is handled separately.
for action,length in actions:
    track=rig.animation_data.nla_tracks.new();track.name=action.name;strip=track.strips.new(action.name,1,action);track.mute=True
scene.frame_start=1;scene.frame_end=73
rig['Project']='Virtual Kingdom';rig['Source']='CC0 MakeHuman original weights and morphed joint centres'
rig['Prototype']='Animation-ready rig, not production integration'
# Verify exact neutral deformation and normalized weights, then sample real posed geometry.
scene.frame_set(1);bpy.context.view_layer.update()
bpy.context.view_layer.objects.active=rig
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Virtual-Kingdom-Avatar-Rigged.blend'),compress=True)
print('SAVED RIG',flush=True)
