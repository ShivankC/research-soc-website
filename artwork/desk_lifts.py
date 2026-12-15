"""blender -b --factory-startup -P artwork/desk_lifts.py
Bake position and orientation only. The browser fits each path to live bounds.
"""
import bpy
import json
import math
from pathlib import Path

scene = bpy.context.scene
tracks = {}
# frame, horizontal travel, vertical travel, rise, pitch, bank, heading
for name, keys in {
    "bound": [(1,0,0,0,19,-9,7),(7,.18,.14,.55,17,-11,6),
              (17,.77,.74,1,6,-4,1.8),(26,.994,.99,.14,-.7,.4,-.3),
              (31,1,1,0,0,0,0)],
    "loose": [(1,0,0,0,26,-6,8),(6,.12,.2,.64,23,-16,10),
              (14,.7,.84,1,9,-8,3),(22,.98,.99,.35,-2,3,-1.5),
              (27,1,1,.06,.8,-.4,.25),(31,1,1,0,0,0,0)]
}.items():
    bpy.ops.mesh.primitive_plane_add()
    leaf = bpy.context.object
    leaf.name = name
    for frame,x,y,z,pitch,bank,heading in keys:
        leaf.location = x,y,z
        leaf.rotation_euler = tuple(map(math.radians,(pitch,bank,heading)))
        for channel in ('location','rotation_euler'):
            leaf.keyframe_insert(data_path=channel,frame=frame)
    tracks[name] = []
    for frame in range(1,32):
        scene.frame_set(frame)
        pose = [*leaf.location,*map(math.degrees,leaf.rotation_euler)]
        tracks[name].append([round(v,4) for v in pose])
Path('src/desk-lifts.json').write_text(json.dumps(tracks,separators=(',',':'))+'\n')
