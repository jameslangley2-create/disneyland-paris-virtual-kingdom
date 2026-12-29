"""Extract head-only gender morph from six official CC0 MakeHuman targets.

Usage: python gender_morph.py base.obj directory-containing-six-targets
Targets: african/asian/caucasian-{female,male}-young.target.
The six targets are averaged without linking gender to a skin colour.
Head-joint translation is removed; the result is a local shape differential.
"""
import argparse, json, math
from pathlib import Path
from collections import defaultdict
p=argparse.ArgumentParser(description=__doc__)
p.add_argument("source",type=Path);p.add_argument("targets",type=Path)
p.add_argument("--out",type=Path,default=Path(__file__).with_name("gender.json"))
a=p.parse_args()
verts=[];groups=defaultdict(set);head=set();group=""
for line in a.source.read_text().splitlines():
    s=line.split()
    if not s:continue
    if s[0]=="v":verts.append(tuple(float(x) for x in s[1:4]))
    elif s[0]=="g":group=s[1]
    elif s[0]=="f":
        ids=[int(x.split("/")[0])-1 for x in s[1:]]
        groups[group].update(ids)
        if group=="body" and all(verts[k][1]>=5.85 for k in ids):head.update(ids)
delta=[[0.,0.,0.] for _ in verts]
for ancestry in ("african","asian","caucasian"):
    for gender,sign in (("female",1),("male",-1)):
        file=a.targets/f"{ancestry}-{gender}-young.target"
        for line in file.read_text().splitlines():
            s=line.split()
            if s and s[0].isdigit():
                for j in range(3):delta[int(s[0])][j]+=sign*float(s[j+1])/3
def average(ids):return [sum(delta[i][j] for i in ids)/len(ids) for j in range(3)]
center=average(groups["joint-head"])
def transform(d,y):
    # Match crop_head.py's head-local coordinate system and vertical scale.
    local_y=(y-7.02)*.34;factor=.78 if local_y>.16 else 1.15 if local_y<-.04 else 1
    return [round((d[0]-center[0])*.42,5),round((d[1]-center[1])*.34*factor,5),round((d[2]-center[2])*.34,5)]
result={"positions":[c for i in sorted(head) for c in transform(delta[i],verts[i][1])],
 "eyes":[transform(average(groups[k]),7.28415) for k in ("helper-r-eye","helper-l-eye")],
 "license":"CC0; averaged official MakeHuman young adult macrodetails assets, head-only local differential",
 "source":"https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data/targets/macrodetails"}
a.out.write_text(json.dumps(result,separators=(",",":")))
