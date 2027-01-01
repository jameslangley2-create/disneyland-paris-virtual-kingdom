"""Compose unaltered, matched WebGL images for human review. No concept art."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import argparse
p=argparse.ArgumentParser();p.add_argument('before',type=Path);p.add_argument('after',type=Path);p.add_argument('output',type=Path);p.add_argument('--mode',choices=['compact','desktop'],default='compact');a=p.parse_args();a.output.mkdir(parents=True,exist_ok=True)
regular='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
labels={'arrival':'Castle courtyard arrival','carousel':'Lancelot promenade','snow-white':'Snow White approach','promenade':'Small World promenade','boutique':'Sir Mickey’s Boutique approach','royal-gardens':'Royal rose gardens','small-world-seam':'Continuous Small World district seam','north-cottage':'New rose gardens on former portal pocket'}
for name,label in labels.items():
    fn=f'court-gardens-{a.mode}-{name}.png';old=a.before/fn;new=a.after/fn
    if not old.is_file() or not new.is_file():continue
    x=Image.open(old).convert('RGB');y=Image.open(new).convert('RGB');assert x.size==y.size,(old,new,x.size,y.size)
    W,H=x.size;gap=14;top=92;bg=(17,27,42);out=Image.new('RGB',(W*2+gap*3,H+top+gap),bg);d=ImageDraw.Draw(out)
    f=ImageFont.truetype(bold,24 if a.mode=='compact' else 40);s=ImageFont.truetype(regular,16 if a.mode=='compact' else 28)
    d.text((gap,12),label,font=f,fill='#f2dfb6');d.text((gap,top-32),'BEFORE · BUILD 0053',font=s,fill='#d6cfbd');d.text((W+gap*2,top-32),'AFTER · ROYAL GARDENS',font=s,fill='#d6cfbd')
    out.paste(x,(gap,top));out.paste(y,(W+gap*2,top));out.save(a.output/f'Fantasyland-{a.mode}-{name}-Before-and-After.png')
