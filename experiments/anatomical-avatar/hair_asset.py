"""Fit official CC0 MakeHuman hair to the same logical head as crop_head.py."""
from pathlib import Path
import argparse,json
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
p=argparse.ArgumentParser(description=__doc__);p.add_argument("base",type=Path);p.add_argument("hair",type=Path)
p.add_argument("--out",type=Path,default=Path(__file__).parent);a=p.parse_args()
base=[];head=set();group=""
for l in a.base.read_text().splitlines():
 s=l.split()
 if not s:continue
 if s[0]=="v":base.append(tuple(map(float,s[1:4])))
 elif s[0]=="g":group=s[1]
 elif s[0]=="f" and group=="body":
  ids=[int(x.split("/")[0])-1 for x in s[1:]]
  if all(base[k][1]>=5.85 for k in ids):head.update(ids)
base=np.asarray(base);logical={k:i for i,k in enumerate(sorted(head))}
source=a.hair;name=source.stem
vcount=0;uv=[];faces=[]
for l in source.with_suffix(".obj").read_text().splitlines():
 s=l.split()
 if not s:continue
 if s[0]=="v":vcount+=1
 elif s[0]=="vt":uv.append(tuple(map(float,s[1:3])))
 elif s[0]=="f":faces.append([tuple(int(x)-1 for x in q.split("/")[:2])for q in s[1:]])
scale=np.ones(3);fitted=[];refs=[];reading=False
def local(v):
 x,y,z=v;y=(y-7.02)*.34
 if y>.16:y=.16+(y-.16)*.78
 if y<-.04:y=-.04+(y+.04)*1.15
 return [round(x*.42,5),round(y,5),round((z-.65)*.34,5)]
for l in source.with_suffix(".mhclo").read_text().splitlines():
 s=l.split()
 if not s:continue
 if s[0] in ("x_scale","y_scale","z_scale"):
  j="xyz".index(s[0][0]);scale[j]=abs(base[int(s[1]),j]-base[int(s[2]),j])/float(s[3])
 elif s[0]=="verts":reading=True
 elif reading and len(s)==9:
  ids=list(map(int,s[:3]));w=np.array(list(map(float,s[3:6])));off=np.array(list(map(float,s[6:])))
  fitted.append(local(np.sum(base[ids]*w[:,None],axis=0)+off*scale));refs.append([*[logical.get(k,-1) for k in ids],*w.tolist()])
 elif reading and len(s)==1 and s[0].isdigit():
  k=int(s[0]);fitted.append(local(base[k]));refs.append([logical.get(k,-1)]*3+[1,0,0])
assert len(fitted)==vcount
mapped={};positions=[];uvs=[];indices=[];anchors=[]
for f in faces:
 ids=[]
 for k,j in f:
  key=(k,j)
  if key not in mapped:
   mapped[key]=len(anchors);positions.extend(fitted[k]);uvs.extend(uv[j]);anchors.append(refs[k])
  ids.append(mapped[key])
 for j in range(1,len(ids)-1):indices.extend([ids[0],ids[j+1],ids[j]])
(a.out/f"hair-{name}.json").write_text(json.dumps({"positions":positions,"indices":indices,"uvs":uvs,"anchors":anchors,"license":"CC0 MakeHuman system asset","name":name},separators=(",",":")))
texture=source.with_name(name+"_diffuse.png")
if not texture.exists():texture=source.with_suffix(".png")
im=Image.open(texture).convert("RGBA");size=min(1024,*im.size);im=im.resize((size,size),Image.Resampling.LANCZOS)
p=np.asarray(im,dtype=np.float32);lum=np.sum(p[:,:,:3]*np.array([.2126,.7152,.0722]),axis=2);ref=np.percentile(lum[p[:,:,3]>200],86)
gray=np.uint8(np.clip(.88*lum/max(1,ref),.1,1)*255)
out=np.stack([gray,gray,gray,p[:,:,3].astype(np.uint8)],axis=2)
Image.fromarray(out,"RGBA").save(a.out/f"hair-{name}.webp",quality=90,method=6)
normal=source.with_name(name+"_normal.png")
if normal.exists():Image.open(normal).convert("RGB").resize((size,size),Image.Resampling.LANCZOS).save(a.out/f"hair-{name}-normal.webp",quality=86,method=6)
print(name,len(anchors),len(indices)//3)
