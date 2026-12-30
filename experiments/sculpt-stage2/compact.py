import bpy
from pathlib import Path
# Remove packed reference images only, not anatomy or hair geometry.
c=next((c for c in bpy.data.collections if c.name.startswith('05 Reference sheets')),None)
if c:
 for obj in list(c.objects):bpy.data.objects.remove(obj,do_unlink=True)
 bpy.data.collections.remove(c)
for img in list(bpy.data.images):
 if img.users==0 and img.type not in ('RENDER_RESULT','COMPOSITING'):bpy.data.images.remove(img)
# Store a useful viewport orientation on file open and avoid paths to machine.
for screen in bpy.data.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   area.spaces.active.region_3d.view_distance=2.55
   area.spaces.active.region_3d.view_location=(0,0,.92)
   area.spaces.active.region_3d.view_rotation=bpy.context.scene.camera.rotation_euler.to_quaternion()
   area.spaces.active.region_3d.view_perspective='ORTHO'
# Keep real sculpt geometry and modifiers intact.
bpy.ops.wm.save_as_mainfile(filepath=str(Path.cwd()/'Virtual-Kingdom-Male-Base-Sculpt.blend'),compress=True)
