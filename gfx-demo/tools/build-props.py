# Original street furniture and a horse-drawn tram for the graphics demo.
# Run: blender -b -P gfx-demo/tools/build-props.py
import math
import os
import bpy

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT = os.path.join(ROOT, "models")
os.makedirs(OUT, exist_ok=True)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def mat(name, color, metallic=0.0, roughness=0.55, emission=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emission:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1)
        bsdf.inputs["Emission Strength"].default_value = 2.4
    return m


def assign(obj, material):
    obj.data.materials.append(material)
    return obj


def cylinder(name, radius, depth, loc, material, verts=16):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    return assign(obj, material)


def cube(name, scale, loc, material):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    return assign(obj, material)


def uv_sphere(name, radius, loc, material, segs=12):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=segs // 2, radius=radius, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    return assign(obj, material)


def export(path):
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_apply=True)


def lamp_post():
    reset()
    iron = mat("iron", (0.07, 0.12, 0.11), 0.82, 0.34)
    brass = mat("brass", (0.62, 0.48, 0.22), 0.9, 0.28)
    glass = mat("glass", (0.95, 0.86, 0.62), 0.0, 0.12, emission=(1.0, 0.82, 0.45))
    cylinder("base", 0.18, 0.22, (0, 0, 0.11), iron, 12)
    cylinder("foot", 0.09, 0.38, (0, 0, 0.40), iron, 12)
    cylinder("collar", 0.11, 0.06, (0, 0, 0.62), brass, 12)
    cylinder("pole", 0.045, 2.55, (0, 0, 1.90), iron, 12)
    cylinder("neck", 0.07, 0.10, (0, 0, 3.22), brass, 12)
    cube("lamp-cage", (0.28, 0.28, 0.42), (0, 0, 3.50), iron)
    uv_sphere("globe", 0.16, (0, 0, 3.50), glass, 14)
    cylinder("cap", 0.18, 0.06, (0, 0, 3.74), brass, 12)
    bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=0.16, radius2=0.02, depth=0.16, location=(0, 0, 3.85))
    assign(bpy.context.active_object, iron)
    export(os.path.join(OUT, "lamp-post.glb"))


def planter():
    reset()
    stone = mat("stone", (0.62, 0.52, 0.42), 0.0, 0.72)
    soil = mat("soil", (0.18, 0.12, 0.08), 0.0, 0.9)
    leaf = mat("leaf", (0.18, 0.38, 0.16), 0.0, 0.7)
    bloom = mat("bloom", (0.72, 0.22, 0.32), 0.0, 0.55)
    cube("box", (0.92, 0.92, 0.42), (0, 0, 0.21), stone)
    cube("rim", (1.00, 1.00, 0.06), (0, 0, 0.44), stone)
    cube("soil", (0.78, 0.78, 0.06), (0, 0, 0.46), soil)
    for i, (x, y) in enumerate(((-0.18, -0.16), (0.16, -0.12), (-0.08, 0.18), (0.2, 0.16), (0.0, 0.0))):
        uv_sphere(f"bush-{i}", 0.16, (x, y, 0.62), leaf, 10)
        uv_sphere(f"flower-{i}", 0.05, (x, y, 0.76), bloom, 8)
    export(os.path.join(OUT, "planter.glb"))


def bench():
    reset()
    wood = mat("wood", (0.38, 0.24, 0.14), 0.0, 0.62)
    iron = mat("iron", (0.08, 0.14, 0.13), 0.8, 0.36)
    cube("seat", (1.70, 0.48, 0.07), (0, 0, 0.46), wood)
    cube("back", (1.70, 0.07, 0.42), (0, -0.22, 0.72), wood)
    for x in (-0.72, 0.72):
        cube(f"leg-{x}", (0.07, 0.42, 0.44), (x, 0, 0.22), iron)
        cube(f"arm-{x}", (0.06, 0.42, 0.06), (x, 0, 0.62), iron)
    export(os.path.join(OUT, "bench.glb"))


def bin_prop():
    reset()
    iron = mat("iron", (0.10, 0.16, 0.14), 0.75, 0.4)
    dark = mat("dark", (0.05, 0.06, 0.06), 0.4, 0.5)
    cylinder("body", 0.22, 0.72, (0, 0, 0.36), iron, 14)
    cylinder("lid", 0.24, 0.05, (0, 0, 0.74), dark, 14)
    export(os.path.join(OUT, "bin.glb"))


def fence():
    reset()
    iron = mat("iron", (0.08, 0.16, 0.14), 0.82, 0.34)
    cube("rail-low", (2.4, 0.04, 0.04), (0, 0, 0.28), iron)
    cube("rail-high", (2.4, 0.04, 0.04), (0, 0, 0.78), iron)
    for i, x in enumerate((-1.15, -0.7, -0.25, 0.2, 0.65, 1.1)):
        cylinder(f"bar-{i}", 0.025, 0.86, (x, 0, 0.45), iron, 8)
        bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.04, depth=0.08, location=(x, 0, 0.92))
        assign(bpy.context.active_object, iron)
    export(os.path.join(OUT, "fence.glb"))


def horse_tram():
    reset()
    red = mat("body", (0.55, 0.12, 0.12), 0.05, 0.42)
    cream = mat("cream", (0.86, 0.78, 0.62), 0.0, 0.5)
    wood = mat("wood", (0.32, 0.2, 0.12), 0.0, 0.6)
    iron = mat("iron", (0.08, 0.08, 0.08), 0.85, 0.3)
    glass = mat("glass", (0.45, 0.62, 0.7), 0.0, 0.08)
    horse = mat("horse", (0.28, 0.18, 0.12), 0.0, 0.7)
    cube("chassis", (1.15, 3.4, 0.18), (0, 0.4, 0.55), wood)
    cube("cabin", (1.05, 2.5, 1.15), (0, 0.55, 1.25), red)
    cube("roof", (1.18, 2.7, 0.08), (0, 0.55, 1.88), cream)
    cube("window-l", (0.04, 1.8, 0.55), (-0.54, 0.55, 1.35), glass)
    cube("window-r", (0.04, 1.8, 0.55), (0.54, 0.55, 1.35), glass)
    cube("bench", (0.9, 2.2, 0.08), (0, 0.55, 0.78), wood)
    for x, y in ((-0.48, -0.7), (0.48, -0.7), (-0.48, 1.5), (0.48, 1.5)):
        cylinder(f"wheel-{x}-{y}", 0.28, 0.08, (x, y, 0.28), iron, 16)
        bpy.context.active_object.rotation_euler[1] = math.pi / 2
    # horse
    cube("horse-body", (0.46, 1.35, 0.68), (0, -2.25, 1.05), horse)
    cube("horse-neck", (0.22, 0.34, 0.52), (0, -2.88, 1.38), horse)
    cube("horse-head", (0.2, 0.46, 0.28), (0, -3.18, 1.55), horse)
    cube("horse-mane", (0.08, 0.42, 0.22), (0, -2.78, 1.62), horse)
    for x, y in ((-0.14, -1.9), (0.14, -1.9), (-0.14, -2.55), (0.14, -2.55)):
        cylinder(f"hleg-{x}-{y}", 0.06, 0.78, (x, y, 0.39), horse, 8)
    cube("shaft-l", (0.04, 1.1, 0.04), (-0.28, -1.15, 0.72), wood)
    cube("shaft-r", (0.04, 1.1, 0.04), (0.28, -1.15, 0.72), wood)
    export(os.path.join(OUT, "horse-tram.glb"))


if __name__ == "__main__":
    lamp_post()
    planter()
    bench()
    bin_prop()
    fence()
    horse_tram()
    print("exported props to", OUT)
