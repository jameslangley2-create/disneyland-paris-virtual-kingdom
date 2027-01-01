# Horse-drawn Main Street tram for the graphics demo.
# Run: blender -b -P gfx-demo/tools/build-tram.py
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from blender_kit import reset, mat, cube, cylinder, sphere, cone, torus, join_by_material, export_glb

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT = os.path.join(ROOT, "models")


def horse(detail=True):
    coat = mat("tram-horse", (0.28, 0.16, 0.10), 0.0, 0.62)
    dark = mat("tram-mane", (0.08, 0.05, 0.04), 0.0, 0.55)
    hoof = mat("tram-hoof", (0.08, 0.07, 0.06), 0.05, 0.45)
    leather = mat("tram-leather", (0.18, 0.10, 0.06), 0.05, 0.5)
    brass = mat("tram-brass", (0.62, 0.48, 0.22), 0.85, 0.3)
    # body along -Y in Blender? We'll author in Blender coords with horse facing -Y
    # so after glTF it faces +Z. Demo places tram with yaw 0 along the street (-Z travel).
    # Simpler: author facing Blender -Y, then runtime yaw.
    sphere("horse-body", 0.42, (0, -2.15, 1.18), coat, 16 if detail else 10, scale=(0.85, 1.55, 0.95))
    sphere("horse-chest", 0.28, (0, -2.72, 1.22), coat, 12, scale=(0.9, 0.8, 1.0))
    sphere("horse-rump", 0.32, (0, -1.55, 1.22), coat, 12, scale=(0.95, 0.85, 1.0))
    cylinder("horse-neck", 0.13, 0.55, (0, -2.95, 1.52), coat, 12, rot=(math.radians(58), 0, 0))
    sphere("horse-head", 0.16, (0, -3.28, 1.72), coat, 12, scale=(0.7, 1.25, 0.75))
    sphere("horse-muzzle", 0.09, (0, -3.52, 1.62), coat, 10, scale=(0.7, 1.1, 0.7))
    sphere("horse-ear-l", 0.05, (-0.07, -3.22, 1.92), coat, 8, scale=(0.5, 0.4, 1.3))
    sphere("horse-ear-r", 0.05, (0.07, -3.22, 1.92), coat, 8, scale=(0.5, 0.4, 1.3))
    cube("horse-mane", (0.06, 0.42, 0.18), (0, -2.95, 1.78), dark)
    cube("horse-tail", (0.05, 0.08, 0.42), (0, -1.28, 1.05), dark)
    legs = [(-0.16, -2.55), (0.16, -2.55), (-0.16, -1.78), (0.16, -1.78)]
    for i, (x, y) in enumerate(legs):
        cylinder(f"horse-leg-{i}", 0.055, 0.78, (x, y, 0.48), coat, 8)
        cylinder(f"horse-hoof-{i}", 0.06, 0.08, (x, y, 0.06), hoof, 8)
    # harness
    cube("collar", (0.34, 0.08, 0.10), (0, -2.78, 1.38), leather)
    cube("trace-l", (0.03, 1.15, 0.03), (-0.22, -1.55, 0.95), leather)
    cube("trace-r", (0.03, 1.15, 0.03), (0.22, -1.55, 0.95), leather)
    sphere("bit", 0.03, (0, -3.48, 1.58), brass, 8)


def tram_car(detail=True):
    red = mat("tram-body", (0.48, 0.10, 0.12), 0.04, 0.42)
    cream = mat("tram-cream", (0.90, 0.82, 0.64), 0.0, 0.48)
    wood = mat("tram-wood", (0.32, 0.20, 0.12), 0.0, 0.58)
    iron = mat("tram-iron", (0.08, 0.08, 0.09), 0.82, 0.32)
    glass = mat("tram-glass", (0.55, 0.70, 0.76), 0.02, 0.08, alpha=0.35)
    brass = mat("tram-brass", (0.62, 0.48, 0.22), 0.85, 0.3)
    gold = mat("tram-gold", (0.74, 0.58, 0.24), 0.8, 0.3)
    seat = mat("tram-seat", (0.42, 0.16, 0.14), 0.0, 0.55)

    cube("chassis", (1.55, 3.55, 0.16), (0, 0.55, 0.62), wood)
    cube("floor", (1.42, 3.35, 0.06), (0, 0.55, 0.74), wood)
    # open sides with posts
    for x in (-0.72, 0.72):
        for y in (-0.95, -0.15, 0.65, 1.45, 2.15):
            cylinder(f"post-{x}-{y}", 0.035, 1.35, (x, y, 1.48), cream, 8)
        cube(f"rail-low-{x}", (0.04, 3.15, 0.04), (x, 0.55, 1.05), brass)
        cube(f"rail-high-{x}", (0.04, 3.15, 0.04), (x, 0.55, 2.05), brass)
        if detail:
            cube(f"panel-{x}", (0.05, 3.15, 0.28), (x, 0.55, 0.92), red)
    cube("front-dash", (1.42, 0.08, 0.85), (0, -1.15, 1.25), red)
    cube("rear-panel", (1.42, 0.08, 1.15), (0, 2.25, 1.40), red)
    cube("roof", (1.68, 3.70, 0.08), (0, 0.55, 2.28), cream)
    cube("roof-lip", (1.74, 3.78, 0.04), (0, 0.55, 2.22), red)
    # clerestory hint
    cube("clerestory", (1.15, 2.6, 0.22), (0, 0.55, 2.42), cream)
    cube("destination", (0.9, 0.06, 0.22), (0, -1.18, 2.05), gold)
    # benches
    for y in (-0.55, 0.35, 1.25):
        cube(f"bench-{y}", (1.15, 0.38, 0.08), (0, y, 0.98), seat)
        cube(f"back-{y}", (1.15, 0.06, 0.32), (0, y - 0.16, 1.18), seat)
    # driver bench
    cube("driver", (0.7, 0.32, 0.08), (0, -0.95, 1.05), wood)
    # wheels with spokes
    for x, y in ((-0.78, -0.55), (0.78, -0.55), (-0.78, 1.65), (0.78, 1.65)):
        cylinder(f"wheel-{x}-{y}", 0.34, 0.08, (x, y, 0.34), iron, 16, rot=(0, math.pi / 2, 0))
        cylinder(f"hub-{x}-{y}", 0.07, 0.10, (x, y, 0.34), brass, 10, rot=(0, math.pi / 2, 0))
        if detail:
            for k in range(6):
                a = k * math.pi / 3
                cube(f"spoke-{x}-{y}-{k}", (0.02, 0.02, 0.28), (x, y + math.sin(a) * 0.12, 0.34 + math.cos(a) * 0.12), iron)
    cube("shaft-l", (0.04, 1.15, 0.04), (-0.28, -1.55, 0.78), wood)
    cube("shaft-r", (0.04, 1.15, 0.04), (0.28, -1.55, 0.78), wood)
    cylinder("lamp-l", 0.06, 0.12, (-0.55, -1.18, 1.55), brass, 8)
    cylinder("lamp-r", 0.06, 0.12, (0.55, -1.18, 1.55), brass, 8)
    sphere("lampglass-l", 0.05, (-0.55, -1.22, 1.55), mat("tram-lamp", (1.0, 0.86, 0.5), 0, 0.2, emission=(1, 0.82, 0.4)), 8)
    sphere("lampglass-r", 0.05, (0.55, -1.22, 1.55), mat("tram-lamp", (1.0, 0.86, 0.5), 0, 0.2, emission=(1, 0.82, 0.4)), 8)


def build(detail=True):
    reset()
    tram_car(detail)
    horse(detail)
    join_by_material()
    export_glb(os.path.join(OUT, "horse-tram.glb" if detail else "horse-tram-low.glb"))


if __name__ == "__main__":
    build(True)
    build(False)
    print("exported tram")
