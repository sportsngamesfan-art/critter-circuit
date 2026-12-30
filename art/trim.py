import bpy as b
from math import *
from mathutils import Vector as V
from pathlib import Path
b.ops.wm.read_factory_settings(use_empty=True)
root=Path(__file__).resolve()
palette={'Headlamp':('ffdfa1',0,.17),'BrakeLamp':('dc1111',0,.22),'Rivet':('dad9d1',.82,.21),'Gunmetal':('393639',.62,.28),'Bronze':('db8b3d',.71,.32)}
parts={m:([],[]) for m in palette}
def tube(mat,p,q,r,n=12,r2=None,cap=True):
 p,q=V(p),V(q)
 d=(q-p).normalized();u=d.orthogonal().normalized();v=d.cross(u)
 vs,fs=parts[mat];i=len(vs)
 for o,w in [(p,r),(q,r if r2 is None else r2)]:
  for k in range(n):
   a=k*tau/n
   x,y,z=o+w*(cos(a)*u+sin(a)*v)
   vs.append((x,-z,y))
 for k in range(n):
  a=i+k;c=i+(k+1)%n;fs.append((a,c,c+n,a+n))
 if cap:fs.extend([tuple(reversed(range(i,i+n))),tuple(range(i+n,i+2*n))])
for end in [-1,1]:
 z=end*1.065
 tube('Gunmetal',(-.58,.275,z),(.58,.275,z),.046)
 for sign in [-1,1]:
  def pipe(mat,x,y,start,stop,r,n=16,r2=None):
   tube(mat,(x*sign,y,start*end),(x*sign,y,stop*end),r,n,r2)
  pipe('Bronze',.49,.275,1.01,1.119,.071)
  pipe('Rivet',.49,.275,1.118,1.14,.042,6)
  pipe('Gunmetal',.22,.275,.72,1.07,.032)
  tube('Bronze',(.32*sign,.61,end*.8),(.45*sign,.716,end*.91),.042)
  pipe('Gunmetal',.45,.716,.84,.965,.067,24,.129)
  pipe('Bronze',.45,.716,.964,1.006,.136,24)
  pipe('Rivet',.45,.716,1.005,1.016,.115,24)
  pipe('Headlamp' if end<0 else 'BrakeLamp',.45,.716,1.015,1.035,.105,24,.093)
  for k in range(6):
   a=k*tau/6
   pipe('Gunmetal',.45+.124*cos(a),.716+.124*sin(a),1.006,1.013,.009,6)
  x=.444*sign
  def helix(k):
   return (x+.041*cos(k*pi/4),.316+k*.007,end*.69+.041*sin(k*pi/4))
  tube('Gunmetal',(x,.26,end*.69),(x,.69,end*.69),.023)
  for k in range(48):tube('Bronze',helix(k),helix(k+1),.011,5,cap=False)
  if end>0:
   pipe('Gunmetal',.4,.42,.78,1.105,.093,24)
   pipe('Rivet',.4,.42,1.097,1.118,.101,24)
   pipe('Gunmetal',.4,.42,1.118,1.12,.078,24)
   for k in range(4):pipe('Bronze',.4,.42,.88+k*.055,.895+k*.055,.099)
   for k in range(5):pipe('Rivet',.19,.52+k*.056,.927,.973,.018,6)
for name,(verts,faces) in parts.items():
 col,metal,rough=palette[name]
 m=b.data.materials.new(name);inputs=m.node_tree.nodes.get('Principled BSDF').inputs
 c=[(x/255)**2.2 for x in bytes.fromhex(col)]+[1]
 inputs['Base Color'].default_value=c
 inputs['Roughness'].default_value=rough;inputs['Metallic'].default_value=metal
 if name in ('Headlamp','BrakeLamp'):
  inputs['Emission Color'].default_value=c;inputs['Emission Strength'].default_value=.4
 mesh=b.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.materials.append(m);mesh.update()
 ob=b.data.objects.new(name,mesh);b.context.collection.objects.link(ob)
b.ops.export_scene.gltf(filepath=str(root.parents[1]/'public/assets/trim.glb'))
b.ops.wm.save_as_mainfile(filepath=str(root.with_suffix('.blend')))
