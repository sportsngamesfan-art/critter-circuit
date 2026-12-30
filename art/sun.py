import bpy as b,random
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from pathlib import Path
root=Path(__file__).resolve().parents[1]/'public/assets'
b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.gltf(filepath=str(root/'world.glb'))
v=[];f=[]
for ob in b.context.scene.objects:
 if ob.type!='MESH':continue
 start=len(v);v.extend(ob.matrix_world@x.co for x in ob.data.vertices)
 f.extend(tuple(start+i for i in p.vertices) for p in ob.data.polygons)
 if ob.name=='Terrain':ground=BVHTree.FromObject(ob,b.context.evaluated_depsgraph_get())
scene=BVHTree.FromPolygons(v,f)
n=512;data=bytearray();random.seed(21)
for j in range(n):
 for i in range(n):
  p=ground.ray_cast(((i/n-.5)*300,(.5-j/n)*300,90),(0,0,-1))[0]
  light=4
  if p:
   p.z+=.16
   for k in range(4):
    if scene.ray_cast(p,Vector((40,28+random.uniform(-2,2),16+random.uniform(-2,2))).normalized(),110)[0]:light-=1
  data.append(51*light+51)
(root/'sun.bin').write_bytes(data)
