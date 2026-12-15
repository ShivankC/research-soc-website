"""Render the preloader's goatskin grain with blender -b -P artwork/bookcloth.py"""
import bpy as b,os
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES';s.cycles.samples=4;s.cycles.use_denoising=False
s.render.resolution_x=640;s.render.resolution_y=640;s.render.resolution_percentage=100
s.render.image_settings.file_format='WEBP';s.render.image_settings.quality=80
b.ops.object.camera_add(location=(0,0,5));s.camera=b.context.object;s.camera.data.type='ORTHO';s.camera.data.ortho_scale=1.4
b.ops.mesh.primitive_plane_add()
m=b.data.materials.new('Grained leather');m.use_nodes=True;b.context.object.data.materials.append(m)
n=m.node_tree.nodes;link=m.node_tree.links.new
p=n['Principled BSDF'];p.inputs['Base Color'].default_value=(.25,.25,.25,1);p.inputs['Roughness'].default_value=.61
def node(t,**values):
 a=n.new('ShaderNode'+t)
 for name,value in values.items():a.inputs[name].default_value=value
 return a
tex=node('TexCoord')
warp=node('TexNoise',Scale=36,Detail=3)
link(tex.outputs['Object'],warp.inputs['Vector'])
mix=node('VectorMath');mix.operation='SCALE';mix.inputs['Scale'].default_value=.042
link(warp.outputs['Color'],mix.inputs[0])
v=node('VectorMath');v.operation='ADD';link(mix.outputs[0],v.inputs[0]);link(tex.outputs['Object'],v.inputs[1])
cell=node('TexVoronoi',Scale=63);cell.feature='DISTANCE_TO_EDGE';link(v.outputs[0],cell.inputs['Vector'])
r=node('ValToRGB');r.color_ramp.elements[1].position=.32;r.color_ramp.interpolation='EASE';link(cell.outputs[0],r.inputs[0])
bump=node('Bump',Strength=.74,Distance=.004);link(r.outputs[0],bump.inputs['Height'])
fine=node('TexNoise',Scale=205,Detail=3);link(tex.outputs['Object'],fine.inputs['Vector'])
grain=node('Bump',Strength=.6,Distance=.003);link(fine.outputs[0],grain.inputs['Height']);link(bump.outputs[0],grain.inputs['Normal']);link(grain.outputs[0],p.inputs['Normal'])
b.ops.object.light_add(type='SUN');sun=b.context.object;sun.rotation_euler=(.9,.55,.2);sun.data.energy=5
s.render.filepath=os.path.abspath('public/assets/leather.webp')
b.ops.render.render(write_still=True)
