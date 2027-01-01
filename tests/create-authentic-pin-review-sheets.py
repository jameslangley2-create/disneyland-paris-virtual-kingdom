#!/usr/bin/env python3
"""Lay out crops of the actual captured production Pinbook UI side by side.
The screenshot pixels are not regenerated or recolored. Full originals remain
in the before/after directories and accompanying archive.
"""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import json,sys,textwrap
capture=Path(sys.argv[1]);dest=Path(sys.argv[2]);label=sys.argv[3] if len(sys.argv)>3 else 'Actual mobile Pinbook'
dest.mkdir(parents=True,exist_ok=True)
p=Path(__file__).resolve().parents[1]/'models/pins/authentic-reference/provenance.json';prov=json.loads(p.read_text());groups=[
['castle-holiday-pin','disneyland-hotel-pin','castle-pin','gifts-pin','mouse-icon-pin'],
['fireworks-pin','halloween-pin','fireworks-treasure-pin','castle-fireworks-game-pin','character-master-pin'],
['esmeralda-pin','fireworks-bronze-medal','fireworks-silver-medal','fireworks-gold-medal','fireworks-champion-pin'],
['disney-co-toy-pin','candy-palace-pin','caseys-hotdog-pin','storybook-store-pin','cafe-pin'],
['arcade-pin','bakery-pin','main-street-usa-pin','winter-pin','alpha-tester-pin']]
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';title=ImageFont.truetype(bold,31);sub=ImageFont.truetype(bold,19);body=ImageFont.truetype(font,17);small=ImageFont.truetype(font,15)
W=1120;ROW=265;H=130+5*ROW+42
for n,ids in enumerate(groups,1):
 im=Image.new('RGB',(W,H),'#0b172a');d=ImageDraw.Draw(im);d.text((20,12),'VIRTUAL KINGDOM · PINBOOK REVIEW',fill='#f5d58c',font=title);d.text((20,55),label+' · synthetic collection',font=body,fill='#c6d7e6');d.text((20,93),'LIVE 0048',font=sub,fill='#a9c0d9');d.text((360,93),'STAGED REVIEW',font=sub,fill='#a9c0d9');d.text((700,93),'REFERENCE / STATUS',font=sub,fill='#a9c0d9');
 for j,id in enumerate(ids):
  y=124+j*ROW;d.rounded_rectangle((8,y,W-8,y+ROW-8),radius=13,fill='#122540',outline='#9e7b45',width=1)
  for i,side in enumerate(['before','after']):
   shot=Image.open(capture/side/(id+'-detail.png')).convert('RGB');crop=shot.crop((0,0,shot.width,min(251,shot.height)));crop.thumbnail((322,243),Image.Resampling.LANCZOS);im.paste(crop,(20+i*340,y+7))
  r=prov.get(id);x=705;ty=y+19;status='REPLACED ART ONLY' if r else 'UNCHANGED — ORIGINAL ART';d.text((x,ty),status,font=sub,fill='#9ee5cf' if r else '#f0cf87');ty+=35
  if r:
   for line in textwrap.wrap(r['name'],width=32):d.text((x,ty),line,font=sub,fill='#ffe0a0');ty+=23
   ty+=8
   for line in textwrap.wrap(r['series'],width=35):d.text((x,ty),line,font=body,fill='#cad8e5');ty+=21
   ty+=6
   for line in textwrap.wrap(r['relationship'],width=36):d.text((x,ty),line,font=small,fill='#9bb4cb');ty+=18
  else:
   for line in textwrap.wrap('Main Street group preserved' if id!='alpha-tester-pin' else 'Original Alpha Tester founding badge preserved',width=34):d.text((x,ty),line,font=body,fill='#ced9e4');ty+=22
 d.text((20,H-30),'Same game IDs, prices, ownership, shop and reward rules. Actual captured mobile card/details above.',fill='#a5bed5',font=small);d.text((W-95,H-30),f'{n} / 5',fill='#f5d58c',font=sub);im.save(dest/f'VK-Pinbook-Comparison-{n}.png')
