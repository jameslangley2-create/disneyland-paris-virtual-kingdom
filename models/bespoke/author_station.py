"""Original Main Street Station architecture in the game's compressed dimensions.
Run Blender background mode: blender -b -t 2 --python models/bespoke/author_station.py
Reference: official Disneyland Paris railway attraction photo, DLP Guide,
and the Imagineering account of the elevated railroad passing the clock.
"""
import sys
from pathlib import Path
from math import sin,cos,pi,sqrt
sys.path.insert(0,str(Path(__file__).resolve().parent))
from author_assets import Asset,MATERIALS,TAU
MATERIALS.update({
 'station-sand':('#c5a789',.0,.77),'station-sand-dark':('#967a65',.0,.82),
 'station-burgundy':('#8b3837',.04,.56),'station-slate':('#4c5456',.04,.65),
 'station-slate-light':('#606669',.04,.62),'stained-blue':('#56869a',.0,.35),
 'stained-teal':('#568477',.0,.38),'stained-rose':('#92566b',.0,.36),
 'stained-honey':('#c5a45c',.0,.36),'stained-dark':('#355a69',.0,.39)
})
a=Asset('main-street-station')
# Micro-reliefs and individual glazing panes are intentionally flat-faced;
# bevel larger sculpted architectural members only. This keeps the authored
# landmark within the browser's practical geometry/download budget.
bevel_shape=a.shape
def compact_shape(key,center,size,bevel=.018,yaw=0):
 if min(size)>=.085 and max(size)>=.24:
  return bevel_shape(key,center,size,bevel,yaw)
 x,y,z=center;w,h,d=(n/2 for n in size);cs=cos(yaw);ss=sin(yaw)
 v=[(x+u*cs+t*ss,y+k,z-u*ss+t*cs) for k in [-h,h] for u,t in [(-w,-d),(w,-d),(w,d),(-w,d)]]
 a.add(key,v,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
a.shape=compact_shape
PIERS=[-10.2,-3.5,3.5,10.2]
# The real hotel-facing elevation is unusually low and wide. Its open
# three-arched viaduct spans are left completely unobstructed at guest level.
for x in PIERS:
 for z in [-2.34,2.34]:
  for key,y,w,h in [('station-sand-dark',.095,.94,.18),('station-sand',.27,.92,.17),('cream',.375,.87,.09),('station-sand',1.79,.79,2.75),('cream',3.23,.92,.18),('station-sand',3.41,.89,.18)]:
   a.shape(key,(x,y,z),(w,h,w),.035)
  for y in [.60,1.18,1.76,2.34,2.92]:
   a.shape('station-sand-dark',(x,y,z),(.804,.032,.804),.006)
  a.lathe('iron',x,z,[(3.46,.34),(3.57,.31),(3.70,.245),(4.02,.236),(4.09,.31),(4.18,.37),(4.30,.37)],16)
  a.lathe('bronze',x,z,[(4.12,.35),(4.16,.395),(4.25,.395),(4.29,.34)],16)
  # relief medallion and low brass edge on visible pier face
  for side in [-1,1]:
   zz=z+side*.43
   a.shape('cream',(x,2.54,zz),(.49,.24,.055),.022)
   a.shape('station-sand-dark',(x,2.54,zz+side*.032),(.37,.14,.025),.006)
# Three arched cast-iron spans with broad sculpted voussoirs and open scrolls.
for side in [-1,1]:
 z=side*2.73
 for l,r in zip(PIERS[:-1],PIERS[1:]):
  mid=(l+r)/2;w=(r-l)/2-.26
  # shallow elliptical arch, not a filled wall nor a series of visible rods
  rings=[];faces=[]
  for i in range(25):
   t=pi*i/24;u=mid+w*cos(t);h=3.49+.79*sin(t)
   rings.extend([(u,h,z-.105),(u,h+.22,z-.105),(u,h,z+.105),(u,h+.22,z+.105)])
  for k in range(24):
   n=k*4;p=n+4;faces += [(n,p,p+1,n+1),(n+2,n+3,p+3,p+2),(n+1,p+1,p+3,n+3),(n,p,n+2,p+2)]
  a.add('iron',rings,faces,False)
  a.scroll('bronze',lambda t:(mid+(w-.02)*cos(pi*t),3.58+.76*sin(pi*t),z+side*.117),.030,24)
  for s in [-1,1]:
   x=mid+s*(w-.57)
   a.scroll('bronze',lambda t:(x+s*.33*(1-.64*t)*cos(TAU*1.23*t),3.94+.20*(1-.64*t)*sin(TAU*1.23*t),z+side*.13),.035,22)
   a.rod('iron-edge',(mid+s*(w-.17),3.69,z),(mid+s*(w-1.03),4.41,z),.047)
  # gold central cartouche and fine iron truss above each span
  a.orb('brass',mid,4.28,z+side*.145,.18,.13,.047,14,7)
  for x in [l+.8,r-.8]:
   a.rod('iron',(x,4.05,z),(x+(.24 if x<mid else -.24),4.39,z),.034,6)
 a.shape('iron',(0,4.43,z),(21.48,.20,.19),.022)
 a.shape('bronze',(0,4.54,z+side*.03),(21.53,.07,.16),.012)
# Structural rail deck and two profiled platform cornices.
a.shape('station-sand',(0,4.80,0),(21.50,.57,5.43),.075)
a.shape('cream',(0,5.115,0),(21.54,.15,5.48),.025)
a.shape('station-sand-dark',(0,4.557,0),(21.55,.11,5.48),.018)
for s in [-1,1]:
 z=s*2.78
 a.shape('cream',(0,5.16,z),(21.59,.135,.31),.038)
 for j in range(34):
  x=-10.2+j*.62
  a.shape('bronze',(x,4.76,z+s*.03),(.08,.095,.09),.015)
# Upper envelope: front glazed ornate bays with a lower rear wall and
# separate mansard clock pavilion. The train on the elevated rear track
# remains a scenic display and is not a new ride.
a.shape('station-burgundy',(0,6.12,0),(19.70,1.91,4.12),.02)
a.shape('cream',(0,5.27,0),(20.10,.22,4.25),.028)
a.shape('ivory',(0,7.29,0),(20.75,.23,4.58),.028)
a.shape('cream',(0,7.44,0),(20.88,.11,4.66),.018)
def front_window(x,z,side,w=2.72):
 # The stained glass is individually modelled as arched coloured panes
 # with bronze lead cames; original abstract radial medallion, no copied art.
 rx=w/2;bottom=5.38;spring=6.23;ry=.88
 for xx in [x-rx-.10,x+rx+.10]:
  a.shape('ivory',(xx,5.83,z),(.18,1.04,.27),.022)
  a.shape('cream',(xx,5.32,z),(.26,.17,.36),.024)
 a.scroll('ivory',lambda t:(x+(rx+.10)*cos(pi*t),spring+(ry+.07)*sin(pi*t),z),.115,24)
 a.shape('station-sand',(x,5.30,z),(w+.22,.17,.34),.022)
 # Coloured lower rectangular leads, glass inlaid slightly behind the arch.
 for j in range(4):
  for k in range(6):
   x0=x-rx+.02+(k+.5)*(2*rx-.04)/6;y0=bottom+(j+.5)*(spring-bottom)/4
   a.shape(['stained-blue','stained-teal','stained-dark','stained-honey'][(j*3+k*7)%4],(x0,y0,z-side*.055),((2*rx-.04)/6-.014,(spring-bottom)/4-.014,.06),.004)
 for i in range(14):
  t0=pi*i/14;t1=pi*(i+1)/14
  pts=[(x,spring,z-side*.055),(x+rx*cos(t0),spring+ry*sin(t0),z-side*.055),(x+rx*cos(t1),spring+ry*sin(t1),z-side*.055)]
  a.add(['stained-blue','stained-teal','stained-honey','stained-rose'][(i*3)%4],pts,[tuple(range(3))] if side==1 else (tuple(range(2,-1,-1)),))
  a.rod('bronze',(x,spring,z+side*.005),(pts[1][0],pts[1][1],z+side*.005),.012,5)
 # Eight petal rosette in upper glass
 cy=6.57;rr=.35
 a.scroll('bronze',lambda t:(x+rr*cos(TAU*t),cy+rr*sin(TAU*t),z+side*.10),.030,25)
 for i in range(8):
  ang=i*TAU/8
  a.rod('bronze',(x,cy,z+side*.105),(x+rr*cos(ang),cy+rr*sin(ang),z+side*.105),.019,5)
 a.orb('stained-rose',x,cy,z+side*.095,.108,.108,.045,12,6)
 # mullion/divider leads on front
 for k in range(1,6):
  xx=x-rx+k*(2*rx/6);a.rod('bronze',(xx,bottom,z+side*.005),(xx,spring,z+side*.005),.016,5)
 for j in range(1,4):
  yy=bottom+j*(spring-bottom)/4;a.rod('bronze',(x-rx,yy,z+side*.005),(x+rx,yy,z+side*.005),.015,5)
for side in [-1,1]:
 z=side*2.15
 for x in [-7.85,-4.25,4.25,7.85]:front_window(x,z,side)
 if side==1:front_window(0,z,side,2.75)
 else:
  # rear clock entry, burgundy and open canopy, not another clock tower
  a.shape('station-burgundy',(0,6.03,z), (3.05,1.77,.18),.025)
  a.shape('iron-edge',(0,5.86,z-side*.03),(1.17,1.28,.10),.025)
  a.shape('stained-dark',(0,5.94,z+side*.08),(.87,1.06,.08),.012)
  for x in [-.45,0,.45]:a.rod('bronze',(x,5.43,z+side*.12),(x,6.47,z+side*.12),.018,6)
 for x in [-9.74,-5.98,-2.18,2.18,5.98,9.74]:
  a.shape('cream',(x,6.14,z),( .40,1.99,.38),.038)
  a.shape('ivory',(x,6.15,z+side*.19),(.23,1.56,.11),.025)
  a.shape('cream',(x,5.30,z),(.55,.15,.51),.024)
  a.shape('ivory',(x,7.10,z),(.56,.19,.54),.027)
  a.shape('bronze',(x,7.20,z+side*.10),(.35,.067,.38),.014)
 for j in range(35):
  x=-10.15+j*.59
  a.shape('cream',(x,7.23,z+side*.10),(.14,.28,.27),.028)
 # Balcony rails sit inside the rail deck; artful repeating vertical pickets
 # and gold rosettes in the central bays akin to the Paris original.
 zz=side*2.62
 a.shape('iron',(0,5.28,zz),(21.03,.07,.09),.012)
 a.shape('iron-edge',(0,6.00,zz),(21.04,.07,.10),.015)
 for i in range(77):
  xx=-10.36+i*.272;a.rod('iron',(xx,5.31,zz),(xx,5.96,zz),.027,6)
 for x in [-10.35,-6.04,-2.12,2.12,6.04,10.35]:
  a.lathe('iron-edge',x,zz,[(5.21,.085),(5.32,.10),(5.89,.071),(6.01,.10),(6.10,.063)],12)
  a.orb('brass',x,6.125,zz,.075,.090,.075,10,6)
 for x in [-7.8,-4.2,0,4.2,7.8]:
  rr=.29
  a.scroll('bronze',lambda t:(x+rr*cos(TAU*t),5.65+rr*sin(TAU*t),zz+side*.052),.026,24)
  for k in range(4):
   ang=k*pi/2
   a.scroll('brass',lambda t:(x+.13*cos(TAU*t+ang)+.08*cos(ang),5.65+.13*sin(TAU*t+ang)+.08*sin(ang),zz+side*.059),.013,14)
# Long low slate mansard roof; front pediment and the taller Town Square
# clock pavilion contrast without dominating the hotel vista.
def hip(key,x,z,width,depth,levels):
 v=[];f=[]
 for h,u,k in levels:
  W=width*.5*u;D=depth*.5*k
  v.extend([(x-W,h,z-D),(x+W,h,z-D),(x+W,h,z+D),(x-W,h,z+D)])
 for i in range(len(levels)-1):
  for j in range(4):n=i*4+j;q=i*4+(j+1)%4;f.append((n,q,q+4,n+4))
 f.append(tuple(range(len(v)-4,len(v))));a.add(key,v,f)
hip('station-slate',0,0,20.90,4.75,[(7.51,1,1),(8.16,.91,.60),(8.25,.90,.50)])
# Sloped raised seams and slate courses follow the mansard profile.
for side in [-1,1]:
 for i in range(25):
  x=-10.25+i*.854
  a.rod('station-slate-light',(x,7.54,side*2.34),(x*.91,8.18,side*1.42),.021,5)
 for i in range(1,6):
  t=i/6;x=10.40*(1-.09*t);zz=side*(2.36-.94*t);y=7.53+.65*t
  a.rod('station-slate-light',(-x,y,zz),(x,y,zz),.012,5)
 for x in [-9.95,-7.32,7.32,9.95]:
  a.orb('brass',x,8.29,side*1.48,.084,.12,.084,10,6)
# Entrance pediment with deeply beveled gable moulding and sign backing.
def gable(side,height,base,width,z):
 pts=[(-width/2,base,z),(width/2,base,z),(0,height,z),(-width/2,base,z-side*.31),(width/2,base,z-side*.31),(0,height,z-side*.31)]
 a.add('cream',pts,[(0,1,2),(3,5,4),(0,3,4,1),(0,2,5,3),(1,4,5,2)])
 for s in [-1,1]:
  a.rod('ivory',(s*width/2,base,z+side*.045),(0,height,z+side*.045),.085,9)
  a.rod('bronze',(s*width*.46,base+.04,z+side*.13),(0,height-.06,z+side*.13),.037,8)
 a.rod('ivory',(-width/2,base,z),(width/2,base,z),.088,9)
 a.orb('brass',0,height+.105,z,.075,.13,.075,10,6)
gable(1,8.78,7.64,5.62,2.48)
a.shape('iron',(0,7.33,2.53),(5.78,.59,.19),.047)
a.shape('bronze',(0,7.33,2.65),(5.61,.53,.035),.027)
a.shape('iron-edge',(0,7.33,2.682),(5.49,.43,.038),.018)
# Town Square side: central rear pediment beneath a classic slate mansard
# clock tower. The clock graphic is fitted by the runtime on a circular face.
hip('station-slate',0,-.8,4.72,3.95,[(7.60,1,1),(9.12,.70,.66),(9.34,.88,.84)])
a.shape('cream',(0,9.40,-.8),(4.18,.22,3.38),.035)
a.shape('station-slate',(0,9.56,-.8),(4.27,.13,3.46),.018)
for i in range(13):
 x=-1.94+i*.32;a.shape('cream',(x,9.28,-2.36),(.14,.27,.18),.022)
gable(-1,8.39,7.24,4.96,-2.43)
# Rear clock dial support, geometry ring and gilded hands artwork applied
# at y7.02, z-2.57. The real clock is on the Town Square side.
a.orb('station-sand-dark',0,7.02,-2.46,.63,.63,.12,24,10)
a.scroll('brass',lambda t:(.59*cos(TAU*t),7.02+.59*sin(TAU*t),-2.61),.055,32)
for x in [-1.8,1.8]:
 a.orb('brass',x,9.67,-.8,.069,.11,.069,10,6)
a.lathe('bronze',0,-.8,[(9.55,.09),(9.65,.07),(9.93,.018),(10.00,.002)],12)
# Delicate underpass lamps and overhead beam connection; guests can walk
# the same three columns' routes with unobstructed 3.45m clear height.
for z in [-1.9,0,1.9]:
 for x in [-6.85,0,6.85]:
  a.rod('iron',(x,4.43,z),(x,4.05,z),.035,6)
  a.lathe('bronze',x,z,[(3.96,.12),(4.00,.15),(4.06,.13)],12)
  a.orb('glass',x,3.89,z,.118,.115,.118,12,6)
a.export()
