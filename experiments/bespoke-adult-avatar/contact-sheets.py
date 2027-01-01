"""Lay out exact rendered images; no editing of the model pixels except resize."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps
import sys
root=Path(sys.argv[1]);out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
fontroot=Path('/usr/share/fonts/truetype/dejavu')
font=lambda name,size:ImageFont.truetype(str(fontroot/name),size)
title=font('DejaVuSans-Bold.ttf',32);subtitle=font('DejaVuSans.ttf',21);label=font('DejaVuSans-Bold.ttf',23);small=font('DejaVuSans.ttf',18)
BG='#F2EFE9';INK='#23303B';GOLD='#957547';MUTED='#69717A'
def sheet(items,name,heading,caption,w=570,h=673):
    pad=24;gap=14;top=100;bt=58;W=pad*2+len(items)*w+(len(items)-1)*gap;H=top+h+bt
    img=Image.new('RGB',(W,H),BG);d=ImageDraw.Draw(img)
    d.text((pad,16),'VIRTUAL KINGDOM  /  CHARACTER WORKSHOP',font=subtitle,fill=GOLD)
    d.text((pad,48),heading,font=title,fill=INK)
    for i,(p,txt) in enumerate(items):
        im=Image.open(p).convert('RGB');im=ImageOps.contain(im,(w,h),Image.Resampling.LANCZOS);x=pad+i*(w+gap);y=top+(h-im.height)//2;img.paste(im,(x+(w-im.width)//2,y));d.rectangle((x,top,x+w-1,top+h-1),outline='#D7D1C5',width=1);d.text((x+w//2,top+h+8),txt,font=label,fill=INK,anchor='mt')
    d.text((pad,H-21),caption,font=small,fill=MUTED,anchor='ls')
    img.save(out/name,optimize=True)
for gender in ['male','female']:
    items=[(root/f'{gender}-desktop-{v}.png',l) for v,l in [('front','FRONT'),('side','SIDE'),('rear','BACK'),('threequarter','THREE-QUARTER')]]
    sheet(items,f'VK-Bespoke-{gender.title()}-Turnaround.png',f'{gender.title()} guest • original rigged 3D sculpt','Actual Blender geometry and materials · private design review · not live')
items=[(root/f'{g}-desktop-{v}.png',f'{g.upper()} · {l}') for g in ['male','female'] for v,l in [('head-front','FRONT'),('head-side','PROFILE')]]
if all(p.exists() for p,_ in items):sheet(items,'VK-Bespoke-Portraits.png','Sculpted portraits • actual close-up views','Actual Blender model renders · no concept-image substitution · private development prototype',w=540,h=637)
