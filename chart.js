// The atlas and coastline share these center points, shore radii and bridge connections.
const bayPlaces=[
 ['Bell Key',989,35,18,13,'#a4c977'],
 ['Spawn Village',989,80,26,22,'#9dbd65'],
 ['Fishing Cove',955,62,19,15,'#abcaa0'],
 ['Twinbridge Isle',919,96,16,18,'#a9c774'],
 ['City Hub',989,130,24,25,'#cfb075'],
 ['Harbor',944,141,23,19,'#d4bf86'],
 ['East Forest',1040,103,32,23,'#619461'],
 ['Hill Houses',1021,143,21,14,'#b8be77'],
 ['Snowfield',995,177,23,22,'#d3e8eb'],
 ['Ski Ridge',1035,181,26,21,'#b6d5e1'],
 ['Boss Hollow',978,209,15,12,'#a49ab4']
]
const bayLinks=[[0,1],[1,2],[2,3],[3,5],[5,4],[1,4],[1,6],[4,7],[6,7],[4,8],[8,9],[7,9],[8,10]]
const bayGroup=new lg()
Q.add(bayGroup)
// Twelve fixed headlands per island. Intersect the viewing ray with the
// straight segment between headlands so mesh, map and walking agree.
const bayRims=bayPlaces.map((_,island)=>Array.from({length:12},(_,corner)=>
 1+.115*Math.sin(corner*2.39+island*1.4)+.061*Math.cos(corner*3.87-island*.82)))
function bayRim(k,a){
 const step=Math.PI/6
 const turn=((a/step)%12+12)%12
 const i=Math.floor(turn),angle=(turn-i)*step
 const first=bayRims[k][i],second=bayRims[k][(i+1)%12]
 return first*second*Math.sin(step)/(second*Math.sin(step-angle)+first*Math.sin(angle))
}
function bayDistance(x,z,a,b){
 const dx=b[1]-a[1],dz=b[2]-a[2],u=qQ.clamp(((x-a[1])*dx+(z-a[2])*dz)/(dx*dx+dz*dz),0,1)
 return Math.hypot(x-a[1]-u*dx,z-a[2]-u*dz)
}
function chartWalkable(x,z){
 if(x<893||x>1080||z<30||z>230)return false
 return bayPlaces.some(([,cx,cz,rx,rz],k)=>{
 const u=(x-cx)/rx,v=(z-cz)/rz
 return Math.hypot(u,v)<bayRim(k,Math.atan2(v,u))*.98
 })||bayLinks.some(([i,j])=>bayDistance(x,z,bayPlaces[i],bayPlaces[j])<2.55)
}
const bayVertices=[],bayColors=[],bayIndices=[]
function bayVertex(x,y,z,color,shade=1){
 const c=new uA(color)
 bayVertices.push(x,y,z);bayColors.push(c.r*shade,c.g*shade,c.b*shade)
 return bayVertices.length/3-1
}
function bayQuad(a,b,c,d,color){
 const start=bayVertex(...a,color)
 for(const p of [b,c,d])bayVertex(...p,color)
 bayIndices.push(start,start+1,start+2,start,start+2,start+3)
}
function bayBox(x,y,z,w,h,d,color){
 const p=[[-w,0,-d],[w,0,-d],[w,0,d],[-w,0,d],[-w,h,-d],[w,h,-d],[w,h,d],[-w,h,d]].map(([a,b,c])=>[a+x,b+y,c+z])
 for(const [a,b,c,d] of [[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]])bayQuad(p[a],p[b],p[c],p[d],color)
}
function bayMesh(collides,finish){
 const geo=new Ig()
 geo.setAttribute('position',attribSun(bayVertices));geo.setAttribute('color',attribSun(bayColors))
 geo.setIndex(bayIndices);geo.computeVertexNormals()
 const obj=new WI(geo,new NQ({vertexColors:true,side:2,roughness:.89}));obj.receiveShadow=true;bayGroup.add(obj)
 if(collides)applyLandscapeDetail(obj,'meadow')
 if(finish)dressVillage(obj,finish)
 if(collides)l.createCollider(iQ.ColliderDesc.trimesh(geo.attributes.position.array,new Uint32Array(bayIndices)))
 bayVertices.length=bayIndices.length=bayColors.length=0
 return obj
}
for(const [k,[,cx,cz,rx,rz,tint]] of bayPlaces.entries()){
 if(!k)continue
 const count=48
 const center=bayVertex(cx,3.93,cz,tint)
 for(const [radius,y] of [[.45,3.93,tint],[.76,3.93,tint],[.91,3.77,tint],[1,2.95,'#c8b58a'],[1.13,-2.4,'#847967']].entries()){
 const [r,h,color]=y
 for(let j=0;j<count;j++){
 const a=j*2*Math.PI/count,s=bayRim(k,a)*r
 const next=bayVertex(cx+Math.cos(a)*rx*s,h,cz+Math.sin(a)*rz*s,color,.95+.08*Math.cos(j*.52+k))
 const neighbor=j===count-1?next-count+1:next+1
 if(radius===0)bayIndices.push(center,neighbor,next)
 else bayIndices.push(next-count,neighbor,next, next-count,neighbor-count,neighbor)
 }
 }
}
for(const [i,j] of bayLinks){
 const a=bayPlaces[i],b=bayPlaces[j],dx=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dz),wx=dz/len*2.55,wz=-dx/len*2.55
 const n=Math.ceil(len/.8)
 const corner=(u,s)=>[a[1]+u*dx+s*wx,4.04,a[2]+u*dz+s*wz]
 for(let k=0;k<n;k++){
 const u=k/n,v=(k+1)/n,c=corner(u,0)
 const inland=bayPlaces.some(([,cx,cz,rx,rz])=>Math.hypot((c[0]-cx)/rx,(c[2]-cz)/rz)<.82)
 bayQuad(corner(u,-1),corner(v,-1),corner(v,1),corner(u,1),inland?'#be9e67':k%3?'#936847':'#aa8054')
 if(!inland&&k%4===0)for(const sign of [-1,1]){
 const [x,,z]=corner(u,sign)
 bayBox(x,0,z,.13,4.8,.13,'#705236')
 }
 }
}
bayMesh(true);l.step()
const bayBuildings=[]
function bayHouse(x,z,color,kind='cottage'){
 const width=kind==='shop'||kind==='forge'?3.25:kind==='home'?2.82:2.12
 const depth=kind==='shop'||kind==='forge'?2.65:kind==='home'?2.35:1.95
 const back=z+depth,front=z-depth,left=x-width,right=x+width
 const base=3.94,wall=2.65,top=base+wall,door=.72
 const trim=kind==='shop'?'#50676b':'#96664a'
 bayBox(x,base+.108,z,width,.054,depth,'#ad7b54')
 const cutaway=[]
 bayMesh(false,kind==='forge'||kind==='shop'?'tile':'wood')
 bayBox(x,base,back,width,wall,.1,'#dec29b')
 cutaway.push(bayMesh(false,'brick'))
 bayBox(right,base,z,.11,wall,depth,'#dec29b')
 cutaway.push(bayMesh(false,'brick'))
 for(const side of [-1,1]){
  if(side<0)bayBox(left,base,z,.11,wall,depth,'#dec29b')
  bayBox(x+side*(width+door)/2,base,front,(width-door)/2,wall,.1,'#dfcba5')
  bayBox(x+side*(width-.17),base,front-.09,.065,wall,.065,trim)
  bayBox(x+side*(width+door)/2,base+1.08,front-.11,.24,.56,.035,'#f4d58e')
  bayBox(x+side*(width+door)/2,base+1.34,front-.15,.26,.037,.02,trim)
  indexBarrier(x+side*width,front,x+side*width,back,3.7,top)
  indexBarrier(x+side*door,front,x+side*width,front,3.7,top)
 }
 indexBarrier(left,back,right,back,3.7,top)
 bayMesh(false,'brick').receiveShadow=false
 bayBox(x,base+2.15,front,door+.10,.20,.20,trim)
 for(const side of [-1,1])bayBox(x+side*(door+.07),base,front,.08,2.28,.19,trim)
 // The door leaf rests open against the inside jamb.
 bayBox(x-door+.07,base+.08,front+.62,.047,1.97,.59,trim)
 for(const height of [.36,1.42])bayBox(x-door+.12,base+height,front+.62,.027,.12,.61,trim)
 bayMesh(false,'wood').receiveShadow=false
 bayBox(x-door+.18,base+1.08,front+1.06,.055,.05,.062,'#ddab64')
 bayBox(x,base-.08,front-.30,.83,.12,.35,'#847763')
 if(kind==='forge'){
  bayBox(x-1.65,base,back-.55,.51,.85,.48,'#553a32')
  bayBox(x-1.65,base+.86,back-.55,.41,.08,.37,'#ff8335')
  bayBox(x,base,z+.68,.27,.56,.28,'#805739')
  bayBox(x,base+.56,z+.68,.57,.17,.30,'#495365')
  bayBox(x+1.85,base,back-.55,.39,.62,.38,'#59788a')
 }else if(kind==='shop'){
  bayBox(x,base+.04,back-.38,1.85,.87,.34,'#537477')
  bayBox(x,base+.91,back-.38,1.95,.1,.41,'#c59768')
  for(const side of [-1,1])bayBox(x+side*(width-.37),base+.1,z,.24,1.7,.78,'#86583e')
  bayBox(x,base+2.33,front-.18,1.3,.26,.08,'#4a7780')
 }else{
  bayBox(x-width+.55,base+.04,back-.65,.38,.37,.54,'#714a38')
  bayBox(x-width+.55,base+.40,back-.62,.38,.14,.49,'#e3e0bb')
  bayBox(x+width-.55,base+.05,back-.49,.37,.76,.27,'#855940')
  if(kind!=='home')bayBox(x,base+.166,z,.65,.018,.52,'#b47858')
 }
 const room=bayMesh(false)
 room.receiveShadow=false
 for(const side of [-1,1]){
  bayQuad([left-.24,top,z+side*(depth+.24)],[right+.24,top,z+side*(depth+.24)],[right+.24,top+1,z],[left-.24,top+1,z],color)
  const edge=x+side*width
  bayQuad([edge,top,front],[edge,top,back],[edge,top+1,z],[edge,top+1,z],trim)
 }
 const roof=bayMesh(false)
 bayBuildings.push({x,z,width,depth,front,kind,roof,room,cutaway})
}
for(const [i,offsets] of [[1,[[-7,-7],[8,5],[1,11],[-8,8]]],[4,[[-8,3],[8,-5],[9,5],[-9,-5]]],[5,[[-6,4],[2,8]]],[7,[[2,-6],[-6,2],[7,1]]],[9,[[4,6]]]]){
 for(const [j,[dx,dz]] of offsets.entries()){
  const kind=i===1&&j===0?'home':i===1&&j===3?'shop':i===1&&j===1?'forge':'cottage'
  bayHouse(bayPlaces[i][1]+dx,bayPlaces[i][2]+dz,['#9d5140','#496d70','#81584a','#426d71'][j%4],kind)
 }
}
// Short lanes link each front door to the village green and the waterfront.
function villageLane(x,z,w,d){
 const y=4.07
 bayQuad([x-w,y,z-d],[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d],'#c8b691')
}
villageLane(989,80,2.1,10.5)
villageLane(988.7,80.4,7.6,1.5)
villageLane(982,74,1.05,4.7)
villageLane(997,81.05,1.05,1.36)
villageLane(990,86.1,1.10,2.9)
villageLane(981,83.7,1.1,1.7)
bayMesh(false,'tile')
for(const [x,z] of [[985.8,76.5],[992.7,75.7],[985,85],[994,87.4],[978.5,83],[997.1,79.55]]){
 bayBox(x,3.95,z,.19,.20,.19,'#796753')
 bayBox(x,4.15,z,.056,1.75,.056,'#755039')
 bayBox(x,5.65,z,.144,.25,.144,'#ffc779')
 bayBox(x,5.90,z,.186,.09,.186,'#416158')
}
for(const [x,z,tint] of [[984.9,77.9,'#c46e61'],[993,78.15,'#8d77aa'],[984.7,84.2,'#e5ad60'],[995.1,87,'#d1839a']]){
 bayBox(x,3.97,z,.72,.29,.39,'#9e6449')
 for(const dx of [-.43,0,.43]){
  bayBox(x+dx,4.22,z,.12,.37,.11,'#667c4b')
  bayBox(x+dx,4.53,z,.133,.10,.12,tint)
 }
}
for(const z of [77.4,83.4]){
 bayBox(992.45,4.37,z,.65,.11,.22,'#a77650')
 for(const side of [-1,1])bayBox(992.45+side*.54,3.97,z,.08,.4,.17,'#765441')
}
bayMesh(false)
for(const [i,colors] of [[8,['#81999c','#d5e7e5']],[9,['#8294a1','#ecf4ef']],[10,['#756485','#c6afda']]]){
 const [,cx,cz,rx,rz]=bayPlaces[i]
 for(let j=0;j<5;j++){
 const x=cx+Math.cos(j*.87)*rx*.58,z=cz+Math.sin(j*.87)*rz*.62
 if(bayLinks.some(([a,b])=>bayDistance(x,z,bayPlaces[a],bayPlaces[b])<5))continue
 const ring=(a,r,h)=>[x+Math.cos(a)*r,4+h,z+Math.sin(a)*r]
 for(let s=0;s<7;s++){
 const a=s*2*Math.PI/7,b=(s+1)*2*Math.PI/7
 bayQuad(ring(a,3,0),ring(b,3,0),ring(b,.95,4),ring(a,.95,4),colors[0])
 bayQuad(ring(a,.95,4),ring(b,.95,4),[x+.35,10,z],[x+.35,10,z],colors[1])
 }
 indexBarrier(x,z,x,z,2,10,2.25)
 }
}
// Fishing piers and moored watercraft distinguish the two western waterfronts.
for(const [cx,cz] of [[944,141],[955,62]]){
 for(let k=0;k<18;k++)bayBox(cx-12-k*.66,3.36,cz,.318,.2,1.2,k%3?'#9d734f':'#b58657')
 for(const k of [13,18,23])for(const side of [-1,1])bayBox(cx-k,-1.9,cz+side*1.12,.17,5.87,.17,'#604f40')
}
for(const [x,z,tint] of [[922,143.4,'#e9ae52'],[925,138.4,'#cf6853']]){
 const a=[x-1.7,1.32,z],b=[x+.8,1.32,z-.56],c=[x+1.48,1.32,z-.31],d=[x+1.48,1.32,z+.31]
 bayQuad(a,b,c,d,tint);bayQuad(a,d,[x+.8,1.32,z+.56],a,tint)
 bayBox(x+.31,1.30,z,.56,.28,.28,'#394e56')
 bayBox(x-.57,1.32,z,.074,.54,.09,tint)
 bayBox(x-.57,1.80,z,.07,.07,.31,'#485355')
}
for(let k=0;k<4;k++)for(const side of [-1,1]){
 const x=1035+(k-1.5)*3.4,z=181+side*2.1
 bayBox(x,3.93,z,.062,2.1,.062,'#9e6b49')
 bayBox(x+.31,5.48,z,.31,.37,.038,side===1?'#b84846':'#4c889b')
}
bayMesh(false)
const bayFirs=[],bayOaks=[]
for(const [i,[,cx,cz,rx,rz]] of bayPlaces.entries()){
 if(!i||i===10)continue
 const n=i===6?85:i===3?16:9
 for(let k=0;k<n;k++){
 const a=k*2.39996+i,r=Math.sqrt((k+.5)/n)*.83,x=cx+Math.cos(a)*rx*r,z=cz+Math.sin(a)*rz*r
 if(bayLinks.some(([a,b])=>bayDistance(x,z,bayPlaces[a],bayPlaces[b])<4))continue
 if(![2,3,6,8,9].includes(i)&&r<.65)continue
 const scale=.49+.27*(1+Math.sin(k*6.34+i))
 const tr=new _A().makeRotationY(a);tr.scale(new sC(scale,scale,scale)).setPosition(new sC(x,3.65,z))
 ;(i>=8||i===6&&k%3===0?bayFirs:bayOaks).push(tr)
 indexBarrier(x,z,x,z,3,10,.32)
 }
}
for(const [source,trees,level] of groves){
 if(level==='near'||trees===locations.Palm)continue
 const list=trees===locations.Oak?bayOaks:bayFirs
 const mesh=new TE(source.geometry,source.material,list.length)
 list.forEach((tr,k)=>mesh.setMatrixAt(k,tr));mesh.computeBoundingSphere();mesh.receiveShadow=true;bayGroup.add(mesh)
}
function chartFrame(){bayGroup.visible=A.position.z> -110&&A.position.x>755}
function bayAtlas(host){
 const canvas=document.createElement('canvas')
 canvas.width=840;canvas.height=780
 canvas.style.cssText='display:block;width:100%;height:auto;background:#164d57;border-radius:12px;cursor:crosshair'
 canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Bell Key map showing the linked village, fishing cove, western harbor, eastern forest and snowfields')
 host.append(canvas)
 const ctx=canvas.getContext('2d'),sx=x=>47+(x-892)*4,sy=z=>30+(z-31)*3.73
 const notes=['The bridge south leads to Spawn Village.','Visit your cottage and the auto shop. Each house has a walk-in interior.','A sheltered fishing shore overlooking the western island.','Two timber crossings connect the cove and harbor.','The crossroads between the village, homes, harbor and snowfield.','The western waterfront, jet ski moorings and boat sheds.','A dense stand of firs and broadleaf trees above the east bank.','Homes on the ridge between the forest and ski country.','Follow the lower path to Boss Hollow.','Snowy peaks and a lodge above the eastern crossing.','Violet stone spires mark the southern end of the trail.']
 const details=document.createElement('p');host.append(details)
 let active=0
 function draw(){
 const gradient=ctx.createLinearGradient(0,0,0,780)
 gradient.addColorStop(0,'#377a81');gradient.addColorStop(.5,'#28616a');gradient.addColorStop(1,'#143f4b')
 ctx.fillStyle=gradient;ctx.fillRect(0,0,840,780)
 for(let y=15;y<780;y+=23)for(let x=13+(y%7)*9;x<840;x+=53){
  ctx.strokeStyle='rgba(180,226,216,.13)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+4,y-3,x+10,y);ctx.stroke()
 }
 function outline(k,scale,fill,offset){
 const [,cx,cz,rx,rz]=bayPlaces[k]
 ctx.beginPath()
 for(let j=0;j<=88;j++){
 const a=j*2*Math.PI/88,r=bayRim(k,a)*scale
 const x=sx(cx+Math.cos(a)*rx*r),y=sy(cz+Math.sin(a)*rz*r)+offset
 if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)
 }
 ctx.closePath();ctx.fillStyle=fill;ctx.fill()
 }
 bayPlaces.forEach((p,k)=>{outline(k,1.09,'#4e9192',3);outline(k,1.018,'#e3d39d',2);outline(k,.97,p[5],0);outline(k,.72,p[5]+'cc',0)})
 for(const [i,j] of bayLinks){
 const a=bayPlaces[i],b=bayPlaces[j]
 ctx.beginPath();ctx.moveTo(sx(a[1]),sy(a[2]));ctx.lineTo(sx(b[1]),sy(b[2]))
 ctx.setLineDash([]);ctx.lineWidth=6;ctx.strokeStyle='#997952';ctx.stroke()
 ctx.lineWidth=2.3;ctx.strokeStyle='#ffe1a5';ctx.setLineDash([5,3]);ctx.stroke()
 }
 ctx.setLineDash([])
 bayPlaces.forEach(([name,x,z,rx,rz],k)=>{
 for(let n=0;n<6;n++){
 const a=n*2.4+k,u=sx(x+Math.cos(a)*rx*.65),v=sy(z+Math.sin(a)*rz*.64)
 ctx.fillStyle=k>7?'#819aa4':k===6||k===3?'#37654a':'#996547'
 ctx.beginPath();ctx.moveTo(u-5,v+3);ctx.lineTo(u+5,v+3);ctx.lineTo(u,v-5);ctx.fill()
 if(k<8&&k!==6&&k!==3){ctx.fillStyle='#edcc9a';ctx.fillRect(u-3,v+3,6,4)}
 }
 ctx.textAlign='center';ctx.font='bold 19px Georgia';ctx.lineWidth=4;ctx.strokeStyle='#ffefc6';ctx.strokeText(name,sx(x),sy(z)+5);ctx.fillStyle='#23392e';ctx.fillText(name,sx(x),sy(z)+5)
 })
 ctx.textAlign='left';ctx.font='bold 18px Georgia';ctx.fillStyle='#f5e9c9';ctx.fillText('N  ↑',18,29)
 const player=activePoint()
 if(player.x>=893&&player.x<1080&&player.z>=0&&player.z<=230){
 const x=sx(player.x),y=Math.max(12,sy(player.z));ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fillStyle='#de4c43';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='white';ctx.stroke()
 }
 details.textContent=bayPlaces[active][0]+' · '+notes[active]
 }
 canvas.onclick=e=>{
 const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*840/r.width,y=(e.clientY-r.top)*780/r.height
 active=bayPlaces.reduce((best,p,k)=>Math.hypot(x-sx(p[1]),y-sy(p[2]))<Math.hypot(x-sx(bayPlaces[best][1]),y-sy(bayPlaces[best][2]))?k:best,0);draw()
 }
 draw()
}
