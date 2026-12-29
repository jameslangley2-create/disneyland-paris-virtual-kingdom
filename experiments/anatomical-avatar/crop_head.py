"""Isolated head-only prototype from MakeHuman CC0 base.obj; no body data exported."""
import json, math, argparse
from collections import defaultdict
from pathlib import Path
parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('source',type=Path);parser.add_argument('--out',type=Path,default=Path(__file__).with_name('head.json'));args=parser.parse_args()
verts=[]; body=[]; group=''
for line in args.source.read_text().splitlines():
    s=line.split()
    if not s: continue
    if s[0]=='v': verts.append(tuple(float(x) for x in s[1:4]))
    elif s[0]=='g': group=s[1]
    elif s[0]=='f' and group=='body':
        ids=[int(x.split('/')[0])-1 for x in s[1:]]
        # crop below neck; exclude shoulder/body and helper meshes
        if all(verts[k][1]>=5.85 for k in ids):body.append(ids)
ids=sorted(set(k for f in body for k in f)); remap={k:i for i,k in enumerate(ids)}
# preserve authored relative anatomy; fit our existing head-sized rig units
def position(v):
    y=(v[1]-7.02)*.34
    if y>.16: y=.16+(y-.16)*.78
    if y<-.04:y=-.04+(y+.04)*1.15
    return [v[0]*.42,y,(v[2]-.65)*.34]
pos=[c for k in ids for c in position(verts[k])]
tri=[]
for f in body:
    for j in range(1,len(f)-1):tri.extend([remap[f[0]],remap[f[j+1]],remap[f[j]]])
args.out.write_text(json.dumps({'positions':pos,'indices':tri,'license':'CC0 MakeHuman base mesh, Sept 2020','source':'https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj'},separators=(',',':')))
print(len(ids),len(tri)//3)
