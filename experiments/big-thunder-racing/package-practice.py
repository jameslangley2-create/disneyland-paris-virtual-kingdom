#!/usr/bin/env python3
"""Create local private static rehearsal bundles without deployment or account data.
The authorized soundtrack is included ONLY with --include-private-audio, and
the output must be kept in James's private Library/delivery. Never attach the
audio bundle to a public Site, repository or shared link.
"""
import argparse, pathlib, zipfile
HERE=pathlib.Path(__file__).resolve().parent
ROOT=HERE.parent.parent
p=argparse.ArgumentParser()
p.add_argument('output',type=pathlib.Path)
p.add_argument('--include-private-audio',action='store_true')
a=p.parse_args()
files=[ROOT/'avatar.js',ROOT/'models/explorer.glb',ROOT/'models/sir-mickeys/catalogue.js']
extensions={'.js','.mjs','.json','.glb','.webp','.png','.jpg','.jpeg','.svg','.woff2'}
for f in (ROOT/'models/guest').rglob('*'):
 if f.is_file() and f.suffix in extensions and 'rigged' not in f.relative_to(ROOT/'models/guest').parts:files.append(f)
for name in ['index.html','race.css','bootstrap.mjs','client.mjs','track.mjs','race-core.mjs','scenery.mjs','cart.mjs','avatar-bridge.mjs','imported-course.mjs','imported-surface.mjs','course-config.mjs','imported-renderer.mjs','park-race-launch.mjs','park-handoff.html','camera-occlusion.mjs','race-music.mjs','race-audio-config.mjs','server.mjs','serve-practice.mjs','README.md','babylon-runtime.js','BABYLON-LICENSE.md','BABYLON-NOTICE.md','babylon-loaders-runtime.js','BABYLON-LOADERS-LICENSE.md','synthetic-course/course.glb','synthetic-course/route.json']:
 files.append(HERE/name)
if a.include_private_audio:files.append(HERE/'authorized-race-music.mp3')
assert all(f.is_file() for f in files),'A required private runtime asset is missing'
launch="""VIRTUAL KINGDOM: BIG THUNDER MOUNTAIN - PRIVATE PRACTICE
Extract this ZIP into a folder, then open Terminal/Command Prompt in the folder.
Node.js is required. Enter:
  node experiments/big-thunder-racing/serve-practice.mjs
Open the local address printed. Solo with Cast is genuine offline mode. Choose the original calibration course in the private course selector to test verified imported geometry; this is not the commercial PS1 course.
No production services, accounts, rewards, or public Frontierland access.
For a private local multiplayer test (two windows on your own computer):
  BABYLON_JS=experiments/big-thunder-racing/babylon-runtime.js BABYLON_LOADERS_JS=experiments/big-thunder-racing/babylon-loaders-runtime.js node experiments/big-thunder-racing/server.mjs
On Windows PowerShell set $env:BABYLON_JS and $env:BABYLON_LOADERS_JS to those paths first, then run node.
Music is only included in the explicitly private audio bundle; never share
that file or its contents publicly. No music is required for the race.
"""
with zipfile.ZipFile(a.output,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=7) as z:
 for f in files:z.write(f,f.relative_to(ROOT))
 z.writestr('START-HERE.txt',launch)
print(a.output,a.output.stat().st_size,'bytes',len(files),'runtime files')
