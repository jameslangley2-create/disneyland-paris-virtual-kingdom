"""Crop the paired frontal eye textures from the official CC0 system eye maps."""
from pathlib import Path
import argparse
from PIL import Image
import numpy as np
p=argparse.ArgumentParser(description=__doc__);p.add_argument("assets",type=Path);p.add_argument("--out",type=Path,default=Path(__file__).parent);a=p.parse_args()
for color,source in [("hazel","brownlight"),("brown","brown"),("blue","blue"),("green","green"),("grey","grey")]:
 im=Image.open(a.assets/(source+"_eye.png")).convert("RGB")
 atlas=Image.new("RGB",(512,256))
 for i,(x,y) in enumerate([(296,725),(723,303)]):
  radius=290;patch=im.crop((x-radius,y-radius,x+radius,y+radius)).resize((256,256),Image.Resampling.LANCZOS)
  rgb=np.asarray(patch,dtype=np.float32)/255
  # Moderate brightening for the existing game lighting, keeping the pupil
  # black and the original iris fibres/scleral veins intact.
  luminance=np.sum(rgb*np.array([.2126,.7152,.0722]),axis=2,keepdims=True)
  rgb=.88*rgb+.12*luminance
  if color=="brown":
   yy,xx=np.mgrid[-1:1:256j,-1:1:256j];iris=np.exp(-((np.hypot(xx,yy)/.40)**8))
   rgb[:,:,0]*=1-.34*iris;rgb[:,:,1]*=1+.07*iris
  out=np.uint8(np.clip(rgb*1.14,0,1)*255)
  atlas.paste(Image.fromarray(out,"RGB"),(256*i,0))
 atlas.save(a.out/f"eye-{color}.webp",quality=91,method=6)
