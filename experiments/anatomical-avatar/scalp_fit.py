"""Fit a short cropped hairstyle to the anatomical head using ray/triangle intersections."""
from pathlib import Path
import json, math, numpy as np
root=Path(__file__).parent
data=json.loads((root/"head.json").read_text())
p=np.array(data["positions"]).reshape(-1,3)
tri=np.array(data["indices"]).reshape(-1,3)
v0=p[tri[:,0]];e1=p[tri[:,1]]-v0;e2=p[tri[:,2]]-v0
origin=np.array([0,.04,-.035]);s=origin-v0
cols=80;rows=34
samples=[];uv=[];indices=[];colors=[]
for j in range(rows+1):
    t=j/rows
    for i in range(cols+1):
        a=i/cols*2*math.pi;front=math.sin(a)
        # Sweep gently back into the temple above the ear; lower nape at back.
        edge=(.39+.22*front**.65+.025*math.cos(a)*front if front>=0 else .39-.60*(-front)**.75)
        edge += .013*math.sin(a*17)+.008*math.sin(a*31)
        elevate=edge+(math.pi/2-.0005-edge)*t
        d=np.array([math.cos(elevate)*math.cos(a),math.sin(elevate),math.cos(elevate)*math.sin(a)])
        h=np.cross(d,e2);det=np.einsum("ij,ij->i",e1,h)
        inv=np.divide(1,det,out=np.zeros_like(det),where=np.abs(det)>1e-9)
        u=np.einsum("ij,ij->i",s,h)*inv;q=np.cross(s,e1)
        v=np.dot(q,d)*inv;dist=np.einsum("ij,ij->i",e2,q)*inv
        good=(np.abs(det)>1e-9)&(u>=-1e-6)&(v>=-1e-6)&(u+v<=1+1e-6)&(dist>0)
        k=int(np.argmax(np.where(good,dist,-1)))
        if not good[k]:raise ValueError((j,i))
        lift=.002+.017*math.sin(math.pi*min(1,t*1.04))**.7+.011*t
        samples.append([*map(int,tri[k]),round(1-u[k]-v[k],6),round(u[k],6),round(v[k],6),*[round(x*lift,6) for x in d]])
        uv.extend([i/cols,j/rows])
        tone=.91+.025*math.sin(a*31+.9*t)+.018*math.sin(a*53-2*t)+.04*t
        colors.extend([tone,tone,tone,1])
        if i and j:
            a0=(j-1)*(cols+1)+i-1;b=a0+1;c=a0+cols+1
            indices.extend([a0,b,c,b,c+1,c])
(root/"scalp.json").write_text(json.dumps({"samples":samples,"uvs":uv,"indices":indices,"colors":[round(x,4) for x in colors]},separators=(",",":")))
