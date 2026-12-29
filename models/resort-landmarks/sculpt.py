"""Original low-poly scenic landmarks based on Disneyland Paris entrance architecture.
Coordinates in game metres, fronts face -Z. No photographs or official logo images.
blender -b -t 2 --python-exit-code 1 -P models/resort-landmarks/sculpt.py
"""
import bpy,math
from pathlib import Path
from collections import defaultdict
from mathutils import Vector
from math import sin,cos,pi,tau,sqrt
bpy.ops.wm.read_factory_settings(use_empty=True)
parts=defaultdict(lambda:([],[])); prefix='daw'
def insert(mat,vs,fs):
    vv,ff=parts[prefix+'-'+mat];k=len(vv);vv.extend((p[0],-p[2],p[1]) for p in vs);ff.extend(tuple(k+i for i in f) for f in fs)
def transform(p,x=0,z=0,yaw=0):
    a,b,c=p;return (x+a*cos(yaw)+c*sin(yaw),b,z-a*sin(yaw)+c*cos(yaw))
def box(mat,c,s,T=lambda p:p):
    x,y,z=c;w,h,d=[v*.5 for v in s]
    vs=[T((x+a*w,y+b*h,z+c*d)) for a,b,c in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]]
    insert(mat,vs,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
def rod(mat,a,b,r,n=9):
    a,b=Vector(a),Vector(b);u=(b-a).normalized();v=u.cross(Vector((0,1,0)))
    if v.length<.001:v=u.cross(Vector((1,0,0)))
    v.normalize();w=u.cross(v).normalized();vs=[tuple(p+r*(cos(t*tau/n)*v+sin(t*tau/n)*w)) for p in [a,b] for t in range(n)]
    insert(mat,vs,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(reversed(range(n))),tuple(range(n,2*n))])
def arc(mat,x,y,z,r,th,start=0,end=pi,T=lambda p:p,n=32):
    for i in range(n):
        a=start+(end-start)*i/n;b=start+(end-start)*(i+1)/n
        rod(mat,T((x+r*cos(a),y+r*sin(a),z)),T((x+r*cos(b),y+r*sin(b),z)),th,6)
def lathe(mat,x,z,profile,n=40):
    vs=[(x+r*cos(i*tau/n),y,z+r*sin(i*tau/n)) for y,r in profile for i in range(n)]
    fs=[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for j in range(len(profile)-1) for i in range(n)]
    fs.extend([tuple(range(n)),tuple(reversed(range((len(profile)-1)*n,len(profile)*n)))]);insert(mat,vs,fs)
def extrude(mat,pts,z,d,T=lambda p:p):
    n=len(pts);vs=[T((x,y,z+off)) for off in [-d/2,d/2] for x,y in pts]
    insert(mat,vs,[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)])
def strip(mat,pairs,z,d,T=lambda p:p):
    # Continuous flat façade surfaces; separate boundary faces avoid the
    # rounded vertical seams caused by one extruded solid per segment.
    n=len(pairs)
    a,b=pairs[0];c,e=pairs[1]
    ordered=[a,c,e,b]
    area=sum(ordered[i][0]*ordered[(i+1)%4][1]-ordered[(i+1)%4][0]*ordered[i][1] for i in range(4))
    ccw=area>0
    vs=[T((x,y,z+offset)) for offset in [-d/2,d/2] for pair in pairs for x,y in pair]
    fs=[]
    for i in range(n-1):
        q=(i*2,(i+1)*2,(i+1)*2+1,i*2+1)
        if not ccw:q=tuple(reversed(q))
        fs.extend([tuple(reversed(q)),tuple(k+2*n for k in q)])
    # Boundary faces get their own vertices so the front stays uniformly lit.
    edges=[(j,j+2) for j in range(0,2*n-2,2)]+[(j+2,j) for j in range(1,2*n-2,2)]+[(1,0),(2*n-2,2*n-1)]
    for u,v in edges:
        if not ccw:u,v=v,u
        k=len(vs);vs.extend([vs[u],vs[v],vs[v+2*n],vs[u+2*n]]);fs.append((k,k+1,k+2,k+3))
    insert(mat,vs,fs)
def archband(mat,x,sy,z,r,w,d,T=lambda p:p,n=40):
    pairs=[((x+r*cos(a),sy+r*sin(a)),(x+(r+w)*cos(a),sy+(r+w)*sin(a))) for a in [i*pi/n for i in range(n+1)]]
    strip(mat,pairs,z,d,T)
def arched_panel(mat,x,base,sy,z,r,d,T=lambda p:p):
    pts=[(x-r,base),(x+r,base),(x+r,sy)]+[(x+r*cos(i*pi/24),sy+r*sin(i*pi/24)) for i in range(1,25)]
    extrude(mat,pts,z,d,T)
def window(x,base,sy,r,z,T=lambda p:p):
    arched_panel('glass',x,base,sy,z,r,.12,T)
    archband('cream',x,sy,z-.10,r,.19,.18,T)
    for side in [-1,1]:box('cream',(x+side*(r+.09),(base+sy)/2,z-.10),(.18,sy-base,.18),T)
    box('cream',(x,base-.05,z-.11),(r*2+.39,.18,.35),T)
    rod('metal',T((x,base,z-.18)),T((x,sy+r,z-.18)),.042)
    rod('metal',T((x-r,sy,z-.18)),T((x+r,sy,z-.18)),.055)
    for i in range(1,6):
        a=i*pi/6;rod('metal',T((x,sy,z-.18)),T((x+r*cos(a),sy+r*sin(a),z-.18)),.032,7)
def bar(x1,y1,x2,y2,z,mat='teal',r=.065):
    rod(mat,(x1,y1,z),(x2,y2,z),r,7)
# Disney Adventure World entry arch: peach plaster, cream undulating crown,
# open arc, terracotta-plinth piers and ornamental green-and-gold gates.
box('terracotta',(0,.18,1),(38,.36,7.8))
for side in [-1,1]:
    x=side*8.2
    box('peach',(x,3.4,0),(2.6,6.8,1.85))
    box('cream',(x,5.93,0),(3.0,.48,2.25))
    box('cream',(x,12.1,0),(3.07,.52,2.24))
    box('terracotta',(x,.92,-.02),(2.69,1.62,1.99))
    box('cream',(x,1.77,-.05),(2.79,.24,2.15))
    for s in [-1,1]:
        for j in range(4):
            # tile grout lines within the face, not protruding into the plaza.
            u=x-.98+j*.58
            bar(u,.22,u+.58,1.63,-1.045,'cream',.019)
            bar(u+.58,.22,u,1.63,-1.047,'cream',.019)
    # triple bronze lantern brackets, amber cores.
    for dx,y in [(-.35,5.30),(0,5.7),(.35,5.30)]:
        box('metal',(x+dx,y,-1.06),(.16,.66,.18))
        box('amber',(x+dx,y,-1.19),(.28,.57,.24))
        box('metal',(x+dx,y+.32,-1.19),(.33,.10,.31))
# crown with circular opening and curved top, built in strips
r=6.9;sy=5.5;extent=9.5
pairs=[];tops=[]
for i in range(81):
    x=-extent+2*extent*i/80
    inner=sy+sqrt(max(0,r*r-x*x))
    top=12.65+2.30*cos(pi*x/(2*extent))**2
    pairs.append(((x,inner),(x,top)));tops.append(x)
strip('peach',pairs,0,1.85)
archband('cream',0,sy,-.98,r,.57,.21)
archband('gold',0,sy,-1.105,r+.58,.055,.12)
for delta,h,mat,z,d in [(0,.39,'cream',-.04,2.12),(.39,.17,'cream',-.06,2.25),(-.21,.07,'gold',-1.07,.13)]:
    strip(mat,[((x,12.65+2.30*cos(pi*x/(2*extent))**2+delta),(x,12.65+2.30*cos(pi*x/(2*extent))**2+delta+h)) for x in tops],z,d)
# Flanking ticket entrances: triple arched fanlights, low wings and tiled trim.
for side in [-1,1]:
    cx=side*15.2
    box('peach',(cx,4.53,.35),(11.5,8.8,1.48))
    box('cream',(cx,8.79,.35),(12.0,.43,1.85))
    box('gold',(cx,8.45,-.44),(11.62,.10,.14))
    box('terracotta',(cx,.85,-.38),(11.5,1.58,.22))
    for dx in [-3.4,0,3.4]:
        x=cx+dx
        window(x,1.24,5.0,1.5,-.45)
        # Extra fan trim in the turnstile arch.
        arc('gold',x,5,-.62,1.30,.036)
        for y in [1.63,2.65,3.75]:bar(x-1.37,y,x+1.37,y,-.65,'teal',.05)
        for u in [-1.10,-.55,0,.55,1.10]:bar(x+u,1.30,x+u,5,-.68,'teal',.045)
    for dx in [-5.54,5.54]:
        box('cream',(cx+dx,4.45,-.49),(.28,8.4,.32))
# ornate shut entrance gates with curved tops, starburst and crossed brass tapers
for side in [-1,1]:
    a,b=(0,6.62) if side>0 else (-6.62,0)
    for j in range(17):
        x=a+(b-a)*j/16
        upper=4.15+1.52*(1-abs(x)/6.62)**1.2
        bar(x,.38,x,upper,-1.43,'teal',.064)
        if j<16:
            xx=a+(b-a)*(j+1)/16;yy=4.15+1.52*(1-abs(xx)/6.62)**1.2
            bar(x,upper,xx,yy,-1.43,'teal',.09)
    for y in [.51,1.08,3.85]:bar(a,y,b,y,-1.43,'teal',.088)
    for j in range(3):
        x1=a+j*(b-a)/3;x2=a+(j+1)*(b-a)/3
        bar(x1,1.10,x2,3.95,-1.49,'gold',.13)
        bar(x1,3.95,x2,1.10,-1.49,'gold',.13)
    for j in range(1,4):
        x=a+j*(b-a)/4
        arc('teal',x,4.25+.6*(1-abs(x)/6.62),-1.49,.32,.045,0,tau,n=18)
arc('gold',0,4.75,-1.55,.64,.09,0,tau,n=32)
for i in range(8):
    a=i*tau/8;bar(0,4.75,.55*cos(a),4.75+.55*sin(a),-1.58,'gold',.06)
# studio hall behind arch, golden façade with teal doors and gently scalloped pediment
box('peach',(0,6.1,8.1),(23.5,12.2,8.5))
strip('cream',[((x,12.2+2.1*cos(pi*x/23.5)**2),(x,12.55+2.1*cos(pi*x/23.5)**2)) for x in [-11.75+i*23.5/40 for i in range(41)]],3.76,.45)
for x in [-7,0,7]:window(x,.68,7.55,2.45,3.72)
# Earffel Tower: four tapered cross-braced columns, white tank and ear silhouette
tx=-10.5;tz=13.2
for sx in [-1,1]:
  for sz in [-1,1]:
    a=(tx+sx*3.1,.5,tz+sz*3.1);b=(tx+sx*2.08,21.2,tz+sz*2.08)
    rod('cream',a,b,.27,12)
    box('cream',(a[0],.35,a[2]),(.83,.53,.83))
    for j in range(3):
        k=j/3;l=(j+1)/3
        x=tx+sx*(3.1-1.02*k);xx=tx+sx*(3.1-1.02*l)
        z=tz+sz*(3.1-1.02*k);zz=tz+sz*(3.1-1.02*l)
        rod('cream',(x,.5+20.7*k,z),(tx-sx*(3.1-1.02*l),.5+20.7*l,zz),.082,8)
        rod('cream',(x,.5+20.7*k,z),(xx,.5+20.7*l,tz-sz*(3.1-1.02*l)),.082,8)
for y in [7.4,14.3,21.15]:
    r0=3.1-1.02*(y-.5)/20.7
    for s in [-1,1]:
        rod('cream',(tx-r0,y,tz+s*r0),(tx+r0,y,tz+s*r0),.10)
        rod('cream',(tx+s*r0,y,tz-r0),(tx+s*r0,y,tz+r0),.10)
lathe('cream',tx,tz,[(20.1,.45),(20.7,2.6),(21.5,3.47),(22.1,3.95),(25.25,3.95)],64)
lathe('navy',tx,tz,[(25.25,4.01),(25.65,3.55),(25.85,2.20),(25.98,0)],64)
lathe('metal',tx,tz,[(21.93,4.34),(22.12,4.35)],64)
for i in range(36):
    a=i*tau/36;b=(i+1)*tau/36
    rod('cream',(tx+4.27*cos(a),22.1,tz+4.27*sin(a)),(tx+4.27*cos(a),23,tz+4.27*sin(a)),.034,6)
    rod('cream',(tx+4.27*cos(a),23,tz+4.27*sin(a)),(tx+4.27*cos(b),23,tz+4.27*sin(b)),.034,6)
for side in [-1,1]:
    x=tx+side*3.6;y=26.96
    pts=[(x+2.12*cos(i*tau/48),y+2.12*sin(i*tau/48)) for i in range(48)]
    extrude('navy',pts,tz,.48)
# ------------------------------------------------------------
prefix='village'
# World of Disney flagship: cream Deco masonry, rounded teal globe tower
# and arched windows, with lower retail wings.
box('stone',(0,.27,1.5),(32.3,.54,19.3))
for side in [-1,1]:
    x=side*11.5
    box('stone',(x,5.8,2.2),(9,11.58,13.2))
    box('terracotta',(x,10.95,2.2),(9.15,.77,13.45))
    box('cream',(x,11.43,2.2),(9.32,.23,13.6))
    box('cream',(x,9.50,-4.48),(9.05,.15,.40))
    for dx in [-2.8,0,2.8]:
        xx=x+dx
        box('cream',(xx,6.05,-4.57),(.46,10.3,.43))
        for i in [-.12,0,.12]:box('stone',(xx+i,7.22,-4.82),(.04,6.66,.06))
        box('terracotta',(xx,11.55,-4.58),(.66,.36,.61))
    for dx in [-1.4,1.4]:
        xx=x+dx
        box('shadow',(xx,2.96,-4.50),(2.48,4.0,.16))
        box('glass',(xx,2.96,-4.62),(2.24,3.81,.08))
        for y in [1.03,4.87]:box('metal',(xx,y,-4.69),(2.27,.09,.09))
        box('metal',(xx,2.92,-4.69),(.09,3.81,.09))
    for dx in [-3.8,3.8]:
        box('cream',(x+dx,.9,-4.60),(.35,1.34,.42))
# central rotunda cylinder, terracotta canopy and horizontal green glazed bands.
lathe('stone',0,0,[(.51,7.72),(11.0,7.72)],64)
lathe('teal',0,0,[(10.98,7.84),(14.28,7.84)],64)
for y in [11.06,12.05,13.12,14.29]:
    lathe('cream',0,0,[(y-.06,8.01),(y+.06,8.01)],64)
# three arched windows on front tangent faces; broad fluted masonry posts.
for angle in [-.66,0,.66]:
    yaw=-angle;xx=sin(angle)*7.82;zz=-cos(angle)*7.82
    T=lambda p,x=xx,z=zz,yaw=yaw:transform(p,x,z,yaw)
    window(0,4.72,7.94,2.03,-.14,T)
    box('terracotta',(0,4.46,-.14),(4.52,.31,.34),T)
    for dx in [-2.32,2.32]:
        box('cream',(dx,7.72,-.14),(.55,12.93,.42),T)
        for j in [-.17,0,.17]:box('stone',(dx+j,8.55,-.39),(.044,10.33,.065),T)
        box('terracotta',(dx,14.25,-.12),(.81,.35,.60),T)
# main red marquee with brass lettering, exposed lower doors and warm bulbs.
box('shadow',(0,2.59,-7.85),(5.20,4.17,.24))
for x in [-1.23,1.23]:
    box('glass',(x,2.65,-8.0),(2.23,3.76,.08))
    for y in [1.01,4.49]:box('gold',(x,y,-8.06),(2.25,.12,.13))
    for dx in [-1.10,1.10]:box('metal',(x+dx,2.75,-8.06),(.10,3.78,.10))
    rod('gold',(x*.17,2.01,-8.18),(x*.17,2.70,-8.18),.055)
box('terracotta',(0,4.94,-8.20),(6.72,.58,1.45))
box('gold',(0,5.27,-8.20),(6.87,.12,1.57))
box('gold',(0,4.59,-8.20),(6.79,.10,1.54))
for x in [-3.15+i*.35 for i in range(19)]:rod('amber',(x,4.62,-8.99),(x,4.62,-9.04),.073,8)
for i in range(3):box('stone',(0,.10+i*.13,-8.57+i*.24),(7.3-i*.3,.22,.85))
# globe dome with meridian seams and original stylised continent silhouettes
radius=6.67;cy=14.27;h=5.76;nx=96;ny=30
def dome(a,t):return (radius*cos(t)*sin(a),cy+h*sin(t),-radius*cos(t)*cos(a))
# angular polygons, in radians and dome latitude, broad illustrative land patches
land=[ [(-1.50,.65),(-1.13,.78),(-.91,.67),(-.95,.44),(-.72,.36),(-.92,.21),(-1.06,.32),(-1.27,.48)],
[(-.55,1.12),(-.20,1.32),(.16,1.21),(.38,.97),(.57,.88),(.40,.66),(.15,.69),(.02,.45),(-.22,.39),(-.43,.57),(-.51,.79)],
[(.46,1.29),(.95,1.19),(1.24,1.06),(1.49,.91),(1.23,.66),(.9,.75),(.70,.56),(.49,.70)],
[(1.08,.29),(1.34,.37),(1.55,.28),(1.46,.12),(1.18,.10)] ]
def inside(poly,x,y):
    result=False
    for i,p in enumerate(poly):
        q=poly[i-1]
        if (p[1]>y)!=(q[1]>y) and x<(q[0]-p[0])*(y-p[1])/(q[1]-p[1])+p[0]:result=not result
    return result
for i in range(nx):
    a=-pi+tau*i/nx;b=-pi+tau*(i+1)/nx
    for j in range(ny):
        t=pi/2*j/ny;u=pi/2*(j+1)/ny
        mat='gold' if any(inside(poly,(a+b)/2,(t+u)/2) for poly in land) else 'teal'
        insert(mat,[dome(a,t),dome(b,t),dome(b,u),dome(a,u)],[(3,2,1,0)])
for i in range(16):
    a=-pi+i*tau/16
    for j in range(18):rod('metal',dome(a,pi/2*j/18),dome(a,pi/2*(j+1)/18),.035,5)
for j in range(1,5):
    t=pi/2*j/5
    for i in range(64):rod('metal',dome(tau*i/64,t),dome(tau*(i+1)/64,t),.035,5)
lathe('gold',0,0,[(20.00,.38),(20.18,.28),(20.85,.09)],24)
# Star finial, original simple geometry
star=[((.58 if i%2==0 else .22)*sin(i*pi/5),20.87+(.58 if i%2==0 else .22)*cos(i*pi/5)) for i in range(10)]
extrude('gold',star,0,.14)
# outer columns and upper side parapets provide a broad landmark silhouette.
for side in [-1,1]:
    x=side*15.80
    box('cream',(x,5.65,-4.44),(.58,10.90,.65))
    box('terracotta',(x,11.50,-4.44),(.83,.31,.89))
    box('amber',(x,5.85,-4.81),(.24,.67,.20))
for name,(vv,ff) in parts.items():
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(vv,[],ff);mesh.validate();o=bpy.data.objects.new(name,mesh);bpy.context.scene.collection.objects.link(o);print(name,len(vv),len(ff))
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).with_name('landmarks.glb')),export_format='GLB',export_normals=False,export_texcoords=False,export_materials='NONE')
