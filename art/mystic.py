"""Bramble Island botanical kits and eroded ridge silhouettes. Local +Y is up."""
import bpy as b
from pathlib import Path
from math import sin,cos,tau
from random import Random
b.ops.wm.read_factory_settings(use_empty=True)
rand=Random(311)
R=rand.uniform
batch={}
def surface(name,x,z,profile,n=12,lean=0,rough=0):
 verts,faces,colors=batch.setdefault(name,([],[],[]))
 phase=R(0,tau)
 for j,(h,r,color) in enumerate(profile):
  for k in range(n):
   a=k*tau/n
   rad=r*(1+rough*(sin(a*3+phase)+.5*cos(a*7+j*.3)+R(-.3,.3)))
   i=len(verts);verts.append((x+rad*cos(a)+h*lean,-z-rad*sin(a),h))
   if j:
    nxt=i+1 if k<n-1 else i-k
    faces.append((i-n,i,nxt,nxt-n))
    tint=R(.87,1.06)
    colors.append(tuple((v/255)**2.2*tint for v in bytes.fromhex(color))+(1,))
def lantern(name,x,h,z,r):
 surface(name+'Glow',x,z,[(h-r,0,'fff7c4'),(h-r*.6,r*.82,'ffb234'),(h+r*.6,r*.82,'ffe683'),(h+r,0,'ffb234')],8)
for i in range(9):
 x,z=R(-1,1),R(-1,1)
 h=R(3,7);l=R(-.18,.18)
 stalk=[(-.6,.104,'355932')]
 for j in range(1,8):
  y=h*j/7
  stalk.extend([(y-.07,.09,'749c31'),(y-.04,.119,'cad673'),(y,.09,'385a24')])
  if j>3:
   for side in [-1,1]:
    surface('Bamboo',x+y*(l-side*1.5),z,[(y,.01,'345c24'),(y+.21,.105,'4e982f'),(y+.52,0,'adc74a')],5,side*1.5)
 surface('Bamboo',x,z,stalk,7,l)
for x,z,h in [(0,0,4.6),(1.3,.9,2.2),(-1,-.53,1.4),(.2,-1,.86)]:
 surface('Fungi',x,z,[(-.6,.18*h,'744568'),(.29*h,.10*h,'a17ab1'),(.7*h,.085*h,'fee2bd'),(.77*h,.24*h,'ea9cce')])
 surface('FungiGlow',x,z,[(.69*h,.11*h,'f686b5'),(.72*h,.44*h,'72faff'),(.76*h,.45*h,'23c1ef')],20)
 surface('Fungi',x,z,[(.75*h,.455*h,'512288'),(.88*h,.37*h,'7f43bb'),(.985*h,.17*h,'bc57b6'),(h,0,'e593ba')],20)
 for j in range(8):
  a=j*tau/8
  lantern('Fungi',x+.389*h*cos(a),.852*h,z+.389*h*sin(a),h*R(.022,.049))
for j in range(7):
 x,z=R(-1,1),R(-1,1);h=R(1.5,6)
 surface('QuartzGlow',x,z,[(-.5,.55,'4e7a98'),(.76*h,.4,'3ca7db'),(h,0,'a9ffec')],5,x*.25)
for name,stone,top in [('Mesa','a9482a','f69d51'),('Frost','586c89','edfaff'),('Hill','255757','70a65b')]:
 for j in range(4):
  h=R(8,21)
  profile=[(-18,12,stone)]
  for i in range(1,16):
   u=i/16
   profile.append((h*u,9*(1-u**(4 if name=='Mesa' else 1))*(1+.065*sin(i*3)),top if i>10 or (name=='Mesa' and i%3==0) else stone))
  surface(name,R(-6,6),R(-3,3),profile+[(h,0,top)],32,R(-.15,.15),.21)
for i in range(3):
 y=3+i*2.35;r=2.5-.46*i
 surface('Shrine',0,0,[(y-3.8,r*.52,'6e3e3e'),(y-.6,r*.52,'aa4631'),(y-.35,r*.65,'ffbc48'),(y,r,'423461'),(y+.1,r,'f8a23d'),(y+.38,r*.73,'266b6c'),(y+1.04,r*.29,'315159')],8)
 for j in range(8):lantern('Shrine',r*.84*cos(j*tau/8),y-.43,r*.84*sin(j*tau/8),.19)
lantern('Shrine',0,9,0,.57)
for name,(vs,fs,colors) in batch.items():
 mesh=b.data.meshes.new(name);mesh.from_pydata(vs,[],fs);mesh.update()
 layer=mesh.color_attributes.new(name='Tint',type='FLOAT_COLOR',domain='CORNER')
 for poly,color in zip(mesh.polygons,colors):
  for i in poly.loop_indices:layer.data[i].color=color
 mat=b.data.materials.new(name)
 mat.node_tree.links.new(mat.node_tree.nodes.new('ShaderNodeVertexColor').outputs[0],mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
 mesh.materials.append(mat)
 b.context.collection.objects.link(b.data.objects.new(name,mesh))
b.ops.export_scene.gltf(filepath=str(Path(__file__).resolve().parents[1]/'public/assets/mystic.glb'))
