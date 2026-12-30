"""Rainbell Mill. Build world-space GLB with separate terrain and water."""
import bpy as b
from pathlib import Path
from math import cos, sin, pi, exp
from mathutils import Vector, noise

b.ops.wm.read_factory_settings(use_empty=True)
mesh_vertices, mesh_faces, mesh_colors = [], [], []
palette = {
    'Terrain': '689064', 'Wood': '987154', 'Roof': '436b66',
    'Stone': '587472', 'Bamboo': '688b42', 'Water': '61c3c5',
    'Wheel': '694334', 'Copper': 'a06b46', 'Lanterns': 'ffc170',
}

def vertex(x,y,z,tint=1):
    mesh_vertices.append((x,-z,y))
    mesh_colors.append(tint)
    return len(mesh_vertices)-1

def flush(name):
    mesh=b.data.meshes.new(name)
    mesh.from_pydata(mesh_vertices,[],mesh_faces)
    mesh.update()
    tint=mesh.color_attributes.new(name='Tint',type='FLOAT_COLOR',domain='POINT')
    tint.data.foreach_set('color',[v for t in mesh_colors for v in (t,t,t,1)])
    uv=mesh.uv_layers.new()
    for poly in mesh.polygons:
        axis=max(range(3),key=lambda i:abs(poly.normal[i]))
        for i in poly.loop_indices:
            p=mesh.vertices[mesh.loops[i].vertex_index].co
            uv.data[i].uv=tuple(p[j]/2.4 for j in range(3) if j!=axis)
    material=b.data.materials.new(name)
    tree=material.node_tree
    rgb=[(v/255)**2.2 for v in bytes.fromhex(palette[name])]
    tint_node=tree.nodes.new('ShaderNodeVertexColor')
    tint_node.layer_name='Tint'
    # GLTF exports the vertex color alongside this base color factor.
    tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*rgb,1)
    mesh.materials.append(material)
    b.context.collection.objects.link(b.data.objects.new(name,mesh))
    mesh_vertices.clear()
    mesh_faces.clear()
    mesh_colors.clear()

def blend(t):
    t=max(0,min(t,1))
    return t*t*(3-2*t)

def height(x,z):
    lateral=abs(z-18)
    side=blend((lateral-3.5)/8)
    west=blend((739-x)/10)
    n=noise.fractal(Vector((x*.105,z*.105,7.3)),1.1,2.14,4,noise_basis='PERLIN_NEW')
    plateau=max(0,side*(.9+2.1*n))
    cliff=8*exp(-((x-727)/5.6)**2-((z-29)/7)**2)
    return 2.992+plateau+west*(2.3+.5*n)+cliff

xs=list(range(721,774))
zs=list(range(5,39))
for i,z in enumerate(zs):
    for j,x in enumerate(xs):
        n=noise.noise(Vector((x*.38,z*.38,3)))
        trail=blend((abs(z-18)-2.3)/3)
        v=vertex(x,height(x,z),z,.55+.45*trail+.09*n)
        if i and j:
            w=len(xs)
            mesh_faces.append((v-w-1,v-1,v,v-w))
flush('Terrain')

def box(x,y,z,w,h,d,angle=0,tint=1):
    start=len(mesh_vertices)
    for dy in [-1,1]:
        for dx,dz in [(-1,-1),(1,-1),(1,1),(-1,1)]:
            vertex(x+dx*w*cos(angle)-dz*d*sin(angle),y+dy*h,z+dx*w*sin(angle)+dz*d*cos(angle),tint)
    mesh_faces.extend(tuple(start+i for i in f) for f in [(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)])

# A raised mill, timber sluice and footpath offering a close view of the machinery.
for x in [736,741]:
    for z in [24,29]:
        box(x,4.28,z,.21,1.77,.24,tint=.83)
for j in range(16):
    box(738.5,4.3,23.7+j*.35,3.04,.08,.172,tint=.78+(j%4)*.06)
for j in range(11):
    y=4.45+j*.29
    box(736,y,26.7,.13,.138,2.77,tint=.77+(j%6)*.04)
    box(741,y,26.7,.13,.138,2.77,tint=.92+(j%4)*.03)
    box(738.5,y,29.4,2.5,.138,.11,tint=.74+(j%4)*.06)
    box(737.1,y,24,.97,.138,.11,tint=.8+(j%5)*.04)
    box(740.05,y,24,.98,.138,.11,tint=.8+(j%5)*.04)
for x in range(733,736):
    box(x,5,30,1,.12,1.1,tint=.74)
flush('Wood')
# A local-space water wheel makes the sluice visible from the road.
for k in range(24):
    a=k*pi/12
    x,y=1.56*cos(a),1.56*sin(a)
    for z in [-.37,.37]:
        start=len(mesh_vertices)
        for r,zz in [(1.45,z-.09),(1.68,z-.09),(1.68,z+.09),(1.45,z+.09)]:
            vertex(r*cos(a),r*sin(a),zz,.74+(k%5)*.044)
            vertex(r*cos(a+pi/12),r*sin(a+pi/12),zz,.74+(k%5)*.044)
        for j in range(4):
            u=(j+1)%4
            mesh_faces.append((start+j*2,start+j*2+1,start+u*2+1,start+u*2))
    if k%2==0:
        box(x,y,0,.132,.18,.5,angle=0,tint=.88)
for k in range(8):
    a=k*pi/4
    start=len(mesh_vertices)
    for z in [-.29,-.15]:
        for r,d in [(.13,-.07),(1.49,-.07),(1.49,.07),(.13,.07)]:
            vertex(r*cos(a)-d*sin(a),r*sin(a)+d*cos(a),z,.83)
    mesh_faces.extend(tuple(start+i for i in f) for f in [(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)])
flush('Wheel')
# Cedar roof shingles on a pitched roof.
for j in range(16):
    for k in range(-7,8):
        z=26.7+k*.46
        box(735.24+j*.435,8.86-abs(k)*.23,z,.22,.145,.25,tint=.73+((j*23+k*11)%8)*.039)
flush('Roof')

def boulder(x,y,z,rx,ry,rz,seed):
    start=len(mesh_vertices)
    for j in range(6):
        a=pi*j/5
        for k in range(9):
            t=k*2*pi/9
            scale=1+.18*sin(k*7+j*8+seed)
            vertex(x+rx*sin(a)*cos(t)*scale,y+ry*cos(a),z+rz*sin(a)*sin(t)*scale,.62+.04*((k*9+j*7+seed)%9))
            if j:
                i=start+j*9+k
                v=start+j*9+(k+1)%9
                mesh_faces.append((i-9,v-9,v,i))
for i in range(16):
    z=30+4*cos(i*2.4)
    x=726+4*sin(i*2.4)
    boulder(x,4+i*.47,z,2.2,1.6,2.1,i)
for i in range(7):
    x=735+i*.87
    z=13.5+cos(i)*1.6
    boulder(x,height(x,z),z,.96,1.08,1.12,i)
for i in range(10):
    x=751+i*.64
    z=24+cos(i)*1.9
    boulder(x,height(x,z),z,.69,.66,.64,i)
flush('Stone')
for i in range(41):
    x=730+(i*23%81)*.5
    z=7+(i*13%6)*.86 if i%2 else 33+(i*13%5)*.72
    if x > 758 and z > 31:
        continue  # Keep the Mosswood race corridor open.
    y=height(x,z)
    h=1.8+(i*19%7)*.33
    box(x,y+h*.5,z,.095,h*.5,.092,tint=.63+(i%8)*.042)
    for j in range(1,6):
        box(x,y+h*j/6,z,.115,.049,.113,tint=.49)
        box(x+(j%2-.5)*.6,y+h*j/6,z,.36,.021,.097,angle=i+j*.4,tint=.77)
flush('Bamboo')
# Jagged water ribbons cling to the cascade, each with an independent profile.
for j in range(21):
    for k in range(8):
        u=j/20
        v=vertex(730.9+u*2+.16*cos(k*1.7+j*.38),12.8-8.5*u,28.5+k*.33+.11*sin(j*.52+k),.64+(k%3)*.16)
        if j and k:
            mesh_faces.append((v-9,v-1,v,v-8))
flush('Water')
for x in [763,752,743,735]:
    box(x,4.06,21.65,.082,1.22,.08,tint=.85)
    box(x,5.21,21.7,.33,.075,.31,tint=.92)
flush('Copper')
for x in [763,752,743,735]:
    box(x,4.89,21.7,.182,.245,.172)
flush('Lanterns')

b.ops.export_scene.gltf(filepath=str(Path(__file__).resolve().parents[1]/'public/assets/mill.glb'),export_apply=True)
