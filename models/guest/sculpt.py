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
    (-.352, .008, .155, -.123), (-.341, .092, .234, -.077),
    (-.308, .171, .274, .036), (-.252, .237, .284, .143),
    (-.200, .273, .289, .212), (-.133, .293, .294, .281),
    (-.067, .321, .303, .322), (-.005, .341, .312, .344),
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
        .022*g(.202, .051, .105, .206)
        - .029*g(.148, .045, .099, .068)
        + .012*g(.127, .125, .121, .048)
        + .016*g(.196, -.047, .106, .085)
        - .004*g(.217, -.141, .09, .080)
        + .010*g(0, -.285, .117, .060)
        + .022*g(0, -.163, .148, .072)
        - .004*g(0, -.122, .016, .023)
        - .002*g(0, -.229, .088, .021)
    )
    # Continuous alae, bridge and rounded tip. Under-cut the base of the nose.
    z += mask * (
        .029*g(0, .018, .053, .113) + .061*g(0, -.055, .058, .048)
        + .022*g(.049, -.071, .026, .024) - .008*g(.038, -.086, .013, .008)
        + .009*g(0, -.091, .020, .019) - .004*g(.077, -.086, .012, .018)
    )
    # Bend the whole lip loop into a smile, including the adjacent cheek.
    t = min(1, u/.129)
    f = max(0, 1-t*t)
    d = y+.18
    z += mask * (f**.8 * (
        .012*bell(d-.013, .019) + .015*bell(d+.016, .020)
        - .005*bell(d, .004)) - .009*g(.128, -.18, .02, .019))
    y += mask * bell(d, .070) * (.024*t*t + .002*sin(5*t)**2
                                - .009*x/.129*t) * bell(max(0, u-.13), .07)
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
                # Broad draped compression at the rib hem, a gently
                # curved chest and two asymmetric side folds, instead of
                # evenly spaced rubber-like corrugations.
                front=max(0,sin(a))
                waist=.012*bell(y-(1.446+.025*sin(3*a)),.058)-.006*bell(y-(1.503+.018*cos(2*a)),.037)
                side=.011*bell(abs(x)-.295,.098)*bell(y-1.72,.18)*sin(22*y-6.2*abs(x)+1.6*sin(a))
                chest=.009*bell(y-1.946,.155)*bell(abs(x)-.125,.152)*front
                shoulder=.005*bell(y-2.10,.11)*cos(4*a+.7)
                f=waist*(.35+.65*max(.25,abs(cos(a))))+side+chest+shoulder
            elif name == "sleeve":
                # The cloth gathers at actual elbow/cuff positions; broad
                # bent folds are stronger on the inner arm and taper into
                # the soft sleeve volume. Joint-local anchors remain fixed.
                inside=.42+.58*max(0,-sin(a))
                elbow=.016*bell(y+.487+.013*cos(3*a),.050)-.007*bell(y+.553+.015*cos(2*a),.035)
                recovery=.009*bell(y+.595+.021*sin(a),.058)*cos(3*a+.65)
                cuff=.009*bell(y+.763+.014*cos(2*a),.034)-.0045*bell(y+.817+.010*sin(a),.025)
                f=inside*elbow+recovery+cuff*(.55+.45*cos(a)**2)
            elif name == "leg":
                # Denim naturally folds at the knee and just above the
                # shoe, with a slight outer seam plane. No ankle shift.
                front=max(0,sin(a));seam=abs(cos(a))**12
                f=(.008*bell(y+.555+.018*cos(2*a),.052)*(.35+.65*front)
                   -.004*bell(y+.625+.011*sin(a),.040)*front
                   +.006*bell(y+.962+.013*cos(a),.037)*cos(2*a+.42)
                   +.0028*seam*bell(y+.35,.45))
            else:
                # Smooth bare forearm; no fabric wrinkle noise on skin.
                f=.003*bell(y+.30,.12)*max(0,cos(a))+.002*bell(y+.56,.10)*max(0,-sin(a))
            ring.append((dx+x+f*cos(a), y, dz+z+f*sin(a)))
        rings.append(ring)
    surface(name, rings, True)


# The centre of each elbow, wrist, knee and ankle is in the existing bind space.
tailor("torso", [
    (1.24,.238,.143,0,-.012),(1.29,.343,.207,0,-.012),(1.39,.333,.208,0,-.01),
    (1.46,.312,.203,0,-.003),(1.52,.301,.20,0,0),(1.59,.307,.207,0,0),
    (1.72,.333,.221,0,0),(1.86,.384,.245,0,.003),(1.99,.428,.254,0,.004),
    (2.095,.446,.229,0,0),(2.163,.428,.212,0,0),(2.215,.374,.197,0,0),
    (2.265,.254,.166,0,0),(2.304,.153,.143,0,0),(2.318,.066,.10,0,0)
], 24)
tailor("sleeve", [
    (-.878,.074,.068,.13,.012),(-.809,.095,.096,.125,.01),(-.777,.119,.118,.121,.009),
    (-.73,.120,.119,.118,.011),(-.635,.129,.126,.112,.008),(-.55,.129,.127,.103,0),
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
