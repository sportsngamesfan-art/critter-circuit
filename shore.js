// GLB is baked in world coordinates. Share its indexed surface with Rapier.
const shoreKit=(await B.loadAsync('assets/shore.glb')).scene
const shoreLand=shoreKit.getObjectByName('Foreshore')
const shoreFern=shoreKit.getObjectByName('GoldFern')
const shoreBanks=new lg()
Q.add(shoreBanks)
shoreBanks.add(shoreLand)
shoreLand.receiveShadow=true
shoreLand.material.roughness=.95
l.createCollider(iQ.ColliderDesc.trimesh(shoreLand.geometry.attributes.position.array,
 new Uint32Array(shoreLand.geometry.index.array)))
l.step()
{
 // Existing meadow instances now root on the raised embankments.
 const tr=new _A()
 for(let i=0;i<islandGrass.count;i++){
  islandGrass.getMatrixAt(i,tr)
  const xyz=tr.elements
  xyz[13]=J(xyz[12],xyz[14],4)-.09
  islandGrass.setMatrixAt(i,tr)
 }
 islandGrass.instanceMatrix.needsUpdate=true
 const ferns=new TE(shoreFern.geometry,shoreFern.material,g?92:196)
 ferns.material.side=2;ferns.receiveShadow=true
 let n=0
 for(const [x,z] of [[969,6],[965,29],[974,9],[981,27],[986,9],[980,1],[970,31],[1005,3],[996,42],[1010,31],[959,8],[960,28]]){
  for(let k=0;k<(g?7:16);k++){
   const a=k*2.4+x,r=.9*Math.sqrt(k)
   const u=x+r*Math.cos(a),v=z+r*Math.sin(a)
   if(Math.abs(v-18)<6.7)continue
   const s=.74+.39*Math.cos(a*7)
   tr.makeRotationY(a).scale(new sC(s,s,s)).setPosition(u,J(u,v,4)-.018,v)
   ferns.setMatrixAt(n++,tr)
  }
 }
 ferns.count=n;shoreBanks.add(ferns)
}
// Reuse sparse oak geometry on the outcrops without mutating the original draw banks.
const shoreOaks=[],shoreParts=[]
for(const [x,z] of [[969,7],[965,28],[973,32],[980,-2],[997,-5],[1005,38],[1012,9],
 [916,-16],[911,-13],[922,-14],[917,-20],[872,52],[868,56],[877,49],[834,-6],[831,-4]]){
 const y=J(x,z,20)
 const scale=.78+.23*Math.sin(x*7)
 const point=new sC(x,y-.34,z)
 const tr=new _A().makeRotationY(x).scale(new sC(scale,scale,scale)).setPosition(point)
 shoreOaks.push({tr,point})
 if(x>950)indexBarrier(x,z,x,z,y-.5,y+6,.4)
}
for(const [source,trees,level] of groves){
 if(trees!==locations.Oak||level==='near')continue
 const bank=new TE(source.geometry,source.material,shoreOaks.length)
 bank.receiveShadow=true;bank.castShadow=!g
 bank.frustumCulled=false
 shoreParts.push(bank);shoreBanks.add(bank)
}
function shoreFrame(){
 shoreBanks.visible=A.position.x>665&&Math.abs(A.position.z-18)<200
 if(!shoreBanks.visible)return
 let n=0
 for(const {tr,point} of shoreOaks){
  const distance=A.position.distanceToSquared(point)
  if(distance>18500||foot&&distance<144&&obscuresPlayer(point))continue
  for(const bank of shoreParts)bank.setMatrixAt(n,tr)
  n++
 }
 for(const bank of shoreParts){bank.count=n;bank.instanceMatrix.needsUpdate=true}
}
