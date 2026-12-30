"""Run blender -b -t 2 -P fleet.py. Coordinates in original GLB frame."""
import bpy as b
from pathlib import Path
from math import pi,sin,cos
root=Path(__file__).resolve().parent
b.ops.wm.read_factory_settings(use_empty=True)
mats=[]
for name,c in zip('brass nickel rubber ivory cherry mint caramel ink rose smoke snow walnut lime russet lemon'.split(), 'cf9035 c4ced4 251d21 fff4d8 d23525 28b9a1 ffca80 1b1012 ff938c 777781 ffefed 744734 83bc49 ff6921 ffce37'.split()):
 m=b.data.materials.new(name)
 m.diffuse_color=[(int(c[j:j+2],16)/255)**2.2 for j in (0,2,4)]+[1]
 m.metallic=.75 if len(mats)<2 else 0
 m.roughness=.28 if len(mats)<2 else .54
 shader=m.node_tree.nodes.get("Principled BSDF").inputs
 shader["Base Color"].default_value=m.diffuse_color
 shader["Metallic"].default_value=m.metallic
 shader["Roughness"].default_value=m.roughness
 mats.append(m)
def group(name):
 global parent
 parent=b.data.objects.new(name,None)
 b.context.collection.objects.link(parent)
def part(x,y,z,w,h,d,mat,kind='ball',tilt=0):
 if kind=='ball': b.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12)
 elif kind=='box': b.ops.mesh.primitive_cube_add()
 else: b.ops.mesh.primitive_cylinder_add(vertices=24,rotation=(pi/2 if kind=='pipe' else 0,0,0))
 p=b.context.object
 p.scale=(w,d,h) if kind!='pipe' else (w,h,d)
 p.location=(x,-z,y)
 p.data.materials.append(mats[mat])
 if kind!='ball':
  b.ops.object.transform_apply(location=False,rotation=True,scale=True)
  mod=p.modifiers.new('rolled lip','BEVEL')
  mod.width=min(w,d,h)*.45
  mod.segments=3
  mod.harden_normals=True
  p.modifiers.new('weighted','WEIGHTED_NORMAL')
 else:b.ops.object.shade_smooth()
 p.rotation_euler.y=tilt
 p.parent=parent
colors=[0,6,9,10,11,12,13,14]
for i in range(1,8):
 group('Face'+str(i))
 c=colors[i]
 for side in (-1,1):
  if i==5:
   part(.145*side,.355,-.075,.114,.13,.108,c)
   part(.145*side,.36,-.154,.087,.091,.063,3)
   part(.145*side,.36,-.208,.047,.06,.032,7)
   part(.145*side,.39,-.235,.015,.015,.011,3)
  elif i==7:
   part(.032*side,.397,.015,.045,.105,.036,c,tilt=.29*side)
  else:
   h=[0,.09,.114,.244,.12,0,.145,0][i]
   x=.15 if i==3 else .214
   part(x*side,.29+h*.64,0,.096,h,.065,c,tilt=.34*side)
   part(x*side,.29+h*.64,-.035,.065,h*.76,.043,8 if i in (1,3) else 2,tilt=.34*side)
 if i==7:
  for k in range(2):part(0,.132-.034*k,-.28,.147-.017*k,.031,.117,13)
 if i==1:
  for s in (-1,1):part(.18*s,.097,-.164,.101,.09,.079,6)
 group('Kit'+str(i))
 # Each body kit shares the original wheel and steering pivots.
 width=[.41,.46,.43,.46,.49,.45,.40,.47][i]
 nose=[.91,.87,.94,.83,.86,.91,.98,.86][i]
 part(0,.51,-.44,width,.15,nose-.43,c,'box')
 part(0,.44,-nose,width+.07,.064,.085,1 if i in (2,6) else 0,'box')
 part(0,.61,-nose+.11,width*.54,.054,.045,7,'box')
 for slat in (-1,0,1):
  part(slat*.105,.608,-nose+.06,.023,.035,.014,1,'box')
 for side in (-1,1):
  part(side*.485,.39,.025,.078,.11,.47,c,'box')
  part(side*.37,.66,-.69,.096,.049,.249,3 if i in (1,3,4) else 1,'box',side*.12)
  part(side*.52,.55,.51,.068,.074,.19,c,'box')
 part(0,.55,.66,width,.10,.15,7 if i in (2,6,7) else c,'box')
 for s in (-1,1):
  x=s*.486
  part(x,.695,0,.064,.031,.38,0,'box')
  for z in (-.305,.305):part(x,.735,z,.021,.014,.021,1,'can')
  if i==1: # sandwich biscuit
   for k in range(3):part(x,.795+k*.046,0,.131,.026,.131,11 if k!=1 else 3,'can')
   for a in range(8):part(x+.09*cos(a*pi/4),.915,.09*sin(a*pi/4),.014,.009,.014,11)
  elif i==2: # soda boosters
   part(x,.85,0,.14,.14,.53,1,'pipe')
   part(x,.85,0,.144,.144,.358,4,'pipe')
   for k in range(4):part(x,.85,.48+k*.045,.12+k*.012,.12+k*.012,.025,k%2,'pipe')
   part(x,.85,.645,.126,.126,.015,2,'pipe')
  elif i==3:
   for k in range(5):part(x+s*k*.081,.789+k*.036,k*.082,.088,.043,.28-k*.037,3 if k%2 else 8,tilt=.36*s)
  elif i==4:
   for z in (-.17,.17):
    part(x,.858,z,.139,.152,.139,0,'can')
    part(x,1.02,z,.145,.026,.145,4,'can')
    part(x,.872,z,.141,.053,.141,3,'can')
  elif i==5:
   for k in range(5):part(x,.755+.045*k,0,.124,.028,.124,12,'can')
   part(x,1.028,0,.188,.049,.208,5)
   for j in (-1,1):part(x+.056*j,1.091,0,.051,.045,.052,8)
  elif i==6:
   part(x,.887,.342,.052,.244,.056,2,'box',.21*s)
   part(.704*s,1.13,.342,.023,.102,.213,0,'box')
  else:
   part(x,.85,0,.131,.13,.517,13,'pipe')
   for z in (-.35,.35):part(x,.85,z,.135,.135,.072,3,'pipe')
 if i==6:part(0,1.13,.342,.71,.038,.18,4,'box')
b.context.preferences.filepaths.save_version=0
b.ops.wm.save_as_mainfile(filepath=str(root/'fleet.blend'))
for g in [obj for obj in b.context.scene.objects if obj.type=="EMPTY"]:
 if g.type!="EMPTY": continue
 b.ops.object.select_all(action="DESELECT")
 for child in g.children: child.select_set(True)
 b.context.view_layer.objects.active=g.children[0]
 b.ops.object.convert(target="MESH")
 b.ops.object.join()
b.ops.export_scene.gltf(filepath=str(root.parent/'public/assets/fleet.glb'),export_apply=True)
