// Group by corridor to cull distant botanical kits and their shadow casters.
const mysticBanks=[]
const mysticKit=(await B.loadAsync('assets/mystic.glb')).scene
for(const mesh of mysticKit.children){
 const mat=mesh.material
 mat.side=2;mat.metalness=.04;mat.roughness=.74
 if(mesh.name.endsWith('Glow')){
  mat.emissive.set(mesh.name==='QuartzGlow'?0x2d99c8:mesh.name==='FungiGlow'?0x43bada:0xff9525)
  mat.emissiveIntensity=1.1
 }
}
function mysticSet(region,arrange){
 const groups=new Map()
 function add(name,x,y,z,scale,angle=0){
  const ridge=/Hill|Mesa|Frost/.test(name)
  if(!ridge&&island.some(line=>line.some(p=>(p.x-x)**2+(p.z-z)**2<64)))return
  if(ridge&&island.some(line=>line.some(p=>(p.x-x)**2+(p.z-z)**2<900)))return
  if(!ridge)indexBarrier(x,z,x,z,y-.7,y+6*scale,name==='Shrine'?1.36*scale:.84*scale)
  const tr=new _A().makeRotationY(angle)
  tr.scale(new sC(scale,scale,scale)).setPosition(new sC(x,y,z))
  if(!groups.has(name))groups.set(name,[])
  groups.get(name).push([tr,new sC(x,y,z)])
 }
 arrange(add)
 for(const mesh of mysticKit.children){
  const points=groups.get(mesh.name.replace(/Glow$/,''))
  if(!points)continue
  const bank=new TE(mesh.geometry,mesh.material,points.length)
  bank.receiveShadow=true
  const ridge=/Hill|Mesa|Frost/.test(mesh.name)
  bank.castShadow=!ridge&&!g&&!mesh.name.endsWith('Glow')
  Q.add(bank);mysticBanks.push({bank,points,region,ridge})
 }
}
mysticSet(-1,add=>{
 for(const [name,x,z,s] of [['Shrine',1000,9,1],['Bamboo',993,11,1],['Bamboo',995,8,.82],['Bamboo',1004,14,1],['Fungi',982,26,.85],['Fungi',977,24,.54],['Quartz',984,9,.6],['Bamboo',978,11,1.1],['Fungi',990,31,.67]])add(name,x,3.93,z,s,x)
})
island.forEach((path,i)=>mysticSet(i,add=>{
 const garden=['Bamboo','Shrine','Quartz','Quartz','Shrine','Fungi','Bamboo','Fungi'][i]
 const mountain=['Hill','Hill','Frost','Mesa','Mesa','Hill','Hill','Mesa'][i]
 for(let j=18;j<path.length-14;j+=7){
  const point=path[j],d=path[j+1].clone().sub(path[j-1]).normalize()
  const sign=j%2?-1:1
  if(j%21===18)add(mountain,point.x-d.z*sign*42,point.y-5,point.z+d.x*sign*42,.94,j)
  if(garden==='Shrine'&&j%35!==18)continue
  const r=sign*(10.5+1.6*Math.sin(j))
  add(garden,point.x-d.z*r,point.y-.18,point.z+d.x*r,.84+.18*Math.cos(j),j)
 }
}))
function mysticFrame(){
 const p=activePoint()
 for(const {bank,points,region,ridge} of mysticBanks){
  bank.visible=(m==='hud'||m==='pause')&&(region<0||!!chunks[region].model?.visible)
  if(!bank.visible)continue
  let n=0
  for(const [tr,pt] of points){
   if(p.distanceToSquared(pt)>(ridge?26000:g?2600:8100))continue
   if(!ridge&&foot&&pt.distanceToSquared(A.position)<144&&obscuresPlayer(pt))continue
   bank.setMatrixAt(n++,tr)
  }
  bank.count=n;bank.instanceMatrix.needsUpdate=true
  bank.frustumCulled=false
 }
}
