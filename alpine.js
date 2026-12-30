// Bend each instanced grass blade from its root, twisting the upper edge.
const stems=[],straw=[]
for(let i=0;i<blades.length;i+=9){
 const x=blades[i]+.028,z=blades[i+2],height=blades[i+7]
 const angle=(i/9)*2.39996,dx=Math.cos(angle),dz=Math.sin(angle)
 const base=[x-.025*dx,0,z-.025*dz],right=[x+.025*dx,0,z+.025*dz]
 const bend=[x+.04*dz,height*.58,z-.04*dx]
 const leftMid=[bend[0]-.014*dx,bend[1],bend[2]-.014*dz]
 const rightMid=[bend[0]+.014*dx,bend[1],bend[2]+.014*dz]
 const tip=[x+dz*height*.41+dx*.035,height,z-dx*height*.41+dz*.035]
 stems.push(...base,...right,...leftMid,...right,...rightMid,...leftMid,...leftMid,...rightMid,...tip)
 const root=[.037,.095,.016],mid=[.17+dx*.055,.35,.036]
 straw.push(...root,...root,...mid,...root,...mid,...mid,...mid,...mid,.49,.66,.125)
}
turf.setAttribute('position',attribSun(stems))
turf.setAttribute('color',attribSun(straw))
turf.deleteAttribute('normal')
turf.computeVertexNormals()
// Scatter in barycentric coordinates so roots follow the actual displaced rock.
const sprigs=[],pigments=[]
for(let k=0;k<13;k++){
 const a=k*2.4,dx=Math.cos(a),dz=Math.sin(a),r=.32+noiseSun()*.41,h=.43+noiseSun()*.58
 const tip=[dx*r,h,dz*r],left=[dx*r*.48-dz*.22,h*.68,dz*r*.48+dx*.22],right=[dx*r*.48+dz*.22,h*.68,dz*r*.48-dx*.22]
 sprigs.push(0,0,0,...left,...tip,0,0,0,...tip,...right)
 const c=[.12+noiseSun()*.08,.27+noiseSun()*.12,.045]
 pigments.push(.035,.066,.016,...c,.42,.55,.095,.035,.066,.016,.42,.55,.095,...c)
}
const shrubGeo=new Ig()
shrubGeo.setAttribute('position',attribSun(sprigs));shrubGeo.setAttribute('color',attribSun(pigments));shrubGeo.computeVertexNormals()
const hills=new Map()
function plantSlope(mesh){
 const geo=mesh.geometry,idx=geo.index?.array,attr=geo.attributes.position
 const original=mesh.name==='Terrain',p0=new sC(),p1=new sC(),p2=new sC(),normal=new sC()
 for(let n=0;n<(idx?.length||attr.count);n+=3){
 p0.fromBufferAttribute(attr,idx?idx[n]:n);p1.fromBufferAttribute(attr,idx?idx[n+1]:n+1).sub(p0);p2.fromBufferAttribute(attr,idx?idx[n+2]:n+2).sub(p0)
 normal.crossVectors(p1,p2)
 const area=normal.length()*.5,slope=Math.abs(normal.normalize().y)
 if(slope<.41||p0.y<1||p0.y>38)continue
 const density=(.56+.43*Math.sin(p0.x*.31+Math.cos(p0.z*.42)))*slope*(p0.y>25?.3:1)
 const count=Math.min(12,Math.floor(noiseSun()+area*density*(original?.77:1.75)))
 for(let k=0;k<count;k++){
 const u=Math.sqrt(noiseSun()),v=noiseSun(),pt=p0.clone().addScaledVector(p1,u*(1-v)).addScaledVector(p2,u*v)
 if((original&&island.some(line=>line.some(p=>(p.x-pt.x)**2+(p.z-pt.z)**2<38)))||original&&pass.some(p=>(p.x-pt.x)**2+(p.z-pt.z)**2<35))continue
 const key=Math.floor(pt.x/30)+','+Math.floor(pt.z/30)
 if(!hills.has(key))hills.set(key,[[],[]])
 const bush=noiseSun()<.24,size=(bush?.48:.8)+noiseSun()*.98
 pt.y-=.09
 const tr=new _A().makeRotationY(noiseSun()*6.28);tr.scale(new sC(size,size*.87,size));tr.setPosition(pt)
 hills.get(key)[+bush].push(tr)
 }
 }
}
plantSlope(E.scene.getObjectByName('Terrain'))
landmarks.traverse(mesh=>{if(mesh.isMesh&&/Hills (637254|a9a176|8398b3|396442|718352|9b7562)/.test(mesh.material.name))plantSlope(mesh)})
const banks=[]
for(const pair of hills.values())for(const [kind,arr] of pair.entries()){
 if(!arr.length)continue
 const batch=new TE(kind?shrubGeo:turf,herbs,arr.length)
 arr.forEach((tr,k)=>{batch.setMatrixAt(k,tr);batch.setColorAt(k,new uA().setRGB(.7+noiseSun()*.55,.66+noiseSun()*.34,.48+noiseSun()*.4))})
 batch.receiveShadow=true;batch.computeBoundingSphere();Q.add(batch);banks.push(batch)
}
