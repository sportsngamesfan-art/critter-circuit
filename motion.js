// Apply additive poses after the GLB animation mixer has sampled its clips.
let gaitSpeed=0,gait=0,landing=0,bank=0,poseTime=0
const shoulders=['SteeringArm_L','SteeringArm_R'].map(name=>o.scene.getObjectByName(name))
const ears=['Ear_-1','Ear_1'].map(name=>o.scene.getObjectByName(name))
const tailBone=o.scene.getObjectByName('Tail')
const pipHead=pip.getObjectByName('Head'),junHead=jun.getObjectByName('Head')
const junArm=jun.getObjectByName('SteeringArm_R')
const pipArm=pip.getObjectByName('SteeringArm_L')
const headClipQuaternion=head.quaternion.clone()
const tailClipQuaternion=tailBone.quaternion.clone()
function samplePlayerPose(dt){
 head.quaternion.copy(headClipQuaternion)
 tailBone.quaternion.copy(tailClipQuaternion)
 L.update(dt)
 headClipQuaternion.copy(head.quaternion)
 tailClipQuaternion.copy(tailBone.quaternion)
}
function updateMotion(dt){
 if(m==='pause')dt=0
 poseTime+=dt
 const weight=1-Math.exp(-16*dt)
 gait+=((foot&&!cut?Math.min(1,Math.abs(gaitSpeed)/4):0)-gait)*weight
 landing=Math.max(0,landing-dt)
 const steer=v&&!cut?KI('KeyA','ArrowLeft')-KI('KeyD','ArrowRight'):0
 bank+=(steer*Math.min(1,foot?gait:Math.abs(j)/12)-bank)*weight
 const swing=Math.sin(stride)*gait, tuck=Math.min(1,air*2)
 const bounce=Math.sin(Math.PI*landing/.26)
 const rise=.048*Math.abs(swing)*(1-tuck)-bounce*.062
 const evade=Math.sin(Math.PI*dodge/.45)
 const strike=Math.sin(Math.PI*attack/.42)**2
 const nod=.025*Math.sin(poseTime*2.55)
 head.rotation.y+=bank*.19
 head.rotation.x+=foot?-.10*tuck+.16*bounce:boosting?-.09:0
 tailBone.rotation.y+=swing*.27-bank*.28
 shoulders.forEach((arm,index)=>{
  const sign=index?1:-1
  arm.rotation.x=foot?-.9+sign*.56*swing+.82*tuck+(index?strike*.98:0):sign*bank*.22
  ears[index].rotation.z=sign*(nod-.25*bounce-.11*tuck)
 })
 o.scene.rotation.z=foot?.37*evade+.066*swing:.14*bank
 o.scene.rotation.x=foot?-.075*gait-.14*strike+.14*tuck:boosting?.08:0
 if(foot){
  o.scene.position.set(.26*evade,.29+air+rise,-.13*strike)
  feet.forEach((part,index)=>{
   const phase=stride+index*Math.PI
   const lift=gait*Math.max(0,Math.sin(phase))*(1-tuck)
   part.position.y=.16+air+.17*lift+.11*tuck
   part.position.z=.29*gait*Math.cos(phase)*(1-tuck)+(index?-.14:.18)*tuck
   part.rotation.x=.32*lift-.4*tuck
  })
  paw.visible=attack>0
  paw.position.set(.34+.26*evade-.13*strike,.66+air+rise+.19*strike,-.23-.57*strike)
  paw.rotation.x=-1.52*strike
  paw.rotation.z=.65*Math.sin(attack*14.96)
 }
 pipHead.rotation.x=cut===1?Math.sin(poseTime*9)*.11:nod
 pipArm.rotation.x=.63+.27*Math.sin(poseTime*5)
 junHead.rotation.x=cut>1?.12*Math.sin(poseTime*8):nod
 jun.rotation.x=flinch*1.25
 updateBuddy(dt)
 for(const actor of [pip,jun]){
  if(actor===circleActors[walkingBuddy])continue
  const ranger=actor===jun,home=ranger?18:21.55
  const delta=walker.position.clone().sub(actor.position)
  const nearby=foot&&delta.lengthSq()<25
  const phase=poseTime*(ranger?.69:.92)
  const sleeping=weatherHour<6||weatherHour>=20
  const tending=weatherHour<12&&!sleeping
  const target=nearby||cut||sleeping?home:home+(tending?1.62:.94)*Math.sin(phase)
  const travel=target-actor.position.z
  const advance=qQ.clamp(travel,-dt,dt)
  actor.position.z+=advance
  const yaw=nearby?Math.atan2(-delta.x,-delta.z):travel>0?Math.PI:0
  const diff=yaw-actor.rotation.y
  actor.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt*7))
  actor.position.y=(ranger?3.3:4.3)
  animateNeighbor(ranger?1:0,Math.abs(advance),dt)
 }
 if(dueling()&&!cut){
  jun.rotation.y=-Math.PI/2
  jun.position.z=18
  const counter=hits===1?Math.sin(moveTime*Math.PI):0
  jun.position.x=779+.93*counter-.52*flinch
  jun.rotation.z=-.19*counter
  junArm.rotation.x=.45+counter+.23*Math.sin(beat*4)
 }else if(walkingBuddy!==1){
  jun.position.x=779;jun.rotation.z=0
  junArm.rotation.x=cut?.55+.33*Math.sin(poseTime*5):-.21
 }
 if(walkingBuddy!==0&&!cut&&(!foot||pip.position.distanceToSquared(walker.position)>25))pipArm.rotation.x=-.45+.29*Math.sin(poseTime*8)
}

// Phase follows distance travelled so the steps slow at patrol turns.
const neighbors=[pip,jun].map(actor=>({
 phase:0,weight:0,tail:actor.getObjectByName('Tail'),
 arms:['SteeringArm_L','SteeringArm_R'].map(key=>actor.getObjectByName(key)),
 boots:[-.19,.19].map(x=>shape(actor,0x432826,x,-.14,0,.15,.15,.24))
}))
function animateNeighbor(i,distance,dt){
 const actor=i?jun:pip,rig=neighbors[i]
 const moving=distance>0&&dt>0
 rig.phase+=Math.min(.85,distance*5.2)
 rig.weight+=((moving?1:0)-rig.weight)*(1-Math.exp(-dt*14))
 const swing=Math.sin(rig.phase)*rig.weight
 const sleeping=(weatherHour<6||weatherHour>=20)&&walkingBuddy!==i&&actor.position.distanceToSquared(activePoint())>25
 actor.position.y+=.043*Math.abs(swing)+.012*Math.sin(poseTime*(sleeping?1.4:3))
 rig.tail.rotation.y=.22*Math.sin(poseTime*2.3+i)+.35*swing
 if(!dueling()&&!cut)actor.rotation.z=.068*swing
 for(let k=0;k<2;k++){
  const sign=k?1:-1,boot=rig.boots[k]
  boot.position.z=sign*.21*swing
  boot.position.y=-.14+.13*Math.max(0,sign*Math.cos(rig.phase))*rig.weight
  boot.rotation.x=sign*.32*swing
  if(walkingBuddy===i||k!==i)rig.arms[k].rotation.x=-.66+sign*.56*swing+.09*Math.sin(poseTime*3)
 }
}
