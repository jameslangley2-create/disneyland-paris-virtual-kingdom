"""Build the original, joint-local stylised meshes. Use Blender 4.3 in background mode."""
from pathlib import Path
from math import cos, exp, pi, sin
import bpy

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
    (-.352, .036, .154, -.118), (-.341, .117, .237, -.065),
    (-.308, .180, .279, .047), (-.252, .238, .288, .151),
    (-.200, .280, .287, .222), (-.133, .300, .289, .281),
    (-.067, .319, .293, .322), (-.005, .339, .305, .344),
    (.070, .340, .326, .350), (.172, .34, .330, .346),
    (.258, .322, .306, .321), (.341, .261, .250, .276),
    (.404, .163, .145, .189), (.431, .072, .051, .103), (.436, .006, -.016, .035)
]


def sculpt_face(a, y, w, front, back):
    c = cos(a)
    x = w*sin(a)
    z = (front-back)/2 + (front+back)*c/2
    if c <= 0:
        return x, y, z
    u = abs(x)
    def g(cx, cy, sx, sy):
        return bell(u-cx, sx)*bell(y-cy, sy)
    # Flatten the midface slightly and give each eye a broad orbital rim.
    mask = min(1, c/.68)**2
    z += mask * (
        .019*g(.213, .065, .093, .143)
        - .029*g(.148, .045, .099, .068)
        + .027*g(.127, .130, .128, .050)
        + .015*g(.213, -.035, .093, .075)
        - .002*g(.214, -.149, .096, .069)
        + .012*g(0, -.285, .137, .061)
        + .014*g(0, -.163, .153, .072)
        - .004*g(0, -.122, .016, .023)
        - .002*g(0, -.229, .088, .021)
    )
    # Continuous alae, bridge and rounded tip. Under-cut the base of the nose.
    z += mask * (
        .043*g(0, .025, .051, .124) + .064*g(0, -.054, .062, .045)
        + .024*g(.049, -.073, .027, .026) - .011*g(.038, -.086, .013, .008)
        + .005*g(0, -.091, .024, .023) - .002*g(.077, -.086, .018, .02)
    )
    # Bend the whole lip loop into a smile, including the adjacent cheek.
    t = min(1, u/.129)
    f = max(0, 1-t*t)
    d = y+.18
    z += mask * (f**.8 * (
        .013*bell(d-.012, .022) + .012*bell(d+.016, .023)
        - .005*bell(d, .004)) - .003*g(.128, -.18, .026, .024))
    y += mask * bell(d, .070) * (.012*t*t + .001*sin(5*t)**2
                                - .004*x/.129*t) * bell(max(0, u-.13), .07)
    return x, y, z


angles = [(-1.25+i*2.5/84) for i in range(84)] + [1.25+i*(2*pi-2.5)/28 for i in range(28)]
rows = [(-.352, 8), (-.25, 6), (-.217, 20), (-.143, 5), (-.108, 12),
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
