"""Original Main Street-inspired pin retail cart. Geometry in game metres; no photo or logo embedded.
blender -b -t 2 --python-exit-code 1 -P models/pin-cart/sculpt.py
"""
import bpy, math
from pathlib import Path
from mathutils import Vector
from collections import defaultdict
from math import sin,cos,pi,tau
bpy.ops.wm.read_factory_settings(use_empty=True)
parts=defaultdict(lambda:([],[]))
def bpoint(p): return (p[0],-p[2],p[1])
def insert(mat,vs,fs):
    vv,ff=parts[mat]; k=len(vv); vv.extend(bpoint(v) for v in vs); ff.extend(tuple(k+i for i in f) for f in fs)
def box(mat,c,s,bev=.025):
    # Local chamfered solid, evaluated in Blender; merged by material on export.
    bpy.ops.mesh.primitive_cube_add(size=1,location=bpoint(c)); o=bpy.context.object
    o.dimensions=(s[0],s[2],s[1]); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev>0:
        m=o.modifiers.new('Rounded millwork','BEVEL');m.width=min(bev,min(s)/3);m.segments=2
        bpy.ops.object.modifier_apply(modifier=m.name)
    vs=[o.matrix_world@v.co for v in o.data.vertices];vv,ff=parts[mat];k=len(vv);vv.extend(tuple(v) for v in vs);ff.extend(tuple(k+i for i in f.vertices) for f in o.data.polygons);bpy.data.objects.remove(o,do_unlink=True)
def rod(mat,a,b,r,n=12):
    a,b=Vector(a),Vector(b);u=(b-a).normalized();v=u.cross(Vector((0,1,0)))
    if v.length<.001:v=u.cross(Vector((1,0,0)))
    v.normalize();w=u.cross(v).normalized();vs=[tuple(p+r*(cos(t*tau/n)*v+sin(t*tau/n)*w)) for p in [a,b] for t in range(n)]
    fs=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(reversed(range(n))),tuple(range(n,2*n))];insert(mat,vs,fs)
def ring(mat,c,major,tube,axis='z',n=48,m=8):
    vs=[];fs=[]
    for i in range(n):
        a=i*tau/n
        for j in range(m):
            b=j*tau/m;r=major+tube*cos(b);u,v,w=r*cos(a),r*sin(a),tube*sin(b)
            p=(u,v,w) if axis=='z' else (w,v,u)
            vs.append(tuple(c[k]+p[k] for k in range(3)))
    for i in range(n):
        for j in range(m):fs.append((i*m+j,((i+1)%n)*m+j,((i+1)%n)*m+(j+1)%m,i*m+(j+1)%m))
    insert(mat,vs,fs)
def disc(mat,c,r,d,axis='z',n=40):
    a=list(c);b=list(c);a[2 if axis=='z' else 0]-=d/2;b[2 if axis=='z' else 0]+=d/2;rod(mat,a,b,r,n)
# cream painted Victorian wagon and lacquered cinnabar moulding
box('cream',(0,1.33,0),(5.72,1.25,2.55),.065)
box('red',(0,.76,0),(5.94,.19,2.73),.035)
box('red',(0,1.94,0),(6.06,.21,2.86),.04)
box('wood',(0,2.09,0),(6.16,.15,2.96),.04)
box('gold',(0,1.91,0),(6.08,.045,2.89),.01)
# inset panels and gold bead lines both long sides. Cream shutter panels in warm light.
for z in [-1.30,1.30]:
    sign=1 if z>0 else -1
    for x in [-1.87,0,1.87]:
        box('red',(x,1.33,z),(1.69,.91,.065),.04)
        box('gold',(x,1.33,z+sign*.046),(1.52,.74,.04),.023)
        box('cream',(x,1.33,z+sign*.075),(1.40,.62,.048),.035)
        for dx in [-.51,.51]:disc('gold',(x+dx,1.34,z+sign*.11),.035,.025,n=12)
for x in [-2.89,2.89]:
    s=1 if x>0 else -1
    for z in [-.63,.63]:
        box('red',(x,1.34,z),(.09,.91,1.13),.035);box('cream',(x+s*.057,1.34,z),(.06,.72,.93),.035)
# large carriage wheels and smaller caster supports; red spokes, ivory rims, black rubber.
for z in [-1.48,1.48]:
    for x,r in [(-1.91,1.0),(2.26,.38)]:
        cy=r+.045; c=(x,cy,z)
        ring('rubber',c,r-.065,.083,n=56,m=8);ring('cream',c,r-.15,.059,n=48,m=8)
        ring('red',c,r-.23,.060,n=48,m=8);disc('red',c,.19 if r>0.5 else .10,.17,n=22)
        disc('gold',(x,cy,z+(-.115 if z<0 else .115)),.105 if r>.5 else .06,.08,n=20)
        for i in range(14 if r>.5 else 7):
            t=i*tau/(14 if r>.5 else 7);rod('red',(x+.12*cos(t),cy+.12*sin(t),z),(x+(r-.23)*cos(t),cy+(r-.23)*sin(t),z),.046 if r>.5 else .034,8)
for x in [-1.91,2.26]:rod('iron',(x,1.04 if x<0 else .425,-1.51),(x,1.04 if x<0 else .425,1.51),.10,12)
# canopy supports, shaped collars, arched braces
for x in [-2.67,2.67]:
    for z in [-1.15,1.15]:
        box('cream',(x,3.39,z),(.16,2.47,.16),.035)
        for y in [2.25,2.43,4.45,4.63]:box('gold',(x,y,z),(.24,.09,.24),.025)
        rod('red',(x,4.28,z),(x-math.copysign(.55,x),4.60,z),.06,8)
# four-sided green cloth with rounded roof and subtle raised sewn seams
for side in [-1,1]:
    vs=[];fs=[]; nx,nz=36,10
    for i in range(nx+1):
        x=-3.36+i*6.72/nx
        for j in range(nz+1):
            u=j/nz;z=side*u*1.82; y=5.49-.66*u**1.55-.14*(abs(x)/3.36)**7+.018*cos((x+3.36)*tau/1.12)*sin(pi*u)
            vs.append((x,y,z))
    for i in range(nx):
        for j in range(nz):k=i*(nz+1)+j;fs.append((k,k+nz+1,k+nz+2,k+1) if side<0 else (k+1,k+nz+2,k+nz+1,k))
    insert('canvas',vs,fs)
    # scalloped hanging canvas with a sewn gold edge. All sides double-faced in game.
    vs=[];fs=[]
    for i in range(121):
        x=-3.36+6.72*i/120;top=4.83-.14*(abs(x)/3.36)**7;bottom=top-.37-.14*(.5+.5*cos((x+3.36)*tau/.56));vs.extend([(x,top,side*1.82),(x,bottom,side*1.84)])
        if i:fs.append((2*i-2,2*i-1,2*i+1,2*i))
    insert('canvasDark',vs,fs)
    for i in range(120):rod('gold',vs[2*i+1],vs[2*(i+1)+1],.013,5)
    for x in [-2.24,-1.12,0,1.12,2.24]:
        for j in range(10):
            def q(u):return (x,5.509-.66*u**1.55-.14*(abs(x)/3.36)**7,side*u*1.82)
            rod('canvasDark',q(j/10),q((j+1)/10),.017,5)
for x in [-3.36,3.36]:
    vs=[];fs=[]
    for i in range(31):
        z=-1.82+i*3.64/30; top=5.35-.66*(abs(z)/1.82)**1.55;bottom=4.53-.09*(.5+.5*cos((z+1.82)*tau/.52));vs.extend([(x,top,z),(x,bottom,z)])
        if i:fs.append((2*i-2,2*i-1,2*i+1,2*i))
    insert('canvasDark',vs,fs)
# shop display wall, elegant cream backing with red and brass surrounds.
box('cream',(0,3.38,.88),(4.83,2.23,.20),.045)
for x in [-1.65,0,1.65]:
    box('red',(x,3.42,.74),(1.53,2.1,.14),.027)
    box('navy',(x,3.42,.64),(1.37,1.94,.06),.018)
    for y in [2.76,3.20,3.64,4.08]:rod('gold',(x-.63,y,.58),(x+.63,y,.58),.025,8)
for x in [-2.11,2.11]:
    box('wood',(x,2.35,-.45),(.78,.14,1.33),.03)
    box('navy',(x,2.44,-.45),(.68,.06,1.18),.02)
# counter register, small tray, ledge lanyard hooks.
box('iron',(1.64,2.30,.19),(.63,.31,.62),.06);box('navy',(1.64,2.46,-.03),(.47,.085,.36),.022)
for x in [-2.54,2.54]:
    rod('gold',(x,4.42,-.70),(x,4.42,.66),.025,8)
    for i in range(4):
        z=-.64+i*.38
        ring('lanyard',(x,3.61,z),.45,.031,axis='x',n=22,m=6)
        disc('gold',(x,3.14,z),.094,.055,axis='x',n=14)
# two circular enamel sign plates front/back plus edge medallion. Readable lettering created in game.
for z in [-1.87,1.87]:
    disc('gold',(0,4.91,z),.56,.095,n=48);disc('red',(0,4.91,z+math.copysign(.063,z)),.49,.045,n=48)
    ring('cream',(0,4.91,z+math.copysign(.086,z)),.438,.019,n=48)
# small ornamental fluted handle and corner clips
for z in [-.89,.89]:rod('iron',(2.98,1.18,z),(3.45,1.18,z),.055,10)
rod('wood',(3.45,1.18,-.89),(3.45,1.18,.89),.075,12)
for name,(vv,ff) in parts.items():
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(vv,[],ff);mesh.validate();o=bpy.data.objects.new(name,mesh);bpy.context.scene.collection.objects.link(o);print(name,len(vv),len(ff))
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).with_name('pin-cart.glb')),export_format='GLB',export_normals=False,export_texcoords=False,export_materials='NONE')
