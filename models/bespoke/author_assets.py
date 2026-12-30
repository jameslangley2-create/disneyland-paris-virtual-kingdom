"""Original Paris-inspired meshes in game metres, exported as material-batched GLBs.

Run: blender -b -t 2 --python models/bespoke/author_assets.py
The CAD-like forms (turned metal, carved wood, roof shingles and open
scrollwork) are authored here, not downloaded or traced from a photograph.
"""
from pathlib import Path
from math import sin, cos, pi, sqrt
from mathutils import Vector
import bpy, bmesh

OUT = Path(__file__).resolve().parent
TAU=2*pi
MATERIALS = {
 'iron':('#214b43',.40,.27), 'iron-edge':('#387063',.32,.24),
 'bronze':('#a98346',.46,.30), 'brass':('#d1ae6b',.38,.26),
 'glass':('#ead5a3',.0,.32), 'glass-edge':('#eee9ca',.0,.35),
 'stone':('#b9a898',.0,.82), 'stone-shadow':('#918476',.0,.88),
 'ivory':('#f3e3c8',.0,.36), 'cream':('#ddc6a8',.0,.42),
 'roof-0':('#36654e',.05,.62), 'roof-1':('#427359',.05,.63),
 'roof-2':('#2f5748',.05,.65), 'roof-dark':('#284b3e',.08,.52),
 'wood':('#885838',.0,.60), 'wood-light':('#a16e46',.0,.57),
 'wood-dark':('#67472f',.0,.66), 'enamel':('#8c4845',.2,.45)
}
def linear(s):
 return s/12.92 if s<=.04045 else ((s+.055)/1.055)**2.4
def mat(key):
 if key in bpy.data.materials:return bpy.data.materials[key]
 color,metal,rough=MATERIALS[key];rgb=tuple(linear(int(color[i:i+2],16)/255) for i in (1,3,5))
 m=bpy.data.materials.new(key);m.diffuse_color=(*rgb,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*rgb,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 if key=='glass':
  p.inputs['Emission Color'].default_value=(*rgb,1);p.inputs['Emission Strength'].default_value=.27
 return m

class Asset:
 def __init__(self,name):
  self.name=name;self.parts={}
 def add(self,key,verts,faces,smooth=False):
  b=self.parts.setdefault(key,[[],[],[]]);o=len(b[0]);b[0].extend(verts);b[1].extend(tuple(o+i for i in f) for f in faces);b[2].extend([smooth]*len(faces))
 def lathe(self,key,x,z,profile,n=24,rot=0,flute=0,smooth=True):
  v=[];f=[]
  for h,r in profile:
   for j in range(n):
    a=rot+TAU*j/n;rr=r*(1+flute*cos(a*8));v.append((x+rr*cos(a),h,z+rr*sin(a)))
  for k in range(len(profile)-1):
   for j in range(n):
    a=k*n+j;b=k*n+(j+1)%n;f.append((a,a+n,b+n,b))
  f.extend([tuple(range(n-1,-1,-1)),tuple((len(profile)-1)*n+j for j in range(n))])
  self.add(key,v,f,smooth)
 def shape(self,key,center,size,bevel=.018,yaw=0):
  # Rounded bevel box from eight octagonal horizontal corners and a pair of inset caps.
  x,y,z=center;w,h,d=(a/2 for a in size);r=min(bevel,w*.45,d*.45,h*.48);cs=cos(yaw);ss=sin(yaw)
  v=[];f=[]
  for level,offset in [(-h,r),(-h+r,0),(h-r,0),(h,r)]:
   W=w-offset;D=d-offset;R=max(.001,r-offset*.55)
   points=[(-W+R,-D),(W-R,-D),(W,-D+R),(W,D-R),(W-R,D),(-W+R,D),(-W,D-R),(-W,-D+R)]
   for u,t in points:v.append((x+cs*u+ss*t,y+level,z-ss*u+cs*t))
  for k in range(3):
   for j in range(8):
    a=k*8+j;b=k*8+(j+1)%8;f.append((a,a+8,b+8,b))
  f += [tuple(range(7,-1,-1)),tuple(24+j for j in range(8))]
  self.add(key,v,f)
 def tube(self,key,points,r,n=8):
  pts=[Vector(p) for p in points];v=[];f=[];last=None
  for i,p in enumerate(pts):
   t=(pts[min(i+1,len(pts)-1)]-pts[max(0,i-1)]).normalized()
   if last is None:
    u=t.cross(Vector((0,1,0)))
    if u.length<.01:u=t.cross(Vector((1,0,0)))
   else:u=last-t*last.dot(t)
   if u.length<.01:u=t.cross(Vector((0,0,1)))
   u.normalize();last=u;w=t.cross(u).normalized()
   for j in range(n):v.append(tuple(p+r*(cos(TAU*j/n)*u+sin(TAU*j/n)*w)))
  for k in range(len(pts)-1):
   for j in range(n):
    a=k*n+j;b=k*n+(j+1)%n;f.append((a,b,b+n,a+n))
  f += [tuple(range(n-1,-1,-1)),tuple((len(pts)-1)*n+j for j in range(n))]
  self.add(key,v,f,True)
 def rod(self,key,a,b,r,n=8):self.tube(key,[a,b],r,n)
 def orb(self,key,x,y,z,rx,ry,rz,n=12,rows=8):
  v=[];f=[]
  for k in range(1,rows):
   b=pi*k/rows
   for j in range(n):
    a=TAU*j/n;v.append((x+rx*sin(b)*cos(a),y+ry*cos(b),z+rz*sin(b)*sin(a)))
  v.extend([(x,y+ry,z),(x,y-ry,z)])
  for k in range(rows-2):
   for j in range(n):
    a=k*n+j;b=k*n+(j+1)%n;f.append((a,b,b+n,a+n))
  top=len(v)-2;btm=top+1
  for j in range(n):f.extend([(top,j,(j+1)%n),(btm,(rows-2)*n+(j+1)%n,(rows-2)*n+j)])
  self.add(key,v,f,True)
 def scroll(self,key,fn,r=.026,steps=22):
  self.tube(key,[fn(i/steps) for i in range(steps+1)],r,7)
 def export(self):
  bpy.ops.wm.read_factory_settings(use_empty=True)
  totals=[]
  for key,(verts,faces,smooth) in self.parts.items():
   name=f'{self.name}-{key}'
   mesh=bpy.data.meshes.new(name);mesh.from_pydata([(x,-z,y) for x,y,z in verts],[],faces);mesh.update()
   # Recalculate normals in Blender before saving a real, inspectable model.
   bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(mesh);bm.free()
   obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj);mesh.materials.append(mat(key))
   for i,p in enumerate(mesh.polygons):p.use_smooth=smooth[i] if i<len(smooth) else False
   mesh.update();mesh.calc_loop_triangles();totals.append((key,len(mesh.vertices),len(mesh.loop_triangles)))
  bpy.ops.export_scene.gltf(filepath=str(OUT/(self.name+'.glb')),export_format='GLB',export_yup=True,export_normals=True,export_texcoords=False,export_materials='EXPORT',export_animations=False)
  print('ASSET',self.name,'vertices',sum(x[1] for x in totals),'triangles',sum(x[2] for x in totals),'parts',len(totals),flush=True)

def lamp():
 a=Asset('victorian-lantern')
 # Square octagonal stone base, tapering fluted cast-iron pedestal and
 # lathed collar details. All ground parts fit the existing .30 radius.
 a.lathe('stone',0,0,[(.02,.27),(.065,.292),(.125,.292),(.155,.26)],8,pi/8,smooth=False)
 a.lathe('iron',0,0,[(.15,.235),(.20,.25),(.245,.25),(.28,.21),(.38,.19),(.42,.17),(.51,.16),(.68,.12),(.74,.125),(.79,.094)],24,flute=.046)
 a.lathe('iron-edge',0,0,[(.265,.214),(.30,.214),(.325,.197)],24)
 # Narrow elegant cast pole with stylized reed flutes, brass name band,
 # scrolled cast arms at the flower basket support level.
 a.lathe('iron',0,0,[(.79,.088),(.83,.105),(.88,.105),(.93,.078),(1.15,.070),(2.66,.047),(2.77,.060),(2.83,.083),(2.91,.083),(2.97,.14),(3.03,.155)],32,flute=.035)
 for y,r,h in [(.82,.105,.025),(.91,.085,.026),(2.77,.063,.030),(2.89,.089,.035),(3.02,.166,.035)]:
  a.lathe('bronze',0,0,[(y-h/2,r),(y+h/2,r)],24)
 for j in range(4):
  angle=TAU*j/4
  # Small radiating leaf relief on pedestal, hand-built sweep.
  a.scroll('iron-edge',lambda t:(cos(angle)*(.168+.03*sin(pi*t)),.3+.37*t,sin(angle)*(.168+.03*sin(pi*t))),.014,8)
 for sign in (-1,1):
  a.scroll('iron',lambda t:(0,2.87+.19*sin(pi*t*.80),sign*(.07+.48*t)),.023,16)
  a.scroll('bronze',lambda t:(0,2.88+.14*sin(TAU*t*.8),sign*(.25+.13*cos(TAU*t*.8))),.012,16)
 # Six-sided clear/hazy honey glass; actual tapered panes and corner ribs.
 rot=pi/6;n=6
 a.lathe('iron',0,0,[(3.025,.155),(3.06,.190),(3.10,.194),(3.145,.166)],n,rot,smooth=False)
 a.lathe('glass',0,0,[(3.145,.154),(3.56,.242),(3.59,.235)],n,rot,smooth=False)
 for j in range(n):
  ang=rot+TAU*j/n;x,z=cos(ang),sin(ang)
  a.rod('iron-edge',(x*.168,3.12,z*.168),(x*.247,3.59,z*.247),.018,7)
  a.rod('glass-edge',(x*.145,3.19,z*.145),(x*.216,3.53,z*.216),.005,5)
 # Roof with curved raised crown and individual seam ribs.
 a.lathe('iron',0,0,[(3.57,.26),(3.60,.278),(3.635,.278),(3.67,.246),(3.71,.185),(3.77,.102),(3.79,.06)],n,rot,smooth=False)
 for j in range(n):
  ang=rot+TAU*j/n
  a.tube('iron-edge',[(.276*cos(ang),3.625,.276*sin(ang)),(.245*cos(ang),3.67,.245*sin(ang)),(.185*cos(ang),3.71,.185*sin(ang)),(.1*cos(ang),3.77,.1*sin(ang))],.012,6)
 a.lathe('bronze',0,0,[(3.785,.065),(3.817,.065),(3.83,.04)],16)
 a.orb('brass',0,3.858,0,.050,.052,.05)
 a.lathe('bronze',0,0,[(3.90,.04),(3.946,.018),(3.99,.001)],12)
 a.export()

def bench():
 a=Asset('victorian-bench')
 # Game-facing +Z, seat surface exactly .8m, 3.6m overall.
 # Rounded ash/oak slats; rear boards tilt together into a comfortable curve.
 for i in range(5):
  z=(i-2)*.188
  a.shape(['wood','wood-light','wood','wood-dark','wood-light'][i],(0,.745,z),(3.46,.11,.165),.022)
  for s in (-1,1):
   for dx in [-.075,.075]:
    a.orb('bronze',s*1.37+dx,.804,z,.024,.009,.024,8,5)
 for i in range(5):
  y=.96+i*.145;z=-.37-(i*.025)
  a.shape(['wood-dark','wood','wood-light','wood','wood-light'][i],(0,y,z),(3.46,.119,.105),.019)
  for s in (-1,1):a.orb('bronze',s*1.37,y,z+.056,.022,.022,.008,8,5)
 # Cast decorative side frames curve outward to four feet, geometry not decals.
 for s in [-1,0,1]:
  x=s*1.37
  a.shape('iron',(x,.676,0),(.125,.115,.82),.033)
  for side in [-1,1]:
   p=[(x,.677,side*.30),(x,.50,side*.23),(x,.25,side*.32),(x,.13,side*.37),(x,.08,side*.36)]
   a.tube('iron',p,.059,10);a.shape('iron-edge',(x,.072,side*.36),(.22,.10,.20),.035)
  a.rod('iron',(x,.65,-.31),(x,1.60,-.49),.045,10)
  a.rod('iron',(x,.20,-.29),(x,.42,.27),.037,8)
  if s:
   # Armrest loop with rolled tip and open wrought-scroll under seat.
   a.tube('iron',[(x,.70,.31),(x,.91,.39),(x,1.08,.36),(x,1.13,.17),(x,1.12,-.12),(x,1.05,-.36)],.048,10)
   a.scroll('iron-edge',lambda t:(x,1.01+.105*sin(TAU*t*1.05),.23+.12*cos(TAU*t*1.05)),.025,20)
   a.scroll('iron-edge',lambda t:(x,.40+.18*(1-t*.6)*sin(TAU*t*1.3),.02+.21*(1-t*.6)*cos(TAU*t*1.3)),.022,24)
 a.rod('iron',(-1.37,.35,-.26),(1.37,.35,-.26),.032,8)
 a.export()

def gazebo():
 a=Asset('town-square-bandstand')
 # Exact octagonal plinth and two stair openings used by collision layout.
 n=8;rot=pi/8
 for key,prof in [
 ('stone-shadow',[(.004,2.88),(.08,2.91),(.125,2.91),(.15,2.84)]),
 ('stone',[(.15,2.83),(.32,2.83),(.35,2.79)]),
 ('cream',[(.35,2.82),(.40,2.90),(.46,2.90),(.49,2.81)]),
 ('ivory',[(.49,2.78),(.53,2.78),(.565,2.69)])]:
  a.lathe(key,0,0,prof,n,rot,smooth=False)
 # Timber deck boards, clipped to an actual octagonal silhouette.
 for k in range(-12,13):
  z=k*.21;w=min(2.51,(2.51-abs(z)*.4142),max(.08,(2.51-abs(z))/.4142))
  if w>.08:a.shape('wood-light' if k%3 else 'wood',(0,.563,z),(w*2,.035,.199),.005)
 for s in [-1,1]:
  for j in range(3):
   y=.09*(j+1);z=s*(3.36-j*.30)
   a.shape('stone',(0,y,z),(2.04,.18*(j+1),.42),.024)
   a.shape('cream',(0,2*y-.015,z),(2.08,.033,.46),.012)
  # Side stair cheek and decorative curved handrail along the steps.
  for x in [-.98,.98]:
   a.tube('ivory',[(x,.19,s*3.52),(x,.34,s*3.20),(x,.52,s*2.85)],.047)
 # Turned columns, fluted shafts, ornate capitals and carved rail profiles.
 def P(j,u,h,inset=0):
  A=rot+j*TAU/n;B=A+TAU/n
  return ((2.26-inset)*((1-u)*cos(A)+u*cos(B)),h,(2.26-inset)*((1-u)*sin(A)+u*sin(B)))
 for j in range(8):
  angle=rot+j*TAU/n;x,z=2.26*cos(angle),2.26*sin(angle)
  a.lathe('cream',x,z,[(.563,.21),(.59,.23),(.64,.23),(.67,.18),(.75,.17),(.79,.14)],16)
  a.lathe('ivory',x,z,[(.79,.14),(.85,.145),(.92,.12),(1.02,.108),(3.26,.091),(3.35,.11),(3.44,.112),(3.49,.145),(3.55,.145),(3.58,.18),(3.68,.18),(3.74,.23),(3.80,.23)],24,flute=.045)
  a.lathe('cream',x,z,[(3.8,.24),(3.87,.24),(3.91,.22)],8,pi/8)
  mid=P(j,.5,0);opening=abs(mid[0])<.25
  a.rod('ivory',P(j,0,3.95),P(j,1,3.95),.08,8)
  a.rod('cream',P(j,0,3.85),P(j,1,3.85),.035,8)
  # Curved open scallop under lintel, with curved fan splines, leaf-shaped
  # braces and filigree inset between the columns rather than a solid slab.
  a.scroll('ivory',lambda t:P(j,.04+.92*t,3.43+.38*sin(pi*t)),.048,18)
  for i in range(7):
   u=.09+i*.137
   a.rod('ivory',P(j,.5,3.42),P(j,u,3.835),.024,6)
   a.orb('cream',*P(j,u,3.825),.043,.044,.043,8,5)
  for side in [-1,1]:
   a.scroll('cream',lambda t:P(j,(.25 if side<0 else .75)+side*.14*(1-t*.6)*cos(TAU*t*1.2),3.57+.16*(1-t*.6)*sin(TAU*t*1.2)),.024,20)
  a.orb('brass',*P(j,.5,3.68),.057,.055,.057,10,5)
  if not opening:
   a.rod('ivory',P(j,.02,1.35),P(j,.98,1.35),.055,8)
   a.rod('cream',P(j,.02,.70),P(j,.98,.70),.044,8)
   for i in range(1,9):
    px,_,pz=P(j,i/9,0)
    a.lathe('ivory',px,pz,[(.72,.049),(.76,.056),(.82,.043),(.89,.031),(.97,.044),(1.01,.053),(1.08,.035),(1.24,.035),(1.30,.056),(1.335,.049)],8)
 # Roof is eight curved sides with rows of actual raised scalloped shingles.
 def roof_profile(t):
  return (2.92-1.91*t,4.10+.58*t+ .73*sin(pi*t/2))
 layers=[(4.005,2.90),(4.065,2.99),(4.10,2.99),(4.14,2.93)]
 a.lathe('ivory',0,0,layers,n,rot,smooth=False)
 a.lathe('cream',0,0,[(4.14,2.94),(4.19,2.90)],n,rot,smooth=False)
 roof=[(roof_profile(i/15)[1],roof_profile(i/15)[0]) for i in range(16)]
 a.lathe('roof-dark',0,0,roof,n,rot,smooth=False)
 def roofpt(j,u,t,offset=0):
  r,y=roof_profile(t);A=rot+j*TAU/n;B=A+TAU/n;r+=offset
  return (r*((1-u)*cos(A)+u*cos(B)),y+.012,r*((1-u)*sin(A)+u*sin(B)))
 for j in range(8):
  # Hipped roof channels, slightly staggered tile seams.
  for row in range(12):
   t0=row/12;t1=(row+1)/12;cols=10
   for k in range(-1,cols):
    u0=max(0,(k+(row%2)*.5)/cols);u1=min(1,(k+1+(row%2)*.5)/cols)
    if u1-u0<.025:continue
    us=[u0+.005,(u0+u1)/2,u1-.005];t2=t0+.006
    verts=[roofpt(j,u,t2+(.012 if i==1 else .025)) for i,u in enumerate(us)]+[roofpt(j,u,t1+.002) for u in us]
    a.add(['roof-0','roof-1','roof-2'][(j*3+row*5+k*7)%3],verts,[(0,1,4,3),(1,2,5,4)])
  r0,y0=roof_profile(0);r1,y1=roof_profile(1);ang=rot+j*TAU/n
  a.tube('roof-dark',[(roof_profile(t/15)[0]*cos(ang),roof_profile(t/15)[1]+.029,roof_profile(t/15)[0]*sin(ang)) for t in range(16)],.035,7)
 # Painted octagonal clerestory and miniature roof with gold finial.
 a.lathe('cream',0,0,[(5.39,1.06),(5.43,1.10),(5.49,1.04),(5.55,1.0)],n,rot,smooth=False)
 for j in range(8):
  a0=rot+j*TAU/n;a1=a0+TAU/n;mid=(a0+a1)/2;xx=.89*cos(mid);zz=.89*sin(mid)
  a.shape('roof-dark',(xx,5.67,zz),(.53,.40,.06),.02,pi/2-mid)
  for row in range(4):a.shape('cream',(xx+.03*cos(mid),5.51+.095*row,zz+.03*sin(mid)),(.47,.038,.06),.009,pi/2-mid)
  x,z=.99*cos(a0),.99*sin(a0);a.lathe('ivory',x,z,[(5.49,.068),(5.87,.068),(5.91,.10)],10)
 a.lathe('ivory',0,0,[(5.85,1.06),(5.92,1.13),(5.97,1.12),(6.01,1.06)],n,rot,smooth=False)
 a.lathe('roof-0',0,0,[(6.005,1.10),(6.18,.89),(6.43,.57),(6.61,.27),(6.68,.075)],n,rot,smooth=False)
 for j in range(n):
  ang=rot+j*TAU/n;a.tube('roof-dark',[(r*cos(ang),y+.017,r*sin(ang)) for y,r in [(6.00,1.10),(6.18,.89),(6.43,.57),(6.61,.27),(6.68,.075)]],.025,7)
 a.lathe('bronze',0,0,[(6.66,.08),(6.71,.08),(6.78,.048),(6.88,.048)],16)
 a.orb('brass',0,6.92,0,.104,.12,.104,16,9)
 a.lathe('brass',0,0,[(7.025,.046),(7.095,.012),(7.12,.001)],16)
 a.export()
if __name__=="__main__":lamp();bench();gazebo()
