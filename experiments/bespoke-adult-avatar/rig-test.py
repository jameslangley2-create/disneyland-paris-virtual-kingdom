"""Author reusable sample guest animation clips and test actual deformation.
Usage: blender -b input.blend -t 2 -P rig-test.py -- --out output-prefix
This private rig is an independent prototype, not an existing live wardrobe replacement.
"""
import argparse, math, sys, json
from pathlib import Path
from types import SimpleNamespace
sys.path.insert(0,str(Path(__file__).parent))
import bpy
from mathutils import Vector, Quaternion
from author import studio

p=argparse.ArgumentParser();p.add_argument('--out',required=True);p.add_argument('--render',action='store_true');p.add_argument('--samples',type=int,default=36);p.add_argument('--resolution',type=int,default=640);p.add_argument('--threads',type=int,default=2)
args=p.parse_args(sys.argv[sys.argv.index('--')+1:]);stem=Path(args.out);stem.parent.mkdir(parents=True,exist_ok=True)
rig=next(o for o in bpy.data.objects if o.type=='ARMATURE');meshes=[o for o in bpy.data.objects if o.type=='MESH' and o.parent==rig and 'vk_slot' in o];scene=bpy.context.scene;scene.render.fps=30

def clear():
    for pb in rig.pose.bones:
        pb.rotation_mode='QUATERNION';pb.rotation_quaternion=Quaternion((1,0,0,0));pb.location=(0,0,0);pb.scale=(1,1,1)
def rotate(name,axis,degrees):
    pb=rig.pose.bones[name];local=pb.bone.matrix_local.to_3x3().inverted()@Vector(axis);pb.rotation_quaternion=pb.rotation_quaternion@Quaternion(local.normalized(),math.radians(degrees))
def translate(name,xyz):
    pb=rig.pose.bones[name];pb.location=pb.bone.matrix_local.to_3x3().inverted()@Vector(xyz)
def pose(clip,t):
    clear();s=math.sin(2*math.pi*t);c=math.cos(2*math.pi*t)
    if clip=='Idle':
        translate('pelvis',(0,0,.003*math.sin(2*math.pi*t)));rotate('chest',(1,0,0),1.2*s);rotate('head',(0,1,0),1.4*math.sin(2*math.pi*t-.5))
        for side,n in [(-1,'.R'),(1,'.L')]:rotate('upper_arm'+n,(0,1,0),side*8);rotate('forearm'+n,(1,0,0),-4+1.6*s)
    elif clip=='Walk':
        translate('pelvis',(0,0,.012*(abs(c)-1)));rotate('pelvis',(0,0,1),4*s);rotate('chest',(0,0,1),-6*s);rotate('head',(0,0,1),2*s)
        for side,n in [(-1,'.R'),(1,'.L')]:
            phase=s*side;rotate('thigh'+n,(1,0,0),24*phase);rotate('thigh'+n,(0,1,0),side*4.3);rotate('shin'+n,(1,0,0),-33*max(0,c*side));rotate('foot'+n,(1,0,0),9*max(0,c*side)-5*phase)
            rotate('upper_arm'+n,(0,1,0),side*10);rotate('upper_arm'+n,(1,0,0),-21*phase);rotate('forearm'+n,(1,0,0),-9-8*max(0,phase))
    elif clip=='Wave':
        envelope=min(1,max(0,t*5),max(0,(1-t)*5));rotate('chest',(0,0,1),-5*envelope);rotate('head',(0,1,0),-3*envelope);rotate('head',(0,0,1),-7*envelope)
        rotate('upper_arm.R',(0,1,0),-8);rotate('forearm.R',(1,0,0),-5)
        rotate('clavicle.L',(0,1,0),-6*envelope);rotate('upper_arm.L',(0,1,0),-67*envelope);rotate('upper_arm.L',(1,0,0),-12*envelope);rotate('forearm.L',(0,1,0),-66*envelope);rotate('hand.L',(0,1,0),14*envelope*math.sin(t*math.pi*13))
    if clip!='Wave':
        for side,n in [(-1,'.R'),(1,'.L')]:
            for finger in ['index','middle','ring','little']:
                rotate(finger+n+'.01',(1,0,0),-3.0);rotate(finger+n+'.02',(1,0,0),-4.5)
    bpy.context.view_layer.update()

# Exact edge stretch metrics evaluated on actual skinned meshes, not only
# skeleton transforms. Disconnected pre-existing garment detail is counted too.
def positions(o):
    ob=o.evaluated_get(bpy.context.evaluated_depsgraph_get());mesh=ob.to_mesh();points=[(ob.matrix_world@v.co).copy() for v in mesh.vertices];ob.to_mesh_clear();return points
clear();bpy.context.view_layer.update();rest={o.name:positions(o) for o in meshes}

def geometry_metrics():
    reports={};biggest=0
    for o in meshes:
        pts=positions(o);before=rest[o.name];assert len(pts)==len(before);d=max((a-b).length for a,b in zip(pts,before));biggest=max(biggest,d)
        ratios=[]
        for e in o.data.edges:
            i,j=e.vertices;old=(before[i]-before[j]).length
            if old>.0015:ratios.append((pts[i]-pts[j]).length/old)
        ratios.sort();p99=ratios[min(len(ratios)-1,round(.99*(len(ratios)-1)))] if ratios else 1
        slot=o['vk_slot'];r=reports.setdefault(slot,{'maxDisplacement':0.,'edgeRatioP99':1.,'edgeRatioMax':1.});r['maxDisplacement']=max(r['maxDisplacement'],d);r['edgeRatioP99']=max(r['edgeRatioP99'],p99);r['edgeRatioMax']=max(r['edgeRatioMax'],max(ratios,default=1))
    if biggest<.003:raise RuntimeError('Pose did not deform actual skin')
    return reports

report={'rig':rig.name,'bones':len(rig.data.bones),'meshes':len(meshes),'clips':{}}
if rig.animation_data:rig.animation_data_clear()
for clip,count in [('Idle',91),('Walk',37),('Wave',97)]:
    sampleTimes=[i/(count-1) for i in range(0,count,3)]
    for frame,t in enumerate(sampleTimes):
        actual=1+3*frame;scene.frame_set(actual);pose(clip,t)
        for pb in rig.pose.bones:
            pb.keyframe_insert(data_path='rotation_quaternion',frame=actual,group=pb.name)
            pb.keyframe_insert(data_path='location',frame=actual,group=pb.name)
    action=rig.animation_data.action;action.name='VK '+clip;rig.animation_data.action=None;track=rig.animation_data.nla_tracks.new();track.name='VK '+clip;strip=track.strips.new('VK '+clip,1,action);strip.name='VK '+clip;track.mute=True
    scene.frame_set(1);worst={};times=[.12,.25,.38,.50,.62,.75,.88]
    for t in times:
        pose(clip,t);rec=geometry_metrics()
        for slot,fields in rec.items():
            dest=worst.setdefault(slot,{k:0. for k in fields})
            for k,v in fields.items():dest[k]=max(dest[k],v)
    report['clips'][clip]={'frames':count,'seconds':(count-1)/30,'sampleTimes':times,'deformation':worst}
    # Reject dramatic deformation defects (e.g. the earlier 28x crotch
    # discontinuity) rather than calling a skeleton export a working rig.
    for slot,fields in worst.items():
        if fields['edgeRatioP99']>1.9 or fields['edgeRatioMax']>9:raise RuntimeError(f'{clip} excessive edge stretching {slot}: {fields}')
# Export all NLA tracks as separate GLTF animations and rest poses.
for track in rig.animation_data.nla_tracks:track.mute=False
clear();scene.frame_set(0);bpy.ops.object.select_all(action='DESELECT');rig.select_set(True);bpy.context.view_layer.objects.active=rig
for o in meshes:o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(stem)+'.glb',export_format='GLB',use_selection=True,export_apply=False,export_yup=True,export_extras=True,export_normals=True,export_materials='EXPORT',export_vertex_color='MATERIAL',export_animations=True,export_animation_mode='NLA_TRACKS',export_force_sampling=True)
for track in rig.animation_data.nla_tracks:track.mute=True
scene.frame_set(1);clear();bpy.context.view_layer.update();bpy.ops.wm.save_as_mainfile(filepath=str(stem)+'.blend',compress=True)
Path(str(stem)+'-rig-test.json').write_text(json.dumps(report,indent=2));print('RIG QA',json.dumps(report),flush=True)
if args.render:
    scene,cam=studio(SimpleNamespace(engine='cycles',samples=args.samples,threads=args.threads,resolution=args.resolution));target=Vector((0,0,.97));cam.data.ortho_scale=2.05;cam.location=target+Vector((2.4,-4.5,.14));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
    for clip in ['Walk','Wave']:
        pose(clip,.33);scene.render.filepath=str(stem)+'-'+clip.lower()+'.png';bpy.ops.render.render(write_still=True)
