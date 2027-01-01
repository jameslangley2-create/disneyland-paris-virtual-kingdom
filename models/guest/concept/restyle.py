"""Restyle Charmotion Theo and Mia into the concept explorers.

Source characters: Theo and Mia by Charmotion, CC BY 4.0
https://github.com/charmotion/free-3d-game-characters
Modified: clothing and hair recoloured, hood removed, Theo's head scaled down,
and concept jacket, cargo, trainer, lanyard, pin, and hair pieces added.
The current girl export still has broken hair and clothing textures.

  blender -b -t 2 --python-exit-code 1 -P models/guest/concept/restyle.py
"""
from math import pi
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Vector

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "source"

OLIVE = np.array((0.33, 0.35, 0.18), dtype=np.float32)
OLIVE_DARK = np.array((0.22, 0.24, 0.12), dtype=np.float32)
NAVY = np.array((0.12, 0.16, 0.32), dtype=np.float32)
BLACK = np.array((0.06, 0.06, 0.07), dtype=np.float32)
BELT = (0.36, 0.20, 0.10)
BUCKLE = (0.78, 0.72, 0.54)
HAIR = np.array((0.16, 0.09, 0.05), dtype=np.float32)
SKIN_MIA = np.array((0.86, 0.66, 0.52), dtype=np.float32)
CREAM = np.array((0.86, 0.80, 0.66), dtype=np.float32)
SHOE_NAVY = np.array((0.14, 0.18, 0.34), dtype=np.float32)
SOLE = np.array((0.12, 0.10, 0.09), dtype=np.float32)
LANYARD = (0.16, 0.24, 0.46)
BADGE = (0.92, 0.88, 0.76)
PIN_TEAL = (0.18, 0.54, 0.58)
PIN_GOLD = (0.78, 0.60, 0.20)
PIN_RED = (0.68, 0.22, 0.16)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def rest_pose(arm):
    if arm.animation_data:
        arm.animation_data.action = None
        for track in arm.animation_data.nla_tracks:
            track.mute = True
    for bone in arm.pose.bones:
        bone.matrix_basis.identity()
    bpy.context.view_layer.update()


def material(name, color, rough=0.62):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Roughness"].default_value = rough
    mat.diffuse_color = (*color, 1)
    return mat


def shade(obj):
    for poly in obj.data.polygons:
        poly.use_smooth = True
    obj.data.update()


def activate(obj):
    if bpy.context.object and bpy.context.object.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj


def apply_transform(obj):
    activate(obj)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)


def uv_sphere(name, loc, scale, mat, seg=18, rings=12):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, radius=1, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    apply_transform(obj)
    obj.data.materials.append(mat)
    shade(obj)
    return obj


def cube(name, loc, scale, mat, bevel=0.18):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    apply_transform(obj)
    if bevel:
        mod = obj.modifiers.new("bevel", "BEVEL")
        mod.width = min(scale) * bevel
        mod.segments = 2
        activate(obj)
        bpy.ops.object.modifier_apply(modifier=mod.name)
    obj.data.materials.append(mat)
    shade(obj)
    return obj


def cylinder_between(name, start, end, radius, mat, verts=16):
    start, end = Vector(start), Vector(end)
    direction = end - start
    if direction.length < 1e-4:
        direction = Vector((0, 0, 0.01))
    mid = (start + end) * 0.5
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=verts, radius=radius, depth=max(direction.length, 0.01), location=mid
    )
    obj = bpy.context.active_object
    obj.name = name
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = direction.to_track_quat("Z", "Y")
    apply_transform(obj)
    obj.data.materials.append(mat)
    shade(obj)
    return obj


def torus(name, loc, major, minor, mat, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(
        major_radius=major, minor_radius=minor, location=loc, rotation=rot,
        major_segments=28, minor_segments=8,
    )
    obj = bpy.context.active_object
    obj.name = name
    apply_transform(obj)
    obj.data.materials.append(mat)
    shade(obj)
    return obj


def join(name, objects):
    objects = [obj for obj in objects if obj is not None]
    activate(objects[0])
    for obj in objects:
        obj.select_set(True)
    if len(objects) > 1:
        bpy.ops.object.join()
    obj = bpy.context.view_layer.objects.active
    obj.name = name
    shade(obj)
    return obj


def bone_point(arm, name, tip=False):
    bone = arm.data.bones[name]
    local = bone.tail_local if tip else bone.head_local
    return arm.matrix_world @ local


def vert_weight(obj, vert, names):
    total = 0.0
    for group in vert.groups:
        if obj.vertex_groups[group.group].name in names:
            total += group.weight
    return total


def image_array(img):
    w, h = img.size
    return np.array(img.pixels[:], dtype=np.float32).reshape(h, w, 4)


def write_image(img, px):
    img.pixels = px.reshape(-1).tolist()
    img.update()


def tint(px, mask, color, amount=0.94, lift=0.46):
    if not np.any(mask):
        return
    rgb = px[:, :, :3]
    lum = 0.30 * rgb[:, :, 0] + 0.50 * rgb[:, :, 1] + 0.20 * rgb[:, :, 2]
    shade_v = np.clip(lift + lum * 0.90, 0.40, 1.18)
    target = np.clip(color[None, None, :] * shade_v[:, :, None], 0, 1)
    rgb[mask] = rgb[mask] * (1.0 - amount) + target[mask] * amount
    px[:, :, :3] = rgb


def dilate(mask, steps=1):
    grown = mask.copy()
    for _ in range(steps):
        nxt = grown.copy()
        nxt[1:, :] |= grown[:-1, :]
        nxt[:-1, :] |= grown[1:, :]
        nxt[:, 1:] |= grown[:, :-1]
        nxt[:, :-1] |= grown[:, 1:]
        grown = nxt
    return grown


def is_skin_rgb(r, g, b):
    return r > 0.52 and g > 0.32 and b > 0.18 and r > b + 0.12 and g > b - 0.02 and (r - g) < 0.38


def is_theo_hair_rgb(r, g, b):
    return r > 0.18 and r > g + 0.04 and g >= b - 0.03 and b < 0.36 and (r - b) > 0.08 and not is_skin_rgb(r, g, b)


def is_mia_hair_rgb(r, g, b):
    return r > 0.28 and r > g + 0.10 and g < 0.55 and b < 0.42 and (r - b) > 0.16 and not is_skin_rgb(r, g, b)


def is_blue_rgb(r, g, b):
    return b > r + 0.03 and b > 0.10 and r < 0.55


def is_navy_rgb(r, g, b):
    return is_blue_rgb(r, g, b) and b < 0.38 and g < 0.26 and r < 0.26


def is_orange_rgb(r, g, b):
    return r > 0.34 and r > g + 0.06 and r > b + 0.08 and g > 0.14 and b < 0.50


def is_teal_rgb(r, g, b):
    return g > r + 0.01 and b > 0.16 and g > 0.18 and not is_skin_rgb(r, g, b)


def is_glove_rgb(r, g, b):
    return r > 0.42 and g > 0.28 and b < 0.42 and g > b + 0.04 and (r - g) < 0.30


def is_eye_rgb(r, g, b):
    lum = 0.30 * r + 0.50 * g + 0.20 * b
    if lum > 0.78 and abs(r - g) < 0.12:
        return True
    if lum < 0.10:
        return True
    if b > r + 0.08 and b > g and b > 0.18 and r < 0.45:
        return True
    if g > r + 0.08 and g > b and g > 0.22 and r < 0.45:
        return True
    return False


def face_records(body, img):
    px = image_array(img)
    h, w = px.shape[:2]
    uv = body.data.uv_layers.active.data
    records = []
    for poly in body.data.polygons:
        center = Vector((0, 0, 0))
        cols = []
        uvs = []
        verts = list(poly.vertices)
        for li in poly.loop_indices:
            u, v = uv[li].uv
            x = min(w - 1, max(0, int((u % 1.0) * (w - 1))))
            y = min(h - 1, max(0, int((v % 1.0) * (h - 1))))
            cols.append(px[y, x, :3])
            uvs.append((u, v))
            center += body.matrix_world @ body.data.vertices[body.data.loops[li].vertex_index].co
        n = max(len(cols), 1)
        records.append((poly.index, center / n, uvs, sum(cols) / n, verts))
    return records


def raster_face(mask, uvs, w, h):
    raw = np.array([(u, v) for u, v in uvs], dtype=np.float32)
    if len(raw) < 3:
        return
    if raw[:, 0].max() - raw[:, 0].min() > 0.5 or raw[:, 1].max() - raw[:, 1].min() > 0.5:
        return
    pts = np.stack(((raw[:, 0] % 1.0) * (w - 1), (raw[:, 1] % 1.0) * (h - 1)), axis=1)
    for i in range(1, len(pts) - 1):
        tri = pts[[0, i, i + 1]]
        minx = max(0, int(np.floor(tri[:, 0].min())) - 1)
        maxx = min(w - 1, int(np.ceil(tri[:, 0].max())) + 1)
        miny = max(0, int(np.floor(tri[:, 1].min())) - 1)
        maxy = min(h - 1, int(np.ceil(tri[:, 1].max())) + 1)
        if maxx < minx or maxy < miny:
            continue
        xs = np.arange(minx, maxx + 1, dtype=np.float32) + 0.5
        ys = np.arange(miny, maxy + 1, dtype=np.float32) + 0.5
        xx, yy = np.meshgrid(xs, ys)
        ax, ay = tri[0]
        bx, by = tri[1]
        cx, cy = tri[2]
        denom = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(denom) < 1e-8:
            continue
        w1 = ((by - cy) * (xx - cx) + (cx - bx) * (yy - cy)) / denom
        w2 = ((cy - ay) * (xx - cx) + (ax - cx) * (yy - cy)) / denom
        w3 = 1.0 - w1 - w2
        inside = (w1 >= -0.08) & (w2 >= -0.08) & (w3 >= -0.08)
        mask[miny:maxy + 1, minx:maxx + 1] |= inside


def region_mask(records, pred, w, h):
    mask = np.zeros((h, w), dtype=bool)
    for _index, center, uvs, rgb, _verts in records:
        if pred(center, rgb):
            raster_face(mask, uvs, w, h)
    return mask


def pixel_rgb_masks(px):
    r, g, b = px[:, :, 0], px[:, :, 1], px[:, :, 2]
    skin = (r > 0.52) & (g > 0.32) & (b > 0.18) & (r > b + 0.12) & (g > b - 0.02) & ((r - g) < 0.38)
    lum = 0.30 * r + 0.50 * g + 0.20 * b
    eye = ((lum > 0.78) & (np.abs(r - g) < 0.12)) | (lum < 0.10)
    eye |= (b > r + 0.08) & (b > g) & (b > 0.18) & (r < 0.45)
    eye |= (g > r + 0.08) & (g > b) & (g > 0.22) & (r < 0.45)
    blue = (b > r + 0.03) & (b > 0.10) & (r < 0.55)
    navy = blue & (b < 0.38) & (g < 0.26) & (r < 0.26)
    orange = (r > 0.34) & (r > g + 0.06) & (r > b + 0.08) & (g > 0.14) & (b < 0.50)
    teal = (g > r + 0.01) & (b > 0.16) & (g > 0.18) & ~skin
    glove = (r > 0.42) & (g > 0.28) & (b < 0.42) & (g > b + 0.04) & ((r - g) < 0.30)
    hair_theo = (r > 0.18) & (r > g + 0.04) & (g >= b - 0.03) & (b < 0.36) & ((r - b) > 0.08) & ~skin
    hair_mia = (r > 0.28) & (r > g + 0.10) & (g < 0.55) & (b < 0.42) & ((r - b) > 0.16) & ~skin
    return {
        "skin": skin, "eye": eye, "blue": blue, "navy": navy, "orange": orange,
        "teal": teal, "glove": glove, "hair_theo": hair_theo, "hair_mia": hair_mia,
    }


def paint_body(body, img, female, arm):
    records = face_records(body, img)
    px = image_array(img)
    original = px.copy()
    h, w = px.shape[:2]
    hips = bone_point(arm, "mixamorig:Hips").z
    chest = bone_point(arm, "mixamorig:Spine2").z
    neck = bone_point(arm, "mixamorig:Neck").z
    head = bone_point(arm, "mixamorig:Head").z
    pix = pixel_rgb_masks(original)
    head_mask = dilate(region_mask(records, lambda c, rgb: c.z >= head - 0.01, w, h), 2)
    skin_mask = region_mask(
        records,
        lambda c, rgb: is_skin_rgb(float(rgb[0]), float(rgb[1]), float(rgb[2])) or c.z >= head - 0.01,
        w, h,
    )
    eye_mask = region_mask(
        records,
        lambda c, rgb: c.z >= head - 0.02 and is_eye_rgb(float(rgb[0]), float(rgb[1]), float(rgb[2])),
        w, h,
    )
    protect = dilate(skin_mask | eye_mask | (pix["skin"] & head_mask) | (pix["eye"] & head_mask), 2)

    if female:
        hair = region_mask(
            records,
            lambda c, rgb: c.z >= 0.72 and (
                is_mia_hair_rgb(float(rgb[0]), float(rgb[1]), float(rgb[2])) or c.z > 0.90
            ),
            w, h,
        )
        hair = (hair | (pix["hair_mia"] & head_mask)) & ~protect
        cloth = ~protect & ~hair & ~head_mask
        pants = region_mask(records, lambda c, rgb: 0.13 <= c.z < hips + 0.02, w, h) & cloth
        boots = region_mask(records, lambda c, rgb: c.z < 0.13, w, h) & cloth
        gloves = region_mask(
            records,
            lambda c, rgb: abs(c.x) > 0.20 and c.z < 0.52 and (
                is_glove_rgb(float(rgb[0]), float(rgb[1]), float(rgb[2]))
                or is_skin_rgb(float(rgb[0]), float(rgb[1]), float(rgb[2]))
            ),
            w, h,
        ) & cloth
        midriff = region_mask(
            records,
            lambda c, rgb: c.y < 0.04 and hips + 0.02 < c.z < chest - 0.03 and abs(c.x) < 0.085,
            w, h,
        ) & cloth
        crop = region_mask(
            records,
            lambda c, rgb: c.y < 0.05 and chest - 0.06 < c.z < neck - 0.01 and abs(c.x) < 0.09,
            w, h,
        ) & cloth & ~midriff
        jacket = cloth & ~pants & ~boots & ~gloves & ~midriff & ~crop
        tint(px, hair, HAIR, 0.94, lift=0.50)
        tint(px, jacket | pants | ((pix["orange"] | pix["teal"]) & cloth & ~gloves & ~boots), OLIVE, 0.96, lift=0.48)
        tint(px, gloves | (pix["glove"] & cloth), SKIN_MIA, 0.97, lift=0.80)
        tint(px, boots, CREAM, 0.95, lift=0.86)
        tint(px, midriff, SKIN_MIA, 0.97, lift=0.80)
        tint(px, crop, BLACK, 0.95, lift=0.52)
        px[protect] = original[protect]
        print("mia paint hair", int(hair.sum()), "jacket", int(jacket.sum()), "pants", int(pants.sum()),
              "midriff", int(midriff.sum()), "crop", int(crop.sum()), "protect", int(protect.sum()))
    else:
        hair = region_mask(
            records,
            lambda c, rgb: c.z >= head - 0.02 and is_theo_hair_rgb(float(rgb[0]), float(rgb[1]), float(rgb[2])),
            w, h,
        ) & ~protect
        cloth = ~protect & ~head_mask
        shoes = region_mask(records, lambda c, rgb: c.z < 0.075, w, h) & cloth
        pants = region_mask(records, lambda c, rgb: 0.075 <= c.z < hips + 0.015, w, h) & cloth
        tee = region_mask(
            records,
            lambda c, rgb: abs(c.x) < 0.09 and hips + 0.01 < c.z < chest + 0.04
            and is_navy_rgb(float(rgb[0]), float(rgb[1]), float(rgb[2])),
            w, h,
        ) & cloth
        jacket = region_mask(
            records,
            lambda c, rgb: hips - 0.01 < c.z < neck + 0.04 and abs(c.x) < 0.28
            and not is_skin_rgb(float(rgb[0]), float(rgb[1]), float(rgb[2])),
            w, h,
        ) & cloth & ~tee
        jacket |= (pix["blue"] & ~pix["navy"] & cloth)
        tint(px, hair, HAIR, 0.42, lift=0.50)
        tint(px, jacket | pants, OLIVE, 0.96, lift=0.48)
        tint(px, tee | (pix["navy"] & cloth & region_mask(
            records, lambda c, rgb: hips + 0.01 < c.z < chest + 0.05 and abs(c.x) < 0.11, w, h
        )), NAVY, 0.88, lift=0.50)
        tint(px, shoes, CREAM, 0.95, lift=0.88)
        px[protect] = original[protect]
        print("theo paint hair", int(hair.sum()), "jacket", int(jacket.sum()), "pants", int(pants.sum()),
              "tee", int(tee.sum()), "protect", int(protect.sum()))
    write_image(img, px)
    return records


def delete_faces(obj, face_ids):
    if not face_ids:
        print("no faces to delete", obj.name)
        return
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.faces.ensure_lookup_table()
    drop = [face for face in bm.faces if face.index in face_ids]
    bmesh.ops.delete(bm, geom=drop, context="FACES")
    loose = [vert for vert in bm.verts if not vert.link_faces]
    if loose:
        bmesh.ops.delete(bm, geom=loose, context="VERTS")
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()
    print("deleted faces", obj.name, len(face_ids), "remain", len(obj.data.polygons))


def delete_theo_hood(body, records):
    hood = set()
    for index, center, _uvs, rgb, _verts in records:
        r, g, b = float(rgb[0]), float(rgb[1]), float(rgb[2])
        if is_skin_rgb(r, g, b) or is_theo_hair_rgb(r, g, b):
            continue
        if center.z >= 0.455 and center.y > -0.015 and is_blue_rgb(r, g, b):
            hood.add(index)
        elif center.z >= 0.50 and center.y > 0.01 and not is_skin_rgb(r, g, b):
            hood.add(index)
    delete_faces(body, hood)


def collapse_mia_hair(body, records):
    locked = set()
    hair_verts = set()
    head_names = {"mixamorig:Head", "mixamorig:HeadTop_End", "headfront"}
    for vert in body.data.vertices:
        world = body.matrix_world @ vert.co
        weight = vert_weight(body, vert, head_names)
        if weight < 0.20 or world.z < 0.73:
            continue
        if world.y < -0.018 and world.z < 0.90:
            locked.add(vert.index)
            continue
        hair_verts.add(vert.index)
    for _index, center, _uvs, rgb, verts in records:
        r, g, b = float(rgb[0]), float(rgb[1]), float(rgb[2])
        if center.z > 0.72 and is_skin_rgb(r, g, b):
            locked.update(verts)
        elif center.z > 0.73 and (is_mia_hair_rgb(r, g, b) or center.z > 0.90):
            hair_verts.update(verts)
    skull = Vector((0.0, 0.014, 0.848))
    moved = 0
    for index in hair_verts - locked:
        vert = body.data.vertices[index]
        world = body.matrix_world @ vert.co
        if world.z < 0.73:
            continue
        direction = world - skull
        if direction.length < 1e-5:
            target = skull + Vector((0.0, 0.0, 0.04))
        else:
            target = skull + direction.normalized() * 0.062
        vert.co = body.matrix_world.inverted() @ target
        moved += 1
    body.data.update()
    print("mia hair collapsed", moved, "locked", len(locked))


def crop_jacket_hem(body, hem, hips_z, head_z):
    moved = 0
    for vert in body.data.vertices:
        world = body.matrix_world @ vert.co
        if world.z >= head_z or world.z < hips_z - 0.04:
            continue
        if abs(world.x) > 0.20:
            continue
        if hips_z - 0.02 < world.z < hem:
            world.z = hem
            world.x *= 0.96
            world.y *= 0.96
            vert.co = body.matrix_world.inverted() @ world
            moved += 1
    body.data.update()
    print("jacket hem cropped", moved, "to", round(hem, 3))


def inflate_pants(body, zmin, zmax, amount=1.08):
    moved = 0
    for vert in body.data.vertices:
        world = body.matrix_world @ vert.co
        if not (zmin < world.z < zmax) or abs(world.x) > 0.18:
            continue
        world.x *= amount
        world.y *= amount
        vert.co = body.matrix_world.inverted() @ world
        moved += 1
    body.data.update()
    print("pants inflated", moved, amount)


def shrink_theo_head(body, face, arm, scale=0.60):
    pivot = bone_point(arm, "mixamorig:Head")
    names = {"mixamorig:Head", "mixamorig:HeadTop_End", "headfront"}
    lift = Vector((0.0, 0.0, 0.010))
    neck_z = bone_point(arm, "mixamorig:Neck").z
    for obj in (body, face):
        if obj is None:
            continue
        for vert in obj.data.vertices:
            weight = vert_weight(obj, vert, names)
            world = obj.matrix_world @ vert.co
            if weight < 0.15:
                if world.z < neck_z + 0.02:
                    continue
                weight = 0.80
            factor = 1.0 - (1.0 - scale) * min(1.0, weight)
            world = pivot + (world - pivot) * factor + lift * min(1.0, weight)
            vert.co = obj.matrix_world.inverted() @ world
        obj.data.update()
    print("theo head scaled", scale)


def action_curves(action):
    curves = []
    if getattr(action, "is_action_layered", False):
        for layer in action.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    curves.extend(bag.fcurves)
    elif hasattr(action, "fcurves"):
        curves.extend(action.fcurves)
    return curves


def iter_actions(arm):
    if not arm.animation_data:
        return []
    actions = []
    if arm.animation_data.action:
        actions.append(arm.animation_data.action)
    for track in arm.animation_data.nla_tracks:
        for strip in track.strips:
            if strip.action:
                actions.append(strip.action)
    seen = set()
    unique = []
    for action in actions:
        if action.name in seen:
            continue
        seen.add(action.name)
        unique.append(action)
    return unique


def stretch_theo_body(body, face, arm, scale=1.36):
    neck = bone_point(arm, "mixamorig:Neck")
    neck_z = neck.z
    lift = neck_z * (scale - 1.0)

    def stretch_point(world):
        if world.z <= neck_z:
            world.z *= scale
        else:
            world.z += lift
        return world

    for obj in (body, face):
        if obj is None:
            continue
        for vert in obj.data.vertices:
            world = stretch_point(obj.matrix_world @ vert.co)
            vert.co = obj.matrix_world.inverted() @ world
        obj.data.update()

    activate(arm)
    bpy.ops.object.mode_set(mode="EDIT")
    for bone in arm.data.edit_bones:
        bone.head = stretch_point(bone.head.copy())
        bone.tail = stretch_point(bone.tail.copy())
    bpy.ops.object.mode_set(mode="OBJECT")

    for action in iter_actions(arm):
        for fcurve in action_curves(action):
            if 'pose.bones["mixamorig:Hips"].location' in fcurve.data_path:
                for key in fcurve.keyframe_points:
                    key.co.y *= scale
                    key.handle_left.y *= scale
                    key.handle_right.y *= scale
    print("theo body stretched", scale)


def normalize_height(body, face, arm, extras, target=1.0):
    zs = []
    for obj in (body, face, *extras):
        if obj is None:
            continue
        for vert in obj.data.vertices:
            zs.append((obj.matrix_world @ vert.co).z)
    height = max(zs) if zs else target
    scale = target / max(height, 1e-4)
    if abs(scale - 1.0) < 0.01:
        print("height already", round(height, 3))
        return 1.0
    for obj in (body, face, *extras):
        if obj is None:
            continue
        for vert in obj.data.vertices:
            world = obj.matrix_world @ vert.co
            world *= scale
            vert.co = obj.matrix_world.inverted() @ world
        obj.data.update()
    activate(arm)
    bpy.ops.object.mode_set(mode="EDIT")
    for bone in arm.data.edit_bones:
        bone.head *= scale
        bone.tail *= scale
    bpy.ops.object.mode_set(mode="OBJECT")
    for action in iter_actions(arm):
        for fcurve in action_curves(action):
            if 'pose.bones["mixamorig:Hips"].location' in fcurve.data_path:
                for key in fcurve.keyframe_points:
                    key.co.y *= scale
                    key.handle_left.y *= scale
                    key.handle_right.y *= scale
    print("normalized height", round(height, 3), "->", target, "scale", round(scale, 3))
    return scale


def inflate_shoes(body, zmax, amount=1.10):
    for vert in body.data.vertices:
        world = body.matrix_world @ vert.co
        if world.z > zmax:
            continue
        world.x *= amount
        world.y *= amount
        vert.co = body.matrix_world.inverted() @ world
    body.data.update()


def push_face(face, amount=0.006):
    if face is None:
        return
    for vert in face.data.vertices:
        world = face.matrix_world @ vert.co
        world.y -= amount
        vert.co = face.matrix_world.inverted() @ world
    face.data.update()


def bind(obj, arm, bones):
    obj.parent = arm
    mod = obj.modifiers.new("Armature", "ARMATURE")
    mod.object = arm
    groups = {name: obj.vertex_groups.new(name=name) for name in bones}
    for vert in obj.data.vertices:
        world = obj.matrix_world @ vert.co
        scored = []
        for name in bones:
            bone = arm.data.bones[name]
            head = arm.matrix_world @ bone.head_local
            tail = arm.matrix_world @ bone.tail_local
            span = tail - head
            denom = span.length_squared or 1.0
            t = max(0.0, min(1.0, (world - head).dot(span) / denom))
            scored.append(((world - (head + span * t)).length, name))
        scored.sort()
        chosen = scored[:2]
        inv = [1.0 / max(dist, 0.012) ** 2 for dist, _ in chosen]
        total = sum(inv) or 1.0
        for (_, name), weight in zip(chosen, inv):
            groups[name].add([vert.index], weight / total, "REPLACE")


def rigid(obj, arm, bone):
    obj.parent = arm
    mod = obj.modifiers.new("Armature", "ARMATURE")
    mod.object = arm
    group = obj.vertex_groups.new(name=bone)
    group.add(list(range(len(obj.data.vertices))), 1.0, "REPLACE")


def torso_box(body, z, dz=0.025, max_x=0.12):
    xs, ys = [], []
    for vert in body.data.vertices:
        world = body.matrix_world @ vert.co
        if abs(world.z - z) <= dz and abs(world.x) <= max_x and abs(world.y) <= 0.12:
            xs.append(world.x)
            ys.append(world.y)
    if len(xs) < 8:
        xs, ys = [], []
        for vert in body.data.vertices:
            world = body.matrix_world @ vert.co
            if abs(world.z - z) <= dz * 2.2 and abs(world.x) <= max_x * 1.25 and abs(world.y) <= 0.14:
                xs.append(world.x)
                ys.append(world.y)
    if not xs:
        print("torso_box fallback", round(z, 3))
        return 0.09, -0.08, 0.05
    return (max(xs) - min(xs)) * 0.5, min(ys), max(ys)


def outfit(arm, female, mats, body):
    olive, olive_dark, shirt, belt_mat, buckle, hair, cream, shoe_navy, sole, lanyard, badge, pin_a, pin_b, pin_c = mats
    neck = bone_point(arm, "mixamorig:Neck")
    chest = bone_point(arm, "mixamorig:Spine2")
    hips = bone_point(arm, "mixamorig:Hips")
    head = bone_point(arm, "mixamorig:Head")
    waist_z = hips.z + 0.010
    jacket_top = neck.z - 0.006
    pin_z = chest.z + 0.004
    max_x = 0.11 if female else 0.12
    half_w, front, back = torso_box(body, waist_z, 0.02, max_x)
    chest_w, chest_front, _chest_back = torso_box(body, chest.z, 0.03, max_x)
    print(
        "fit", "female" if female else "male",
        "waist", round(half_w, 3), round(front, 3), round(back, 3),
        "chest", round(chest_w, 3), round(chest_front, 3),
        "neck", round(neck.z, 3), "hips", round(hips.z, 3), "head", round(head.z, 3),
    )

    parts_jacket = []
    parts_jacket.append(torus("collar", (0, (front + back) * 0.12, jacket_top), 0.040 if female else 0.046, 0.008, olive_dark))
    for side, sign in (("Left", 1), ("Right", -1)):
        elbow = bone_point(arm, f"mixamorig:{side}ForeArm")
        wrist = bone_point(arm, f"mixamorig:{side}Hand")
        cuff = elbow.lerp(wrist, 0.38)
        radius = 0.024 if female else 0.028
        parts_jacket.append(cylinder_between(f"roll{side}", cuff, cuff.lerp(wrist, 0.26), radius, olive, 14))
        parts_jacket.append(torus(f"cuff{side}", cuff, radius * 0.96, 0.005, olive_dark, rot=(0, pi / 2, 0)))
    pin_x = 0.028 if female else 0.034
    pin_y = chest_front - 0.012
    parts_jacket.append(uv_sphere("pinA", (pin_x, pin_y, pin_z + 0.012), (0.011, 0.004, 0.011), pin_a, 12, 8))
    parts_jacket.append(uv_sphere("pinB", (pin_x + 0.015, pin_y, pin_z - 0.002), (0.010, 0.004, 0.010), pin_b, 12, 8))
    parts_jacket.append(uv_sphere("pinC", (pin_x - 0.013, pin_y, pin_z - 0.004), (0.009, 0.004, 0.009), pin_c, 12, 8))
    parts_jacket.append(cube("lapelL", (0.020, chest_front - 0.007, pin_z - 0.010), (0.010, 0.005, 0.038 if female else 0.046), olive, 0.12))
    parts_jacket.append(cube("lapelR", (-0.020, chest_front - 0.007, pin_z - 0.010), (0.010, 0.005, 0.038 if female else 0.046), olive, 0.12))
    parts_jacket.append(cube("hem", (0, (front + back) * 0.08, waist_z + 0.018), (half_w * 1.04, 0.016, 0.010), olive_dark, 0.2))
    if female:
        parts_jacket.append(cube("crop", (0, chest_front + 0.004, chest.z - 0.018), (0.062, 0.018, 0.028), shirt, 0.16))
    jacket = join("Jacket", parts_jacket)

    pants_parts = []
    ankle = 0.12 if female else 0.11
    shoe_z = 0.048 if female else 0.040
    for side, sign in (("Left", 1), ("Right", -1)):
        foot = bone_point(arm, f"mixamorig:{side}Foot")
        hip = bone_point(arm, f"mixamorig:{side}UpLeg")
        knee = bone_point(arm, f"mixamorig:{side}Leg")
        thigh = hip.lerp(knee, 0.42)
        outer = abs(thigh.x) + (0.026 if female else 0.032)
        pants_parts.append(cube(f"cargo{side}", (sign * outer, thigh.y + 0.004, thigh.z), (0.013, 0.030, 0.046), olive_dark, 0.18))
        pants_parts.append(cube(f"flap{side}", (sign * (outer + 0.001), thigh.y + 0.003, thigh.z + 0.020), (0.014, 0.032, 0.007), olive, 0.14))
        pants_parts.append(cylinder_between(f"cuff{side}", (foot.x, foot.y, ankle + 0.022), (foot.x, foot.y, ankle), 0.032 if female else 0.036, olive_dark, 12))
        shoe_y = foot.y - 0.012
        pants_parts.append(cube(f"sole{side}", (foot.x, shoe_y, 0.011 if female else 0.010), (0.036 if female else 0.042, 0.074 if female else 0.070, 0.015), sole, 0.22))
        pants_parts.append(uv_sphere(f"upper{side}", (foot.x, shoe_y - 0.006, shoe_z), (0.036 if female else 0.042, 0.066 if female else 0.062, 0.028 if female else 0.026), cream, 14, 10))
        pants_parts.append(cube(f"heel{side}", (foot.x, shoe_y + 0.036, shoe_z + 0.004), (0.028 if female else 0.032, 0.016, 0.020), shoe_navy, 0.2))
        pants_parts.append(cube(f"lace{side}", (foot.x, shoe_y - 0.026, shoe_z + 0.011), (0.015, 0.009, 0.007), shoe_navy, 0.1))
    trousers = join("Trousers", pants_parts)

    belt = join("Belt", [
        torus("band", (0, (front + back) * 0.08, waist_z), max(half_w * 1.06, 0.072), 0.010, belt_mat),
        cube("buckle", (0, front - 0.010, waist_z), (0.018, 0.007, 0.014), buckle, 0.1),
    ])
    lanyard_obj = join("Lanyard", [
        cylinder_between("cordL", (-0.012, chest_front * 0.10, neck.z - 0.004), (-0.005, chest_front - 0.008, chest.z + 0.006), 0.0026, lanyard, 8),
        cylinder_between("cordR", (0.012, chest_front * 0.10, neck.z - 0.004), (0.005, chest_front - 0.008, chest.z + 0.006), 0.0026, lanyard, 8),
        cube("pass", (0, chest_front - 0.012, chest.z - 0.018), (0.015, 0.004, 0.022), badge, 0.08),
    ])

    hair_parts = []
    if female:
        hair_parts.append(uv_sphere("cap", (0.0, 0.016, head.z + 0.092), (0.090, 0.088, 0.082), hair, 28, 18))
        hair_parts.append(uv_sphere("bun", (0.0, 0.022, head.z + 0.176), (0.046, 0.044, 0.044), hair, 18, 12))
        hair_parts.append(uv_sphere("bun2", (0.003, 0.016, head.z + 0.204), (0.024, 0.022, 0.018), hair, 12, 8))
        hair_parts.append(torus("tie", (0.0, 0.020, head.z + 0.146), 0.022, 0.006, hair))
        hair_parts.append(uv_sphere("fringe", (0.0, -0.046, head.z + 0.092), (0.050, 0.016, 0.014), hair, 12, 8))
        hair_parts.append(uv_sphere("sideL", (-0.068, 0.002, head.z + 0.058), (0.016, 0.020, 0.032), hair, 10, 6))
        hair_parts.append(uv_sphere("sideR", (0.068, 0.002, head.z + 0.058), (0.016, 0.020, 0.032), hair, 10, 6))
        hair_parts.append(uv_sphere("nape", (0.0, 0.050, head.z + 0.050), (0.058, 0.030, 0.030), hair, 12, 8))
        hair_name = "Hair_bun"
    else:
        hair_parts.append(uv_sphere("tuftL", (-0.028, -0.010, head.z + 0.168), (0.022, 0.018, 0.028), hair, 10, 6))
        hair_parts.append(uv_sphere("tuftR", (0.030, -0.006, head.z + 0.162), (0.020, 0.016, 0.026), hair, 10, 6))
        hair_parts.append(uv_sphere("tuftC", (0.004, -0.018, head.z + 0.178), (0.018, 0.016, 0.024), hair, 10, 6))
        hair_name = "Hair_tousled"
    hair_obj = join(hair_name, hair_parts)
    hair_obj.data.materials.clear()
    hair_obj.data.materials.append(hair)

    bind(jacket, arm, [
        "mixamorig:Spine1", "mixamorig:Spine2",
        "mixamorig:LeftArm", "mixamorig:LeftForeArm", "mixamorig:RightArm", "mixamorig:RightForeArm",
    ])
    bind(trousers, arm, [
        "mixamorig:Hips", "mixamorig:LeftUpLeg", "mixamorig:LeftLeg", "mixamorig:RightUpLeg", "mixamorig:RightLeg",
        "mixamorig:LeftFoot", "mixamorig:RightFoot",
    ])
    rigid(belt, arm, "mixamorig:Hips")
    rigid(lanyard_obj, arm, "mixamorig:Spine2")
    rigid(hair_obj, arm, "mixamorig:Head")


def drop_helpers():
    for obj in list(bpy.data.objects):
        if obj.type == "MESH" and ("Ico" in obj.name or obj.parent is None):
            bpy.data.objects.remove(obj, do_unlink=True)


def build(who):
    reset()
    female = who == "girl"
    src_name = "mia" if female else "theo"
    bpy.ops.import_scene.gltf(filepath=str(SRC / src_name / f"{src_name}.glb"))
    drop_helpers()

    arm = next(o for o in bpy.data.objects if o.type == "ARMATURE")
    rest_pose(arm)
    body = next(o for o in bpy.data.objects if o.type == "MESH" and o.name != "Face")
    face = bpy.data.objects.get("Face")
    body.name = "Body"
    color = next(
        img for img in bpy.data.images
        if img.size[0] >= 1024 and "Normal" not in img.name and "ORM" not in img.name and img.name != "face"
    )
    records = paint_body(body, color, female, arm)
    extras = []
    if female:
        collapse_mia_hair(body, records)
        inflate_pants(body, 0.14, 0.48, 1.06)
        inflate_shoes(body, 0.13, 1.10)
        push_face(face, 0.004)
    else:
        delete_theo_hood(body, records)
        crop_jacket_hem(body, 0.292, 0.277, 0.50)
        shrink_theo_head(body, face, arm, 0.60)
        stretch_theo_body(body, face, arm, 1.36)
        normalize_height(body, face, arm, extras, 1.0)
        inflate_pants(body, 0.10, 0.36, 1.08)
        inflate_shoes(body, 0.09, 1.10)
        push_face(face, 0.005)
    color.pack()
    Path("/tmp/restyle").mkdir(exist_ok=True)
    color.filepath_raw = f"/tmp/restyle/{who}-color.png"
    color.file_format = "PNG"
    color.save()

    mats = (
        material("olive", tuple(OLIVE), 0.7),
        material("oliveDark", tuple(OLIVE_DARK), 0.72),
        material("shirt", tuple(BLACK if female else NAVY), 0.68),
        material("belt", BELT, 0.55),
        material("buckle", BUCKLE, 0.35),
        material("hair", tuple(HAIR), 0.55),
        material("cream", tuple(CREAM), 0.6),
        material("shoeNavy", tuple(SHOE_NAVY), 0.55),
        material("sole", tuple(SOLE), 0.7),
        material("lanyard", LANYARD, 0.5),
        material("badge", BADGE, 0.45),
        material("pinA", PIN_TEAL, 0.4),
        material("pinB", PIN_GOLD, 0.35),
        material("pinC", PIN_RED, 0.4),
    )
    outfit(arm, female, mats, body)
    rest_pose(arm)
    drop_helpers()

    out = ROOT / f"{who}.glb"
    bpy.ops.object.select_all(action="DESELECT")
    for obj in bpy.data.objects:
        if obj.type in {"MESH", "ARMATURE"} and "Ico" not in obj.name:
            obj.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=str(out),
        export_format="GLB",
        export_animations=True,
        export_skins=True,
        export_apply=False,
        export_yup=True,
        use_selection=True,
    )
    print("wrote", out, out.stat().st_size)


build("boy")
build("girl")
