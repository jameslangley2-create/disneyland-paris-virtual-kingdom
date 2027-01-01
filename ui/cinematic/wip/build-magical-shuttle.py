# Stylised Setra-like Magical Shuttle.
# Blender: door on +X, nose at -Y, +Z up.
import bpy, bmesh, math, os
from mathutils import Vector

OUT_DIR = "/tmp/shuttle-art"
GLB = os.path.join(OUT_DIR, "magical-shuttle.glb")
PREVIEW = os.path.join(OUT_DIR, "preview")
os.makedirs(PREVIEW, exist_ok=True)

LENGTH = 12.40
WIDTH = 2.56
HEIGHT = 3.64
NOSE = -LENGTH / 2
REAR = LENGTH / 2
WHEEL_R = 0.54
DOOR_SIDE = 1.0
DOOR_Y = -2.05
BODY_START = NOSE + 0.18
NOSE_SPAN = 2.45

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def clamp(v, a, b):
    return max(a, min(b, v))


def smooth(t):
    t = clamp(t, 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def lerp(a, b, t):
    return a + (b - a) * t


def new_mat(name, color, rough=0.22, metal=0.0, emit=None, alpha=1.0, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
        if "Coat Roughness" in bsdf.inputs:
            bsdf.inputs["Coat Roughness"].default_value = 0.06
    if emit:
        bsdf.inputs["Emission Color"].default_value = (*emit, 1.0)
        bsdf.inputs["Emission Strength"].default_value = 3.2
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        m.blend_method = "BLEND"
        if hasattr(m, "shadow_method"):
            m.shadow_method = "NONE"
    return m


def image_mat(name, path, rough=0.14, coat=0.55):
    m = new_mat(name, (1, 1, 1), rough=rough, metal=0.04, coat=coat)
    tex = m.node_tree.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(path)
    tex.image.colorspace_settings.name = "sRGB"
    m.node_tree.links.new(tex.outputs["Color"], m.node_tree.nodes["Principled BSDF"].inputs["Base Color"])
    return m


MAT = {
    "livery_l": image_mat("livery_l", os.path.join(OUT_DIR, "livery-left.png")),
    "livery_r": image_mat("livery_r", os.path.join(OUT_DIR, "livery-right.png")),
    "roof": new_mat("roof", (0.95, 0.93, 0.88), rough=0.34, coat=0.12),
    "glass": new_mat("glass", (0.025, 0.04, 0.055), rough=0.05, metal=0.22, alpha=0.82),
    "screen": new_mat("screen", (0.02, 0.035, 0.05), rough=0.04, metal=0.28, alpha=0.9),
    "black": new_mat("black", (0.018, 0.018, 0.022), rough=0.36),
    "chrome": new_mat("chrome", (0.84, 0.86, 0.88), rough=0.08, metal=0.95),
    "lamp": new_mat("lamp", (1.0, 0.96, 0.86), rough=0.1, emit=(1.0, 0.94, 0.76)),
    "amber": new_mat("amber", (1.0, 0.55, 0.08), rough=0.18, emit=(1.0, 0.42, 0.04)),
    "tail": new_mat("tail", (0.62, 0.04, 0.06), rough=0.16, emit=(0.75, 0.03, 0.04)),
    "rubber": new_mat("rubber", (0.025, 0.025, 0.03), rough=0.74),
    "hub": new_mat("hub", (0.76, 0.05, 0.09), rough=0.2, metal=0.28, coat=0.35),
    "gold": new_mat("gold", (0.90, 0.72, 0.28), rough=0.16, metal=0.78),
    "interior": new_mat("interior", (0.07, 0.06, 0.055), rough=0.76),
    "step": new_mat("step", (0.42, 0.36, 0.30), rough=0.46),
    "seat": new_mat("seat", (0.36, 0.14, 0.16), rough=0.56),
    "dest": image_mat("dest", os.path.join(OUT_DIR, "destination.png"), rough=0.32, coat=0.1),
    "yellow": new_mat("yellow", (0.95, 0.74, 0.16), rough=0.14, metal=0.04, coat=0.5),
    "red": new_mat("red", (0.74, 0.05, 0.11), rough=0.13, metal=0.05, coat=0.62),
    "mirror": new_mat("mirror", (0.72, 0.05, 0.09), rough=0.16, metal=0.12, coat=0.4),
    "skirt": new_mat("skirt", (0.06, 0.055, 0.055), rough=0.55),
}


def link(obj):
    scene.collection.objects.link(obj)
    return obj


def finish(obj, material):
    if material and material.name not in [s.material.name for s in obj.material_slots if s.material]:
        obj.data.materials.append(material)
    if obj.type == "MESH":
        for p in obj.data.polygons:
            p.use_smooth = True
    return obj


def cube(name, loc, scale, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(obj, material)


def cyl(name, loc, radius, depth, material, rot=(0, 0, 0), verts=28):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    return finish(obj, material)


def sphere(name, loc, radius, material, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=radius, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(obj, material)


def mesh_from_bm(name, bm, material):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new(name, me)
    link(obj)
    return finish(obj, material)


def station(y):
    t = (y - NOSE) / LENGTH
    nose = smooth(clamp((NOSE + NOSE_SPAN - y) / NOSE_SPAN, 0, 1))
    rear = smooth(clamp((t - 0.93) / 0.07, 0, 1))
    half_w = (WIDTH * 0.5) * (1.0 - 0.07 * nose) * (1.0 - 0.04 * rear)
    z_skirt = 0.40 + 0.02 * nose
    z_sill = 1.96
    z_header = 3.14 - 0.22 * nose
    z_roof = HEIGHT - 0.48 * (nose ** 1.05) - 0.04 * rear
    rake = 1.38 * nose
    return {
        "half_w": half_w, "z_skirt": z_skirt, "z_sill": z_sill,
        "z_header": z_header, "z_roof": z_roof, "rear": rear, "t": t,
        "nose": nose, "rake": rake,
    }


def ring(y):
    s = station(y)
    hw = s["half_w"]
    hw_top = hw * (0.97 - 0.04 * s["nose"])

    def yy(z):
        if s["nose"] <= 0.001:
            return y
        u = clamp((z - s["z_skirt"]) / max(0.25, s["z_roof"] - s["z_skirt"]), 0, 1)
        return y + s["rake"] * (u ** 1.12)

    right = [
        (hw * 0.88, s["z_skirt"]),
        (hw * 0.99, s["z_skirt"] + 0.16),
        (hw, 1.02),
        (hw, s["z_sill"]),
        (hw, (s["z_sill"] + s["z_header"]) * 0.5),
        (hw * 0.995, s["z_header"]),
        (hw_top * 0.96, s["z_roof"] - 0.16),
        (hw_top * 0.58, s["z_roof"]),
        (hw_top * 0.24, s["z_roof"] + 0.03),
        (0.0, s["z_roof"] + 0.045),
    ]
    pts = [(x, yy(z), z) for x, z in right]
    for x, z in reversed(right[:-1]):
        pts.append((-x, yy(z), z))
    pts.append((0.0, y, s["z_skirt"] - 0.02))
    return pts, s


def face_kind(cx, cz, s, y):
    side = abs(cx) > s["half_w"] * 0.55
    if s["nose"] > 0.42 and cz > 1.74 and cz < s["z_header"] + 0.02 and abs(cx) < s["half_w"] * 0.90:
        return "glass"
    if cz >= s["z_roof"] - 0.22:
        return "roof"
    if side and s["z_sill"] - 0.02 <= cz <= s["z_header"] + 0.03 and s["rear"] < 0.4 and s["nose"] < 0.55:
        return "glass"
    if side and 0.56 < cz < s["z_sill"] and y < REAR - 0.18 and s["nose"] < 0.72:
        return "livery_r" if cx > 0 else "livery_l"
    if cz < 0.56:
        return "skirt"
    if s["rear"] > 0.25 or y > REAR - 0.35:
        return "yellow"
    if s["t"] < 0.55:
        return "red"
    return "yellow"


def in_door(cx, cz, y, s):
    return cx * DOOR_SIDE > s["half_w"] * 0.40 and (DOOR_Y - 0.72) < y < (DOOR_Y + 0.72) and 0.42 < cz < 2.82


def in_wheel_well(cx, cz, y, s):
    if abs(cx) < s["half_w"] * 0.52 or cz > 1.14:
        return False
    for wy in (NOSE + 1.78, 2.42, 3.68):
        if abs(y - wy) < 0.64 and cz < 1.10:
            return True
    return False


def build_hull():
    count = 64
    rings = []
    for i in range(count + 1):
        eased = (i / count) ** 0.86
        y = lerp(BODY_START, REAR - 0.06, eased)
        rings.append((y,) + ring(y))
    bm = bmesh.new()
    uv_lay = bm.loops.layers.uv.new("UVMap")
    grid = [[bm.verts.new(p) for p in pts] for _, pts, _ in rings]
    n = len(grid[0])
    records = []
    for i in range(len(grid) - 1):
        y = (rings[i][0] + rings[i + 1][0]) * 0.5
        s = rings[i][2]
        for k in range(n):
            verts = [grid[i][k], grid[i][(k + 1) % n], grid[i + 1][(k + 1) % n], grid[i + 1][k]]
            cx = sum(v.co.x for v in verts) / 4
            cz = sum(v.co.z for v in verts) / 4
            if in_door(cx, cz, y, s) or in_wheel_well(cx, cz, y, s):
                continue
            face = bm.faces.new(verts)
            records.append((face, cx, cz, y, s))
    rear_y = rings[-1][0]
    rear_s = rings[-1][2]
    rear_c = bm.verts.new((0.0, rear_y + 0.04, (rear_s["z_skirt"] + rear_s["z_roof"]) * 0.5))
    for k in range(n):
        face = bm.faces.new([rear_c, grid[-1][k], grid[-1][(k + 1) % n]])
        records.append((face, 0.0, rear_c.co.z, rear_y, rear_s))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    order = ["livery_l", "livery_r", "roof", "glass", "red", "yellow", "skirt"]
    index = {name: i for i, name in enumerate(order)}
    for face, cx, cz, y, s in records:
        kind = face_kind(cx, cz, s, y)
        face.material_index = index[kind]
        for loop in face.loops:
            co = loop.vert.co
            # Texture left is the yellow rear. The +X flank is seen with the
            # nose on the right, so that side uses the pre-mirrored texture
            # and a reversed U.
            u = clamp((REAR - co.y) / LENGTH, 0, 1)
            if cx > 0:
                u = 1.0 - u
            v = clamp((co.z - 0.54) / 1.48, 0, 1)
            loop[uv_lay].uv = (u, v)
    me = bpy.data.meshes.new("shuttle-hull")
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new("shuttle-hull", me)
    link(obj)
    for name in order:
        obj.data.materials.append(MAT[name])
    for p in obj.data.polygons:
        p.use_smooth = True
    return obj


def front_y(x, z):
    """Y of the curved nose. Centre bows forward; brow and corners rake back."""
    s = station(BODY_START)
    uu = clamp((z - s["z_skirt"]) / max(0.25, s["z_roof"] - s["z_skirt"]), 0, 1)
    ring_y = BODY_START + s["rake"] * (uu ** 1.12)
    edge = clamp(abs(x) / max(0.2, s["half_w"] * 0.98), 0, 1)
    bow = (1.0 - edge * edge) * 0.28
    return ring_y - bow


def build_nose_cap():
    s = station(BODY_START)
    cols, rows = 28, 22
    bm = bmesh.new()
    grid = []
    for j in range(rows + 1):
        z = lerp(s["z_skirt"] - 0.01, s["z_roof"] + 0.02, j / rows)
        # Width follows the nose ring so the cap meets the body.
        half = s["half_w"] * (0.98 + 0.02 * math.sin(clamp((z - 0.4) / 2.4, 0, 1) * math.pi))
        row = []
        for i in range(cols + 1):
            x = lerp(-half, half, i / cols)
            row.append(bm.verts.new((x, front_y(x, z), z)))
        grid.append(row)
    faces = []
    for j in range(rows):
        for i in range(cols):
            face = bm.faces.new([grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]])
            faces.append(face)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("shuttle-nose")
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new("shuttle-nose", me)
    link(obj)
    order = ["red", "glass", "roof", "black"]
    for name in order:
        obj.data.materials.append(MAT[name])
    for poly in obj.data.polygons:
        zs = [obj.data.vertices[i].co.z for i in poly.vertices]
        xs = [obj.data.vertices[i].co.x for i in poly.vertices]
        cz = sum(zs) / len(zs)
        cx = sum(xs) / len(xs)
        if cz > s["z_roof"] - 0.16:
            poly.material_index = 2
        elif 1.76 < cz < s["z_header"] - 0.02 and abs(cx) < s["half_w"] * 0.86:
            poly.material_index = 1
        elif cz > s["z_header"] - 0.04:
            poly.material_index = 3
        else:
            poly.material_index = 0
        poly.use_smooth = True
    return obj


def grid_surface(name, material, xs, zs, y_fn, inset=0.0):
    bm = bmesh.new()
    rows = []
    for z in zs:
        row = []
        for x in xs:
            row.append(bm.verts.new((x, y_fn(x, z) + inset, z)))
        rows.append(row)
    for j in range(len(zs) - 1):
        for i in range(len(xs) - 1):
            bm.faces.new([rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return mesh_from_bm(name, bm, material)


def build_nose():
    # Proud glass so the curved windscreen reads in front of the hull cap.
    sx = [lerp(-1.08, 1.08, i / 28) for i in range(29)]
    sz = [lerp(1.82, 2.98, j / 14) for j in range(15)]
    grid_surface("shuttle-windscreen", MAT["screen"], sx, sz, front_y, inset=-0.018)

    frame_x = [lerp(-1.14, 1.14, i / 24) for i in range(25)]
    grid_surface("screen-brow", MAT["black"], frame_x, [2.96, 3.10], front_y, inset=-0.028)
    grid_surface("screen-sill", MAT["black"], frame_x, [1.70, 1.84], front_y, inset=-0.028)
    sz = [lerp(1.78, 3.04, j / 12) for j in range(13)]
    for xa, xb in ((-1.14, -1.04), (1.04, 1.14)):
        grid_surface("screen-post", MAT["black"], [xa, xb], sz, front_y, inset=-0.028)

    dest_z = 3.20
    dest_y = front_y(0, dest_z) - 0.05
    cube("dest-box", (0, dest_y + 0.03, dest_z), (1.38, 0.06, 0.24), MAT["black"])
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, dest_y - 0.02, dest_z), rotation=(math.pi / 2, 0, 0))
    dest = bpy.context.active_object
    dest.name = "dest-face"
    dest.scale = (1.28, 0.18, 1)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    finish(dest, MAT["dest"])

    gy = front_y(0, 1.22) - 0.03
    cube("grille-bay", (0, gy, 1.20), (0.76, 0.045, 0.26), MAT["black"])
    for i in range(5):
        cube("slat", (0, gy - 0.02, 1.10 + i * 0.046), (0.66, 0.016, 0.013), MAT["chrome"])

    for x in (-0.72, 0.72):
        ly = front_y(x, 1.22) - 0.025
        sphere("lamp-housing", (x, ly, 1.22), 0.16, MAT["chrome"], scale=(1.28, 0.32, 0.64))
        sphere("headlamp", (x, ly - 0.035, 1.22), 0.125, MAT["lamp"], scale=(1.22, 0.30, 0.56))
        fy = front_y(x, 0.74) - 0.02
        sphere("foglamp", (x, fy, 0.74), 0.05, MAT["lamp"], scale=(1.25, 0.4, 0.7))

    by = front_y(0, 0.48) - 0.03
    cube("bumper", (0, by, 0.46), (2.18, 0.12, 0.13), MAT["black"])
    cube("bumper-trim", (0, by - 0.05, 0.52), (2.10, 0.024, 0.02), MAT["chrome"])

    for x, tilt in ((-0.26, 0.16), (0.30, -0.10)):
        wy = front_y(x, 1.94) - 0.04
        cube("wiper", (x, wy, 1.94), (0.52, 0.012, 0.016), MAT["black"], rot=(0.55, 0, tilt))

    for side in (-1, 1):
        root_y = front_y(side * 1.02, 2.48) + 0.22
        cube("mirror-arm", (side * 1.40, root_y, 2.52), (0.48, 0.042, 0.042), MAT["black"])
        cube("mirror-drop", (side * 1.64, root_y - 0.10, 2.26), (0.038, 0.038, 0.40), MAT["black"])
        cube("mirror", (side * 1.66, root_y - 0.16, 1.98), (0.10, 0.17, 0.44), MAT["mirror"])
        cube("mirror-glass", (side * 1.715, root_y - 0.16, 1.98), (0.014, 0.12, 0.32), MAT["chrome"])

    cube("cabin-front", (0, NOSE + 1.55, 2.15), (1.55, 0.04, 1.05), MAT["interior"])


def build_rear():
    y = REAR + 0.01
    cube("rear-face", (0, y, 1.88), (2.28, 0.07, 2.15), MAT["yellow"])
    cube("rear-glass", (0, y + 0.045, 2.64), (1.68, 0.035, 0.66), MAT["glass"])
    cube("rear-brow", (0, y + 0.03, 3.08), (1.86, 0.04, 0.07), MAT["black"])
    for x in (-0.86, 0.86):
        cube("tail", (x, y + 0.05, 1.40), (0.26, 0.045, 0.40), MAT["tail"])
        cube("indicator", (x, y + 0.05, 1.78), (0.26, 0.045, 0.11), MAT["amber"])
        cube("reverse", (x, y + 0.05, 1.10), (0.20, 0.035, 0.09), MAT["lamp"])
    cube("rear-bumper", (0, y + 0.03, 0.54), (2.22, 0.12, 0.15), MAT["black"])
    cube("rear-plate", (0, y + 0.06, 0.84), (0.50, 0.02, 0.15), MAT["chrome"])


def build_trim():
    for side in (-1, 1):
        x = side * (WIDTH * 0.5 + 0.014)
        cube("header", (x, 0.35, 3.16), (0.045, 8.8, 0.065), MAT["black"])
        cube("sill", (x, 0.35, 1.96), (0.045, 8.8, 0.055), MAT["black"])
        cube("roof-band", (side * (WIDTH * 0.5 + 0.012), 0.1, 3.38), (0.05, 9.6, 0.18), MAT["roof"])
        for i in range(10):
            y = -3.55 + i * 0.98
            if y < NOSE + 2.35:
                continue
            if side == DOOR_SIDE and (DOOR_Y - 0.9) < y < (DOOR_Y + 0.9):
                continue
            cube("pillar", (side * (WIDTH * 0.5 + 0.022), y, 2.56), (0.04, 0.055, 1.14), MAT["black"])
        # Proud tinted glass so the window band reads as one piece.
        glass = cube("side-glass", (side * (WIDTH * 0.5 + 0.006), 0.4, 2.56), (0.02, 8.5, 1.08), MAT["glass"])
        glass.name = "side-glass"
    cube("roof-panel", (0, 0.2, HEIGHT - 0.01), (WIDTH - 0.42, LENGTH - 2.8, 0.05), MAT["roof"])
    for i in range(6):
        for side in (-0.48, 0.48):
            cube("seat", (side, -1.6 + i * 1.02, 1.48), (0.40, 0.38, 0.46), MAT["seat"])
            cube("seat-back", (side, -1.44 + i * 1.02, 1.78), (0.40, 0.07, 0.40), MAT["seat"])


def build_door():
    side = DOOR_SIDE
    x_skin = side * (WIDTH * 0.5)
    cube("door-recess", (x_skin - side * 0.16, DOOR_Y, 1.62), (0.26, 1.36, 2.22), MAT["interior"])
    cube("cabin", (x_skin - side * 0.78, DOOR_Y, 1.50), (0.86, 1.16, 1.84), MAT["interior"])
    cube("lintel", (x_skin + side * 0.02, DOOR_Y, 2.82), (0.07, 1.46, 0.07), MAT["black"])
    cube("jamb-a", (x_skin + side * 0.02, DOOR_Y - 0.70, 1.62), (0.07, 0.06, 2.30), MAT["black"])
    cube("jamb-b", (x_skin + side * 0.02, DOOR_Y + 0.70, 1.62), (0.07, 0.06, 2.30), MAT["black"])
    cube("door-leaf-a", (x_skin + side * 0.045, DOOR_Y - 0.32, 1.58), (0.035, 0.58, 2.10), MAT["screen"])
    cube("door-leaf-b", (x_skin + side * 0.045, DOOR_Y + 0.32, 1.58), (0.035, 0.58, 2.10), MAT["screen"])
    cube("door-frame-a", (x_skin + side * 0.03, DOOR_Y - 0.32, 1.58), (0.018, 0.62, 2.16), MAT["black"])
    cube("door-frame-b", (x_skin + side * 0.03, DOOR_Y + 0.32, 1.58), (0.018, 0.62, 2.16), MAT["black"])
    cube("door-rail-a", (x_skin + side * 0.05, DOOR_Y - 0.32, 1.58), (0.016, 0.62, 0.035), MAT["chrome"])
    cube("door-rail-b", (x_skin + side * 0.05, DOOR_Y + 0.32, 1.58), (0.016, 0.62, 0.035), MAT["chrome"])
    cube("step-1", (x_skin - side * 0.46, DOOR_Y, 0.88), (0.40, 1.00, 0.07), MAT["step"])
    cube("step-2", (x_skin - side * 0.16, DOOR_Y, 0.58), (0.40, 1.00, 0.07), MAT["step"])
    cube("step-3", (x_skin - side * 0.08, DOOR_Y, 0.30), (0.36, 1.02, 0.07), MAT["step"])
    cube("step-well", (x_skin - side * 0.20, DOOR_Y, 0.40), (0.66, 1.08, 0.06), MAT["interior"])
    inside = bpy.data.objects.new("door-inside", None)
    link(inside)
    inside.location = (x_skin - side * 0.70, DOOR_Y, 0.95)
    outside = bpy.data.objects.new("door-outside", None)
    link(outside)
    outside.location = (x_skin + side * 0.95, DOOR_Y, 0.0)


def build_wheels():
    spots = [
        ("wheel-fl", DOOR_SIDE * 1.14, NOSE + 1.78),
        ("wheel-fr", -DOOR_SIDE * 1.14, NOSE + 1.78),
        ("wheel-rl", DOOR_SIDE * 1.14, 2.42),
        ("wheel-rr", -DOOR_SIDE * 1.14, 2.42),
        ("wheel-rl2", DOOR_SIDE * 1.14, 3.68),
        ("wheel-rr2", -DOOR_SIDE * 1.14, 3.68),
    ]
    for name, x, y in spots:
        pivot = bpy.data.objects.new(name, None)
        link(pivot)
        pivot.location = (x, y, WHEEL_R)
        outward = 1 if x > 0 else -1
        tyre = cyl(name + "-tyre", (0, 0, 0), WHEEL_R, 0.34, MAT["rubber"], rot=(0, math.pi / 2, 0), verts=32)
        hub = cyl(name + "-hub", (outward * 0.015, 0, 0), 0.33, 0.36, MAT["hub"], rot=(0, math.pi / 2, 0), verts=24)
        cap = cyl(name + "-cap", (outward * 0.03, 0, 0), 0.11, 0.38, MAT["gold"], rot=(0, math.pi / 2, 0), verts=18)
        for part in (tyre, hub, cap):
            part.parent = pivot
        arch_col = MAT["red"] if y < 0.4 else MAT["yellow"]
        bpy.ops.mesh.primitive_torus_add(
            major_radius=0.64, minor_radius=0.055, major_segments=28, minor_segments=10,
            location=(x + outward * 0.05, y, WHEEL_R + 0.01),
            rotation=(0, math.pi / 2, 0),
        )
        arch = bpy.context.active_object
        arch.name = name + "-arch"
        arch.scale = (1.0, 1.0, 0.62)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        finish(arch, arch_col)
        bpy.ops.mesh.primitive_torus_add(
            major_radius=0.58, minor_radius=0.03, major_segments=22, minor_segments=8,
            location=(x - outward * 0.01, y, WHEEL_R),
            rotation=(0, math.pi / 2, 0),
        )
        lip = bpy.context.active_object
        lip.name = name + "-well"
        lip.scale = (1.0, 1.0, 0.64)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        finish(lip, MAT["skirt"])
        well = cube(name + "-wellbox", (x - outward * 0.16, y, 0.62), (0.28, 1.15, 0.85), MAT["skirt"])
        well.name = name + "-wellbox"


def setup_preview():
    bpy.ops.mesh.primitive_plane_add(size=36, location=(0, 0, 0))
    ground = bpy.context.active_object
    ground.name = "preview-ground"
    finish(ground, new_mat("ground", (0.62, 0.60, 0.56), rough=0.85))
    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy = 4.4
    sun.angle = 0.16
    sun.color = (1.0, 0.93, 0.82)
    sun_obj = bpy.data.objects.new("sun", sun)
    link(sun_obj)
    sun_obj.rotation_euler = (math.radians(50), math.radians(10), math.radians(32))
    world = bpy.data.worlds.new("world")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (0.58, 0.74, 0.90, 1)
    bg.inputs[1].default_value = 0.85
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 1100
    scene.render.resolution_y = 640
    scene.render.image_settings.file_format = "PNG"
    if hasattr(scene, "eevee"):
        scene.eevee.taa_render_samples = 8


def aim(name, loc, target):
    data = bpy.data.cameras.new(name)
    data.lens = 40
    cam = bpy.data.objects.new(name, data)
    link(cam)
    cam.location = loc
    cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return cam


def render_views():
    if os.environ.get("SHUTTLE_SKIP_RENDER"):
        return
    views = {
        "side": ((DOOR_SIDE * 13.6, 0.1, 1.8), (0.0, 0.0, 1.65)),
        "side-far": ((-DOOR_SIDE * 13.6, 0.1, 1.8), (0.0, 0.0, 1.65)),
        "front": ((0.4, -12.4, 1.65), (0.0, -5.4, 1.7)),
        "quarter": ((DOOR_SIDE * 7.2, -9.6, 1.7), (0.0, -2.2, 1.55)),
        "rear": ((5.8, 10.2, 1.85), (0.0, 4.8, 1.6)),
        "door-open": ((DOOR_SIDE * 4.6, DOOR_Y - 0.1, 1.2), (DOOR_SIDE * 0.6, DOOR_Y, 1.05)),
    }
    for name, (loc, target) in views.items():
        opened = name == "door-open"
        leaves = (
            ("door-leaf-a", -0.68), ("door-leaf-b", 0.68),
            ("door-frame-a", -0.68), ("door-frame-b", 0.68),
            ("door-rail-a", -0.68), ("door-rail-b", 0.68),
        )
        if opened:
            for leaf, delta in leaves:
                obj = bpy.data.objects.get(leaf)
                if obj:
                    obj.location.y += delta
        scene.camera = aim("cam-" + name, loc, target)
        scene.render.filepath = os.path.join(PREVIEW, name + ".png")
        bpy.ops.render.render(write_still=True)
        print("rendered", name, flush=True)
        if opened:
            for leaf, delta in leaves:
                obj = bpy.data.objects.get(leaf)
                if obj:
                    obj.location.y -= delta


def export_glb():
    keep = []
    for obj in scene.objects:
        if obj.name.startswith("preview") or obj.name.startswith("cam-") or obj.type == "LIGHT":
            continue
        keep.append(obj)
    bpy.ops.object.select_all(action="DESELECT")
    for obj in keep:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = keep[0]
    bpy.ops.export_scene.gltf(
        filepath=GLB,
        export_format="GLB",
        export_apply=True,
        export_yup=True,
        export_materials="EXPORT",
        export_cameras=False,
        export_lights=False,
        use_selection=True,
    )
    print("exported", GLB, os.path.getsize(GLB), flush=True)


build_hull()
build_nose_cap()
build_nose()
build_rear()
build_trim()
build_door()
build_wheels()
setup_preview()
render_views()
export_glb()
