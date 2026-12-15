"""blender -b artwork/Writing.blend -t 6 -P artwork/stationery.py"""
import bpy as b
from mathutils import Vector
from pathlib import Path
s=b.context.scene
s.camera=b.data.objects['Camera']
s.frame_set(36)
# Frame the stationery by itself, with the contact point at (1/24, 1/2).
from math import atan, sin, cos
angle=atan(.69)
s.camera.rotation_euler=(0,0,angle)
s.camera.location=(5.5*cos(angle),5.5*sin(angle),36)
s.camera.data.ortho_scale=12
s.render.resolution_x=768
s.render.resolution_y=192
s.cycles.samples=12
grip=b.data.objects['Fountain pen']
for o in s.objects:
 if o.type=='MESH':o.hide_render=o.parent!=grip
def material(name,rgb):
 m=b.data.materials.new(name);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*rgb,1)
 p.inputs['Roughness'].default_value=.62
 return m
pink=material('Rubber',(.89,.20,.22))
blue=material('Cobalt',(.012,.085,.4))
yellow=material('Lemon',(.98,.82,.006))
amber=material('Chisel',(.98,.47,.002))
cream=b.data.materials['Linen']
dark=b.data.materials['Ebony']
foil=b.data.materials['Brass']
axis=Vector((1,.69,1.34))
def piece(name,start,end,width,height,finish,radius=.045,round=False):
 if round:
  b.ops.mesh.primitive_cylinder_add(vertices=48,radius=width,depth=(end-start)*axis.length)
 else:
  b.ops.mesh.primitive_cube_add()
  b.context.object.scale=(width,height,(end-start)*axis.length/2)
  b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 obj=b.context.object;obj.name=name;obj.parent=grip
 obj.location=axis*((start+end)/2)
 obj.rotation_euler=axis.to_track_quat('Z','Y').to_euler()
 obj.data.materials.append(finish)
 bevel=obj.modifiers.new('Edges','BEVEL');bevel.width=radius;bevel.segments=4
 obj.modifiers.new('Normals','WEIGHTED_NORMAL')
def output(tool):
 s.render.filepath=str(Path('public/assets/ink',tool+'.webp').resolve())
 b.ops.render.render(write_still=True)
 for obj in grip.children:obj.hide_render=True
output('pen')
piece('Pink eraser',.07,3.8,.33,.25,pink,.115)
piece('Paper band',.69,3.3,.35,.27,cream)
piece('Bordeaux wrapper',.83,3.18,.355,.274,b.data.materials['Oxblood'])
for x in (.93,2.94,3.04):piece('Stripe',x,x+.041,.359,.28,foil,.012)
output('eraser')
piece('Felt',0,.4,.2,.09,amber)
piece('Socket',.33,.79,.26,.22,dark)
piece('Marker',.72,5.47,.36,.32,yellow,.15)
piece('Cap',5.18,5.76,.37,.33,dark,.13)
output('marker')
piece('Adhesive',.08,.55,.31,0,cream,round=True)
piece('Glue stick',.48,3.94,.36,0,blue,round=True)
piece('Label',.77,3.63,.37,0,cream,round=True)
piece('Label band',2.42,3.51,.38,0,blue,round=True)
piece('Wheel',3.92,4.36,.39,0,amber,round=True)
output('glue')
