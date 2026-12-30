"""Download only the CC0 asset inputs pinned in the local manifest."""
from pathlib import Path
import json, hashlib, urllib.request
root=Path(__file__).resolve().parent
m=json.loads((root/"source-manifest.json").read_text())
dest=root/"source";dest.mkdir(exist_ok=True)
base="https://raw.githubusercontent.com/makehumancommunity/makehuman/"+m["revision"]+"/"
for name,path in m["files"].items():
    p=dest/name
    if not p.exists():
        with urllib.request.urlopen(base+path,timeout=45) as r:
            p.write_bytes(r.read())
    actual=hashlib.sha256(p.read_bytes()).hexdigest()
    if actual!=m["sha256"][name]:raise RuntimeError(f"Checksum mismatch: {name}")
    print(name,actual)
