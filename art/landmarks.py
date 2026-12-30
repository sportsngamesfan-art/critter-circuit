from math import hypot
"""Rebuild scenery from road centre lines, in metres."""
import bpy as b,json,random
from math import *
from mathutils import Vector as V,noise
from pathlib import Path
root=Path(__file__).resolve().parents[1]/'public/assets'
data=json.loads((root/'regions.json').read_text())
b.ops.wm.read_factory_settings(use_empty=True)
random.seed(62)
R=random.uniform
U=V((0,1,0))
materials={}
def grid(rows,col):
 if col not in materials:
  mat=materials[col]=b.data.materials.new('Cascade' if col=='81deef' else 'Hills '+col)
  shader=mat.node_tree.nodes.get("Principled BSDF").inputs
  shader['Base Color'].default_value=[(k/255)**2.2 for k in bytes.fromhex(col)]+[1]
  shader['Roughness'].default_value=.26 if col=='81deef' else .86
  mat.use_backface_culling=False
 vs,fs=pieces.setdefault(col,([],[]))
 for j,row in enumerate(rows):
  for i,p in enumerate(row):
   n=len(vs);w=len(row)
   vs.append((p.x,-p.z,p.y))
   if i*j:fs.append((n-w-1,n-w,n,n-1))
def solid(o,a,h,w,col,tip=1):
 grid([[o+D*x*a*k+S*z*w*k+U*y for x,z in [(-1,-1),(1,-1),(1,1),(-1,1),(-1,-1)]] for y,k in [(0,1),(h,tip),(h,0)]],col)
def cottage(o):
 c=random.choice(['ae4a33','f6d297','fff2d7','ac653c'])
 solid(o-U,3.1,5,2.6,c)
 for k in [-1,1]:
  for x in [-2,2]:
   a=o+D*x+S*k*2.65+U*2
   solid(a-U,.74,2,.09,'482d23')
   for dx in [-.3,.3]:
    for dy in [-.45,.45]:solid(a+D*dx+U*(dy-.37),.24,.74,.12,'ffcd65')
  solid(o+S*k*2.66,.74,2.9,.12,'412620')
  for x in [-3,0,3]:solid(o+D*x+S*k*2.65,.12,4,.12,'fff2d7')
 for y in [0,3.6]:solid(o+U*y,3.2,.2,2.76,'633724')
 for j in range(8):
  solid(o+U*(3.9+j*.32),3.5,.34,3.2-j*.39,'e0f6ff' if idx==2 else ('7e3333' if j%2 else 'a44935'))
 solid(o+D*2+S*.8+U*5,.38,2.7,.38,'773f29')
 solid(o+D*2+S*.8+U*7.5,.5,.25,.5,'332e2b')
def peak(o,h,r):
 col=['637254','a9a176','8398b3','b35934','9b7562','396442','718352','493f4a'][idx]
 for j in range(12):
  tint=col
  if idx==2 and j>6:tint='ecf6ff'
  if idx==3:tint=['cc7145','b95637','dd9259'][j%3]
  def vertex(a,t):
   rim=V((cos(a),0,sin(a)))
   n=noise.fractal(o*.135+rim*1.8+U*t*2,1,2,4)
   scale=(1-t)**(.18 if idx==3 else .8)
   return o+rim*(r*scale*(1+.29*n))+U*(h*(t+.12*n*scale)-6)
  grid([[vertex(i*pi/10,t/12) for i in range(21)] for t in [j,j+1]],tint)
for idx,region in enumerate(data):
 pieces={}
 path=list(map(V,region['points']))
 for j in range(6,len(path)-4,11):
  p=path[j]
  if p.x<120:continue
  D=path[j+1]-path[j-1];D.y=0;D.normalize()
  S=D.cross(U)
  for sign in [-1,1]:
   if sign>0 and idx in (1,4):continue
   a=p+S*sign*38
   if min(hypot(x[0]-a.x,x[2]-a.z) for r in data for x in r["points"])>32:peak(a,R(25,58) if idx==2 else R(13,31),R(15,22))
   side=p+S*sign*13
   if min((x-side).length for x in path)<11:continue
   if idx in [0,2,6] and (j%3==0 or idx==0):
    cottage(side)
    for k in range(-4,5):solid(side+D*k-S*sign*4,.09,1.4,.09,'efdab5')
    for y in [.5,1.1]:solid(side-S*sign*4+U*y,4.2,.09,.06,'c9915d')
   if idx==5 and abs(j-69)>6:
    for l in range(8):
     base=side+D*R(-4,4)
     solid(base,.28,7,.28,'503831',.4)
     for k in range(8):
      ang=k*pi/4+l
      grid([[base+U*(7+sin(t*pi)*1.7-t)+V((cos(ang),0,sin(ang)))*4*t+V((-sin(ang),0,cos(ang)))*w*sin(t*pi) for w in [-.8,.8]] for t in [0,.25,.6,.85,1]],random.choice(['497439','255737','719735']))
 if idx==5:
  D=V((.92,0,.39));S=D.cross(U)
  p=V((724,7,56))
  solid(p-S*5-U*2,6,21,3,'395b48')
  for k in [-1,1]:
   for j in range(6):solid(p+D*k*R(4.9,6)+U*(j*3-2)-S,1.35,4,2,'425843',.85)
  for j in range(12):
   grid([[p+D*(x/12-.5)*7+U*(19-t*t*20)+S*(-2+2*t+sin(x*8)*.2) for x in [j,j+1]] for t in [0,.12,.28,.45,.72,1]],'81deef')
 group=b.data.objects.new('Zone'+str(idx),None);b.context.collection.objects.link(group)
 for col,(vs,fs) in pieces.items():
  mesh=b.data.meshes.new(col);mesh.from_pydata(vs,[],fs);mesh.update()
  mesh.materials.append(materials[col])
  ob=b.data.objects.new(col,mesh);b.context.collection.objects.link(ob);ob.parent=group
b.ops.export_scene.gltf(filepath=str(root/'landmarks.glb'))
b.ops.wm.save_as_mainfile(filepath=str(Path(__file__).with_suffix('.blend')))
