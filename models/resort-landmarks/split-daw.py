"""Extract exact DAW meshes from the original combined GLB, omitting Village.
No position/index data is modified; this is a reversible source asset split.
Run with python models/resort-landmarks/split-daw.py.
"""
import json, struct
from pathlib import Path
folder = Path(__file__).parent
source = (folder / 'landmarks.glb').read_bytes()
magic, version, length = struct.unpack_from('<III', source)
n, kind = struct.unpack_from('<II', source, 12)
assert magic == 0x46546c67 and version == 2 and length == len(source) and kind == 0x4e4f534a
doc = json.loads(source[20:20+n])
size, kind = struct.unpack_from('<II', source, 20+n)
assert kind == 0x004e4942
binary = source[28+n:28+n+size]
out = bytearray()
mesh_ids = [i for i, mesh in enumerate(doc['meshes']) if mesh['name'].startswith('daw-')]
meshes, accessors, views, nodes = [], [], [], []
def copy_accessor(old_id):
    accessor = dict(doc['accessors'][old_id])
    view = dict(doc['bufferViews'][accessor['bufferView']])
    offset = view.get('byteOffset', 0)
    out.extend(b'\0' * (-len(out) % 4))
    view['byteOffset'] = len(out)
    out.extend(binary[offset:offset+view['byteLength']])
    accessor['bufferView'] = len(views)
    views.append(view)
    accessors.append(accessor)
    return len(accessors)-1
for old in mesh_ids:
    mesh = doc['meshes'][old]
    primitive = mesh['primitives'][0]
    primitive['attributes'] = {k:copy_accessor(v) for k,v in primitive['attributes'].items()}
    primitive['indices'] = copy_accessor(primitive['indices'])
    nodes.append({'mesh':len(meshes),'name':mesh['name']})
    meshes.append(mesh)
out.extend(b'\0' * (-len(out) % 4))
doc.update(meshes=meshes, nodes=nodes, accessors=accessors, bufferViews=views, buffers=[{'byteLength':len(out)}], scenes=[{'name':'Scene','nodes':list(range(len(nodes)))}])
encoded = json.dumps(doc,separators=(',',':')).encode()
encoded += b' ' * (-len(encoded)%4)
data = struct.pack('<III',magic,version,28+len(encoded)+len(out)) + struct.pack('<II',len(encoded),0x4e4f534a)+encoded+struct.pack('<II',len(out),0x004e4942)+out
(folder/'landmarks-daw.glb').write_bytes(data)
print(f'{len(source):,} → {len(data):,} bytes, {len(meshes)} DAW meshes; {len(source)-len(data):,} bytes omitted')
