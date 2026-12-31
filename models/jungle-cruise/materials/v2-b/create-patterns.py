# Original repeating fur surface textures for the stylised 3D wildlife models.
# Reproducible 512×256 texture artwork; no external character or animal images.
from PIL import Image, ImageDraw, ImageFilter
import math, random
from pathlib import Path
W,H=512,256
P=Path(__file__).resolve().parent
r=random.Random(144)
def noise(c, x,y,s=3):
    n=s*(math.sin(x*.45+y*.74)*.55+math.sin(x*.21-y*.13)*.26)+r.uniform(-s*.35,s*.35)
    return tuple(max(0,min(255,round(a+n))) for a in c)
def save(name,im):
    im.save(P/(name+".webp"),quality=89,method=6)
# Tiger: wavering taper-ended stripes, pale belly and a soft fur hue gradient.
im=Image.new("RGB",(W,H));p=im.load()
for y in range(H):
 for x in range(W):
    u=x/W; v=y/H
    belly=max(0,1-abs(v-.91)*6)
    col=(230-46*math.sin(v*math.pi),137-21*math.sin(v*math.pi),53+5*math.sin(v*math.pi))
    col=tuple(col[i]*(1-belly*.88)+(248,233,208)[i]*belly*.88 for i in range(3))
    wave=u*11+math.sin(v*5.5+u*13)*.22+math.sin(v*17+u*8)*.09
    dist=abs((wave+.5)%1-.5)
    stripe=.087+.068*math.sin(u*14+v*4)+.06*math.sin(v*math.pi)
    if dist<stripe and belly<.77: col=(50,41,29)
    p[x,y]=noise(col,x,y,5)
save("tiger",im)
# Zebra: varying wave spacing, branching stripes with natural dark charcoal.
im=Image.new("RGB",(W,H));p=im.load()
for y in range(H):
 for x in range(W):
    u=x/W;v=y/H
    wave=u*12+math.sin(v*10+u*12)*.22+math.sin(v*3.3-u*17)*.33
    stripe=.25+.066*math.sin(v*18+u*6)
    dist=abs((wave+.5)%1-.5)
    col=(47,44,40) if dist<stripe else (234,231,216)
    p[x,y]=noise(col,x,y,4)
save("zebra",im)
# Giraffe: irregular Voronoi-like spots, naturally softened cream borders.
pts=[]
for gy in range(-1,7):
 for gx in range(-1,12):
    pts.append(((gx+.5+r.uniform(-.22,.22))*W/10,(gy+.5+r.uniform(-.25,.25))*H/5,r.uniform(.71,.94),r.choice([(140,75,34),(151,83,38),(166,92,40),(128,66,34),(156,91,48)])))
im=Image.new("RGB",(W,H));p=im.load()
for y in range(H):
 for x in range(W):
    a,b=sorted(((xx-x)**2+(yy-y)**2,i) for i,(xx,yy,k,col) in enumerate(pts))[:2]
    dist=math.sqrt(b[0])-math.sqrt(a[0]);border=6.2+1.2*math.sin(x*.11+y*.14)
    col=pts[a[1]][3] if dist>border else (228,196,126)
    p[x,y]=noise(col,x,y,5)
save("giraffe",im)
# Hyena: sandy tawny fur with irregular charcoal spotting and a pale belly.
im=Image.new("RGB",(W,H),(195,171,127));d=ImageDraw.Draw(im)
for i in range(97):
    x=r.randrange(-20,W+20);y=r.randrange(15,H-18);rx=r.randrange(5,13);ry=r.randrange(5,10)
    pts=[]
    for j in range(8):
        a=j*math.tau/8;rr=r.uniform(.7,1.28);pts.append((x+math.cos(a)*rx*rr,y+math.sin(a)*ry*rr))
    d.polygon(pts,fill=r.choice([(93,76,55),(104,83,60),(122,94,61)]))
p=im.load()
for y in range(H):
 for x in range(W): p[x,y]=noise(p[x,y],x,y,6)
save("hyena",im)
