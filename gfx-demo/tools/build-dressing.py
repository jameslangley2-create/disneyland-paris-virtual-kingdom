# Period street dressing for the graphics demo.
# Run: blender -b -P gfx-demo/tools/build-dressing.py
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from blender_kit import reset, mat, cube, cylinder, sphere, cone, join_by_material, export_glb

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT = os.path.join(ROOT, "models")


def lamp():
    reset()
    iron = mat("iron", (0.08, 0.14, 0.13), 0.82, 0.34)
    brass = mat("brass", (0.62, 0.48, 0.22), 0.9, 0.28)
    glass = mat("glass", (0.95, 0.86, 0.62), 0.0, 0.12, emission=(1.0, 0.82, 0.45), emission_strength=3.0)
    leaf = mat("leaf", (0.18, 0.40, 0.16), 0.0, 0.7)
    bloom = mat("bloom", (0.78, 0.32, 0.46), 0.0, 0.5)
    cylinder("base", 0.20, 0.18, (0, 0, 0.09), iron, 12)
    cylinder("foot", 0.10, 0.42, (0, 0, 0.38), iron, 12)
    cylinder("collar", 0.12, 0.06, (0, 0, 0.62), brass, 12)
    cylinder("pole", 0.045, 2.85, (0, 0, 2.05), iron, 12)
    cylinder("neck", 0.07, 0.10, (0, 0, 3.52), brass, 12)
    # twin lantern arms
    for side in (-1, 1):
        cube(f"arm-{side}", (0.42, 0.04, 0.04), (side * 0.22, 0, 3.42), iron)
        cylinder(f"cage-{side}", 0.13, 0.32, (side * 0.42, 0, 3.28), iron, 8)
        sphere(f"globe-{side}", 0.12, (side * 0.42, 0, 3.28), glass, 12)
        cone(f"cap-{side}", 0.14, 0.02, 0.12, (side * 0.42, 0, 3.50), iron, 8)
    cone("finial", 0.08, 0.01, 0.18, (0, 0, 3.72), brass, 8)
    # hanging basket
    cylinder("hook", 0.015, 0.28, (0.0, 0.18, 3.05), iron, 6)
    sphere("basket", 0.16, (0.0, 0.18, 2.82), leaf, 10)
    sphere("basket-bloom", 0.08, (0.0, 0.18, 2.72), bloom, 8)
    join_by_material()
    export_glb(os.path.join(OUT, "lamp-post.glb"))


def basket():
    reset()
    iron = mat("iron", (0.10, 0.12, 0.12), 0.7, 0.4)
    leaf = mat("leaf", (0.18, 0.42, 0.16), 0.0, 0.7)
    bloom = mat("bloom", (0.80, 0.28, 0.42), 0.0, 0.5)
    cylinder("chain", 0.012, 0.35, (0, 0, 0.55), iron, 6)
    sphere("moss", 0.18, (0, 0, 0.28), leaf, 10)
    for i, (x, y) in enumerate(((-0.08, 0.04), (0.07, -0.05), (0.0, 0.08), (0.05, 0.06))):
        sphere(f"flower-{i}", 0.05, (x, y, 0.22), bloom, 8)
    join_by_material()
    export_glb(os.path.join(OUT, "hanging-basket.glb"))


def bench():
    reset()
    wood = mat("wood", (0.40, 0.26, 0.14), 0.0, 0.58)
    iron = mat("iron", (0.08, 0.14, 0.13), 0.8, 0.36)
    cube("seat", (1.70, 0.46, 0.06), (0, 0, 0.46), wood)
    cube("back", (1.70, 0.06, 0.46), (0, -0.22, 0.74), wood)
    for x in (-0.72, 0.72):
        cube(f"leg-{x}", (0.06, 0.42, 0.44), (x, 0, 0.22), iron)
        cube(f"arm-{x}", (0.05, 0.40, 0.05), (x, 0, 0.64), iron)
        cylinder(f"scroll-{x}", 0.05, 0.05, (x, -0.18, 0.92), iron, 8)
    join_by_material()
    export_glb(os.path.join(OUT, "bench.glb"))


def planter():
    reset()
    stone = mat("stone", (0.62, 0.54, 0.44), 0.0, 0.7)
    soil = mat("soil", (0.18, 0.12, 0.08), 0.0, 0.9)
    leaf = mat("leaf", (0.18, 0.40, 0.16), 0.0, 0.7)
    bloom = mat("bloom", (0.74, 0.16, 0.22), 0.0, 0.5)
    cylinder("urn", 0.38, 0.55, (0, 0, 0.32), stone, 14)
    cylinder("rim", 0.44, 0.08, (0, 0, 0.60), stone, 14)
    cylinder("foot", 0.28, 0.10, (0, 0, 0.05), stone, 12)
    cylinder("soil", 0.32, 0.06, (0, 0, 0.62), soil, 12)
    for i, (x, y) in enumerate(((-0.12, -0.08), (0.12, -0.06), (-0.04, 0.12), (0.10, 0.10), (0.0, 0.0))):
        sphere(f"bush-{i}", 0.14, (x, y, 0.78), leaf, 8)
        sphere(f"flower-{i}", 0.05, (x, y, 0.90), bloom, 8)
    join_by_material()
    export_glb(os.path.join(OUT, "planter.glb"))


if __name__ == "__main__":
    lamp()
    basket()
    bench()
    planter()
    print("exported dressing")
