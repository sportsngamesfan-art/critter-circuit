let lastBoost=false,lastDrift=false,kick=0,kickVelocity=0,lastSpeed=0,shake=0
function cameraEffects(dt,time){
 const enabled=v&&!profile.still&&!foot&&!cut
 if(enabled){
  if(boosting&&!lastBoost)kickVelocity+=193
  if(vA>0&&!lastDrift)kickVelocity+=92
  const loss=Math.abs(lastSpeed)-Math.abs(j)
  if(loss>4)shake=Math.min(.1,loss*.006)
 }else{kick=kickVelocity=shake=0}
 lastSpeed=j;lastBoost=boosting;lastDrift=vA>0
 const step=Math.min(.025,dt)
 kickVelocity+=(-210*kick-23*kickVelocity)*step
 kick+=kickVelocity*step
 const speed=enabled?Math.min(1,Math.abs(j)/28):0
 const base=v?(eyeMix>.5?72:cut?34:dueling()?39:foot?54:57):44
 const target=base+speed*9+(enabled&&boosting?5:0)
 A.fov+=(target+kick-A.fov)*(1-Math.exp(-dt*19))
 if(enabled){
  A.rotateZ(-steering*speed*.043)
  A.translateY(shake*Math.sin(time*96))
  shake*=Math.exp(-10*dt)
 }
 A.updateProjectionMatrix()
}

// Sample the indexed wall segments along the chase arm.
let viewMode=0,hidePlates=false,eyeMix=0
const viewProbe=new sC()
function cameraBlocked(p){
 const walls=obstacleCells.get(Math.floor(p.x/12)*1024+Math.floor(p.z/12))
 return walls?.some(w=>{
  if(p.y<w.low||p.y>w.high+.2)return false
  const x=p.x-w.x,z=p.z-w.z
  const t=w.length2?qQ.clamp((x*w.dx+z*w.dz)/w.length2,0,1):0
  return (x-t*w.dx)**2+(z-t*w.dz)**2<(.26+w.width)**2
 })
}
function framePlayer(p,dt){
 const manual=(v||m==='pause')&&!cut&&!dueling()
 G.visible=true
 const subject=p.clone();subject.y+=foot?1.24+air:1.36
 const eye=manual&&viewMode===1
 eyeMix=profile.still||!manual?+eye:eyeMix+(+eye-eyeMix)*(1-Math.exp(-dt*12))
 walker.visible=foot&&eyeMix<.64
 o.scene.visible=eyeMix<.64
 GI('hud').style.visibility=v&&hidePlates&&!cut&&!dueling()?'hidden':''
 if(!manual)return
 if(insideBuilding&&viewMode!==1){
  const room=insideBuilding
  const fit=Math.max(1,1.25/A.aspect)
  A.position.set(room.x+(room.width+2)*fit,p.y+4.15*fit,room.z+(room.depth+3.7)*fit)
  A.lookAt(room.x-.23,p.y+.76,room.z-.17)
  return
 }
 const dx=Math.sin(b),dz=Math.cos(b)
 if(viewMode===2){
  const yaw=b+(profile.still?1:MA*.32+1)
  A.position.set(p.x+7*Math.sin(yaw),p.y+2.15,p.z+7*Math.cos(yaw))
  A.lookAt(subject)
 }
 if(eyeMix>.001){
  const aim=A.getWorldDirection(new sC()).multiplyScalar(8).add(A.position)
  subject.x+=dx*.29;subject.z+=dz*.29
  A.position.lerp(subject,eyeMix)
  A.lookAt(aim.lerp(new sC(subject.x+dx*8,subject.y-(foot?.74:1.45),subject.z+dz*8),eyeMix))
 }
 // A parked kart between the lens and the walker obscured the entire opening shot.
 if(foot&&eyeMix<.95){
  const arm=viewProbe.subVectors(A.position,p)
  const len=arm.lengthSq()
  const t=len>0?((G.position.x-p.x)*arm.x+(G.position.z-p.z)*arm.z)/Math.max(.001,arm.x**2+arm.z**2):0
  if(t>0&&t<=1.18&&Math.hypot(p.x+t*arm.x-G.position.x,p.z+t*arm.z-G.position.z)<1.32)G.visible=false
 }
 if(eyeMix>.95)return
 const steps=Math.min(48,Math.ceil(subject.distanceTo(A.position)/.28))
 for(let n=1;n<=steps;n++){
  viewProbe.lerpVectors(subject,A.position,n/steps)
  const terrainBlocks=foot&&n%4===0&&J(viewProbe.x,viewProbe.z,viewProbe.y)>viewProbe.y+.18
  if(terrainBlocks||cameraBlocked(viewProbe)){
   A.position.lerp(subject,1-Math.max(0,n-1)/steps)
   if(terrainBlocks)A.position.y=Math.max(A.position.y,J(A.position.x,A.position.z,A.position.y)+.25)
   A.lookAt(subject)
   if(A.position.distanceToSquared(subject)<.65){walker.visible=o.scene.visible=false}
   break
  }
 }
}
