"""Fast actual portrait iteration using the same head, neck, collar, rig,
material palette, contact bake and normal maps as the full guest. No imagegen.
The rest of the sample outfit is deliberately omitted from this sculpt check.
"""
import bpy,sys,time
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from author import parse,reset,render,stats
from geometry import Author
from body import Body
from head import Portrait
args=parse();out=Path(args.out);out.mkdir(parents=True,exist_ok=True)
for gender in (['male','female'] if args.gender=='both' else [args.gender]):
 reset();a=Author(gender,args.lod);body=Body(a);body.make_rig();body.torso();Portrait(a,body.head_z).head();a.combine();a.optimize();a.palette(body.head_z);a.combine_physical();a.bake_contact_tones();a.runtime_fabric();a.runtime_hair(body.head_z);a.runtime_skin(body.head_z)
 for mesh in a.meshes:mesh.data.validate(verbose=False,clean_customdata=False);mesh.data.update()
 print('PORTRAIT SCULPT ACTUAL',gender,stats(a),flush=True);stem=out/(gender+'-'+args.lod);bpy.ops.wm.save_as_mainfile(filepath=str(stem)+'-portrait.blend',compress=True);render(a,args,stem)
