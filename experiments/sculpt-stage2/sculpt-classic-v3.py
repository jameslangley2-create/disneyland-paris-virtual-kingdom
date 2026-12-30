"""Reference-led editable male clay sculpt; no production avatar code touched.
Source anatomy and morphs: MakeHuman CC0, explicitly licensed in source headers.
Custom proportions, pose-space sculpt, brows and review scene by Virtual Kingdom.
"""
import bpy, math, json, sys, os, numpy as np
from pathlib import Path
from mathutils import Vector, Quaternion
from mathutils.bvhtree import BVHTree
from math import sin,cos,pi,exp,sqrt
ROOT=Path(__file__).resolve().parent; SRC=ROOT/'source'; OUT=ROOT/'renders-classic-v3'
OUT.mkdir(exist_ok=True)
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
'head-square':.24,'head-age-decr':.32,'head-fat-incr':.03,'chin-width-incr':.18,'chin-bones-incr':.35,'chin-prominent-incr':.28,
'l-cheek-bones-incr':.42,'r-cheek-bones-incr':.42,'l-cheek-inner-incr':.05,'r-cheek-inner-incr':.05,'l-cheek-volume-incr':.08,'r-cheek-volume-incr':.08,
'nose-scale-horiz-decr':.06,'nose-scale-depth-decr':.0,'nose-point-up':.07,'nose-width1-decr':.12,'nose-point-width-incr':.24,'nose-nostrils-width-incr':.15,
'mouth-angles-up':.28,'mouth-upperlip-volume-incr':.06,'mouth-lowerlip-volume-incr':.10,'mouth-scale-horiz-incr':.15,'mouth-laugh-lines-out':.22,
'l-eye-scale-incr':.36,'r-eye-scale-incr':.36,'l-eye-height2-incr':.36,'r-eye-height2-incr':.36,'l-eye-height1-incr':.19,'r-eye-height1-incr':.19,'l-eye-height3-incr':.20,'r-eye-height3-incr':.20,'l-eye-bag-decr':.75,'r-eye-bag-decr':.75,'l-eye-bag-height-decr':.40,'r-eye-bag-height-decr':.40,
'l-eye-corner2-up':.10,'r-eye-corner2-up':.10,'l-ear-scale-decr':.28,'r-ear-scale-decr':.28}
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
V[:,0]=X*(1-.012*head)
V[:,1]=Y+.025*(Y-6.75)*head-.15*smooth((Y-6.15)/.8)
V[:,2]=Z+.045*(Z-.35)*head
# Sculpt planes on forehead, jaw and cheek; avoid distorting eyelid rims.
# measured reference-specific alteration of actual mesh, not a procedural replacement.
X,Y,Z=V.T.copy()
front=smooth((Z-.56)/.53)
cheek=bell(abs(X)-.44,.23)*bell(Y-8.00,.25)*front
jaw=bell(abs(X)-.44,.23)*bell(Y-7.46,.24)
chin=bell(X,.30)*bell(Y-7.28,.19)*front
V[:,0]=X*(1+.015*jaw+.024*cheek)
V[:,2]=Z+.068*cheek+.061*chin
# Enlarge the orbital forms and bring lower-lid shape into the more stylised,
# younger proportions of our master reference. Both eyeball and lid mesh move.
X,Y,Z=V.T.copy()
for sign,group in [(1,'helper-l-eye'),(-1,'helper-r-eye')]:
    idx=sorted({i for f in F[group] for i in f})
    cx,cy,cz=V[idx].mean(0)
    g=bell(X-cx,.44)*bell(Y-cy,.34)*smooth((Z-.48)/.65)
    V[:,0]+=.050*(X-cx)*g+.018*sign*g
    V[:,1]+=.10*(Y-cy)*g
# Deliberate, gentle mouth corner lift and chin taper (not a grin).
X,Y,Z=V.T.copy()
corner=bell(abs(X)-.25,.13)*bell(Y-7.55,.17)*smooth((Z-.54)/.50)
V[:,1]+=.013*corner
V[:,0]*=1-.043*bell(Y-7.16,.35)*bell(abs(X)-.40,.29)

# Lower the exaggerated brow ridge slightly, give the nasolabial planes
# a natural continuous form and preserve the anatomical eyelids.
X,Y,Z=V.T.copy()
orbital=bell(abs(X)-.34,.25)*bell(Y-8.50,.20)*smooth((Z-.65)/.50)
V[:,1]-=.036*orbital
bridge=bell(X,.13)*bell(Y-8.03,.41)*smooth((Z-.68)/.48)
V[:,2]+=.034*bridge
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
    for nm,rr,mat in [('Iris',radii[0]*.65,iris),('Pupil',radii[0]*.255,pupil)]:
        vs=[];fs=[];irisuv=[];n=48;nr=7
        for j in range(nr+1):
            t=j/nr
            for k in range(n):
                a=k*2*pi/n;dx=rr*t*cos(a);dz=rr*t*sin(a)
                y=centre[1]-radii[1]*sqrt(max(.03,1-(dx/radii[0])**2-(dz/radii[2])**2))-(.00042 if nm=='Iris' else .00066)
                q=Quaternion((0,0,1),.036)@Quaternion((1,0,0),-.018)
                pt=Vector((dx,y-centre[1],dz));pt=q@pt
                vs.append((centre[0]+pt.x,centre[1]+pt.y,centre[2]+pt.z))
                irisuv.append(((128+(0 if side=='L' else 256)+52*dx/rr)/512,(128+52*dz/rr)/256))
                if j:fs.append(((j-1)*n+k,j*n+k,j*n+(k+1)%n,(j-1)*n+(k+1)%n))
        ob=make(nm+' '+side,vs,fs,mat,features)
        uv=ob.data.uv_layers.new(name='CC0 iris atlas UV')
        for loop in ob.data.loops:uv.data[loop.index].uv=irisuv[loop.vertex_index]
# Actual cheek/forehead surface for attached sculpted eyebrows.
bpy.context.view_layer.update();bvh=BVHTree.FromObject(body,bpy.context.evaluated_depsgraph_get())
def front_at(x,z):
    loc,normal,_,_=bvh.ray_cast(Vector((x,-1,z)),Vector((0,1,0)),2)
    return float(loc.y) if loc is not None else -.11
for side,c,r in eyecentres:
    sign=1 if c[0]>0 else -1;vs=[];fs=[];steps=38;rows=9
    for i in range(steps+1):
        t=i/steps
        x=sign*(abs(c[0])-.023+.057*t)
        z=c[2]+.0145+.0067*sin(pi*t**1.25)-.0035*t
        width=(.0078*(1-t**1.8)+.0008)*min(1,sqrt(t*12+.02))
        for j in range(rows+1):
            h=j/rows;zz=z+(h-.5)*width
            yy=front_at(x,zz)-.00027-(.00053+.00015*cos(i*1.13+h*14))*sin(pi*h)*sin(pi*t)**.36
            vs.append((x,yy,zz))
            if i and j:
                a=(i-1)*(rows+1)+j-1;fs.append((a,a+1,a+rows+2,a+rows+1))
    ob=make('Sculpted brow '+side,vs,fs,brow,features);sub(ob,1)
# New default design: traditional swept side-part. No curly mesh, no
# isolated loops. The crown is one continuous scalp-fitted sculpt, with
# low relief flowing locks and gently sculpted brushed strand grooves.
center=Vector((0,-.025,1.655))
def normaldir(az,pol):
    return Vector((sin(pol)*sin(az),-sin(pol)*cos(az),cos(pol))).normalized()
def scalp(d,extra=.0):
    d=d.normalized();pt,_,_,_=body_bvh.ray_cast(center+d*.29,-d,.29)
    return (pt if pt is not None else center+d*.082)+d*extra
def wrap(a):return (a+pi)%(2*pi)-pi
def G(a,w):return exp(-(a/w)**2)
def maxpolar(az):
    a=wrap(az);c=cos(a)
    # Front: softly irregular mature hairline, temple recessions.
    # Cap runs around side and nape, without covering the ears.
    front=1.31+.095*G(a+.52,.40)+.042*G(a-.62,.40)-.055*G(a-.31,.15)
    return front+.76*max(0,-c)**.76+.28*(1-abs(c))**.67+.014*sin(a*9)
def part_angle(pol):
    return .365+.11*sin(1.5*pol)-.08*pol
def base_volume(az,pol,t):
    a=wrap(az);side=1 if wrap(a-part_angle(pol))>=0 else -1
    # Higher swept wave near the front-left and a smaller wave to the right.
    quiff=.018*G(wrap(a+.40),.66)*G(pol-.77,.36)
    right=.009*G(wrap(a-.61),.58)*G(pol-.70,.40)
    crown=.004*G(pol-.28,.75)
    rear=.004*max(0,-cos(a))*sin(pi*t)**.8
    vol=.0026+.006*(1-t**2)+quiff+right+crown+rear
    taper=min(1,max(0,(1-t)*13))
    taper=taper*taper*(3-2*taper)
    vol=.00035+vol*taper
    apart=wrap(a-part_angle(pol));part=.0042*G(apart,.052)*min(1,pol*3)*G(pol-.75,.79)*taper
    # The comb field follows the curved crown in world-oriented coordinates,
    # avoiding pole-centred spokes or a smooth bowl-like silhouette.
    x=sin(pol)*sin(a);y=-sin(pol)*cos(a)
    field=x+side*.43*y+.14*sin(3.7*y+side*.39)+.05*sin(az*2+pol*3)
    broad=.00115*cos(46*field+.33*sin(5*pol))*taper
    fine=.00042*cos(112*field+1.1*sin(pol*4+a))*taper
    return vol-part+broad+fine
def surface(az,pol,extra=0):
    pol=max(.003,pol);t=min(1.06,pol/maxpolar(az))
    d=normaldir(az,pol);return scalp(d,base_volume(az,pol,min(t,1))+extra),d
# Single sculpted crown cap, including sculpted wave planes and the part.
vs=[];fs=[];R=72;N=192
for j in range(R+1):
    t=j/R
    for k in range(N):
        az=2*pi*k/N;pol=.004+(maxpolar(az)-.004)*t
        p,d=surface(az,pol);vs.append(p)
        if j:fs.append(((j-1)*N+k,(j-1)*N+(k+1)%N,j*N+(k+1)%N,j*N+k))
cap=make('Classic side part • continuous swept crown',vs,fs,hairmat,haircoll)
sub(cap,1)
solid=cap.modifiers.new('Hair shell','SOLIDIFY');solid.thickness=.0015
# Swept sculpt strips sampled directly on the curved sculpt; each crest
# is integrated into the cap along the edges, with long brushed grooves.
HV=[];HF=[]
def sphere_angles(d):
    d=d.normalized()
    return math.atan2(d.x,-d.y),math.acos(max(-1,min(1,d.z)))
def strip(path,width,height,phase):
    n=16;start=len(HV);rows=len(path)
    for j,(a,p) in enumerate(path):
        t=j/(rows-1);d=normaldir(a,p)
        a0,p0=path[max(0,j-1)];a1,p1=path[min(rows-1,j+1)]
        tang=(normaldir(a1,p1)-normaldir(a0,p0)).normalized()
        cross=tang.cross(d).normalized()
        # Surface taper: both root and tip meet the crown.
        profile=(.48+.52*sin(pi*t)**.50)*(1-.98*t**7)
        envelope=sin(pi*t)**.55
        for k in range(n+1):
            u=k/n;dd=(d+cross*((2*u-1)*width/.084*profile)).normalized()
            az,pol=sphere_angles(dd)
            extra=-.0005+height*envelope*(sin(pi*u)**.68)*(.89+.12*cos(u*8*pi+.19*t+phase))
            pp,_=surface(az,pol,extra)
            HV.append(pp)
            if j and k:
                l=start+(j-1)*(n+1)+(k-1);HF.append((l,l+1,l+n+2,l+n+1))
# Rooted sweeps from the forehead upwards toward crown and side/back.
# The left main wave has more volume and broader nested sculpted ridges.
for side,count in [(-1,13),(1,10)]:
    for i in range(count):
        u=i/(count-1);a0=.31+side*(.033+1.18*u);p0=maxpolar(a0)-.008
        path=[]
        for j in range(41):
            t=j/40
            a=a0+side*((.85+.23*(1-u))*t+.12*sin(pi*t))
            p=p0*(1-.79*sin(pi*t/1.62))+.12*t
            # Slight S wave near forehead, then the coherent comb direction.
            p+=.074*sin(2*pi*t)*sin(pi*u)
            path.append((a,min(maxpolar(a)-.002,max(.006,p))))
        strip(path,.0072+.0018*(1-u),.0021+.0011*(1-u),i*.87)
# Crown to upper back. Long fine strands bridge the raised front wave and nape.
for i in range(30):
    a0=.44+i*(2*pi-.88)/29
    path=[]
    for j in range(30):
        t=j/29;a=a0+.32*sin(pi*t/2)*(-1 if wrap(a0)<0 else 1)
        p=.24+(maxpolar(a)-.016-.24)*t
        path.append((a,p))
    strip(path,.0038+.0013*sin(i*1.82)**2,.00105,i*.67)
# Fine traditional temple and hairline shaping, with thin pointed ends rather
# than a solid bowl-cut edge. They are sampled directly on the scalp.
for i in range(36):
    a0=-2.8+5.6*i/35;path=[]
    for j in range(20):
        t=j/19;a=a0+.072*sin(pi*t)*(-1 if a0<.4 else 1)
        p=maxpolar(a)-.21+.212*t
        path.append((a,p))
    strip(path,.0020,.00072,i*.51)
ob=make('Classic swept hair • integrated surface ridges',HV,HF,hairmat,haircoll);sub(ob,1)
# The old reference depicts rejected curls; it is not packed into this review
# file. User's current photo governs hairstyle and adult facial character.
# Reference files remain in the project archive. The old curly sheets are
# intentionally omitted from this edited style review.
# A neutral Workbench + CYCLES clay review. Actual rendered geometry, no generated pixels.
def orient(ob,target): ob.rotation_euler=(Vector(target)-ob.location).to_track_quat('-Z','Y').to_euler()
def light(name,loc,target,energy,size):
    d=bpy.data.lights.new(name,'AREA');d.energy=energy;d.shape='DISK';d.size=size
    ob=bpy.data.objects.new(name,d);scene.collection.objects.link(ob);ob.location=loc;orient(ob,target);return ob
studio=collection('06 Clay review scene')
camdata=bpy.data.cameras.new('Ortho clay camera');cam=bpy.data.objects.new('Ortho clay camera',camdata);studio.objects.link(cam);scene.camera=cam;camdata.type='ORTHO'
light('Large softbox',(-2,-3,4),(0,0,1.1),190,2.2);light('Soft fill',(2,-1.5,2.5),(0,0,1.1),80,2.6);light('Rim',(0,2,3),(0,0,1.3),130,2.4)
world=bpy.data.worlds.new('Neutral studio') if not scene.world else scene.world;scene.world=world;world.use_nodes=True;world.node_tree.nodes['Background'].inputs[0].default_value=(.18,.15,.13,1);world.node_tree.nodes['Background'].inputs[1].default_value=.32
scene.render.engine='CYCLES';scene.cycles.samples=32;scene.cycles.use_denoising=False;scene.cycles.device='CPU'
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
head_centre=(0,-.045,1.655)
cam.location=(.8,-1.15,1.69);orient(cam,head_centre);camdata.ortho_scale=.36
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'MaleBaseClassic-v3.blend'),compress=True)
# initial validation render series
for n,a in [('head-front',0),('head-three-quarter',40),('head-profile',90)]:
    render(n,a,head_centre,1.4,.39,720,800)
for n,a in [('body-three-quarter',40)]:
    render(n,a,(0,0,.91),4.0,2.04,1000,1000)
print('SCULPT COMPLETE',len(body.data.vertices),len(body.data.polygons),flush=True)
