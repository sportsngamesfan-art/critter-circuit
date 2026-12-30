// Both eyes share one mesh per layer. Scale about their shared head-space
// centre so the tilted sclera and glints close along the same line.
const expressionsFrame=(()=>{
 const rigs=[pipHead,junHead,head].map((skull,i)=>{
  const lids=new lg(),face=skull.children.slice()
  lids.position.y=.212
  skull.add(lids)
  for(const layer of face){
   if(!/Chestnut.*iris|Warm.*sclera|Pupil|Eye.*glint/i.test(layer.name))continue
   layer.position.y-=lids.position.y
   lids.add(layer)
  }
  const jaw=face.filter(n=>/Nose.*smile|Cream.*muzzle/i.test(n.name))
   .map(node=>({node,y:node.position.y,h:node.scale.y}))
  return {skull,lids,jaw,ear:[skull.getObjectByName('Ear_-1'),skull.getObjectByName('Ear_1')],
   blinkAt:1.1+i*.79,blinks:0,voice:0}
 })
 return dt=>{
  if(m==='pause'||sheet.open)return
  const blend=1-Math.exp(-12*dt)
  rigs.forEach((rig,i)=>{
   const {skull,lids,jaw,ear}=rig
   const t=poseTime-rig.blinkAt
   if(t>.19){
    rig.blinks++
    rig.blinkAt=poseTime+3.7+1.26*Math.sin(rig.blinks*4.15+i)
   }
   const blink=t>0&&t<.19?Math.sin(t*Math.PI/.19)**2:0
   if(i===2){
    lids.scale.y=profile.driver?1:1-.94*blink
    return
   }
   const actor=i?jun:pip
   const talking=i?cut>1:cut===1
   const awake=talking||dueling()||walkingBuddy===i
   const focus=activePoint()
   const near=actor.position.distanceToSquared(focus)<36
   const resting=!near&&!awake&&(weatherHour<6||weatherHour>=20)
   const squeeze=resting?1:i&&dueling()?Math.max(blink,flinch*2):blink
   lids.scale.y=1-.94*squeeze
   const a=Math.atan2(actor.position.x-focus.x,actor.position.z-focus.z)-actor.rotation.y
   const gaze=near&&!cut?qQ.clamp(Math.atan2(Math.sin(a),Math.cos(a)),-.38,.38):0
   skull.rotation.y+=(gaze-skull.rotation.y)*blend
   const tilt=talking?.076*Math.sin(sceneTime*2.9):near?.036:0
   skull.rotation.z+=(tilt-skull.rotation.z)*blend
   const syllable=talking&&sceneTime<3.6?Math.max(0,Math.sin(23*sceneTime)+.39*Math.sin(34*sceneTime)):0
   rig.voice+=(syllable-rig.voice)*(1-Math.exp(-27*dt))
   for(const {node,y,h} of jaw){
    // Stretch down from the nose tip rather than moving the entire snout.
    const stretch=1+rig.voice*(y<0?.17:.067)
    node.position.y=.155+(y-.155)*stretch
    node.scale.y=h*stretch
   }
   for(let k=0;k<2;k++){
    const twitch=profile.still?0:Math.pow(Math.max(0,Math.cos(1.93*poseTime+i*3+k*.26)),36)
    const raise=resting?-.34:near?.13:0
    ear[k].rotation.z+=((k?1:-1)*(raise+.19*twitch+.07*rig.voice)-ear[k].rotation.z)*blend
   }
  })
 }
})()
