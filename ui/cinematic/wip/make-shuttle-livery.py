#!/usr/bin/env python3
"""Paint original Magical Shuttle side artwork."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math, os

OUT = "/tmp/shuttle-art"
os.makedirs(OUT, exist_ok=True)

SERIF_I = "/usr/share/fonts/truetype/liberation/LiberationSerif-Italic.ttf"
SERIF_B = "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf"
SANS_B = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"


def lerp(a, b, t):
    return a + (b - a) * t


def mix(c0, c1, t):
    return tuple(int(lerp(a, b, t)) for a, b in zip(c0, c1))


def body_colour(u):
    # u=0 rear yellow, u=1 nose red.
    yellow = (248, 198, 38)
    gold = (244, 158, 32)
    mid = (228, 62, 34)
    red = (198, 16, 38)
    if u < 0.30:
        return mix(yellow, gold, u / 0.30)
    if u < 0.50:
        return mix(gold, mid, (u - 0.30) / 0.20)
    if u < 0.68:
        return mix(mid, red, (u - 0.50) / 0.18)
    return red


def star_poly(cx, cy, r, rot=-math.pi / 2):
    pts = []
    for i in range(10):
        a = rot + i * math.pi / 5
        rad = r if i % 2 == 0 else r * 0.40
        pts.append((cx + math.cos(a) * rad, cy + math.sin(a) * rad))
    return pts


def draw_star(base, cx, cy, r, fill=(255, 208, 52, 255)):
    glow = Image.new("RGBA", base.size, (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.polygon(star_poly(cx, cy, r * 1.28), fill=(255, 186, 36, 130))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=max(2, r * 0.16)))
    base.alpha_composite(glow)
    draw = ImageDraw.Draw(base)
    draw.polygon(star_poly(cx, cy, r), fill=fill)
    draw.polygon(star_poly(cx - r * 0.05, cy - r * 0.08, r * 0.50), fill=(255, 238, 164, 240))
    draw.line(star_poly(cx, cy, r) + [star_poly(cx, cy, r)[0]], fill=(255, 246, 200, 255), width=max(2, int(r * 0.06)))


def shooting(base, x, y, length, thick, angle, star_r):
    overlay = Image.new("RGBA", base.size, (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    dx, dy = math.cos(angle), math.sin(angle)
    steps = 64
    for i in range(steps):
        t = i / (steps - 1)
        px = x - dx * length * t
        py = y - dy * length * t
        py += math.sin(t * math.pi) * thick * 1.05
        rad = thick * (1.0 - t) ** 0.58
        alpha = int(255 * (1.0 - t) ** 0.85)
        col = (255, int(208 - 20 * t), int(46 + 40 * (1 - t)), alpha)
        od.ellipse([px - rad * 2.05, py - rad * 0.62, px + rad * 2.05, py + rad * 0.62], fill=col)
    overlay = overlay.filter(ImageFilter.GaussianBlur(radius=1.2))
    base.alpha_composite(overlay)
    draw_star(base, x, y, star_r)


def castle(draw, x, y, s, fill, gate):
    w, h = s, s * 1.22
    base = y + h
    draw.rectangle([x + w * 0.10, y + h * 0.48, x + w * 0.90, base], fill=fill)
    draw.rectangle([x + w * 0.02, y + h * 0.34, x + w * 0.28, base], fill=fill)
    draw.polygon([(x - w * 0.02, y + h * 0.36), (x + w * 0.15, y + h * 0.04), (x + w * 0.32, y + h * 0.36)], fill=fill)
    draw.rectangle([x + w * 0.36, y + h * 0.16, x + w * 0.64, base], fill=fill)
    draw.polygon([(x + w * 0.30, y + h * 0.20), (x + w * 0.50, y - h * 0.16), (x + w * 0.70, y + h * 0.20)], fill=fill)
    draw.rectangle([x + w * 0.72, y + h * 0.34, x + w * 0.98, base], fill=fill)
    draw.polygon([(x + w * 0.68, y + h * 0.36), (x + w * 0.85, y + h * 0.06), (x + w * 1.02, y + h * 0.36)], fill=fill)
    for wx in (0.12, 0.46, 0.80):
        draw.rectangle([x + w * wx, y + h * 0.54, x + w * (wx + 0.08), y + h * 0.68], fill=gate)
    draw.rectangle([x + w * 0.43, base - h * 0.24, x + w * 0.57, base], fill=gate)
    draw.polygon([(x + w * 0.15, y + h * 0.04), (x + w * 0.15, y - h * 0.08), (x + w * 0.28, y - h * 0.02)], fill=fill)
    draw.polygon([(x + w * 0.50, y - h * 0.16), (x + w * 0.50, y - h * 0.30), (x + w * 0.66, y - h * 0.22)], fill=fill)
    draw.polygon([(x + w * 0.85, y + h * 0.06), (x + w * 0.85, y - h * 0.06), (x + w * 0.98, y)], fill=fill)


def paint_side(path, mirror=False):
    w, h = 2048, 640
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = im.load()
    for x in range(w):
        u = x / (w - 1)
        # The +X flank is mapped with reversed U, so its gradient is painted
        # nose-to-rear while the lettering stays left-to-right.
        col = body_colour(1 - u if mirror else u)
        for y in range(h):
            v = y / (h - 1)
            lift = 1.12 - 0.20 * v
            if 0.10 < v < 0.32:
                lift += 0.07
            shade = tuple(max(0, min(255, int(c * lift))) for c in col)
            px[x, y] = shade + (255,)

    def mx(x, width=0):
        return (w - x - width) if mirror else x

    # Castle sits on the yellow rear. Text sits mid-body so the front door
    # does not cover "Magical".
    castle(ImageDraw.Draw(im), mx(48, 250), 228, 250, (128, 10, 26, 255), (74, 6, 16, 255))

    star_angle = math.radians(170) if mirror else math.radians(10)
    shooting(im, mx(620), 168, 620, 48, star_angle, 148)
    shooting(im, mx(980), 108, 340, 22, math.radians(179) if mirror else math.radians(1), 64)
    shooting(im, mx(430), 292, 280, 18, math.radians(160) if mirror else math.radians(20), 48)
    draw_star(im, mx(1088), 214, 28)
    draw_star(im, mx(760), 332, 20)
    draw_star(im, mx(1188), 138, 16)
    draw_star(im, mx(340), 142, 15)
    draw_star(im, mx(980), 318, 14)

    draw = ImageDraw.Draw(im)
    font = ImageFont.truetype(SERIF_I, 112)
    small = ImageFont.truetype(SERIF_B, 34)
    title = "Magical Shuttle"
    title_w = draw.textlength(title, font=font)
    sub = "Disneyland Paris"
    sub_w = draw.textlength(sub, font=small)
    if mirror:
        # Keep the words readable; only their place along the coach is flipped.
        # Shifted toward the rear so the front door does not cover "Magical".
        castle(draw, mx(560, 78), 292, 78, (255, 248, 236, 255), (198, 24, 40, 255))
        draw.text((mx(652, title_w), 246), title, font=font, fill=(255, 250, 242, 255))
        draw.text((mx(664, sub_w), 382), sub, font=small, fill=(255, 228, 156, 255))
    else:
        castle(draw, 700, 292, 78, (255, 248, 236, 255), (198, 24, 40, 255))
        draw.text((792, 246), title, font=font, fill=(255, 250, 242, 255))
        draw.text((804, 382), sub, font=small, fill=(255, 228, 156, 255))

    draw.rectangle([0, 12, w, 26], fill=(255, 230, 156, 220))
    draw.rectangle([0, h - 32, w, h - 16], fill=(255, 216, 112, 130))

    im.save(path)
    print("wrote", path)


def paint_front(path):
    w, h = 1024, 220
    im = Image.new("RGB", (w, h), (10, 8, 6))
    draw = ImageDraw.Draw(im)
    draw.rounded_rectangle([10, 10, w - 11, h - 11], radius=18, outline=(255, 176, 64), width=6)
    font = ImageFont.truetype(SANS_B, 96)
    draw.text((w / 2, h / 2 + 2), "ESPLANADE", font=font, fill=(255, 188, 68), anchor="mm")
    im.save(path)


paint_side(os.path.join(OUT, "livery-left.png"), mirror=False)
paint_side(os.path.join(OUT, "livery-right.png"), mirror=True)
paint_front(os.path.join(OUT, "destination.png"))
