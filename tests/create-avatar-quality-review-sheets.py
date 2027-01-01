#!/usr/bin/env python3
"""Lay out actual matched game screenshots. This is not a generated model
or mockup: only already-captured PNG pixels are cropped and arranged.
Usage: python create-avatar-quality-review-sheets.py BEFORE AFTER OUT
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import sys
before,after,out=map(Path,sys.argv[1:4]);out.mkdir(parents=True,exist_ok=True)
NAVY='#101c31';PANEL='#172b46';GOLD='#ffda8b';TEXT='#e0e9f1';MUTED='#9fb3ca';BORDER='#b48e4a'
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
F=lambda n,b=False:ImageFont.truetype(bold if b else font,n)
def header(im,title,sub):
 d=ImageDraw.Draw(im);d.text((18,14),'VIRTUAL KINGDOM · CHARACTER QUALITY REVIEW',font=F(20,True),fill=GOLD);d.text((18,44),title,font=F(24,True),fill=TEXT);d.text((18,78),sub,font=F(12),fill=MUTED);return d
def canvas(path):return Image.open(path).convert('RGB')
def full_ui(name,title,sub):
 a,b=canvas(before/name),canvas(after/name);W=a.width+b.width+42;H=max(a.height,b.height)+153;im=Image.new('RGB',(W,H),NAVY);d=header(im,title,sub)
 d.text((18,105),'LIVE BUILD 0050',font=F(14,True),fill=MUTED);d.text((a.width+28,105),'STAGED CHARACTER REFRESH',font=F(14,True),fill=GOLD);im.paste(a,(18,127));im.paste(b,(a.width+28,127));d.text((18,H-20),'Actual 390×844 mobile creator screenshots · Synthetic local QA guest · Not published',font=F(11),fill=MUTED);return im
def pairs(names,title,sub):
 a0=canvas(before/(names[0][0]+'-canvas.png'));w,h=a0.size;W=2*w+44;H=137+len(names)*(h+37)+26;im=Image.new('RGB',(W,H),NAVY);d=header(im,title,sub);d.text((14,109),'LIVE BUILD 0050',font=F(14,True),fill=MUTED);d.text((w+28,109),'STAGED CHARACTER REFRESH',font=F(14,True),fill=GOLD)
 for i,(name,label) in enumerate(names):
  y=135+i*(h+37);d.rounded_rectangle((7,y-1,W-7,y+h+31),radius=10,fill=PANEL,outline=BORDER,width=1)
  im.paste(canvas(before/(name+'-canvas.png')),(14,y+3));im.paste(canvas(after/(name+'-canvas.png')),(w+28,y+3));d.text((17,y+h+8),label,font=F(13,True),fill=TEXT)
 d.text((14,H-22),'Matched real game camera; only the implemented avatar model, materials and sampling differ.',font=F(11),fill=MUTED);return im
full_ui('face-oval.png','One simpler character creator','One complete Face preset; removed six independent selectors and empty Features tab.').save(out/'VK-Avatar-Creator-Before-After.png')
full_ui('features.png','Remaining options stay accessible','Eye colour and facial hair remain; no redundant Features screen after the refresh.').save(out/'VK-Avatar-Options-Before-After.png')
rows=[('face-oval','Classic · male · classic hair · Ivory'),('face-round','Soft · female · curly bob · Warm beige'),('face-angular','Heroic · male · side part · Deep brown'),('face-heart','Heart · female · layered waves · Porcelain'),('face-adventurer','Adventurer · male · curly hair · Espresso'),('face-charming','Charming · female · long curls · Caramel')]
for i in range(3):pairs(rows[i*2:i*2+2],f'Matched complete portraits {i+1} of 3','Actual in-game model previews at the same portrait camera and selected appearance.').save(out/f'VK-Avatar-Model-Before-After-{i+1}.png')
pairs([('profile-oval','Classic · swept hair profile'),('profile-heart','Heart · layered waves side silhouette'),('profile-charming','Charming · connected long curls')],'Sculpted hairstyle profile comparison','Actual same-camera side views reveal the reworked swept crown and connected curls.').save(out/'VK-Avatar-Hair-Profile-Before-After.png')
pairs([('body-oval','Classic · full body, Varsity kit'),('body-charming','Charming · full body, same wardrobe')],'Garment fit and body proportion','Existing rig and clothing IDs remain; body and cloth finish refined.').save(out/'VK-Avatar-Body-Before-After.png')
faces=['oval','round','angular','heart','adventurer','charming'];labels=['Classic','Soft','Heroic','Heart','Adventurer','Charming'];w,h=358,280;W=2*w+36;H=123+3*(h+39)+30;im=Image.new('RGB',(W,H),NAVY);d=header(im,'Six distinct complete face presets','Same gender, hair, eye colour, complexion and build; only the Face selection changes.')
for i,(f,l) in enumerate(zip(faces,labels)):
 x=12+(i%2)*(w+12);y=119+(i//2)*(h+39);d.rounded_rectangle((x-4,y-3,x+w+4,y+h+31),radius=8,fill=PANEL,outline=BORDER);crop=canvas(after/f'neutral-{f}.png').crop((16,70,374,350));im.paste(crop,(x,y));d.text((x+5,y+h+8),l,font=F(16,True),fill=GOLD)
d.text((12,H-23),'Actual staged mobile game screenshots · No generated portrait assets or synthetic redraws.',font=F(11),fill=MUTED);im.save(out/'VK-Avatar-Six-Complete-Face-Presets.png')
