"""Casey's Corner Paris architectural hero, Blender 4.3+.
Original geometry preserving game doorway, facade envelope, and six terrace posts.
Reference: official July 2025 terrace photographs and October 2023 concept.
Run: blender -b -t 4 --python models/bespoke/caseys/author_caseys.py
"""
from pathlib import Path
from math import sin,cos,pi,sqrt,hypot
import random,sys
sys.path.insert(0,str(Path(__file__).resolve().parent.parent))
import author_assets as lib
from author_assets import Asset as SharedAsset,TAU,MATERIALS
lib.OUT=Path(__file__).resolve().parent
R=random.Random(159128)
MATERIALS.update({
 'casey-siding':('#e4c88e',0,.77),'casey-ivory':('#fff0d0',0,.48),'casey-cream':('#e4d4ae',0,.56),
 'casey-shadow':('#b39a70',0,.66),'casey-red':('#a43d3e',.03,.60),'casey-wine':('#723736',.03,.63),
 'casey-teal':('#315e5d',.06,.42),'casey-glazing':('#62889b',.04,.28),'casey-dark':('#364e57',0,.55),
 'casey-gold':('#c8a46d',.45,.42),'casey-amber':('#ffe7b4',0,.30),
 'casey-slate0':('#5d6465',.02,.77),'casey-slate1':('#687273',.02,.74),'casey-slate2':('#788082',.02,.74),
 'casey-shingle0':('#b6a697',.02,.77),'casey-shingle1':('#c1b3a4',.02,.75),'casey-shingle2':('#d0c0ae',.02,.78)
})
class Asset(SharedAsset):
 def export(self):
  # Isolated tile sheets are deliberately lightweight. The shared exporter
  # uses volume-based normal inference, which is ambiguous for a face with
  # no connected edges. Explicitly enforce upward roof tile normals after
  # recalculation; normal and winding now agree in the actual GLB.
  bpy,bmesh=lib.bpy,lib.bmesh
  bpy.ops.wm.read_factory_settings(use_empty=True);totals=[]
  for key,(verts,faces,smooth) in self.parts.items():
   name=f'{self.name}-{key}';mesh=bpy.data.meshes.new(name)
   mesh.from_pydata([(x,-z,y) for x,y,z in verts],[],faces);mesh.update()
   bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.normal_update()
   if key.startswith(('casey-slate','casey-shingle')):
    for face in bm.faces:
     if all(len(edge.link_faces)==1 for edge in face.edges) and face.normal.z<0:face.normal_flip()
   bm.to_mesh(mesh);bm.free()
   obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj);mesh.materials.append(lib.mat(key))
   for i,poly in enumerate(mesh.polygons):poly.use_smooth=smooth[i] if i<len(smooth) else False
   mesh.update();mesh.calc_loop_triangles();totals.append((len(mesh.vertices),len(mesh.loop_triangles)))
  bpy.ops.export_scene.gltf(filepath=str(lib.OUT/(self.name+'.glb')),export_format='GLB',export_yup=True,export_normals=True,export_texcoords=False,export_materials='EXPORT',export_animations=False)
  print('ASSET',self.name,'vertices',sum(x[0] for x in totals),'triangles',sum(x[1] for x in totals),'parts',len(totals),flush=True)

I='casey-ivory';C='casey-cream';S='casey-shadow';Y='casey-siding';R1='casey-red';R2='casey-wine';G='casey-gold';T='casey-teal';GL='casey-glazing';DK='casey-dark';AM='casey-amber'
def box(a,k,c,size):
 x,y,z=c;w,h,d=[p/2 for p in size]
 v=[(x+i*w,y+j*h,z+l*d) for j in [-1,1] for i,l in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 a.add(k,v,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
def bevel(a,k,c,size,b=.025):
 # Small moulding sections get crisp true edges; larger sculpted relief
 # retains beveled profiles. Avoid six-sided bevel overdraw on hidden rails.
 if min(size)<.16 or size[0]*size[1]*size[2]<.032:box(a,k,c,size)
 else:a.shape(k,c,size,b)
def solid_poly(a,k,pts,d0,d1):
 # polygon on facade XY, extruded to depth rather than flat trim.
 n=len(pts);v=[(x,y,d) for d in [d0,d1] for x,y in pts]
 f=[tuple(range(n-1,-1,-1)),tuple(range(n,n*2))]+[(j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n)]
 a.add(k,v,f)
def frame_ring(a,k,u,cy,w,h,d0,d1,rise=.36,border=.095):
 # profile on semicircular/segmental top, with actual rectangular opening.
 def path(w,h):
  left=u-w/2;right=u+w/2;bottom=cy-h/2;spring=cy+h/2-rise
  return [(left,bottom),(left,spring)]+[(u-w/2*cos(pi*i/12),spring+rise*sin(pi*i/12)) for i in range(1,12)]+[(right,spring),(right,bottom)]
 outer=path(w,h);inner=path(w-border*2,h-border*2)
 # inner arch slightly below top, rect edges lifted.
 v=[(x,y,d) for d in [d0,d1] for p in [outer,inner] for x,y in p];n=len(outer);f=[]
 for j in range(n):
  q=(j+1)%n;f.extend([(j,q,q+n,j+n),(j+2*n,j+3*n,q+3*n,q+2*n),(j,j+2*n,q+2*n,q),(j+n,q+n,q+3*n,j+3*n)])
 a.add(k,v,f)
 return outer
def arch_path(a,k,x0,x1,spring,rise,d,r=.043):
 mid=(x0+x1)/2;rx=(x1-x0)/2
 a.tube(k,[(mid-rx*cos(pi*j/18),spring+rise*sin(pi*j/18),d) for j in range(19)],r,7)
def mould(a,u,y,d,w,depth=.20):
 # layered cyma/rebate profile in three shades, distinct cornice silhouette.
 for ky,off,h,ext in [(S,-.075,.07,.00),(C,-.022,.045,.035),(I,.027,.045,.065),(I,.075,.055,.09),(C,.119,.032,.05)]:
  bevel(a,ky,(u,y+off,d+ext*.45),(w,h,depth+ext),.013)
def pilaster(a,u,y0,y1,d,w=.15):
 h=y1-y0
 bevel(a,I,(u,y0+.10,d),(w*1.46,.18,.18),.018)
 bevel(a,C,(u,y0+.24,d),(w*1.14,.10,.16),.013)
 bevel(a,I,(u,(y0+y1)/2,d),(w,h-.43,.12),.017)
 for side in [-1,1]:box(a,C,(u+side*w*.27,(y0+y1)/2,d+.068),(.026,h-.50,.025))
 bevel(a,C,(u,y1-.22,d),(w*1.40,.09,.17),.015)
 bevel(a,I,(u,y1-.11,d),(w*1.66,.14,.19),.018)
def column(a,x,z,ground=.20,top=3.34,rad=.10):
 h=top-ground
 # Plinth, urn-like fluted lower collar, tapered turned shaft, carved capital.
 a.lathe(S,x,z,[(ground,.16),(ground+.045,.166),(ground+.09,.16)],8,pi/8)
 a.lathe(I,x,z,[(ground+.09,.155),(ground+.16,.157),(ground+.21,.126),(ground+.25,.12),(ground+.31,.132),(ground+.36,.095)],14,flute=.065)
 a.lathe(I,x,z,[(ground+.36,rad),(ground+.45,rad*.86),(top-.43,rad*.76),(top-.36,rad*.79)],12)
 a.lathe(C,x,z,[(top-.37,rad*.92),(top-.32,rad*1.12),(top-.26,rad*1.15),(top-.20,rad*1.35),(top-.15,rad*1.10)],12)
 a.lathe(I,x,z,[(top-.16,rad*1.18),(top-.10,rad*1.54),(top-.035,rad*1.58),(top,rad*1.55)],12)
 bevel(a,I,(x,top+.045,z),(rad*3.3,.09,rad*3.3),.016)
def archbay(a,u0,u1,spring,top,d,ornate=True):
 mid=(u0+u1)/2;w=u1-u0;rise=min(.48,w*.27);rad=.08
 # Spandrel wood volume above curved opening (not fan rods floating in air).
 pts=[(u0,spring),(u0,top),(u1,top),(u1,spring)]
 pts += [(mid+w/2*cos(pi*j/18),spring+rise*sin(pi*j/18)) for j in range(1,18)]
 solid_poly(a,C,pts,d-.06,d+.045)
 arch_path(a,I,u0,u1,spring,rise,d+.06,.07);arch_path(a,I,u0+.04,u1-.04,spring+.018,rise+.066,d+.085,.025)
 for side in [-1,1]:
  x=mid+side*w*.37;cy=spring+rise*.72
  # ring and curled S scroll in triangular spandrel; open negative spaces above arch.
  a.scroll(I,lambda t:(x+side*.12*cos(TAU*t),cy+.115*sin(TAU*t),d+.085),.019,16)
  if ornate:a.scroll(I,lambda t:(x+side*(.10+.09*t)*cos(1.6*pi*t),cy+.08*sin(1.6*pi*t),d+.100),.017,12)
 bevel(a,I,(mid,spring+rise+.045,d+.08),(.16,.19,.11),.024)
def upperwindow(a,u,cy,w,h,d=.10,awning=False):
 # shadowed sash pocket, recessed glass and deep carved moulded arch.
 apts=frame_ring(a,S,u,cy,w+.20,h+.22,d-.025,d+.02,.37,.12)
 solid_poly(a,DK,[(u-w/2,cy-h/2),(u-w/2,cy+h/2-.35)]+[(u-w/2*cos(pi*j/12),cy+h/2-.35+.35*sin(pi*j/12)) for j in range(1,12)]+[(u+w/2,cy+h/2-.35),(u+w/2,cy-h/2)],d-.035,d+.012)
 frame_ring(a,I,u,cy,w+.12,h+.12,d+.015,d+.105,.38,.11)
 frame_ring(a,C,u,cy,w-.10,h-.10,d+.044,d+.115,.34,.055)
 # separate beveled sash panes, subtly colored with depth and glazing transom.
 box(a,GL,(u,cy-.076,d+.03),(w-.26,h-.44,.021))
 box(a,GL,(u,cy+h/2-.43,d+.032),(w*.58,.31,.023))
 bevel(a,I,(u,cy-.09,d+.14),(.064,h-.34,.074),.009)
 for y in [cy-.22,cy+h/2-.43]:bevel(a,I,(u,y,d+.14),(w-.14,.067,.060),.007)
 for x in [u-w*.29,u+w*.29]:
  box(a,C,(x,cy+h/2-.31,d+.149),(.035,.25,.04))
 mould(a,u,cy-h/2-.07,d+.08,w+.27,.20)
 bevel(a,S,(u,cy-h/2-.21,d+.04),(w*.71,.16,.09),.018)
 bevel(a,I,(u,cy+h/2+.035,d+.13),(.13,.23,.10),.022)
 if awning:
  # Alternating deep red/ivory cloth panels on actual sloped skeleton;
  # shaped scalloped valance and seams, no flat image.
  ww=w+.20;N=8;x0=u-ww/2;yt=cy+h/2-.10;rear=d+.13;front=d+.43;low=yt-.28
  for j in range(N):
   l=x0+j*ww/N;r=l+ww/N;key=R1 if j%2==0 else I
   a.add(key,[(l,yt,rear),(r,yt,rear),(r,low,front),(l,low,front)],[(0,1,2,3)])
   pts=[(l,low),(r,low),(r,low-.05),((l+r)/2,low-.115),(l,low-.05)]
   solid_poly(a,key,pts,front-.012,front+.013)
  a.rod(G,(x0,low,front),(x0+ww,low,front),.021,7)
def wallboards(a,w,lo,hi,d=.038):
 # 18th-century narrow lap siding strips in shallow relief; actual shadow
 # edges and bevels, not undifferentiated blocks or fake photograph.
 for j in range(int((hi-lo)/.17)+1):
  yy=lo+.085+j*.17
  if yy>hi:break
  box(a,Y,(0,yy,d),(w,min(.16,hi-lo),.034))
  box(a,C,(0,yy-.075,d+.023),(w,.018,.020))
def panel(a,u,y,w,h,d):
 bevel(a,S,(u,y,d),(w,h,.065),.014)
 bevel(a,C,(u,y,d+.036),(w-.075,h-.06,.028),.010)
 bevel(a,Y,(u,y,d+.055),(w-.18,h-.13,.026),.010)
def roofpanel(a,p00,p10,p11,p01,keys,pitchRows=9):
 # A thin solid roof deck and individually shaped staggered slate/shingle
 # courses, with an actual narrow raised edge. Never overlap co-planar
 # faces: real browser QA detected flicker on the first draft.
 p=[p00,p10,p11,p01]
 under=[(x,y-.060,z) for x,y,z in p]
 a.add(keys[0],p+under,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
 def lerp(a,b,t):return tuple((1-t)*x+t*y for x,y in zip(a,b))
 def q(u,v,offset=.022):
  h=lerp(p00,p10,u);j=lerp(p01,p11,u);p=lerp(h,j,v)
  return (p[0],p[1]+offset,p[2])
 width=hypot(p10[0]-p00[0],p10[2]-p00[2]);N=max(4,int(width/.36))
 for k in range(pitchRows):
  v0=(k+.025)/pitchRows;v1=min(1,(k+.968)/pitchRows)
  for j in range(N):
   u0=(j+.13*(k%2)+.022)/N;u1=min(1,(j+.94+.13*(k%2))/N)
   if u0>=1:continue
   if k%2 and j==0:u0=0
   p=[q(u0,v0,.035),q(u1,v0,.035),q(u1,v1,.022),q(u0,v1,.022)]
   # Roof tiles don't need a hidden underside: correct upward normals
   # are enforced by the specialized export pass, without extra triangles.
   a.add(keys[(j*7+k*3+R.randrange(3))%3],p,[(0,3,2,1)])
 # raised pale trim at slope boundary
 for lo,hi in [(p00,p01),(p10,p11)]:
  a.rod(C,(lo[0],lo[1]+.025,lo[2]),(hi[0],hi[1]+.025,hi[2]),.036,7)
def hip(a,x0,x1,z0,z1,eave,peak,keys,mansard=False):
 # rectangular upper-to-low roof. For tall tower set mansard two stages.
 def layer(x0,x1,z0,z1,h,ix0,ix1,iz0,iz1,H,rows):
  lower=[(x0,h,z0),(x1,h,z0),(x1,h,z1),(x0,h,z1)];upper=[(ix0,H,iz0),(ix1,H,iz0),(ix1,H,iz1),(ix0,H,iz1)]
  for j in range(4):
   k=(j+1)%4;roofpanel(a,lower[j],lower[k],upper[k],upper[j],keys,rows)
  return upper
 w=x1-x0;d=z1-z0
 if mansard:
  mx=w*.19;mz=d*.19;mid=eave+(peak-eave)*.75
  layer(x0,x1,z0,z1,eave,x0+mx,x1-mx,z0+mz,z1-mz,mid,8)
  layer(x0+mx,x1-mx,z0+mz,z1-mz,mid,x0+w*.35,x1-w*.35,z0+d*.35,z1-d*.35,peak,3)
  box(a,keys[1],((x0+x1)/2,peak,(z0+z1)/2),(w*.30,.055,d*.30))
 else:
  dx=min(w*.47,d*.36);dz=min(d*.47,w*.36)
  layer(x0,x1,z0,z1,eave,x0+dx,x1-dx,z0+dz,z1-dz,peak,7)
  box(a,keys[1],((x0+x1)/2,peak,(z0+z1)/2),(w-2*dx,.06,d-2*dz))
def crest(a,x0,x1,y,z):
 for i in range(max(3,int((x1-x0)/.28))):
  x=x0+(i+.5)*(x1-x0)/max(3,int((x1-x0)/.28))
  a.rod(T,(x,y,z),(x,y+.17,z),.014,5)
  a.orb(G,x,y+.196,z,.022,.029,.022,8,5)
 a.rod(T,(x0,y+.08,z),(x1,y+.08,z),.016,6)
def sign_c(a,u,y,d,r=.44):
 # Individual dimensional golden ring and original serif C motif. Main
 # existing text sign below remains verbatim, no substitute brand wording.
 a.orb(R2,u,y,d,r,r,.075,30,9);a.orb(T,u,y,d+.080,r*.83,r*.83,.024,28,6)
 a.scroll(G,lambda t:(u+r*.93*cos(TAU*t),y+r*.93*sin(TAU*t),d+.096),.033,36)
 a.scroll(I,lambda t:(u+r*.78*cos(TAU*t),y+r*.78*sin(TAU*t),d+.104),.016,32)
 a.tube(G,[(u+r*.49*cos(.35*pi+1.31*pi*j/24),y+r*.49*sin(.35*pi+1.31*pi*j/24),d+.134) for j in range(25)],.065,8)
 for ang in [.35*pi,1.66*pi]:
  a.orb(G,u+r*.49*cos(ang),y+r*.49*sin(ang),d+.14,.077,.077,.031,10,6)
 for j in range(12):
  th=j*TAU/12;a.orb(AM,u+r*.92*cos(th),y+r*.92*sin(th),d+.13,.027,.027,.025,8,5)
def ymap(y):return y if y<=.24 else .24+(y-.24)*1.5 if y<=3.55 else y+1.655
def merge(dest,source,xf):
 for k,(vs,fs,smooth) in source.parts.items():
  b=dest.parts.setdefault(k,[[],[],[]]);o=len(b[0]);b[0].extend([xf(*p) for p in vs]);b[1].extend(tuple(o+i for i in f) for f in fs);b[2].extend(smooth)
def xyface(x,z,yaw):
 return lambda u,y,d:(x+cos(yaw)*u+sin(yaw)*d,ymap(y),max(-48.998,min(-41.602,z-sin(yaw)*u+cos(yaw)*d)))
# -------- facade model: new upper architecture and wraparound cornices -------
fac=Asset('caseys-hero-facade');f=Asset('street-local');s=Asset('plaza-local');w=7.325;top=7.30
# Upper facade, retaining the existing cut-through ground entrance/showcase.
wallboards(f,w-.06,3.60,7.18)
for u in [-3.47,-1.21,1.21,3.47]:pilaster(f,u,3.73,7.12,.095,.15)
for u in [-2.43,0,2.43]:
 upperwindow(f,u,5.29,1.35,2.08,.105,True);panel(f,u,3.92,1.17,.36,.13)
 mould(f,u,6.64,.07,1.68,.20)
for y in [3.59,6.98,7.18]:mould(f,0,y,.12,w+.02,.23)
for j in range(18):
 u=-w/2+.23+j*(w-.46)/17
 bevel(f,I,(u,6.91,.225),(.104,.23,.19),.015)
# Broad, recognisably Victorian arched porch at existing 0.85m depth.
columns=[-3.45,-1.16,1.16,3.45]
for x in columns:column(f,x,.83,.20,3.31,.085)
for a,b in zip(columns,columns[1:]):archbay(f,a+.12,b-.12,2.78,3.36,.82)
for y in [3.43,3.56,3.67]:mould(f,0,y,.48,w-.04,.78)
box(f,C,(0,3.72,.46),(w-.04,.11,.86))
# Original tiny warm globe/pendants tucked under cornice.
for x in [-2.30,0,2.3]:
 f.rod(G,(x,3.42,.52),(x,3.15,.52),.022,7);f.orb(AM,x,3.10,.52,.095,.125,.095,12,7)
# Slate mansard, boarded seams, roof crest and ornate dormer.
slates=['casey-slate0','casey-slate1','casey-slate2']
hip(f,-w/2-.015,w/2+.015,-8.66,.25,7.34,8.91,slates,True)
for u in [0,2.25]:
 bevel(f,Y,(u,7.91,-.02),(.82,.85,.46),.04);upperwindow(f,u,7.91,.56,.56,.20)
 solid_poly(f,I,[(u-.52,8.31),(u,8.74),(u+.52,8.31)],.14,.24)
 arch_path(f,C,u-.40,u+.40,8.31,.29,.25,.031)
 crest(f,u-.27,u+.27,8.76,-.04)
# Recognisable Main Street corner pavilion tower; squared and steeply
# mansarded, with side faces and raised gilded C marquee under its eave.
u=-2.52;d=-.29;rad=.78
bevel(f,Y,(u,7.14,d),(1.61,1.78,1.68),.035)
for k in [-1,1]:pilaster(f,u+k*.68,6.36,8.00,d+.84,.145)
upperwindow(f,u,7.37,.92,1.12,d+.82)
for y in [6.28,7.94,8.12]:mould(f,u,y,d+.68,1.86,.58)
hip(f,u-.99,u+.99,d-.92,d+.96,8.13,10.05,slates,True)
solid_poly(f,I,[(u-.53,8.45),(u,9.26),(u+.53,8.45)],d+.49,d+.62)
solid_poly(f,C,[(u-.39,8.51),(u,9.10),(u+.39,8.51)],d+.63,d+.68)
arch_path(f,I,u-.37,u+.37,8.51,.52,d+.69,.036)
crest(f,u-.47,u+.47,10.08,d+.14)
f.lathe(G,u,d,[(10.05,.07),(10.14,.09),(10.20,.05),(10.35,.038),(10.49,.012)],10)
sign_c(f,u,6.42,.67,.43)
# plaza-facing return: full lower window panel (scenic, no false door).
sw=8.58
wallboards(s,sw-.08,3.61,7.18,.055)
for u in [-4.12,-2.06,0,2.06,4.12]:pilaster(s,u,3.65,7.1,.075,.15)
for u in [-3.02,-1.01,1.01,3.02]:
 upperwindow(s,u,5.28,1.18,2.05,.095,True);panel(s,u,3.95,1.12,.36,.105)
for u in [-2.50,0,2.50]:
 box(s,R2,(u,1.75,.014),(2.15,3.32,.12));upperwindow(s,u,1.72,1.54,2.48,.074,False);panel(s,u,.48,1.58,.42,.17)
for y in [.20,3.47,7.01,7.20]:mould(s,0,y,.11,sw+.03,.20)
for j in range(18):bevel(s,I,(-sw/2+.24+j*(sw-.48)/17,6.90,.21),(.10,.22,.16),.014)
# Return porch exactly within the existing quarter metre edge footprint.
posts=[-3.69,-1.845,0,1.845,3.69]
for x in posts:column(s,x,.29,.20,3.31,.073)
for a,b in zip(posts,posts[1:]):archbay(s,a+.10,b-.10,2.78,3.36,.27,False)
mould(s,0,3.48,.19,sw-.11,.29);mould(s,0,3.62,.19,sw-.11,.29)
box(s,C,(0,3.74,.15),(sw-.07,.11,.29))
merge(fac,f,xyface(14.05,-45.3,-pi/2));merge(fac,s,xyface(18.40,-48.51,pi))
fac.export()
# ------------ independent outdoor terrace model ----------------------------
can=Asset('caseys-hero-canopy')
# The actual 2025 covered terrace uses creamy columns, framed spindle
# spandrels, multi-hip low roofs with brass finials and frosted globes.
# Positions copied from terrace-layout.js, never rearranged.
xs=[17.05,30.95];zs=[-51.45,-57.45,-63.75]
for x in xs:
 for z in zs:column(can,x,z,.20,4.12,.114)
# local fascia strips along the side, front and rear edges. The span beams
# and sculpted arches sit above head height; no additional floor supports.
def canopy_bay(dest,x0,z0,x1,z1):
 L=hypot(x1-x0,z1-z0);local=Asset('bay');mid=L/2
 # Arc stands beneath large horizontal moulded fascia. Broad unobstructed
 # passage; upper ornamental vertical spindles are all independent relief.
 archbay(local,.08,L-.08,3.18,3.90,0,False)
 for y in [3.87,4.34]:mould(local,mid,y,0,L,.23)
 # panelled spindle frieze, bat baseball relief motifs, square separators.
 n=max(2,int(L/1.65));span=L/n
 for j in range(n):
  a=j*span+.10;b=(j+1)*span-.10;cx=(a+b)/2
  # Truly open lattice: ornamental turned spindles between rails, not a
  # solid panel masquerading as a cut-out. 6-sided lathe retains silhouette
  # at guest height and costs substantially less than two overlapping spheres.
  for k in range(max(3,int((b-a)/.23))):
   u=a+.12+(k+.5)*(b-a-.24)/max(3,int((b-a)/.23))
   local.lathe(I,u,.12,[(3.92,.024),(4.00,.026),(4.07,.049),(4.15,.033),(4.24,.024),(4.28,.024)],7)
  bevel(local,I,(cx,3.90,.16),(b-a,.055,.08),.008)
  bevel(local,I,(cx,4.28,.16),(b-a,.055,.08),.008)
 for u in [span*j for j in range(1,n)]:
  bevel(local,I,(u,4.10,.135),(.13,.47,.15),.018)
  bevel(local,C,(u,3.87,.12),(.20,.15,.17),.018)
 # transpose local X into the given site line, and depth into outward normal
 ux=(x1-x0)/L;uz=(z1-z0)/L
 merge(dest,local,lambda u,y,d:(x0+ux*u+uz*d,y,z0+uz*u-ux*d))
for side in [-1,1]:
 x=xs[0] if side<0 else xs[1]
 for z0,z1 in zip(zs,zs[1:]):
  if side<0:canopy_bay(can,x,z1,x,z0)
  else:canopy_bay(can,x,z0,x,z1)
for z in zs:
 if z==zs[-1]:canopy_bay(can,xs[1],z,xs[0],z)
 else:canopy_bay(can,xs[0],z,xs[1],z)
# Four overlapping shallow hipped shingle modules; retaining original
# shelter coverage/under-clearance, no expansion of playable floor.
shingles=['casey-shingle0','casey-shingle1','casey-shingle2']
for j,(zlo,zhi) in enumerate([(-57.45,-51.45),(-63.75,-57.45)]):
 for i,(xlo,xhi) in enumerate([(16.90,24.04),(23.96,31.11)]):
  hip(can,max(16.876,xlo-.05),min(31.125,xhi+.05),zlo-.10,zhi+.10,4.39,5.48,shingles,False)
  xc=(xlo+xhi)/2;zc=(zlo+zhi)/2
  can.lathe(G,xc,zc,[(5.48,.07),(5.56,.11),(5.64,.055),(5.76,.09),(5.86,.04),(6.10,.012)],12)
  # open triangular fan gable centred on approach-facing edge. Fine rays
  # resemble the original baseball bats rather than a generic pediment.
  for zd in [zlo-.12,zhi+.12]:
   base=4.50;peak=5.06;half=1.26
   can.rod(I,(xc-half,base,zd),(xc,peak,zd),.052,8)
   can.rod(I,(xc+half,base,zd),(xc,peak,zd),.052,8)
   can.rod(I,(xc-half,base,zd),(xc+half,base,zd),.040,7)
   for k in range(1,8):
    u=(k/8-.5)*2*half;yt=base+(peak-base)*(1-abs(u/half))
    can.rod(G,(xc,base+.065,zd),(xc+u,yt-.025,zd),.027,6)
   can.orb(I,xc,base+.09,zd,.115,.115,.065,12,7)
  # frosted warm globes in gold spun housings, at the existing table rows.
  can.rod(G,(xc,4.70,zc),(xc,3.88,zc),.039,8)
  can.lathe(G,xc,zc,[(3.77,.11),(3.82,.19),(3.88,.16)],12)
  can.orb(AM,xc,3.58,zc,.20,.22,.20,16,9)
  can.lathe(G,xc,zc,[(3.31,.067),(3.37,.12),(3.42,.09)],12)
can.export()
