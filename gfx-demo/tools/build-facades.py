# Remaining Main Street shop facades for the graphics demo.
# Emporium is authored separately. Casey's hero stays in the live layout and is
# replaced here only inside the demo GLB set.
# Run: blender -b -P gfx-demo/tools/build-facades.py
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from blender_kit import reset, mat, wcube, wcyl, wsphere, join_by_material, export_glb, world_loc, cone

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT = os.path.join(ROOT, "models", "facades")
os.makedirs(OUT, exist_ok=True)

SHOPS = [
    # id, side, z0, z1, wall, trim, accent, roof, style
    ("walts", 1, -29.2, -20.0, (0.78, 0.55, 0.46), (0.95, 0.86, 0.70), (0.16, 0.38, 0.30), (0.42, 0.24, 0.20), "balcony"),
    ("lillys", 1, -32.9, -29.2, (0.76, 0.64, 0.58), (0.93, 0.86, 0.76), (0.48, 0.28, 0.32), (0.40, 0.36, 0.40), "shop"),
    ("disney-co", 1, -41.6, -32.9, (0.78, 0.66, 0.40), (0.90, 0.80, 0.58), (0.42, 0.30, 0.20), (0.30, 0.34, 0.40), "balcony"),
    ("caseys", 1, -49.0, -41.6, (0.88, 0.76, 0.50), (0.98, 0.93, 0.80), (0.62, 0.18, 0.20), (0.38, 0.32, 0.26), "porch"),
    ("floras", -1, 5.5, 12.0, (0.76, 0.68, 0.54), (0.94, 0.86, 0.72), (0.62, 0.26, 0.26), (0.36, 0.50, 0.46), "balcony"),
    ("candy", -1, -1.5, 5.5, (0.32, 0.50, 0.48), (0.74, 0.84, 0.80), (0.74, 0.38, 0.48), (0.20, 0.34, 0.34), "shop"),
    ("clothiers", -1, -8.6, -1.5, (0.54, 0.70, 0.70), (0.94, 0.88, 0.76), (0.20, 0.36, 0.40), (0.32, 0.42, 0.46), "balcony"),
    ("motors", -1, -14.0, -8.6, (0.56, 0.30, 0.28), (0.90, 0.78, 0.62), (0.46, 0.16, 0.18), (0.34, 0.30, 0.28), "brick"),
    ("market-deli", -1, -26.15, -20.0, (0.82, 0.76, 0.64), (0.94, 0.88, 0.76), (0.68, 0.22, 0.22), (0.48, 0.30, 0.26), "shop"),
    ("harringtons", -1, -32.1, -26.15, (0.80, 0.56, 0.56), (0.96, 0.88, 0.76), (0.24, 0.34, 0.34), (0.42, 0.40, 0.38), "shop"),
    ("cable-car", -1, -36.7, -32.1, (0.56, 0.66, 0.62), (0.92, 0.88, 0.78), (0.24, 0.40, 0.44), (0.36, 0.44, 0.42), "shop"),
    ("cookie-kitchen", -1, -40.45, -36.7, (0.64, 0.38, 0.32), (0.92, 0.82, 0.66), (0.44, 0.26, 0.22), (0.40, 0.36, 0.34), "brick"),
    ("gibson-girl", -1, -46.0, -40.45, (0.64, 0.38, 0.30), (0.94, 0.84, 0.66), (0.64, 0.22, 0.22), (0.42, 0.32, 0.28), "porch"),
    ("victorias", -1, -49.0, -46.0, (0.86, 0.82, 0.72), (0.96, 0.92, 0.82), (0.28, 0.48, 0.48), (0.42, 0.40, 0.36), "balcony"),
]


def build_shop(shop, detail=True):
    sid, side, z0, z1, wall, trim, accent, roof, style = shop
    reset()
    paint = mat("facade-paint", wall, 0.0, 0.58)
    cream = mat("facade-trim", trim, 0.0, 0.48)
    accent_m = mat("facade-accent", accent, 0.0, 0.5)
    roof_m = mat("facade-roof", roof, 0.04, 0.66)
    glass = mat("facade-glass", (0.55, 0.68, 0.74), 0.04, 0.08, alpha=0.4)
    glow = mat("facade-glow", (0.92, 0.74, 0.40), 0.0, 0.4, emission=(1.0, 0.76, 0.38), emission_strength=2.6)
    metal = mat("facade-metal", (0.16, 0.18, 0.18), 0.75, 0.38)
    gold = mat("facade-gold", (0.70, 0.54, 0.22), 0.8, 0.32)
    wood = mat("facade-wood", (0.40, 0.26, 0.16), 0.0, 0.6)
    brick = mat("facade-brick", (0.55, 0.32, 0.26), 0.0, 0.7)
    leaf = mat("facade-leaf", (0.20, 0.42, 0.18), 0.0, 0.7)
    bloom = mat("facade-bloom", (0.70, 0.18, 0.28), 0.0, 0.5)
    sign = mat("facade-sign", accent, 0.0, 0.46)

    # Local shop: street face toward -X for west (+side). Built in world space.
    x_street = side * 13.12
    x_back = side * 22.72
    x_mid = side * 17.92
    depth = abs(x_back - x_street)
    width = z1 - z0
    z_mid = (z0 + z1) / 2
    wall_mat = brick if style == "brick" else paint
    h = 7.15 if style != "brick" else 6.35
    gallery = 1.05 if style in ("balcony", "porch") else 0.18

    wcube(f"{sid}-body", depth, h, width - 0.06, x_mid, h / 2, z_mid, wall_mat)
    wcube(f"{sid}-plinth", depth + 0.06, 0.26, width, x_mid, 0.13, z_mid, cream)
    wcube(f"{sid}-cornice", depth + 0.22, 0.24, width + 0.08, x_mid, h + 0.08, z_mid, cream)
    wcube(f"{sid}-roof", depth - 0.3, 1.55, width - 0.2, x_mid + side * 0.1, h + 0.95, z_mid, roof_m)

    # pilasters
    for z in (z0 + 0.18, z1 - 0.18):
        wcube(f"{sid}-pil-{z:.1f}", 0.22, h - 0.2, 0.22, x_street - side * 0.04, h / 2, z, cream)

    bays = max(2, int(width / 2.15))
    for i in range(bays):
        z = z0 + (i + 0.5) * width / bays
        # shop window
        wcube(f"{sid}-reveal-{i}", 0.16, 2.45, 1.35, x_street + side * 0.08, 1.85, z, cream)
        wcube(f"{sid}-glow-{i}", 0.04, 2.15, 1.15, x_street + side * 0.02, 1.80, z, glow)
        wcube(f"{sid}-glass-{i}", 0.03, 2.25, 1.22, x_street - side * 0.02, 1.82, z, glass)
        wcube(f"{sid}-mull-{i}", 0.04, 2.25, 0.04, x_street - side * 0.03, 1.82, z, cream)
        # upper window with frame and sill
        wcube(f"{sid}-uframe-{i}", 0.12, 1.55, 0.95, x_street + side * 0.04, 5.15, z, cream)
        wcube(f"{sid}-uglass-{i}", 0.03, 1.35, 0.78, x_street - side * 0.02, 5.15, z, glass)
        wcube(f"{sid}-usill-{i}", 0.16, 0.08, 1.05, x_street - side * 0.04, 4.38, z, cream)
        if detail:
            wcube(f"{sid}-mullv-{i}", 0.035, 1.35, 0.035, x_street - side * 0.03, 5.15, z, cream)
            wcube(f"{sid}-mullh-{i}", 0.035, 0.035, 0.78, x_street - side * 0.03, 5.15, z, cream)
        # awning
        wcube(f"{sid}-awn-{i}", 0.62, 0.05, 1.40, x_street - side * 0.28, 3.28, z, accent_m)
        if detail:
            for k in range(4):
                zz = z - 0.52 + k * 0.35
                wsphere(f"{sid}-sc-{i}-{k}", 0.09, x_street - side * 0.58, 3.16, zz, accent_m, 8)

    # door
    wcube(f"{sid}-door", 0.08, 2.55, 0.95, x_street - side * 0.02, 1.35, z_mid, wood)
    wcube(f"{sid}-doorglass", 0.03, 1.15, 0.62, x_street - side * 0.06, 1.85, z_mid, glass)

    # sign board
    wcube(f"{sid}-sign", 0.08, 0.48, min(width - 0.5, 3.6), x_street - side * 0.10, 3.72, z_mid, sign)
    wcube(f"{sid}-signgold", 0.03, 0.03, min(width - 0.6, 3.5), x_street - side * 0.15, 3.94, z_mid, gold)

    if style in ("balcony", "porch"):
        x_col = x_street - side * gallery
        zs = [z0 + 0.35 + i * (width - 0.7) / max(1, bays) for i in range(bays + 1)]
        for i, z in enumerate(zs):
            wcyl(f"{sid}-col-{i}", 0.07, 3.35, x_col, 1.85, z, cream, 10)
            wcyl(f"{sid}-colbase-{i}", 0.11, 0.16, x_col, 0.22, z, cream, 10)
        wcube(f"{sid}-gallery", gallery + 0.1, 0.10, width - 0.15, x_street - side * gallery / 2, 3.55, z_mid, cream)
        wcube(f"{sid}-rail", 0.05, 0.08, width - 0.3, x_col, 4.05, z_mid, cream)
        if detail:
            for i in range(int(width / 0.28)):
                z = z0 + 0.25 + i * 0.28
                if z < z1 - 0.2:
                    wcyl(f"{sid}-bal-{i}", 0.022, 0.42, x_col, 3.82, z, cream, 6)
            for i in range(bays):
                z = z0 + (i + 0.5) * width / bays
                wcube(f"{sid}-fbox-{i}", 0.18, 0.12, 0.7, x_col - side * 0.08, 4.18, z, cream)
                wsphere(f"{sid}-fleaf-{i}", 0.08, x_col - side * 0.1, 4.30, z, leaf, 8)
                wsphere(f"{sid}-fbloom-{i}", 0.05, x_col - side * 0.12, 4.38, z, bloom, 8)

    # dormers
    dormers = 2 if width > 6 else 1
    if detail:
        dormers = 3 if width > 7.5 else dormers
    for i in range(dormers):
        z = z0 + (i + 0.5) * width / dormers
        wcube(f"{sid}-dorm-{i}", 0.5, 0.7, 0.62, x_street + side * 0.7, h + 1.15, z, paint)
        wcube(f"{sid}-dormroof-{i}", 0.62, 0.08, 0.74, x_street + side * 0.62, h + 1.55, z, roof_m)
        wsphere(f"{sid}-dormwin-{i}", 0.16, x_street + side * 0.42, h + 1.15, z, glass, 8, scale=(0.4, 1.1, 0.8))

    if style == "balcony":
        # small roof crest
        for i in range(int(width / 0.7)):
            z = z0 + 0.3 + i * 0.7
            wcyl(f"{sid}-crest-{i}", 0.015, 0.22, x_street + side * 0.15, h + 1.85, z, metal, 6)

    join_by_material()
    suffix = "" if detail else "-low"
    export_glb(os.path.join(OUT, f"{sid}{suffix}.glb"))


if __name__ == "__main__":
    for shop in SHOPS:
        build_shop(shop, True)
        build_shop(shop, False)
        print("exported", shop[0])
    print("done", OUT)
