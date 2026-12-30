import bpy,math,json
from collections import defaultdict
from mathutils import Vector
body=next(x for x in bpy.data.objects if x.name.startswith('Male base'))
v=body.data.vertices
edges=[((v[e.vertices[0]].co-v[e.vertices[1]].co).length,e.vertices[:]) for e in body.data.edges]
long=sorted(edges,reverse=True)[:10]
print('Base body',len(v),'verts',len(body.data.polygons),'faces')
print('Longest edges',[(round(x,4),[tuple(round(float(a),3) for a in v[i].co) for i in ids]) for x,ids in long])
hand_edges=[x for x,ids in edges if all(abs(v[i].co.x)>.70 for i in ids)]
print('Hand edge max',max(hand_edges))
assert max(hand_edges)<.055,'stretched wrist/hand edge'
for obj in bpy.data.objects:
 if obj.type=='MESH':
  assert all(math.isfinite(float(c)) for v in obj.data.vertices for c in v.co),obj.name
  print(obj.name,len(obj.data.vertices),len(obj.data.polygons))
deps=bpy.context.evaluated_depsgraph_get();b=body.evaluated_get(deps);m=b.to_mesh()
print('Subdivided sculpture',len(m.vertices),len(m.polygons))
b.to_mesh_clear()
print('PASS finite mesh coordinates, no stretched wrists, editable sculpt')
