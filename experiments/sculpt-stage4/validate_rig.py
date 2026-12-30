import bpy,math,json,numpy as np
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parent
sc=bpy.context.scene;rig=bpy.data.objects['VK Avatar Rig'];body=next(o for o in bpy.data.objects if o.name.startswith('Male base'))
assert len(rig.data.bones)==61
for ob in bpy.data.objects:
 if ob.type!='MESH':continue
 assert any(m.type=='ARMATURE' and m.object==rig for m in ob.modifiers),ob.name
 for v in ob.data.vertices:
  assert 1<=len(v.groups)<=4 and abs(sum(x.weight for x in v.groups)-1)<.0001,(ob.name,v.index)
print('PASS all mesh weights normalized and capped at four',flush=True)
orig=np.array([tuple(v.co) for v in body.data.vertices]);edges=np.array([e.vertices[:] for e in body.data.edges]);baseline=np.linalg.norm(orig[edges[:,1]]-orig[edges[:,0]],axis=1)
sub=next(m for m in body.modifiers if m.type=='SUBSURF');sub.show_viewport=False
def coords():
 bpy.context.view_layer.update();o=body.evaluated_get(bpy.context.evaluated_depsgraph_get());me=o.to_mesh();a=np.array([tuple(v.co) for v in me.vertices]);o.to_mesh_clear();return a
rig.animation_data.action=None;sc.frame_set(1)
rest=coords();print('rest error',np.linalg.norm(rest-orig,axis=1).max(),flush=True)
assert np.linalg.norm(rest-orig,axis=1).max()<.0001
metrics={}
for name in ['Idle','Walk','Run','Wave','Sit','Jump','Dance','Pose']:
 act=bpy.data.actions[name];rig.animation_data.action=act
 values=[]
 for frame in range(1,int(act.frame_range[1])+1,4):
  sc.frame_set(frame);a=coords();assert np.isfinite(a).all(),(name,frame)
  lengths=np.linalg.norm(a[edges[:,1]]-a[edges[:,0]],axis=1)
  ratio=lengths/np.maximum(baseline,1e-6)
  p=np.percentile(ratio,[95,99,99.9,100])
  hand=np.max(lengths[(np.abs(orig[edges[:,0],0])>.72)&(np.abs(orig[edges[:,1],0])>.72)])
  values.append([int(frame),*map(float,p),float(hand)])
 metrics[name]=values
 print(name,'maximum 95/99/99.9/max ratio and hand edge',np.max(np.array(values)[:,1:],axis=0),flush=True)
 assert max(v[-1] for v in values)<.085,name
 assert max(v[2] for v in values)<3.0,name
(ROOT/'rig-validation.json').write_text(json.dumps(metrics,indent=2))
print('PASS eight actual animated mesh deformation sweeps',flush=True)
