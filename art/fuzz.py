import bpy as b,random
from mathutils import Vector as V,noise
from pathlib import Path
from collections import defaultdict
from math import sin
root=Path(__file__).resolve().parents[1]/'public/assets'
b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.gltf(filepath=str(root/'miso.glb'))
random.seed(55)
groups=defaultdict(list)
for ob in list(b.context.scene.objects):
 if ob.type!='MESH' or not ob.parent:continue
 term=ob.name.lower()
 if not any(word in term for word in ('tail','rust','pear','cheek','muzzle','cinnamon','outer','haunch','bib')):continue
 mat=ob.matrix_local
 for poly in ob.data.polygons:
  a,c,d=[mat @ ob.data.vertices[k].co for k in poly.vertices[:3]]
  norm=(c-a).cross(d-a)
  if norm.length<1e-9:continue
  groups[ob.parent.name].append((a,c,d,norm.normalized(),norm.length,term))
b.ops.wm.read_factory_settings(use_empty=True)
material=b.data.materials.new('Velvet')
shader=material.node_tree.nodes['Principled BSDF']
shader.inputs['Roughness'].default_value=.86
shader.inputs['Base Color'].default_value=(1,1,1,1)
material.use_backface_culling=False
for target,tri in groups.items():
 print('target',target)
 faces=[];verts=[];colors=[]
 for a,c,d,n,w,term in random.choices(tri,weights=[item[4] for item in tri],k={'Head':6800,'Tail':3200,'Torso':2400}.get(target,480)):
  u,v=random.random(),random.random()
  if u+v>1:u,v=1-u,1-v
  pt=a+(c-a)*u+(d-a)*v
  jitter=noise.noise_vector(pt*28)
  tangent=n.cross(V((random.random(),random.random(),random.random()))).normalized()
  side=tangent*random.uniform(.001,.003)
  fall=V((0,.55,-.5))
  stroke=(n*.88+jitter*.45+fall)*random.uniform(.008,.023)
  base=pt-n*.002
  idx=len(verts)
  verts.extend((base-side,base+side,base+stroke))
  faces.append((idx,idx+1,idx+2))
  tint=(.52,.096,.027)
  if any(t in term for t in ('cheek','muzzle','bib')):tint=(.94,.71,.44)
  if 'cinnamon' in term or ('tail' in term and sin((pt.y+pt.z)*24)>0):tint=(.19,.028,.009)
  bright=random.uniform(.65,1.35)
  colors.extend([(*[k*bright*mult for k in tint],1) for mult in (.65,.65,1.36)])
 mesh=b.data.meshes.new(target)
 mesh.from_pydata(verts,[],faces)
 mesh.materials.append(material)
 col=mesh.color_attributes.new(name='Tint',type='FLOAT_COLOR',domain='POINT')
 for p,rgb in zip(col.data,colors):p.color=rgb
 uv=mesh.uv_layers.new()
 for i,loop in enumerate(mesh.loops):uv.data[i].uv=(i%3==2,0)
 ob=b.data.objects.new('Coat_'+target,mesh)
 b.context.collection.objects.link(ob)
b.ops.export_scene.gltf(filepath=str(root/'fuzz.glb'),export_vertex_color='ACTIVE')
b.ops.wm.save_as_mainfile(filepath=str(Path(__file__).with_suffix('.blend')))
