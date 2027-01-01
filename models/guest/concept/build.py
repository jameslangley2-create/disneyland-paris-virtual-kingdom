"""Build the concept explorer boy and girl as rigged, slot-separated GLBs.

Run from the repository root:
  blender -b -t 2 --python-exit-code 1 -P models/guest/concept/build.py
"""
from math import cos, pi, sin
from pathlib import Path

import bpy
from mathutils import Vector

OUT = Path(__file__).resolve().parent
TAU = pi * 2


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.unit_settings.system = "METRIC"


def material(name, color, rough=0.55, metal=0.0):
    mat = bpy.data.materials.new(name)
    if mat.node_tree is None:
        mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Roughness"].default_value = rough
    if "Metallic" in bsdf.inputs:
        bsdf.inputs["Metallic"].default_value = metal
    mat.diffuse_color = (*color, 1)
    return mat


def link(obj):
    bpy.context.collection.objects.link(obj)
    return obj


def mesh_object(name, verts, faces, mat):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    for poly in mesh.polygons:
        poly.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    link(obj)
    if mat:
        obj.data.materials.append(mat)
    return obj


def shade(obj):
    for poly in obj.data.polygons:
        poly.use_smooth = True
    obj.data.update()


def activate(obj):
    bpy.ops.object.mode_set(mode="OBJECT")
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj


def apply_transform(obj):
    activate(obj)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)


def uv_sphere(name, loc, scale, mat, seg=20, rings=12):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, radius=1, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    apply_transform(obj)
    obj.data.materials.append(mat)
    shade(obj)
    return obj


def cylinder(name, loc, radius, depth, mat, verts=16, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    apply_transform(obj)
    obj.data.materials.append(mat)
    shade(obj)
    return obj


def cube(name, loc, scale, mat, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    apply_transform(obj)
    obj.data.materials.append(mat)
    shade(obj)
    return obj


def torus(name, loc, major, minor, mat, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(
        major_radius=major, minor_radius=minor, location=loc, rotation=rot,
        major_segments=24, minor_segments=8,
    )
    obj = bpy.context.active_object
    obj.name = name
    apply_transform(obj)
    obj.data.materials.append(mat)
    shade(obj)
    return obj


def loft(name, rings, mat, sides=24, cap=True):
    """rings: (z, rx, ry, cx, cy). Character faces -Y."""
    verts = []
    for z, rx, ry, cx, cy in rings:
        for i in range(sides):
            a = TAU * i / sides
            verts.append((cx + rx * sin(a), cy - ry * cos(a), z))
    faces = []
    for r in range(len(rings) - 1):
        for i in range(sides):
            a = r * sides + i
            b = r * sides + (i + 1) % sides
            faces.append((a, b, b + sides, a + sides))
    if cap:
        faces.append(tuple(range(sides - 1, -1, -1)))
        base = (len(rings) - 1) * sides
        faces.append(tuple(range(base, base + sides)))
    return mesh_object(name, verts, faces, mat)


def join(name, objects, mat=None):
    objects = [obj for obj in objects if obj is not None and obj.name in bpy.data.objects]
    if not objects:
        raise RuntimeError("nothing to join for " + name)
    bpy.ops.object.mode_set(mode="OBJECT")
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.hide_set(False)
        obj.hide_viewport = False
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    if len(objects) > 1:
        result = bpy.ops.object.join()
        if "FINISHED" not in result:
            raise RuntimeError(f"join failed for {name}: {result}")
    obj = bpy.context.view_layer.objects.active
    obj.name = name
    if mat:
        obj.data.materials.clear()
        obj.data.materials.append(mat)
    shade(obj)
    obj.select_set(False)
    return obj


def bone_chain(arm, name, head, tail, parent=None):
    bone = arm.data.edit_bones.new(name)
    bone.head = Vector(head)
    bone.tail = Vector(tail)
    if parent:
        bone.parent = arm.data.edit_bones[parent]
        bone.use_connect = False
    return bone


def make_armature(female):
    data = bpy.data.armatures.new("ExplorerRig")
    arm = bpy.data.objects.new("ExplorerRig", data)
    link(arm)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode="EDIT")
    hip = 0.90 if female else 0.94
    shoulder = 0.19 if female else 0.22
    bone_chain(arm, "Root", (0, 0, 0), (0, 0, 0.08))
    bone_chain(arm, "Hips", (0, 0, hip), (0, 0, hip + 0.10), "Root")
    bone_chain(arm, "Spine", (0, 0, hip + 0.10), (0, 0, hip + 0.24), "Hips")
    bone_chain(arm, "Chest", (0, 0, hip + 0.24), (0, 0, 1.34), "Spine")
    bone_chain(arm, "Neck", (0, 0, 1.34), (0, 0, 1.46), "Chest")
    bone_chain(arm, "Head", (0, 0, 1.46), (0, 0, 1.74), "Neck")
    for side, sign in (("L", 1), ("R", -1)):
        bone_chain(arm, f"Shoulder.{side}", (sign * 0.05, 0, 1.32), (sign * shoulder, 0, 1.30), "Chest")
        bone_chain(arm, f"UpperArm.{side}", (sign * shoulder, 0, 1.30), (sign * (shoulder + 0.05), 0.02, 1.04), f"Shoulder.{side}")
        bone_chain(arm, f"LowerArm.{side}", (sign * (shoulder + 0.05), 0.02, 1.04), (sign * (shoulder + 0.07), 0.03, 0.80), f"UpperArm.{side}")
        bone_chain(arm, f"Hand.{side}", (sign * (shoulder + 0.07), 0.03, 0.80), (sign * (shoulder + 0.08), 0.04, 0.72), f"LowerArm.{side}")
        bone_chain(arm, f"UpperLeg.{side}", (sign * 0.08, 0, hip), (sign * 0.09, 0.01, 0.50), "Hips")
        bone_chain(arm, f"LowerLeg.{side}", (sign * 0.09, 0.01, 0.50), (sign * 0.09, 0.0, 0.12), f"UpperLeg.{side}")
        bone_chain(arm, f"Foot.{side}", (sign * 0.09, 0.0, 0.12), (sign * 0.09, -0.14, 0.03), f"LowerLeg.{side}")
    bpy.ops.object.mode_set(mode="OBJECT")
    return arm


def skin_to(obj, arm, bone_names):
    obj.parent = arm
    mod = obj.modifiers.new("Armature", "ARMATURE")
    mod.object = arm
    bones = arm.data.bones
    groups = {name: obj.vertex_groups.new(name=name) for name in bone_names}
    for vert in obj.data.vertices:
        world = obj.matrix_world @ vert.co
        scored = []
        for name in bone_names:
            bone = bones[name]
            head = arm.matrix_world @ bone.head_local
            tail = arm.matrix_world @ bone.tail_local
            span = tail - head
            denom = span.length_squared or 1.0
            t = max(0.0, min(1.0, (world - head).dot(span) / denom))
            dist = (world - (head + span * t)).length
            scored.append((dist, name))
        scored.sort()
        chosen = scored[:2]
        inv = [1.0 / max(dist, 0.015) ** 2 for dist, _ in chosen]
        total = sum(inv) or 1.0
        for (_, name), weight in zip(chosen, inv):
            groups[name].add([vert.index], weight / total, "REPLACE")


def rigid(obj, arm, bone):
    obj.parent = arm
    mod = obj.modifiers.new("Armature", "ARMATURE")
    mod.object = arm
    group = obj.vertex_groups.new(name=bone)
    group.add(list(range(len(obj.data.vertices))), 1.0, "REPLACE")


def make_face(face, female, mats):
    skin, eye_white, iris, pupil, brow, lip, lash = mats
    head_z = 1.62
    sx, sy, sz = (0.132, 0.122, 0.155) if not female else (0.126, 0.116, 0.150)
    if face == "round":
        sx, sz = sx * 1.07, sz * 0.95
    elif face == "long":
        sx, sz = sx * 0.93, sz * 1.08
    elif face == "heart":
        sx *= 1.02
    head = uv_sphere("head", (0, 0.005, head_z), (sx, sy, sz), skin, 28, 16)
    for vert in head.data.vertices:
        x, y, z = vert.co
        if face == "heart" and z < head_z - 0.04:
            vert.co.x *= 0.90
        if face == "soft" and z < head_z:
            vert.co.z = head_z + (z - head_z) * 0.96
        if y < -0.04 and z < head_z - 0.02:
            vert.co.y -= 0.008
    head.data.update()
    ears = [
        uv_sphere("ear", (sign * sx * 0.95, 0.015, head_z - 0.01), (0.026, 0.016, 0.036), skin, 12, 8)
        for sign in (-1, 1)
    ]
    nose_w = 0.016 if face != "long" else 0.014
    if face == "round":
        nose_w = 0.018
    nose = uv_sphere("nose", (0, -sy - 0.012, head_z - 0.018), (nose_w, 0.022, 0.018), skin, 12, 8)
    face_mesh = join(f"Face_{face}", [head, *ears, nose], skin)

    eye_x = 0.046 if face != "round" else 0.050
    eye_z = head_z + (0.012 if face != "long" else 0.006)
    eye_y = -sy - 0.004
    eye_s = 0.028 if face in ("round", "soft") else 0.024
    if face == "long":
        eye_s = 0.022
    eye_parts = []
    brow_parts = []
    for sign in (-1, 1):
        eye_parts.append(uv_sphere("eye", (sign * eye_x, eye_y, eye_z), (eye_s, 0.012, eye_s * 0.92), eye_white, 14, 10))
        eye_parts.append(uv_sphere("iris", (sign * eye_x, eye_y - 0.010, eye_z - 0.001), (eye_s * 0.55, 0.008, eye_s * 0.55), iris, 12, 8))
        eye_parts.append(uv_sphere("pupil", (sign * eye_x, eye_y - 0.015, eye_z - 0.001), (eye_s * 0.28, 0.006, eye_s * 0.28), pupil, 10, 6))
        eye_parts.append(uv_sphere("shine", (sign * eye_x - 0.006, eye_y - 0.018, eye_z + 0.007), (0.005, 0.004, 0.005), eye_white, 8, 6))
        eye_parts.append(cube("lash", (sign * eye_x, eye_y - 0.004, eye_z + eye_s * 0.78), (eye_s * 1.6, 0.006, 0.005), lash))
        brow_z = eye_z + eye_s + (0.016 if face == "heart" else 0.012)
        brow_parts.append(cube(
            "brow", (sign * eye_x, eye_y - 0.002, brow_z),
            (0.042, 0.008, 0.008 if face != "long" else 0.010), brow,
            rot=(0.1, 0, sign * (-0.22 if face == "heart" else -0.06)),
        ))
    eyes = join(f"FaceEyes_{face}", eye_parts)
    brows = join(f"FaceBrows_{face}", brow_parts, brow)
    mouth_w = 0.030 if face != "soft" else 0.036
    mouth = uv_sphere("mouth", (0, -sy - 0.006, head_z - 0.062), (mouth_w, 0.010, 0.009), lip, 12, 8)
    mouth_mesh = join(f"FaceMouth_{face}", [mouth], lip)
    return [face_mesh, eyes, brows, mouth_mesh]


def hair_shell(name, mat, z, rx, ry, rz):
    shell = uv_sphere(name, (0, 0.012, z), (rx, ry, rz), mat, 22, 14)
    for vert in shell.data.vertices:
        if vert.co.z < z - 0.07:
            vert.co.z = z - 0.07 + (vert.co.z - (z - 0.07)) * 0.25
    shell.data.update()
    return shell


def make_hair(style, mat, female):
    z = 1.655
    parts = [hair_shell("cap", mat, z, 0.150 if not female else 0.144, 0.140, 0.125)]
    if style == "tousled":
        tufts = [
            (-0.04, -0.03, 1.78, 0.055, 0.046, 0.062),
            (0.045, -0.035, 1.772, 0.050, 0.044, 0.058),
            (0.0, 0.01, 1.805, 0.062, 0.050, 0.048),
            (-0.08, 0.02, 1.73, 0.044, 0.048, 0.052),
            (0.085, 0.015, 1.725, 0.042, 0.046, 0.050),
            (-0.025, -0.08, 1.75, 0.052, 0.036, 0.040),
            (0.03, 0.075, 1.735, 0.046, 0.040, 0.044),
            (0.06, -0.06, 1.745, 0.038, 0.032, 0.040),
            (-0.055, -0.055, 1.70, 0.036, 0.032, 0.040),
        ]
        for i, (x, y, zz, sx, sy, sz) in enumerate(tufts):
            parts.append(uv_sphere(f"tuft{i}", (x, y, zz), (sx, sy, sz), mat, 10, 8))
    elif style == "bun":
        parts.append(uv_sphere("bun", (0, 0.03, 1.79), (0.068, 0.064, 0.062), mat, 16, 10))
        parts.append(uv_sphere("bun2", (0.012, 0.02, 1.825), (0.038, 0.036, 0.032), mat, 12, 8))
        for sign in (-1, 1):
            parts.append(uv_sphere("side", (sign * 0.10, -0.015, 1.60), (0.028, 0.032, 0.062), mat, 10, 8))
        parts.append(uv_sphere("fringe", (0.015, -0.09, 1.72), (0.062, 0.028, 0.026), mat, 10, 8))
    elif style == "crop":
        parts[0] = hair_shell("cap", mat, z, 0.138, 0.128, 0.078)
    elif style in ("sweep", "side"):
        parts.append(uv_sphere("sweep", (-0.025, -0.055, 1.745), (0.085, 0.036, 0.030), mat, 12, 8))
    elif style == "curly":
        for i in range(12):
            a = TAU * i / 12
            parts.append(uv_sphere(f"curl{i}", (0.11 * sin(a), 0.01 - 0.10 * cos(a), 1.70), (0.032, 0.032, 0.032), mat, 8, 6))
    elif style == "spikes":
        for i, x in enumerate((-0.05, -0.016, 0.016, 0.05)):
            parts.append(uv_sphere(f"spike{i}", (x, -0.01, 1.78), (0.022, 0.022, 0.048), mat, 8, 6))
    elif style == "buzz":
        parts[0] = hair_shell("cap", mat, z, 0.134, 0.124, 0.062)
    elif style == "waves":
        parts.append(uv_sphere("wave", (0, -0.08, 1.715), (0.09, 0.030, 0.026), mat, 12, 8))
        for sign in (-1, 1):
            parts.append(uv_sphere("fall", (sign * 0.105, 0.015, 1.56), (0.032, 0.036, 0.08), mat, 10, 8))
    elif style == "pony":
        parts.append(uv_sphere("tail", (0, 0.11, 1.56), (0.036, 0.042, 0.11), mat, 12, 8))
    elif style == "bob":
        for sign in (-1, 1):
            parts.append(uv_sphere("bob", (sign * 0.105, 0.0, 1.55), (0.036, 0.055, 0.09), mat, 12, 8))
        parts.append(uv_sphere("back", (0, 0.09, 1.55), (0.09, 0.036, 0.09), mat, 12, 8))
    elif style == "twin":
        for sign in (-1, 1):
            parts.append(uv_sphere("twin", (sign * 0.11, 0.03, 1.72), (0.046, 0.044, 0.046), mat, 12, 8))
    elif style == "braid":
        for i in range(5):
            parts.append(uv_sphere(f"braid{i}", (0.015 * sin(i), 0.10, 1.60 - i * 0.04), (0.026, 0.022, 0.028), mat, 8, 6))
    elif style == "shoulder":
        for sign in (-1, 1):
            parts.append(uv_sphere("long", (sign * 0.10, 0.025, 1.48), (0.036, 0.045, 0.13), mat, 12, 8))
        parts.append(uv_sphere("back", (0, 0.10, 1.48), (0.085, 0.036, 0.13), mat, 12, 8))
    elif style == "pixie":
        parts.append(uv_sphere("pixie", (-0.025, -0.065, 1.725), (0.065, 0.028, 0.026), mat, 10, 8))
    mesh = join(f"Hair_{style}", parts, mat)
    return mesh


def limb_cylinder(name, start, end, radius, mat):
    start, end = Vector(start), Vector(end)
    mid = (start + end) * 0.5
    direction = end - start
    obj = cylinder(name, mid, radius, direction.length, mat, 14)
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = direction.to_track_quat("Z", "Y")
    apply_transform(obj)
    return obj


def build_character(female):
    reset()
    skin = material("Skin", (0.86, 0.64, 0.48), 0.48)
    jacket = material("Jacket", (0.27, 0.31, 0.17), 0.72)
    jacket_dark = material("JacketDark", (0.18, 0.21, 0.12), 0.74)
    tee = material("Top", (0.07, 0.11, 0.22) if not female else (0.045, 0.045, 0.05), 0.7)
    trousers = material("Trousers", (0.29, 0.32, 0.19), 0.76)
    pocket = material("Pocket", (0.23, 0.26, 0.15), 0.76)
    belt_mat = material("Belt", (0.27, 0.15, 0.08), 0.55)
    buckle = material("Buckle", (0.62, 0.60, 0.55), 0.32, 0.75)
    shoe = material("Shoe", (0.84, 0.78, 0.66) if not female else (0.60, 0.46, 0.30), 0.55)
    shoe_dark = material("ShoeDark", (0.10, 0.14, 0.26) if not female else (0.70, 0.36, 0.14), 0.5)
    sole = material("Sole", (0.76, 0.72, 0.64) if not female else (0.32, 0.24, 0.18), 0.62)
    hair = material("Hair", (0.15, 0.09, 0.06), 0.62)
    eye_white = material("EyeWhite", (0.96, 0.95, 0.93), 0.22)
    iris = material("Iris", (0.30, 0.18, 0.10), 0.28)
    pupil = material("Pupil", (0.03, 0.025, 0.02), 0.22)
    brow = material("Brow", (0.13, 0.08, 0.05), 0.6)
    lip = material("Lip", (0.64, 0.34, 0.32), 0.42)
    lash = material("Lash", (0.07, 0.045, 0.035), 0.5)
    metal = material("Metal", (0.74, 0.64, 0.34), 0.28, 0.85)
    pin_a = material("PinA", (0.78, 0.24, 0.18), 0.32, 0.35)
    pin_b = material("PinB", (0.18, 0.42, 0.70), 0.32, 0.35)
    pin_c = material("PinC", (0.84, 0.68, 0.22), 0.32, 0.35)
    lanyard_mat = material("Lanyard", (0.12, 0.13, 0.15), 0.58)
    badge = material("Badge", (0.84, 0.78, 0.58), 0.38)
    chevron = material("Chevron", (0.16, 0.18, 0.10), 0.7)

    arm = make_armature(female)
    hip = 0.90 if female else 0.94
    shoulder = 0.19 if female else 0.22

    body_parts = [cylinder("neck", (0, 0, 1.40), 0.042 if female else 0.048, 0.10, skin, 16)]
    if female:
        body_parts.append(loft("midriff", [
            (1.08, 0.118, 0.082, 0, 0),
            (1.16, 0.122, 0.086, 0, 0),
            (1.22, 0.128, 0.088, 0, 0),
        ], skin, 20))
    for sign, side in ((1, "L"), (-1, "R")):
        body_parts.append(limb_cylinder(
            f"upper{side}",
            (sign * shoulder, 0, 1.30),
            (sign * (shoulder + 0.05), 0.02, 1.04),
            0.040 if female else 0.046, skin,
        ))
        body_parts.append(limb_cylinder(
            f"lower{side}",
            (sign * (shoulder + 0.05), 0.02, 1.04),
            (sign * (shoulder + 0.07), 0.03, 0.80),
            0.034 if female else 0.038, skin,
        ))
        body_parts.append(uv_sphere(
            f"hand{side}",
            (sign * (shoulder + 0.08), 0.035, 0.755),
            (0.028, 0.020, 0.038), skin, 12, 8,
        ))
    body = join("Body", body_parts, skin)

    if female:
        top = loft("Top", [
            (1.20, 0.128, 0.090, 0, -0.004),
            (1.28, 0.140, 0.098, 0, -0.006),
            (1.35, 0.136, 0.094, 0, -0.002),
            (1.40, 0.112, 0.078, 0, 0),
        ], tee, 22)
    else:
        top = loft("Top", [
            (1.04, 0.148, 0.098, 0, 0),
            (1.18, 0.156, 0.104, 0, 0),
            (1.30, 0.162, 0.106, 0, 0),
            (1.39, 0.128, 0.086, 0, 0),
        ], tee, 22)

    jacket_parts = [loft("jacket", [
        (1.10 if female else 1.08, 0.150 if female else 0.168, 0.108, 0, 0),
        (1.22, 0.158 if female else 0.178, 0.114, 0, 0),
        (1.32, 0.164 if female else 0.186, 0.116, 0, 0),
        (1.39, 0.140 if female else 0.155, 0.100, 0, 0.002),
    ], jacket, 24)]
    jacket_parts.append(torus("collar", (0, 0.0, 1.385), 0.062, 0.016, jacket_dark, rot=(pi / 2, 0, 0)))
    for sign, side in ((1, "L"), (-1, "R")):
        jacket_parts.append(limb_cylinder(
            f"sleeve{side}",
            (sign * (shoulder - 0.01), 0, 1.30),
            (sign * (shoulder + 0.045), 0.015, 1.08),
            0.052 if female else 0.058, jacket,
        ))
        jacket_parts.append(limb_cylinder(
            f"cuff{side}",
            (sign * (shoulder + 0.04), 0.012, 1.10),
            (sign * (shoulder + 0.05), 0.018, 1.05),
            0.056 if female else 0.062, jacket_dark,
        ))
    for sign in (-1, 1):
        jacket_parts.append(cube("pocket", (sign * 0.065, -0.112, 1.26), (0.042, 0.010, 0.036), jacket_dark))
    jacket_parts.append(uv_sphere("pinA", (-0.05, -0.122, 1.32), (0.012, 0.006, 0.012), pin_a, 10, 6))
    jacket_parts.append(uv_sphere("pinB", (-0.026, -0.123, 1.316), (0.010, 0.006, 0.010), pin_b, 10, 6))
    jacket_parts.append(uv_sphere("pinC", (-0.072, -0.121, 1.310), (0.009, 0.005, 0.009), pin_c, 10, 6))
    if not female:
        jacket_parts.append(cube("chevron", (-(shoulder + 0.06), -0.05, 1.24), (0.010, 0.026, 0.020), chevron))
    jacket_mesh = join("Jacket", jacket_parts, jacket)

    waist = 1.06 if female else hip + 0.05
    trouser_parts = [loft("seat", [
        (hip - 0.10, 0.145 if female else 0.155, 0.102, 0, 0),
        (hip + 0.01, 0.150 if female else 0.160, 0.105, 0, 0),
        (waist, 0.132 if female else 0.148, 0.094, 0, 0),
    ], trousers, 22)]
    for sign, side in ((1, "L"), (-1, "R")):
        trouser_parts.append(loft(f"leg{side}", [
            (0.11, 0.060, 0.056, sign * 0.085, 0),
            (0.22, 0.066, 0.060, sign * 0.088, 0),
            (0.40, 0.074, 0.068, sign * 0.090, 0),
            (0.62, 0.082, 0.074, sign * 0.088, 0),
            (hip - 0.02, 0.090, 0.080, sign * 0.080, 0),
        ], trousers, 16))
        trouser_parts.append(cube("cargo", (sign * 0.145, 0.0, 0.58), (0.028, 0.062, 0.080), pocket))
        trouser_parts.append(cube("flap", (sign * 0.148, -0.004, 0.655), (0.030, 0.064, 0.016), trousers))
        trouser_parts.append(cylinder("cuff", (sign * 0.085, 0, 0.135), 0.068, 0.042, pocket, 14))
    trouser_mesh = join("Trousers", trouser_parts, trousers)

    belt = join("Belt", [
        torus("band", (0, 0, (1.02 if female else hip + 0.02)), 0.128 if female else 0.138, 0.013, belt_mat, rot=(pi / 2, 0, 0)),
        cube("buckle", (0, -0.132, (1.02 if female else hip + 0.02)), (0.026, 0.010, 0.020), buckle),
    ], belt_mat)

    shoe_parts = []
    for sign, side in ((1, "L"), (-1, "R")):
        shoe_parts.append(cube("upper", (sign * 0.09, -0.03, 0.078), (0.054, 0.105, 0.046), shoe))
        shoe_parts.append(uv_sphere("toe", (sign * 0.09, -0.125, 0.062), (0.050, 0.044, 0.034), shoe, 12, 8))
        shoe_parts.append(cube("heel", (sign * 0.09, 0.05, 0.068), (0.050, 0.038, 0.040), shoe_dark))
        shoe_parts.append(cube("sole", (sign * 0.09, -0.03, 0.024), (0.058, 0.122, 0.018), sole))
        shoe_parts.append(cube("lace", (sign * 0.09, -0.035, 0.112), (0.028, 0.046, 0.010), shoe_dark))
    shoes = join("Shoes", shoe_parts, shoe)

    lanyard = join("Lanyard", [
        limb_cylinder("cordL", (-0.028, -0.02, 1.38), (-0.012, -0.10, 1.20), 0.005, lanyard_mat),
        limb_cylinder("cordR", (0.028, -0.02, 1.38), (0.012, -0.10, 1.20), 0.005, lanyard_mat),
        cube("pass", (0, -0.118, 1.155), (0.026, 0.007, 0.036), badge),
        uv_sphere("pendant", (0, -0.112, 1.195), (0.012, 0.006, 0.012), metal, 10, 6),
    ], lanyard_mat)

    face_mats = (skin, eye_white, iris, pupil, brow, lip, lash)
    face_meshes = []
    for face in ("concept", "round", "long", "heart", "soft"):
        face_meshes.extend(make_face(face, female, face_mats))

    styles = (
        ["bun", "pony", "bob", "twin", "braid", "shoulder", "pixie", "waves"]
        if female else
        ["tousled", "crop", "sweep", "curly", "spikes", "buzz", "waves", "side"]
    )
    hair_meshes = [make_hair(style, hair, female) for style in styles]

    skin_to(body, arm, ["Neck", "Chest", "UpperArm.L", "LowerArm.L", "Hand.L", "UpperArm.R", "LowerArm.R", "Hand.R", "Spine"])
    skin_to(top, arm, ["Hips", "Spine", "Chest"])
    skin_to(jacket_mesh, arm, ["Spine", "Chest", "UpperArm.L", "UpperArm.R"])
    skin_to(trouser_mesh, arm, ["Hips", "UpperLeg.L", "UpperLeg.R", "LowerLeg.L", "LowerLeg.R"])
    rigid(belt, arm, "Hips")
    skin_to(shoes, arm, ["Foot.L", "Foot.R", "LowerLeg.L", "LowerLeg.R"])
    rigid(lanyard, arm, "Chest")
    for mesh in face_meshes + hair_meshes:
        rigid(mesh, arm, "Head")

    animate(arm)
    return arm


def animate(arm):
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode="POSE")
    scene = bpy.context.scene
    scene.render.fps = 24
    if arm.animation_data is None:
        arm.animation_data_create()

    def key(frame, poses):
        scene.frame_set(frame)
        for name, rot in poses.items():
            pb = arm.pose.bones[name]
            pb.rotation_mode = "XYZ"
            pb.rotation_euler = rot
            pb.keyframe_insert("rotation_euler", frame=frame)

    def stash(name):
        action = arm.animation_data.action
        action.name = name
        track = arm.animation_data.nla_tracks.new()
        track.name = name
        track.strips.new(name, int(action.frame_range[0]), action)
        arm.animation_data.action = None

    idle = {
        "Chest": (0.015, 0, 0), "Head": (0, 0, 0.02),
        "UpperArm.L": (0.06, 0, 0.08), "UpperArm.R": (0.06, 0, -0.08),
        "LowerArm.L": (0.12, 0, 0), "LowerArm.R": (0.12, 0, 0),
    }
    idle_b = {
        "Chest": (0.0, 0, 0), "Head": (0.015, 0, -0.015),
        "UpperArm.L": (0.04, 0, 0.07), "UpperArm.R": (0.04, 0, -0.07),
        "LowerArm.L": (0.10, 0, 0), "LowerArm.R": (0.10, 0, 0),
    }
    key(1, idle)
    key(24, idle_b)
    key(48, idle)
    stash("Idle")

    walk_a = {
        "UpperLeg.L": (0.42, 0, 0), "UpperLeg.R": (-0.32, 0, 0),
        "LowerLeg.L": (0.08, 0, 0), "LowerLeg.R": (0.40, 0, 0),
        "UpperArm.L": (-0.32, 0, 0.08), "UpperArm.R": (0.32, 0, -0.08),
        "Chest": (0.03, 0, 0.03),
    }
    walk_b = {
        "UpperLeg.L": (-0.32, 0, 0), "UpperLeg.R": (0.42, 0, 0),
        "LowerLeg.L": (0.40, 0, 0), "LowerLeg.R": (0.08, 0, 0),
        "UpperArm.L": (0.32, 0, 0.08), "UpperArm.R": (-0.32, 0, -0.08),
        "Chest": (0.03, 0, -0.03),
    }
    key(1, walk_a)
    key(12, walk_b)
    key(24, walk_a)
    stash("Walk")

    run_a = {k: (v[0] * 1.4, v[1], v[2]) for k, v in walk_a.items()}
    run_b = {k: (v[0] * 1.4, v[1], v[2]) for k, v in walk_b.items()}
    key(1, run_a)
    key(8, run_b)
    key(16, run_a)
    stash("Run")
    bpy.ops.object.mode_set(mode="OBJECT")


def export_glb(path):
    bpy.ops.export_scene.gltf(
        filepath=str(path),
        export_format="GLB",
        export_animations=True,
        export_animation_mode="NLA_TRACKS",
        export_skins=True,
        export_apply=False,
        export_yup=True,
    )


def main():
    for female, name in ((False, "boy.glb"), (True, "girl.glb")):
        build_character(female)
        export_glb(OUT / name)
        print("wrote", OUT / name)


if __name__ == "__main__":
    main()
