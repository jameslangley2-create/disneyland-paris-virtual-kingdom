"""Original Victorian Disneyland Hotel entrance shell for Virtual Kingdom.
Coordinates in game metres, fronts face -Z. No photographs or official logo images.
blender -b -t 2 --python-exit-code 1 -P models/fantasia-hotel/sculpt.py
"""
import bpy,math
from pathlib import Path
from collections import defaultdict
from mathutils import Vector
from math import sin,cos,pi,tau,sqrt
bpy.ops.wm.read_factory_settings(use_empty=True)
parts=defaultdict(lambda:([],[])); prefix='hotel'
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
# Symmetrical salmon-pink Victorian hotel shell. Ground level is an OPEN
# through-passage under the central bridge, never a solid box across the entry.
def roundwindow(x,base,sy,r,z,T=lambda p:p,shutters=False):
    arched_panel('glass',x,base,sy,z,r,.12,T)
    archband('cream',x,sy,z-.12,r,.14,.17,T,n=20)
    for side in [-1,1]:box('cream',(x+side*(r+.07),(base+sy)/2,z-.11),(.14,sy-base,.18),T)
    box('cream',(x,base-.07,z-.12),(r*2+.34,.14,.31),T)
    for dx in [-r*.49,0,r*.49]:rod('cream',T((x+dx,base,z-.18)),T((x+dx,sy+sqrt(max(0,r*r-dx*dx)),z-.18)),.025,6)
    for y in [base+(sy-base)*.53,sy]:rod('cream',T((x-r,y,z-.18)),T((x+r,y,z-.18)),.031,6)
    if shutters:
        for s in [-1,1]:
            box('rose',(x+s*(r+.26),(base+sy)/2,z-.08),(.25,sy-base,.14),T)
            for j in range(6):box('cream',(x+s*(r+.26),base+.13+j*(sy-base-.22)/5,z-.16),(.20,.028,.045),T)
def sash(x,y,z,w=1.43,h=2.26,T=lambda p:p):
    box('cream',(x,y,z),(w+.20,h+.19,.14),T);box('glass',(x,y,z-.10),(w,h,.045),T)
    for dx in [-w*.25,0,w*.25]:box('cream',(x+dx,y,z-.14),(.038,h,.05),T)
    for dy in [-h*.23,h*.23]:box('cream',(x,y+dy,z-.14),(w,.044,.05),T)
    box('cream',(x,y-h/2-.09,z-.2),(w+.34,.12,.35),T)
def balcony(x,y,z,w,T=lambda p:p):
    box('cream',(x,y,z-.43),(w,.14,.94),T);box('cream',(x,y+.89,z-.94),(w,.09,.12),T)
    box('cream',(x,y+.16,z-.94),(w,.085,.10),T)
    count=max(4,int(w/.26))
    for i in range(count+1):
        u=x-w/2+i*w/count
        rod('cream',T((u,y+.16,z-.94)),T((u,y+.89,z-.94)),.035,6)
        if i%3==1:
            rod('cream',T((u-.10,y+.39,z-.94)),T((u+.10,y+.65,z-.94)),.017,5)
            rod('cream',T((u-.10,y+.65,z-.94)),T((u+.10,y+.39,z-.94)),.017,5)
    for s in [-1,1]:
        box('cream',(x+s*w/2,y+.50,z-.52),(.08,.77,.88),T)
def awning(x,y,z,w=2.15,T=lambda p:p):
    # curved teal canvas, rounded side valances
    n=16;vs=[];fs=[]
    for i in range(n+1):
        a=pi*i/n;u=x+(w/2)*cos(a);h=.47*sin(a)
        vs.extend([T((u,y+h,z)),T((u,y+.10+h*.38,z-.62))])
        if i:fs.append((2*i-2,2*i,2*i+1,2*i-1))
    insert('teal',vs,fs)
    for i in range(n):
        a=pi*i/n;b=pi*(i+1)/n
        rod('teal',T((x+w/2*cos(a),y+.10+.178*sin(a),z-.63)),T((x+w/2*cos(b),y+.10+.178*sin(b),z-.63)),.042,6)
def trimband(x,y,z,w,d):
    box('cream',(x,y,z),(w+.24,.16,d+.20));box('rose',(x,y+.13,z),(w+.10,.07,d+.14))
def hiproof(x,z,w,d,y,h):
    levels=[(y,w+.68,d+.58),(y+.22,w+.74,d+.64),(y+h*.73,w*.66,d*.52),(y+h,w*.28,d*.16)]
    for j in range(len(levels)-1):
        y1,w1,d1=levels[j];y2,w2,d2=levels[j+1]
        vs=[(x+a*w1/2,y1,z+b*d1/2) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]]+[(x+a*w2/2,y2,z+b*d2/2) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]]
        for i in range(4):insert('roof' if i%2==0 else 'roofdark',vs,[(i,(i+1)%4,(i+1)%4+4,i+4)])
    y1,w1,d1=levels[-1];box('roofdark',(x,y1,z),(w1,.10,d1))
    box('cream',(x,y+.11,z),(w+.78,.16,d+.68))
    rod('gold',(x-w1/2,y1+.10,z),(x+w1/2,y1+.10,z),.043)
    for s in [-1,1]:
        for q in [-1,1]:
            rod('cream',(x+s*(w+.70)/2,y+.25,z+q*(d+.56)/2),(x+s*w1/2,y1,z+q*d1/2),.055,7)
def dormer(x,y,z,s=1):
    box('pink',(x,y,z),(1.52,1.41,.47))
    extrude('cream',[(x-.94,y+.60),(x,y+1.33),(x+.94,y+.60)],z-.29,.20)
    sash(x,y-.07,z-.30,1.01,1.01)
    rod('roofdark',(x-.94,y+.64,z-.45),(x,y+1.36,z-.45),.074,7)
    rod('roofdark',(x,y+1.36,z-.45),(x+.94,y+.64,z-.45),.074,7)
# limestone service level with arcade panels and ashlar courses
for side in [-1,1]:
    x=side*24.15
    box('stone',(x,2.30,0),(30.70,4.60,7.0))
    box('pink',(x,9.26,0),(30.70,9.32,7.05))
    for y in [.32,1.13,1.97,2.80,3.63,4.49]:
        box('cream',(x,y,-3.56),(30.74,.052,.10))
    # timber siding and eaves
    for row in range(30):
        y=4.70+row*.298;box('rose',(x,y,-3.56),(30.70,.025,.065));box('rose',(x,y,3.56),(30.70,.025,.065))
    for y in [4.58,7.62,10.68,13.72]:trimband(x,y,0,30.70,7.05)
    # side wings subdivided into window/balcony bays with carved cream pilasters
    for xx in [side*(9.7+i*2.97) for i in range(11)]:
        if abs(xx)>39.2:continue
        box('cream',(xx,9.33,-3.62),(.15,8.96,.15))
        box('cream',(xx,13.62,-3.72),(.27,.21,.37))
    for absx in [10.95,17.0,20.0,23.0,26.0,29.0,36.0,38.0]:
        xx=side*absx
        # full-height arched ground opening set in cream ashlar
        roundwindow(xx,.27,2.48,1.0,-3.59)
        for y in [6.12,9.14,12.13]:
            if y==6.12:roundwindow(xx,y-1.08,y+.17,.77,-3.63)
            else:sash(xx,y,-3.63,1.54,2.08)
            balcony(xx,y-1.18,-3.68,2.36)
        if absx in [17.0,23.0,29.0,38.0]:awning(xx,7.0,-4.02)
        # Rear elevations maintain the pink/cream identity from Main Street.
        T=lambda p:transform(p,0,0,pi)
        for y in [6.14,9.14,12.12]:sash(-xx,y,-3.61,1.5,2.08,T)
    hiproof(side*23.8,0,31.2,7.3,13.86,3.8)
    for absx in [18.5,24.3,28.6,37.0]:dormer(side*absx,15.50,-2.95)
    # Terracotta chimneys with cream bands.
    xx=side*20.6;box('brick',(xx,17.55,1.6),(.95,3.22,1.02));box('cream',(xx,19.16,1.6),(1.08,.22,1.18))
# Bridge directly over admission lanes, with open ground level below.
box('pink',(0,10.11,0),(17.60,7.28,7.08))
for y in [6.56,9.65,12.76,13.70]:trimband(0,y,0,17.60,7.08)
for row in range(22):box('rose',(0,6.62+row*.317,-3.56),(17.62,.025,.065))
for x in [-6.9,-4.5,4.5,6.9]:
    for y in [8.05,11.16,13.02]:sash(x,y,-3.61,1.37,1.97)
    balcony(x,6.93,-3.66,2.28)
for x in [-7.95,7.95]:
    box('stone',(x,3.22,-.12),(.92,6.45,7.14))
    box('cream',(x,6.35,-3.59),(1.16,.44,.45))
# repeated cream support arches above the underpass, arch crown in front only.
box('cream',(0,6.43,-3.71),(17.65,.28,.45))
# central clock bay and rising main tower
box('pink',(0,11.67,-3.36),(7.75,10.30,1.05))
for x in [-3.72,-2.55,2.55,3.72]:
    box('cream',(x,11.7,-3.98),(.22,10.10,.19))
    box('cream',(x,16.67,-4.06),(.40,.22,.35))
for x in [-1.65,0,1.65]:
    for y in [8.11,10.62,13.05]:sash(x,y,-3.99,1.03,1.62)
box('cream',(0,14.14,-4.03),(6.8,.15,.28))
# clock medallion with white/gold surround
for r,th,mat in [(1.83,.09,'cream'),(1.68,.065,'gold'),(1.56,.032,'gold')]:arc(mat,0,15.82,-4.10,r,th,0,tau,n=64)
# small rosette medallions around clock and carved crown
for x in [-2.72,2.72]:arc('cream',x,15.85,-4.10,.20,.045,0,tau,n=16)
hiproof(0,0,8.8,7.8,16.68,4.64)
lathe('gold',0,0,[(21.35,.18),(21.56,.13),(22.73,.035)],12)
rod('gold',(-.34,22.24,0),(.34,22.24,0),.045)
# Projecting octagonal bay towers, balconies around angular curved frontage.
for side in [-1,1]:
    for absx,r,top in [(13.48,4.0,15.02),(32.30,4.64,14.7)]:
        x=side*absx;z=-.52
        lathe('stone',x,z,[(.1,r),(4.55,r)],8)
        lathe('pink',x,z,[(4.55,r),(top,r)],8)
        for y in [.32,4.54,7.72,10.72,13.78,top]:
            lathe('cream',x,z,[(y-.065,r+.10),(y+.065,r+.10)],8)
        # octagon face tangents directed toward courtyard on 3 visible sides
        for theta in [-pi/4,0,pi/4]:
            # tangent at apothem with tiny offset from cylinder face
            rr=r*cos(pi/8)+.04;xx=x+rr*sin(theta);zz=z-rr*cos(theta)
            T=lambda p,xx=xx,zz=zz,theta=theta:transform(p,xx,zz,-theta)
            roundwindow(0,.5,2.35,.89,-.04,T)
            for y in [6.19,9.24,12.28]:
                if y==6.19:roundwindow(0,y-1.12,y+.05,.82,-.04,T)
                else:sash(0,y,-.04,1.56,2.02,T)
                balcony(0,y-1.19,-.04,2.38,T)
            for dx in [-1.34,1.34]:box('cream',(dx,9.54,-.075),(.095,9.75,.09),T)
            if theta==0:awning(0,7.07,-.34,2.18,T)
        # octagonal steep red roof, cream ribs, golden finial
        lathe('roof',x,z,[(top,r+.26),(top+.24,r+.33),(top+3.48,r*.34),(top+4.35,r*.17),(top+5.47,.12)],8)
        for i in range(8):
            a=i*tau/8;rod('cream',(x+(r+.31)*cos(a),top+.24,z+(r+.31)*sin(a)),(x+r*.17*cos(a),top+4.35,z+r*.17*sin(a)),.045,6)
        lathe('cream',x,z,[(top-.10,r+.33),(top+.08,r+.36)],8)
        lathe('gold',x,z,[(top+5.43,.16),(top+5.67,.13),(top+6.40,.03)],12)
        box('cream',(x,top+1.09,z-r+.65),(1.72,.18,.20))
        dormer(x,top+1.37,z-r+.65)
# Green iron and glass entrance canopy above admission, oriented toward gardens.
# Posts stay to the sides so the centre walkway remains open.
for x in [-8.03,8.03]:
    for z in [-3.96,-6.58]:
        rod('teal',(x,.16,z),(x,4.40,z),.185,12)
        lathe('teal',x,z,[(.12,.29),(.36,.22),(.65,.16)],12)
        lathe('gold',x,z,[(4.12,.24),(4.26,.24)],12)
        box('amber',(x,3.78,z-.23),(.22,.49,.23))
# arched glass roof and repeated iron rafters
for z in [-3.60,-4.35,-5.10,-5.85,-6.65]:
    for i in range(28):
        x1=-8.2+i*16.4/28;x2=-8.2+(i+1)*16.4/28
        y1=4.48+1.08*(1-(x1/8.2)**2);y2=4.48+1.08*(1-(x2/8.2)**2)
        rod('teal',(x1,y1,z),(x2,y2,z),.051,6)
for i in range(28):
    x1=-8.2+i*16.4/28;x2=-8.2+(i+1)*16.4/28
    y1=4.48+1.08*(1-(x1/8.2)**2);y2=4.48+1.08*(1-(x2/8.2)**2)
    insert('canopyGlass',[(x1,y1,-3.60),(x2,y2,-3.60),(x2,y2,-6.65),(x1,y1,-6.65)],[(0,1,2,3)])
    rod('teal',(x1,y1,-3.6),(x1,y1,-6.65),.032,5)
# Curved dark teal frieze supports the game-readable entrance lettering.
pairs=[]
for i in range(51):
    x=-7.5+15*i/50;y=4.58+.98*(1-(x/7.5)**2)
    pairs.append(((x,y),(x,y+.81)))
strip('teal',pairs,-6.73,.27)
for delta in [0,.80]:
    for i in range(50):
        x=-7.5+15*i/50;xx=-7.5+15*(i+1)/50
        rod('gold',(x,4.58+.98*(1-(x/7.5)**2)+delta,-6.90),(xx,4.58+.98*(1-(xx/7.5)**2)+delta,-6.90),.042,5)
for s in [-1,1]:
    for dx in [5.9,6.65,7.33]:
        arc('gold',s*dx,4.10,-6.72,.29,.036,0,tau,n=18)
# Second detail pass: alternating corbels below the prominent cornice;
# projecting masonry keystones and spindle balustrades enrich the silhouette.
for side in [-1,1]:
    for i in range(24):
        x=side*(9.55+i*1.23)
        if abs(x)>39:continue
        box('cream',(x,13.56,-3.72),(.22,.46,.34))
        box('cream',(x,13.31,-3.68),(.14,.16,.26))
    for absx in [10.95,17.0,20.0,23.0,26.0,29.0,36.0,38.0]:
        x=side*absx
        extrude('cream',[(x-.16,3.37),(x+.16,3.37),(x+.23,3.77),(x-.23,3.77)],-3.79,.18)
    # Ornamental wrought iron triangular braces sit ABOVE the pedestrian headroom.
    x=side*8.03
    for z in [-3.96,-6.58]:
        rod('teal',(x,3.52,z),(x-side*.82,4.47,z),.07,7)
        rod('teal',(x,4.47,z),(x-side*.82,4.47,z),.07,7)
        arc('teal',x-side*.32,4.13,z,.23,.037,0,tau,n=20)
        arc('gold',x-side*.32,4.13,z-.02,.13,.020,0,tau,n=14)
        # Original hexagonal bronze lantern and peaked caps.
        lathe('teal',x,z-.34,[(3.30,.08),(3.40,.19),(3.82,.21),(3.93,.12),(4.00,.02)],6)
        lathe('amber',x,z-.34,[(3.45,.20),(3.79,.20)],6)
        for j in range(6):
            a=j*tau/6;rod('gold',(x+.205*cos(a),3.43,z-.34+.205*sin(a)),(x+.205*cos(a),3.81,z-.34+.205*sin(a)),.018,5)
# Ornate plaster swag and small rosettes at the central clock tower.
for sx in [-1,1]:
    for j in range(16):
        x1=sx*(.55+j*.12);x2=sx*(.55+(j+1)*.12)
        y1=14.40+.30*((j-8)/8)**2;y2=14.40+.30*((j+1-8)/8)**2
        rod('cream',(x1,y1,-4.14),(x2,y2,-4.14),.043,6)
    arc('gold',sx*2.63,14.62,-4.16,.14,.025,0,tau,n=16)
# Repeated miniature finials along the central crest.
for x in [-1.12,-.56,0,.56,1.12]:
    lathe('gold',x,0,[(21.31,.05),(21.51,.09),(21.71,.02)],8)
# Ground-level side hanging admission/ticket panels are created by runtime.
for name,(vv,ff) in parts.items():
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(vv,[],ff);mesh.validate();o=bpy.data.objects.new(name,mesh);bpy.context.scene.collection.objects.link(o);print(name,len(vv),len(ff))
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).with_name('hotel.glb')),export_format='GLB',export_normals=False,export_texcoords=False,export_materials='NONE')
