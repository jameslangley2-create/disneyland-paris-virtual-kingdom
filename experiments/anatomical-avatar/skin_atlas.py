"""Extract a head-only UV atlas and neutral colour-detail map from a CC0 skin texture.

Usage: python skin_atlas.py base.obj Young_Female_Hairless.png
Pillow and NumPy are used offline, not by the game. Only head-face UV pixels,
with a narrow mip padding, are retained. The original full-body atlas is
not distributed.
"""
from pathlib import Path
import argparse,json,math
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
p=argparse.ArgumentParser(description=__doc__)
p.add_argument("source",type=Path);p.add_argument("skin",type=Path)
p.add_argument("--out",type=Path,default=Path(__file__).parent)
a=p.parse_args()
v=[];uv=[];faces=[];group=""
for line in a.source.read_text().splitlines():
 s=line.split()
 if not s:continue
 if s[0]=="v":v.append(tuple(map(float,s[1:4])))
 elif s[0]=="vt":uv.append(tuple(map(float,s[1:3])))
 elif s[0]=="g":group=s[1]
 elif s[0]=="f" and group=="body":
  f=[tuple(int(x)-1 for x in q.split("/")[:2])for q in s[1:]]
  if all(v[i][1]>=5.85 for i,j in f):faces.append(f)
ids=sorted({i for f in faces for i,j in f});logical={i:k for k,i in enumerate(ids)}
mapped={};sourceIndex=[];uvs=[];tri=[]
for face in faces:
 idx=[]
 for i,j in face:
  key=(i,j)
  if key not in mapped:
   mapped[key]=len(sourceIndex);sourceIndex.append(logical[i]);uvs.extend(uv[j])
  idx.append(mapped[key])
 for j in range(1,len(idx)-1):tri.extend([idx[0],idx[j+1],idx[j]])
(a.out/"skin-uv.json").write_text(json.dumps({"sourceIndex":sourceIndex,"uvs":uvs,"indices":tri},separators=(",",":")))
# Sample actual cheek vertices to establish a neutral colour reference.
source=Image.open(a.skin).convert("RGB");orig=np.asarray(source,dtype=np.float32);h,w=orig.shape[:2]
cheek=[]
for i,j in mapped:
 x,y,z=v[i];local=(x*.42,(y-7.02)*.34,(z-.65)*.34)
 if .15<abs(local[0])<.24 and -.105<local[1]<.025 and local[2]>.20:
  u,t=uv[j];cheek.append(orig[min(h-1,int((1-t)*h)),min(w-1,int(u*w))])
reference=np.median(cheek,axis=0)
print("UV vertices",len(sourceIndex),"neutral reference",reference)
size=2048
mask=Image.new("L",(size,size));draw=ImageDraw.Draw(mask)
for f in faces:draw.polygon([(uv[j][0]*size,(1-uv[j][1])*size)for _,j in f],fill=255)
mask=mask.filter(ImageFilter.MaxFilter(9))
rgb=np.asarray(source.resize((size,size),Image.Resampling.LANCZOS),dtype=np.float32)
ratio=rgb/np.maximum(reference,1)
luma=np.sum(ratio*np.array([.2126,.7152,.0722]),axis=2,keepdims=True)
ratio=.48*ratio+.52*luma
# Colour relative to cheek reference, preserving real pores and natural
# variation while allowing the selected wardrobe skin palette to tint it.
neutral=np.clip(.93+.88*(ratio-1),.24,1)
detail=Image.fromarray(np.uint8(neutral*255),"RGB")
blank=Image.new("RGB",(size,size),(240,240,240))
Image.composite(detail,blank,mask).save(a.out/"skin-detail.webp",quality=88,method=6)
# Subtle height detail from high-frequency luminance, not a displacement of
# facial geometry. Keep its strength separately controllable at runtime.
grey=detail.convert("L");height=np.asarray(grey,dtype=np.float32)-np.asarray(grey.filter(ImageFilter.GaussianBlur(1.5)),dtype=np.float32)
dy,dx=np.gradient(height/255.0);nx=-dx*3.6;ny=dy*3.6;nz=np.ones_like(nx)
length=np.sqrt(nx*nx+ny*ny+nz*nz);norm=np.stack([nx/length,ny/length,nz/length],axis=2)
normal=Image.fromarray(np.uint8(np.clip((norm*.5+.5)*255,0,255)),"RGB")
Image.composite(normal,Image.new("RGB",(size,size),(128,128,255)),mask).save(a.out/"skin-normal.webp",quality=88,method=6)
