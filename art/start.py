import bpy as b
from pathlib import Path
from math import *
b.ops.wm.read_factory_settings(use_empty=True)
batch={}
def ring(rows,c):
 vs,fs=batch.setdefault(c,([],[]))
 for j,row in enumerate(rows):
  for k,(x,y,z) in enumerate(row):
   i=len(vs);n=len(row);vs.append((x,-z,y))
   if j*k:fs.append((i-n-1,i-1,i,i-n))
def box(x,y,z,a,h,d,c,top=1):
 ring([[(x+a*i*s,y+t,z+d*j*s) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1),(-1,-1)]] for s,t in [(0,0),(1,0),(top,h),(0,h)]],c)
def disk(x,y,z,r,h,c,t=.8,n=12):
 ring([[(x+r*s*cos(i*tau/n),y+l,z+r*s*sin(i*tau/n)) for i in range(n+1)] for s,l in [(0,0),(1,0),(t,h),(0,h)]],c)
wood='613623'
disk(989,-6,18,48,7,'916149',.89,70)
disk(989,1,18,43,2.82,'dfb96e',.86,70)
disk(989,3.82,18,37,.18,'86a745',1,70)
for x in range(799,1018):
 y=min(4,3+(x-799)/190)
 box(x,y-.43,18,.505,.448,6.3,'52545c')
 if x%6<3:box(x,y+.02,18,.5,.025,.1,'fff4c3')
 for z in [12,24]:
  box(x,y+.02,z,.50,.035,.11,'ffdfa0')
  if 818<=x<=954:
   for w in [.45,1]:box(x,y+w,z,.505,.11,.095,wood)
   if x%4==0:
    box(x,y,z,.18,1.38,.18,'ab7444')
    box(x,y+1.38,z,.22,.17,.22,'ffc854')
   if x%12==0:disk(x,-6,z,.85,y+6,wood)
for x,y,z,col in [(999,4,28,'bb4d2f'),(785,3,4,'265b53')]:
 side=-1 if x==999 else 1
 box(x,y,z,5,5,4,col)
 for j in range(10):
  box(x,y+5+j*.27,z,5.68,.28,4.8-j*.46,'354550' if j%2 else '34434c')
 for k in [-1,1]:
  for m in [-1,1]:
   box(x+4.9*k,y,z+4*m,.2,5,.2,wood)
  box(x+3.45*k,y+1,z+4*side,1,2.1,.15,wood)
  for l in [-1,1]:
   for m in range(2):box(x+3.45*k+.45*l,y+1.17+m*.94,z+4.16*side,.4,.85,.04,'ffc955')
 for j in range(11):box(x,y+j*.32,z+4*side,2,.30,.08,'502f24' if j%2 else '68462c')
 for j in range(12):box(x-2.75+j*.5,y+3.5,z+4.48*side,.25,.34,.79,'fff2ce' if j%2 else col)
 box(x+3,y+5,z+2,.58,3,.55,'773f29')
for c,(vs,fs) in batch.items():
 m=b.data.meshes.new(c);m.from_pydata(vs,[],fs);m.update()
 mat=b.data.materials.new(c)
 mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=[(n/255)**2.2 for n in bytes.fromhex(c)]+[1]
 m.materials.append(mat);b.context.collection.objects.link(b.data.objects.new(c,m))
p=Path(__file__)
b.ops.export_scene.gltf(filepath=str(p.parents[1]/'public/assets/start.glb'))
b.ops.wm.save_as_mainfile(filepath=str(p.with_suffix('.blend')))
