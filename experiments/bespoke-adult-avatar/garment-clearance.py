"""Geometry-only comparison of shoulder underskin clearance in an actual
saved Blender guest. A radial ray is a useful diagnostic, not a replacement
for real mobile/desktop raster checks; the intentional open neckline excluded.
"""
import bpy,json,sys,math
from mathutils import Vector
from mathutils.bvhtree import BVHTree
rig=next(o for o in bpy.data.objects if o.type=='ARMATURE');female='female' in rig.name;h=.963 if female else 1.
meshes=[o for o in bpy.data.objects if o.type=='MESH' and o.parent==rig and 'vk_slot' in o];verts=[];triangles=[]
for o in meshes:
 if o['vk_slot'] not in ('jacket','top'):continue
 o.data.calc_loop_triangles();offset=len(verts);verts.extend(v.co.copy() for v in o.data.vertices);triangles.extend(tuple(offset+i for i in t.vertices) for t in o.data.loop_triangles)
tree=BVHTree.FromPolygons(verts,triangles,all_triangles=True);n=covered=0;misses=[];clearance=[]
for o in meshes:
 if o['vk_slot']!='skin':continue
 for v in o.data.vertices:
  x,y,z=v.co;z0=z/h
  if z0<1.37 or z0>1.50 or abs(x)<.095:continue
  # Exclude neckline aperture/front centre; focus lateral covered shoulder.
  direction=Vector((x,y,0)).normalized()
  if direction.length<.1 or abs(direction.x)<.55:continue
  n+=1;hit,norm,idx,d=tree.ray_cast(v.co+direction*.0005,direction,.075)
  if hit is not None:covered+=1;clearance.append(d)
  else:misses.append([round(x,4),round(y,4),round(z,4)])
rec={'rig':rig.name,'coveredShoulderVertices':n,'raysHittingOutwardGarment':covered,'possibleOutsideGarment':n-covered,'coverageFraction':round(covered/max(1,n),4),'medianPositiveClearance':round(sorted(clearance)[len(clearance)//2],5) if clearance else None,'missSamples':misses[:10]};print('GARMENT CLEARANCE',json.dumps(rec),flush=True)
