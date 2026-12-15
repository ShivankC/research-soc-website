"""Run from the repository root with blender -b -t 6 -P artwork/writing.py."""
import bpy as b, math, os, json
from mathutils import Vector
from math import sin,cos,pi
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=6
s.cycles.use_denoising=False
s.render.resolution_x=s.render.resolution_y=768
s.render.resolution_percentage=100
s.render.film_transparent=True
s.render.image_settings.file_format='WEBP'
s.render.image_settings.color_mode='RGBA'
s.render.image_settings.quality=92
s.view_settings.view_transform='AgX'
s.world=b.data.worlds.new('Window fill')
s.world.color=(.65,.54,.47)
def mat(name,c,m=0,r=.46):
 a=b.data.materials.new(name);a.use_nodes=True
 p=a.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*c,1)
 p.inputs['Metallic'].default_value=m
 p.inputs['Roughness'].default_value=r
 return a
skin=mat('Warm sienna',(.48,.215,.125))
nail=mat('Nail',(.64,.31,.21),0,.34)
gold=mat('Brass',(.94,.56,.17),.84,.2)
resin=mat('Oxblood',(.125,.009,.022),.13,.17)
black=mat('Ebony',(.013,.009,.012),.18,.2)
linen=mat('Linen',(.89,.78,.61))
wool=mat('Blazer',(.052,.012,.021))
# Pigment variation at two scales plus surface relief, in model coordinates.
def surface(m,dark,light,scale,strength):
 tree=m.node_tree;nodes=tree.nodes;link=tree.links.new
 p=nodes.get('Principled BSDF')
 coord=nodes.new('ShaderNodeTexCoord')
 def noise(freq):
  n=nodes.new('ShaderNodeTexNoise')
  n.inputs['Scale'].default_value=freq;n.inputs['Detail'].default_value=4
  link(coord.outputs['Object'],n.inputs['Vector'])
  return n.outputs['Fac']
 pigment=nodes.new('ShaderNodeValToRGB')
 for stop,pos,c in zip(pigment.color_ramp.elements,[.28,.73],[dark,light]):
  stop.position=pos;stop.color=(*c,1)
 mix=nodes.new('ShaderNodeMixRGB');mix.inputs[0].default_value=.44
 link(noise(scale),mix.inputs[1]);link(noise(24),mix.inputs[2])
 link(mix.outputs[0],pigment.inputs['Fac']);link(pigment.outputs[0],p.inputs['Base Color'])
 bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=strength;bump.inputs['Distance'].default_value=.023
 link(noise(37),bump.inputs['Height']);link(bump.outputs[0],p.inputs['Normal'])
 p.inputs['Roughness'].default_value=.59
surface(skin,(.25,.068,.035),(.62,.30,.154),2,.32)
surface(wool,(.012,.004,.009),(.105,.017,.028),21,.82)
surface(linen,(.46,.36,.28),(.98,.86,.69),32,.57)
skin.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value=.065

def empty(name):
 o=b.data.objects.new(name,None);s.collection.objects.link(o);return o
root=empty('Hand pivot at nib')
def form(name,points,material,parent=root):
 # A loft of elliptical cross sections normal to the stroke
 verts=[];faces=[];n=24
 for i,p in enumerate(points):
  t=(Vector(points[min(i+1,len(points)-1)][:3])-Vector(points[max(0,i-1)][:3])).normalized()
  u=t.cross(Vector((0,0,1))).normalized();v=t.cross(u)
  for j in range(n):
   a=2*pi*j/n
   verts.append(Vector(p[:3])+p[3]*cos(a)*u+p[-1]*sin(a)*v)
   k=i*n+j;l=i*n+(j+1)%n
   if i:faces.append((k-n,l-n,l,k))
 faces.extend([tuple(reversed(range(n))),tuple(range(len(verts)-n,len(verts)))])
 mesh=b.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
 o=b.data.objects.new(name,mesh);s.collection.objects.link(o);o.parent=parent
 mesh.materials.append(material)
 for p in mesh.polygons:p.use_smooth=True
 mod=o.modifiers.new('Round','SUBSURF');mod.levels=2;mod.render_levels=2
 return o
parts=[]
def hand(name,*p):parts.append(form(name,p,skin))
hand('Palm',(3.5,-.35,1.9,.28),(4.2,-.45,1.9,1.55,1.22),(5.45,-1,1.8,2.05,1.46),(6.6,-2.3,1.55,1.78,1.24),(8,-3.9,1.35,1.41,1.02),(10,-6,1.3,1.6,1.14))
hand('Web',(3,-.28,2.1,.31),(3.56,.1,2.21,.64),(4.48,.04,2.42,.84),(5.66,-.82,2.16,1.04))
hand('Index',(5.8,-1,2.42,.72),(4.85,.43,2.84,.72),(4.39,.73,2.87,.55),(3.72,1.23,2.76,.45),(3.41,1.45,2.7,.55),(3.19,1.59,2.61,.47),(2.48,1.92,2.38,.43),(1.98,2,2.2,.51),(1.26,1.64,1.63,.49),(1.09,1.38,1.15,.35),(1.02,1.25,1.07,.08))
hand('Thumb',(5.5,-1.95,1.82,.96),(4.02,-1.4,2.35,.92),(3.25,-.63,2.31,.54),(2.91,-.29,2.2,.48),(2.64,-.03,2.11,.58),(2.32,.17,1.98,.5),(1.76,.56,1.72,.61),(1.29,.61,1.53,.43),(1.1,.63,1.4,.1))
hand('Middle',(5.45,-1.35,1.9,.77),(3.91,-.75,1.33,.68),(2.63,-.6,.82,.55),(1.83,-.14,.59,.48),(1.52,.63,.61,.4),(1.62,1.03,.7,.16))
hand('Ring',(5.45,-2,1.55,.7),(4.2,-1.82,1.1,.57),(3.07,-1.51,.64,.5),(2.52,-1.16,.46,.44),(2.32,-.41,.48,.42),(2.45,.03,.55,.18))
hand('Little',(6.17,-2.64,1.46,.55),(4.9,-2.61,1.03,.53),(3.95,-2.36,.58,.44),(3.32,-2.06,.38,.38),(3.03,-1.45,.4,.34),(3.09,-1.14,.39,.14))
b.ops.object.select_all(action='DESELECT')
for o in parts:o.select_set(True)
b.context.view_layer.objects.active=parts[0]
b.ops.object.convert(target='MESH');b.ops.object.join()
o=b.context.object;o.data.remesh_voxel_size=.034;b.ops.object.voxel_remesh()
mod=o.modifiers.new('Blend','SMOOTH');mod.factor=.8;mod.iterations=7
for p in o.data.polygons:p.use_smooth=True
# Sculpt creases perpendicular to each phalanx, broken toward the edges.
from math import exp
b.context.view_layer.objects.active=o
b.ops.object.modifier_apply(modifier=mod.name)
creases=[(2.65,-.04,.82,-.57,.54,2.12),(3.69,-1.02,.79,-.62,.6,2.52),(2.33,1.88,.99,-.05,.47,2.27),(3.43,1.38,.87,-.5,.53,2.77),(4.69,.43,.65,-.76,.6,3.03),(3.07,-1.61,.91,-.4,.38,.76),(3.85,-2.24,.9,-.42,.33,.64)]
for vertex in o.data.vertices:
 x,y,z=vertex.co
 if z<.5:continue
 d=0
 for cx,cy,u,v,w,h in creases:
  if z<h or abs(cx-x)>1 or abs(cy-y)>1: continue
  a=(x-cx)*u+(y-cy)*v;bend=(y-cy)*u-(x-cx)*v
  if abs(bend)>w or abs(a)>.46:continue
  a+=.25*bend*bend+.012*sin(bend*17)
  d+=exp(-(bend/w)**4)*( .048*exp(-(a/.26)**2)-.055*exp(-(a/.038)**2)-.034*exp(-((a-.12)/.034)**2)-.026*exp(-((a+.105)/.027)**2))
 if x>4 and z>2.35:
  for offset in [3.7,4.54,5.28]:
   d+=.061*exp(-((x+y-offset+.09*sin(3*x))/.21)**2)*exp(-((x-6)/1.4)**2)
 vertex.co.z+=d
mod=o.modifiers.new('Surface','SUBSURF');mod.render_levels=1

form('Thumbnail',[(1.22,.63,1.96,.255,.028),(1.49,.5,2.15,.38,.064),(1.98,.23,2.36,.36,.078),(2.17,.1,2.41,.18,.035)],nail)
form('Nail edge',[(1.23,.63,1.978,.24,.018),(1.28,.60,2.02,.295,.021),(1.32,.58,2.04,.28,.01)],linen)
form('Cuff',[(6.64,-2.68,1.45,1.66,1.35),(6.7,-2.74,1.45,1.85,1.46),(7.83,-3.87,1.45,1.9,1.57),(8.5,-4.54,1.45,1.83,1.57)],linen)
form('Sleeve',[(7.34,-3.38,1.5,1.97,1.67),(7.43,-3.47,1.5,2.08,1.77),(7.64,-3.68,1.5,2.13,1.88),(7.82,-3.86,1.5,2.03,1.74),(7.99,-4.03,1.5,2.19,1.91),(8.7,-4.74,1.5,2.16,1.82),(32,-28,1.5,3.5,2.4)],wool)
pen=empty('Fountain pen');pen.parent=root
def shaft(name,m,*pairs):
 return form(name,[(t,.69*t,1.34*t,r) for t,r in pairs],m,pen)
shaft('Nib',gold,(0,.016),(.05,.04),(.54,.23),(.66,.22),(.87,.13),(.94,.19))
form('Ink channel',[(.024,.016,.082,.009),(.33,.227,.726,.012),(.48,.331,.98,.018)],black,pen)
shaft('Grip',black,(.81,.24),(.87,.28),(1.09,.23),(2.34,.32),(2.52,.33))
shaft('Ferrule',gold,(.79,.25),(.8,.29),(.89,.29),(.91,.24))
shaft('Barrel',resin,(2.3,.31),(2.54,.38),(5.9,.39),(6.53,.32),(6.72,.22),(6.77,.01))
for t in (2.47,5.98,6.12):shaft('Band',gold,(t,.35),(t+.01,.39),(t+.06,.39),(t+.07,.35))
form('Clip',[(5,.69*5,.95*5+.49,.063),(5.16,3.56,7.5,.082),(6.37,4.39,9.02,.085),(6.45,4.45,8.6,.07)],gold,pen)
for x,y,z,power,size in [(-4,4,11,1850,7),(10,5,8,1050,5)]:
 b.ops.object.light_add(type='AREA',location=(x,y,z));a=b.context.object;a.data.energy=power;a.data.shape='DISK';a.data.size=size;a.rotation_euler=(Vector((4,0,1))-a.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add(location=(5,-1.8,30));cam=b.context.object;s.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=14
os.makedirs('/tmp/ink',exist_ok=True)
def render(path):
 s.render.filepath=os.path.abspath(path);b.ops.render.render(write_still=True)
if os.getenv('INK_PREVIEW'):
 s.cycles.samples=18
 render('/tmp/ink/test.webp')
 raise SystemExit
# Rotate the transparent plate so the sleeve runs along the long axis.
cam.rotation_euler.z=pi/4
cam.location=(16/2**.5,-8/2**.5,36)
cam.data.ortho_scale=34
s.render.resolution_x=480;s.render.resolution_y=1360
s.render.fps=24
s.frame_end=48
s.cycles.samples=14
os.makedirs('public/assets/ink',exist_ok=True)
for i in range(13):
 a=i*pi/6
 root.rotation_euler.z=.022*sin(a)+.009*sin(2*a)
 pen.rotation_euler.y=.026*cos(a)
 root.keyframe_insert('rotation_euler',frame=36+i)
 pen.keyframe_insert('rotation_euler',frame=36+i)
for i in range(12):
 s.frame_set(36+i)
 render('public/assets/ink/%02d.webp'%i)
# The preview book corresponds to the live, editable sheet in the browser.
def block(name,loc,scale,m):
 b.ops.mesh.primitive_cube_add(location=loc)
 o=b.context.object;o.name=name;o.scale=scale;o.data.materials.append(m)
 bevel=o.modifiers.new('Edges','BEVEL');bevel.width=.04;bevel.segments=3
block('Leather cover',(4,-3,-.32),(12.3,13.4,.2),resin)
block('Notebook',(4,-3,-.1),(12,13,.1),linen)
for i in range(18):block('Rule',(4,-15+i,.002),(11,.008,.002),gold)
block('Desk',(0,0,-1),(60,60,.4),wool)
s.render.resolution_x=1280;s.render.resolution_y=800
b.ops.object.camera_add();cam=b.context.object;s.camera=cam;cam.data.type='ORTHO'
for frame,x,y,width,tilt,roll in [(1,10,-15,68,22,-6),(16,6,-10,54,14,-3),(35,4,-3,44,0,0)]:
 cam.location=(x,y,32)
 cam.rotation_euler=(math.radians(tilt),0,math.radians(roll))
 cam.data.ortho_scale=width
 cam.keyframe_insert('location',frame=frame);cam.keyframe_insert('rotation_euler',frame=frame)
 cam.data.keyframe_insert('ortho_scale',frame=frame)
motion=[]
for i in range(1,36):
 s.frame_set(i)
 motion.append([round(n,5) for n in ((10-cam.location.x)/6,(cam.location.y+15)/12,(68/cam.data.ortho_scale-1)/(68/44-1),-math.degrees(cam.rotation_euler.x),-math.degrees(cam.rotation_euler.z))])
with open('src/writing-camera.json','w') as f:json.dump(motion,f)
for i in range(36,49):
 a=(i-36)*pi/6
 root.location=(.08*(i-36),.13*sin(a*2),0);root.keyframe_insert('location',frame=i)
s.frame_set(1)
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('artwork/Writing.blend'),compress=True)
