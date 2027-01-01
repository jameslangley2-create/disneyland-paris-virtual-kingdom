"""Original technical figure-eight course fixture, no attraction/game data.
GLB positions are glTF RH; VK route JSON is Babylon LH. A crossing has
10m vertical separation, road has actual transverse bank and slope.
"""
import math,struct,json,hashlib,pathlib
TAU=2*math.pi;N=320;W=8.8;HERE=pathlib.Path(__file__).resolve().parent
def point(t):return (54*math.sin(t),6+5*math.cos(t),37*math.sin(2*t))
def frame(t):
 x,y,z=point(t);dx=54*math.cos(t);dz=74*math.cos(2*t);yaw=math.atan2(dx,dz)
 bank=.13*math.sin(2*t)+.045*math.sin(3*t)
 return x,y,z,yaw,bank
def p(t,l=0,h=0):
 x,y,z,a,b=frame(t);return (x+math.cos(a)*l,y+math.tan(b)*l+h,z-math.sin(a)*l)
# Rotate start away from crossover and maintain exact paired route/mesh.
ts=[math.pi/4+TAU*i/N for i in range(N)]
points=[p(t) for t in ts]
arc=[0.]
for i in range(N):arc.append(arc[-1]+math.dist(points[i],points[(i+1)%N]))
frac=lambda i:arc[i]/arc[-1]
gate_indices=[0,72,160,235]
boost_indices=[(44,-2.2),(210,2.2)]
buf=bytearray();views=[];access=[];meshes=[];nodes=[];materials=[]
def addview(raw,target):
 while len(buf)%4:buf.append(0)
 a=len(buf);buf.extend(raw);views.append({'buffer':0,'byteOffset':a,'byteLength':len(raw),'target':target});return len(views)-1
def addmesh(name,verts,tri,color):
 # Inverse of Babylon's default GLTF LH conversion is x mirror. Flip
 # winding so top normals remain upward in the RH glTF file.
 xyz=[(-x,y,z) for x,y,z in verts];idx=[v for i in range(0,len(tri),3) for v in (tri[i],tri[i+2],tri[i+1])]
 # calculate normals in glTF coordinates
 ns=[[0.,0.,0.] for _ in xyz]
 for i in range(0,len(idx),3):
  a,b,c=[xyz[idx[i+j]] for j in range(3)];u=[b[j]-a[j] for j in range(3)];v=[c[j]-a[j] for j in range(3)];cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
  for j in range(3):
   for k in range(3):ns[idx[i+j]][k]+=cross[k]
 norm=[(x/math.sqrt(x*x+y*y+z*z),y/math.sqrt(x*x+y*y+z*z),z/math.sqrt(x*x+y*y+z*z)) if x*x+y*y+z*z>1e-12 else (0,1,0) for x,y,z in ns]
 for values,kind,size,target in [(xyz,'VEC3',5126,34962),(norm,'VEC3',5126,34962),(idx,'SCALAR',5125,34963)]:
  flat=[v for a in values for v in a] if kind=='VEC3' else values;raw=struct.pack('<'+('f' if size==5126 else 'I')*len(flat),*flat);view=addview(raw,target);acc={'bufferView':view,'componentType':size,'count':len(values),'type':kind}
  if values is xyz:acc.update(min=[min(q[k] for q in xyz) for k in range(3)],max=[max(q[k] for q in xyz) for k in range(3)])
  access.append(acc)
 ma=len(materials);materials.append({'name':name,'pbrMetallicRoughness':{'baseColorFactor':[*color,1],'metallicFactor':0,'roughnessFactor':.91},'doubleSided':True})
 meshes.append({'name':name,'primitives':[{'attributes':{'POSITION':len(access)-3,'NORMAL':len(access)-2},'indices':len(access)-1,'material':ma}]});nodes.append({'name':name,'mesh':len(meshes)-1})
def ribbon(name,lo,hi,h,color,inds=None):
 ix=range(N+1) if inds is None else inds;verts=[];tri=[]
 for k in ix:
  t=ts[k%N];verts.extend([p(t,lo,h),p(t,hi,h)])
  if len(verts)>2:
   a=len(verts)-4;tri.extend([a,a+1,a+2,a+1,a+3,a+2])
 addmesh(name,verts,tri,color)
# Actual collision surface, not decorative copies, exact full width.
ribbon('VK_ROAD',-W/2,W/2,0,(.36,.40,.43))
ribbon('VK_EDGE_LEFT',-W/2-.28,-W/2+.02,.04,(.92,.48,.08))
ribbon('VK_EDGE_RIGHT',W/2-.02,W/2+.28,.04,(.92,.48,.08))
# Technical lane center and color-coded gates; separate unreviewed meshes.
for k in range(0,N,9):ribbon('lane-mark-%03d'%k,-.07,.07,.025,(.94,.91,.68),range(k,k+4))
for i,k in enumerate(gate_indices):
 ribbon('gate-%d'%i,-W/2,W/2,.028,[(.93,.93,.89),(.12,.75,.9),(.15,.88,.47),(.84,.44,.92)][i],range(k,k+2))
for i,(k,lane) in enumerate(boost_indices):
 ribbon('BOOST_RAIL_%d'%i,lane-1.07,lane+1.07,.032,(.97,.59,.045),range(k-2,k+3))
 ribbon('BOOST_RAIL_CENTRE_%d'%i,lane-.10,lane+.10,.038,(1,.93,.44),range(k-2,k+3))
# Road is elevated at the true crossing; underside strips and piers are
# outside the validated route surfaces. Build original simple tunnel shell.
verts=[];tri=[];start=47;end=73;n=14
for k in range(start,end+1):
 t=ts[k%N]
 for j in range(n+1):
  a=math.pi-j*math.pi/n;verts.append(p(t,5.3*math.cos(a),2.5+4.7*math.sin(a)))
 if k>start:
  for j in range(n):
   a=(k-start-1)*(n+1)+j;tri.extend([a,a+1,a+n+1,a+1,a+n+2,a+n+1])
addmesh('VK_TUNNEL_SHELL',verts,tri,(.35,.36,.4))
# Ground below lower track, plus short upper crossing support ribbons.
addmesh('GROUND',[(-88,-1.0,-60),(88,-1,-60),(88,-1,60),(-88,-1,60)],[0,1,2,0,2,3],(.27,.31,.29))
# Bridge under-deck, gated by actual elevation high crossing around t=0.
# With start pi/4, crossing occurs around fraction .875. No geometry in lower path.
ribbon('BRIDGE_UNDERSIDE',-W/2,W/2,-.45,(.38,.23,.12),range(265,296))
# Light isolated support structure via boxes outside route. 
def box(name,x,y,z,w,h,d,c):
 a=[(x+sx*w/2,y+sy*h/2,z+sz*d/2) for sy in [-1,1] for sz in [-1,1] for sx in [-1,1]]
 idx=[0,1,3,0,3,2,4,6,7,4,7,5,0,4,5,0,5,1,2,3,7,2,7,6,0,2,6,0,6,4,1,5,7,1,7,3];addmesh(name,a,idx,c)
# Mark telemetry stations off the road only; no replica scenery.
for i,(x,z) in enumerate([(-70,-45),(70,45),(-70,45),(70,-45)]):
 box('reference-tower-%d'%i,x,3.5,z,2,9,2,(.24,.55,.62))
while len(buf)%4:buf.append(0)
doc={'asset':{'version':'2.0','generator':'VK original calibration fixture'},'scene':0,'scenes':[{'nodes':list(range(len(nodes)))}],'nodes':nodes,'meshes':meshes,'materials':materials,'buffers':[{'byteLength':len(buf)}],'bufferViews':views,'accessors':access}
j=json.dumps(doc,separators=(',',':')).encode()
while len(j)%4:j+=b' '
data=struct.pack('<4sII',b'glTF',2,12+8+len(j)+8+len(buf))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(buf),b'BIN\0')+buf
(HERE/'course.glb').write_bytes(data)
manifest={'schema':'vk-race-course-v1','id':'synthetic-calibration','name':'Original calibration course','cyclic':True,'points':points,'width':W,'originIndex':0,'reverse':False,'laps':3,'checkpoints':[frac(k) for k in gate_indices[1:]]+[1],'boosts':[{'fraction':frac(k),'lane':lane} for k,lane in boost_indices],'sections':[{'name':'Start / banked bend','start':0,'end':frac(47)},{'name':'Tunnel clearance','start':frac(47),'end':frac(73)},{'name':'Lower crossing','start':frac(73),'end':frac(160)},{'name':'Gradient and bank','start':frac(160),'end':frac(265)},{'name':'Upper bridge','start':frac(265),'end':frac(296)},{'name':'Final bend','start':frac(296),'end':1}],'roadNodes':['VK_ROAD'],'glbSha256':hashlib.sha256(data).hexdigest(),'provenance':{'synthetic':True,'description':'Original technical fixture, no commercial game data','coordinateFrame':'Babylon LH metres, glTF import mirrored X'}}
(HERE/'route.json').write_text(json.dumps(manifest,separators=(',',':')))
print('Original synthetic fixture',len(data),'bytes',len(points),'route samples',manifest['glbSha256'])
