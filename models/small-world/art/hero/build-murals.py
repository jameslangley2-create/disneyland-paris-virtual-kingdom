"""Re-encode the project's already-owned original panoramic masters.
Run with the atlas source directory from native branch
small-world-scenic-art-sources, exact a4453d40d0a6d01672e786cdc8dca4d2b09128d7.
No external input, no AI regeneration, no source art replacement.
"""
from pathlib import Path
from PIL import Image
import hashlib, json, sys
source=Path(sys.argv[1]); output=Path(__file__).parent
atlases=[
    ("atlas-europe-asia-africa.png", [(0,241,"europe"),(242,481,"asia"),(483,724,"africa")]),
    ("atlas-americas-oceania.png", [(0,294,"latin-america"),(295,589,"north-america"),(591,887,"oceania")]),
    ("atlas-welcome-finale.png", [(0,360,"welcome"),(362,724,"finale")])
]
manifest={}
for source_name,rows in atlases:
    im=Image.open(source/source_name).convert("RGB")
    for y0,y1,key in rows:
        crop=im.crop((0,y0,im.width,y1))
        row={"source":source_name,"source_sha256":hashlib.sha256((source/source_name).read_bytes()).hexdigest(),"crop":[0,y0,im.width,y1],"source_aspect":round(crop.width/crop.height,5),"variants":{}}
        for name,width,height,quality in [('compact',1536,256,86),('desktop',2048,256,92)]:
            path=output/f"{key}-{name}.webp"
            crop.resize((width,height),Image.Resampling.LANCZOS).save(path,"WEBP",quality=quality,method=6)
            row["variants"][name]={"filename":path.name,"width":width,"height":height,"bytes":path.stat().st_size,"sha256":hashlib.sha256(path.read_bytes()).hexdigest()}
        manifest[key]=row
(output/"provenance.json").write_text(json.dumps({"source_commit":"a4453d40d0a6d01672e786cdc8dca4d2b09128d7","notes":"Original stage panorama rows; no aspect distortion on screen: UV crops recover the source row aspect per side wall.","murals":manifest},indent=2)+"\n")
