"""Render new angles from an already-authored Blender model without rebuilding."""
import sys
from pathlib import Path
from types import SimpleNamespace
sys.path.insert(0,str(Path(__file__).parent))
from author import parse, render
args=parse()
# Blender's loaded rig is kept in rest pose/unchanged material geometry.
for gender in (['male','female'] if args.gender=='both' else [args.gender]):
    for lod in (['desktop','mobile'] if args.lod=='both' else [args.lod]):
        render(SimpleNamespace(gender=gender),args,Path(args.out)/(gender+'-'+lod))
