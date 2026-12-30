"""Reference-led charcoal winter coat, cape and scarf on the existing
61-bone adult cast foundation; specialist indoor models are unchanged."""
from pathlib import Path
import bpy,math,numpy as np,sys,bmesh
from mathutils import Vector,Matrix
from mathutils.kdtree import KDTree
from mathutils.bvhtree import BVHTree
from math import sin,cos,pi
ROOT=Path(__file__).resolve().parent
parent_source=(ROOT/'build_cast.py').read_text()
exec(compile(parent_source.split('# Nearest-surface skinning')[0],str(ROOT/'build_cast.py'),'exec'))
coords=[v.co.copy() for v in body.data.vertices];tree=KDTree(len(coords))
for i,p in enumerate(coords):tree.insert(p,i)
tree.balance();bvh=BVHTree.FromPolygons(coords,[p.vertices[:] for p in body.data.polygons],all_triangles=False)
per=[{body.vertex_groups[g.group].name:float(g.weight) for g in v.groups} for v in body.data.vertices]
def weights_at(p):return per[tree.find(Vector(p))[1]]
def mat(name,col,metal=0,rough=.8):
 m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*col,1);b=m.node_tree.nodes.get('Principled BSDF');b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;return m
rng=np.random.default_rng(61230);N=256;fleck=rng.normal(0,.021,(N,N));rows=np.arange(N)[:,None];cols=np.arange(N)[None,:]
pattern=np.clip(.315+fleck+.012*np.sin((rows+cols)*np.pi)*np.cos(cols*.5)+.010*np.cos(rows*1.8),.245,.390)
px=np.dstack([pattern*.93,pattern*.98,pattern*1.02,np.ones_like(pattern)]).astype(np.float32)
woolImg=bpy.data.images.new('Original charcoal wool twill',width=N,height=N,alpha=False);woolImg.pixels.foreach_set(px.ravel());woolImg.update();woolImg.filepath_raw=str(ROOT/'charcoal-wool.png');woolImg.file_format='PNG';woolImg.save();woolImg.pack()
wool=mat('OUTDOOR | charcoal melange wool',(.13,.14,.15),0,.89)
nt=wool.node_tree;tex=nt.nodes.new('ShaderNodeTexImage');tex.image=woolImg;tex.extension='REPEAT';nt.links.new(tex.outputs['Color'],nt.nodes.get('Principled BSDF').inputs['Base Color'])
black=mat('OUTDOOR | black velvet collar and cuffs',(.016,.018,.022),0,.91)
seam=mat('OUTDOOR | charcoal stitched cape edge',(.046,.050,.054),0,.92)
red=mat('OUTDOOR | bright crimson scarf',(.57,.011,.032),0,.89)
buttons=mat('OUTDOOR | dark coat buttons',(.018,.020,.022),.12,.46)
gold=mat('OUTDOOR | antique gold insignia',(.85,.56,.095),.54,.34)
goldlight=mat('OUTDOOR | nameplate enamel',(.98,.80,.38),.28,.45)
slacks=mat('CAST | trousers',(.015,.017,.020),0,.85)
shoes=mat('CAST | polished shoes',(.013,.015,.018),.13,.45)
trim=black;hair=mat('CAST | swept gathered hair',(.05,.026,.015));hair_high=mat('CAST | sculpted hair relief',(.075,.045,.025))
for o in bpy.data.objects:
 if o.name.startswith('Wardrobe • tailored varsity'):
  o.name='Cast fitted uniform coat';o.data.materials[0]=wool;o.data.materials[1]=wool;o.data.materials[2]=black
  # Remove old torso/waistband: retain only rigged wool sleeves.
  bm=bmesh.new();bm.from_mesh(o.data)
  bmesh.ops.delete(bm,geom=[f for f in bm.faces if abs(f.calc_center_median().x)<.207 and (f.calc_center_median().z<1.31 or abs(f.calc_center_median().x)<.122)],context='FACES')
  bm.to_mesh(o.data);bm.free();o.data.update()
 elif o.name.startswith('Wardrobe • straight-fit denim'):
  o.name='Cast tailored uniform trousers';o.data.materials[0]=slacks
 elif o.name.startswith('Wardrobe • sculpted trainer'):
  o.name=o.name.replace('Wardrobe • sculpted trainer','Cast polished shoe')
  for i in range(len(o.data.materials)):o.data.materials[i]=shoes
# Sculpt the drape in the exact neutral standing pose and inverse-skin it
# to the original skeleton. Outer cape panels follow shoulder and arm.
rig.animation_data.action=bpy.data.actions['Idle'];scene.frame_set(int(rig.animation_data.action.frame_range[0]));bpy.context.view_layer.update()
skinM={b.name:np.array(b.matrix @ b.bone.matrix_local.inverted(),dtype=float) for b in rig.pose.bones}
def undo_pose(p,w):
 M=sum(skinM[n]*v for n,v in w.items());q=np.linalg.solve(M,np.array([*p,1],dtype=float));return tuple((q[:3]/q[3]).tolist())
def normalise(w):
 d={n:v for n,v in w.items() if v>.0001};t=sum(d.values());return {n:v/t for n,v in d.items()}
def mesh(name,vs,faces,material,where='surface',indices=None,extras=None,custom=None,neutral=False,uvs=None):
 ws=[normalise(custom(Vector(p))) if custom else weights_at(p) if where=='surface' else {where:1.0} for p in vs]
 rest=[undo_pose(p,w) for p,w in zip(vs,ws)] if neutral else vs
 m=bpy.data.meshes.new(name);m.from_pydata(rest,[],faces);m.update();o=bpy.data.objects.new(name,m);scene.collection.objects.link(o)
 if isinstance(material,list):
  for a in material:m.materials.append(a)
 else:m.materials.append(material)
 for p in m.polygons:p.use_smooth=True;p.material_index=indices[p.index] if indices else 0
 groups={}
 for i,w in enumerate(ws):
  for n,k in w.items():
   if n not in groups:groups[n]=o.vertex_groups.new(name=n)
   groups[n].add([i],k,'REPLACE')
 mod=o.modifiers.new('VK cast skeletal deformation','ARMATURE');mod.object=rig;mod.use_deform_preserve_volume=True;o.parent=rig
 if extras:
  for k,v in extras.items():o[k]=v
 if uvs:
  layer=m.uv_layers.new(name='Tailored cloth grain')
  for l in m.loops:layer.data[l.index].uv=uvs[l.vertex_index]
 return o
def smooth(v):v=max(0,min(1,v));return v*v*(3-2*v)
def torso_weights(p):
 z=p.z
 if z<.89:return {'root':1}
 if z<1.08:
  t=smooth((z-.89)/.19);return {'root':1-t,'spine05':t}
 if z<1.25:
  t=smooth((z-1.08)/.17);return {'spine05':1-t,'spine03':t}
 t=smooth((z-1.25)/.18);return {'spine03':1-t,'spine01':t}
def cape_weights(p):
 x,y,z=p;side='L' if x>=0 else 'R';w=smooth((abs(x)-.105)/.19)*(.80 if z<1.34 else .91);cl=.14*smooth((abs(x)-.075)/.12)*(1-w)
 return {'spine01':max(0,1-w-cl),'upperarm01.'+side:w,'clavicle.'+side:cl}
# Greatcoat fitted with real broad hip and leg clearance, mid-calf hem,
# shaped waist, separate overlap and actual front slit. Cloth UV grain.
coat_rows=[(.34,.281,.210),(.40,.283,.210),(.51,.282,.208),(.64,.279,.204),(.77,.272,.194),(.88,.265,.185),(.97,.251,.178),(1.04,.221,.159),(1.14,.211,.151),(1.24,.218,.157),(1.34,.231,.164),(1.405,.233,.147),(1.452,.169,.122),(1.475,.087,.082)]
def cross(z):return (np.interp(z,[r[0] for r in coat_rows],[r[1] for r in coat_rows]),np.interp(z,[r[0] for r in coat_rows],[r[2] for r in coat_rows]))
vs=[];fs=[];uv=[];n=96
for i,(z,rx,ry) in enumerate(coat_rows):
 for j in range(n+1):
  gap=.018+.145*max(0,(.73-z)/.39);a=gap+(2*pi-2*gap)*j/n;fold=.0018*cos(10*a+z*3)*max(0,(1.16-z)/.73)
  vs.append(((rx+fold)*sin(a),-.017-(ry+fold)*cos(a),z));uv.append((a*rx*7.5,z*7.5))
  if i and j:k=(i-1)*(n+1)+j-1;fs.append((k,k+1,k+n+2,k+n+1))
mesh('Outdoor winter | full-length charcoal greatcoat',vs,fs,wool,custom=torso_weights,neutral=True,uvs=uv)
cp=[];cf=[];cu=[]
for i,z in enumerate(np.linspace(.64,1.43,27)):
 rx,ry=cross(z);width=.021+.008*max(0,(z-1.3)/.12)
 for j in range(7):
  x=-.004+width*(2*j/6-1);cp.append((x,-.017-ry-.008+(x*.8)**2,z));cu.append((j*.035,z*8))
  if i and j:k=(i-1)*7+j-1;cf.append((k,k+1,k+8,k+7))
mesh('Outdoor winter | overlapping button placket',cp,cf,wool,custom=torso_weights,neutral=True,uvs=cu)
# Short elbow-length mantle, open front; real separate shell over arms.
cape_rows=[(1.487,.073,.074),(1.475,.122,.096),(1.466,.206,.129),(1.434,.247,.146),(1.386,.271,.156),(1.325,.295,.168),(1.255,.304,.170),(1.18,.312,.177),(1.13,.314,.180)]
cv=[];cf=[];cu=[];n=100
for i,(z,rx,ry) in enumerate(cape_rows):
 for j in range(n+1):
  t=i/(len(cape_rows)-1);opening=.13+.20*t;a=opening+(2*pi-2*opening)*j/n;ripple=.0032*sin(a*9+1.4*t)*t*t;zz=z+.018*t*cos(a*2)-.007*t*cos(a*5)
  cv.append(((rx+ripple)*sin(a),-.018-(ry+ripple)*cos(a),zz));cu.append((a*rx*7.5,z*7.5))
  if i and j:k=(i-1)*(n+1)+j-1;cf.append((k+n+1,k+n+2,k+1,k))
mesh('Outdoor winter | draped shoulder capelet',cv,cf,wool,custom=cape_weights,neutral=True,uvs=cu)
hem=[(x*1.005,y*1.006,z-.002) for x,y,z in cv[-(n+1):]]
hv=[];hf=[];hu=[]
for i,(x,y,z) in enumerate(hem):
 hv.extend([(x,y,z-.007),(x,y,z+.007)]);hu.extend([(i*.07,0),(i*.07,.1)])
 if i:hf.append((i*2,i*2+1,i*2-1,i*2-2))
mesh('Outdoor winter | sewn cape hem',hv,hf,seam,custom=cape_weights,neutral=True,uvs=hu)
# Wide black turn-down folded collar framing the crimson scarf.
for side in [-1,1]:
 lp=[];lf=[]
 for i,(z,a,b,y) in enumerate([(1.513,.043,.076,-.084),(1.482,.064,.126,-.099),(1.448,.082,.178,-.133),(1.40,.112,.182,-.159),(1.367,.118,.151,-.172)]):
  for j in range(10):
   t=j/9;x=side*(a+(b-a)*t);yy=y-.007*sin(pi*t)+.015*t*t;lp.append((x,yy,z+.006*sin(pi*t)))
   if i and j:k=(i-1)*10+j-1;lf.append((k,k+1,k+11,k+10))
 mesh('Outdoor winter | black turn-down collar '+str(side),lp,[tuple(reversed(f)) for f in lf] if side>0 else lf,black,custom=cape_weights,neutral=True)
def scarf_weights(p):
 t=smooth((p.z-1.47)/.075);return {'spine01':1-t,'neck01':t}
sv=[];sf=[];su=[];n=72
for i,(z,rx,ry) in enumerate([(1.465,.067,.084),(1.485,.079,.088),(1.510,.083,.085),(1.531,.074,.082),(1.548,.064,.074)]):
 for j in range(n):
  a=2*pi*j/n;fold=.0024*cos(3*a+i*2.1);sv.append(((rx+fold)*sin(a),-.037-(ry+fold)*cos(a),z+.005*sin(a+.45)));su.append((a*.7,z*6))
  if i:sf.append(((i-1)*n+j,(i-1)*n+(j+1)%n,i*n+(j+1)%n,i*n+j))
mesh('Outdoor winter | crimson wrapped wool scarf',sv,sf,red,custom=scarf_weights,neutral=True,uvs=su)
sv=[];sf=[]
for i,(z,lo,hi,y) in enumerate([(1.285,-.010,.018,-.176),(1.325,-.028,.026,-.192),(1.375,-.061,.040,-.182),(1.423,-.066,.060,-.151),(1.476,-.071,.071,-.139),(1.522,-.062,.066,-.125)]):
 for j in range(17):
  t=j/16;sv.append((lo+(hi-lo)*t,y-.012-.037*max(0,min(1,(1.53-z)/.06))-.004*cos(t*pi*5+i*.8),z))
  if i and j:k=(i-1)*17+j-1;sf.append((k,k+1,k+18,k+17))
mesh('Outdoor winter | crimson cross-over scarf ends',sv,sf,red,custom=scarf_weights,neutral=True)
def disc(name,center,rx,rz,material,weights):
 x,y,z=center;vs=[center]+[(x+rx*cos(2*pi*i/32),y-.002,z+rz*sin(2*pi*i/32)) for i in range(32)]
 return mesh(name,vs,[(0,i+1,(i+1)%32+1) for i in range(32)],material,custom=weights,neutral=True)
disc('Outdoor winter | gold oval name badge',(.130,-.187,1.31),.032,.018,gold,cape_weights)
disc('Outdoor winter | name badge inner enamel',(.130,-.192,1.31),.026,.014,goldlight,cape_weights)
disc('Outdoor winter | gold park insignia backplate',(-.131,-.186,1.31),.024,.022,gold,cape_weights)
cx=-.131;cy=-.192;cz=1.31;star=[(cx,cy,cz)]+[(cx+(.017 if i%2==0 else .008)*sin(2*pi*i/10),cy-.003,cz+(.017 if i%2==0 else .008)*cos(2*pi*i/10)) for i in range(10)]
mesh('Outdoor winter | gold embossed park star',star,[(0,i+1,(i+1)%10+1) for i in range(10)],goldlight,custom=cape_weights,neutral=True)
for z in [1.252,1.14,1.025,.91,.795,.682]:
 rx,ry=cross(z);disc('Outdoor winter | black wool button '+str(z),(.011,-.032-ry,z),.011,.011,buttons,torso_weights)
for side in [-1,1]:
 vs=[];fs=[]
 for i,(x,z) in enumerate([(side*.105,1.045),(side*.138,1.01),(side*.153,.95),(side*.158,.90)]):
  rx,ry=cross(z);yy=-.017-ry*math.sqrt(max(.2,1-(x/rx)**2))-.012;vs.extend([(x-.009,yy,z),(x+.009,yy,z)])
  if i:fs.append((2*i-2,2*i-1,2*i+1,2*i))
 mesh('Outdoor winter | black angled welt pocket '+str(side),vs,fs,black,custom=torso_weights,neutral=True)
readz=1.015;readerx=.145;rx,ry=cross(readz);ready=-.017-ry*math.sqrt(1-(readerx/rx)**2)-.010
disc('OptionalReader | discreet scanner on coat',(readerx,ready,readz),.023,.039,black,torso_weights)
disc('OptionalReader | scanner face',(readerx,ready-.006,readz+.010),.014,.018,goldlight,torso_weights)
# Reuse actual indoor source hair/accessory authoring, skin atlas and exporter.
rig.animation_data.action=None
for b in rig.pose.bones:b.rotation_quaternion=(1,0,0,0);b.location=(0,0,0)
scene.frame_set(1);bpy.context.view_layer.update()
hair_code=parent_source.split('# Original tapered low bun')[1].split('# Use existing packed skin/hair textures')[0]
exec(compile('# Original tapered low bun'+hair_code,str(ROOT/'build_cast.py'),'exec'))
exp='# Use existing packed skin/hair textures'+parent_source.split('# Use existing packed skin/hair textures')[1]
exp=exp.replace("('female-staff.glb' if female else 'male-staff.glb')","('female-outdoor-staff.glb' if female else 'male-outdoor-staff.glb')")
exec(compile(exp,str(ROOT/'build_cast.py'),'exec'))
