# Arrival cinematic pause

The owner paused this work to save usage. The playable cutscene on this branch is unchanged: the procedural Magical Shuttle, the existing timing, skip, and session replay.

The Setra-style coach rebuild is parked in `ui/cinematic/wip/` and is not loaded by the game.

- `magical-shuttle.glb` is the latest Blender export. It has a rounded nose, curved windscreen, destination display, sliding door leaves, steps, turning wheels, and `door-inside` / `door-outside` anchors.
- `build-magical-shuttle.py` and `make-shuttle-livery.py` rebuild that model. They currently read and write `/tmp/shuttle-art`.
- `bus.js` and `arrival.js` are the unfinished loader, door-anchor step-off, brake roll, and lower camera. They are copies only.

## Next steps

1. Shift the door-side “Magical Shuttle” lettering further rearward. The front door still covers the start of the word.
2. Round the nose closer to the reference photos. The current front is still flatter than the Setra coach.
3. Light the doorway so the steps read when the leaves open.
4. Copy the GLB to `ui/cinematic/magical-shuttle.glb`, point the parked loader at it, and confirm in the cutscene that the avatar steps down out of the door and does not overlap the coach on the jump-cheer.
5. Keep the scene about 16 seconds and skippable. Then capture the usual key frames plus a coach close-up beside the reference photos.
