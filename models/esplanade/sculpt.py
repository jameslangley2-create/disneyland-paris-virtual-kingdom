"""Fontaine des Étoiles. Run blender -b -t 2 -P models/esplanade/sculpt.py"""
from collections import defaultdict
from math import sin, cos, pi, tau
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
parts = defaultdict(lambda: ([], []))


def point(p):
    x, y, z = p
    return (x, -z, y)  # Blender's vertical axis is Z


def surface(material, rows, count, position):
    verts, faces = parts[material]
    for i in range(rows):
        for j in range(count):
            a = len(verts)
            verts.append(point(position(i, j * tau / count)))
            if i:
                b = a + 1 if j + 1 < count else a + 1 - count
                faces.append((a-count, a, b, b-count))


def lathe(material, profile, count=96, lobes=0):
    def sample(i, a):
        y, r, *scallop = profile[i]
        if scallop:
            r += scallop[0] * cos(lobes*a)
        return (r*cos(a), y, r*sin(a))
    surface(material, len(profile), count, sample)


def bead(y, r, w, finish='ormolu', count=96):
    lathe(finish, [(y+w*sin(t*pi/3), r+w*cos(t*pi/3)) for t in range(7)], count)


def compass(centre, radius, rotation, rays=8, height=1):
    verts, faces = parts['ormolu']
    for side in [-1, 1]:
        # Split the centre vertices to keep the engraved folds sharp.
        for i in range(2*rays):
            def ray(j):
                t = pi*j/rays
                reach = .316 if j % 2 else (.72 if j % 4 else 1)
                return Vector((sin(t)*reach, cos(t)*reach*height, 0))
            j = len(verts)
            tri = [Vector((0, 0, .263*side)), ray(i), ray(i+1)]
            verts.extend(point(centre+rotation@(v*radius)) for v in tri)
            faces.append((j, j+2, j+1) if side > 0 else (j, j+1, j+2))


# Chamfered treads, a shadow line below the lip, and a course of blue enamel.
lathe('travertine', [(.05,6.96),(.073,7),(.26,7),(.31,6.97),(.33,6.90),
                     (.33,6.62),(.35,6.58),(.53,6.58),(.587,6.53),(.59,6.26),
                     (.62,6.24),(.65,6.24),(.67,6.15),(.71,6.10)])
lathe('lapis', [(.665,6.115),(.743,6.06),(1.16,6.06),(1.225,6.13)])
lathe('travertine', [(1.18,6.07),(1.23,6.13),(1.27,6.16),(1.275,6.21),
                     (1.32,6.26),(1.455,6.26),(1.51,6.21),(1.535,6.13),
                     (1.535,5.795),(1.51,5.76),(1.46,5.74),(.79,5.71),(.74,.04)])
bead(.702,6.108,.034)
bead(1.18,6.10,.038)
bead(1.331,6.258,.019)
for j in range(32):
    a = j*tau/32
    origin = Vector((6.075*sin(a), .944, 6.075*cos(a)))
    compass(origin, .213, Matrix.Rotation(a, 3, 'Y'), 8 if j%2 == 0 else 4, .89)


# Fluted stems and two petalled shells, with a narrow spill edge.
def coupe(base, scale, height, count):
    profile = [(0,.53),(.085,.55),(.12,.53),(.16,.465),(.225,.45),(.32,.326),
               (.37,.297),(.51,.253,.017),(.556,.259,.017),(.60,.309),
               (.63,.344),(.66,.415,.022),(.76,.683,.056),(.835,.904,.044),
               (.875,.966,.025),(.91,.977,.016),(.945,.987),(.993,.987),
               (1,.962),(.98,.953),(.948,.868),(.85,.532)]
    lathe('travertine', [(base+height*t, r*scale, *(x*scale for x in lobe))
                          for t,r,*lobe in profile], count*6, count)
    for y, r, w in [(.109,.531,.017),(.322,.341,.02),(.586,.304,.021),(.97,.983,.021)]:
        bead(base+y*height, r*scale, w*scale, count=count*5)
    lathe('patina',[(base+.921*height,.999*scale),(base+.955*height,.997*scale)], count*6)
    for j in range(count):
        a = tau*j/count
        def rib(i, t):
            h, r, w = [(0.657,.441,.007),(.746,.683,.026),(.83,.94,.033),
                       (.874,.991,.027),(.924,1,.006)][i]
            u = a + w*cos(t)
            d = (r+.47*w*sin(t))*scale
            return (d*cos(u), base+height*h, d*sin(u))
        surface('ormolu',5,6,rib)


coupe(1.338, 2.51, 2.28, 16)
coupe(3.55, 1.27, 1.56, 12)
lathe('patina', [(5,.44),(5.19,.43),(5.28,.34),(5.42,.212),(5.57,.197),(5.645,.31),
                 (5.713,.26),(5.84,.10),(6.67,.07)], 40)
bead(5.20,.435,.035,count=40)
bead(5.60,.267,.042,count=40)
# The meridian, equator and inclined ecliptic form an armillary sphere.
centre = Vector((0,6.65,0))
for i, (yaw, tilt, r, w) in enumerate([(0,0,1.02,.052),(pi/2,0,.956,.036),
                                      (0,pi/2,.986,.038),(.75,1.079,1.063,.066)]):
    rot = Matrix.Rotation(yaw,3,'Y') @ Matrix.Rotation(tilt,3,'X')
    def band(j,a):
        b = j*tau/8
        reach = r+w*cos(b)
        return centre + rot@Vector((reach*cos(a), reach*sin(a), w*sin(b)))
    surface('patina' if i == 2 else 'ormolu', 9, 64, band)

for j in range(4):
    a = j*pi/2
    compass(centre+Vector((.94*sin(a),0,.94*cos(a))),.63,Matrix.Rotation(a,3,'Y'),8,1.28)
lathe('ormolu',[(7.565,.06),(7.71,.114),(7.822,.126),(7.873,.072),(8.16,.003)],24)
for finish,(verts,faces) in parts.items():
    mesh = bpy.data.meshes.new(finish)
    mesh.from_pydata(verts,[],faces)
    assert not mesh.validate(), finish
    bpy.context.scene.collection.objects.link(bpy.data.objects.new(finish,mesh))
    print(finish,len(verts),len(faces))
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).with_name('fontaine.glb')),
                          export_format='GLB', export_normals=False,
                          export_texcoords=False, export_materials='NONE')
