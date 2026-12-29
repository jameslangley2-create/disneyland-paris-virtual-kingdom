"""Original rock-café opening-soon façade for Virtual Kingdom. No reference photo or official logo.
Run: blender -b -t 2 --python-exit-code 1 -P models/rock-cafe/sculpt.py
"""
import bpy, math
from pathlib import Path
from collections import defaultdict
from mathutils import Vector
from math import sin,cos,pi,tau
bpy.ops.wm.read_factory_settings(use_empty=True)
parts=defaultdict(lambda:([],[]))
def bpoint(p):return (p[0],-p[2],p[1])
def insert(mat,vs,fs):
    vv,ff=parts[mat];k=len(vv);vv.extend(bpoint(v) for v in vs);ff.extend(tuple(k+i for i in f) for f in fs)
def box(mat,c,s,bev=0):
    if not bev:
        x,y,z=c;w,h,d=[v*.5 for v in s]
        vs=[(x+a*w,y+b*h,z+c*d) for a,b,c in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]]
        insert(mat,vs,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]);return
    bpy.ops.mesh.primitive_cube_add(size=1,location=bpoint(c));o=bpy.context.object
    o.dimensions=(s[0],s[2],s[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    m=o.modifiers.new('Eased edges','BEVEL');m.width=min(bev,min(s)/3);m.segments=2;bpy.ops.object.modifier_apply(modifier=m.name)
    vv,ff=parts[mat];k=len(vv);vv.extend(tuple(o.matrix_world@v.co) for v in o.data.vertices);ff.extend(tuple(k+i for i in f.vertices) for f in o.data.polygons);bpy.data.objects.remove(o,do_unlink=True)
def rod(mat,a,b,r,n=10):
    a,b=Vector(a),Vector(b);u=(b-a).normalized();v=u.cross(Vector((0,1,0)))
    if v.length<.001:v=u.cross(Vector((1,0,0)))
    v.normalize();w=u.cross(v).normalized()
    vs=[tuple(p+r*(cos(t*tau/n)*v+sin(t*tau/n)*w)) for p in [a,b] for t in range(n)]
    insert(mat,vs,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(reversed(range(n))),tuple(range(n,2*n))])
def extrude(mat,points,z,d):
    n=len(points);vs=[(x,y,z+off) for off in [-d/2,d/2] for x,y in points]
    insert(mat,vs,[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)])
def ring(mat,c,r,th):
    for i in range(48):
        a=i*tau/48;b=(i+1)*tau/48
        rod(mat,(c[0]+r*cos(a),c[1]+r*sin(a),c[2]),(c[0]+r*cos(b),c[1]+r*sin(b),c[2]),th,6)

# A compact urban entertainment-district building; solid closed shell.
box('stone',(0,.23,0),(15.4,.46,9.8),.075)
box('brick',(0,3.8,.18),(14.4,7.55,8.9),.05)
box('roof',(0,7.62,.20),(14.7,.24,9.2),.055)
# Subtle brick relief in broad masonry areas, side returns with staggered joints.
for side in [-1,1]:
    for row in range(12):
        y=.69+row*.53
        for j in range(12):
            z=-3.86+j*.713+(row%2)*.17
            if z>4.36:continue
            shade='bricklight' if (j*7+row*5)%9==0 else 'brickdark' if (j*3+row)%11==0 else 'brick'
            box(shade,(side*7.225,y,z),(.055,.47,.66))
    for row in range(4):
        y=.64+row*.48
        for j in range(5):
            x=side*(3.58+j*.76+(row%2)*.1)
            if abs(x)>6.9:continue
            box('brickdark' if (j+row)%5==0 else 'bricklight',(x,y,-4.34),(.71,.43,.065))
# limestone base courses, side banding and crown.
for y,w,h,d in [(.49,14.8,.28,9.18),(2.06,14.6,.15,9.04),(5.55,14.75,.29,9.18),(7.44,15.05,.22,9.48),(7.73,14.95,.23,9.35)]:
    box('stone',(0,y,.13),(w,h,d),.025)
# two street-facing window groups, each with deep bronze surrounds, poster-ready glass.
for side in [-1,1]:
    for x in [side*4.45,side*6.15]:
        box('shadow',(x,3.64,-4.37),(1.47,2.69,.14),.05)
        box('bronze',(x,3.64,-4.47),(1.36,2.58,.11),.04)
        box('glass',(x,3.64,-4.55),(1.18,2.34,.04))
        box('stone',(x,2.36,-4.60),(1.64,.18,.40),.04)
        for dx in [-.58,.58]:box('bronze',(x+dx,3.64,-4.60),(.075,2.34,.065))
        for y in [2.48,4.80]:box('bronze',(x,y,-4.60),(1.19,.078,.065))
        box('bronze',(x,4.05,-4.61),(1.19,.065,.065))
    # pilasters and fluted stone corner piers
    for x in [side*3.38,side*7.06]:
        box('stone',(x,3.91,-4.46),(.48,7.02,.42),.03)
        box('bronze',(x,4.02,-4.70),(.25,6.3,.065))
        for dx in [-.09,0,.09]:box('stoneLight',(x+dx,4.02,-4.75),(.033,6.3,.045))
        for y,h,w in [(.67,.34,.69),(5.54,.28,.68),(7.32,.27,.66)]:
            box('stoneLight',(x,y,-4.5),(w,h,.53),.025)
    # Upper-storey windows and dark roof vents on both wings.
    for x in [side*4.57,side*6.14]:
        box('shadow',(x,6.57,-4.40),(1.25,1.13,.12),.04)
        box('bronze',(x,6.57,-4.49),(1.13,1.03,.075))
        box('glass',(x,6.57,-4.54),(.96,.86,.04))
        box('stone',(x,6.03,-4.56),(1.37,.12,.30),.025)
        for dx in [-.22,.22]:box('bronze',(x+dx,6.57,-4.58),(.048,.86,.05))
# Stepped Deco centre tower, set forward, with castellated horizontal mouldings.
for y,w,h,d in [(4.4,6.15,8.4,1.15),(8.79,5.25,.49,1.25),(9.17,4.55,.31,1.24),(9.44,3.65,.22,1.21)]:
    box('stone',(0,y,-4.48),(w,h,d),.065)
for x in [-2.79,2.79]:
    box('stoneLight',(x,4.65,-5.12),(.48,7.70,.31),.024)
    for dx in [-.13,0,.13]:box('bronze',(x+dx,4.65,-5.30),(.045,7.2,.06))
    box('bronze',(x,8.43,-5.12),(.63,.24,.36),.035)
for y,w in [(5.53,6.48),(7.53,6.41),(8.64,6.34),(8.99,5.38),(9.36,4.6)]:
    box('stoneLight',(0,y,-4.65),(w,.13,1.46),.02)
# Closed central double entrance with blackened doors, mullions and fanlight.
box('shadow',(0,2.45,-5.10),(4.62,3.84,.18),.05)
box('bronze',(0,2.45,-5.22),(4.28,3.58,.13),.05)
for x in [-1.02,1.02]:
    box('glass',(x,2.42,-5.31),(1.93,3.28,.055),.035)
    for y in [.91,2.43,3.90]:box('bronze',(x,y,-5.36),(1.96,.12,.10))
    for dx in [-.95,.95]:box('bronze',(x+dx,2.45,-5.36),(.10,3.14,.1))
    rod('gold',(x*.19,1.86,-5.49),(x*.19,2.55,-5.49),.055)
box('shadow',(0,4.58,-5.21),(4.24,.50,.12),.045)
for x in [-1.7,-.85,0,.85,1.7]:rod('gold',(0,4.35,-5.3),(x,4.8,-5.3),.027,6)
# Entrance canopy with an independent fascia for programmable lettering.
box('shadow',(0,5.18,-5.73),(5.8,.46,2.05),.10)
box('bronze',(0,5.41,-5.73),(5.96,.16,2.17),.055)
box('red',(0,5.18,-6.78),(5.65,.64,.15),.08)
box('gold',(0,5.53,-6.83),(5.85,.08,.18),.02)
box('gold',(0,4.84,-6.83),(5.85,.08,.18),.02)
for x in [-2.57+i*.28 for i in range(19)]:
    rod('bulb',(x,4.86,-6.95),(x,4.86,-7.005),.064,9)
for x in [-2.32,2.32]:rod('bronze',(x,5.55,-5.14),(x,5.34,-6.66),.08)
# A generic original electric-guitar sculpture, precision silhouette and metal strings.
# Above the marquee, angled upwards at 22 degrees. No official logo reproduction.
ang=-.39
def gp(x,y,z=-5.24):
    return (x*cos(ang)-y*sin(ang)-.25, x*sin(ang)+y*cos(ang)+8.23,z)
body=[(-.64,-.9),(-1.12,-.72),(-1.34,-.26),(-1.26,.12),(-.93,.48),(-.77,.73),(-.6,.78),(-.40,.38),(-.24,.43),(-.2,.84),(.1,.98),(.31,.88),(.42,.48),(.72,.50),(.91,.13),(.99,-.25),(.80,-.69),(.42,-.88),(0,-.96)]
def poly(mat,pts,z,d):
    extrude(mat,[(gp(x,y,z)[0],gp(x,y,z)[1]) for x,y in pts],z,d)
poly('bronze',body,-5.40,.25)
poly('guitar',[(x*.91,y*.91) for x,y in body],-5.57,.12)
for i in range(len(body)):
    a,b=body[i],body[(i+1)%len(body)];rod('gold',gp(a[0]*.94,a[1]*.94,-5.64),gp(b[0]*.94,b[1]*.94,-5.64),.032,7)
poly('wood',[(-.22,.10),(.22,.10),(.17,3.25),(-.17,3.25)],-5.58,.12)
poly('bronze',[(-.18,3.16),(.17,3.16),(.34,3.83),(-.27,4.06),(-.33,3.72)],-5.58,.16)
for y in [.4+i*.19 for i in range(15)]:rod('gold',gp(-.17,y,-5.68),gp(.17,y,-5.68),.018,6)
for x in [-.09,-.054,-.018,.018,.054,.09]:rod('steel',gp(x,-.61,-5.69),gp(x,3.65,-5.69),.011,6)
for y in [-.54,-.15,.25]:
    poly('shadow',[(-.28,y-.065),(.28,y-.065),(.28,y+.065),(-.28,y+.065)],-5.68,.075)
for s in [-1,1]:
    for y in [3.27,3.49,3.72]:rod('steel',gp(s*.19,y,-5.61),gp(s*.4,y,-5.61),.042,8)
# mounting hardware behind guitar and tall central sign backplate.
box('bronze',(-.4,7.47,-5.05),(3.6,.15,.28),.02)
box('shadow',(0,6.92,-5.18),(5.28,1.05,.22),.07)
box('gold',(0,6.92,-5.30),(5.15,.96,.15),.045)
box('red',(0,6.92,-5.40),(4.96,.80,.05),.05)

# Temporary tasteful hoardings rather than a functioning door. Removable from runtime.
# Two sturdy printed panels, separate from entrance so the façade remains visible.
for x in [-4.95,4.95]:
    box('hoarding',(x,1.04,-6.12),(3.78,1.87,.16),.055)
    for y in [.17,1.92]:box('bronze',(x,y,-6.12),(3.96,.13,.23),.02)
    for dx in [-1.86,1.86]:
        box('bronze',(x+dx,1.02,-6.12),(.14,2.04,.19),.015)
        box('bronze',(x+dx,.11,-6.12),(.47,.16,.8),.04)
    for dx in [-1.76,0,1.76]:
        rod('steel',(x+dx,1.84,-6.20),(x+dx,1.91,-6.20),.027,6)
for x in [-1.75,1.75]:
    box('steel',(x,.11,-6.23),(.49,.17,.57),.035)
    rod('bronze',(x,.16,-6.23),(x,1.2,-6.23),.075)
    rod('gold',(x,1.17,-6.23),(x,1.32,-6.23),.12,12)
rod('red',(-1.75,1.12,-6.23),(1.75,1.12,-6.23),.035,9)
# Side doors, roof HVAC and utility detail make the full shell usable at any angle.
for side in [-1,1]:
    x=side*7.24
    box('shadow',(x,1.48,2.45),(.11,2.65,1.55),.045)
    box('bronze',(x+side*.08,1.48,2.45),(.06,2.47,1.36),.03)
    rod('gold',(x+side*.15,1.16,2.93),(x+side*.15,1.71,2.93),.035,8)
    for z in [-2.7,.1]:box('bronze',(x,5.93,z),(.14,.78,1.44),.035)
for x in [-4,4]:
    box('roof',(x,7.94,2.18),(2.1,.48,1.6),.045)
    for i in range(7):box('steel',(x,8.20,1.58+i*.17),(1.92,.045,.08))
# Export one mesh per material; runtime can batch each finish independently.
for name,(vv,ff) in parts.items():
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(vv,[],ff);mesh.validate();o=bpy.data.objects.new(name,mesh);bpy.context.scene.collection.objects.link(o);print(name,len(vv),len(ff))
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).with_name('rock-cafe.glb')),export_format='GLB',export_normals=False,export_texcoords=False,export_materials='NONE')
