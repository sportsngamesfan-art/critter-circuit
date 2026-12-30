"""Bell Key and the two limestone stacks flanking the lantern causeway."""
import bpy as b
from math import cos,sin,exp,hypot,tau
from mathutils import Vector,noise
from pathlib import Path
b.ops.wm.read_factory_settings(use_empty=True)
noise.seed_set(431)
def f(x,z):
 return noise.fractal(Vector((x,z,8.17)),.88,2.09,4,noise_basis='PERLIN_NEW')
def smooth(a,b,t):
 u=max(0,min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
def rgb(c):
 return [(v/255)**2.2 for v in bytes.fromhex(c)]
def mix(a,b,t):
 return [i+(j-i)*t for i,j in zip(a,b)]
vs=[];cs=[];fs=[]
def vertex(x,y,z,c):
 vs.append((x,-z,y));cs.append((*c,1))
def flush(name):
 mesh=b.data.meshes.new(name);mesh.from_pydata(vs,[],fs);mesh.update()
 for face in mesh.polygons:face.use_smooth=True
 layer=mesh.color_attributes.new(name='Tint',type='FLOAT_COLOR',domain='POINT')
 layer.data.foreach_set('color',[v for c in cs for v in c])
 mat=b.data.materials.new(name)
 tree=mat.node_tree
 tree.links.new(tree.nodes.new('ShaderNodeVertexColor').outputs[0],tree.nodes.get('Principled BSDF').inputs['Base Color'])
 mesh.materials.append(mat)
 b.context.collection.objects.link(b.data.objects.new(name,mesh))
 vs.clear();cs.clear();fs.clear()
# Keep the village pad, quest lane, grove anchors and palms at the founding elevation.
def key(x,z,r,n):
 bank=smooth(6.7,12,abs(z))*smooth(12,17,r)*smooth(29,24,r)
 bank*=smooth(6,10,max(abs(x-10),abs(z-10)))
 bank*=smooth(4,9,hypot(x-11,z+9))
 bank*=smooth(2,6,hypot(x-1,z-13))
 crown=2.25+1.4*sin(x*.19+z*.07)+1.6*n
 dune=smooth(30,35,r)*smooth(44,36,r)*smooth(6.8,13,abs(z))
 coast=r+smooth(37,52,r)*(5*n+2*sin(z*.19)+1.3*cos(x*.31))
 return 3.966+bank*max(.26,crown)+dune*(1.5+n)-2.6*smooth(37,44,coast)-5*smooth(44,57,coast)
for cx,cz,size,h in [(989,18,65,0),(916,-16,24,16),(872,52,26,22),(834,-6,15,9)]:
 width=size*2+1
 for iz in range(-size,size+1):
  for ix in range(-size,size+1):
   X=ix+cx;Z=iz+cz;r=hypot(ix,iz)
   x=X*.063;z=Z*.063
   n=f(x+.38*f(x,z),z+.42*f(x+3,z-11))
   if h:
    k=r/size+.13*n
    y=-4+(h+4)*smooth(.91,.13,k)+2*n
    c=mix(rgb('46586a'),rgb('ada69a'),smooth(-.5,.5,n))
    c=mix(c,rgb('479152'),smooth(.68,.85,y/h))
   else:
    y=key(ix,iz,r,n)
    c=mix(rgb('337044'),rgb('acca57'),smooth(-.69,.64,n))
    c=mix(c,rgb('ffcc85'),smooth(3.95,2,y))
    c=mix(c,rgb('8d6452'),smooth(.4,-2,y))
   i=len(vs);vertex(X,y,Z,c)
   if ix>-size and iz>-size and max(y,vs[i-1][2],vs[i-width][2],vs[i-width-1][2])>-2.5:
    fs.append((i-width-1,i-1,i,i-width))
flush('Foreshore')
# Pair of folded leaf surfaces with dark midribs and pale tips.
for k in range(19):
 a=k*2.399;reach=.34+.48*(.5+.5*cos(k*17))
 for j in range(6):
  u=j*.2
  for s in [-1,0,1]:
   w=s*.111*sin(u*3.11)
   y=u*(1.53-reach)-.45*u*u-.08+abs(w)*.42
   i=len(vs)
   vertex(u*reach*cos(a)+w*sin(a),y,u*reach*sin(a)-w*cos(a),mix(rgb('124435'),rgb('f7b647' if k%7==0 else '95cf44'),u*(.79 if s==0 else 1)))
   if j and s>-1:fs.append((i-4,i-1,i,i-3))
flush('GoldFern')
b.ops.export_scene.gltf(filepath=str(Path(__file__).resolve().parents[1]/'public/assets/shore.glb'))
