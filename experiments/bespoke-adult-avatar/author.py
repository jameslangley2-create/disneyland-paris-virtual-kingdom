"""Build separately authored, rigged sample guests and export private models.
Usage:
 blender -b -t 4 -P experiments/bespoke-adult-avatar/author.py -- --out /tmp/vk-adult --gender male --lod desktop --render front,threequarter
Model is a private prototype. No integration with existing wardrobe yet."""
import bpy, os, sys, math, argparse, json, time
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from geometry import *
from body import Body
from head import Portrait

def parse():
    p=argparse.ArgumentParser()
    p.add_argument('--out',required=True);p.add_argument('--gender',choices=['male','female','both'],default='both')
    p.add_argument('--lod',choices=['desktop','mobile','crowd','both','all'],default='desktop')
    p.add_argument('--render',default='front,threequarter');p.add_argument('--samples',type=int,default=28)
    p.add_argument('--resolution',type=int,default=760);p.add_argument('--threads',type=int,default=4)
    p.add_argument('--engine',choices=['cycles','eevee'],default='cycles');p.add_argument('--no-blend',action='store_true');p.add_argument('--raw-high',action='store_true');p.add_argument('--relaxed',action='store_true')
    return p.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
def reset():
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    for coll in list(bpy.data.collections):
        if coll.name!='Collection':bpy.data.collections.remove(coll)
    for datablocks in (bpy.data.meshes,bpy.data.armatures,bpy.data.materials,bpy.data.curves,bpy.data.images,bpy.data.cameras,bpy.data.lights):
        for block in list(datablocks):
            if block.users==0:datablocks.remove(block)
def stats(a):
    vs=tris=groups=0;slots={};rig=a.arm
    for o in a.meshes:
        data=o.data;data.calc_loop_triangles();n=len(data.vertices);t=len(data.loop_triangles);vs+=n;tris+=t;groups+=len(o.vertex_groups)
        slot=o['vk_slot'];rec=slots.setdefault(slot,{'meshes':0,'vertices':0,'triangles':0});rec['meshes']+=1;rec['vertices']+=n;rec['triangles']+=t
        for v in data.vertices:
            total=sum(x.weight for x in v.groups)
            if abs(total-1)>0.015:raise ValueError(f'Unbound or unnormalized mesh vertex {o.name} {v.index} {total}')
    return {'gender':a.gender,'lod':a.lod,'vertices':vs,'triangles':tris,'skinnedMeshes':len(a.meshes),'bones':len(rig.data.bones),'slots':slots}
def validate_protected_soles(a):
    """Actual post-LOD topology regression: two intact, closed, substantial
    sole components before physical-material batching; no floating scraps."""
    obs=[o for o in a.meshes if o['vk_slot']=='shoes' and 'solid continuous dark tread sole' in o.data.materials[0].name]
    if len(obs)!=1:raise RuntimeError('Expected one protected two-sole batch')
    m=obs[0].data;edge_counts={};adj=[set() for _ in m.vertices]
    for poly in m.polygons:
        ids=list(poly.vertices)
        for i,x in enumerate(ids):
            y=ids[(i+1)%len(ids)];key=tuple(sorted((x,y)));edge_counts[key]=edge_counts.get(key,0)+1;adj[x].add(y);adj[y].add(x)
    if any(v!=2 for v in edge_counts.values()):raise RuntimeError('Protected outsole is not a closed two-manifold')
    seen=set();components=[]
    for i in range(len(m.vertices)):
        if i in seen:continue
        group=[];todo=[i];seen.add(i)
        while todo:
            v=todo.pop();group.append(v)
            for w in adj[v]:
                if w not in seen:seen.add(w);todo.append(w)
        coordinates=[m.vertices[j].co for j in group];z0=min(p.z for p in coordinates);z1=max(p.z for p in coordinates);components.append({'vertices':len(group),'minZ':round(z0,5),'maxZ':round(z1,5),'height':round(z1-z0,5)})
    if len(components)!=2 or any(c['vertices']<55 or c['height']<.026 or c['minZ']<-.001 for c in components):raise RuntimeError('Collapsed/detached protected outsole component '+str(components))
    return {'closedManifold':True,'components':components,'edgeCount':len(edge_counts)}
def select_avatar(a):
    bpy.ops.object.select_all(action='DESELECT')
    a.arm.select_set(True);bpy.context.view_layer.objects.active=a.arm
    for o in a.meshes:o.select_set(True)
def export(a,path):
    select_avatar(a)
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',use_selection=True,export_apply=False,export_yup=True,export_extras=True,export_normals=True,export_materials='EXPORT',export_vertex_color='MATERIAL',export_animations=False)
    bpy.ops.object.select_all(action='DESELECT')
def add_floor():
    bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.001))
    p=bpy.context.object;p.name='studio seamless floor';m=mat('matte light neutral studio','#E9E6E1',.80);principled=m.node_tree.nodes.get('Principled BSDF');principled.inputs['Emission Color'].default_value=rgba('#D5D2CB');principled.inputs['Emission Strength'].default_value=.43;p.data.materials.append(m);return p
def studio(args):
    scene=bpy.context.scene;scene.render.engine='CYCLES' if args.engine=='cycles' else 'BLENDER_EEVEE_NEXT'
    if args.engine=='cycles':
        scene.cycles.device='CPU';scene.cycles.samples=args.samples;scene.cycles.use_denoising=False;scene.cycles.max_bounces=6;scene.cycles.diffuse_bounces=3;scene.cycles.glossy_bounces=3
        scene.render.threads_mode='FIXED';scene.render.threads=args.threads
    scene.render.resolution_x=args.resolution;scene.render.resolution_y=round(args.resolution*1.18);scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG';scene.render.film_transparent=False
    scene.world.color=(.65,.65,.65);scene.world.use_nodes=True;bg=scene.world.node_tree.nodes.get('Background');bg.inputs['Color'].default_value=(.78,.81,.85,1);bg.inputs['Strength'].default_value=.35
    scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast';scene.view_settings.exposure=-.05
    add_floor()
    def area(name,location,power,size,color,target=(0,0,1)):
        d=bpy.data.lights.new(name,'AREA');d.energy=power;d.shape='DISK';d.size=size;d.color=color
        o=bpy.data.objects.new(name,d);scene.collection.objects.link(o);o.location=location;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler();return o
    area('key softbox',(-3.0,-4.0,4.6),380,2.8,(1,.92,.82))
    area('fill softbox',(3.5,-2.5,2.4),190,3.3,(.87,.95,1))
    area('warm hair rim',(1.6,2.5,4.0),340,2.5,(1,.89,.80))
    area('front bounced light',(0,-4,.9),42,3.0,(1,.95,.88))
    camData=bpy.data.cameras.new('portrait camera');camData.type='ORTHO';cam=bpy.data.objects.new('portrait camera',camData);scene.collection.objects.link(cam);scene.camera=cam
    return scene,cam
def render(a,args,stem):
    if not args.render:return
    scene,cam=studio(args)
    views={'front':0,'side':math.pi/2,'rear':math.pi,'threequarter':math.radians(35),'threequarter-other':math.radians(-35)}
    for name in args.render.split(','):
        if not name:continue
        angle=views.get(name,math.radians(35))
        close=name.startswith('head');hand=name.startswith('hand');shoe=name.startswith('shoe')
        if close:angle=0 if name=='head-front' else math.pi/2 if name=='head-side' else math.radians(35)
        if close:
            target=Vector((0,-.004,1.675*(.963 if a.gender=='female' else 1)+.012));radius=2.3;cam.data.ortho_scale=.46;rise=.025
        elif hand:
            rig=next(o for o in bpy.data.objects if o.type=='ARMATURE');pb=rig.pose.bones['hand.L'];direction=(pb.tail-pb.head).normalized();target=rig.matrix_world@(pb.head+direction*.098);angle=0 if name=='hand-front' else math.pi/2;radius=1.8;cam.data.ortho_scale=.25;rise=.008
        elif shoe:
            target=Vector((.162,-.025,.075));angle=math.pi/2 if name=='shoe-side' else math.radians(30);radius=1.6;cam.data.ortho_scale=.34;rise=.060
        else:
            target=Vector((0,0,.94));radius=5;cam.data.ortho_scale=2.10;rise=.22
        cam.location=target+Vector((radius*sin(angle),-radius*cos(angle),rise));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath=str(stem)+'-'+name+'.png';bpy.ops.render.render(write_still=True)
        print('RENDER',scene.render.filepath,flush=True)
def make(args,gender,lod):
    reset();start=time.time();a=Author(gender,lod);body=Body(a);body.build();Portrait(a,body.head_z).head()
    print('AUTHORED',gender,lod,len(a.meshes),'components',flush=True);a.combine();raw=stats(a);
    if not args.raw_high:a.optimize()
    soleProof=validate_protected_soles(a)
    a.palette(body.head_z);a.combine_physical();contact=a.bake_contact_tones();a.runtime_fabric();a.runtime_hair(body.head_z);a.runtime_skin(body.head_z);repaired=[]
    for mesh in a.meshes:
        if mesh.data.validate(verbose=False,clean_customdata=False):repaired.append(mesh.name);mesh.data.update()
    record=stats(a);record['meshRepairs']=repaired;record['contactToneBake']=contact;record['solidSoleProof']=soleProof;record['rawTriangles']=raw['triangles'];record['seconds']=round(time.time()-start,2)
    out=Path(args.out);out.mkdir(parents=True,exist_ok=True);stem=out/(gender+'-'+lod)
    export(a,Path(str(stem)+'.glb'));(Path(str(stem)+'-metrics.json')).write_text(json.dumps(record,indent=2))
    if not args.no_blend:bpy.ops.wm.save_as_mainfile(filepath=str(stem)+'.blend',compress=True)
    print('ASSET',json.dumps(record),flush=True)
    render(a,args,stem)
def main():
    args=parse()
    for gender in (['male','female'] if args.gender=='both' else [args.gender]):
        for lod in (['desktop','mobile','crowd'] if args.lod=='all' else ['desktop','mobile'] if args.lod=='both' else [args.lod]):make(args,gender,lod)
if __name__=='__main__':main()
