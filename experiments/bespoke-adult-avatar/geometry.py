"""Small, deterministic mesh authoring toolkit for original park guest models.
Coordinate convention: metres, Z up, front=-Y, left=+X. No external assets."""
import bpy, math
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from math import sin, cos, pi, sqrt, exp
TAU=2*pi
def lerp(a,b,t): return a+(b-a)*t
def clamp(x,a=0,b=1): return max(a,min(b,x))
def smooth(t): t=clamp(t); return t*t*(3-2*t)
def gauss(x,c,s): return exp(-((x-c)/s)**2)
def catmull(p0,p1,p2,p3,t): return .5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t)
def interpolate(rows,x):
    if x<=rows[0][0]:return tuple(rows[0][1:])
    if x>=rows[-1][0]:return tuple(rows[-1][1:])
    i=next(i for i in range(len(rows)-1) if rows[i][0]<=x<=rows[i+1][0])
    t=(x-rows[i][0])/(rows[i+1][0]-rows[i][0]);a=rows[max(0,i-1)];b=rows[i];c=rows[i+1];d=rows[min(len(rows)-1,i+2)]
    return tuple(catmull(a[k],b[k],c[k],d[k],t) for k in range(1,len(b)))
def srgb(c):
    c=c/255 if c>1 else c
    return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
def rgba(h):
    h=h.lstrip('#');return tuple(srgb(int(h[i:i+2],16)/255) for i in (0,2,4))+(1,)
def mat(name,h,rough=.55,metal=0,kind=None):
    m=bpy.data.materials.new(name);m['vk_physical_class']=kind or ('metal' if metal>.3 else 'plain');m.diffuse_color=rgba(h);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=rgba(h);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    if kind=='skin':
        p.inputs['Subsurface Weight'].default_value=.065;p.inputs['Subsurface Radius'].default_value=(1,.44,.22)
        p.inputs['Specular IOR Level'].default_value=.20
    if kind=='hair':
        p.inputs['Specular IOR Level'].default_value=.27
        if 'Anisotropic' in p.inputs:p.inputs['Anisotropic'].default_value=.36
    if kind in ('cloth','skin','hair','rubber','leather'):
        n=m.node_tree.nodes;l=m.node_tree.links
        tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value={'cloth':180,'skin':220,'hair':150,'rubber':165,'leather':135}[kind];tex.inputs['Detail'].default_value=2;tex.inputs['Roughness'].default_value=.68
        bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value={'cloth':.17,'skin':.035,'hair':.05,'rubber':.12,'leather':.12}[kind];bump.inputs['Distance'].default_value={'cloth':.0015,'skin':.0004,'hair':.0008,'rubber':.0015,'leather':.001}[kind];l.new(tex.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs['Normal'],p.inputs['Normal'])
    return m
class Author:
    def __init__(self,gender,lod):
        self.gender=gender;self.mobile=lod!='desktop';self.lod=lod;self.bones={};self.meshes=[];self.arm=None;self.materials={}
        self.collection=bpy.data.collections.new('VK '+gender+' '+lod);bpy.context.scene.collection.children.link(self.collection)
    def material(self,name,h,rough=.55,metal=0,kind=None):
        if name not in self.materials:self.materials[name]=mat(self.gender+' '+name,h,rough,metal,kind)
        return self.materials[name]
    def seg(self,desktop,mobile=None):return (mobile if mobile is not None else max(6,round(desktop*.64))) if self.mobile else desktop
    def bone(self,name,a,b,parent=None):
        self.bones[name]=(Vector(a),Vector(b),parent)
    def armature(self):
        data=bpy.data.armatures.new(self.gender+' bespoke skeleton');o=bpy.data.objects.new(self.gender+' bespoke rig',data);self.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
        for name,(a,b,parent) in self.bones.items():
            bone=data.edit_bones.new(name);bone.head=a;bone.tail=b
            if parent:bone.parent=data.edit_bones[parent];bone.use_connect=(bone.parent.tail-bone.head).length<1e-5
        bpy.ops.object.mode_set(mode='OBJECT');o.select_set(False);o.show_in_front=True;self.arm=o;return o
    def mesh(self,name,verts,faces,material,bind='head',slot='body',smoothsh=True):
        if not verts or not faces: return None
        data=bpy.data.meshes.new(name);data.from_pydata([tuple(v) for v in verts],[],faces);data.update();o=bpy.data.objects.new(name,data);self.collection.objects.link(o);o.data.materials.append(material);o['vk_slot']=slot
        for p in data.polygons:p.use_smooth=smoothsh
        # Recalculate normals for coherent lofts, reversed routes, or mirrored details.
        bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');o.select_set(False)
        if not self.arm:raise RuntimeError('Rig must exist before geometry')
        o.parent=self.arm;modifier=o.modifiers.new('SKIN','ARMATURE');modifier.object=self.arm;modifier.use_deform_preserve_volume=True
        groups={}
        for i,v in enumerate(data.vertices):
            w=bind(v.co) if callable(bind) else {bind:1}
            total=sum(w.values())
            for b,a in w.items():
                if a<=.0001:continue
                if b not in groups:groups[b]=o.vertex_groups.new(name=b)
                groups[b].add([i],a/max(total,1e-8),'REPLACE')
        self.meshes.append(o);return o
    def grid(self,name,rows,cols,fn,mat,bind='head',slot='body',loop=False,cap=False):
        verts=[];faces=[];count=cols if loop else cols+1
        for i in range(rows+1):
            for j in range(count):verts.append(fn(i/rows,j/cols))
        for i in range(rows):
            for j in range(cols):
                a=i*count+j;b=i*count+(j+1)%count;c=(i+1)*count+(j+1)%count;d=(i+1)*count+j
                faces.append((a,b,c,d))
        if cap and loop:
            faces.append(tuple(reversed(range(count))));faces.append(tuple(range(rows*count,(rows+1)*count)))
        return self.mesh(name,verts,faces,mat,bind,slot)
    def solid(self,o,thickness):
        mod=o.modifiers.new('TAILORED EDGE','SOLIDIFY');mod.thickness=thickness;mod.offset=-1
        # Flatten thickness now, including assigned weights; no unsupported GLTF modifier.
        bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.modifier_move_up(modifier=mod.name);bpy.ops.object.modifier_apply(modifier=mod.name);o.select_set(False);return o
    def ellipsoid(self,name,ctr,r,material,bind='head',slot='body',sides=None,rings=None,rotation=None):
        n=sides or self.seg(24,16);m=rings or self.seg(14,9);center=Vector(ctr)
        def f(u,v):
            a=pi*u;b=TAU*v;v=Vector((r[0]*sin(a)*sin(b),r[1]*sin(a)*cos(b),r[2]*cos(a)))
            if rotation:v=rotation@v
            return center+v
        return self.grid(name,m,n,f,material,bind,slot,loop=True)
    def sweep(self,name,points,radii,mat,bind='head',slot='body',sides=None,rows=None,axis_hint=(0,-1,0),ripple=0):
        """A continuous varying elliptical section along a smoothed 3D route."""
        points=[Vector(p) for p in points];n=len(points);sides=sides or self.seg(16,10);rows=rows or max(5,(n-1)*self.seg(5,3));rr=[tuple(r) if isinstance(r,(tuple,list)) else (r,r) for r in radii];hint=None if callable(axis_hint) else Vector(axis_hint)
        def sample(t):
            t=clamp(t)*(n-1);i=min(n-2,int(t));f=t-i;a=points[max(i-1,0)];b=points[i];c=points[i+1];d=points[min(i+2,n-1)]
            pos=Vector(catmull(a[k],b[k],c[k],d[k],f) for k in range(3))
            rad=tuple(max(.00015,catmull(rr[max(i-1,0)][k],rr[i][k],rr[i+1][k],rr[min(i+2,n-1)][k],f)) for k in range(2))
            return pos,rad
        def f(u,v):
            p,r=sample(u);p0,_=sample(u-.001);p1,_=sample(u+.001);t=(p1-p0).normalized();h=Vector(axis_hint(p,u)) if callable(axis_hint) else hint;e=h-t*h.dot(t)
            if e.length<.001:e=Vector((1,0,0))-t*t.x
            if e.length<.001:e=Vector((0,0,1))-t*t.z
            e.normalize();q=t.cross(e).normalized();a=TAU*v;w=1+ripple*(.45*sin(a*7+u*14)+.35*sin(a*3-u*11))
            return p+e*(r[0]*cos(a)*w)+q*(r[1]*sin(a)*w)
        return self.grid(name,rows,sides,f,mat,bind,slot,loop=True,cap=True)
    def seam(self,name,points,r,mat,bind='head',slot='body',rows=None):
        return self.sweep(name,points,[r]*len(points),mat,bind,slot,sides=self.seg(8,5),rows=rows or (len(points)-1)*self.seg(3,2))
    def panel(self,name,points,mat,bind='head',slot='body',thickness=.0015):
        # Convex authored polygon; visible edge is real geometry.
        o=self.mesh(name,points,[tuple(range(len(points)))],mat,bind,slot)
        return self.solid(o,thickness) if thickness else o
    def palette(self,head_z):
        """Portable per-vertex tones: subtle natural warmth, occlusion and
        fabric variation are present in GLB, not merely studio lighting."""
        done=set()
        for o in self.meshes:
            m=o.data.materials[0];slot=o['vk_slot'];base=tuple(m.diffuse_color)
            if m.name not in done:
                nodes=m.node_tree.nodes;vc=nodes.new('ShaderNodeVertexColor');vc.layer_name='ParkTone';m.node_tree.links.new(vc.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color']);done.add(m.name)
            attr=o.data.color_attributes.new(name='ParkTone',type='FLOAT_COLOR',domain='POINT');o.data.color_attributes.active_color=attr
            for v in o.data.vertices:
                x,y,z=v.co;co=1.0;rs=gs=bs=1.0
                if slot in ('jacket','bottoms','top','shoes'):
                    co=1+.028*sin(x*48+y*37+z*17)+.018*sin(x*173-y*121+z*97)+.012*cos(x*317+y*252+z*213)
                    # Subtle warmer/high crease and dark recessed palette, not
                    # a noisy camouflage or painted face.
                    co-=.025*gauss(z,.47,.09) if slot=='bottoms' else 0
                elif slot=='hair':
                    co=.98+.035*sin(31*x+17*z)+.018*cos(92*y+51*z)
                    grain=o.data.attributes.get('HairFlow');g=grain.data[v.index].value if grain else 1;co*=g if g>.4 else 1
                elif slot=='face' and 'skin warm clay' in m.name:
                    zr=z-head_z;front=max(0,min(1,(-y-.012)/.045))
                    cheek=gauss(abs(x),.066,.028)*gauss(zr,-.007,.028)*front
                    nose=gauss(x,0,.031)*gauss(zr,-.012,.024)*front
                    temple=gauss(abs(x),.10,.027)*gauss(zr,.026,.047)
                    orbit=gauss(abs(x),.043,.026)*gauss(zr,.030,.021)*front
                    upperlid=gauss(abs(x),.043,.023)*gauss(zr,.043,.006)*front
                    # Sculpt-aligned tones strengthen facial form in even park lighting.
                    nasalSide=gauss(abs(x),.021,.008)*gauss(zr,-.005,.022)*front
                    lipPhiltrum=gauss(x,0,.016)*gauss(zr,-.034,.008)*front
                    cheekShadow=gauss(abs(x),.072,.021)*gauss(zr,-.042,.020)*front
                    co=1-.16*orbit-.055*temple-.075*upperlid-.055*nasalSide-.038*lipPhiltrum-.042*cheekShadow
                    ridge=gauss(x,0,.012)*gauss(zr,.007,.022)*front;co+=.040*ridge+.023*cheek
                    rs=1+.089*cheek+.044*nose;gs=1-.105*cheek-.065*nose;bs=1-.13*cheek-.092*nose
                elif slot in ('skin','hands') and 'skin warm clay' in m.name:
                    co=.985+.017*sin(11*z+18*x)
                val=(clamp(base[0]*co*rs),clamp(base[1]*co*gs),clamp(base[2]*co*bs),1)
                attr.data[v.index].color=val
    def optimize(self):
        """Authored source is detailed; deliver separate triangle budgets
        while retaining bone weights and material boundaries."""
        targets=({'face':3500,'skin':900,'hands':1800,'eyes':1000,'brows':350,'hair':2800,'jacket':2200,'bottoms':2300,'shoes':1500,'top':450,'lanyard':700} if self.lod=='crowd' else
                 {'face':9000,'skin':1800,'hands':6500,'eyes':2400,'brows':750,'hair':8200,'jacket':6800,'bottoms':6200,'shoes':4700,'top':950,'lanyard':1700} if self.mobile else
                 {'face':15500,'skin':3200,'hands':12000,'eyes':4200,'brows':1300,'hair':18000,'jacket':14000,'bottoms':14000,'shoes':10300,'top':2200,'lanyard':3200})
        sums={}
        for o in self.meshes:
            o.data.calc_loop_triangles();sums[o['vk_slot']]=sums.get(o['vk_slot'],0)+len(o.data.loop_triangles)
        for o in self.meshes:
            data=o.data;data.calc_loop_triangles();count=len(data.loop_triangles)
            if count<140:continue
            slot=o['vk_slot'];ratio=min(.82,targets.get(slot,4500)/max(1,sums[slot]))
            if slot=='shoes' and 'solid continuous dark tread sole' in o.data.materials[0].name:ratio=max(ratio,.92 if not self.mobile else .90)
            bpy.context.view_layer.objects.active=o;o.select_set(True)
            mod=o.modifiers.new('LOD topology reduction','DECIMATE');mod.decimate_type='COLLAPSE';mod.ratio=ratio;mod.use_collapse_triangulate=True
            bpy.ops.object.modifier_move_up(modifier=mod.name);bpy.ops.object.modifier_apply(modifier=mod.name);o.select_set(False)
            # Normalize any interpolated skin weights, preventing weight drift.
            for v in o.data.vertices:
                pairs=[(g.group,g.weight) for g in v.groups if g.weight>1e-5]
                total=sum(w for _,w in pairs)
                if total<.001:raise RuntimeError('LOD produced unbound vertex '+o.name)
                for gid,w in pairs:o.vertex_groups[gid].add([v.index],w/total,'REPLACE')
    def combine_physical(self):
        """After baking vertex tones, share physical shaders inside each
        wardrobe slot.  Distinct colours no longer cost extra draw calls."""
        groups={}
        for o in self.meshes:
            m=o.data.materials[0];slot=o['vk_slot'];kind=m.get('vk_physical_class','plain')
            if slot in ('face','skin','hands'):kind='skin'
            elif slot in ('hair','brows'):kind='hair'
            elif slot=='eyes':kind='eye' if 'lash' not in m.name and 'skin' not in m.name else 'matte'
            elif kind!='metal' and slot in ('jacket','bottoms','top'):kind='leather' if kind=='leather' else 'cloth'
            elif slot=='lanyard' and kind!='metal':kind='cloth' if kind=='cloth' else 'enamel'
            elif slot=='shoes' and kind!='metal':kind='rubber' if kind=='rubber' else 'upper'
            key=(slot,kind)
            if key not in groups:groups[key]=m
            o.data.materials[0]=groups[key]
        self.combine()
        for o in self.meshes:
            if o.data.color_attributes.get('ParkTone'):o.data.color_attributes.active_color=o.data.color_attributes.get('ParkTone')
    def bake_contact_tones(self):
        """Bake small-scale contact occlusion into actual portable vertex
        colours. The shading follows existing pockets, folds, collar, eyelid
        grooves and hair contours; it survives mobile flat lighting."""
        allv=[];allf=[]
        for o in self.meshes:
            m=o.data;m.calc_loop_triangles();n=len(allv);allv.extend(v.co.copy() for v in m.vertices);allf.extend(tuple(n+i for i in f.vertices) for f in m.loop_triangles)
        tree=BVHTree.FromPolygons(allv,allf,all_triangles=True);summary={}
        for o in self.meshes:
            m=o.data;slot=o['vk_slot'];attr=m.color_attributes.get('ParkTone')
            if not attr:continue
            radius=.019 if slot in ('face','eyes','brows','hair') else .038 if slot in ('jacket','bottoms','top','shoes','lanyard') else .026
            strength=.43 if slot in ('hair','jacket','bottoms','shoes') else .22 if slot in ('face','eyes') else .25 if slot=='brows' else .31
            accum=0.;occ_count=0
            for v in m.vertices:
                p=v.co;n=v.normal.normalized()
                if n.length<.01:continue
                helper=Vector((0,0,1)) if abs(n.z)<.95 else Vector((0,1,0));t=n.cross(helper).normalized();b=n.cross(t).normalized();origin=p+n*.00075;blocked=0.;samples=7 if not self.mobile else 5
                for i in range(samples):
                    if i==0:direction=n
                    else:
                        angle=TAU*(i-1)/(samples-1);direction=(n*.62+(t*cos(angle)+b*sin(angle))*.785).normalized()
                    hit,norm,index,dist=tree.ray_cast(origin,direction,radius)
                    if hit is not None:blocked+=(1-clamp(dist/radius))**.65
                ao=blocked/samples;accum+=ao;occ_count+=ao>.04
                col=tuple(attr.data[v.index].color);shade=max(.52,1-strength*ao);attr.data[v.index].color=(col[0]*shade,col[1]*shade,col[2]*shade*(1-.014*ao),col[3])
            rec=summary.setdefault(slot,{'contactSum':0.,'contactVertices':0,'vertices':0});rec['contactSum']+=accum;rec['contactVertices']+=occ_count;rec['vertices']+=len(m.vertices)
        for rec in summary.values():rec['meanContact']=round(rec.pop('contactSum')/max(1,rec['vertices']),4)
        return summary
    def runtime_fabric(self):
        """Bake an original seamless woven-fibre normal tile into the
        actual exported GLB. No external texture, no renderer-only noise."""
        n=256;image=bpy.data.images.new(self.gender+' original woven normal tile',width=n,height=n,alpha=False)
        image.colorspace_settings.name='Non-Color'
        # A fine alternating warp/weft pattern with a secondary irregular
        # fibre strand. All frequencies are integer-seamless.
        def height(u,v):
            a=TAU*32*u;b=TAU*32*v
            return .16*sin(a)*cos(b*.5)+.14*cos(b)*sin(a*.5)+.045*sin(TAU*64*u+TAU*17*v)+.035*cos(TAU*47*u-TAU*41*v)
        data=[];d=1/n
        for iy in range(n):
            v=iy/n
            for ix in range(n):
                u=ix/n;dx=(height(u+d,v)-height(u-d,v))*.12;dy=(height(u,v+d)-height(u,v-d))*.12
                normal=Vector((-dx,-dy,1)).normalized();data.extend((.5+.5*normal.x,.5+.5*normal.y,.5+.5*normal.z,1))
        image.pixels.foreach_set(data);image.pack()
        used={}
        for o in self.meshes:
            slot=o['vk_slot'];m=o.data.materials[0];kind=m.get('vk_physical_class','plain')
            if slot not in ('top','jacket','bottoms','shoes','lanyard') or kind=='metal':continue
            if slot=='lanyard' and kind!='cloth':continue
            scale=.060 if slot in ('jacket','bottoms','top') else .080
            uv=o.data.uv_layers.new(name='WovenUV')
            for f in o.data.polygons:
                nrm=f.normal;axis=max(range(3),key=lambda k:abs(nrm[k]))
                for li in f.loop_indices:
                    v=o.data.vertices[o.data.loops[li].vertex_index].co
                    if axis==0:xy=(v.y/scale,v.z/scale)
                    elif axis==1:xy=(v.x/scale,v.z/scale)
                    else:xy=(v.x/scale,v.y/scale)
                    uv.data[li].uv=xy
            if m.name not in used:
                nodes=m.node_tree.nodes;links=m.node_tree.links
                tex=nodes.new('ShaderNodeTexImage');tex.image=image;tex.extension='REPEAT';tex.interpolation='Linear'
                uvnode=nodes.new('ShaderNodeUVMap');uvnode.uv_map='WovenUV';links.new(uvnode.outputs['UV'],tex.inputs['Vector'])
                nm=nodes.new('ShaderNodeNormalMap');nm.uv_map='WovenUV';nm.inputs['Strength'].default_value=.35 if kind in ('cloth','plain') else .19;links.new(tex.outputs['Color'],nm.inputs['Color']);links.new(nm.outputs['Normal'],nodes.get('Principled BSDF').inputs['Normal']);used[m.name]=True
    def runtime_hair(self,head_z):
        """Original sculpt-aligned silky fibre normal tile baked into GLB."""
        n=256;image=bpy.data.images.new(self.gender+' brushed hair fibre normal tile',width=n,height=n,alpha=False);image.colorspace_settings.name='Non-Color'
        def h(u,v):return .125*sin(TAU*38*u+1.7*sin(TAU*v)+.7*sin(TAU*3*v))+.063*sin(TAU*71*u+2.1*sin(TAU*2*v))+.027*cos(TAU*97*u-TAU*3*v)
        data=[];d=1/n
        for iy in range(n):
            v=iy/n
            for ix in range(n):
                u=ix/n;dx=(h(u+d,v)-h(u-d,v))*.24;dy=(h(u,v+d)-h(u,v-d))*.24;normal=Vector((-dx,-dy,1)).normalized();data.extend((.5+.5*normal.x,.5+.5*normal.y,.5+.5*normal.z,1))
        image.pixels.foreach_set(data);image.pack()
        for o in self.meshes:
            if o['vk_slot'] not in ('hair','brows'):continue
            mesh=o.data;m=mesh.materials[0];uv=mesh.uv_layers.new(name='BrushUV')
            for face in mesh.polygons:
                vals=[]
                for li in face.loop_indices:
                    x,y,z=mesh.vertices[mesh.loops[li].vertex_index].co;theta=math.atan2(x,-y)/TAU;u=(theta+.5);v=(z-head_z+.06)/.24;vals.append((li,u,v))
                wrap=max(u for _,u,_ in vals)-min(u for _,u,_ in vals)>.5
                for li,u,v in vals:
                    if wrap and u<.5:u+=1
                    uv.data[li].uv=(u*2+.58*v+.13*sin(pi*v),v*1.1)
            nodes=m.node_tree.nodes;links=m.node_tree.links;tex=nodes.new('ShaderNodeTexImage');tex.image=image;tex.extension='REPEAT';tex.interpolation='Linear';uvnode=nodes.new('ShaderNodeUVMap');uvnode.uv_map='BrushUV';links.new(uvnode.outputs['UV'],tex.inputs['Vector']);nm=nodes.new('ShaderNodeNormalMap');nm.uv_map='BrushUV';nm.inputs['Strength'].default_value=.68 if o['vk_slot']=='hair' else .22;links.new(tex.outputs['Color'],nm.inputs['Color']);links.new(nm.outputs['Normal'],nodes.get('Principled BSDF').inputs['Normal'])
    def runtime_skin(self,head_z):
        """Subtle original skin microstructure. A packed small normal tile
        enhances portrait close-ups without texture-heavy photographic faces."""
        n=128;image=bpy.data.images.new(self.gender+' original skin micro-normal',width=n,height=n,alpha=False);image.colorspace_settings.name='Non-Color'
        def h(u,v):return .046*sin(TAU*31*u+TAU*23*v)+.032*cos(TAU*41*u-TAU*17*v)+.024*sin(TAU*19*u-TAU*43*v)+.015*cos(TAU*53*u+TAU*47*v)
        data=[];d=1/n
        for iy in range(n):
            v=iy/n
            for ix in range(n):
                u=ix/n;dx=(h(u+d,v)-h(u-d,v))*.19;dy=(h(u,v+d)-h(u,v-d))*.19;normal=Vector((-dx,-dy,1)).normalized();data.extend((.5+.5*normal.x,.5+.5*normal.y,.5+.5*normal.z,1))
        image.pixels.foreach_set(data);image.pack();used=set()
        for o in self.meshes:
            slot=o['vk_slot'];mesh=o.data;m=mesh.materials[0]
            if slot not in ('face','skin','hands'):continue
            uv=mesh.uv_layers.new(name='SkinUV')
            for face in mesh.polygons:
                vals=[]
                if slot=='face':
                    for li in face.loop_indices:
                        x,y,z=mesh.vertices[mesh.loops[li].vertex_index].co;u=math.atan2(x,-y)/TAU+.5;v=(z-head_z+.115)/.27;vals.append((li,u,v))
                    wrap=max(u for _,u,_ in vals)-min(u for _,u,_ in vals)>.5
                    for li,u,v in vals:uv.data[li].uv=((u+1 if wrap and u<.5 else u)*3.5,v*2.)
                else:
                    axis=max(range(3),key=lambda k:abs(face.normal[k]));scale=.071
                    for li in face.loop_indices:
                        p=mesh.vertices[mesh.loops[li].vertex_index].co;xy=(p.y/scale,p.z/scale) if axis==0 else (p.x/scale,p.z/scale) if axis==1 else (p.x/scale,p.y/scale);uv.data[li].uv=xy
            if m.name in used:continue
            used.add(m.name);nodes=m.node_tree.nodes;links=m.node_tree.links;tex=nodes.new('ShaderNodeTexImage');tex.image=image;tex.extension='REPEAT';tex.interpolation='Linear';uvnode=nodes.new('ShaderNodeUVMap');uvnode.uv_map='SkinUV';links.new(uvnode.outputs['UV'],tex.inputs['Vector']);nm=nodes.new('ShaderNodeNormalMap');nm.uv_map='SkinUV';nm.inputs['Strength'].default_value=.085;links.new(tex.outputs['Color'],nm.inputs['Color']);links.new(nm.outputs['Normal'],nodes.get('Principled BSDF').inputs['Normal'])
    def combine(self):
        # One skinned mesh per material/slot rather than hundreds of draw calls.
        batches={}
        for o in self.meshes:
            if o.name not in bpy.data.objects:continue
            batches.setdefault((o['vk_slot'],o.data.materials[0].name),[]).append(o)
        result=[]
        for (slot,material),obs in batches.items():
            bpy.ops.object.select_all(action='DESELECT')
            for o in obs:o.select_set(True)
            target=obs[0];bpy.context.view_layer.objects.active=target
            if len(obs)>1:bpy.ops.object.join()
            target.name=slot+' | '+material;target['vk_slot']=slot;target.select_set(False);result.append(target)
        self.meshes=result
        return result
