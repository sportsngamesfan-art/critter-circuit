import bpy as b,random
from math import *
from mathutils import Vector as V
from pathlib import Path
root=Path(__file__).resolve().parents[1]/'public/assets'
b.ops.wm.read_factory_settings(use_empty=True)
random.seed(77)
U=V((0,0,1));R=random.uniform
def cone(p,q,r,s,mat,n=6):
 d=(q-p).normalized();x=d.orthogonal().normalized();y=d.cross(x)
 vs,fs=batch.setdefault(mat,([],[]));base=len(vs)
 for pt,w in [(p,r),(q,s)]:
  for i in range(n):
   a=i*tau/n;vs.append(pt+w*(x*cos(a)+y*sin(a)))
 for i in range(n):
  j=base+i;k=base+(i+1)%n;fs.append((j,k,k+n,j+n))
 fs.append(tuple(range(base+n,base+n*2)))
def blade(root,axis,width,droop,color):
 vs,fs=batch.setdefault(color,([],[]))
 n=len(vs);side=axis.cross(U).normalized()*width
 side.z=R(-.5,.5)*width
 mid=root+axis*.48+U*(width*.34)
 if tree=='Oak':
  tip=root+axis-U*droop
  vs.extend([root,root.lerp(mid,.54)-side*.79,mid-side,mid.lerp(tip,.52)-side*.71,tip,mid.lerp(tip,.52)+side*.71,mid+side,root.lerp(mid,.54)+side*.79,mid+U*(width*.27)])
  for i in range(8):fs.append((n+i,n+(i+1)%8,n+8))
  counts[tree]+=1
  return
 vs.extend([root,mid-side,root+axis-U*droop,mid+side,mid+U*(width*.32)])
 for i in range(4):fs.append((n+i,n+(i+1)%4,n+4))
 counts[tree]+=1
def leaves(o,size,color):
 for j in range(3 if pine else 6):
  a=j*2.399+R(-.34,.34)
  axis=V((cos(a),sin(a),R(-.35,.74)))*size*R(.5,.95)
  cone(o,o+axis,.017,.003,'533421',3)
  for i in range(9 if pine else 12):
   angle=a+(-1)**i*R(.55,1.6)
   root=o+axis*(.05+.95*i/(8 if pine else 11))
   length=R(.34,.54) if pine else R(.27,.49)
   vec=V((cos(angle),sin(angle),R(-.36,.66)))*length
   blade(root,vec,length*(.15 if pine else .31),length*R(.04,.28),random.choice([color,color,'36704e' if pine else '80a739']))
counts={}
for tree in ['Fir','Oak','Palm']:
 batch={};counts[tree]=0
 pine=tree=='Fir';palm=tree=='Palm'
 for j in range(9):
  point=lambda k:U*k+V((.013*k*k if palm else .13*sin(k*.6),0,0))
  cone(point(j),point(j+1),.38-j*.035,.345-j*.035,'633c27',10)
 for j in range(8):
  a=j*2.4;cone(U*.72,V((cos(a),sin(a),0)),.21,.05,'49301f')
 for j in range(30 if pine else 13):
  a=j*2.4;d=V((cos(a),sin(a),0));v=d.cross(U)
  origin=point(9 if palm else 1.3+j*.247)
  length=(2.55-j*.074) if pine else R(2.1,3.35)
  tip=origin+d*length+U*(.25 if pine else 0 if palm else R(2.6,4.8))
  if palm:
   prev=origin
   for k in range(1,23):
    t=k/22;pt=origin+d*4*t+U*(1.6*sin(t*pi)-1.5*t)
    cone(prev,pt,.055,.04,'597425',4)
    for side in [-1,1]:blade(pt,v*side*(.22+.95*sin(pi*t))+d*.48,.103,R(.42,.86),'437326' if k%2 else '78992c')
    prev=pt
   continue
  elbow=origin.lerp(tip,.46)+v*R(-.22,.22)-U*(.15 if pine else .36)
  cone(origin,elbow,.083 if pine else .17,.062 if pine else .105,'633c27',8)
  cone(elbow,tip,.062 if pine else .105,.025,'633c27')
  for t in [.17,.45,.68]:
   branch=origin.lerp(elbow,t)
   twig=branch+v*R(-.35,.35)-U*.26
   cone(branch,twig,.024,.006,'533421',4)
   if pine:leaves(twig,.42,'184b39')
  for k in range(5):
   p=elbow.lerp(tip,.237*k);q=p+v*(-1)**k*(.43 if pine else .87)+U*(.25 if pine else 1.)
   cone(p,q,.046,.01,'533421',4)
   leaves(q,.71 if pine else 1.23,random.choice(['184b39','386836','588143'] if pine else ['54802e','779535','a4b443']))
 # Ridges of tapering bark and asymmetrical root spurs.
 for j in range(16):
  a=j*tau/16
  d=V((cos(a),sin(a),0))
  h=R(.64,2.6)
  cone(point(0)+d*.36,point(h)+d*(.36-h*.04),R(.024,.059),.011,'49301f',4)
 for color,(vs,fs) in batch.items():
  mesh=b.data.meshes.new(tree);mesh.from_pydata(vs,[],fs);mesh.update()
  if color not in ('633c27','49301f','533421','597425'):
   uv=mesh.uv_layers.new()
   coords=[(.5,0),(0,.48),(.5,1),(1,.48),(.5,.48)]
   if tree=='Oak':coords=[(.5,0),(.105,.26),(0,.48),(.145,.75),(.5,1),(.855,.75),(1,.48),(.895,.26),(.5,.48)]
   for loop in mesh.loops:uv.data[loop.index].uv=coords[loop.vertex_index%len(coords)]
  mat=b.data.materials.new(color);mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=[(x/255)**2.2 for x in bytes.fromhex(color)]+[1]
  if color in ('633c27','49301f','533421','597425'):
   for poly in mesh.polygons:poly.use_smooth=True
  mesh.materials.append(mat);ob=b.data.objects.new(tree+'_'+color,mesh);b.context.collection.objects.link(ob)
print(counts)
b.ops.export_scene.gltf(filepath=str(root/'trees.glb'))
b.ops.wm.save_as_mainfile(filepath=str(Path(__file__).with_suffix('.blend')))
