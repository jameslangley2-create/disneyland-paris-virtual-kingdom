"""Original seamless hand-crafted environmental albedos for the Jungle V2 B rooms.
No externally sourced images. Re-run to reproduce 512px WebP textures.
"""
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
import math, random
from pathlib import Path
P=Path(__file__).parent; W=512
rng=np.random.default_rng(2865); r=random.Random(4936)
def smooth_noise(n):
    grid=rng.random((n,n)).astype(np.float32); grid=np.pad(grid,((0,1),(0,1)),mode='wrap')
    px=np.arange(W)*n/W; a=px.astype(int); f=px-a; f=f*f*(3-2*f)
    return (grid[a[:,None],a[None,:]]*(1-f[:,None])*(1-f[None,:])+grid[a[:,None]+1,a[None,:]]*f[:,None]*(1-f[None,:])+grid[a[:,None],a[None,:]+1]*(1-f[:,None])*f[None,:]+grid[a[:,None]+1,a[None,:]+1]*f[:,None]*f[None,:])
nz=smooth_noise(6)*.60+smooth_noise(19)*.28+smooth_noise(57)*.12;grit=rng.normal(0,5,(W,W));
def blend(a,b,k):return np.asarray(a)*(1-k[...,None])+np.asarray(b)*k[...,None]
def save(name,im):im.save(P/(name+'.webp'),quality=76,method=6)
def earth(name,dark,light,grit_color,green=False):
    base=blend(dark,light,np.clip((nz-.21)*1.5,0,1));base+=grit[...,None]
    im=Image.fromarray(np.uint8(np.clip(base,0,255)),'RGB');d=ImageDraw.Draw(im)
    for j in range(1400):
        x,y=r.randrange(W),r.randrange(W);rr=r.choice([1,1,1,2]);val=r.uniform(.70,1.10);col=tuple(int(max(0,min(255,c*val))) for c in grit_color)
        d.ellipse((x,y,x+rr,y+rr*.75),fill=col)
    # Organic tiny blades and scattered leaf litter are part of material, not
    # gameplay objects. Each shape and ink line is procedurally drawn by hand.
    for j in range(110 if green else 74):
        x,y=r.randrange(W),r.randrange(W);ang=r.uniform(0,math.tau);L=r.uniform(4,13);w=r.uniform(1.0,3.1)
        dx,dy=math.cos(ang),math.sin(ang);sx,sy=-dy,dx
        if green:col=r.choice([(97,99,49),(141,120,57),(72,82,39),(127,108,54)])
        else:col=r.choice([(187,161,95),(151,124,75),(211,181,115),(169,136,81)])
        pts=[(x-dx*L*.5,y-dy*L*.5),(x+sx*w,y+sy*w),(x+dx*L*.5,y+dy*L*.5),(x-sx*w,y-sy*w)]
        for ox in [-W,0,W]:
            for oy in [-W,0,W]:d.polygon([(px+ox,py+oy) for px,py in pts],fill=col);d.line((x-dx*L*.42+ox,y-dy*L*.42+oy,x+dx*L*.42+ox,y+dy*L*.42+oy),fill=tuple(int(c*.80) for c in col),width=1)
    save(name,im)
earth('forest-bed',(66,75,43),(161,153,92),(108,111,73),True)
earth('savanna-bed',(163,132,80),(223,201,151),(193,169,115),False)
earth('temple-ground',(70,63,60),(138,121,107),(106,103,88),True)
# Weathered basalt flagstones, carefully staggered, chamfered and shaded.
# Tile edges align at repeats and use separately varied mortar/grain areas.
base=np.zeros((W,W,3),dtype=np.float32);base[:]=[53,48,44];base+=grit[...,None]*.6
im=Image.fromarray(np.uint8(np.clip(base,0,255)),'RGB');d=ImageDraw.Draw(im)
rows=6; ht=W/rows; count=5; wt=W/count
for row in range(-1,rows+1):
 y0=row*ht;offset=(row%2)*wt*.49
 for col in range(-1,count+1):
    x0=col*wt+offset;g=r.uniform(4,7);ch=r.uniform(5,12)
    poly=[(x0+g+ch,y0+g),(x0+wt-g-ch,y0+g+r.uniform(-2,2)),(x0+wt-g,y0+g+ch),(x0+wt-g,y0+ht-g-ch),(x0+wt-g-ch,y0+ht-g),(x0+g+ch,y0+ht-g),(x0+g,y0+ht-g-ch),(x0+g,y0+g+ch)]
    tint=r.choice([(119,108,100),(132,115,102),(111,103,97),(143,124,111),(105,103,99),(127,113,108)])
    d.polygon(poly,fill=tint);d.line(poly[:3],fill=tuple(int(c*1.19) for c in tint),width=2);d.line(poly[3:7],fill=tuple(int(c*.72) for c in tint),width=3)
    if r.random()<.55:
       xx=x0+wt*r.uniform(.2,.7);yy=y0+ht*r.uniform(.14,.7)
       d.line([(xx,yy),(xx+r.uniform(5,17),yy+10),(xx+r.uniform(8,22),yy+18),(xx+r.uniform(11,25),yy+29)],fill=tuple(int(c*.70) for c in tint),width=1)
a=np.asarray(im).astype(float);a+=((smooth_noise(22)-.5)*28+grit*.85)[...,None];m=np.clip((smooth_noise(15)-.60)*.65,0,.22);a=blend(a,[90,104,53],m);save('temple-paving',Image.fromarray(np.uint8(np.clip(a,0,255)),'RGB'))
