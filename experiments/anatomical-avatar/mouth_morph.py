"""Head-local authored CC0 mouth corner and proportion deltas."""
import argparse,json
from pathlib import Path
from collections import defaultdict
p=argparse.ArgumentParser(description=__doc__);p.add_argument("base",type=Path);p.add_argument("targets",type=Path)
p.add_argument("--out",type=Path,default=Path(__file__).with_name("mouth.json"));a=p.parse_args()
v=[];head=set();group=""
for line in a.base.read_text().splitlines():
 s=line.split()
 if not s:continue
 if s[0]=="v":v.append(tuple(map(float,s[1:4])))
 elif s[0]=="g":group=s[1]
 elif s[0]=="f" and group=="body":
  ids=[int(x.split("/")[0])-1 for x in s[1:]]
  if all(v[k][1]>=5.85 for k in ids):head.update(ids)
logical={k:i for i,k in enumerate(sorted(head))}
def extract(items):
 delta=defaultdict(lambda:[0.,0.,0.])
 for name,w in items:
  for l in (a.targets/(name+".target")).read_text().splitlines():
   s=l.split()
   if s and s[0].isdigit():
    k=int(s[0])
    if k in logical:
     y=(v[k][1]-7.02)*.34;factor=.78 if y>.16 else 1.15 if y<-.04 else 1
     for j,scale in enumerate([.42,.34*factor,.34]):delta[k][j]+=w*float(s[j+1])*scale
 return [[logical[k],*[round(x,6) for x in d]]for k,d in sorted(delta.items())]
a.out.write_text(json.dumps({"proportions":extract([("mouth-scale-horiz-incr",.34),("mouth-lowerlip-volume-decr",.45),("mouth-upperlip-volume-decr",.45)]),"friendly":extract([("mouth-angles-up",1.0)]),"source":"https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data/targets/mouth","license":"CC0"},separators=(",",":")))
