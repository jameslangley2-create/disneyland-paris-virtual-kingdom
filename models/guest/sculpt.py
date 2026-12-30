"""Build the original, joint-local stylised meshes. Use Blender 4.3 in background mode."""
from pathlib import Path
from math import cos, exp, pi, sin
import bpy
import json
from mathutils import Vector
from mathutils.bvhtree import BVHTree

bpy.ops.wm.read_factory_settings(use_empty=True)


def bell(x, w):
    return exp(-(x / w)**2)


def interpolate(controls, y):
    i = 0
    while i < len(controls)-2 and y > controls[i+1][0]:
        i += 1
    a, b = controls[i:i+2]
    p, q = controls[max(0, i-1)], controls[min(len(controls)-1, i+2)]
    h = b[0] - a[0]
    t = (y-a[0])/h
    for k in range(1, len(a)):
        m = (b[k]-p[k]) * h / (b[0]-p[0])
        n = (q[k]-a[k]) * h / (q[0]-a[0])
        yield a[k]+(b[k]-a[k])*t*t*(3-2*t)+t*(1-t)*(m*(1-t)-n*t)


def surface(name, rings, subdivide=False):
    # The face has extra meridians in the front and loops around the mouth.
    # Cap both poles, welding the seam so the highlights survive a full turn.
    size = len(rings[0])
    points = [(x, -z, y) for ring in rings for x, y, z in ring]
    faces = []
    for row in range(len(rings)-1):
        for i in range(size):
            a, b = size*row+i, size*row+(i+1) % size
            faces.append((a, b, b+size, a+size))
    faces.extend([tuple(range(size-1, -1, -1)), tuple(range(len(points)-size, len(points)))])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(points, [], [f[::-1] for f in faces] if subdivide else faces)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    if subdivide:
        mod = obj.modifiers.new("Tailoring", "SUBSURF")
        mod.levels = 1
        bpy.ops.object.modifier_apply(modifier=mod.name)
    for f in obj.data.polygons:
        f.use_smooth = True
    obj.data.update()


# Height, half-width, front depth, back depth. The chin is set ahead of the neck.
skull = [
    (-.365, .050, .180, -.080), (-.353, .123, .241, -.028),
    (-.334, .178, .274, .063), (-.278, .234, .282, .144),
    (-.230, .272, .273, .214), (-.160, .289, .270, .269),
    (-.087, .304, .281, .313), (-.011, .333, .302, .342),
    (.070, .335, .317, .350), (.172, .322, .316, .346),
    (.258, .310, .292, .321), (.341, .253, .240, .276),
    (.404, .155, .141, .189), (.431, .068, .050, .103), (.436, .006, -.016, .035)
]


# Retopologise the central facial planes against the existing CC0 MakeHuman
# anatomical reference. Ray sampling preserves the production mesh's eye,
# smile and beard coordinate system. The original model remains in experiments.
reference = json.loads((Path(__file__).parents[2] / "experiments/anatomical-avatar/head.json").read_text())
refv = [Vector(reference["positions"][i:i+3]) for i in range(0,len(reference["positions"]),3)]
reff = [reference["indices"][i:i+3] for i in range(0,len(reference["indices"]),3)]
ref_bvh=BVHTree.FromPolygons(refv,reff,all_triangles=True)
def anatomy_z(x,y):
    # Align brow, nose and lip landmarks to the production rig.
    mx=x*.89
    my=y+.032+.014*bell(y-.04,.080)
    samples=[]
    for ox,oy,weight in [(0,0,4),(-.006,0,1),(.006,0,1),(0,-.005,1),(0,.005,1)]:
        hit,_,_,_=ref_bvh.ray_cast(Vector((mx+ox,my+oy,.65)),Vector((0,0,-1)),.9)
        if hit is not None and hit.z>.09:
            samples.append((hit.z,weight))
    if not samples:
        return None
    return sum(v*k for v,k in samples)/sum(k for _,k in samples)

def sculpt_face(a, y, w, front, back):
    c = cos(a)
    x = w*sin(a)*(1 + .04*bell(y+.255,.092)*bell(abs(sin(a))-.91,.24))
    z = (front-back)/2 + (front+back)*c/2
    # Broader facial planes at the jaw and cheekbone; round skull remains unchanged.
    z += .029*bell(y+.21,.14)*bell(abs(sin(a))-.72,.24)*max(0,c)
    if c <= 0:
        return x, y, z
    u = abs(x)
    def g(cx, cy, sx, sy):
        return bell(u-cx, sx)*bell(y-cy, sy)
    # Flatten the midface slightly and give each eye a broad orbital rim.
    mask = min(1, c/.68)**2
    z += mask * (
        .021*g(.219, -.005, .118, .094)
        - .032*g(.148, .045, .097, .055)
        + .036*g(.123, .124, .127, .047)
        + .013*g(.181, -.039, .100, .056)
        - .021*g(.223, -.136, .094, .073)
        + .018*g(0, -.319, .148, .065)
        + .020*g(0, -.168, .128, .067)
        - .007*g(0, -.116, .020, .022)
        - .009*g(0, -.239, .086, .022)
    )
    # Form a readable nasal bridge, wider alae and a projecting tip.
    # Softer underside transition than a deeply occluded black nostril.
    z += mask * (
        .055*g(0, .030, .060, .142) + .076*g(0, -.052, .072, .052)
        + .024*g(.049, -.073, .038, .032) - .004*g(.038, -.086, .016, .009)
        + .007*g(0, -.087, .024, .023) - .004*g(.081, -.071, .022, .028)
    )
    # Bend the whole lip loop into a smile, including the adjacent cheek.
    t = min(1, u/.129)
    f = max(0, 1-t*t)
    d = y+.18
    z += mask * (f**.8 * (
        .022*bell(d-.012, .017) + .020*bell(d+.016, .022)
        - .005*bell(d, .004)) - .003*g(.128, -.18, .026, .024))
    y += mask * bell(d, .070) * (.012*t*t + .001*sin(5*t)**2
                                - .004*x/.129*t) * bell(max(0, u-.13), .07)
    # Bring the original anatomical reference into the sculpt gradually,
    # keeping the closed eye/mouth topology and designed stylised silhouette.
    target=anatomy_z(x,y)
    if target is not None:
        centre_weight=.68*bell(x,.218)*bell(y+.05,.255)*mask
        centre_weight*=max(0,min(1,(y+.285)/.095))*max(0,min(1,(.258-u)/.080))
        # Never bring the reference eye sockets into the fitted lid surfaces.
        centre_weight*=1-.67*g(.145,.043,.095,.061)
        centre_weight*=1-.62*g(.0,-.18,.128,.037)
        desired=target+.025+.012*bell(x,.11)*bell(y+.02,.13)
        z+=centre_weight*max(-.078,min(.078,desired-z))
    return x, y, z


angles = [(-1.25+i*2.5/84) for i in range(84)] + [1.25+i*(2*pi-2.5)/28 for i in range(28)]
rows = [(-.365, 12), (-.25, 6), (-.217, 20), (-.143, 5), (-.108, 12),
        (-.045, 10), (.016, 16), (.149, 12), (.32, 8), (.414, 4), (.436, 0)]
head = []
for (lo, steps), (hi, _) in zip(rows, rows[1:]):
    for i in range(steps):
        y = lo+(hi-lo)*i/steps
        profile = list(interpolate(skull, y))
        head.append([sculpt_face(a, y, *profile) for a in angles])
head.append([sculpt_face(a, .436, *skull[-1][1:]) for a in angles])
surface("head", head)


def tailor(name, sections, segments=18):
    rings = []
    for y, w, d, dx, dz in sections:
        ring = []
        for i in range(segments):
            a = 2*pi*i/segments
            x, z = w*cos(a), d*sin(a)
            if name == "torso":
                f = (.013*bell(y-1.48, .14)*sin(52*y+12*x+2*sin(3*a))
                     + .009*bell(abs(x)-.31, .12)*sin(36*y-14*abs(x))*bell(y-1.78, .19))
            elif name == "sleeve":
                f = (.021*bell(y+.53, .13)*sin(47*y+2*cos(3*a))
                     + .013*bell(y+.75, .084)*sin(59*y+3*sin(2*a)))
            else:
                f = .005*sin(48*y+2*sin(2*a))*bell(y+.54, .081)
            ring.append((dx+x+f*cos(a), y, dz+z+f*sin(a)))
        rings.append(ring)
    surface(name, rings, True)


# The centre of each elbow, wrist, knee and ankle is in the existing bind space.
tailor("torso", [
    (1.24,.238,.143,0,-.012),(1.29,.348,.209,0,-.012),(1.39,.338,.21,0,-.01),
    (1.46,.305,.205,0,-.003),(1.52,.294,.199,0,0),(1.59,.309,.21,0,0),
    (1.72,.342,.231,0,0),(1.86,.403,.255,0,.003),(1.99,.453,.261,0,.004),
    (2.095,.473,.242,0,0),(2.163,.458,.224,0,0),(2.215,.405,.203,0,0),
    (2.265,.254,.166,0,0),(2.304,.153,.143,0,0),(2.318,.066,.10,0,0)
], 24)
tailor("sleeve", [
    (-.878,.074,.068,.13,.012),(-.809,.095,.096,.125,.01),(-.777,.119,.118,.121,.009),
    (-.73,.127,.123,.118,.011),(-.635,.133,.129,.112,.008),(-.55,.129,.127,.103,0),
    (-.5,.128,.126,.098,0),(-.456,.132,.13,.095,0),(-.39,.137,.131,.084,0),
    (-.265,.146,.142,.063,0),(-.137,.156,.154,.034,0),(-.048,.168,.166,.008,0),
    (.038,.164,.158,-.018,0),(.117,.126,.123,-.055,0),(.151,.032,.042,-.114,0)
])
tailor("arm", [
    (-.899,.053,.05,.13,.017),(-.82,.061,.062,.127,.016),(-.73,.082,.082,.115,.014),
    (-.618,.103,.103,.11,.011),(-.535,.111,.103,.1,.003),(-.463,.091,.088,.095,-.009),
    (-.41,.101,.106,.087,.006),(-.331,.122,.125,.075,.014),(-.26,.128,.126,.067,.009)
])
tailor("leg", [
    (-1.078,.086,.094,.033,0),(-.994,.097,.11,.032,-.006),(-.87,.107,.124,.031,-.015),
    (-.748,.126,.144,.031,-.024),(-.67,.125,.141,.03,-.017),(-.615,.117,.119,.029,-.003),
    (-.563,.115,.125,.028,.01),(-.522,.126,.133,.027,.014),(-.477,.135,.141,.023,.005),
    (-.39,.145,.151,.02,0),(-.27,.161,.157,.016,0),(-.115,.17,.172,.007,0),
    (.039,.168,.168,0,0),(.118,.087,.079,0,0)
])
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).with_name("stylised.glb")), export_format="GLB",
                          export_normals=False, export_texcoords=False, export_materials="NONE")
