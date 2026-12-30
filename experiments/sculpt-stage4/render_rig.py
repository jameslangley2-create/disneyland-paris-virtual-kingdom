import bpy,math
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parent;sc=bpy.context.scene;rig=bpy.data.objects['VK Avatar Rig'];cam=sc.camera
sc.cycles.samples=24;sc.cycles.use_denoising=False;sc.render.resolution_x=680;sc.render.resolution_y=820;sc.render.resolution_percentage=100
# Original studio lighting favoring neutral skin; larger body framing.
out=ROOT/'renders';out.mkdir(exist_ok=True)
def render(name,clip,frame,angle,target,scale):
 rig.animation_data.action=bpy.data.actions[clip] if clip else None
 sc.frame_set(frame)
 for o in bpy.context.selected_objects:o.select_set(False)
 a=math.radians(angle);v=Vector(target)
 cam.location=(v.x+4*math.sin(a),v.y-4*math.cos(a),v.z+.13);cam.rotation_euler=(v-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=scale
 sc.render.filepath=str(out/(name+'.png'));bpy.ops.render.render(write_still=True)
render('idle','Idle',1,-26,(0,-.025,.88),2.12)
render('walk','Walk',9,-36,(0,-.025,.88),2.12)
render('wave','Wave',17,-27,(0,-.025,.88),2.12)
render('face','Idle',1,-25,(0,-.043,1.655),.37)
print('RIG PREVIEWS READY',flush=True)
