"""Reference-led editable male clay sculpt; no production avatar code touched.
Source anatomy and morphs: MakeHuman CC0, explicitly licensed in source headers.
Custom proportions, pose-space sculpt, brows and review scene by Virtual Kingdom.
"""
import bpy, math, json, sys, os, numpy as np
from pathlib import Path
from mathutils import Vector, Quaternion
from mathutils.bvhtree import BVHTree
from math import sin,cos,pi,exp,sqrt
ROOT=Path(__file__).resolve().parent; SRC=ROOT/'source'; OUT=ROOT/'renders-v6'
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
# Parse CC0 welded body and actual anatomical helper geometry.
V=[]; F={}; group=None
for line in (SRC/'base.obj').open():
    a=line.split()
    if not a: continue
    if a[0]=='v': V.append(tuple(map(float,a[1:4])))
    elif a[0]=='g': group=a[1];F.setdefault(group,[])
    elif a[0]=='f':F[group].append([int(t.split('/')[0])-1 for t in a[1:]])
V=np.array(V,dtype=float)
# True shape morphs rather than the old ring/ellipsoid face. Retain all loops.
morphs={
'caucasian-male-young':1,'universal-male-young-maxmuscle-averageweight':.80,'universal-male-young-maxmuscle-minweight':.18,
'head-square':.19,'head-age-decr':.75,'head-fat-incr':.14,'chin-width-incr':.12,'chin-bones-incr':.20,'chin-prominent-incr':.16,
'l-cheek-bones-incr':.25,'r-cheek-bones-incr':.25,'l-cheek-inner-incr':.35,'r-cheek-inner-incr':.35,'l-cheek-volume-incr':.18,'r-cheek-volume-incr':.18,
'nose-scale-horiz-decr':.10,'nose-scale-depth-decr':.12,'nose-point-up':.35,'nose-width1-decr':.10,'nose-point-width-incr':.35,'nose-nostrils-width-incr':.19,
'mouth-angles-up':.52,'mouth-upperlip-volume-incr':.29,'mouth-lowerlip-volume-incr':.30,'mouth-scale-horiz-incr':.42,'mouth-laugh-lines-out':.42,
'l-eye-scale-incr':.55,'r-eye-scale-incr':.55,'l-eye-height2-incr':.30,'r-eye-height2-incr':.30,'l-eye-height1-incr':.18,'r-eye-height1-incr':.18,'l-eye-height3-incr':.19,'r-eye-height3-incr':.19,'l-eye-bag-decr':.8,'r-eye-bag-decr':.8,'l-eye-bag-height-decr':.5,'r-eye-bag-height-decr':.5,
'l-eye-corner2-up':.20,'r-eye-corner2-up':.20,'l-ear-scale-decr':.21,'r-ear-scale-decr':.21}
for n,w in morphs.items():
    for l in (SRC/(n+'.target')).open():
        if not l.strip() or l.startswith('#'): continue
        a=l.split();V[int(a[0])]+=w*np.array(tuple(map(float,a[1:4])))
# Manual proportional sculpt, using the real continuous mesh and eye helper vertices.
# Slightly larger head and eye region for deliberate premium game stylisation.
X,Y,Z=V.T.copy()
def bell(x,w): return np.exp(-(x/w)**2)
def smooth(t): t=np.clip(t,0,1);return t*t*(3-2*t)
head=smooth((Y-6.74)/.58)
V[:,0]=X*(1+.075*head)
V[:,1]=Y+.055*(Y-6.75)*head-.15*smooth((Y-6.15)/.8)
V[:,2]=Z+.05*(Z-.35)*head
# Sculpt planes on forehead, jaw and cheek; avoid distorting eyelid rims.
# measured reference-specific alteration of actual mesh, not a procedural replacement.
X,Y,Z=V.T.copy()
front=smooth((Z-.56)/.53)
cheek=bell(abs(X)-.44,.23)*bell(Y-8.00,.25)*front
jaw=bell(abs(X)-.44,.23)*bell(Y-7.46,.24)
chin=bell(X,.30)*bell(Y-7.28,.19)*front
V[:,0]=X*(1-.045*jaw+.024*cheek)
V[:,2]=Z+.045*cheek+.045*chin
# Enlarge the orbital forms and bring lower-lid shape into the more stylised,
# younger proportions of our master reference. Both eyeball and lid mesh move.
X,Y,Z=V.T.copy()
for sign,group in [(1,'helper-l-eye'),(-1,'helper-r-eye')]:
    idx=sorted({i for f in F[group] for i in f})
    cx,cy,cz=V[idx].mean(0)
    g=bell(X-cx,.44)*bell(Y-cy,.34)*smooth((Z-.48)/.65)
    V[:,0]+=.135*(X-cx)*g+.045*sign*g
    V[:,1]+=.10*(Y-cy)*g
# Deliberate, gentle mouth corner lift and chin taper (not a grin).
X,Y,Z=V.T.copy()
corner=bell(abs(X)-.25,.13)*bell(Y-7.55,.17)*smooth((Z-.54)/.50)
V[:,1]+=.026*corner
V[:,0]*=1-.065*bell(Y-7.16,.35)*bell(abs(X)-.40,.29)

# Natural length and proportions: modest waist taper, strong shoulders.
X,Y,Z=V.T.copy()
torso=(abs(X)<2.0)
V[:,0]=X*(1-.035*bell(Y-2.2,1.05)*torso+.035*bell(Y-5.4,.9)*torso)
V[:,0]-=np.sign(X)*.36*smooth((.6-Y)/7.0)*smooth(abs(X)/.3)
# T-pose sculpt using published CC0 influence weights, with actual joint centres.
# This is baked for clay review; final gameplay rig comes later.
sk=json.load((SRC/'default.mhskel').open()); weights=json.load((SRC/'default_weights.mhw').open())['weights']
def joint(key): return Vector(V[sk['joints'][key]].mean(0))
def matrot(a,b): return np.array(a.normalized().rotation_difference(b.normalized()).to_matrix())
def tform(M,old,new): return M,np.array(new)-M@np.array(old)
def rot_at(a,b,amount=1):
    q=a.normalized().rotation_difference(b.normalized())
    return np.array(Quaternion((1,0,0,0)).slerp(q,amount).to_matrix())
trans={}
for s,suf in [(1,'L'),(-1,'R')]:
    S=joint('upperarm01.'+suf+'____head'); E=joint('lowerarm01.'+suf+'____head'); W=joint('wrist.'+suf+'____head'); H=joint('finger3-1.'+suf+'____head')
    direction=Vector((s,0,0))
    EN=S+direction*(E-S).length;WN=EN+direction*(W-E).length
    R1=matrot(E-S,direction);R2=matrot(W-E,direction);R3=matrot(H-W,direction)
    for name in weights:
        if not name.endswith('.'+suf): continue
        if name.startswith('upperarm'): trans[name]=tform(R1,S,S)
        elif name.startswith('lowerarm'):trans[name]=tform(R2,E,EN)
        elif name.startswith(('wrist','finger','metacarpal')):trans[name]=tform(R3,W,WN)
        elif name.startswith('shoulder'):trans[name]=tform(rot_at(E-S,direction,.55),S,S)
        elif name.startswith('clavicle'):trans[name]=tform(rot_at(E-S,direction,.12),S,S)
# Apply the original weights. Unweighted helpers and source skin not in limbs stay fixed.
P=np.zeros_like(V);sumw=np.zeros(len(V))
for n,entries in weights.items():
    arr=np.array(entries);idx=arr[:,0].astype(int);w=arr[:,1]
    ok=(idx>=0)&(idx<len(V));idx=idx[ok];w=w[ok]
    if n in trans:
        M,d=trans[n];p=V[idx]@M.T+d
    else:p=V[idx]
    P[idx]+=p*w[:,None];sumw[idx]+=w
valid=sumw>.00001; P[valid]/=sumw[valid,None];P[~valid]=V[~valid]
shield=smooth((V[:,1]-6.15)/.40);P=P*(1-shield[:,None])+V*shield[:,None]
# A final volume correction in the baked neutral T-pose, to reproduce the
# muscular upper arm and substantial forearm silhouettes in the master sheet.
for sign,suf in [(1,'L'),(-1,'R')]:
    S=joint('upperarm01.'+suf+'____head')
    x=sign*P[:,0]
    grow=(.13*bell(x-(abs(S.x)+1.15),.85)+.09*bell(x-(abs(S.x)+3.55),.75))*smooth((x-2.1)/.75)
    P[:,1]+=grow*(P[:,1]-S.y)
    P[:,2]+=grow*(P[:,2]-S.z)

# Preserve a level floor, exact head+body size and a coherent coordinate system.
floor=min(V[i,1] for f in F['body'] for i in f)
def convert(v): return (v[0]*.10,-v[2]*.10,(v[1]-floor)*.10)
coords=np.array([convert(v) for v in P]); rest=np.array([convert(v) for v in V])
print('clay bounds', coords.min(0),coords.max(0),flush=True)
def material(name,col,rough=.78):
    m=bpy.data.materials.new(name);m.diffuse_color=(*col,1);m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF');b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough
    return m
clay=material('Warm limestone clay',(.34,.29,.25),.82)
eyes=material('Clay eye globe',(.43,.37,.32),.48)
iris=material('Clay iris relief',(.26,.22,.19),.60)
pupil=material('Clay pupil',(.12,.10,.08),.58)
brow=material('Clay eyebrow',(.19,.16,.14),.86)
fabric=material('Tank and compression shorts — neutral clay',(.26,.225,.20),.85)
hairmat=material('Sculpted hair clay',(.16,.137,.115),.84)
def collection(name):
    c=bpy.data.collections.new(name);scene.collection.children.link(c);return c
anatomy=collection('01 Anatomy • continuous sculpt')
features=collection('02 Eyeballs and brows')
clothing=collection('03 Neutral coverage • fit study')
haircoll=collection('04 Hair study • separate from anatomy')
references=collection('05 Reference sheets • not rendered');references.hide_render=True;references.hide_viewport=True
def make(name,positions,faces,mat,coll):
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(positions,[],faces);mesh.update()
    ob=bpy.data.objects.new(name,mesh);coll.objects.link(ob)
    if mat:mesh.materials.append(mat)
    for p in mesh.polygons:p.use_smooth=True
    return ob
def subset(name,faces,mat,coll,array=coords,offset=0):
    indices=sorted({i for f in faces for i in f});idx={v:i for i,v in enumerate(indices)}
    ob=make(name,array[indices].tolist(),[[idx[i] for i in f] for f in faces],mat,coll)
    if offset:
        ob.data.update()
        for v in ob.data.vertices:v.co+=v.normal*offset
    return ob
def sub(ob,n=2):
    md=ob.modifiers.new('High-resolution sculpt preview','SUBSURF');md.subdivision_type='CATMULL_CLARK';md.levels=n;md.render_levels=n
    return md
body=subset('Male base • sculpted continuous CC0 anatomical foundation',F['body'],clay,anatomy);sub(body,2)
body['Source']='MakeHuman CC0 base (Sept 2020), sculpted proportions, anatomical morphs and baked T-pose'
# A neutral sportswear-coloured coverage mask is deliberately a REVIEW
# material, not final wardrobe geometry. This keeps the uninterrupted anatomy
# visible and avoids any cloth-body intersections at this sculpting stage.
def mathnode(op,x,y=None):
    n=clay.node_tree.nodes.new('ShaderNodeMath');n.operation=op
    for idx,v in enumerate([x,y]):
        if v is None:continue
        if isinstance(v,(int,float)):n.inputs[idx].default_value=float(v)
        else:clay.node_tree.links.new(v,n.inputs[idx])
    return n.outputs[0]
geo=clay.node_tree.nodes.new('ShaderNodeNewGeometry');sep=clay.node_tree.nodes.new('ShaderNodeSeparateXYZ')
clay.node_tree.links.new(geo.outputs['Position'],sep.inputs[0]);xx,yy,zz=sep.outputs
absx=mathnode('ABSOLUTE',xx)
def gaussian(x,c,w):
    d=mathnode('DIVIDE',mathnode('SUBTRACT',x,c),w)
    return mathnode('POWER',math.e,mathnode('MULTIPLY',mathnode('MULTIPLY',d,d),-1))
top=mathnode('SUBTRACT',mathnode('ADD',1.364,mathnode('MULTIPLY',.064,gaussian(absx,.088,.041))),mathnode('MULTIPLY',.010,gaussian(absx,0,.042)))
shirt=mathnode('MULTIPLY',mathnode('GREATER_THAN',zz,.989),mathnode('LESS_THAN',zz,top))
shirt=mathnode('MULTIPLY',shirt,mathnode('LESS_THAN',absx,.168))
shorts=mathnode('MULTIPLY',mathnode('GREATER_THAN',zz,.657),mathnode('LESS_THAN',zz,.990))
mix=clay.node_tree.nodes.new('ShaderNodeMixRGB');mix.blend_type='MIX';clay.node_tree.links.new(shirt,mix.inputs[0]);mix.inputs[1].default_value=(.34,.29,.25,1);mix.inputs[2].default_value=(.235,.205,.18,1)
mix2=clay.node_tree.nodes.new('ShaderNodeMixRGB');mix2.blend_type='MIX';clay.node_tree.links.new(shorts,mix2.inputs[0]);clay.node_tree.links.new(mix.outputs[0],mix2.inputs[1]);mix2.inputs[2].default_value=(.14,.12,.105,1)
clay.node_tree.links.new(mix2.outputs[0],clay.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
body['Review garment']='Temporary opaque tank/shorts colour mask on continuous anatomy; no wardrobe mesh.'
bpy.context.view_layer.update();body_bvh=BVHTree.FromObject(body,bpy.context.evaluated_depsgraph_get())
# Eyes from the actual CC0 eye helper centres, real spherical corneal surface and
# a shaped iris cap. All components stay separate to support the future face rig.
def sphere(name,centre,scale,mat,coll,segments=40):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments,ring_count=24,location=centre)
    ob=bpy.context.object;ob.name=name;ob.scale=scale
    for c in list(ob.users_collection):c.objects.unlink(ob)
    coll.objects.link(ob);ob.data.materials.append(mat)
    for p in ob.data.polygons:p.use_smooth=True
    return ob
eyecentres=[]
for side,group in [('L','helper-l-eye'),('R','helper-r-eye')]:
    inds=sorted({i for f in F[group] for i in f});points=coords[inds]
    centre=points.mean(0);radii=(points.max(0)-points.min(0))/2
    # Actual helper eye encloses the eyelid opening; preserve position.
    eye=sphere('Eyeball '+side,centre,radii,eyes,features);eyecentres.append((side,centre,radii))
    # Sculpt spherical iris cap with actual depth, not a flat stuck-on disk.
    for nm,rr,mat in [('Iris',radii[0]*.67,iris),('Pupil',radii[0]*.30,pupil)]:
        vs=[];fs=[];n=48;nr=7
        for j in range(nr+1):
            t=j/nr
            for k in range(n):
                a=k*2*pi/n;dx=rr*t*cos(a);dz=rr*t*sin(a)
                y=centre[1]-radii[1]*sqrt(max(.03,1-(dx/radii[0])**2-(dz/radii[2])**2))-(.00042 if nm=='Iris' else .00066)
                vs.append((centre[0]+dx,y,centre[2]+dz))
                if j:fs.append(((j-1)*n+k,j*n+k,j*n+(k+1)%n,(j-1)*n+(k+1)%n))
        make(nm+' '+side,vs,fs,mat,features)
# Actual cheek/forehead surface for attached sculpted eyebrows.
bpy.context.view_layer.update();bvh=BVHTree.FromObject(body,bpy.context.evaluated_depsgraph_get())
def front_at(x,z):
    loc,normal,_,_=bvh.ray_cast(Vector((x,-1,z)),Vector((0,1,0)),2)
    return float(loc.y) if loc is not None else -.11
for side,c,r in eyecentres:
    sign=1 if c[0]>0 else -1;vs=[];fs=[];steps=38;rows=9
    for i in range(steps+1):
        t=i/steps
        x=sign*(abs(c[0])-.025+.057*t)
        z=c[2]+.017+.010*sin(pi*t**1.15)-.005*t
        width=(.0108*(1-t**1.65)+.0012)*min(1,sqrt(t*12+.02))
        for j in range(rows+1):
            h=j/rows;zz=z+(h-.5)*width
            yy=front_at(x,zz)-.0005-(.0011+.00020*cos(i*.72+h*8))*sin(pi*h)*sin(pi*t)**.36
            vs.append((x,yy,zz))
            if i and j:
                a=(i-1)*(rows+1)+j-1;fs.append((a,a+1,a+rows+2,a+rows+1))
    ob=make('Sculpted brow '+side,vs,fs,brow,features);sub(ob,1)
# An independent original clay hair sculpture. The skull surface is sampled
# directly, and flattened grooved locks follow a coherent swept field.
center=Vector((0,-.026,1.664))
def normaldir(az,pol):
    return Vector((sin(pol)*sin(az),-sin(pol)*cos(az),cos(pol))).normalized()
def scalp(d,extra=.0):
    d=d.normalized();pt,_,_,_=body_bvh.ray_cast(center+d*.27,-d,.27)
    return (pt if pt is not None else center+d*.083)+d*extra
def maxpolar(az):
    c=cos(az)
    return 1.35+.85*max(0,-c)**.8+.40*(1-abs(c))**.5+.040*sin(3*az)+.032*sin(9*az)
# fit cap to actual scalp with a tapered, irregular edge and broad directional grain.
vs=[];fs=[];R=27;N=100
for j in range(R+1):
    t=j/R
    for k in range(N):
        az=2*pi*k/N;pol=.006+(maxpolar(az)-.006)*t
        d=normaldir(az,pol)
        offset=.003+.014*(1-t**7)+.0033*sin(az*28+pol*24+2*sin(az*5+pol*8))*sin(pi*t)**.58
        vs.append(scalp(d,offset))
        if j:fs.append(((j-1)*N+k,(j-1)*N+(k+1)%N,j*N+(k+1)%N,j*N+k))
ob=make('Hair foundation • fitted scalp',vs,fs,hairmat,haircoll);sub(ob,1)
# One mesh of high-resolution, tapered, flattened locks: ridge detail carved
# across width, clumps continuously join at roots in the actual scalp mass.
HV=[];HF=[]
def clump(path,width,thickness,phase,detail=True):
    start=len(HV);rows=len(path);sides=28 if detail else 14
    for j,pt in enumerate(path):
        t=j/(rows-1);p,d=pt
        tang=(path[min(j+1,rows-1)][0]-path[max(0,j-1)][0]).normalized()
        axis=tang.cross(d).normalized();up=axis.cross(tang).normalized()
        if up.dot(d)<0:up=-up
        extent=(.43+.62*sin(pi*t)**.62)*(1-.995*t**5)
        for k in range(sides):
            ang=2*pi*k/sides
            # shallow longitudinal carving across the convex ribbon.
            groove=1+.105*cos(5*ang+.65*t+phase)+.035*cos(10*ang-phase)
            v=p+axis*(width*extent*cos(ang)*groove)+up*(thickness*extent*sin(ang)*(1+.15*cos(5*ang+phase)))
            HV.append(v)
            if j:HF.append((start+(j-1)*sides+k,start+j*sides+k,start+j*sides+(k+1)%sides,start+(j-1)*sides+(k+1)%sides))
    HF.append(tuple(range(start+sides-1,start-1,-1)));HF.append(tuple(range(start+(rows-1)*sides,start+rows*sides)))
for ring,(pol,count,rad,w) in enumerate([(.18,6,.013,.0087),(.43,10,.015,.0093),(.70,15,.014,.0090),(.97,18,.013,.0088),(1.24,21,.012,.0080),(1.52,21,.009,.0069),(1.80,19,.008,.0062)]):
    for i in range(count):
        az=(i+.38*ring)*2*pi/count;boundary=maxpolar(az)
        if pol>boundary-.02:continue
        n=normaldir(az,pol);axis=Vector((cos(az),sin(az),0));axis=(axis-axis.dot(n)*n).normalized();up=n.cross(axis).normalized()
        base=scalp(n,.010);phase=i*4.819+ring*.91
        path=[]
        for j in range(32):
            t=j/31
            angle=phase+5.45*t
            radius=rad*(1-.67*t)
            lateral=axis*(radius*cos(angle)+.008*(t-.4)) + up*(radius*sin(angle)-.009*t)
            d=(n+lateral/.087).normalized()
            # Curls have volume above the scalp, with the root anchored inside
            # and the pointed curl ending in the underlying mass.
            height=.009+.020*sin(pi*t)**.64
            pt=scalp(d,height)
            path.append((pt,d))
        clump(path,w*(.94+.13*sin(phase)),w*.87,phase)
# A larger asymmetric S-shaped signature forelock that follows the approved clay.
front_path=[]
for j in range(34):
    t=j/33;angle=-.85+5.3*t
    x=-.019+.024*t+.019*sin(angle);z=1.744-.052*t+.013*cos(angle)
    d=Vector((x,-.090,z-center.z)).normalized()
    p=scalp(d,.008+.018*sin(pi*t));front_path.append((p,d))
clump(front_path,.011,.009,.4)
# Fine swept temple and nape details bridge the hairline to the larger top curls.
for side in [-1,1]:
    for i in range(18):
        az=side*(.60+i*.114);b=maxpolar(az);path=[]
        for j in range(14):
            t=j/13;pol=b-.22+.24*t;d=normaldir(az+.06*side*t,pol)
            path.append((scalp(d,.003+.003*sin(pi*t)),d))
        clump(path,.0045,.0026,i*1.17,False)
# Secondary finger-wave locks fill the broad channels between coils.
for ring,pol in enumerate([.39,.65,.93,1.20,1.48,1.73]):
    for i in range(17):
        az=(i+.5)/17*2*pi
        if pol>maxpolar(az)-.08:continue
        path=[]
        for j in range(21):
            t=j/20
            a=az+.08*sin(pi*t)+.13*t
            pp=pol-.16+.30*t+.045*sin(2*pi*t+i*.75)
            d=normaldir(a,pp);path.append((scalp(d,.004+.014*sin(pi*t)**.70),d))
        clump(path,.0056,.0041,i*1.12,False)
# Natural broken hairline: scalloped curls and small swept locks wrap temples.
for i in range(15):
    az=-.96+i*1.92/14;b=maxpolar(az);path=[]
    for j in range(22):
        t=j/21;d=normaldir(az+.075*sin(pi*t),b-.28+.33*t+.033*sin(2*pi*t))
        path.append((scalp(d,.004+.012*sin(pi*t)**.65),d))
    clump(path,.0060,.0049,i*.68)
ob=make('Hair locks • detailed swept curl sculpt',HV,HF,hairmat,haircoll);sub(ob,1)
# File contains the user's original reference planes, ready for review in Blender.
for n in ['head-front','head-left-profile','head-three-quarter','body-front-t-pose','body-left-profile','body-back-t-pose']:
    p=ROOT.parent/'avatar-sculpt-reference-v1'/'views'/(n+'.png')
    if p.exists():
        ob=bpy.data.objects.new(n,None);ob.empty_display_type='IMAGE';ob.data=bpy.data.images.load(str(p),check_existing=True);ob.empty_display_size=.50 if n.startswith('head') else 1.8
        ob.location=(1.8,0,1.4 if n.startswith('head') else .9);ob.hide_render=True;references.objects.link(ob)
# A neutral Workbench + CYCLES clay review. Actual rendered geometry, no generated pixels.
def orient(ob,target): ob.rotation_euler=(Vector(target)-ob.location).to_track_quat('-Z','Y').to_euler()
def light(name,loc,target,energy,size):
    d=bpy.data.lights.new(name,'AREA');d.energy=energy;d.shape='DISK';d.size=size
    ob=bpy.data.objects.new(name,d);scene.collection.objects.link(ob);ob.location=loc;orient(ob,target);return ob
studio=collection('06 Clay review scene')
camdata=bpy.data.cameras.new('Ortho clay camera');cam=bpy.data.objects.new('Ortho clay camera',camdata);studio.objects.link(cam);scene.camera=cam;camdata.type='ORTHO'
light('Large softbox',(-2,-3,4),(0,0,1.1),190,2.2);light('Soft fill',(2,-1.5,2.5),(0,0,1.1),80,2.6);light('Rim',(0,2,3),(0,0,1.3),130,2.4)
world=bpy.data.worlds.new('Neutral studio') if not scene.world else scene.world;scene.world=world;world.use_nodes=True;world.node_tree.nodes['Background'].inputs[0].default_value=(.18,.15,.13,1);world.node_tree.nodes['Background'].inputs[1].default_value=.32
scene.render.engine='CYCLES';scene.cycles.samples=48;scene.cycles.use_denoising=False;scene.cycles.device='CPU'
scene.render.resolution_x=768;scene.render.resolution_y=768;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
scene.render.film_transparent=False
# save first and keep references packed, so this is an editable .blend.
OUT.mkdir(exist_ok=True)
def render(name,angle,center,dist,scale,width=768,height=768):
    a=math.radians(angle);cam.location=(center[0]+dist*sin(a),center[1]-dist*cos(a),center[2]+.025)
    orient(cam,center);camdata.ortho_scale=scale
    scene.render.resolution_x=width;scene.render.resolution_y=height;scene.render.filepath=str(OUT/(name+'.png'))
    bpy.ops.render.render(write_still=True)
# Set default file camera to the head's front three-quarter.
head_centre=(0,-.045,1.665)
cam.location=(.8,-1.15,1.69);orient(cam,head_centre);camdata.ortho_scale=.36
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'MaleBaseClay-v6.blend'),compress=True)
# initial validation render series
for n,a in [('head-front',0),('head-three-quarter',40),('head-profile',90)]:
    render(n,a,head_centre,1.4,.39,720,800)
for n,a in [('body-front',0),('body-three-quarter',40),('body-back',180)]:
    render(n,a,(0,0,.91),4.0,2.04,1000,1000)
print('SCULPT COMPLETE',len(body.data.vertices),len(body.data.polygons),flush=True)
