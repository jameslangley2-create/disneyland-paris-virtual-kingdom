"""Experimental bilateral lid closure from official CC0 eye-height morphs."""
from pathlib import Path
import argparse,json
from collections import defaultdict
p=argparse.ArgumentParser(description=__doc__)
p.add_argument("source",type=Path);p.add_argument("targets",type=Path);p.add_argument("--out",type=Path,default=Path(__file__).with_name("blink.json"))
a=p.parse_args();v=[];head=set();group=""
for line in a.source.read_text().splitlines():
 s=line.split()
 if not s:continue
 if s[0]=="v":v.append(tuple(map(float,s[1:4])))
 elif s[0]=="g":group=s[1]
 elif s[0]=="f" and group=="body":
  ids=[int(x.split("/")[0])-1 for x in s[1:]]
  if all(v[k][1]>=5.85 for k in ids):head.update(ids)
delta=defaultdict(lambda:[0.,0.,0.])
for side in ("l","r"):
 for region in (1,2,3):
  for line in (a.targets/f"{side}-eye-height{region}-decr.target").read_text().splitlines():
   s=line.split()
   if s and s[0].isdigit():
    k=int(s[0])
    if k in head:
     for j in range(3):delta[k][j]+=float(s[j+1])
ids=sorted(head);remap={k:i for i,k in enumerate(ids)}
def fade(k):
 y=(v[k][1]-7.02)*.34
 t=max(0,min(1,(.146-y)/.035))
 return t*t*(3-2*t)
a.out.write_text(json.dumps({"deltas":[[remap[k],round(d[0]*.42*3.7*fade(k),6),round(d[1]*.34*3.7*fade(k),6),round(d[2]*.34*3.7*fade(k),6)]for k,d in sorted(delta.items()) if fade(k)>0],"source":"https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data/targets/eyes","license":"CC0"},separators=(",",":")))
