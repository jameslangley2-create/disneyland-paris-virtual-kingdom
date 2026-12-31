"""Fort Comstock / Frontierland entrance, hand-authored from James's photo.
Blender 4.x, reproducible original mesh and wood textures. No photo pixels embedded.
Run: blender -b -t 4 --python author_gateway.py -- /path/to/output.glb /path/to/render-dir
Blender axes X across, Y deeper into fort, Z up; glTF exports Y up.
"""
import bpy, math, random, sys, os
from mathutils import Vector
from pathlib import Path
import numpy as np
from math import sin,cos,pi
TAU=2*pi
R=random.Random(11387)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
for d in list(bpy.data.materials): bpy.data.materials.remove(d)
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
out=Path(args[0]) if args else Path(__file__).with_name("fort-comstock-gateway.glb")
out.parent.mkdir(parents=True,exist_ok=True)
render_dir=Path(args[1]) if len(args)>1 else None
# Low-cost, unique and fully procedural 512px seamless wood/stone images.
# Wood grain is physically aligned to each timber's long axis, end-grain
# UVs are radial, rather than a uniform flat tint on generic cylinders.
def image(name,data):
 h,w=data.shape[:2]; p=np.ones((h,w,4),dtype=np.float32);p[:,:,:3]=np.clip(data,0,1)
 im=bpy.data.images.new(name,width=w,height=h,alpha=False);im.pixels.foreach_set(p.ravel());im.pack();return im
N=512
yy,xx=np.mgrid[0:N,0:N]/N
rg=np.random.default_rng(33831)
warp=.016*np.sin(TAU*(yy*2+xx*3))+.008*np.sin(TAU*(yy*5-xx*2))+.005*np.sin(TAU*(yy*13+xx*4))
u=xx+warp
bark=(.049*np.sin(TAU*(u*10))+.033*np.sin(TAU*(u*31))+.022*np.sin(TAU*(u*67))+.012*np.sin(TAU*(u*129)))
crack=np.maximum(0,np.cos(TAU*(u*24+.12*np.sin(TAU*yy*2))))**22
bark-=crack*.095*(.5+.5*np.sin(TAU*(yy*3+xx*8))**2)
bark+=.03*np.sin(TAU*(xx*4+yy*3))+.021*np.sin(TAU*(xx*12-yy*5))+rg.normal(0,.012,(N,N))
bark_rgb=np.stack([.36+bark,.253+bark*.83,.165+bark*.65],-1)
# Narrow, lighter split-grain fibres and weathered knots.
for cx,cy,rx,ry in [(.19,.22,.038,.08),(.77,.62,.05,.115),(.49,.82,.025,.07)]:
 dx=(xx-cx)/rx;dy=(yy-cy)/ry;rad=np.hypot(dx,dy); mask=np.exp(-rad*rad*1.4)
 knot=(np.sin(rad*17)*.055-.055)*mask
 bark_rgb+=knot[...,None]*np.array([1,.76,.58])
bark_img=image("Fort bark • split grain",bark_rgb)
# Cut ends show irregular annual rings and radial checks.
dx=xx-.5;dy=yy-.5;rad=np.hypot(dx*1.04,dy+.012*np.sin(xx*18));angle=np.arctan2(dy,dx)
grain=.022*np.sin(rad*TAU*23+.25*np.sin(angle*5))+.041*np.sin(rad*TAU*11+.44*np.sin(angle*3))-.095*np.maximum(0,np.cos(rad*TAU*18))**14
grain-=.10*(np.maximum(0,np.cos(angle*8+rad*3))**32)*(rad>.25)
grain+=rg.normal(0,.012,(N,N))
end_img=image("Fort end grain",np.stack([.51+grain,.345+grain*.8,.225+grain*.62],-1))
# Broad, rough-sawn grey/brown slat grain, sign and gate braces.
grain2=.04*np.sin(TAU*(u*8))+.025*np.sin(TAU*(u*34))+.019*np.sin(TAU*(u*74))-.09*np.maximum(0,np.sin(TAU*(u*19)))**35+.022*np.sin(TAU*(xx*6+yy*2))+rg.normal(0,.01,(N,N))
board_img=image("Rough sawn timber",np.stack([.45+grain2,.321+grain2*.83,.218+grain2*.7],-1))
stone=(.04*np.sin(TAU*(xx*3+yy*9))+.034*np.sin(TAU*(xx*16-yy*3))+.028*np.sin(TAU*(xx*43+yy*40))+rg.normal(0,.016,(N,N)))
stone_img=image("Rustic flagstone",np.stack([.36+stone,.34+stone,.29+stone],-1))
def mat(name,col,tex=None,rough=.9,metal=0,emit=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*col,1);m.use_nodes=True
 nt=m.node_tree;bs=nt.nodes.get("Principled BSDF");bs.inputs["Base Color"].default_value=(*col,1);bs.inputs["Roughness"].default_value=rough;bs.inputs["Metallic"].default_value=metal
 if tex:
  tx=nt.nodes.new("ShaderNodeTexImage");tx.image=tex;tx.extension="REPEAT";nt.links.new(tx.outputs["Color"],bs.inputs["Base Color"])
 if emit:bs.inputs["Emission Color"].default_value=(*col,1);bs.inputs["Emission Strength"].default_value=emit
 return m
mats={}
mats['bark']=mat('frontier-bark',(.42,.27,.16),bark_img)
mats['end']=mat('frontier-endgrain',(.52,.36,.22),end_img)
mats['boards']=mat('frontier-sawn-timber',(.48,.32,.21),board_img)
mats['iron']=mat('frontier-wrought-iron',(.09,.075,.059),rough=.72,metal=.55)
mats['text']=mat('frontier-lettering',(.018,.015,.018),rough=.93)
mats['glass']=mat('frontier-lantern-warm-glass',(.96,.57,.20),rough=.3,emit=.48)
mats['rope']=mat('frontier-hemp',(.35,.29,.19),rough=1)
mats['roof']=mat('frontier-roof-shakes',(.16,.135,.105),rough=.93)
mats['stone']=mat('frontier-foundation-stone',(.36,.33,.26),stone_img)
mats['deep']=mat('frontier-dark-interior',(.048,.030,.019),rough=1)
# Geometry is constructed in world space and grouped by material; the
# exported GLB uses one mesh per finish, with explicit UVs and hard ends.
batches={}
def add(m,verts,faces,uv=None,smooth=False):
 batch=batches.setdefault(m,[[],[],[],[]]); off=len(batch[0]);batch[0].extend([tuple(v) for v in verts])
 for i,f in enumerate(faces):
  batch[1].append(tuple(off+k for k in f));batch[2].append(uv[i] if uv else [(verts[k][0]*.5,verts[k][2]*.75) for k in f]);batch[3].append(smooth)
def log(a,b,r,*,steps=4,sides=12,taper=.93,point=False,material='bark',rough=.055):
 a,b=Vector(a),Vector(b);axis=(b-a).normalized();length=(b-a).length
 ref=Vector((0,0,1)) if abs(axis.z)<.85 else Vector((0,1,0))
 u=axis.cross(ref).normalized();v=axis.cross(u).normalized()
 twist=R.uniform(-.15,.15); phase=R.random()*TAU;shift=R.random();bendU=R.uniform(-.003,.003)*length;bendV=R.uniform(-.004,.004)*length
 rings=[];points=[];f=[];uv=[]
 for k in range(steps+1):
  t=k/steps;center=a.lerp(b,t)+u*(sin(t*pi)*bendU)+v*(sin(t*pi)*bendV)
  rr=r*(1+(taper-1)*t)
  if point and k==steps:rr*=.04
  elif point and k==steps-1: rr*=.99
  for j in range(sides):
   theta=TAU*j/sides+twist*t
   dr=rr*(1+rough*(sin(theta*3+phase)+.38*sin(theta*7+phase+t*2)))
   points.append(center+u*(cos(theta)*dr)+v*(sin(theta)*dr))
 for k in range(steps):
  for j in range(sides):
   q=(j+1)%sides;f.append((k*sides+j,k*sides+q,(k+1)*sides+q,(k+1)*sides+j))
   uv.append([(j/sides+shift,k/steps*length/2.6),( (j+1)/sides+shift,k/steps*length/2.6),((j+1)/sides+shift,(k+1)/steps*length/2.6),(j/sides+shift,(k+1)/steps*length/2.6)])
 add(material,points,f,uv,True)
 for k,rev in [(0,True),(steps,False)]:
  end=[points[k*sides+j] for j in range(sides)]
  order=tuple(range(sides-1,-1,-1)) if rev else tuple(range(sides))
  end_uv=[(.5+.45*cos(TAU*j/sides),.5+.45*sin(TAU*j/sides)) for j in order]
  add('end' if material in ('bark','boards') else material,end,[order],[end_uv],False)
def rod(a,b,r,m='iron',sides=8):
 log(a,b,r,steps=1,sides=sides,material=m,rough=0,taper=1)
def board(a,b,width,thick,m='boards',yaw=0):
 # local long axis is a->b, width is transverse in panel plane
 a,b=Vector(a),Vector(b);axis=(b-a).normalized();ref=Vector((0,1,0))
 if abs(axis.dot(ref))>.92:ref=Vector((0,0,1))
 cross=axis.cross(ref).normalized();normal=cross.cross(axis).normalized()
 if yaw:cross,normal=cross*cos(yaw)+normal*sin(yaw),normal*cos(yaw)-cross*sin(yaw)
 verts=[p+cross*(sx*width*.5)+normal*(sy*thick*.5) for p in (a,b) for sx,sy in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 faces=[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
 length=(b-a).length; off=R.random()
 uv=[[(0,0),(1,0),(1,1),(0,1)],[(0,0),(1,0),(1,1),(0,1)]]+ [[(off,0),(off+.18,0),(off+.18,length/2.6),(off,length/2.6)] for _ in range(4)]
 add(m,verts,faces,uv)
def box(m,c,s):
 x,y,z=c;w,d,h=[n/2 for n in s];v=[(x+i*w,y+j*d,z+k*h) for k in (-1,1) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 add(m,v,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
def ring(cx,cy,cz,r,thick,plane='xz',m='iron'):
 pts=[]
 for j in range(18):
  a=TAU*j/18
  pts.append((cx+r*cos(a),cy if plane=='xz' else cy+r*sin(a),cz+r*sin(a) if plane=='xz' else cz))
 for j in range(18):rod(pts[j],pts[(j+1)%18],thick,m,5)
def rope_wrap(x,y,z,r,n=4):
 for j in range(n):
  ring(x,y,z+j*.037,r,.025,'xy','rope')
# The photographed gateway: twin tall peeled, pointed posts and TWO substantial
# cross beams, asymmetric rough cut, pegged through at their intersections.
for side in (-1,1):
 x=side*4.92
 log((x,0,0),(x+side*.07,.02,8.25),.31,steps=7,sides=14,point=True,taper=.88)
 for zz in [6.57,7.57]:
  rod((x,-.43,zz),(x,-.55,zz),.095,'iron',10)
  rod((x+.17,-.49,zz-.04),(x+.17,-.56,zz-.04),.034,'iron',7)
 # Extra torch pole above timber with a dark forged basket.
 log((x-side*.43,-.25,6.11),(x-side*.30,-.25,8.83),.062,steps=3,sides=8)
 rod((x-side*.30,-.25,8.80),(x-side*.30,-.25,9.14),.11,'iron',9)
 rod((x-side*.30,-.25,9.14),(x-side*.30,-.25,9.24),.075,'iron',9)
log((-5.85,-.035,7.45),(5.86,.025,7.49),.29,steps=10,sides=15,taper=.98)
log((-5.84,-.06,6.45),(5.96,.015,6.43),.285,steps=10,sides=15,taper=1.02)
board((-.04,-.38,6.21),(.035,-.38,7.84),.39,.14)
for z in [6.39,7.58]:rod((0,-.49,z),(0,-.55,z),.056,'iron')
# Lightly skewed, rough rectangular plank panel hanging directly below lower cross log.
# End taper/jaggedness is modelled, not applied as a flat decal; sign is four
# wide horizontal boards with two upright end battens and iron nail heads.
signY=-.47
z0=5.08;plankH=.293
for j in range(4):
 z=z0+j*plankH;left=-3.95+[.08,-.07,.02,.15][j];right=3.95+[-.14,.045,-.03,-.13][j]
 pts=[(left+.12,z),(right-.11,z-.01),(right,z+.055),(right+.02,z+plankH-.083),(right-.17,z+plankH-.018),(left+.08,z+plankH-.008),(left-.035,z+plankH-.091),(left,z+.06)]
 vertices=[(x,y,zz) for y in [signY-.12,signY+.12] for x,zz in pts];n=len(pts)
 faces=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 uv=[[(zz/.9,x/2.8) for x,zz in pts],[(zz/.9,x/2.8) for x,zz in reversed(pts)]]+[[(0,0),(1,0),(1,1),(0,1)] for _ in range(n)]
 add('boards',vertices,faces,uv)
for x in [-3.57,3.55]:
 board((x,signY-.17,z0-.06),(x,signY-.17,z0+1.25),.20,.13)
 for z in [z0+.11,z0+.43,z0+.78,z0+1.08]:rod((x,signY-.24,z),(x,signY-.30,z),.033,'iron',7)
 # visible sign hanging rings at the bottom
 ring(x,signY-.12,z0-.12,.092,.019)
# Letterform hand-trace: original FRONTIERLAND rune-like shape, not a font.
# Points normalized in each glyph. Separate ink strokes meet to produce
# angular F, triangular R bowl, diamond O and arrowhead D from supplied sign.
glyphs={
 'F':[[(.10,.03),(.10,.97),(.96,.97)],[(.10,.55),(.80,.53)]],
 'R':[[(.10,.03),(.10,.97),(.88,.76),(.10,.50),(.93,.02)]],
 'O':[[(.49,.98),(.96,.50),(.49,.02),(.04,.50),(.49,.98)]],
 'N':[[(.10,.02),(.10,.98),(.90,.04),(.90,.98)]],
 'T':[[(.03,.96),(.96,.96)],[(.50,.96),(.47,.02)]],
 'I':[[(.49,.96),(.49,.03)]],
 'E':[[(.93,.98),(.12,.98),(.12,.03),(.92,.03)],[(.12,.51),(.77,.51)]],
 'L':[[(.12,.97),(.12,.03),(.93,.03)]],
 'A':[[(.06,.03),(.47,.98),(.94,.03)],[(.26,.43),(.72,.43)]],
 'D':[[(.12,.02),(.12,.97),(.95,.50),(.12,.02)]]
}
text='FRONTIERLAND';widths=[.55,.62,.61,.52,.59,.30,.52,.61,.48,.54,.53,.59];gap=.052
total=sum(widths)+gap*(len(widths)-1);left=-total/2
# Dark ink geometry, offset in front of the slatted panel; width increases
# subtly along one axis to reproduce hand-painted stroke variation.
def ink(a,b,width=.077):
 p,q=Vector(a),Vector(b);d=(q-p);n=Vector((-d.z,0,d.x)).normalized()*width*.5
 add('text',[p+n,p-n,q-n*.88,q+n*.88],[(0,1,2,3)])
for i,(ch,ww) in enumerate(zip(text,widths)):
 for path in glyphs[ch]:
  for a,b in zip(path,path[1:]):
   def pt(p):return (left+p[0]*ww,signY-.127,z0+.20+p[1]*.78+(.012*sin(i*2)))
   ink(pt(a),pt(b),(.119+.012*sin(i*3+a[0]*3)) if ch!='I' else .132)
 left+=ww+gap
# Door panels are independently aligned to swung timber posts, both wide
# opening, plank gaps and hand-cut pointed tops. Their far tips leave a
# minimum centre route over six metres wide at the narrowest point.
for s in [-1,1]:
 hx=s*4.81;hy=-.22
 # panels swing outward toward approach (photo); no collision through centre
 direction=Vector((-s*.64,-.768,0));origin=Vector((hx,hy,0));normal=Vector((direction.y,-direction.x,0))
 for j in range(11):
  p=origin+direction*(.13+j*.24);top=4.75+R.uniform(-.12,.16)
  log((p.x,p.y,.19),(p.x+R.uniform(-.035,.035),p.y,top),.132+R.uniform(-.008,.008),steps=5,sides=9,point=True,taper=.90)
 # Broad rails and diagonal wooden brace on guest-facing side
 for h in [.26,4.16]:
  a=origin+direction*-.06+normal*(-s*.12);b=origin+direction*2.67+normal*(-s*.12)
  log((a.x,a.y,h),(b.x,b.y,h+.015),.14,steps=4,sides=10)
  for j in range(8):
   p=origin+direction*(.13+j*.34)+normal*(-s*.23);rod((p.x,p.y,h),(p.x+normal.x*(-s*.045),p.y+normal.y*(-s*.045),h),.032,'iron',7)
 a=origin+direction*.18+normal*(-s*.15);b=origin+direction*2.52+normal*(-s*.15)
 log((a.x,a.y,4.02),(b.x,b.y,.43),.125,steps=5,sides=10)
 for h in [.54,3.8]:
  ring(hx,hy,h,.34,.037,'xy');p=origin+direction*.32
  board((hx,hy,h),(p.x,p.y,h),.23,.07,'iron')
 # stockade side wall, staggered stakes behind gate, with rough ends
 for j in range(16):
  x=s*(5.23+j*.29);y=.22+R.uniform(-.05,.05)
  log((x,y,.1),(x+R.uniform(-.055,.055),y,5.18+R.uniform(-.24,.24)),.158,steps=5,sides=10,point=True,taper=.85)
 for h in [.45,3.70]:
  log((s*5.10,.01,h),(s*9.75,.01,h),.14,steps=5,sides=10)
# Interlocked horizontal log guardhouse walls and notched corners.
# Right side taller guardhouse, left side lower; dimensions reference-led.
def cabin(side,center_y,far_x,inner_x,height,roof_peak):
 xlo,xhi=sorted((inner_x*side,far_x*side));front=-.12;rear=center_y+2.9
 # foundations, dark recessed seams, log stack with interlocking cross ends
 box('stone',((xlo+xhi)/2,(front+rear)/2,.23),(xhi-xlo+.31,rear-front+.31,.46))
 box('deep',((xlo+xhi)/2,(front+rear)/2,(height+.45)/2),(xhi-xlo-.11,rear-front-.11,height-.45))
 for level in range(int((height-.45)/.35)):
  z=.61+level*.35
  for y in (front,rear):
   log((xlo-.27-(level%2)*.14,y,z),(xhi+.26+(level%2)*.12,y+.014,z+.018),.196,steps=6,sides=11,taper=R.uniform(.91,1.03))
  for x in (xlo,xhi):
   log((x,front-.22+(level%2)*.10,z+.028),(x,rear+.32-(level%2)*.10,z-.012),.192,steps=6,sides=11,taper=R.uniform(.94,1.04))
 # Lower stone perimeter mottled boulders
 for j in range(11):
  x=xlo+(xhi-xlo)*j/10
  rock((x,front-.16,.23),(R.uniform(.20,.32),.20,.25), 'stone')
 # Roof has long eave, hand-split overlapping irregular shingles, dark edge.
 ridge=(xlo+xhi)/2;ztop=height+.14
 # Close gables with shrinking horizontal timbers, not blank fascia or sky.
 for yy0 in (front,rear):
  for zz in np.arange(height+.09,roof_peak-.10,.28):
   fraction=(zz-ztop)/(roof_peak-ztop);hw=(xhi-xlo)*.5*(1-max(0,fraction))
   log((ridge-hw,yy0,zz),(ridge+hw,yy0,zz),.16,steps=max(2,int(hw*2)),sides=10,taper=.96)
 for sideRoof in (-1,1):
  edge=xlo-.44 if sideRoof<0 else xhi+.44
  v=[(ridge,front-.42,roof_peak),(edge,front-.42,ztop),(edge,rear+.47,ztop),(ridge,rear+.47,roof_peak)]
  add('roof',v,[(0,1,2,3)])
  for j in range(8):
   t=j/8;t2=(j+1.25)/8
   bx=ridge+(edge-ridge)*t;bz=roof_peak+(ztop-roof_peak)*t+.035
   ex=ridge+(edge-ridge)*t2;ez=roof_peak+(ztop-roof_peak)*t2+.041
   for k in range(12):
    y=front-.42+(rear-front+.89)*(k+.5*(j%2))/12
    y2=y+(rear-front+.89)/12*.96
    v=[(bx,y,bz),(ex,y+.025,ez),(ex,y2,ez+.014*R.random()),(bx,y2,bz)]
    add('roof',v,[(0,1,2,3)])
  log((edge,front-.47,ztop),(edge,rear+.53,ztop),.10,steps=5,sides=10)
 log((ridge,front-.49,roof_peak),(ridge,rear+.56,roof_peak),.13,steps=6,sides=10)
def rock(c,s,m='stone'):
 cx,cy,cz=c;sx,sy,sz=s;verts=[]
 for k,z in enumerate([-.7,-.32,.50,.86]):
  for i in range(7):
   a=TAU*i/7;rr=[.66,1,.79,.44][k]*R.uniform(.86,1.13)
   verts.append((cx+sx*cos(a)*rr,cy+sy*sin(a)*rr,cz+sz*z+R.uniform(-.035,.035)))
 faces=[]
 for k in range(3):
  for i in range(7):j=(i+1)%7;faces.append((7*k+i,7*k+j,7*(k+1)+j,7*(k+1)+i))
 faces += [tuple(range(6,-1,-1)),tuple(range(21,28))]
 add(m,verts,faces)
cabin(1,2.4,10.0,6.02,6.48,8.10)
cabin(-1,2.3,10.0,6.08,5.76,7.30)
# Rear raised timber bridge across open passage. Open palisade with varied
# pointed narrow rails and deck beams visible below, at 3.65 m clearance.
bridgeY=4.67
for y,z in [(3.72,3.98),(5.63,3.98),(3.72,4.31),(5.63,4.31)]:
 log((-5.04,y,z),(5.05,y,z+.03),.218,steps=8,sides=12)
for x in [-4.61,-3.8,-2.98,-2.15,-1.31,-.49,.34,1.18,2.02,2.84,3.67,4.5]:
 log((x,3.42,4.3),(x,5.98,4.3),.16,steps=3,sides=10)
for j in range(36):
 x=-4.77+j*.27
 board((x,3.45,4.49),(x,5.92,4.49),.263,.09,'boards',yaw=pi/2)
for y in [3.57,5.79]:
 for x in [-4.85,-2.44,0,2.44,4.85]:
  log((x,y,4.46),(x,y,5.79),.115,steps=3,sides=9,point=True)
 for j in range(48):
  x=-4.73+j*.20
  log((x,y,4.48),(x+R.uniform(-.022,.022),y,5.55+R.uniform(-.08,.11)),.062,steps=3,sides=7,point=True)
 for z in [4.71,5.28]:
  log((-4.92,y+.06,z),(4.94,y+.06,z),.067,steps=6,sides=8)
for s in [-1,1]:
 for y in [3.79,5.54]:
  log((s*4.66,y,0),(s*4.65,y,4.25),.23,steps=5,sides=12)
  log((s*4.65,y,2.87),(s*3.88,y,4.09),.13,steps=3,sides=10)
# Hand-made hanging lanterns: forged tapered metal hoods, four luminous
# translucent-appearance panes with individually shaped narrow mullions.
lamp_centers=[]
def lantern(x,y,z,scale=1):
 s=scale;w=.45*s;h=.55*s
 box('glass',(x,y,z),(w*.86,w*.86,h*.88))
 for iz in [-1,1]:
  zz=z+iz*h/2
  for j in range(4):
   a=TAU*j/4+pi/4;b=TAU*(j+1)/4+pi/4
   rod((x+cos(a)*w*.72,y+sin(a)*w*.72,zz),(x+cos(b)*w*.72,y+sin(b)*w*.72,zz),.022*s,'iron',6)
 for dx in [-1,1]:
  for dy in [-1,1]:
   rod((x+dx*w*.5,y+dy*w*.5,z-h*.52),(x+dx*w*.5,y+dy*w*.5,z+h*.52),.024*s,'iron',6)
 for zz in [z-h*.17,z+h*.16]:
  for side in [-1,1]:
   rod((x-w*.50,y+side*w*.51,zz),(x+w*.50,y+side*w*.51,zz),.015*s,'iron',6)
   rod((x+side*w*.51,y-w*.50,zz),(x+side*w*.51,y+w*.50,zz),.015*s,'iron',6)
 for side in [-1,1]:
  rod((x,y+side*w*.51,z-h*.52),(x,y+side*w*.51,z+h*.52),.017*s,'iron',7)
  rod((x+side*w*.51,y,z-h*.52),(x+side*w*.51,y,z+h*.52),.017*s,'iron',7)
 box('iron',(x,y,z-h*.56),(w*1.14,w*1.14,.09*s))
 v=[(x+dx*w*.64,y+dy*w*.64,z+h*.54) for dx,dy in [(-1,-1),(1,-1),(1,1),(-1,1)]]+[(x+dx*w*.16,y+dy*w*.16,z+h*.91) for dx,dy in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 add('iron',v,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)])
 ring(x,y,z+h*1.13,.078*s,.019*s)
 lamp_centers.append((x,y,z,55*s))
for s in [-1,1]:
 x=s*6.22;y=-1.22
 log((x,y,.1),(x,y,4.86),.125,steps=5,sides=10,point=True)
 log((x-s*.81,y,4.12),(x+s*.77,y,4.13),.096,steps=3,sides=10,point=True)
 rope_wrap(x,y,3.96,.145,6)
 log((x,y,3.29),(x-s*.68,y,4.11),.075,steps=3,sides=9)
 rod((x-s*.61,y,4.10),(x-s*.61,y,3.79),.024)
 lantern(x-s*.61,y,3.38,1.23)
 for x2 in [s*4.0,s*1.55]:
  lantern(x2,3.31,5.74,.66)
 lantern(s*3.82,3.37,3.60,.88)
 # boundary rocks and stump base
 for j in range(6):
  rock((s*(5.5+j*.57),-.92+R.uniform(-.35,.26),.21),(R.uniform(.31,.52),R.uniform(.25,.44),R.uniform(.26,.49)))
# Export only entrance and bridge. No teaser context, floor or light objects.
def flush():
 made=[]
 for key,(vs,fs,uvs,smooths) in batches.items():
  me=bpy.data.meshes.new('fort-'+key);me.from_pydata(vs,[],fs);me.update()
  obj=bpy.data.objects.new('Fort Comstock • '+key,me);bpy.context.collection.objects.link(obj);obj.data.materials.append(mats[key])
  uv_layer=me.uv_layers.new(name='Timber UV')
  for p,uu,sm in zip(me.polygons,uvs,smooths):
   p.use_smooth=sm
   for index,value in zip(p.loop_indices,uu):uv_layer.data[index].uv=value
  made.append(obj)
 return made
assets=flush()
bpy.ops.object.select_all(action='DESELECT')
for ob in assets:ob.select_set(True)
bpy.context.view_layer.objects.active=assets[0]
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',use_selection=True,export_yup=True,export_materials='EXPORT',export_texcoords=True,export_normals=True)
for ob in assets:ob.select_set(False)
print('GATEWAY EXPORTED',out,out.stat().st_size,'objects',len(assets))
if not render_dir:sys.exit()
render_dir.mkdir(parents=True,exist_ok=True)
# A separate contextual render only. Ground, landscaping and distant rocky
# silhouettes are NOT part of the reusable gate GLB.
def simple_m(name,c):return mat(name,c)
ground=simple_m('teaser dirt',(.34,.23,.15));grass=simple_m('teaser dark grass',(.12,.19,.075));leaves=[simple_m('teaser pine '+str(i),c) for i,c in enumerate([(.075,.15,.055),(.115,.22,.08),(.16,.27,.085)])];rockm=[simple_m('teaser butte '+str(i),c) for i,c in enumerate([(.48,.23,.115),(.60,.31,.16),(.38,.20,.12)])]
def primitive_mesh(name,loc,scale,material,typ='ico',detail=2):
 if typ=='ico':bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=detail,radius=1,location=loc)
 else:bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
 ob=bpy.context.object;ob.name=name;ob.scale=scale;ob.data.materials.append(material);return ob
primitive_mesh('Earth pathway',(0,9,-.18),(42,58,.30),ground,'cube')
for side in [-1,1]:
 primitive_mesh('Grass verge',(side*14,4,-.12),(11,35,.28),grass,'cube')
 for i in range(20):
  x=side*(10+R.random()*9);y=-4+R.random()*23;sz=R.uniform(1.0,2.0)
  for j in range(3):
   primitive_mesh('Pine crown',(x,y,2.1*sz+j*.91*sz),(1.15*sz*(1-j*.22),1.15*sz*(1-j*.22),1.55*sz),leaves[(i+j)%3],'ico',1)
 # shrubs in foreground edges
 for i in range(13):
  x=side*(6.4+R.random()*4.6);y=-2-R.random()*6
  primitive_mesh('Native shrubs',(x,y,.55),(R.uniform(.45,.9),R.uniform(.45,.8),R.uniform(.45,.8)),leaves[i%3],'ico',2)
# Distant buttes seen only through stepping into the gateway, not separate land.
def butte(x,y,h,width):
 vs=[];n=10
 for k,(zz,scale) in enumerate([(0,1.0),(h*.18,.95),(h*.38,.72),(h*.6,.70),(h*.72,.49),(h,.30)]):
  for i in range(n):
   a=TAU*i/n;rr=width*scale*R.uniform(.82,1.15)
   vs.append((x+cos(a)*rr,y+sin(a)*rr*.63,zz+R.uniform(-.25,.25)))
 fs=[]
 for k in range(5):
  for i in range(n):j=(i+1)%n;fs.append((k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i))
 fs.append(tuple(range(50,60)));me=bpy.data.meshes.new('teaser-rock');me.from_pydata(vs,[],fs);me.update();ob=bpy.data.objects.new('Distant rock silhouette',me);bpy.context.collection.objects.link(ob)
 for m in rockm:me.materials.append(m)
 for p in me.polygons:p.material_index=(p.index//n)%3
for vals in [(-3,28,9,5.4),(4,30,12.4,5.2),(1,32,14,4),(9,32,8.8,5),(-8,29,7.1,4.8)]:butte(*vals)
world=bpy.context.scene.world;world.use_nodes=True;bg=world.node_tree.nodes.get('Background');bg.inputs[0].default_value=(.34,.49,.69,1);bg.inputs[1].default_value=.60
# Golden natural light. One directional sun and soft fill, warm lantern pools.
def light(name,kind,loc,energy,color,rotation=None,size=4):
 d=bpy.data.lights.new(name,kind);d.energy=energy;d.color=color
 if kind=='AREA':d.shape='DISK';d.size=size
 if kind=='SUN':d.angle=.16
 ob=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(ob);ob.location=loc
 if rotation:ob.rotation_euler=rotation
 return ob
light('Setting sun','SUN',(-8,-10,16),2.5,(1,.79,.58),(.46,-.52,-.27))
fill=light('Sky fill','AREA',(4,-10,11),1150,(.64,.76,1),size=12);fill.rotation_euler=(Vector((0,0,3))-fill.location).to_track_quat('-Z','Y').to_euler()
for x,y,z,power in lamp_centers:
 d=light('Lantern glow','POINT',(x,y,z),power,(1,.51,.19));d.data.shadow_soft_size=.35
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=48;scene.cycles.use_denoising=False
scene.render.resolution_x=1400;scene.render.resolution_y=900;scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
def camera_render(name,loc,target,lens,w,h):
 bpy.ops.object.camera_add(location=loc);cam=bpy.context.object;cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=lens;scene.camera=cam
 scene.render.resolution_x=w;scene.render.resolution_y=h;scene.render.filepath=str(render_dir/name);scene.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True)
camera_render('frontierland-eye-level.png',(0,-13.8,1.85),(0,.8,4.15),34,1440,960)
camera_render('frontierland-wide.png',(-10.8,-24.0,5.2),(0,1.8,4.25),35,1440,900)
print('RENDERS COMPLETE',render_dir)
