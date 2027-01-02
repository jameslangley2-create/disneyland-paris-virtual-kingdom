# Disneyland Paris Main Street Emporium showpiece for the graphics demo.
# Run: blender -b -P gfx-demo/tools/build-emporium.py
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from blender_kit import (
    reset, mat, wcube, wcyl, wsphere, join_by_material, export_glb, world_loc, cube, cylinder, cone, sphere,
)

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT = os.path.join(ROOT, "models")
os.makedirs(OUT, exist_ok=True)

# Compressed park footprint of the west Town Square Emporium block.
X0, X1 = 13.08, 22.78
Z0, Z1 = -13.92, 11.92
STREET = 12.42          # gallery columns project onto the sidewalk
SQUARE = 12.48
GALLERY_H = 4.22
BALCONY_Y = 4.55
UPPER_H = 8.35
CORNICE_Y = 8.72
ROOF_Y = 11.35


def materials():
    return {
        "cream": mat("emp-cream", (0.93, 0.86, 0.70), 0.0, 0.58),
        "butter": mat("emp-butter", (0.90, 0.78, 0.52), 0.0, 0.55),
        "white": mat("emp-white", (0.96, 0.94, 0.88), 0.02, 0.42),
        "ivory": mat("emp-ivory", (0.98, 0.95, 0.86), 0.0, 0.48),
        "red": mat("emp-red", (0.62, 0.12, 0.16), 0.0, 0.48),
        "reddeep": mat("emp-reddeep", (0.42, 0.08, 0.10), 0.0, 0.52),
        "gold": mat("emp-gold", (0.72, 0.55, 0.22), 0.82, 0.32),
        "roof": mat("emp-roof", (0.38, 0.22, 0.18), 0.04, 0.68),
        "slate": mat("emp-slate", (0.28, 0.30, 0.32), 0.06, 0.62),
        "glass": mat("emp-glass", (0.55, 0.68, 0.74), 0.04, 0.08, alpha=0.38),
        "glow": mat("emp-glow", (0.95, 0.78, 0.42), 0.0, 0.35, emission=(1.0, 0.78, 0.38), emission_strength=3.4),
        "iron": mat("emp-iron", (0.12, 0.13, 0.14), 0.78, 0.36),
        "leaf": mat("emp-leaf", (0.18, 0.42, 0.16), 0.0, 0.7),
        "bloom": mat("emp-bloom", (0.72, 0.12, 0.16), 0.0, 0.5),
        "pink": mat("emp-pink", (0.82, 0.38, 0.52), 0.0, 0.5),
        "wood": mat("emp-wood", (0.42, 0.28, 0.16), 0.0, 0.6),
        "sign": mat("emp-sign", (0.55, 0.10, 0.14), 0.0, 0.45),
    }


def column(m, x, z, y0, y1, name):
    h = y1 - y0
    wcyl(name + "-base", 0.16, 0.22, x, y0 + 0.11, z, m["ivory"], 12)
    wcyl(name + "-plinth", 0.13, 0.18, x, y0 + 0.30, z, m["white"], 12)
    wcyl(name + "-shaft", 0.075, h - 0.62, x, y0 + 0.48 + (h - 0.62) / 2, z, m["white"], 14)
    wcyl(name + "-neck", 0.10, 0.08, x, y1 - 0.22, z, m["ivory"], 12)
    wcyl(name + "-capital", 0.15, 0.14, x, y1 - 0.08, z, m["white"], 10)
    # tiny volute blocks
    wcube(name + "-volute", 0.28, 0.06, 0.10, x, y1 - 0.02, z, m["ivory"])


def lace_arch(m, x, z, y, span, axis, name, detail):
    # axis 'z' means the bay runs along Z (street face); 'x' along X (square face)
    steps = 7 if detail else 4
    for i in range(steps):
        t = (i + 0.5) / steps
        a = -span / 2 + span * t
        rise = math.sin(t * math.pi) * 0.42
        if axis == "z":
            wcube(f"{name}-d{i}", 0.035, 0.035, 0.10, x, y + rise, z + a, m["white"])
            if detail:
                wsphere(f"{name}-o{i}", 0.045, x, y + 0.18 + rise * 0.4, z + a, m["ivory"], 8)
        else:
            wcube(f"{name}-d{i}", 0.10, 0.035, 0.035, x + a, y + rise, z, m["white"])
            if detail:
                wsphere(f"{name}-o{i}", 0.045, x + a, y + 0.18 + rise * 0.4, z, m["ivory"], 8)
    # hanging fret drops
    drops = 5 if detail else 3
    for i in range(drops):
        t = (i + 0.5) / drops
        a = -span / 2 + span * t
        if axis == "z":
            wcube(f"{name}-drop{i}", 0.03, 0.22, 0.03, x, y - 0.08, z + a, m["white"])
        else:
            wcube(f"{name}-drop{i}", 0.03, 0.22, 0.03, x + a, y - 0.08, z, m["white"])


def flower_box(m, x, y, z, along, name, pink=False):
    bloom = m["pink"] if pink else m["bloom"]
    if along == "z":
        wcube(name + "-box", 0.22, 0.16, 0.72, x, y, z, m["white"])
        for i, dz in enumerate((-0.22, 0.0, 0.22)):
            wsphere(f"{name}-leaf{i}", 0.09, x - 0.04, y + 0.12, z + dz, m["leaf"], 8)
            wsphere(f"{name}-bloom{i}", 0.055, x - 0.06, y + 0.20, z + dz, bloom, 8)
    else:
        wcube(name + "-box", 0.72, 0.16, 0.22, x, y, z, m["white"])
        for i, dx in enumerate((-0.22, 0.0, 0.22)):
            wsphere(f"{name}-leaf{i}", 0.09, x + dx, y + 0.12, z + 0.04, m["leaf"], 8)
            wsphere(f"{name}-bloom{i}", 0.055, x + dx, y + 0.20, z + 0.06, bloom, 8)


def shop_window(m, x, y, z, w, h, face, name):
    # face: 'street' looks -X, 'square' looks +Z
    if face == "street":
        wcube(name + "-reveal", 0.18, h + 0.16, w + 0.16, x + 0.10, y, z, m["ivory"])
        wcube(name + "-glow", 0.04, h - 0.08, w - 0.08, x + 0.02, y, z, m["glow"])
        wcube(name + "-glass", 0.03, h, w, x - 0.02, y, z, m["glass"])
        wcube(name + "-mull", 0.04, h, 0.04, x - 0.03, y, z, m["white"])
        wcube(name + "-transom", 0.04, 0.04, w, x - 0.03, y + h * 0.28, z, m["white"])
    else:
        wcube(name + "-reveal", w + 0.16, h + 0.16, 0.18, x, y, z - 0.10, m["ivory"])
        wcube(name + "-glow", w - 0.08, h - 0.08, 0.04, x, y, z - 0.02, m["glow"])
        wcube(name + "-glass", w, h, 0.03, x, y, z + 0.02, m["glass"])
        wcube(name + "-mull", 0.04, h, 0.04, x, y, z + 0.03, m["white"])
        wcube(name + "-transom", w, 0.04, 0.04, x, y + h * 0.28, z + 0.03, m["white"])


def awning(m, x, y, z, width, face, name):
    scallops = max(4, int(width / 0.38))
    if face == "street":
        wcube(name + "-canopy", 0.72, 0.06, width, x - 0.28, y, z, m["red"])
        for i in range(scallops):
            zz = z - width / 2 + (i + 0.5) * width / scallops
            wsphere(f"{name}-sc{i}", 0.11, x - 0.62, y - 0.08, zz, m["red"], 8, scale=(0.7, 0.55, 1.0))
        wcube(name + "-valance", 0.04, 0.16, width, x - 0.64, y - 0.10, z, m["reddeep"])
    else:
        wcube(name + "-canopy", width, 0.06, 0.72, x, y, z + 0.28, m["red"])
        for i in range(scallops):
            xx = x - width / 2 + (i + 0.5) * width / scallops
            wsphere(f"{name}-sc{i}", 0.11, xx, y - 0.08, z + 0.62, m["red"], 8, scale=(1.0, 0.55, 0.7))
        wcube(name + "-valance", width, 0.16, 0.04, x, y - 0.10, z + 0.64, m["reddeep"])


def dormer(m, x, y, z, face, name, detail):
    if face == "street":
        wcube(name + "-body", 0.55, 0.85, 0.72, x, y, z, m["cream"])
        wcube(name + "-roof", 0.70, 0.10, 0.88, x - 0.04, y + 0.48, z, m["roof"])
        wsphere(name + "-oval", 0.22, x - 0.28, y + 0.04, z, m["glass"], 10, scale=(0.35, 1.15, 0.85))
        wcube(name + "-frame", 0.06, 0.62, 0.50, x - 0.30, y + 0.04, z, m["white"])
        if detail:
            wsphere(name + "-scroll", 0.08, x - 0.22, y + 0.46, z, m["ivory"], 8)
    else:
        wcube(name + "-body", 0.72, 0.85, 0.55, x, y, z, m["cream"])
        wcube(name + "-roof", 0.88, 0.10, 0.70, x, y + 0.48, z + 0.04, m["roof"])
        wsphere(name + "-oval", 0.22, x, y + 0.04, z + 0.28, m["glass"], 10, scale=(0.85, 1.15, 0.35))
        wcube(name + "-frame", 0.50, 0.62, 0.06, x, y + 0.04, z + 0.30, m["white"])


def cresting(m, points, name, detail):
    step = 1 if detail else 2
    for i, (x, z) in enumerate(points[::step]):
        wcyl(f"{name}-post{i}", 0.018, 0.28, x, ROOF_Y + 0.22, z, m["iron"], 6)
        cone_loc = world_loc(x, ROOF_Y + 0.40, z)
        cone(f"{name}-tip{i}", 0.035, 0.0, 0.12, cone_loc, m["iron"], 6)
        if detail and i % 2 == 0:
            wcube(f"{name}-scroll{i}", 0.10, 0.08, 0.03, x, ROOF_Y + 0.18, z, m["iron"])


def cupola(m, detail):
    cx, cz = 15.15, 10.05
    # octagonal drum
    wcyl("cupola-drum", 1.55, 1.55, cx, CORNICE_Y + 1.15, cz, m["cream"], 8)
    wcyl("cupola-band", 1.68, 0.16, cx, CORNICE_Y + 1.95, cz, m["white"], 8)
    for i in range(8):
        a = i * math.pi / 4 + math.pi / 8
        x = cx + math.cos(a) * 1.48
        z = cz + math.sin(a) * 1.48
        wcube(f"cupola-win-{i}", 0.08, 0.72, 0.42, x, CORNICE_Y + 1.15, z, m["glass"])
        wcube(f"cupola-mull-{i}", 0.05, 0.78, 0.05, x, CORNICE_Y + 1.15, z, m["white"])
    # mansard cap
    wcyl("cupola-cap", 1.72, 0.22, cx, CORNICE_Y + 2.18, cz, m["roof"], 8)
    cone("cupola-roof", 1.55, 0.18, 1.15, world_loc(cx, CORNICE_Y + 2.85, cz), m["slate"], 8)
    # white railing
    rail_y = CORNICE_Y + 2.28
    for i in range(16 if detail else 8):
        a = i * math.pi / (8 if detail else 4)
        x = cx + math.cos(a) * 1.78
        z = cz + math.sin(a) * 1.78
        wcyl(f"cupola-rail-{i}", 0.025, 0.38, x, rail_y + 0.19, z, m["white"], 6)
    wcyl("cupola-rail-ring", 1.80, 0.04, cx, rail_y + 0.38, cz, m["white"], 16)
    wcyl("cupola-finial-base", 0.10, 0.16, cx, CORNICE_Y + 3.50, cz, m["gold"], 10)
    wsphere("cupola-finial", 0.12, cx, CORNICE_Y + 3.68, cz, m["gold"], 10)
    wcyl("cupola-spike", 0.025, 0.42, cx, CORNICE_Y + 3.95, cz, m["gold"], 8)


def build(detail=True):
    reset()
    m = materials()
    cx = (X0 + X1) / 2
    cz = (Z0 + Z1) / 2
    depth = X1 - X0
    width = Z1 - Z0

    # Main masses
    wcube("body-ground", depth, GALLERY_H, width, cx, GALLERY_H / 2, cz, m["butter"])
    wcube("body-upper", depth - 0.15, UPPER_H - GALLERY_H, width - 0.15, cx + 0.05, (GALLERY_H + UPPER_H) / 2, cz, m["cream"])
    wcube("plinth", depth + 0.08, 0.28, width + 0.08, cx, 0.14, cz, m["ivory"])
    wcube("belt", depth + 0.12, 0.16, width + 0.12, cx, GALLERY_H + 0.02, cz, m["white"])
    wcube("cornice", depth + 0.28, 0.28, width + 0.28, cx, CORNICE_Y, cz, m["white"])
    wcube("cornice-lip", depth + 0.40, 0.10, width + 0.40, cx, CORNICE_Y + 0.18, cz, m["ivory"])

    # Recessed gallery ceilings
    wcube("gallery-ceil-street", 1.15, 0.08, width - 0.4, STREET + 0.55, GALLERY_H - 0.06, cz, m["ivory"])
    wcube("gallery-ceil-square", depth - 1.4, 0.08, 1.15, cx + 0.4, GALLERY_H - 0.06, SQUARE - 0.55, m["ivory"])
    wcube("gallery-floor-street", 1.20, 0.08, width - 0.2, STREET + 0.50, 0.10, cz, m["ivory"])
    wcube("gallery-floor-square", depth - 1.2, 0.08, 1.20, cx + 0.3, 0.10, SQUARE - 0.50, m["ivory"])

    # Street-face columns and bays
    street_zs = []
    z = Z0 + 0.85
    while z <= Z1 - 0.55:
        street_zs.append(z)
        z += 1.72 if detail else 2.15
    if street_zs[-1] < Z1 - 0.7:
        street_zs.append(Z1 - 0.55)
    for i, z in enumerate(street_zs):
        column(m, STREET, z, 0.18, GALLERY_H - 0.08, f"col-s0-{i}")
        column(m, STREET, z, BALCONY_Y, UPPER_H - 0.12, f"col-s1-{i}")
        if i < len(street_zs) - 1:
            mid = (z + street_zs[i + 1]) / 2
            span = street_zs[i + 1] - z - 0.18
            lace_arch(m, STREET, mid, GALLERY_H - 0.55, span, "z", f"lace-s0-{i}", detail)
            lace_arch(m, STREET, mid, UPPER_H - 0.50, span, "z", f"lace-s1-{i}", detail)
            shop_window(m, X0 + 0.08, 2.15, mid, min(1.35, span * 0.82), 2.55, "street", f"win-s0-{i}")
            shop_window(m, X0 + 0.10, 6.45, mid, min(1.15, span * 0.72), 1.85, "street", f"win-s1-{i}")
            if detail or i % 2 == 0:
                awning(m, STREET + 0.15, 3.55, mid, min(1.45, span * 0.9), "street", f"awn-s-{i}")
            flower_box(m, STREET - 0.08, BALCONY_Y + 0.18, mid, "z", f"fl-s-{i}", pink=(i % 2 == 1))
            # balcony rail
            wcube(f"rail-s-{i}", 0.05, 0.08, span, STREET - 0.02, BALCONY_Y + 0.42, mid, m["white"])
            if detail:
                for k in range(4):
                    zz = mid - span / 2 + (k + 0.5) * span / 4
                    wcyl(f"baluster-s-{i}-{k}", 0.025, 0.38, STREET - 0.02, BALCONY_Y + 0.22, zz, m["white"], 6)

    # Town Square face
    square_xs = []
    x = X0 + 1.55
    while x <= X1 - 0.7:
        square_xs.append(x)
        x += 1.70 if detail else 2.2
    if not square_xs or square_xs[-1] < X1 - 0.85:
        square_xs.append(X1 - 0.7)
    for i, x in enumerate(square_xs):
        column(m, x, SQUARE, 0.18, GALLERY_H - 0.08, f"col-q0-{i}")
        column(m, x, SQUARE, BALCONY_Y, UPPER_H - 0.12, f"col-q1-{i}")
        if i < len(square_xs) - 1:
            mid = (x + square_xs[i + 1]) / 2
            span = square_xs[i + 1] - x - 0.18
            lace_arch(m, mid, SQUARE, GALLERY_H - 0.55, span, "x", f"lace-q0-{i}", detail)
            lace_arch(m, mid, SQUARE, UPPER_H - 0.50, span, "x", f"lace-q1-{i}", detail)
            shop_window(m, mid, 2.15, Z1 - 0.08, min(1.35, span * 0.82), 2.55, "square", f"win-q0-{i}")
            shop_window(m, mid, 6.45, Z1 - 0.10, min(1.15, span * 0.72), 1.85, "square", f"win-q1-{i}")
            awning(m, mid, 3.55, SQUARE - 0.15, min(1.45, span * 0.9), "square", f"awn-q-{i}")
            flower_box(m, mid, BALCONY_Y + 0.18, SQUARE + 0.08, "x", f"fl-q-{i}", pink=True)
            wcube(f"rail-q-{i}", span, 0.08, 0.05, mid, BALCONY_Y + 0.42, SQUARE + 0.02, m["white"])

    # Corner porch, projecting toward Town Square / Main Street
    corner_x, corner_z = 13.55, 11.15
    for i, (dx, dz) in enumerate(((-0.85, 0.85), (-0.85, -0.15), (0.15, 0.85), (-1.15, 0.35), (-0.35, 1.15))):
        column(m, corner_x + dx, corner_z + dz, 0.18, UPPER_H - 0.12, f"col-c-{i}")
    lace_arch(m, corner_x - 0.85, corner_z + 0.35, GALLERY_H - 0.55, 0.95, "z", "lace-c0", detail)
    lace_arch(m, corner_x - 0.35, corner_z + 0.85, GALLERY_H - 0.55, 0.95, "x", "lace-c1", detail)
    lace_arch(m, corner_x - 0.85, corner_z + 0.35, UPPER_H - 0.50, 0.95, "z", "lace-c2", detail)
    # corner entrance
    wcube("door-reveal", 0.22, 3.15, 1.55, X0 + 0.12, 1.62, 8.55, m["ivory"])
    wcube("door-glow", 0.05, 2.85, 1.25, X0 + 0.02, 1.52, 8.55, m["glow"])
    wcube("door-glass", 0.04, 2.95, 1.35, X0 - 0.02, 1.55, 8.55, m["glass"])
    wcube("door-mull", 0.05, 2.95, 0.06, X0 - 0.03, 1.55, 8.55, m["gold"])

    # Red fascia bands with sign boards (lettering applied in the demo)
    wcube("fascia-street", 0.10, 0.62, width - 1.6, STREET - 0.08, 4.18, cz - 0.3, m["sign"])
    wcube("fascia-square", depth - 2.2, 0.62, 0.10, cx + 0.5, 4.18, SQUARE + 0.08, m["sign"])
    wcube("fascia-street-gold", 0.04, 0.04, width - 1.7, STREET - 0.14, 4.46, cz - 0.3, m["gold"])
    wcube("fascia-square-gold", depth - 2.3, 0.04, 0.04, cx + 0.5, 4.46, SQUARE + 0.14, m["gold"])
    # named sign anchors for the runtime
    wcube("sign-anchor-street", 0.02, 0.48, 4.6, STREET - 0.16, 4.18, 7.4, m["sign"])
    wcube("sign-anchor-square", 4.4, 0.48, 0.02, 17.6, 4.18, SQUARE + 0.16, m["sign"])

    # Globe wall lamps
    lamp_zs = street_zs[1:-1:2] if detail else street_zs[1:-1:3]
    for i, z in enumerate(lamp_zs):
        wcyl(f"lamp-arm-{i}", 0.03, 0.28, X0 - 0.05, 3.15, z, m["gold"], 8)
        wsphere(f"lamp-globe-{i}", 0.11, X0 - 0.22, 3.15, z, m["glow"], 10)

    # Mansard roofs
    wcube("mansard-street", 2.4, 2.15, width - 0.3, X0 + 1.15, 10.05, cz, m["roof"])
    wcube("mansard-square", depth - 0.4, 2.15, 2.3, cx, 10.05, Z1 - 1.05, m["roof"])
    wcube("roof-deck", depth - 2.6, 0.18, width - 2.6, cx + 0.6, ROOF_Y, cz - 0.2, m["slate"])
    # Flower Street return mansard
    wcube("mansard-flower", 2.2, 1.85, 2.1, X0 + 1.05, 9.85, Z0 + 0.95, m["roof"])

    dormer_zs = [-10.5, -6.2, -2.0, 2.4, 6.2] if detail else [-8.5, -1.5, 5.0]
    for i, z in enumerate(dormer_zs):
        dormer(m, X0 + 0.85, 10.15, z, "street", f"dormer-s-{i}", detail)
    for i, x in enumerate((16.4, 19.2, 21.4) if detail else (17.2, 20.6)):
        dormer(m, x, 10.15, Z1 - 0.85, "square", f"dormer-q-{i}", detail)

    crest_pts = [(X0 + 0.35, z) for z in [Z0 + 0.6 + i * 1.15 for i in range(int(width / 1.15))]]
    crest_pts += [(x, Z1 - 0.25) for x in [X0 + 1.2 + i * 1.15 for i in range(int(depth / 1.15))]]
    cresting(m, crest_pts, "crest", detail)
    cupola(m, detail)

    # Flower Street side wall, quieter but still dressed
    wcube("flower-wall", depth - 0.2, UPPER_H, 0.18, cx, UPPER_H / 2, Z0 + 0.05, m["cream"])
    shop_window(m, 16.4, 2.2, Z0 + 0.12, 1.4, 2.4, "square", "win-flower-a")
    shop_window(m, 19.6, 2.2, Z0 + 0.12, 1.4, 2.4, "square", "win-flower-b")
    wcube("flower-fascia", 6.4, 0.50, 0.08, 18.0, 4.15, Z0 - 0.02, m["sign"])

    # Rear wall
    wcube("rear-wall", 0.22, UPPER_H, width, X1 - 0.05, UPPER_H / 2, cz, m["butter"])

    # Hanging baskets on the gallery
    if detail:
        for i, z in enumerate((-8.5, -3.2, 2.4, 7.2)):
            wcyl(f"basket-hook-{i}", 0.015, 0.35, STREET + 0.15, 3.85, z, m["iron"], 6)
            wsphere(f"basket-{i}", 0.16, STREET + 0.15, 3.58, z, m["leaf"], 8)
            wsphere(f"basket-bloom-{i}", 0.08, STREET + 0.15, 3.48, z, m["pink"], 8)

    join_by_material()
    export_glb(os.path.join(OUT, "emporium.glb" if detail else "emporium-low.glb"))


if __name__ == "__main__":
    build(True)
    build(False)
    print("exported emporium GLBs to", OUT)
