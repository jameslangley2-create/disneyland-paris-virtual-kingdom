"""Bake the original Virtual Kingdom authored hairstyle volumes in Blender 4.3.
Usage:
  blender --background --python models/guest/portrait-bake.py -- source_dir out_dir [styles...]
The source JSON comes from the procedural portrait mesh editor's closed
volumes (bakeSource=True) in bind-space metre coordinates.  The result is
a fused sculpt, not a screenshot/photogrammetry or downloaded asset.
"""
import bpy, bmesh, json, math, sys
from mathutils import Vector, kdtree
from pathlib import Path

args=sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
if len(args)<2:
    raise SystemExit("source and output directory required")
source,out=Path(args[0]),Path(args[1]);out.mkdir(parents=True,exist_ok=True)
styles=args[2:] or ["classic","curly","side-part","long","layered-waves","long-curls","bob","curly-bob","ponytail","taper-fade","textured-crop","slick-back"]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system='METRIC'
# Geometry remains in the existing head-local coordinate system. Axis
# transforms are handled only at export; local vertices stay unchanged.
hairmat=bpy.data.materials.new("Warm chestnut · reference material")
hairmat.use_nodes=True
bs=hairmat.node_tree.nodes.get("Principled BSDF")
bs.inputs["Base Color"].default_value=(.095,.045,.022,1)
bs.inputs["Roughness"].default_value=.38

def make_obj(name,verts,faces):
    m=bpy.data.meshes.new(name)
    m.from_pydata(verts,[],faces);m.update()
    o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o)
    m.materials.append(hairmat)
    return o

def activate(o):
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True);bpy.context.view_layer.objects.active=o

def clean(o):
    bm=bmesh.new();bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.00013)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(o.data);bm.free();o.data.update()

def triangulate(o):
    activate(o)
    mo=o.modifiers.new("Triangulate for browser","TRIANGULATE")
    bpy.ops.object.modifier_apply(modifier=mo.name)

def clean_components(o):
    # Tiny remesh fragments are not intentional hair clumps. Keep every
    # substantial connected volume but discard specks/degenerate remnants.
    bm=bmesh.new();bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.00015)
    bmesh.ops.dissolve_degenerate(bm,edges=list(bm.edges),dist=.00009)
    unseen=set(bm.verts);components=[]
    while unseen:
        v=unseen.pop();group=[v]
        for item in group:
            for e in item.link_edges:
                n=e.other_vert(item)
                if n in unseen:unseen.remove(n);group.append(n)
        components.append(group)
    largest=max(map(len,components),default=0)
    discard=[v for group in components if len(group)<max(16,largest*.0008) for v in group]
    if discard:bmesh.ops.delete(bm,geom=discard,context="VERTS")
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(o.data);bm.free();o.data.update()

def decimate(o,target):
    activate(o);clean_components(o);triangulate(o)
    for attempt in range(4):
        n=len(o.data.polygons)
        if n<=target*1.025:break
        mod=o.modifiers.new("Mobile-aware sculpt simplification "+str(attempt),"DECIMATE")
        mod.ratio=max(.003,min(.98,target/n*.96));mod.use_collapse_triangulate=True
        bpy.ops.object.modifier_apply(modifier=mod.name)
        triangulate(o);clean_components(o)
    triangulate(o)
    n=len(o.data.polygons)
    if n>target*1.20:
        raise RuntimeError("Polygon budget not achieved for "+o.name+": "+str(n)+" vs "+str(target))
    for poly in o.data.polygons:poly.use_smooth=True
    o.data.update()

def export_mesh(o,tree,src_uv,src_color,key,target):
    decimate(o,target)
    m=o.data;P=[];I=[];UV=[];C=[]
    neigh=[[] for _ in m.vertices]
    for edge in m.edges:
        a,b=edge.vertices;neigh[a].append(b);neigh[b].append(a)
    for v in m.vertices:
        point=v.co
        P.extend(round(float(x),6) for x in point)
        _,nearest,_=tree.find(point)
        # Transfer real authored strip coordinates; avoid heavy runtime
        # texture assets. Curvature pigment softly picks out carved
        # convex locks and concave grooves after the Blender sculpt union.
        u,w=src_uv[nearest]
        UV.extend((round(u%1.0,5),round(w%1.0,5)))
        n=v.normal
        if neigh[v.index]:
            avg=sum((m.vertices[i].co for i in neigh[v.index]),Vector())/len(neigh[v.index])
            scale=sum((m.vertices[i].co-point).length for i in neigh[v.index])/len(neigh[v.index])+.0001
            k=(avg-point).dot(n)/scale
        else:k=0
        base=src_color[nearest]
        occlusion=max(0,min(.15,k*.52));highlight=max(0,min(.095,-k*.25))
        for c in range(3):C.append(round(max(.55,min(1.125,base[c]*(1-occlusion+highlight))),5))
        C.append(1)
    for f in m.polygons:
        assert len(f.vertices)==3
        # Babylon uses left-handed clockwise winding and derives normals.
        I.extend((f.vertices[1],f.vertices[0],f.vertices[2]))
    print(key,"vertices",len(m.vertices),"triangles",len(I)//3,flush=True)
    (out/(key+".json")).write_text(json.dumps({"positions":P,"indices":I,"uvs":UV,"colors":C},separators=(",",":")))
    # Editable preview material/UVs and original sculpt pigment.
    uv=m.uv_layers.new(name="Author flow")
    color=m.color_attributes.new(name="Sculpt pigment",type="FLOAT_COLOR",domain="POINT")
    for v in m.vertices:color.data[v.index].color=C[4*v.index:4*v.index+4]
    for f in m.polygons:
        for l in f.loop_indices:
            vi=m.loops[l].vertex_index;uv.data[l].uv=UV[2*vi:2*vi+2]

for style in styles:
    src=json.loads((source/(style+"-source.json")).read_text())
    verts=[];faces=[];uvs=[];colors=[]
    for p in src["parts"]:
        base=len(verts)
        verts += [tuple(p["positions"][i:i+3]) for i in range(0,len(p["positions"]),3)]
        faces += [tuple(base+j for j in p["indices"][i:i+3]) for i in range(0,len(p["indices"]),3)]
        uvs += [tuple(p["uvs"][i:i+2]) for i in range(0,len(p["uvs"]),2)]
        colors += [tuple(p["colors"][i:i+4]) for i in range(0,len(p["colors"]),4)]
    kd=kdtree.KDTree(len(verts))
    for i,v in enumerate(verts):kd.insert(v,i)
    kd.balance()
    base=make_obj(style+" · authored control volumes",verts,faces);clean(base)
    sculpt=base.copy();sculpt.data=base.data.copy();sculpt.name=style+" · sculpt union high resolution";bpy.context.collection.objects.link(sculpt);activate(sculpt)
    base.hide_set(True);base.hide_render=True
    # Fine voxel fusion integrates overlapping clumps and rounds the
    # formerly sharp root/hem seams. Smaller voxels preserve the intentional
    # locks; the smooth pass is modest and doesn't erase their silhouettes.
    short_groom=style in ["taper-fade","textured-crop","slick-back"]
    sculpt.data.remesh_voxel_size=.0060 if short_groom else .0092 if style=="layered-waves" else .0095 if style in ["long-curls","curly-bob"] else .0102 if style in ["long","bob"] else .0065 if style in ["classic","curly","side-part"] else .008
    sculpt.data.use_remesh_preserve_volume=True
    bpy.ops.object.voxel_remesh()
    clean_components(sculpt)
    smooth=sculpt.modifiers.new("Sculpt seam polish","SMOOTH");smooth.factor=.51 if style in ["classic","side-part"] else .46;smooth.iterations=5 if style in ["classic","side-part"] else 4
    bpy.ops.object.modifier_apply(modifier=smooth.name)
    clean(sculpt)
    # Sculpted strand relief. Estimate a coherent local strand direction
    # from nearby original authored UV coordinates; gently carve grooves
    # into the fused closed volume. The source curves still define the
    # major lock shape, not a painted image.
    mesh=sculpt.data
    coords=[v.co.copy() for v in mesh.vertices]
    vertex_normals=[v.normal.copy() for v in mesh.vertices]
    result=[]
    print(style,"fused sculpt vertices",len(coords),flush=True)
    for point,normal in zip(coords,vertex_normals):
        nearest=kd.find_n(point,5)
        if not nearest:
            result.extend(point);continue
        weighted=0.0;norm=0.0
        for _,index,dist in nearest:
            u,w=uvs[index];weight=1/(.00015+dist*dist)
            # Sculpt broad flowing grooves rather than a noisy fur texture.
            phase=(u*5.0+.23*math.sin(w*math.pi*2)+.06*math.sin(w*math.pi*6))*math.tau
            flow=math.cos(phase)*.78+math.cos(phase*1.91+.8)*.22
            weighted+=flow*weight;norm+=weight
        groove=weighted/(norm or 1)
        az=math.atan2(point.x,point.z)
        height=max(0,min(1,(.37-point.y)/1.7))
        if style in ["classic","side-part","taper-fade","textured-crop","slick-back"]:
            broad=math.cos((az+.72*point.y+.14*math.sin(az*2))*13)*.80+math.cos((az+.72*point.y)*25+.6)*.20
            groove=.73*broad+.27*groove
        elif style in ["long","layered-waves","bob","ponytail"]:
            phase=az*13+(2.0 if style=="layered-waves" else .8)*math.sin(height*5.5)+height*.8
            broad=.82*math.cos(phase)+.18*math.cos(2*phase+.5)
            groove=.72*broad+.28*groove
        # Do not erode the hairline border or very thin sculpted ends.
        border=.50 if point.y<-.78 else 1.0
        fade_relief=(.44+.66*max(0,min(1,(point.y+.06)/.36))) if style=="taper-fade" else 1.0
        amplitude=(.0038 if short_groom else .0049 if style in ["classic","side-part"] else .0066 if "curl" not in style else .0047)*border*fade_relief
        result.extend(point+normal*groove*amplitude)
    mesh.vertices.foreach_set("co",result)
    mesh.update()
    # Retain the detailed editable sculpt in source file, but produce
    # dedicated desktop and mobile geometry, not the high-res remesh.
    for mode,target in [("desktop",10000 if short_groom else 18500 if "curl" in style else 14500),("compact",6500 if short_groom else 11000 if "curl" in style else 8700)]:
        lod=sculpt.copy();lod.data=sculpt.data.copy();lod.name=style+" · "+mode+" baked";bpy.context.collection.objects.link(lod)
        export_mesh(lod,kd,uvs,colors,style+"-"+mode,target)
        lod.hide_set(mode!="desktop");lod.hide_render=mode!="desktop"
    sculpt.hide_set(True);sculpt.hide_render=True
# Editable Blender file is a project source asset, not a runtime dependency.
bpy.ops.wm.save_as_mainfile(filepath=str((out/"Virtual-Kingdom-authored-hair.blend").resolve()))
