"""Regenerate with blender -b -t 2 -P models/explorer.py. Coordinates in rig units."""
import bpy, os
from math import sin,cos,pi,exp,atan2
bpy.ops.wm.read_factory_settings(use_empty=True)

def bell(x,w):
    return exp(-(x/w)**2)

def sculpt(name,loops,n=16,levels=1):
    verts=[]; faces=[]
    for j,(y,w,d,cx,cz) in enumerate(loops):
        for i in range(n):
            a=i*2*pi/n
            verts.append((cx+w*cos(a),-cz-d*sin(a),y))
            if j:
                k=(j-1)*n+i
                l=(j-1)*n+(i+1)%n
                faces.append((k,k+n,l+n,l))
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active=obj
    mod=obj.modifiers.new("Smooth loops","SUBSURF")
    mod.levels=levels
    bpy.ops.object.modifier_apply(modifier=mod.name)
    mesh=obj.data
    for v in mesh.vertices:
        x,depth,y=v.co; z=-depth
        if name=="head" and z>0:
            def g(px,py,s,t):
                return bell(abs(x)-px,s)*bell(y-py,t)
            # Brow ledge, temples, orbital hollows, cheekbones, philtrum and chin.
            z+=min(1,z/.22)**2*(
                .031*g(.154,.183,.115,.048)-.027*g(.148,.096,.10,.053)
                +.031*g(.203,.012,.092,.075)-.012*g(.246,-.104,.062,.071)
                +.056*g(0,.069,.047,.124)+.087*g(0,-.017,.056,.054)
                +.032*g(.053,-.042,.032,.026)-.008*g(0,-.098,.017,.029)
                +.025*g(0,-.151,.137,.069)+.028*g(0,-.267,.114,.059))
        elif name=="torso":
            a=atan2(z,x)
            fold=.009*sin(52*y+2.6*cos(3*a))*bell(y-1.51,.14)+.004*sin(7*a+8*y)
            x+=fold*cos(a); z+=fold*sin(a)
        elif name=="sleeve":
            z+=.007*sin(58*y+17*x)*bell(y+.52,.158)
        v.co=(x,-z,y)
    for f in mesh.polygons:f.use_smooth=True
    mesh.update()

sculpt("head",[(y,w,d,0,c) for y,w,d,c in [
(-.362,.005,.009,.115),(-.34,.126,.128,.104),(-.293,.203,.211,.055),
(-.224,.281,.255,.033),(-.13,.31,.298,.009),(-.04,.35,.329,.002),
(.04,.37,.34,-.003),(.115,.358,.345,-.008),(.192,.355,.335,-.012),
(.28,.324,.308,-.018),(.36,.25,.237,-.022),(.412,.14,.14,-.023),(.431,.003,.003,-.02)]],32,2)
sculpt("torso",[(y,w,d,0,c) for y,w,d,c in [
(1.24,.24,.15,-.01),(1.29,.344,.207,-.012),(1.39,.339,.212,-.012),
(1.53,.305,.199,-.005),(1.68,.319,.211,0),(1.81,.356,.236,0),
(1.97,.421,.257,0),(2.075,.453,.236,0),(2.157,.43,.214,0),
(2.22,.368,.192,0),(2.27,.262,.171,0),(2.305,.155,.146,0),(2.317,.08,.111,0)]],20,2)
sculpt("sleeve",[(-.88,.077,.07,.13,.012),(-.76,.107,.106,.121,.011),
(-.645,.122,.117,.108,.009),(-.52,.118,.119,.098,0),(-.46,.134,.128,.09,0),
(-.36,.141,.133,.081,0),(-.195,.16,.151,.047,0),(-.065,.173,.164,.019,0),
(.042,.161,.154,-.008,0),(.122,.098,.104,-.026,0),(.137,.004,.004,-.032,0)])
sculpt("arm",[(-.9,.056,.048,.13,.017),(-.8,.069,.064,.123,.015),
(-.65,.096,.093,.111,.011),(-.57,.104,.097,.106,.005),(-.486,.094,.091,.095,-.011),
(-.447,.089,.089,.095,-.009),(-.39,.104,.111,.086,.003),(-.28,.12,.124,.068,.004)])
sculpt("leg",[(-1.08,.091,.097,.033,0),(-.97,.106,.114,.032,-.009),
(-.794,.123,.138,.03,-.021),(-.697,.124,.134,.029,-.017),(-.599,.119,.12,.028,.002),
(-.542,.133,.138,.028,.011),(-.487,.136,.135,.027,.004),(-.38,.151,.145,.021,.001),
(-.19,.168,.167,.009,0),(-.065,.179,.176,.003,0),(.049,.165,.166,0,0),(.128,.084,.074,0,0)])
bpy.ops.export_scene.gltf(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)),"explorer.glb"),export_format="GLB",export_normals=False,export_texcoords=False,export_materials="NONE")
