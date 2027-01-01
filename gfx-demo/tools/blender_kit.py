# Shared Blender helpers for the graphics-demo GLBs.
# World mapping: Blender (x, y, z) = (worldX, -worldZ, worldY)
# so glTF/Babylon receive (worldX, worldY, worldZ).
import math
import bpy
from mathutils import Vector


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0


def mat(name, color, metallic=0.0, roughness=0.55, emission=None, emission_strength=2.2, alpha=1.0):
    existing = bpy.data.materials.get(name)
    if existing:
        return existing
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if "Alpha" in bsdf.inputs:
        bsdf.inputs["Alpha"].default_value = alpha
    if alpha < 0.999:
        m.blend_method = "BLEND"
    if emission:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1)
        elif "Emission" in bsdf.inputs:
            bsdf.inputs["Emission"].default_value = (*emission, 1)
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return m


def assign(obj, material):
    if obj.data.materials:
        obj.data.materials[0] = material
    else:
        obj.data.materials.append(material)
    return obj


def _active():
    return bpy.context.active_object


def cube(name, size, loc, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    obj = _active()
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(scale=True)
    return assign(obj, material)


def cylinder(name, radius, depth, loc, material, verts=16, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = _active()
    obj.name = name
    return assign(obj, material)


def cone(name, r1, r2, depth, loc, material, verts=12, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth, location=loc, rotation=rot)
    obj = _active()
    obj.name = name
    return assign(obj, material)


def sphere(name, radius, loc, material, segs=12, scale=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=max(6, segs // 2), radius=radius, location=loc)
    obj = _active()
    obj.name = name
    if scale:
        obj.scale = scale
        bpy.ops.object.transform_apply(scale=True)
    return assign(obj, material)


def torus(name, major, minor, loc, material, rot=(0, 0, 0), major_seg=16, minor_seg=8):
    bpy.ops.mesh.primitive_torus_add(
        major_radius=major, minor_radius=minor, location=loc, rotation=rot,
        major_segments=major_seg, minor_segments=minor_seg,
    )
    obj = _active()
    obj.name = name
    return assign(obj, material)


def world_loc(x, y, z):
    return (x, -z, y)


def wcube(name, sx, sy, sz, x, y, z, material, rot=(0, 0, 0)):
    # size is world (width X, height Y, depth Z)
    return cube(name, (sx, sz, sy), world_loc(x, y, z), material, rot=(rot[0], rot[2], rot[1]) if rot != (0, 0, 0) else (0, 0, 0))


def wcyl(name, radius, height, x, y, z, material, verts=16):
    return cylinder(name, radius, height, world_loc(x, y, z), material, verts)


def wsphere(name, radius, x, y, z, material, segs=12, scale=None):
    mapped = None if not scale else (scale[0], scale[2], scale[1])
    return sphere(name, radius, world_loc(x, y, z), material, segs, mapped)


def join_by_material():
    groups = {}
    for obj in list(bpy.context.scene.objects):
        if obj.type != "MESH":
            continue
        key = obj.data.materials[0].name if obj.data.materials else "none"
        groups.setdefault(key, []).append(obj)
    for key, objs in groups.items():
        if len(objs) == 1:
            objs[0].name = key
            continue
        bpy.ops.object.select_all(action="DESELECT")
        for obj in objs:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        bpy.ops.object.join()
        objs[0].name = key
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)


def export_glb(path):
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
    )


def shade_smooth_selected():
    for obj in bpy.context.scene.objects:
        if obj.type == "MESH":
            for poly in obj.data.polygons:
                poly.use_smooth = True
