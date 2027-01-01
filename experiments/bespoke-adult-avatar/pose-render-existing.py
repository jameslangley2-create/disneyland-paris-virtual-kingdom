"""Render an exact exported NLA animation frame from a stored authored rig."""
import bpy,sys,argparse
from pathlib import Path
from types import SimpleNamespace
sys.path.insert(0,str(Path(__file__).parent))
from author import render
p=argparse.ArgumentParser();p.add_argument('--out',required=True);p.add_argument('--gender',required=True,choices=['male','female']);p.add_argument('--clip',required=True,choices=['Idle','Walk','Wave']);p.add_argument('--frame',type=int,default=31);p.add_argument('--samples',type=int,default=36);p.add_argument('--resolution',type=int,default=640);p.add_argument('--threads',type=int,default=2);p.add_argument('--render',default='threequarter');p.add_argument('--engine',default='cycles');args=p.parse_args(sys.argv[sys.argv.index('--')+1:]);rig=next(o for o in bpy.data.objects if o.type=='ARMATURE');matched=False
for tr in rig.animation_data.nla_tracks:
    tr.mute=not tr.name.endswith(args.clip);matched|=not tr.mute
assert matched;bpy.context.scene.frame_set(args.frame);bpy.context.view_layer.update();render(SimpleNamespace(gender=args.gender),args,Path(args.out))
