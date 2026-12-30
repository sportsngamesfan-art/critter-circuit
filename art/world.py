import bpy as b, random,json
from math import *
from mathutils import Vector as V
from pathlib import Path
root=Path(__file__).resolve().parents[1]/'public/assets'
s=json.loads((root/'road.json').read_text())
b.ops.wm.read_factory_settings(use_empty=True)
random.seed(4)
names='Bramble Pass,Coconut Coast,Frostbite Peaks,Cinnamon Canyon,Amber Bay,Mosswood Forest,Tinker Town,Ember Ridge'.split(',')
anchors=list(map(V,[s[11],(211,2,-42),(383,3,-145),(539,29,-221),(722,14,-170),(799,3,18),(640,10,120),(389,18,87),s[-25]]))
routes=[]
palette='699248 eec680 ffffff d58a4d e7ac68 456942 b79a7b 483f45'.split()
def strip(rows,color):
 m=mats.setdefault(color,([],[]))
 for j,row in enumerate(rows):
  for k,v in enumerate(row):
   i=len(m[0])
   m[0].append((v.x,-v.z,v.y))
   if j*k:
    n=len(row)
    m[1].append((i-1,i,i-n,i-n-1))
up=V((0,1,0))
def trunk(p,h,r,color,lean=V()):
 strip([[p+lean*f+up*h*f+V((cos(a),0,sin(a)))*r*scale for a in [i*pi/4 for i in range(9)]] for f,scale in [(0,1),(.77,.68),(1,.08)]],color)
for region,name in enumerate(names):
 mats={}
 start,end=anchors[region:region+2]
 d=end-start
 left=d.cross(up).normalized()
 def curve(f):
  return start+d*(f*f*(3-2*f))+V((d.x,0,d.z))*(f-f*f*(3-2*f))+left*sin(f*pi)**2*sin(f*pi*(region%3+2))*[10,18,19,15,21,22,9,25][region]
 p=[start]
 for i in range(1,2001):
  a=curve(i/2000)
  if (a-p[-1]).length>=1.57:p.append(a)
 if (end-p[-1]).length<.8:p.pop()
 p.append(end)
 if region==0:
  for x in p:x.y+=3.8*exp(-((x.x-151)/21)**2)
 def taper(j):return min(1,j/16 if region==0 else (len(p)-1-j)/16 if region==7 else 1)
 routes.append(dict(name=name,points=[list(x) for x in p]))
 sides=[]
 for j,x in enumerate(p):
  prev=anchors[region-1] if region else start-d
  nex=anchors[region+2] if region<7 else end+d
  sides.append(((p[j+1] if j<len(p)-1 else nex)-(p[j-1] if j else prev)).cross(up).normalized() if 0<j<len(p)-1 else ((end-prev) if not j else (nex-start)).cross(up).normalized())
 def join(j,k):
  if region==0:return .19*k*max(0,1-j/14)
  if region==7:return -.06*k*max(0,1-(len(p)-1-j)/12)
  return 0
 for a,c,height,col in [(-18,18,-.08,palette[region]),(-5.2,5.2,0,'55535a' if region!=3 else '986344'),(-5,-4.87,.025,'ffdfa5'),(4.87,5,.025,'ffdfa5')]:
  strip([[x+y*k*(.28+.72*taper(j)**3 if c==18 else 1)+up*(height-join(j,k*(.28+.72*taper(j)**3) if c==18 else k)) for k in [a,c]] for j,(x,y) in enumerate(zip(p,sides))],col)
 for sign in [-1,1]:
  strip([[x+y*sign*(5.04+12.96*taper(j)**3+w*taper(j))-up*(.085+w*.86+join(j,sign*5)) for w in [0,6,18,45]] for j,(x,y) in enumerate(zip(p,sides)) if taper(j)>.5],palette[region])
 for j,(x,y) in enumerate(zip(p,sides)):
  if j%7==0 and j+2<len(p):strip([[p[k]+sides[k]*w+up*.03 for w in [-.08,.08]] for k in range(j,j+3)],'ffefa8')
  if j%5 or x.x<150 or region in [0,1,2,4,5]:continue
  for sign in [-1,1]:
   v=y*sign
   a=x+v*random.uniform(8,16)-up*.2
   h=random.uniform(4,9)
   if region in [1,4]:
    if sign==1:continue
    lean=v*2
    trunk(a,h, .36,'936240',lean)
    for i in range(8):
     angle=i*pi/4+j
     t=V((cos(angle),0,sin(angle)))
     strip([[a+lean+up*(h+sin(f*pi)*1.2-f*.9)+t*4*f+t.cross(up)*sin(f*pi)*w for w in [-.59,.59]] for f in [0,.3,.6,.85,1]],'5a9938' if i%2 else '287549')
   elif region in [0,2,5]:
    trunk(a,h,.38,'64422e')
    for i in range(3):trunk(a+up*h*(.2+i*.24),h*.54,2.3-i*.48,'eefafa' if region==2 and i else '235747' if i%2 else '3e7748')
   elif region==6:
    for height,r,col in [(0,3,'bb7044'),(h*.78,3.25,'563348')]:
     strip([[a+up*(height+z)+V((u,0,w))*sz for u,w in [(-1,-1),(1,-1),(1,1),(-1,1),(-1,-1)]] for z,sz in [(0,r),(h*.8 if not height else 2,r if not height else .1)]],col)
    for z in [1,3]:
     for u in [-1,1]:
      for axis in [V((1,0,0)),V((0,0,1))]:
       for side in [-1,1]:strip([[a+axis*side*3.03+axis.cross(up)*(u+w)+up*(z+dz) for w in [-.4,.4]] for dz in [0,1]],'ffce70')
   else:
    trunk(a,h*1.4,3,'b44729' if region==3 else '29232e')
    trunk(a,h*.42,3.1,'ea9454' if region==3 else 'ff541a')
 if region in [1,4]:
  strip([[x+y*k-up*.46 for k in [14,80]] for x,y in zip(p,sides)],'27aab9')
 b.ops.object.select_all(action='DESELECT')
 for color,(vs,fs) in mats.items():
  mesh=b.data.meshes.new(name)
  mesh.from_pydata(vs,[],fs)
  mesh.update()
  mat=b.data.materials.new(color)
  mat.diffuse_color=[(c/255)**2.2 for c in bytes.fromhex(color)]+[1]
  mat.node_tree.nodes.get("Principled BSDF").inputs["Base Color"].default_value=mat.diffuse_color
  mat.use_backface_culling=False
  mesh.materials.append(mat)
  ob=b.data.objects.new(name,mesh)
  b.context.collection.objects.link(ob)
  ob.select_set(True)
 b.ops.export_scene.gltf(filepath=str(root/f'regions{region}.glb'),use_selection=True)
(root/'regions.json').write_text(json.dumps(routes))
b.ops.wm.save_as_mainfile(filepath=str(Path(__file__).with_suffix('.blend')))
