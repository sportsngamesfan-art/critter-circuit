// Bamboo groves use one instanced draw for the stems, nodes and leaves.
const bambooKinds=['Jade','Honey','Moon']
const circleNames=['Pip','Jun']
const circleOld=profile.circle||{}
const circleRead=(key,n,fallback=0)=>Array.from({length:n},(_,i)=>{
 const value=circleOld[key]?.[i]
 return Number.isFinite(value)&&(key==="energy"||Number.isSafeInteger(value))&&value>=0&&value<=9999?value:fallback
})
const circleData=profile.circle={
 bag:circleRead('bag',3),picked:circleRead('picked',3),bond:circleRead('bond',2),
 meals:circleRead('meals',2),energy:circleRead('energy',1)
}
const farms=[]
function bambooPatch(base,kind,label){
 const root=new lg()
 root.position.copy(base);Q.add(root)
 const material=new NQ({color:0xffffff,roughness:.84})
 const geo=new Ig(),verts=[],faces=[]
 for(let k=0;k<6;k++){
  const a=k*Math.PI/3,i=k*2,n=(i+2)%12
  verts.push(Math.cos(a),0,Math.sin(a),Math.cos(a)*.9,1,Math.sin(a)*.9)
  faces.push(i,i+1,n,n,i+1,n+1)
 }
 geo.setAttribute('position',attribSun(verts));geo.setIndex(faces);geo.computeVertexNormals()
 const plants=new TE(geo,material,9*12),pose=new lg()
 function add(x,y,z,w,h,d,pitch,yaw,tint){
  pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(pitch,yaw,0,'YXZ');pose.updateMatrix()
  plants.setMatrixAt(plants.count,pose.matrix)
  plants.setColorAt(plants.count++,new uA(tint))
 }
 plants.count=0
 const color=[0x91f597,0xffbf45,0x89edff][kind]
 for(let k=0;k<9;k++){
  const angle=2.4*k,x=.56*Math.sqrt(k)*Math.cos(angle),z=.56*Math.sqrt(k)*Math.sin(angle),h=.61+.16*Math.cos(k*9)
  for(let i=0;i<4;i++){
   add(x,i*h-.04,z,.087,h,.087,0,0,k%2?0x469338:0x739d33)
   add(x,(i+1)*h-.09,z,.103,.065,.103,0,0,color)
   add(x,(i+1)*h-.075,z,.119,.71,.032,1.08+i*.085,angle+2*i,0x80bc4e)
  }
 }
 plants.castShadow=true;root.add(plants)
 const pod=shape(root,color,0,3.5,0,.23,.48,.23)
 pod.material.emissive.set(color);pod.material.emissiveIntensity=1.7
 farms.push({root,pod,kind,label,wait:0})
}
bambooPatch(new sC(984,4,24),0,'Pip’s garden')
bambooPatch(new sC(993,4,13),1,'Bell Key waterfront')
bambooPatch(new sC(783,3,21),2,'Jun’s practice yard')
for(const [k,path] of [pass,...island].entries()){
 const i=Math.floor(path.length*.33),p=path[i],dir=path[i+1].clone().sub(p).normalize()
 const base=p.clone().addScaledVector(new sC(dir.z,0,-dir.x),5.7)
 base.y=J(base.x,base.z,p.y)
 if(Number.isFinite(base.y)&&Math.abs(base.y-p.y)<1.4)bambooPatch(base,k%3,'Roadside')
}
let circleTime=0,pickNotice=0
const circleRoutine=['','']
const circleActors=[pip,jun],circleHomes=circleActors.map(actor=>actor.position.clone())
let companion=-1,walkingBuddy=-1,buddyPath=[],buddyReplan=0
const buddyGround=new sC()
function buddyBusy(i){
 return mission&&(i===0?stepQuest<=1:stepQuest>=5&&stepQuest<=8)
}
function buddyStatus(i){
 if(buddyBusy(i))return 'Helping with the bell quest'
 if(i!==companion)return circleRoutine[i]||'Out walking'
 if(!foot||gA)return 'Joining when you walk'
 if(cut||dueling())return 'Waiting for your scene to end'
 return walkingBuddy===i?circleRoutine[i]:'Meeting you on foot'
}
// Reject falls and wall corrections. Sample the entire step, including grid diagonals.
function buddyStep(from,x,z){
 const length=Math.hypot(x-from.x,z-from.z)
 const count=Math.max(1,Math.ceil(length/.32))
 let ground=from.y
 for(let n=1;n<=count;n++){
  const u=from.x+(x-from.x)*n/count,w=from.z+(z-from.z)*n/count
  const y=J(u,w,ground)
  if(!Number.isFinite(y)||y< -1||Math.abs(y-ground)>.54)return null
  const p=new sC(u,y,w)
  if(constrain(p,true)||Math.abs(p.x-u)+Math.abs(p.z-w)>.001||p.distanceToSquared(G.position)<1.6)return null
  if(Math.abs(w-18)<6.4&&(Math.abs(u-794)<.81||Math.abs(u-788)<.81))return null
  ground=y
 }
 return new sC(x,ground,z)
}
// Bounded local best-first search. Test the straight path first on open ground.
function buddyRoute(start,goal){
 const dist=start.distanceTo(goal)
 if(dist<1.9)return []
 const end=start.clone().lerp(goal,Math.min(.8,2/dist,1-1.65/dist))
 const direct=buddyStep(start,end.x,end.z)
 if(direct)return [direct]
 const queue=[{p:start,d:dist,cost:0,x:0,z:0}],seen=new Set([0])
 let best=queue[0]
 for(let n=0;n<36&&queue.length;n++){
  queue.sort((a,b)=>b.d+b.cost-a.d-a.cost)
  const node=queue.pop()
  if(node.d<best.d)best=node
  if(best.d<2)break
  for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]){
   const x=node.x+dx,z=node.z+dz,key=x*128+z
   if(seen.has(key))continue
   const p=buddyStep(node.p,start.x+x*.58,start.z+z*.58)
   if(!p)continue
   seen.add(key)
   queue.push({x,z,p,d:p.distanceTo(goal),cost:node.cost+.38,parent:node})
  }
 }
 const path=[]
 for(;best.parent;best=best.parent)path.unshift(best.p)
 return path
}
function updateBuddy(dt){
 const goal=walker.position
 const wanted=foot&&!gA&&!cut&&!dueling()&&!buddyBusy(companion)?companion:-1
 if(walkingBuddy>=0&&(wanted!==walkingBuddy||buddyGround.distanceToSquared(goal)>225)){
  const actor=circleActors[walkingBuddy]
  actor.position.copy(circleHomes[walkingBuddy]);actor.rotation.set(0,-Math.PI/2,0)
  circleRoutine[walkingBuddy]='At home'
  walkingBuddy=-1;buddyPath=[];buddyReplan=0
 }
 if(wanted<0||!v||sheet.open)return
 if(walkingBuddy<0){
  if(circleTime<buddyReplan)return
  buddyReplan=circleTime+.35
  for(let k=0;k<8;k++){
   const angle=b+Math.PI*(.5+k*.25)
   const spot=buddyStep(goal,goal.x+2*Math.sin(angle),goal.z+2*Math.cos(angle))
   if(!spot)continue
   buddyGround.copy(spot);walkingBuddy=wanted;buddyReplan=0
   break
  }
  if(walkingBuddy<0)return
 }
 if(circleTime>=buddyReplan){
  buddyPath=buddyRoute(buddyGround,goal);buddyReplan=circleTime+.25
 }
 const actor=circleActors[wanted],target=buddyPath[0]
 let distance=0
 if(target){
  const next=buddyGround.clone().lerp(target,Math.min(1,dt*7.8/Math.max(.001,buddyGround.distanceTo(target))))
  const step=buddyStep(buddyGround,next.x,next.z)
  if(!step)buddyPath=[]
  else{
   distance=buddyGround.distanceTo(step)
   buddyGround.copy(step)
   if(step.distanceToSquared(target)<.001)buddyPath.shift()
  }
 }
 const yaw=Math.atan2(buddyGround.x-goal.x,buddyGround.z-goal.z),diff=yaw-actor.rotation.y
 actor.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-10*dt))
 actor.position.copy(buddyGround);actor.position.y+=.3
 circleRoutine[wanted]=distance?'Following you':buddyGround.distanceTo(goal)<2?'At your side':'Looking for a path'
 animateNeighbor(wanted,distance,dt)
}

function circleFrame(dt){
 if(!v||sheet.open)return
 circleTime+=dt
 const point=activePoint()
 const night=weatherHour<6||weatherHour>=20
 for(const [i,npc] of [pip,jun].entries()){
  if(i===walkingBuddy)continue
  const close=point.distanceToSquared(npc.position)<25
  const resting=night&&!close&&!cut&&!dueling()
  circleRoutine[i]=resting?'Resting':close?'Welcoming you':weatherHour<12?'Tending bamboo':i?'Training':'Watching the bridge'
  if(cut||dueling()||close)continue
  const arm=i?junArm:pipArm
  if(resting){
   npc.rotation.x=.18
   arm.rotation.x=-.74
  }else{
   npc.rotation.x=0
   arm.rotation.x=weatherHour<12?Math.sin(circleTime*3)*.36-.54:i?.46+.51*Math.cos(5*circleTime):.55
  }
 }
 if(!night||point.distanceToSquared(pip.position)<25||cut||dueling())pip.rotation.x=0
 if(circleData.energy[0]>0&&!foot&&boosting){
  fuel=Math.min(1,fuel+.0625*Math.min(dt,circleData.energy[0]))
  circleData.energy[0]=Math.max(0,circleData.energy[0]-dt)
  if(!circleData.energy[0])save()
 }
 for(const bed of farms){
  const d=point.distanceToSquared(bed.root.position)
  bed.root.visible=d<6400
  bed.wait=Math.max(0,bed.wait-dt)
  if(!bed.root.visible)continue
  bed.pod.visible=!bed.wait
  bed.pod.position.y=3.5+.17*Math.sin(circleTime*2)
  if(bed.wait||d>(foot?9:12)||cut||dueling())continue
  bed.wait=50;bed.pod.visible=false
  circleData.bag[bed.kind]+=2;circleData.picked[bed.kind]+=2
  save();chirp(780)
  pickNotice=circleTime+2.1
  circleLast=bed.kind
 }
 if(circleTime<pickNotice)GI('toast').textContent='+2 '+bambooKinds[circleLast]+' bamboo'
}
let circleLast=0
function circleApp(page,root){
 const {bag,picked,bond,meals,energy}=circleData
 function row(tag,label,on){
  const el=document.createElement(tag);el.textContent=label
  if(on)el.onclick=()=>{on();save();chirp(640);root.replaceChildren();circleApp(page,root)}
  root.append(el)
 }
 const inventory=bambooKinds.map((n,i)=>n+' × '+bag[i]).join(' · ')
 if(page==='Journal'){
  lampJournal(row)
  millJournal(row)
  row('p','Approach glowing shoots to gather bamboo. Each patch regrows in 50 seconds.')
  bambooKinds.forEach((name,i)=>{
   row('h3',name+' · '+picked[i]+' gathered')
   const near=farms.filter(bed=>bed.kind===i).sort((a,b)=>a.root.position.distanceTo(activePoint())-b.root.position.distanceTo(activePoint()))[0]
   row('p',farms[i].label+' · Closest patch '+Math.round(near.root.position.distanceTo(activePoint()))+' m'+(near.wait?' · Regrowing':''))
  })
  return
 }
 if(page==='Food'){
  row('h3','Bell Key kitchen')
  row('p',inventory)
  row('p','Tea restores half your nitro as you boost. '+(energy[0]?'Tea ready for your next boost.':'Gather two shoots of one kind.'))
  bag.forEach((n,i)=>{if(n>=2&&!energy[0])row('button','Brew '+bambooKinds[i]+' tea · 2 shoots',()=>{bag[i]-=2;energy[0]=8})})
  row('p','For a shared lunch, bring any two shoots to a friend in Critter Circle.')
  return
 }
 if(page==='Friends'){
  row('p',inventory)
  row('p','Invite one walking companion. Friends wait during races, scenes and their own quests.')
 }
 circleNames.forEach((name,i)=>{
  row('h3',name+' · '+(bond[i]>=6?'Best friends':bond[i]>=2?'Friends':'Neighbors'))
  if(page==='Messages'){
   row('p',meals[i]?(i?'Same time tomorrow? Bring that bamboo rice again.':'I saved the crispy bits for you!'):bond[i]?(i?'Your gift made my morning. Shall we share lunch?':'Thanks for the shoots! I have a new recipe.'):i?'Look for blue shoots beside my practice yard.':'Follow the golden glow by the shore. My favorite tea grows there!')
   return
  }
  row('p',buddyStatus(i)+' · '+bond[i]+' hearts')
  if(companion===i)row('button','End walk with '+name,()=>{companion=-1})
  else if(!buddyBusy(i))row('button','Invite '+name+' for a walk',()=>{companion=i})
  const total=bag.reduce((a,b)=>a+b,0)
  const spend=()=>bag[bag.findIndex(n=>n>0)]--
  if(total)row('button','Send '+bambooKinds[bag.findIndex(n=>n>0)]+' · +1 heart',()=>{spend();bond[i]++})
  if(total>=2)row('button','Share bamboo rice · 2 shoots',()=>{spend();spend();meals[i]++;bond[i]+=2;energy[0]=8})
  if(!total)row('p','Gather bamboo to send a gift or share a meal.')
 })
}
