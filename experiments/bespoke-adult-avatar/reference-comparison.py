"""Private visual comparison of user-provided reference and exact rendered mesh.
The original reference is not altered except resize; actual images are cropped
only for matching portrait scale. Never fetch a reference from the internet.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps
assets=Path(sys.argv[1]);refs=Path(sys.argv[2]);out=Path(sys.argv[3]);out.mkdir(parents=True,exist_ok=True);fontroot=Path('/usr/share/fonts/truetype/dejavu');f=lambda n,s:ImageFont.truetype(str(fontroot/n),s)
for gender,fn in [('male','1000124456.jpg'),('female','1000124457.jpg')]:
 ref=Image.open(refs/fn).convert('RGB');ref=ImageOps.contain(ref,(1280,720),Image.Resampling.LANCZOS);W=1280;row=720;top=92;mid=54;bottom=53;canvas=Image.new('RGB',(W+40,top+row+mid+row+bottom),'#F2EFE9');d=ImageDraw.Draw(canvas);d.text((20,14),'VIRTUAL KINGDOM  /  DESIGN COMPARISON',font=f('DejaVuSans.ttf',20),fill='#957547');d.text((20,45),f'{gender.title()} guest • reference and actual authored model',font=f('DejaVuSans-Bold.ttf',28),fill='#23303B');canvas.paste(ref,(20,top));d.text((20,top+row+9),'YOUR SUPPLIED CONCEPT REFERENCE  ↑     ACTUAL 3D PROTOTYPE RENDERS  ↓',font=f('DejaVuSans-Bold.ttf',21),fill='#23303B')
 for i,v in enumerate(['front','side','rear','threequarter']):
  im=Image.open(assets/f'{gender}-desktop-{v}.png').convert('RGB');w,h=im.size;cw=round(w*.54);im=im.crop(((w-cw)//2,0,(w+cw)//2,h));im=ImageOps.contain(im,(320,row),Image.Resampling.LANCZOS);canvas.paste(im,(20+320*i+(320-im.width)//2,top+row+mid+(row-im.height)//2));d.text((20+320*i+160,top+row+mid+row+5),v.replace('threequarter','3/4').upper(),font=f('DejaVuSans-Bold.ttf',20),fill='#23303B',anchor='mt')
 d.text((20,canvas.height-9),'Private design review • original geometry shown below • no generated concept substitution',font=f('DejaVuSans.ttf',16),fill='#69717A',anchor='ls');canvas.save(out/f'VK-{gender.title()}-Reference-Comparison.png',optimize=True)
