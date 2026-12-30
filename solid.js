// Project wall edges into 12 m cells for the fixed-step player controller.
const obstacleCells=new Map(), indexedChunks=new WeakSet()
function indexBarrier(x,z,endX,endZ,low,high,width=0){
 const dx=endX-x,dz=endZ-z
 const item={x,z,dx,dz,low,high,width,length2:dx*dx+dz*dz}
 const pad=width+1.5
 for(let i=Math.floor((Math.min(x,endX)-pad)/12);i<=Math.floor((Math.max(x,endX)+pad)/12);i++){
  for(let k=Math.floor((Math.min(z,endZ)-pad)/12);k<=Math.floor((Math.max(z,endZ)+pad)/12);k++){
   const key=i*1024+k
   if(!obstacleCells.has(key))obstacleCells.set(key,[])
   obstacleCells.get(key).push(item)
  }
 }
}
function indexScenery(root){
 root.updateMatrixWorld(true)
 root.traverse(mesh=>{
  if(!mesh.isMesh||!/plaster|ae4a33|f6d297|fff2d7|ac653c|bb7044|503831|b44729|29232e|c9915d|efdab5|395b48|425843/i.test(mesh.material.name))return
  const attribute=mesh.geometry.attributes.position,indices=mesh.geometry.index?.array
  const points=[new sC(),new sC(),new sC()]
  for(let k=0;k<(indices?.length||attribute.count);k+=3){
   points.forEach((p,n)=>p.fromBufferAttribute(attribute,indices?indices[k+n]:k+n).applyMatrix4(mesh.matrixWorld))
   const low=Math.min(...points.map(p=>p.y)),high=Math.max(...points.map(p=>p.y))
   if(high-low<.05)continue
   let longest=0,start,end
   points.forEach((p,j)=>{
    const q=points[(j+1)%3],length=(p.x-q.x)**2+(p.z-q.z)**2
    if(length>longest){start=p;end=q;longest=length}
   })
   if(longest>.005)indexBarrier(start.x,start.z,end.x,end.z,low,high)
  }
 })
}
for(const trees of Object.values(locations))for(const {point} of trees){
 indexBarrier(point.x,point.z,point.x,point.z,point.y-1,point.y+7,.42)
}
indexScenery(landmarks)
indexScenery(E.scene)
function blockHouse(x,z,w,d){
 for(const sign of [-1,1]){
  indexBarrier(x-w,z+d*sign,x+w,z+d*sign,0,12)
  indexBarrier(x+w*sign,z-d,x+w*sign,z+d,0,12)
 }
}
blockHouse(999,28,5,4)
blockHouse(785,4,5,4)
for(const sign of [-1,1])indexBarrier(821,18+5*sign,953,18+5*sign,1,8,.12)
function constrain(pos,walking){
 if(!Number.isFinite(pos.x+pos.y+pos.z)||pos.y< -1.5)return true
 for(const chunk of chunks){
  if(chunk.model&&!indexedChunks.has(chunk.model)){
   indexScenery(chunk.model)
   indexedChunks.add(chunk.model)
  }
 }
 const radius=walking?.4:.88
 if(housePieceBlocks(pos,radius))return true
 function push(x,z,r){
  const dx=pos.x-x,dz=pos.z-z,distance=Math.hypot(dx,dz)
  if(distance>=r)return
  if(distance<.00001){pos.x+=r;return}
  pos.x+=dx*(r/distance-1);pos.z+=dz*(r/distance-1)
 }
 const walls=obstacleCells.get(Math.floor(pos.x/12)*1024+Math.floor(pos.z/12))
 if(walls)for(const wall of walls){
  if(pos.y+1.2<wall.low||pos.y>wall.high+.55)continue
  const u=wall.length2?qQ.clamp(((pos.x-wall.x)*wall.dx+(pos.z-wall.z)*wall.dz)/wall.length2,0,1):0
  const x=wall.x+wall.dx*u,z=wall.z+wall.dz*u
  if(x>=772&&x<=995&&Math.abs(z-18)<4.5)continue
  if(walking&&x>=735&&x<772&&Math.abs(z-18)<2.7)continue
  push(x,z,radius+wall.width)
 }
 for(const car of f)if(car.visible&&Math.abs(pos.y-car.position.y)<1.65)push(car.position.x,car.position.z,radius+.95)
 if(pos.x>829&&!chartWalkable(pos.x,pos.z)&&Math.abs(pos.z-18)>5.4&&Math.hypot(pos.x-989,pos.z-18)>37)return true
 return J(pos.x,pos.z,pos.y)<-1.7
}
// Starter trees are indexed once through locations above.
