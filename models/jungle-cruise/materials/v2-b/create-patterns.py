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
    belly=max(0,1-abs(v-.50)*4.8)
    col=(230-46*math.sin(v*math.pi),137-21*math.sin(v*math.pi),53+5*math.sin(v*math.pi))
    col=tuple(col[i]*(1-belly*.88)+(248,233,208)[i]*belly*.88 for i in range(3))
    wave=u*8.0+math.sin(v*math.tau+u*13)*.19+math.sin(v*math.tau*3+u*8)*.075
    dist=abs((wave+.5)%1-.5)
    stripe=.135+.045*math.sin(u*14+v*4)+.050*math.sin(v*math.pi)
    if dist<stripe*(1-belly*.87) and belly<.89: col=(50,41,29)
    p[x,y]=noise(col,x,y,5)
save("tiger",im)
# Zebra: varying wave spacing, branching stripes with natural dark charcoal.
im=Image.new("RGB",(W,H));p=im.load()
for y in range(H):
 for x in range(W):
    u=x/W;v=y/H
    wave=u*8+math.sin(v*math.tau+u*12)*.17+math.sin(v*math.tau*2-u*17)*.10
    stripe=.225+.067*math.sin(v*math.tau*3+u*6)
    dist=abs((wave+.5)%1-.5)
    col=(47,44,40) if dist<stripe else (234,231,216)
    p[x,y]=noise(col,x,y,4)
save("zebra",im)
# Giraffe: irregular Voronoi-like spots, naturally softened cream borders.
pts=[]
for gy in range(5):
 for gx in range(8):
    pts.append((((gx+.5+r.uniform(-.22,.22))*W/8)%W,((gy+.5+r.uniform(-.25,.25))*H/5)%H,r.uniform(.71,.94),r.choice([(140,75,34),(151,83,38),(166,92,40),(128,66,34),(156,91,48)])))
im=Image.new("RGB",(W,H));p=im.load()
for y in range(H):
 for x in range(W):
    # Periodic distances create continuous spots along the real skin's seam.
    a,b=sorted(((min(abs(xx-x),W-abs(xx-x)))**2+(min(abs(yy-y),H-abs(yy-y)))**2,i) for i,(xx,yy,k,col) in enumerate(pts))[:2]
    dist=math.sqrt(b[0])-math.sqrt(a[0]);border=6.2+1.2*math.sin(x/W*math.tau*9+y/H*math.tau*6)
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
    col=r.choice([(93,76,55),(104,83,60),(122,94,61)])
    for ox in (-W,0,W):
      for oy in (-H,0,H):d.polygon([(px+ox,py+oy) for px,py in pts],fill=col)
p=im.load()
for y in range(H):
 for x in range(W): p[x,y]=noise(p[x,y],x,y,6)
save("hyena",im)

# Fine neutral directional fur tint for continuous animal skin, and coarse
# longer mane fibres. Grayscale allows species-specific colors in Babylon.
for name,coarse in [('fur',False),('mane',True)]:
 im=Image.new('RGB',(256,256));p=im.load()
 for y in range(256):
  for x in range(256):
   # Soft, naturally irregular fur strokes. Subtle upper-tone modulation;
   # no high contrast fake drawn fur bands.
   u=x/256;v=y/256
   a=math.sin(u*math.tau*(17 if coarse else 29)+math.sin(v*math.tau*3)*2.4)
   b=math.sin(u*math.tau*(41 if coarse else 63)+v*math.tau*7+math.sin(v*math.tau*4)*.9)
   c=math.sin(v*math.tau*5+math.sin(u*math.tau*2)*1.17)
   val=232+a*(9 if coarse else 4)+b*(6 if coarse else 3)+c*(5 if coarse else 2)+r.uniform(-2.5,2.5)
   vv=max(0,min(255,int(val)));p[x,y]=(vv,vv,vv)
 im.save(P/(name+'.webp'),quality=80,method=6)
